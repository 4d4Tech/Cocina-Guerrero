# Cocina Guerrero — Bespoke Chef & Culinary Web Application

Built with **React (Vanilla JavaScript)**, **Vanilla CSS** (mobile-first Flexbox), and **Google Firebase** (`cocinaguerrero-4e950`).

## Local Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

## Firebase Backend Setup & Deployment (`cocinaguerrero-4e950`)

1. **Install Cloud Functions dependencies:**
   ```bash
   cd functions && npm install && cd ..
   ```
2. **Deploy Security Rules, Indexes, Functions, and Hosting:**
   ```bash
   npx firebase-tools login
   npx firebase-tools deploy --project cocinaguerrero-4e950
   ```
3. **Grant Chef Admin Access (`/admin`):**
   - Sign in once on the web app to create your profile document in Firestore (`users/{uid}`).
   - In Firebase Console → Firestore → `users/{uid}`, update `role` from `"customer"` to `"admin"`.
   - Visit `/admin` and click **Seed Menu to Firestore** to populate the live `menuItems` catalog for real-time In Stock / Sold Out toggling.
# Cocina-Guerrero
