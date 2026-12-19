# Cocina Guerrero — Web Application Feature Guide

A comprehensive overview of all customer-facing, administrative, architectural, and backend features implemented in the **Cocina Guerrero** web application.

---

## 1. Visual Design & Brand Architecture

- **Nocturnal Luxury & Artisanal Dark Slate Aesthetic:** Built with a dedicated Vanilla CSS design token system (`src/styles/variables.css`) featuring deep obsidian backgrounds (`#101214`), elevated bento surfaces (`#181A1E`), matte textured charcoal slate cards (`#1C1F22` with SVG grain overlay), and burnished gold/champagne accents (`#D4AF37`, `#D6C29F`).
- **Editorial Typography:** Pairs **Playfair Display / Cormorant Garamond** serifs for headlines and dish titles with **Plus Jakarta Sans** for clean UI legibility, eyebrow labels, and pricing.
- **Floating Glassmorphic Navigation Bar:** Sticky top bar (`Navbar.jsx`) with dark frosted-glass blur, scroll-aware border intensification, active route underline indicators, live cart item counter badge, Client Portal / Sign In access, and direct Catering CTA.
- **Mobile-First Responsive Layout:** Built with Vanilla CSS Flexbox across mobile (`320px–767px`), tablet (`768px+`), and desktop (`1024px+`, `1240px` max container), including a slide-over **Mobile Navigation Drawer** (`MobileMenu.jsx`) and a floating **Mobile Bottom Cart Bar** that appears automatically when items are in the cart.

---

## 2. Landing Experience (`/`)

- **Full-Bleed Chef Hero (`HeroChef.jsx`):** High-priority (`fetchPriority="high"`) atmospheric widescreen photo of Chef Guerrero on the flattop grill with directional obsidian scrim, brand eyebrow badge, display headline, signature tagline (*"We cook when you don't want to!"*), and dual CTAs (**Order Online** and **Book Chef Guerrero**).
- **Floating 3-Column Spotlight Bento Strip (`SpotlightBento.jsx`):** Anchored across a glowing gold horizon accent line featuring:
  1. **A Taste of Our Heritage:** Chef plating portrait and brand mission quote.
  2. **Featured Tonight — Artisanal Quesadilla Plate:** Direct one-click button to customize and order the featured special.
  3. **Private Catering & Events:** 5.0-star rating display and instant **Get Quote** shortcut.
- **El Menú — Crafted Slate Platter Grid (`SlatePlatterGrid.jsx`):**
  - Interactive category filter pills (**All Dishes**, **Plates**, **Quesadillas**, **Wings & Skewers**, **Sides & Snacks**).
  - Horizontal 2-column dark-slate dish cards (`DishCard.jsx`) with overhead flat-lay photography, burnished gold artisanal seal badges (`01`–`04`), flavor/protein tags, real-time **Sold Out** state handling, and **Add to Order** triggers.
  - **Quick-Access Utility Bento Row:** Dedicated spotlight cards for **Walking Tacos ($12)**, **Sides & Proteins** (with one-click quick-add chips for Chips & Queso, Homemade Rice, and Homemade Beans), and **Catering Packages**.
- **Our Story, Real Kitchen Gallery & Testimonials (`BentoPhilosophy.jsx`):**
  - Asymmetric 8/4 Bento philosophy module featuring Chef Guerrero on the flattop grill and blue-corn street tacos.
  - 4-card photographic gallery showcasing real Cocina Guerrero dishes (blue-corn street tacos & jalapeño poppers, chipotle crema quesadilla, Sunday brunch spread, and marinated artisanal plates).
  - Guest acclaim section with verified 5-star testimonials and direct Instagram links (`@cocinaguerrero81777`) in both the Story section and Footer.

---

## 3. Interactive Food-on-the-Go Ordering

