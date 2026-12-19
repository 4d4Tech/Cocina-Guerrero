# Technical Architecture & Business Requirements Specification

**Business Name:** Cocina Guerrero\
**Target Build Environment:** Google Antigravity\
**Companion Document:** `design_spec_sheet.md` (Visual & UI/UX Foundation)

---

## 1. Business Overview & Brand Identity

**Cocina Guerrero** is a scratch-made culinary brand led by a private chef sharing culture and heritage through bold, homemade Mexican and fusion cuisine.

* **Brand Ethos / Tagline:** *"We cook when you don't want to!!"*
* **Core Mission:** Sharing culture and life through delicious, homemade meals made completely from scratch.
* **Dual Business Model:**
  1. **Food-on-the-Go (Quick Service / Pop-Up Ordering):** Regular customers browsing the active menu, customizing proteins/flavors/add-ons, and placing orders for pickup or local pop-up events.
  2. **Private Catering & Custom Events:** Clients booking the chef for private dining, parties, brunches, and corporate events (leveraging the chef's broader repertoire seen in the gallery, including brunch spreads, blue-corn street tacos, and custom plates).
* **Visual Alignment:** The authentic action photography of the chef cooking on the flattop and skillet will anchor the **Full-Bleed Hero** and **Bento Story** sections defined in `design_spec_sheet.md`, while overhead shots of the dishes will populate the **Slate Platter Grid**.

---

## 2. Menu, Pricing & Product Data Specification

The following structured catalog is extracted from the official Cocina Guerrero menu (with minor flyer typos standardized for production). All items should be seeded into Firestore so the chef can update prices or toggle availability dynamically.

### 2.1 Signature Plates (Entrees)

| Item Name | Base Price | Description | Required Modifiers | Optional Add-Ons |
| :--- | :--- | :--- | :--- | :--- |
| **Taco Plate** | `$14.00` | 4 tacos served with a side of homemade rice and beans, and your choice of salsa. | Protein Choice, Salsa Choice | Extra Salsa |
| **Quesadilla** | `$15.00` | 12-inch quesadilla with your choice of protein, served with homemade rice, beans, and crema chipotle. | Protein Choice | Extra Crema / Guac |
| **Wing Plate** | `$20.00` | 5 wings with your choice of flavor, served with a side of *nacho cajeros* (beans, queso, pico). | Wing Flavor | Add Protein (`+$3.00`) |
| **Seafood Boil Skewers** | `$20.00` | 4 skewers with grilled shrimp, smoked sausage, grilled corn, and grilled potato, brushed in garlic butter; served with Cajun garlic butter sauce and queso. | None | Extra Sauce |
| **Walking Tacos** | `$12.00` | Your choice of chips and protein, topped with house-made queso, elote, salsa, cilantro, and cebolla. | Chip Choice, Protein Choice, Salsa Choice | Extra Queso |

### 2.2 Sides

| Item Name | Price |
| :--- | :--- |
| **Homemade Rice** | `$3.00` |
| **Homemade Beans** | `$3.00` |
| **Chips & Queso** | `$9.00` |

### 2.3 Global Modifiers

* **Proteins:** `Pollo`, `Asada`, `Al Pastor`
* **Wing Flavors:** `Buffalo`, `Lemon Pepper`, `Al Pastor`, `Hot Honey`

---

## 3. Tech Stack & Frontend Architecture

### 3.1 Frontend Stack

* **Framework:** React JS (**strictly Vanilla JavaScript** — `.js` / `.jsx` files only; **no TypeScript**).
* **Routing:** `react-router-dom` for client-side navigation (`/`, `/menu`, `/catering`, `/account`, `/admin`).
* **State Management:** React Context API (`AuthContext`, `CartContext`, `MenuContext`) to keep the bundle lightweight and dependency-free.
* **Styling:** **Vanilla CSS** (no Tailwind or heavy UI frameworks).
  * Global design tokens from `design_spec_sheet.md` defined in `src/styles/variables.css`.
  * Layout managed primarily via **CSS Flexbox** (`display: flex`, `flex-wrap`, `gap`) paired with mobile-first responsive media queries.

### 3.2 Responsive Breakpoint Strategy (Vanilla CSS)

Build mobile-first, scaling upward using consistent media queries:

* **Mobile (Default):** `320px – 767px` (Single-column flex stacks, bottom-anchored mobile cart bar, collapsible hamburger nav).
* **Tablet:** `@media (min-width: 768px)` (2-column flex wrap for Slate Platter dish cards, expanded header).
* **Desktop:** `@media (min-width: 1024px)` (Full 1280px max-width container, 8/4 Bento split, full horizontal navbar).

### 3.3 Recommended Frontend Folder Structure

```text
src/
├── assets/               # Local fallback icons / SVG grain textures
├── components/
│   ├── layout/           # Navbar.jsx, Footer.jsx, MobileMenu.jsx
│   ├── home/             # HeroChef.jsx, BentoPhilosophy.jsx, SlatePlatterGrid.jsx
│   ├── menu/             # DishCard.jsx, DishDetailModal.jsx, CartDrawer.jsx
│   └── auth/             # LoginModal.jsx, ProtectedRoute.jsx
├── context/              # AuthContext.jsx, CartContext.jsx
├── firebase/             # firebaseConfig.js, authService.js, firestoreService.js
├── pages/                # HomePage.jsx, MenuPage.jsx, CateringPage.jsx, AccountPage.jsx, AdminPage.jsx
├── styles/               # variables.css, global.css, layout.css, components.css
├── App.jsx
└── main.jsx
```

---

## 4. Backend Architecture (Google Firebase)

### 4.1 Firestore Database Schema

Use the following top-level collections to support both Food-on-the-Go ordering and Catering management:

#### `users/{uid}`

Stores client profiles for both catering clients and food-on-the-go regulars.

```json
{
  "uid": "string",
  "email": "string",
  "displayName": "string",
  "phone": "string",
  "role": "customer | admin",
  "savedAddresses": ["string"],
  "createdAt": "timestamp"
}
```

#### `menuItems/{itemId}`

Powers the Slate Platter Showcase and interactive ordering menu.

```json
{
  "name": "Wing Plate",
  "category": "entree | side | catering_special",
  "price": 20.00,
  "description": "5 wings your choice of flavor, served with nacho cajeros...",
  "imageUrl": "https://firebasestorage.googleapis.com/...",
  "isSignature": true,
  "isAvailable": true,
  "modifiers": {
    "flavors": ["Buffalo", "Lemon Pepper", "Al Pastor", "Hot Honey"],
    "addOns": [{ "name": "Add Protein", "price": 3.00 }]
  }
}
```

#### `orders/{orderId}`

Tracks food-on-the-go orders placed by authenticated users.

```json
{
  "userId": "string",
  "customerName": "string",
  "customerPhone": "string",
  "items": [
    {
      "itemId": "string",
      "name": "Taco Plate",
      "quantity": 2,
      "selectedModifiers": { "protein": "Asada", "salsa": "Verde" },
      "lineTotal": 28.00
    }
  ],
  "subtotal": 28.00,
  "tax": 2.31,
  "total": 30.31,
  "status": "pending | preparing | ready | completed | cancelled",
  "pickupTime": "timestamp",
  "createdAt": "timestamp"
}
```

#### `cateringInquiries/{inquiryId}`

Tracks private event and catering booking requests.

```json
{
  "userId": "string",
  "clientName": "string",
  "clientEmail": "string",
  "clientPhone": "string",
  "eventDate": "timestamp",
  "guestCount": 40,
  "eventType": "Private Dinner | Birthday | Corporate | Brunch",
  "preferredMenuItems": ["Taco Plate", "Seafood Boil Skewers", "Custom Brunch"],
  "dietaryNotes": "string",
  "estimatedBudget": "string",
  "status": "new | reviewed | quoted | confirmed | declined",
  "createdAt": "timestamp"
}
```

### 4.2 Firebase Storage Bucket Structure

Organize all media assets in Firebase Storage with public read access for menu/hero imagery and admin-only write access:

* `/assets/hero/` — Full-bleed chef action photography (WebP optimized).
* `/assets/menu/` — Overhead flat-lay dish photography for the Slate Platter Grid.
* `/assets/gallery/` — Catering spreads, brunch dishes, and behind-the-scenes photos.

### 4.3 Firebase Authentication

* **Providers:** Email/Password and Google Sign-In (for frictionless mobile checkout).
* **Access Control:**
  * Guests can browse the site, view the menu, and inspect dish modals without logging in.
  * Authentication is required to submit a **Food-on-the-Go Order**, submit a **Catering Booking Request**, or view **Order/Booking History**.
  * Custom claims or Firestore `role: "admin"` field restricts `/admin` routes to the Chef.

### 4.4 Firebase Cloud Functions (Serverless API)

Deploy Node.js (Vanilla JS) Cloud Functions for secure server-side logic:

1. `validateAndCreateOrder` (HTTPS Callable): Verifies item prices directly against Firestore (preventing client-side price tampering), calculates totals, writes the order document, and returns an order confirmation ID.
2. `submitCateringInquiry` (HTTPS Callable): Validates required event fields, writes to `cateringInquiries`, and triggers a notification email/SMS to the Chef.
3. `onOrderStatusUpdate` (Firestore Trigger): Watches `orders/{orderId}` for status changes (e.g., `preparing` $\rightarrow$ `ready`) and dispatches a confirmation/pickup-ready notification to the customer.

---

## 5. Core Functional & UX Requirements

1. **Interactive Menu & Customization:** Clicking any dish on the Slate Platter Grid opens the dark-mode **Dish Detail Modal**, allowing users to select required modifiers (e.g., Protein: Pollo/Asada/Al Pastor; Wing Flavor; Add Protein `+$3`) and add to a slide-over **Cart Drawer**.
2. **Dual-Path User Dashboard (`/account`):** Logged-in users can view two clean tabs:
   * *My Orders:* Live status tracker for food-on-the-go orders + one-click *"Reorder"* button.
   * *My Catering Requests:* Status of submitted event inquiries and chef quotes.
3. **Catering Booking Flow (`/catering`):** A guided, multi-step dark-mode form where clients select event date, guest count, service style, and desired dishes, paired with a gallery of the chef's catering spreads.
4. **Chef Admin Panel (`/admin`):** Mobile-friendly dashboard for the chef to:
   * Toggle menu items *In Stock / Sold Out* in real time.
   * Update incoming food-on-the-go order statuses (`Pending` $\rightarrow$ `Preparing` $\rightarrow$ `Ready`).
   * Review and respond to incoming catering inquiries.
5. **Social Media Integration:** Prominent, clean links in the Footer and About/Bento section connecting to Cocina Guerrero's social channels as requested in the brand bio.