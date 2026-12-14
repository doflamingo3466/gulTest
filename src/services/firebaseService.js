import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  writeBatch,
  serverTimestamp,
  Timestamp,
  runTransaction,
  increment,
} from 'firebase/firestore';
import { db, auth } from '../config/Firebase';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { products as seedProducts } from '../data/products';
import { homeSlides as seedSlides } from '../data/homeSlides';

// Collection references
const COLLECTIONS = {
  products: 'products',
  orders: 'orders',
  users: 'users',
  coupons: 'coupons',
  reviews: 'reviews',
  messages: 'messages',
  siteContent: 'siteContent',
  heroSlides: 'heroSlides',
  deletedSeedProducts: 'deletedSeedProducts',
};

// Helper: Convert Firestore timestamp to ISO string
const timestampToISO = (timestamp) => {
  if (!timestamp) return null;
  if (timestamp instanceof Timestamp) return timestamp.toDate().toISOString();
  if (typeof timestamp === 'object' && timestamp.seconds) return new Date(timestamp.seconds * 1000).toISOString();
  return timestamp;
};

// Helper: Convert data for Firestore (remove undefined, convert dates)
const prepareForFirestore = (data) => {
  const cleaned = {};
  for (const [key, value] of Object.entries(data)) {
    if (value !== undefined) {
      if (value instanceof Date) {
        cleaned[key] = Timestamp.fromDate(value);
      } else if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
        cleaned[key] = prepareForFirestore(value);
      } else {
        cleaned[key] = value;
      }
    }
  }
  return cleaned;
};

// Helper: Convert Firestore doc to plain object
const docToObject = (docSnap) => {
  const data = docSnap.data();
  const obj = { id: docSnap.id };
  for (const [key, value] of Object.entries(data)) {
    if (value instanceof Timestamp) {
      obj[key] = value.toDate().toISOString();
    } else {
      obj[key] = value;
    }
  }
  return obj;
};

// ===================== PRODUCTS =====================
export const productsService = {
  // Get all products
  async getAll() {
    const snapshot = await getDocs(collection(db, COLLECTIONS.products));
    return snapshot.docs.map(docToObject);
  },

  // Get product by ID
  async getById(id) {
    const docRef = doc(db, COLLECTIONS.products, id);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) return docToObject(docSnap);
    return null;
  },

  // Create or update product
  async save(product) {
    const productData = prepareForFirestore({
      ...product,
      updatedAt: serverTimestamp(),
    });
    const docRef = doc(db, COLLECTIONS.products, product.id);
    await setDoc(docRef, productData, { merge: true });
    return product.id;
  },

  // Delete product
  async delete(id) {
    const docRef = doc(db, COLLECTIONS.products, id);
    await deleteDoc(docRef);
  },

  // Subscribe to real-time updates
  subscribe(callback) {
    const q = query(collection(db, COLLECTIONS.products), orderBy('name'));
    return onSnapshot(q, (snapshot) => {
      const products = snapshot.docs.map(docToObject);
      callback(products);
    });
  },

  // Initialize seed products if empty
  async initializeSeedProducts() {
    const snapshot = await getDocs(query(collection(db, COLLECTIONS.products), limit(1)));
    if (snapshot.empty) {
      const batch = writeBatch(db);
      seedProducts.forEach((product) => {
        const docRef = doc(collection(db, COLLECTIONS.products), product.id);
        batch.set(docRef, prepareForFirestore({
          ...product,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        }));
      });
      await batch.commit();
      return true;
    }
    return false;
  },
};

