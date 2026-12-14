# Gul Muhammad Shoemakers — V25.3

A responsive React + Vite footwear storefront with a LocalStorage-powered demo admin dashboard. The code is grouped by responsibility so you can copy and reuse components without moving the whole application.

## Requirements

- Node.js 20.19 or newer
- npm
- Git (for GitHub/Vercel deployment)

## Run locally

1. Extract this ZIP.
2. Open the `gul-muhammad-shoemakers` folder in VS Code.
3. Open the VS Code terminal in that folder.
4. Install dependencies and start Vite:

```bash
npm install
npm run dev
```

5. Open the local URL printed in the terminal (normally `http://localhost:5173`).

Create and preview a production build:

```bash
npm run build
npm run preview
```

Format the source files:

```bash
npm run format
```

## Demo admin login

- Route: `/admin/login`
- Email: `admin@gulmuhammad.pk`
- Password: `34663466`

These are demo credentials only. Customer passwords are stored in browser LocalStorage for this academic prototype. This is not secure authentication and must not be used for real customer accounts or real customer data.

## Customer accounts, password reset and Pakistan checkout

- Men, Women and Kids each have their own collection route and department navigation menu.
- Customer registration and sign-in use the saved LocalStorage user list. Duplicate emails and incorrect credentials show clear errors; successful registration and sign-in show confirmation messages.
- The **Forgot password** page checks whether the email exists in LocalStorage, validates the new password and confirmation, then updates the saved password. An unknown email shows an error. This is a classroom/demo flow, not a real email-based recovery system.
- Cart items, quantities and coupon selection persist in LocalStorage across refreshes. Stock is checked again before an order is placed.
- Checkout is Pakistan-only: full name, email, Pakistani mobile number, street address, city and a five-digit postal code. The saved order country is always Pakistan; no international country selector is provided.
- Cash on Delivery and Advance Payment are demo-only choices. No payment is processed.
- The first-run migration converts the older USD demo catalog, cart and saved order amounts to PKR using a fixed illustrative rate of PKR 280 per USD.

## Customer and admin sessions are separate

Customer sign-in is stored under `gm-user-session`; admin sign-in is stored under `gm-admin-session`. Signing into the admin dashboard in one tab will no longer replace the customer session in another tab. Both sessions can remain active in the same browser. Store data and orders still synchronize between tabs through the browser's `storage` event.

## Order management and customer spending

- Open **Admin → Orders & Status**.
- Select **View details** on any order to see customer name, email, phone, Pakistan delivery address, city, postal code, payment method, item names, sizes, quantities, subtotal, coupon, discount and total.
- The order status can be changed from the table or the detail view.
- Customer lifetime spending is calculated from all saved orders matching the customer's email (case-insensitive), rather than a one-time value saved at registration. New orders therefore update the customer total automatically.
- The customer's account page also displays lifetime spending and their order history.

Older orders can only show the information that was originally saved. If a previous order did not contain a phone number, street address or item breakdown, the details view will label that field as unavailable; it cannot recreate information that was never stored.

## Manage storefront content from the admin

Open **Admin → Website Content** to edit the homepage hero eyebrow, headline and description, About page headline and introduction, and add, remove or replace hero carousel images using direct image URLs. Changes are saved in browser LocalStorage and appear on the storefront.

The collection page includes department, footwear style, seasonal collection, material/fabric, search and price sorting filters. Product cards support an alternate image on hover; add its URL in **Admin → Catalog & Stock**. Products can be assigned a Summer, Winter or All Season label and a material/fabric value.

## Change homepage slider and common images

Edit `src/data/homeSlides.js` to add, remove or reorder default hero slides when not using the admin content editor. Each slide has:

```js
{
  image: 'https://your-image-url.jpg',
  label: 'YOUR CAMPAIGN TITLE',
  number: '01 / 03',
  alt: 'Accessible image description'
}
```

Edit `src/data/images.js` to change common photos used elsewhere (craftsmanship, account, sale and department hero imagery). Keep image URLs direct and publicly accessible. The hero image container has a fixed responsive frame and uses `object-fit: cover`, so a portrait or landscape image won't stretch the homepage layout as it changes slides.

Product images and starter products are in `src/data/products.js`. Admin-created product images are entered as image URLs in the admin catalogue.

## Main project structure

