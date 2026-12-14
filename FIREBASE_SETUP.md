# Firebase Setup Guide — Gul Muhammad Shoemakers

Your website is now fully connected to Firebase. All data — products, orders, customers,
coupons, reviews, contact messages, site content, and hero slides — lives in Firestore.
Authentication (admin + customer accounts) is handled by Firebase Auth. No localStorage
is used for business data.

## 1. Install Firebase SDK

Run this in the project folder:

```bash
npm install firebase
```

## 2. Firebase Console Setup

1. Go to https://console.firebase.google.com
2. Select your project **gul-muhammad-21b7c**
3. In the left sidebar, enable these services:
   - **Build > Firestore Database** → Create database → Start in test mode (you'll replace rules below)
   - **Build > Authentication** → Get started → Sign-in method → Enable **Email/Password**
   - **Build > Storage** → Get started

## 3. Deploy Security Rules

From the project folder, run:

```bash
npx firebase deploy --only firestore:rules
npx firebase deploy --only storage
```

This applies the rules in `firestore.rules` and `storage.rules` so that:
- Anyone can read products, coupons, reviews, site content, hero slides
- Only admin@gulmuhammad.pk can write products, orders, coupons, site content, hero slides
- Customers can read/write their own orders and reviews
- Anyone can send contact messages (readable only by admin)

## 4. Create the Admin Account

In Firebase Console > Authentication > Users:

1. Click **Add user**
2. Email: `admin@gulmuhammad.pk`
3. Password: choose a secure password
4. Save

The admin login page (`/admin/login`) now authenticates against Firebase. Any email that is
not `admin@gulmuhammad.pk` will be blocked from the admin panel.

## 5. Deploy the Website (Optional)

```bash
npm run build
npx firebase deploy --only hosting
```

## 6. Local Development

```bash
npm install firebase
npm run dev
```

The app will automatically initialize seed products and hero slides into Firestore on first
load if those collections are empty.

## File Changes Summary

| File | What changed |
|------|-------------|
| `src/config/Firebase.jsx` | Added auth, Firestore, and Storage initialisation alongside existing app config |
| `src/services/firebaseService.js` | New — CRUD services for all Firestore collections |
| `src/services/authService.js` | New — Firebase Auth sign-up, sign-in, sign-out, password reset, role checks |
| `src/context/FirebaseStoreContext.jsx` | New — replaces localStorage-based StoreContext with Firebase + real-time listeners |
| `src/context/StoreContext.jsx` | No longer used (kept for reference) |
| `src/services/storage.js` | No longer imported (kept for reference) |
| All admin pages | Updated to use Firebase services with async save/delete |
| Account, Checkout, Contact | Updated to use Firebase Auth and Firestore |
| `main.jsx` | Wrapped in FirebaseStoreProvider instead of StoreProvider |
| `firestore.rules` | New — production Firestore security rules |
| `storage.rules` | New — Storage security rules |
| `firebase.json` | New — Firebase project configuration |
| `firestore.indexes.json` | New — Firestore composite indexes |

## Admin Credentials

The old hardcoded login (`admin@gulmuhammad.pk` / `34663466`) has been replaced with
Firebase Authentication. You must create the admin user in the Firebase Console (step 4)
before the admin panel will work.

Customer signup/login also uses Firebase Auth — passwords are never stored in plain text
in Firestore.