// ===================== ORDERS =====================
export const ordersService = {
  // Get all orders
  async getAll() {
    const snapshot = await getDocs(query(collection(db, COLLECTIONS.orders), orderBy('date', 'desc')));
    return snapshot.docs.map(docToObject);
  },

  // Get order by ID
  async getById(id) {
    const docRef = doc(db, COLLECTIONS.orders, id);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) return docToObject(docSnap);
    return null;
  },

  // Create new order
  async create(orderData) {
    const order = prepareForFirestore({
      ...orderData,
      date: serverTimestamp(),
      status: orderData.status || 'Pending',
      paymentStatus: orderData.paymentStatus || 'Awaiting payment',
      stockDeducted: true,
      stockRestored: false,
    });
    const docRef = await addDoc(collection(db, COLLECTIONS.orders), order);
    return docRef.id;
  },

  // Update order
  async update(id, updates) {
    const docRef = doc(db, COLLECTIONS.orders, id);
    await updateDoc(docRef, prepareForFirestore({
      ...updates,
      updatedAt: serverTimestamp(),
    }));
  },

  // Update order status with stock management
  async updateStatus(orderId, status) {
    await runTransaction(db, async (transaction) => {
      const orderRef = doc(db, COLLECTIONS.orders, orderId);
      const orderSnap = await transaction.get(orderRef);
      if (!orderSnap.exists()) throw new Error('Order not found');

      const order = orderSnap.data();
      const wasCancelled = String(order.status || '').toLowerCase() === 'cancelled';
      const willCancel = String(status).toLowerCase() === 'cancelled';

      let stockRestored = order.stockRestored === true;
      let stockDeducted = order.stockDeducted !== false;

      if (willCancel && !wasCancelled && stockDeducted && !stockRestored) {
        // Restore stock
        for (const item of order.items || []) {
          const productRef = doc(db, COLLECTIONS.products, item.id);
          transaction.update(productRef, {
            stock: increment(Number(item.qty || 1)),
          });
        }
        stockRestored = true;
      }

      if (wasCancelled && !willCancel && stockRestored) {
        // Check stock availability first
        for (const item of order.items || []) {
          const productRef = doc(db, COLLECTIONS.products, item.id);
          const productSnap = await transaction.get(productRef);
          if (!productSnap.exists() || Number(productSnap.data().stock || 0) < Number(item.qty || 1)) {
            throw new Error('Not enough stock available to reopen this order');
          }
        }
        // Deduct stock
        for (const item of order.items || []) {
          const productRef = doc(db, COLLECTIONS.products, item.id);
          transaction.update(productRef, {
            stock: increment(-Number(item.qty || 1)),
          });
        }
        stockRestored = false;
        stockDeducted = true;
      }

      transaction.update(orderRef, {
        status,
        stockRestored,
        stockDeducted,
        updatedAt: serverTimestamp(),
      });
    });
  },

  // Subscribe to real-time updates
  subscribe(callback) {
    const q = query(collection(db, COLLECTIONS.orders), orderBy('date', 'desc'));
    return onSnapshot(q, (snapshot) => {
      const orders = snapshot.docs.map(docToObject);
      callback(orders);
    });
  },
};

// ===================== USERS =====================
export const usersService = {
  // Get all users
  async getAll() {
    const snapshot = await getDocs(collection(db, COLLECTIONS.users));
    return snapshot.docs.map(docToObject);
  },

  // Get user by email
  async getByEmail(email) {
    const q = query(collection(db, COLLECTIONS.users), where('email', '==', email.toLowerCase().trim()));
    const snapshot = await getDocs(q);
    if (!snapshot.empty) return docToObject(snapshot.docs[0]);
    return null;
  },

  // Create user
  async create(userData) {
    const user = prepareForFirestore({
      ...userData,
      email: userData.email.toLowerCase().trim(),
      createdAt: serverTimestamp(),
    });
    const docRef = await addDoc(collection(db, COLLECTIONS.users), user);
    return docRef.id;
  },

  // Update user
  async update(id, updates) {
    const docRef = doc(db, COLLECTIONS.users, id);
    await updateDoc(docRef, prepareForFirestore({
      ...updates,
      updatedAt: serverTimestamp(),
    }));
  },

  // Subscribe to real-time updates
  subscribe(callback) {
    const q = query(collection(db, COLLECTIONS.users), orderBy('createdAt', 'desc'));
    return onSnapshot(q, (snapshot) => {
      const users = snapshot.docs.map(docToObject);
      callback(users);
    });
  },
};

// ===================== COUPONS =====================
export const couponsService = {
  async getAll() {
    const snapshot = await getDocs(collection(db, COLLECTIONS.coupons));
    return snapshot.docs.map(docToObject);
  },

  async save(coupon) {
    const couponData = prepareForFirestore({
      ...coupon,
      code: coupon.code.toUpperCase().trim(),
      updatedAt: serverTimestamp(),
    });
    const docRef = doc(db, COLLECTIONS.coupons, couponData.code);
    await setDoc(docRef, couponData, { merge: true });
    return couponData.code;
  },

  async delete(code) {
    const docRef = doc(db, COLLECTIONS.coupons, code.toUpperCase());
    await deleteDoc(docRef);
  },

  subscribe(callback) {
    return onSnapshot(collection(db, COLLECTIONS.coupons), (snapshot) => {
      const coupons = snapshot.docs.map(docToObject);
      callback(coupons);
    });
  },
};

