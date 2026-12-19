import {
  addDoc,
  collection,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { db, functions } from './firebaseConfig';
import { SEED_MENU_ITEMS } from '../data/menuSeedData';

const TAX_RATE = 0.0825;

// ========================
// Menu Items (Real-time + Seeding)
// ========================
export function subscribeMenuItems(onData, onError) {
  const q = query(collection(db, 'menuItems'), orderBy('sortOrder', 'asc'));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      onData(items);
    },
    (error) => {
      if (onError) onError(error);
    }
  );
}

export async function seedMenuCatalogToFirestore() {
  const batch = writeBatch(db);
  for (const item of SEED_MENU_ITEMS) {
    batch.set(
      doc(db, 'menuItems', item.id),
      {
        name: item.name,
        category: item.category,
        subCategory: item.filterGroup || null,
        price: Number(item.price),
        description: item.description,
        imageUrl: item.imageUrl,
        badge: item.badge || null,
        isSignature: Boolean(item.isSignature),
        isAvailable: item.isAvailable !== false,
        modifiers: item.modifiers || null,
        sortOrder: Number(item.sortOrder || 0),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  }
  await batch.commit();
}

export async function toggleMenuItemAvailability(itemId, isAvailable) {
  const ref = doc(db, 'menuItems', itemId);
  await updateDoc(ref, {
    isAvailable,
    updatedAt: serverTimestamp(),
  });
}

export async function updateMenuItemPrice(itemId, price) {
  const ref = doc(db, 'menuItems', itemId);
  await updateDoc(ref, {
    price: Number(price),
    updatedAt: serverTimestamp(),
  });
}

// ========================
// Orders (Cloud Function primary + Firestore fallback)
// ========================
export async function placeFoodOrder({ user, customerName, customerPhone, pickupTime, notes, items }) {
  const payload = {
    customerName: customerName.trim(),
    customerPhone: customerPhone.trim(),
    pickupTime,
    notes: (notes || '').trim(),
    items: items.map((item) => ({
      itemId: item.itemId,
      name: item.name,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      selectedModifiers: item.selectedModifiers || {},
      selectedAddOns: item.selectedAddOns || [],
      lineTotal: Number((item.unitPrice * item.quantity).toFixed(2)),
    })),
  };

  // Try secure HTTPS Callable Cloud Function first
  try {
    const validateAndCreateOrder = httpsCallable(functions, 'validateAndCreateOrder');
    const result = await validateAndCreateOrder(payload);
    return {
      orderId: result.data.orderId,
      total: result.data.total,
      via: 'cloud-function',
    };
  } catch (fnError) {
    // Fallback to direct authenticated Firestore write if Cloud Functions are not deployed yet
    console.info('Cloud Function unavailable, falling back to Firestore write:', fnError.message);
    const subtotal = Number(
      payload.items.reduce((sum, item) => sum + item.lineTotal, 0).toFixed(2)
    );
    const tax = Number((subtotal * TAX_RATE).toFixed(2));
    const total = Number((subtotal + tax).toFixed(2));

    const docRef = await addDoc(collection(db, 'orders'), {
      userId: user.uid,
      customerName: payload.customerName,
      customerPhone: payload.customerPhone,
      customerEmail: user.email || '',
      items: payload.items,
      subtotal,
      tax,
      total,
      status: 'pending',
      pickupTime: payload.pickupTime,
      notes: payload.notes,
      createdAt: serverTimestamp(),
    });

    return {
      orderId: docRef.id,
      total,
      via: 'firestore-direct',
    };
  }
}

export function subscribeUserOrders(uid, onData, onError) {
  const q = query(
    collection(db, 'orders'),
    where('userId', '==', uid),
    orderBy('createdAt', 'desc')
  );
  return onSnapshot(
    q,
    (snapshot) => {
      onData(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
    },
    (error) => {
      if (onError) onError(error);
    }
  );
}

export function subscribeAllOrders(onData, onError) {
  const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      onData(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
    },
    (error) => {
      if (onError) onError(error);
    }
  );
}

export async function updateOrderStatus(orderId, status) {
  const ref = doc(db, 'orders', orderId);
  await updateDoc(ref, {
    status,
    updatedAt: serverTimestamp(),
  });
}

// ========================
// Catering Inquiries
// ========================
export async function createCateringInquiry({ user, formData }) {
  const payload = {
    clientName: formData.clientName.trim(),
    clientEmail: formData.clientEmail.trim(),
    clientPhone: formData.clientPhone.trim(),
    eventDate: formData.eventDate,
    guestCount: Number(formData.guestCount),
    eventType: formData.eventType,
    serviceStyle: formData.serviceStyle || 'Full-Service Private Chef',
    eventLocation: (formData.eventLocation || '').trim(),
    preferredMenuItems: formData.preferredMenuItems || [],
    dietaryNotes: (formData.dietaryNotes || '').trim(),
    estimatedBudget: formData.estimatedBudget,
  };

  try {
    const submitCateringInquiry = httpsCallable(functions, 'submitCateringInquiry');
    const result = await submitCateringInquiry(payload);
    return {
      inquiryId: result.data.inquiryId,
      via: 'cloud-function',
    };
  } catch (fnError) {
    console.info('Catering Cloud Function unavailable, falling back to Firestore write:', fnError.message);
    const docRef = await addDoc(collection(db, 'cateringInquiries'), {
      ...payload,
      userId: user.uid,
      status: 'new',
      createdAt: serverTimestamp(),
    });
    return {
      inquiryId: docRef.id,
      via: 'firestore-direct',
    };
  }
}

export function subscribeUserInquiries(uid, onData, onError) {
  const q = query(
    collection(db, 'cateringInquiries'),
    where('userId', '==', uid),
    orderBy('createdAt', 'desc')
  );
  return onSnapshot(
    q,
    (snapshot) => {
      onData(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
    },
    (error) => {
      if (onError) onError(error);
    }
  );
}

export function subscribeAllInquiries(onData, onError) {
  const q = query(collection(db, 'cateringInquiries'), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      onData(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
    },
    (error) => {
      if (onError) onError(error);
    }
  );
}

export async function updateCateringInquiryStatus(inquiryId, updates) {
  const ref = doc(db, 'cateringInquiries', inquiryId);
  await updateDoc(ref, {
    ...updates,
    updatedAt: serverTimestamp(),
  });
}

export async function checkFirestoreConnection() {
  const snap = await getDocs(collection(db, 'menuItems'));
  return snap.size;
}
