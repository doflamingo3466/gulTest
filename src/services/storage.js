// Browser storage helpers. Admin and customer sessions deliberately use separate keys.
export const STORE_KEY = 'gm-shoemakers-v2';
export const USER_SESSION_KEY = 'gm-user-session';
export const ADMIN_SESSION_KEY = 'gm-admin-session';
export const CART_KEY = 'gm-cart';
export const DELETED_SEED_KEY = 'gm-deleted-seed-products';

const seed = {
  products: null,
  users: [],
  orders: [],
  coupons: [{ code: 'SHOEMAKERS15', discount: 15, active: true }],
  ribbon: { active: true, text: '15% OFF YOUR FIRST GOODYEAR-WELTED PAIR', code: 'SHOEMAKERS15' },
  siteContent: {
    heroEyebrow: 'THE NEW SEASON EDIT · 2026',
    heroTitle: 'Crafted for\nEvery Step.',
    heroDescription:
      'Discover handcrafted leather footwear, thoughtfully designed in Pakistan for everyday distinction and the moments that matter.',
    aboutTitle: 'Three Generations of Master Craft.',
    aboutDescription:
      'Rooted in heritage and shaped by skilled hands, Gul Muhammad creates considered footwear with lasting comfort, character and purpose.',
  },
  heroSlides: [],
};

export function safeStorageGet(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}
export function safeStorageSet(key, value) {
  try {
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}
export function safeStorageRemove(key) {
  try {
    window.localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}
function readJson(key, fallback) {
  try {
    const value = safeStorageGet(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}
export function loadStore() {
  const saved = readJson(STORE_KEY, {});
  return { ...seed, ...saved };
}
export function saveStore(data) {
  return safeStorageSet(STORE_KEY, JSON.stringify(data));
}

// Migrate the old shared session key without allowing an admin to become a customer.
function legacySession() {
  const old = readJson('gm-session', null);
  if (!old) return null;
  if (old.role === 'admin') safeStorageSet(ADMIN_SESSION_KEY, JSON.stringify(old));
  else safeStorageSet(USER_SESSION_KEY, JSON.stringify(old));
  safeStorageRemove('gm-session');
  return old;
}
export function getUserSession() {
  if (!safeStorageGet(USER_SESSION_KEY) && !safeStorageGet(ADMIN_SESSION_KEY)) legacySession();
  return readJson(USER_SESSION_KEY, null);
}
export function setUserSession(user) {
  return safeStorageSet(USER_SESSION_KEY, JSON.stringify(user));
}
export function clearUserSession() {
  safeStorageRemove(USER_SESSION_KEY);
}
export function getAdminSession() {
  if (!safeStorageGet(USER_SESSION_KEY) && !safeStorageGet(ADMIN_SESSION_KEY)) legacySession();
  return readJson(ADMIN_SESSION_KEY, null);
}
export function setAdminSession(admin) {
  return safeStorageSet(ADMIN_SESSION_KEY, JSON.stringify(admin));
}
export function clearAdminSession() {
  safeStorageRemove(ADMIN_SESSION_KEY);
}
export function getCart() {
  return readJson(CART_KEY, []);
}
export function saveCart(cart) {
  return safeStorageSet(CART_KEY, JSON.stringify(cart));
}