// ===================== REVIEWS =====================
export const reviewsService = {
  async getAll() {
    const snapshot = await getDocs(query(collection(db, COLLECTIONS.reviews), orderBy('createdAt', 'desc')));
    return snapshot.docs.map(docToObject);
  },

  async save(review) {
    const reviewData = prepareForFirestore({
      ...review,
      verified: true,
      updatedAt: serverTimestamp(),
    });
    const docRef = doc(db, COLLECTIONS.reviews, review.id);
    await setDoc(docRef, reviewData, { merge: true });
    return review.id;
  },

  async delete(id) {
    const docRef = doc(db, COLLECTIONS.reviews, id);
    await deleteDoc(docRef);
  },

  subscribe(callback) {
    const q = query(collection(db, COLLECTIONS.reviews), orderBy('createdAt', 'desc'));
    return onSnapshot(q, (snapshot) => {
      const reviews = snapshot.docs.map(docToObject);
      callback(reviews);
    });
  },
};

// ===================== MESSAGES =====================
export const messagesService = {
  async getAll() {
    const snapshot = await getDocs(query(collection(db, COLLECTIONS.messages), orderBy('date', 'desc')));
    return snapshot.docs.map(docToObject);
  },

  async create(messageData) {
    const message = prepareForFirestore({
      ...messageData,
      date: serverTimestamp(),
    });
    const docRef = await addDoc(collection(db, COLLECTIONS.messages), message);
    return docRef.id;
  },

  async delete(id) {
    const docRef = doc(db, COLLECTIONS.messages, id);
    await deleteDoc(docRef);
  },

  subscribe(callback) {
    const q = query(collection(db, COLLECTIONS.messages), orderBy('date', 'desc'));
    return onSnapshot(q, (snapshot) => {
      const messages = snapshot.docs.map(docToObject);
      callback(messages);
    });
  },
};

// ===================== SITE CONTENT =====================
export const siteContentService = {
  async get() {
    const docRef = doc(db, COLLECTIONS.siteContent, 'main');
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) return docToObject(docSnap);
    return null;
  },

  async save(content) {
    const contentData = prepareForFirestore({
      ...content,
      updatedAt: serverTimestamp(),
    });
    const docRef = doc(db, COLLECTIONS.siteContent, 'main');
    await setDoc(docRef, contentData, { merge: true });
  },

  subscribe(callback) {
    const docRef = doc(db, COLLECTIONS.siteContent, 'main');
    return onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        callback(docToObject(docSnap));
      } else {
        callback(null);
      }
    });
  },
};

// ===================== HERO SLIDES =====================
export const heroSlidesService = {
  async getAll() {
    const snapshot = await getDocs(query(collection(db, COLLECTIONS.heroSlides), orderBy('order', 'asc')));
    return snapshot.docs.map(docToObject);
  },

  async save(slides) {
    const batch = writeBatch(db);
    slides.forEach((slide, index) => {
      const slideData = prepareForFirestore({
        ...slide,
        order: index,
        updatedAt: serverTimestamp(),
      });
      const docRef = doc(db, COLLECTIONS.heroSlides, slide.id || `slide-${Date.now()}-${index}`);
      batch.set(docRef, slideData);
    });
    await batch.commit();
  },

  async delete(id) {
    const docRef = doc(db, COLLECTIONS.heroSlides, id);
    await deleteDoc(docRef);
  },

  async initializeSeedSlides() {
    const snapshot = await getDocs(query(collection(db, COLLECTIONS.heroSlides), limit(1)));
    if (snapshot.empty) {
      const batch = writeBatch(db);
      seedSlides.forEach((slide, index) => {
        const docRef = doc(collection(db, COLLECTIONS.heroSlides), `slide-${index + 1}`);
        batch.set(docRef, prepareForFirestore({
          ...slide,
          id: `slide-${index + 1}`,
          order: index,
          createdAt: serverTimestamp(),
        }));
      });
      await batch.commit();
      return true;
    }
    return false;
  },

  subscribe(callback) {
    const q = query(collection(db, COLLECTIONS.heroSlides), orderBy('order', 'asc'));
    return onSnapshot(q, (snapshot) => {
      const slides = snapshot.docs.map(docToObject);
      callback(slides);
    });
  },
};

