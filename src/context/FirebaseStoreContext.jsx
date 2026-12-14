import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { authService } from '../services/authService';
import {
  productsService,
  ordersService,
  usersService,
  couponsService,
  reviewsService,
  messagesService,
  siteContentService,
  heroSlidesService,
  deletedSeedProductsService,
  initializeFirebaseData,
} from '../services/firebaseService';
import { notify } from '../utils/notify';

const StoreContext = createContext(null);

export function FirebaseStoreProvider({ children }) {
  const [user, setUser] = useState(null);
  const [adminSession, setAdminSession] = useState(null);
  const [db, setDb] = useState({
    products: [],
    orders: [],
    users: [],
    coupons: [],
    reviews: [],
    messages: [],
    siteContent: null,
    heroSlides: [],
    deletedSeedIds: [],
  });
  const [cart, setCart] = useState([]);
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [loading, setLoading] = useState(true);
  const [unsubscribes, setUnsubscribes] = useState([]);

  // Initialize Firebase data and set up real-time listeners
  useEffect(() => {
    let mounted = true;

    const setupListeners = async () => {
      try {
        // Initialize seed data
        await initializeFirebaseData();

        // Set up real-time listeners
        const unsubProducts = productsService.subscribe((products) => {
          if (mounted) setDb(prev => ({ ...prev, products }));
        });

        const unsubOrders = ordersService.subscribe((orders) => {
          if (mounted) setDb(prev => ({ ...prev, orders }));
        });

        const unsubUsers = usersService.subscribe((users) => {
          if (mounted) setDb(prev => ({ ...prev, users }));
        });

        const unsubCoupons = couponsService.subscribe((coupons) => {
          if (mounted) setDb(prev => ({ ...prev, coupons }));
        });

        const unsubReviews = reviewsService.subscribe((reviews) => {
          if (mounted) setDb(prev => ({ ...prev, reviews }));
        });

        const unsubMessages = messagesService.subscribe((messages) => {
          if (mounted) setDb(prev => ({ ...prev, messages }));
        });

        const unsubSiteContent = siteContentService.subscribe((siteContent) => {
          if (mounted) setDb(prev => ({ ...prev, siteContent }));
        });

        const unsubHeroSlides = heroSlidesService.subscribe((heroSlides) => {
          if (mounted) setDb(prev => ({ ...prev, heroSlides }));
        });

        const unsubDeletedSeed = deletedSeedProductsService.subscribe((deletedSeedIds) => {
          if (mounted) setDb(prev => ({ ...prev, deletedSeedIds }));
        });

        setUnsubscribes([
          unsubProducts,
          unsubOrders,
          unsubUsers,
          unsubCoupons,
          unsubReviews,
          unsubMessages,
          unsubSiteContent,
          unsubHeroSlides,
          unsubDeletedSeed,
        ]);

        // Set up auth listener
        const unsubAuth = authService.onAuthStateChanged((authUser) => {
          if (mounted) {
            setUser(authUser);
            if (authUser?.role === 'admin') {
              setAdminSession(authUser);
            } else {
              setAdminSession(null);
            }
          }
        });

        setUnsubscribes(prev => [...prev, unsubAuth]);
        setLoading(false);
      } catch (error) {
        console.error('Failed to initialize Firebase:', error);
        notify('Failed to connect to database. Some features may not work.', 'error');
        setLoading(false);
      }
    };

    setupListeners();

    return () => {
      mounted = false;
      unsubscribes.forEach(unsub => unsub());
    };
  }, []);

  // Cart is still local (could be moved to Firestore per user if needed)
  useEffect(() => {
    const savedCart = localStorage.getItem('gm-cart');
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch {
        setCart([]);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('gm-cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    const savedCoupon = localStorage.getItem('gm-applied-coupon');
    if (savedCoupon) {
      try {
        setAppliedCoupon(JSON.parse(savedCoupon));
      } catch {
        setAppliedCoupon(null);
      }
    }
  }, []);

  useEffect(() => {
    if (appliedCoupon) {
      localStorage.setItem('gm-applied-coupon', JSON.stringify(appliedCoupon));
    } else {
      localStorage.removeItem('gm-applied-coupon');
    }
  }, [appliedCoupon]);

  const subtotal = cart.reduce((sum, item) => sum + Number(item.price) * item.qty, 0);
  const discountAmount = appliedCoupon
    ? Math.min(subtotal, (subtotal * appliedCoupon.discount) / 100)
    : 0;
  const total = Math.max(0, subtotal - discountAmount);

  const clampCatalogPrice = useCallback((value) =>
    Math.min(34000, Math.max(3499, Math.round(Number(value) || 3499)))
  , []);

  // Auth methods
  const login = useCallback(async (email, password) => {
    try {
      const userData = await authService.signIn(email, password);
      return { ok: true, user: userData };
    } catch (error) {
      return { ok: false, message: error.message };
    }
  }, []);

  const signup = useCallback(async (name, email, password) => {
    try {
      const userData = await authService.signUp(email, password, name);
      return { ok: true, user: userData };
    } catch (error) {
      return { ok: false, message: error.message };
    }
  }, []);

  const logout = useCallback(async () => {
    await authService.signOut();
    setUser(null);
    setAdminSession(null);
  }, []);

  const sendPasswordReset = useCallback(async (email) => {
    try {
      await authService.sendPasswordReset(email);
      return { ok: true };
    } catch (error) {
      return { ok: false, message: error.message };
    }
  }, []);

  // Admin login (uses same auth but checks role)
  const adminLogin = useCallback(async (email, password) => {
    const result = await login(email, password);
    if (result.ok && authService.isAdmin(result.user)) {
      return { ok: true };
    }
    if (result.ok) {
      await logout();
      return { ok: false, message: 'Admin access required' };
    }
    return result;
  }, [login, logout]);

  // Admin logout
  const adminLogout = useCallback(async () => {
    await logout();
  }, [logout]);

  // Coupon methods
  const applyCoupon = useCallback((code) => {
    const coupon = db.coupons.find(
      item => item.code.toUpperCase() === code.trim().toUpperCase() && item.active
    );
    if (!coupon) return { ok: false, message: 'That code is invalid or no longer active.' };
    setAppliedCoupon({ code: coupon.code, discount: Number(coupon.discount) });
    return { ok: true, message: `${coupon.discount}% discount applied.` };
  }, [db.coupons]);

  const removeCoupon = useCallback(() => {
    setAppliedCoupon(null);
  }, []);

  // Cart methods
  const addToCart = useCallback((product, size) => {
    setCart(current => {
      const liveProduct = db.products.find(item => item.id === product.id);
      if (!liveProduct) return current;
      const stock = Math.max(0, Number(liveProduct.stock ?? 10));
      const index = current.findIndex(item => item.id === product.id && item.size === size);
      const alreadyInBag = current
        .filter(item => item.id === product.id)
        .reduce((sum, item) => sum + Number(item.qty || 0), 0);
      if (alreadyInBag >= stock) return current;
      if (index >= 0)
        return current.map((item, i) => (i === index ? { ...item, qty: item.qty + 1 } : item));
      return [
        ...current,
        { ...product, price: clampCatalogPrice(product.price), size, qty: 1 },
      ];
    });
  }, [db.products, clampCatalogPrice]);

  const updateQty = useCallback((id, size, qty) => {
    setCart(current => {
      const liveProduct = db.products.find(item => item.id === id);
      if (!liveProduct) return current.filter(item => item.id !== id);
      const stock = Math.max(0, Number(liveProduct.stock ?? 10));
      const otherSizes = current
        .filter(item => item.id === id && item.size !== size)
        .reduce((sum, item) => sum + Number(item.qty || 0), 0);
      const safeQty = Math.min(
        Math.max(0, Math.floor(Number(qty) || 0)),
        Math.max(0, stock - otherSizes),
      );
      return safeQty < 1
        ? current.filter(item => !(item.id === id && item.size === size))
        : current.map(item =>
            item.id === id && item.size === size ? { ...item, qty: safeQty } : item,
          );
    });
  }, [db.products]);

  const removeFromCart = useCallback((id, size) => {
    setCart(current => current.filter(item => !(item.id === id && item.size === size)));
  }, []);

  // Order methods
  const createOrder = useCallback(async (orderData) => {
    try {
      const orderId = await ordersService.create(orderData);
      return { ok: true, orderId };
    } catch (error) {
      return { ok: false, message: error.message };
    }
  }, []);

  const updateOrderStatus = useCallback(async (orderId, status) => {
    try {
      await ordersService.updateStatus(orderId, status);
      return { ok: true };
    } catch (error) {
      return { ok: false, message: error.message };
    }
  }, []);

  const updatePaymentStatus = useCallback(async (orderId, paymentStatus) => {
    try {
      await ordersService.update(orderId, { paymentStatus });
      return { ok: true };
    } catch (error) {
      return { ok: false, message: error.message };
    }
  }, []);

  // Product methods (admin)
  const saveProduct = useCallback(async (product) => {
    try {
      await productsService.save(product);
      return { ok: true };
    } catch (error) {
      return { ok: false, message: error.message };
    }
  }, []);

  const deleteProduct = useCallback(async (id) => {
    try {
      const isSeed = db.deletedSeedIds ? false : false; // Check via service if needed
      await productsService.delete(id);
      // If it's a seed product, track it
      // We'll handle seed tracking in the admin component
      return { ok: true };
    } catch (error) {
      return { ok: false, message: error.message };
    }
  }, [db.deletedSeedIds]);

  // Coupon methods (admin)
  const saveCoupon = useCallback(async (coupon) => {
    try {
      await couponsService.save(coupon);
      return { ok: true };
    } catch (error) {
      return { ok: false, message: error.message };
    }
  }, []);

  const deleteCoupon = useCallback(async (code) => {
    try {
      await couponsService.delete(code);
      return { ok: true };
    } catch (error) {
      return { ok: false, message: error.message };
    }
  }, []);

  // Review methods
  const saveReview = useCallback(async (review) => {
    try {
      await reviewsService.save(review);
      return { ok: true };
    } catch (error) {
      return { ok: false, message: error.message };
    }
  }, []);

  const deleteReview = useCallback(async (id) => {
    try {
      await reviewsService.delete(id);
      return { ok: true };
    } catch (error) {
      return { ok: false, message: error.message };
    }
  }, []);

  // Site content methods
  const saveSiteContent = useCallback(async (content) => {
    try {
      await siteContentService.save(content);
      return { ok: true };
    } catch (error) {
      return { ok: false, message: error.message };
    }
  }, []);

  // Hero slides methods
  const saveHeroSlides = useCallback(async (slides) => {
    try {
      await heroSlidesService.save(slides);
      return { ok: true };
    } catch (error) {
      return { ok: false, message: error.message };
    }
  }, []);

  // Messages methods
  const createMessage = useCallback(async (message) => {
    try {
      await messagesService.create(message);
      return { ok: true };
    } catch (error) {
      return { ok: false, message: error.message };
    }
  }, []);

  const deleteMessage = useCallback(async (id) => {
    try {
      await messagesService.delete(id);
      return { ok: true };
    } catch (error) {
      return { ok: false, message: error.message };
    }
  }, []);

  // Deleted seed products
  const addDeletedSeedProduct = useCallback(async (id) => {
    try {
      await deletedSeedProductsService.add(id);
      return { ok: true };
    } catch (error) {
      return { ok: false, message: error.message };
    }
  }, []);

  const value = useMemo(
    () => ({
      db,
      cart,
      setCart,
      session: user,
      adminSession,
      appliedCoupon,
      subtotal,
      discountAmount,
      total,
      loading,
      login,
      signup,
      logout,
      sendPasswordReset,
      adminLogin,
      adminLogout,
      applyCoupon,
      removeCoupon,
      addToCart,
      updateQty,
      removeFromCart,
      createOrder,
      updateOrderStatus,
      updatePaymentStatus,
      saveProduct,
      deleteProduct,
      saveCoupon,
      deleteCoupon,
      saveReview,
      deleteReview,
      saveSiteContent,
      saveHeroSlides,
      createMessage,
      deleteMessage,
      addDeletedSeedProduct,
      cartCount: cart.reduce((sum, item) => sum + item.qty, 0),
    }),
    [
      db,
      cart,
      user,
      adminSession,
      appliedCoupon,
      subtotal,
      discountAmount,
      total,
      loading,
      login,
      signup,
      logout,
      sendPasswordReset,
      adminLogin,
      adminLogout,
      applyCoupon,
      removeCoupon,
      addToCart,
      updateQty,
      removeFromCart,
      createOrder,
      updateOrderStatus,
      updatePaymentStatus,
      saveProduct,
      deleteProduct,
      saveCoupon,
      deleteCoupon,
      saveReview,
      deleteReview,
      saveSiteContent,
      saveHeroSlides,
      createMessage,
      deleteMessage,
      addDeletedSeedProduct,
    ]
  );

  return (
    <StoreContext.Provider value={value}>
      {children}
    </StoreContext.Provider>
  );
}

export const useStore = () => useContext(StoreContext);