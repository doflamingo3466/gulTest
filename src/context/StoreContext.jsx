import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { products as seedProducts } from '../data/products';
import {
  STORE_KEY,
  USER_SESSION_KEY,
  ADMIN_SESSION_KEY,
  DELETED_SEED_KEY,
  safeStorageGet,
  safeStorageSet,
  loadStore,
  saveStore,
  getCart,
  saveCart,
  getUserSession,
  setUserSession,
  clearUserSession,
  getAdminSession,
  setAdminSession,
  clearAdminSession,
} from '../services/storage';

const StoreContext = createContext(null);
const clampCatalogPrice = value =>
  Math.min(34000, Math.max(3499, Math.round(Number(value) || 3499)));

export function StoreProvider({ children }) {
  const [db, setDb] = useState(() => {
    const saved = loadStore();
    const migrated = safeStorageGet('gm-currency-pkr-v10') === 'done';
    const convert = value => Math.round(Number(value || 0) * 280);
    const currencyProducts = saved.products?.length
      ? migrated
        ? saved.products
        : saved.products.map(p => ({
            ...p,
            price: convert(p.price),
            salePrice: p.salePrice ? convert(p.salePrice) : p.salePrice,
            oldPrice: p.oldPrice ? convert(p.oldPrice) : p.oldPrice,
          }))
      : [];
    const catalogMigrated = safeStorageGet('gm-catalog-v12') === 'done';
    const seedIds = new Set(seedProducts.map(p => p.id));
    // Refresh the 30-style catalog while preserving custom admin-added SKUs.
    const existingProducts = catalogMigrated
      ? currencyProducts
      : currencyProducts.filter(p => !seedIds.has(p.id) && !/^GM-0\d{2}$/.test(String(p.id)));
    const priceMigrated = safeStorageGet('gm-price-v17') === 'done';
    const seedById = new Map(seedProducts.map(product => [product.id, product]));
    const refreshedProducts = priceMigrated
      ? existingProducts
      : existingProducts.map(product => {
          const seed = seedById.get(product.id);
          return seed ? { ...product, price: seed.price, oldPrice: seed.oldPrice } : product;
        });
    const deletedSeedIds = new Set(
      (() => {
        try {
          return JSON.parse(safeStorageGet(DELETED_SEED_KEY) || '[]');
        } catch {
          return [];
        }
      })(),
    );
    const existingIds = new Set(refreshedProducts.map(p => p.id));
    const normalizeProduct = p => ({
      ...p,
      price: clampCatalogPrice(p.price),
      ...(p.oldPrice ? { oldPrice: clampCatalogPrice(p.oldPrice) } : {}),
      ...(p.salePrice ? { salePrice: clampCatalogPrice(p.salePrice) } : {}),
      stock: Number.isFinite(Number(p.stock)) ? Math.max(0, Math.floor(Number(p.stock))) : 10,
    });
    const products = [
      ...refreshedProducts.map(normalizeProduct),
      ...seedProducts
        .filter(p => !existingIds.has(p.id) && !deletedSeedIds.has(p.id))
        .map(normalizeProduct),
    ];
    if (!catalogMigrated) safeStorageSet('gm-catalog-v12', 'done');
    if (!priceMigrated) safeStorageSet('gm-price-v17', 'done');
    const next = {
      ...saved,
      products,
      coupons: saved.coupons || [],
      orders: migrated
        ? saved.orders || []
        : (saved.orders || []).map(o => ({
            ...o,
            subtotal: convert(o.subtotal),
            discount: convert(o.discount),
            total: convert(o.total),
            items: (o.items || []).map(i => ({ ...i, price: convert(i.price) })),
          })),
      users: saved.users || [],
      siteContent: saved.siteContent || {},
      heroSlides: saved.heroSlides || [],
    };
    if (!migrated) safeStorageSet('gm-currency-pkr-v10', 'done');
    return next;
  });
  const [cart, setCart] = useState(() => {
    const saved = getCart();
    if (safeStorageGet('gm-currency-pkr-v10') === 'done' && !safeStorageGet('gm-cart-pkr-v10')) {
      const converted = saved.map(item => ({
        ...item,
        price: clampCatalogPrice(Math.round(Number(item.price || 0) * 280)),
        ...(item.salePrice
          ? { salePrice: clampCatalogPrice(Math.round(Number(item.salePrice) * 280)) }
          : {}),
        qty: Math.max(1, Math.floor(Number(item.qty) || 1)),
      }));
      saveCart(converted);
      safeStorageSet('gm-cart-pkr-v10', 'done');
      return converted;
    }
    return saved.map(item => ({
      ...item,
      price: clampCatalogPrice(item.price),
      ...(item.salePrice ? { salePrice: clampCatalogPrice(item.salePrice) } : {}),
      qty: Math.max(1, Math.floor(Number(item.qty) || 1)),
    }));
  });
  const [session, setUser] = useState(getUserSession);
  const [adminSession, setAdmin] = useState(getAdminSession);
  const [appliedCoupon, setAppliedCoupon] = useState(() => {
    try {
      return JSON.parse(safeStorageGet('gm-applied-coupon') || 'null');
    } catch {
      return null;
    }
  });

  useEffect(() => {
    saveStore(db);
  }, [db]);
  useEffect(() => {
    saveCart(cart);
  }, [cart]);
  useEffect(() => {
    safeStorageSet('gm-applied-coupon', JSON.stringify(appliedCoupon));
  }, [appliedCoupon]);

  // Keep independent tabs in sync when LocalStorage changes elsewhere.
  useEffect(() => {
    function sync(event) {
      if (event.key === STORE_KEY && event.newValue) {
        try {
          setDb(JSON.parse(event.newValue));
        } catch {
          /* Ignore malformed external data. */
        }
      }
      if (event.key === USER_SESSION_KEY) {
        try {
          setUser(event.newValue ? JSON.parse(event.newValue) : null);
        } catch {
          setUser(null);
        }
      }
      if (event.key === ADMIN_SESSION_KEY) {
        try {
          setAdmin(event.newValue ? JSON.parse(event.newValue) : null);
        } catch {
          setAdmin(null);
        }
      }
      if (event.key === 'gm-cart') {
        try {
          setCart(event.newValue ? JSON.parse(event.newValue) : []);
        } catch {
          setCart([]);
        }
      }
    }
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);

  const subtotal = cart.reduce((sum, item) => sum + Number(item.price) * item.qty, 0);
  const discountAmount = appliedCoupon
    ? Math.min(subtotal, (subtotal * appliedCoupon.discount) / 100)
    : 0;
  const total = Math.max(0, subtotal - discountAmount);

  const value = useMemo(
    () => ({
      db,
      setDb,
      cart,
      setCart,
      session,
      adminSession,
      appliedCoupon,
      subtotal,
      discountAmount,
      total,
      login(user) {
        setUserSession(user);
        setUser(user);
      },
      logout() {
        clearUserSession();
        setUser(null);
      },
      adminLogin(admin) {
        setAdminSession(admin);
        setAdmin(admin);
      },
      adminLogout() {
        clearAdminSession();
        setAdmin(null);
      },
      applyCoupon(code) {
        const coupon = db.coupons.find(
          item => item.code.toUpperCase() === code.trim().toUpperCase() && item.active,
        );
        if (!coupon) return { ok: false, message: 'That code is invalid or no longer active.' };
        setAppliedCoupon({ code: coupon.code, discount: Number(coupon.discount) });
        return { ok: true, message: `${coupon.discount}% discount applied.` };
      },
      removeCoupon() {
        setAppliedCoupon(null);
      },
      addToCart(product, size) {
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
      },
      updateQty(id, size, qty) {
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
      },
      removeFromCart(id, size) {
        setCart(current => current.filter(item => !(item.id === id && item.size === size)));
      },
      cartCount: cart.reduce((sum, item) => sum + item.qty, 0),
    }),
    [db, cart, session, adminSession, appliedCoupon, subtotal, discountAmount, total],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}
export const useStore = () => useContext(StoreContext);
