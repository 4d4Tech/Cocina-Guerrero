const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { onDocumentUpdated } = require('firebase-functions/v2/firestore');
const logger = require('firebase-functions/logger');
const { initializeApp } = require('firebase-admin/app');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');

initializeApp();
const db = getFirestore();

const TAX_RATE = 0.0825;

// Fallback price catalog if menuItems has not yet been seeded in Firestore
const FALLBACK_PRICES = {
  'taco-plate': { name: 'Taco Plate', price: 14.0, addOns: { 'Extra Salsa': 1.5, 'Side of Guacamole': 2.5 } },
  quesadilla: {
    name: 'Quesadilla',
    price: 15.0,
    addOns: { 'Extra Crema Chipotle': 1.5, 'Fresh House Guacamole': 2.5 },
  },
  'wing-plate': {
    name: 'Wing Plate',
    price: 20.0,
    addOns: { 'Add Protein to Nacho Cajeros': 3.0, 'Extra House Queso': 2.5 },
  },
  'seafood-boil-skewers': {
    name: 'Seafood Boil Skewers',
    price: 20.0,
    addOns: { 'Extra Cajun Garlic Butter Sauce': 2.0, 'Extra House Queso': 2.5 },
  },
  'walking-tacos': { name: 'Walking Tacos', price: 12.0, addOns: { 'Extra House Queso': 2.0 } },
  'chips-and-queso': {
    name: 'Chips & Queso',
    price: 9.0,
    addOns: { 'Add Protein (Pollo / Asada / Al Pastor)': 3.0, 'Add House Salsa': 1.5 },
  },
  'homemade-rice': { name: 'Homemade Rice', price: 3.0, addOns: {} },
  'homemade-beans': { name: 'Homemade Beans', price: 3.0, addOns: {} },
};

/**
 * 1. validateAndCreateOrder (HTTPS Callable)
 * Verifies item prices directly against Firestore (preventing client-side price tampering),
 * calculates subtotal/tax/total, writes the order document, and returns the order confirmation ID.
 */
exports.validateAndCreateOrder = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'Please sign in to place a food-on-the-go order.');
  }

  const { customerName, customerPhone, pickupTime, notes = '', items } = request.data || {};

  if (!customerName || typeof customerName !== 'string' || customerName.trim().length < 2) {
    throw new HttpsError('invalid-argument', 'A valid customer name is required.');
  }
  if (!customerPhone || typeof customerPhone !== 'string' || customerPhone.trim().length < 7) {
    throw new HttpsError('invalid-argument', 'A valid phone number is required.');
  }
  if (!Array.isArray(items) || items.length === 0 || items.length > 50) {
    throw new HttpsError('invalid-argument', 'Order must contain between 1 and 50 items.');
  }

  const validatedItems = [];
  let subtotal = 0;

  for (const rawItem of items) {
    const itemId = String(rawItem.itemId || '').trim();
    const quantity = Number.parseInt(rawItem.quantity, 10);

    if (!itemId || Number.isNaN(quantity) || quantity < 1 || quantity > 25) {
      throw new HttpsError('invalid-argument', 'Invalid menu item or quantity.');
    }

    const menuSnap = await db.collection('menuItems').doc(itemId).get();
    let authoritativeName = '';
    let basePrice = 0;
    let allowedAddOns = {};

    if (menuSnap.exists) {
      const data = menuSnap.data();
      if (data.isAvailable === false) {
        throw new HttpsError('failed-precondition', `${data.name} is currently sold out.`);
      }
      authoritativeName = data.name;
      basePrice = Number(data.price);
      if (data.modifiers && Array.isArray(data.modifiers.addOns)) {
        for (const addon of data.modifiers.addOns) {
          allowedAddOns[addon.name] = Number(addon.price || 0);
        }
      }
    } else if (FALLBACK_PRICES[itemId]) {
      authoritativeName = FALLBACK_PRICES[itemId].name;
      basePrice = FALLBACK_PRICES[itemId].price;
      allowedAddOns = FALLBACK_PRICES[itemId].addOns;
    } else {
      throw new HttpsError('not-found', `Menu item "${itemId}" was not found.`);
    }

    let addOnSum = 0;
    const verifiedAddOns = [];
    if (Array.isArray(rawItem.selectedAddOns)) {
      for (const addOn of rawItem.selectedAddOns) {
        const addOnName = String(addOn.name || '').trim();
        if (Object.prototype.hasOwnProperty.call(allowedAddOns, addOnName)) {
          const authoritativeAddOnPrice = allowedAddOns[addOnName];
          addOnSum += authoritativeAddOnPrice;
          verifiedAddOns.push({ name: addOnName, price: authoritativeAddOnPrice });
        }
      }
    }

    const unitPrice = Number((basePrice + addOnSum).toFixed(2));
    const lineTotal = Number((unitPrice * quantity).toFixed(2));
    subtotal += lineTotal;

    validatedItems.push({
      itemId,
      name: authoritativeName,
      quantity,
      unitPrice,
      selectedModifiers: rawItem.selectedModifiers || {},
      selectedAddOns: verifiedAddOns,
      lineTotal,
    });
  }

  subtotal = Number(subtotal.toFixed(2));
  const tax = Number((subtotal * TAX_RATE).toFixed(2));
  const total = Number((subtotal + tax).toFixed(2));

  const orderDoc = {
    userId: request.auth.uid,
    customerName: customerName.trim().slice(0, 120),
    customerPhone: customerPhone.trim().slice(0, 30),
    customerEmail: request.auth.token.email || '',
    items: validatedItems,
    subtotal,
    tax,
    total,
    status: 'pending',
    pickupTime: String(pickupTime || 'ASAP (20–30 mins)').slice(0, 80),
    notes: String(notes || '').trim().slice(0, 500),
    createdAt: FieldValue.serverTimestamp(),
  };

  const docRef = await db.collection('orders').add(orderDoc);
  logger.info('Created verified Cocina Guerrero order', { orderId: docRef.id, uid: request.auth.uid, total });

  return {
    orderId: docRef.id,
    subtotal,
    tax,
    total,
    status: 'pending',
  };
});