// ===================== DELETED SEED PRODUCTS =====================
export const deletedSeedProductsService = {
  async get() {
    const docRef = doc(db, COLLECTIONS.deletedSeedProducts, 'list');
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) return docSnap.data().ids || [];
    return [];
  },

  async add(id) {
    const current = await this.get();
    if (!current.includes(id)) {
      const docRef = doc(db, COLLECTIONS.deletedSeedProducts, 'list');
      await setDoc(docRef, { ids: [...current, id], updatedAt: serverTimestamp() }, { merge: true });
    }
  },

  subscribe(callback) {
    const docRef = doc(db, COLLECTIONS.deletedSeedProducts, 'list');
    return onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        callback(docSnap.data().ids || []);
      } else {
        callback([]);
      }
    });
  },
};

// ===================== STORAGE (IMAGES) =====================
export const storageService = {
  async uploadImage(file, path) {
    const storageRef = ref(storage, path);
    const snapshot = await uploadBytes(storageRef, file);
    return getDownloadURL(snapshot.ref);
  },

  async deleteImage(url) {
    try {
      const storageRef = ref(storage, url);
      await deleteObject(storageRef);
    } catch (error) {
      console.warn('Could not delete image:', error);
    }
  },
};

// ===================== INITIALIZE ALL =====================
export async function initializeFirebaseData() {
  await productsService.initializeSeedProducts();
  await heroSlidesService.initializeSeedSlides();

  // Initialize coupons if empty
  const couponsSnap = await getDocs(query(collection(db, COLLECTIONS.coupons), limit(1)));
  if (couponsSnap.empty) {
    const batch = writeBatch(db);
    batch.set(doc(db, COLLECTIONS.coupons, 'SHOEMAKERS15'), prepareForFirestore({
      code: 'SHOEMAKERS15',
      discount: 15,
      active: true,
      createdAt: serverTimestamp(),
    }));
    batch.set(doc(db, COLLECTIONS.coupons, 'WELCOME10'), prepareForFirestore({
      code: 'WELCOME10',
      discount: 10,
      active: true,
      createdAt: serverTimestamp(),
    }));
    await batch.commit();
  }

  // Initialize site content if empty
  const siteContentSnap = await getDoc(doc(db, COLLECTIONS.siteContent, 'main'));
  if (!siteContentSnap.exists()) {
    await siteContentService.save({
      heroEyebrow: 'THE NEW SEASON EDIT · 2026',
      heroTitle: 'Crafted for\nEvery Step.',
      heroDescription: 'Discover handcrafted leather footwear, thoughtfully designed in Pakistan for everyday distinction and the moments that matter.',
      aboutTitle: 'Three Generations of Master Craft.',
      aboutDescription: 'Rooted in heritage and shaped by skilled hands, Gul Muhammad creates considered footwear with lasting comfort, character and purpose.',
      aboutStory: 'Since 1968, our family has believed that a good pair of shoes should feel right from the first step and keep earning its place for years. We bring together carefully selected materials, practical comfort and thoughtful finishing for men, women and children across Pakistan.',
      announcement: 'Complimentary delivery on selected orders across Pakistan',
      contactPhone: '',
      contactEmail: 'shoemakers@gulmuhammad.pk',
      policies: [
        {
          title: '7-Day Returns & Exchanges',
          detail: 'You may request a return or exchange within 7 days of receiving your order. Items must be unworn, unused and returned with their original packaging and tags. Contact our support team with your order number before sending anything back. The team will confirm eligibility and the return instructions.',
        },
        {
          title: 'Delivery Across Pakistan',
          detail: 'We deliver to serviceable addresses across Pakistan. Orders are reviewed and confirmed by our team before dispatch. Delivery estimates and any applicable charges are shared during order confirmation. Please provide a complete address, active phone number and postal code to avoid delays.',
        },
        {
          title: 'Order Confirmation & Changes',
          detail: 'After placing an order, our team may contact you to confirm product sizes, address and payment preference. If you need to change or cancel an order, contact us as soon as possible. Changes may not be possible after dispatch.',
        },
        {
          title: 'Payments',
          detail: 'Available payment methods are shown at checkout. Cash on Delivery, where offered, is payable when the parcel arrives. For advance payments, follow only payment instructions confirmed by our official team.',
        },
        {
          title: 'Product Size & Fit',
          detail: 'Review the available size options before ordering. If you are unsure about sizing, contact our team before checkout. Fit can vary slightly by style and construction.',
        },
        {
          title: 'Product Care & Condition',
          detail: 'Leather and other natural materials may show subtle variations in grain, tone and finish. Keep footwear clean and dry, allow it to rest between wears and use suitable care products.',
        },
        {
          title: 'Support & Complaints',
          detail: 'For delivery questions, product concerns, returns or complaints, contact us through the Contact page and include your order number. Our team will review the request and respond with next steps.',
        },
      ],
    });
  }
}