- **Dedicated Full Menu Page (`/menu` — `MenuPage.jsx`):**
  - Semantic `<search>` bar filtering dishes in real time by name, description, protein, or wing flavor.
  - Category tabs separating **Signature Plates & Entrees** and **Homemade Sides & Shareables**.
  - Live **Kitchen Stock** badge when synchronized with Firestore.
  - Global modifier reference card listing all proteins (**Pollo**, **Asada**, **Al Pastor**) and wing flavors (**Buffalo**, **Lemon Pepper**, **Al Pastor**, **Hot Honey**).
- **Dish Customization Modal (`DishDetailModal.jsx`):**
  - Native top-layer `<dialog>` modal with Escape, close button, and click-outside light dismissal.
  - Required modifier radio groups (Protein Choice, Salsa Choice, Wing Flavor, Chip Choice) with sensible defaults.
  - Optional paid add-on checkboxes (e.g., *Add Protein to Nacho Cajeros +$3.00*, *Extra Crema Chipotle*, *Fresh House Guacamole*, *Extra Cajun Garlic Butter Sauce*, *Extra House Queso*) with conditional protein sub-selection.
  - Quantity stepper and dynamic unit/line-total price calculation.
- **Persistent Slide-Over Cart & Checkout Drawer (`CartDrawer.jsx`):**
  - Persists cart contents across page reloads via `localStorage` (`CartContext.jsx`).
  - Line-item customization summaries, quantity +/- controls, item removal, and live **Subtotal + Estimated Tax (8.25%) + Total** breakdown.
  - Integrated pickup checkout form (Pickup Name, Mobile Phone for alerts, Preferred Pickup Window selector, Kitchen Notes / Allergies).
  - Automatic sign-in prompt for guests before order submission, followed by an instant in-drawer confirmation view with order reference ID and direct link to live order tracking.

---

## 4. Private Catering & Event Booking (`/catering`)

- **3-Step Guided Catering Wizard (`CateringPage.jsx`):**
  - Accessible visual step progress indicator (`Event Details` → `Menu & Style` → `Contact & Send`) with focus management between steps and preserved state when navigating backward.
  - **Step 1 (Event Details):** Target event date picker (disabling past dates), guest count (`10–500`), event type radio options (*Private Dinner, Birthday, Corporate, Brunch, Wedding / Celebration*), and venue location.
  - **Step 2 (Menu & Style):** Service style selection (*Full-Service Private Chef, Artisanal Taco Bar, Plated Multi-Course Dining, Drop-Off Trays*), multi-select catering menu highlights, budget tier selector, and dietary/allergy notes.
  - **Step 3 (Contact & Confirmation):** Live event summary banner, pre-filled client contact fields for signed-in users, and submission directly to Firebase with instant confirmation ID.
- **Catering Showcase Sidebar:** Highlights what is included with Chef Guerrero's private hospitality service alongside real past event spread photography.

---

## 5. Authentication & Client Portal (`/account`)

- **Frictionless Sign-In & Sign-Up (`LoginModal.jsx`, `AuthContext.jsx`):**
  - Supports **Email/Password** registration & sign-in plus one-click **Google Sign-In** via Firebase Authentication.
  - Accessible password visibility toggle (`aria-pressed`), proper `autoComplete` hints, friendly error messaging, and automatic Firestore profile creation (`users/{uid}`) with default `role: "customer"`.
- **Protected Client Portal (`AccountPage.jsx`, `ProtectedRoute.jsx`):**
  - **My Orders Tab:** Real-time Firestore listener displaying order history, live 4-stage visual progress tracker (`Pending` → `Preparing` → `Ready` → `Completed`), itemized modifiers, and a one-click **Reorder** button that reloads any past order directly into the cart.
  - **My Catering Requests Tab:** Tracks submitted private event inquiries, live status badges (`new`, `reviewed`, `quoted`, `confirmed`, `declined`), and displays Chef Guerrero's official **Estimated Quote** and **Response Notes** when updated.
  - **Profile Details Tab:** Allows customers to update their display name and mobile phone number.

---

## 6. Chef Admin Command Center (`/admin`)

