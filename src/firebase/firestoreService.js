import {
  addDoc,
  collection,
  deleteDoc,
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
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { httpsCallable } from 'firebase/functions';
import { db, functions, storage } from './firebaseConfig';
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
  const refDoc = doc(db, 'menuItems', itemId);
  await updateDoc(refDoc, {
    price: Number(price),
    updatedAt: serverTimestamp(),
  });
}

function slugifyMenuName(name) {
  const base = String(name || 'dish')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return base || `dish-${Date.now()}`;
}

export async function uploadMenuImage(file, itemName = 'dish') {
  if (!file) throw new Error('Please choose an image file to upload.');
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
  if (!allowedTypes.includes(file.type)) {
    throw new Error('Please upload a JPG, PNG, WebP, or AVIF image.');
  }
  if (file.size > 10 * 1024 * 1024) {
    throw new Error('Image must be smaller than 10 MB.');
  }

  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
  const slug = slugifyMenuName(itemName);
  const storageRef = ref(storage, `assets/menu/${slug}-${Date.now()}.${ext || 'jpg'}`);
  await uploadBytes(storageRef, file, { contentType: file.type });
  return getDownloadURL(storageRef);
}

function buildValidMenuItemPayload(itemData) {
  return {
    name: String(itemData.name || '').trim(),
    category: itemData.category || 'entree',
    subCategory: itemData.subCategory || itemData.filterGroup || null,
    price: Number(Number(itemData.price || 0).toFixed(2)),
    description: String(itemData.description || '').trim(),
    imageUrl: String(itemData.imageUrl || '/images/menu/taco-plate.jpg').trim(),
    badge: itemData.badge ? String(itemData.badge).trim() : null,
    isSignature: Boolean(itemData.isSignature),
    isAvailable: itemData.isAvailable !== false,
    modifiers: itemData.modifiers || { required: [], addOns: [] },
    sortOrder: Number(itemData.sortOrder ?? 99),
    updatedAt: serverTimestamp(),
  };
}

export async function createMenuItem(itemData) {
  const payload = buildValidMenuItemPayload(itemData);
  const slug = `${slugifyMenuName(payload.name)}-${Date.now().toString(36).slice(-4)}`;
  const itemRef = doc(db, 'menuItems', slug);
  await setDoc(itemRef, payload);
  return { id: slug, ...payload };
}

export async function updateMenuItem(itemId, itemData) {
  const payload = buildValidMenuItemPayload(itemData);
  const itemRef = doc(db, 'menuItems', itemId);
  await setDoc(itemRef, payload, { merge: true });
  return { id: itemId, ...payload };
}

export async function deleteMenuItem(itemId) {
  await deleteDoc(doc(db, 'menuItems', itemId));
}

// ========================
// Super Admin Management (Cloud Functions)
// ========================
export async function fetchAdminAccounts() {
  const listAdminUsers = httpsCallable(functions, 'listAdminUsers');
  const res = await listAdminUsers();
  return res.data?.admins || [];
}

export async function createAdminAccountFn({ displayName, email, password, phone }) {
  const createAdminAccount = httpsCallable(functions, 'createAdminAccount');
  const res = await createAdminAccount({ displayName, email, password, phone });
  return res.data;
}

export async function revokeAdminAccountFn(uid) {
  const revokeAdminAccount = httpsCallable(functions, 'revokeAdminAccount');
  const res = await revokeAdminAccount({ uid });
  return res.data;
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