```text
gul-muhammad-shoemakers/
├── public/
│   └── assets/                 # Logo and static assets
├── src/
│   ├── admin/                  # Admin pages and management screens
│   ├── components/             # Reusable buttons, icons and product cards
│   ├── context/                # Shared storefront state
│   ├── data/                   # Products, categories, slider and image URLs
│   ├── layouts/                # Storefront header, footer and layout
│   ├── pages/                  # Customer-facing routes
│   ├── services/               # LocalStorage helpers
│   ├── styles/                 # Global and responsive styling
│   └── main.jsx                # Routes and app entry point
├── design-reference/           # Original Stitch HTML/design references
├── index.html
├── package.json
├── vite.config.js
└── vercel.json
```

## GitHub and Vercel deployment

### Push to GitHub

Create a new empty GitHub repository, then run these commands from the project root:

```bash
git init
git add .
git commit -m "Add Gul Muhammad Shoemakers storefront"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
git push -u origin main
```

Replace the remote URL with your own GitHub repository URL.

### Deploy on Vercel

1. Sign in to Vercel and choose **Add New → Project**.
2. Import the GitHub repository.
3. Set the Root Directory to the folder containing this `package.json` (normally the repository root).
4. Vercel should detect Vite. The included `vercel.json` explicitly sets:
   - Install command: `npm install`
   - Build command: `npm run build`
   - Output directory: `dist`
5. Deploy. The rewrite in `vercel.json` sends React Router paths (such as `/admin/login`, `/account` and `/sale`) to `index.html`, preventing direct-route 404 errors on refresh.

If you see a build error, open Vercel → Project → Deployments → failed deployment → Build Logs and check the first error. Confirm the Root Directory contains `package.json` and that the selected Node version is 20.19 or newer.

## Important LocalStorage limitations

This is a front-end demonstration, not a production commerce backend:

- Products, users, orders, coupons and contact messages are stored in the browser that created them.
- LocalStorage is not shared between different customers, browsers or devices. Separate devices won't see each other's orders.
- Demo passwords are not securely hashed, and the admin password is visible in the client bundle. Anyone can inspect or change LocalStorage.
- There is no real payment gateway, server-side validation, inventory locking or email notification.

Before taking real orders, replace the demo storage and authentication with a secure backend/database and server-side admin authorization.


## V6 interface improvements

- Mobile-first bottom navigation dock for Home, Shop, Search, Account and Bag, with active-page states and safe-area spacing.
- Compact mobile header with a dedicated menu drawer and responsive search panel.
- Persistent Light / Dark appearance switch. Dark mode uses a deep plum-burgundy palette with warm ivory text and amber accents, rather than simply inverting the existing burgundy theme.
- Smooth anchor and route scrolling, subtle scroll-triggered section reveals, refined hover/tap feedback and reduced-motion accessibility support.
- A shared collection search entry point that opens the all-footwear collection with the search term applied.

The appearance preference is saved in the current browser using `gm-theme`. It does not change customer/admin authentication or order storage.


## V7 updates
- Desktop department mega menus now open with a smooth fade/slide transition and animated chevron.
- Customers can review each item from an order only after its status is marked **Delivered**. Reviews are publicly visible on the homepage and can be edited by the customer.
- Admins can review and delete public customer reviews from **Admin → Customer Reviews**.
- Expanded dark-theme contrast fixes for storefront forms, collection panels, product details, account pages and admin screens.

Reviews and orders are still stored in browser LocalStorage in this demo build. A real public multi-customer store needs a shared backend/database and server-side authentication; LocalStorage data is not shared between visitors or devices.


## V25 QA hardening
- Added guarded browser-storage helpers to prevent storage exceptions from crashing initialization and persistence.
- Added deleted-seed product tombstones, SKU collision checks, missing-product cart protection, and unique order identifiers.
- Lazy-loaded admin screens and added admin JSON backup export/restore.
- Guest checkout no longer creates a customer session automatically.


## V25.1 hotfix
- Fixed StoreProvider persistence effects so they never return storage helper booleans as React effect cleanup values.
- Made order ID generation compatible with browsers where `crypto.randomUUID` is missing or not callable.


## V25.2 update
- Added a dedicated 404 page for unknown routes.
- Revenue reports count delivered Cash on Delivery orders and Advance Payment orders marked Paid; cancelled, pending and unpaid advance orders are excluded.
- Cancelling an order restores its reserved stock once; reopening it checks and reserves stock again.
- Added payment-status editing to order details.
- Kept PDF receipts and reports in English with Latin-safe punctuation and improved receipt payment/delivery details.
- Added accessible toast notifications, visible focus styles, reduced-motion support, and mobile/tablet layout refinements.