- **Role-Protected Access (`AdminPage.jsx`, `ProtectedRoute.jsx`):** Restricted to authenticated accounts with `role: "admin"` in Firestore (`users/{uid}`) or an `admin: true` Firebase custom claim.
- **Active Orders Queue:** Real-time stream of all incoming food-on-the-go orders showing customer contact info, pickup windows, item modifiers, kitchen notes, totals, and instant status dropdowns (`pending`, `preparing`, `ready`, `completed`, `cancelled`).
- **Real-Time Menu Stock & Dish Editor:**
  - **Add & Edit Menu Items (`MenuItemFormModal.jsx`):** Full dark-mode editor allowing admins to create new dishes or edit existing ones with Firebase Storage photo uploads (or direct image URLs), name, price, category, filter tab, highlight badge, description, display order, Signature Grid toggle, required customer modifier presets, and custom paid add-ons — plus item deletion with inline confirmation.
  - One-click **Seed Menu to Firestore** button to initialize or sync the official 8-item Cocina Guerrero catalog.
  - Instant **Mark Sold Out / Mark In Stock** toggles per dish that propagate live to all customer browsers.
- **Super Admin Account Management (`AdminAccountsPanel.jsx`):**
  - Exclusive **Admin Accounts** tab visible only to verified Super Admins (`superAdmin: true` custom claim).
  - Create new admin logins or promote existing user emails via secure server-side Cloud Functions (`createAdminAccount`, `listAdminUsers`, `revokeAdminAccount`), view all active admins, and revoke non-super-admin access.
- **Catering Inquiry Management:** View every incoming event request with guest count, event date, selected spreads, and dietary notes; update inquiry status, attach a dollar quote, and send a Chef Response Note directly to the client's portal.

---

## 7. Firebase Backend, Security & Serverless API

- **Firestore Real-Time Data Model:** Structured collections for `users`, `menuItems`, `orders`, and `cateringInquiries` with composite query indexes defined in `firestore.indexes.json`.
- **Serverless Cloud Functions (Node.js 22 — `functions/index.js`):**
  1. `validateAndCreateOrder` *(HTTPS Callable)*: Verifies every item and add-on price server-side against Firestore (preventing client-side price tampering), enforces item availability, computes authoritative subtotal/tax/total, and creates the order document.
  2. `submitCateringInquiry` *(HTTPS Callable)*: Validates required event fields, sanitizes/bounds inputs, writes the inquiry document, and logs/triggers Chef notification hooks.
  3. `onOrderStatusUpdate` *(Firestore 2nd-Gen Trigger)*: Monitors `orders/{orderId}` status transitions and dispatches pickup-ready notification hooks when an order moves to `ready`.
- **Production Security Rules:**
  - **`firestore.rules`:** Enforces strict schema whitelists (`hasOnly`), type/range/length validation, immutable ownership and timestamp fields, prevention of customer-to-admin privilege escalation, and valid status transition workflows on both `create` and `update`.
  - **`storage.rules`:** Public read access for `/assets/hero/`, `/assets/menu/`, and `/assets/gallery/` with admin-only validated image uploads (`jpeg`, `png`, `webp`, `avif`, max 10 MB) and default deny everywhere else.

---

## 8. Accessibility, Performance & Code Architecture

- **Strict Vanilla Stack:** React 19 with Vanilla JavaScript (`.js` / `.jsx` only — zero TypeScript), `react-router-dom` v7 client-side routing, React Context API state management, and zero CSS frameworks.
- **Accessibility & Modern Web Standards:**
  - Native `<dialog>` top-layer modals and drawers with `overscroll-behavior: contain` scroll locking and light-dismiss fallbacks.
  - Semantic HTML landmarks (`<header>`, `<nav>`, `<main>`, `<search>`, `<footer>`), skip-to-content link, `<fieldset>`/`<legend>` option groups, `aria-live` toast notifications (`ToastContext.jsx`), keyboard navigation, and `prefers-reduced-motion` compliance.
- **Performance Optimization:** Optimized local imagery, `fetchPriority="high"` on the hero LCP image, `loading="lazy"` on below-the-fold cards/gallery images, and Vite manual chunk splitting (`react`, `firebase`, `icons`).