/**
 * 2. submitCateringInquiry (HTTPS Callable)
 * Validates required event fields, writes to `cateringInquiries`, and logs/dispatches a notification for Chef Guerrero.
 */
exports.submitCateringInquiry = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'Please sign in to submit a private catering inquiry.');
  }

  const data = request.data || {};
  const clientName = String(data.clientName || '').trim();
  const clientEmail = String(data.clientEmail || request.auth.token.email || '').trim();
  const clientPhone = String(data.clientPhone || '').trim();
  const eventDate = String(data.eventDate || '').trim();
  const guestCount = Number.parseInt(data.guestCount, 10);
  const eventType = String(data.eventType || '').trim();

  if (clientName.length < 2 || !clientEmail.includes('@') || clientPhone.length < 7) {
    throw new HttpsError('invalid-argument', 'Please provide valid client contact details.');
  }
  if (!eventDate || Number.isNaN(guestCount) || guestCount < 1 || guestCount > 2000) {
    throw new HttpsError('invalid-argument', 'Please provide a valid event date and guest count.');
  }
  if (!eventType) {
    throw new HttpsError('invalid-argument', 'Please select an event type.');
  }

  const inquiryDoc = {
    userId: request.auth.uid,
    clientName: clientName.slice(0, 120),
    clientEmail: clientEmail.slice(0, 160),
    clientPhone: clientPhone.slice(0, 30),
    eventDate: eventDate.slice(0, 60),
    guestCount,
    eventType: eventType.slice(0, 80),
    serviceStyle: String(data.serviceStyle || 'Full-Service Private Chef').slice(0, 100),
    eventLocation: String(data.eventLocation || '').trim().slice(0, 200),
    preferredMenuItems: Array.isArray(data.preferredMenuItems)
      ? data.preferredMenuItems.slice(0, 30).map((s) => String(s).slice(0, 100))
      : [],
    dietaryNotes: String(data.dietaryNotes || '').trim().slice(0, 1000),
    estimatedBudget: String(data.estimatedBudget || 'Flexible').slice(0, 80),
    status: 'new',
    createdAt: FieldValue.serverTimestamp(),
  };

  const docRef = await db.collection('cateringInquiries').add(inquiryDoc);

  // Hook point for transactional email/SMS provider (e.g., SendGrid / Resend / Twilio)
  logger.info('New catering inquiry submitted — notify Chef Guerrero', {
    inquiryId: docRef.id,
    clientName: inquiryDoc.clientName,
    eventDate: inquiryDoc.eventDate,
    guestCount: inquiryDoc.guestCount,
  });

  return {
    inquiryId: docRef.id,
    status: 'new',
  };
});

/**
 * 3. onOrderStatusUpdate (Firestore Trigger)
 * Watches `orders/{orderId}` for status changes and logs/dispatches pickup-ready notifications.
 */
exports.onOrderStatusUpdate = onDocumentUpdated('orders/{orderId}', async (event) => {
  const before = event.data?.before?.data();
  const after = event.data?.after?.data();
  if (!before || !after) return;

  if (before.status === after.status) return;

  const { orderId } = event.params;
  logger.info('Order status changed', {
    orderId,
    from: before.status,
    to: after.status,
    customerName: after.customerName,
    customerPhone: after.customerPhone,
  });

  if (after.status === 'ready') {
    // Hook point for Twilio SMS / SendGrid email pickup-ready alert
    logger.info('ORDER READY NOTIFICATION DISPATCHED', {
      orderId,
      to: after.customerEmail || after.customerPhone,
      message: `Hola ${after.customerName}! Your Cocina Guerrero order (#${orderId.slice(0, 6).toUpperCase()}) is hot and ready for pickup.`,
    });
  }
});
