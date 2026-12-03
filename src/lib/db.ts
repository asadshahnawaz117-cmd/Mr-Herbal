import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db } from './firebase';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export interface StoredCartItem {
  id: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  meta?: string;
}

export interface OrderRecord {
  orderId: string;
  userId: string;
  customerName: string;
  phone: string;
  city: string;
  address: string;
  itemsSummary: string;
  itemsCount: number;
  totalAmount: number;
  status: 'pending' | 'confirmed' | 'cancelled';
  createdAt?: Timestamp | null;
}

export interface ConsultationRecord {
  consultId: string;
  userId: string;
  patientName: string;
  phone: string;
  concern: string;
  slot: string;
  notes?: string;
  status: 'scheduled' | 'completed' | 'cancelled';
  createdAt?: Timestamp | null;
}

function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
  return cleaned.length > 0 ? cleaned : `id-${Date.now()}`;
}

function clampStr(raw: string, maxLen: number): string {
  return raw.trim().slice(0, maxLen);
}

export async function syncUserProfile(user: User): Promise<void> {
  if (!user.emailVerified || !user.email) return;
  const uid = sanitizeId(user.uid);
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);

  try {
    const snap = await getDoc(ref);
    const displayName = clampStr(user.displayName || user.email.split('@')[0] || 'Patient', 120);
    const email = clampStr(user.email, 254);

    if (!snap.exists()) {
      await setDoc(ref, {
        uid,
        email,
        displayName,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        email,
        displayName,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeCartItems(
  uid: string,
  onItems: (items: StoredCartItem[]) => void
): () => void {
  const safeUid = sanitizeId(uid);
  const path = `users/${safeUid}/cartItems`;
  const q = query(collection(db, 'users', safeUid, 'cartItems'), where('userId', '==', safeUid));

  return onSnapshot(
    q,
    (snapshot) => {
      const items: StoredCartItem[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: String(data.itemId || d.id),
          name: String(data.name || ''),
          price: Number(data.price || 0),
          image: String(data.image || ''),
          quantity: Number(data.quantity || 1),
          meta: typeof data.meta === 'string' ? data.meta : undefined,
        };
      });
      onItems(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function upsertCartItem(uid: string, item: StoredCartItem): Promise<void> {
  const safeUid = sanitizeId(uid);
  const itemId = sanitizeId(item.id);
  const path = `users/${safeUid}/cartItems/${itemId}`;
  const ref = doc(db, 'users', safeUid, 'cartItems', itemId);

  try {
    const existingSnap = await getDoc(ref);
    const safeQuantity = Math.max(1, Math.min(99, Math.round(item.quantity)));
    const safeMeta = item.meta ? clampStr(item.meta, 300) : '';

    if (existingSnap.exists()) {
      const payload: Record<string, unknown> = {
        quantity: safeQuantity,
        updatedAt: serverTimestamp(),
      };
      if (safeMeta) {
        payload.meta = safeMeta;
      }
      await updateDoc(ref, payload);
    } else {
      const payload: Record<string, unknown> = {
        itemId,
        userId: safeUid,
        name: clampStr(item.name, 160),
        price: Math.max(0, Math.min(500000, Math.round(item.price))),
        quantity: safeQuantity,
        image: clampStr(item.image, 400),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (safeMeta) {
        payload.meta = safeMeta;
      }
      await setDoc(ref, payload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeStoredCartItem(uid: string, id: string): Promise<void> {
  const safeUid = sanitizeId(uid);
  const itemId = sanitizeId(id);
  const path = `users/${safeUid}/cartItems/${itemId}`;

  try {
    await deleteDoc(doc(db, 'users', safeUid, 'cartItems', itemId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function clearStoredCart(uid: string, itemIds: string[]): Promise<void> {
  const safeUid = sanitizeId(uid);
  const path = `users/${safeUid}/cartItems`;

  try {
    const batch = writeBatch(db);
    itemIds.forEach((rawId) => {
      const itemId = sanitizeId(rawId);
      batch.delete(doc(db, 'users', safeUid, 'cartItems', itemId));
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function saveAdminLocalOrder(input: {
  orderId: string;
  userId?: string;
  customerName: string;
  customerEmail?: string;
  phone: string;
  city: string;
  address: string;
  itemsSummary: string;
  itemsCount: number;
  totalAmount: number;
}): void {
  try {
    const existingRaw = localStorage.getItem('mrherbal_admin_all_orders');
    const list = existingRaw ? JSON.parse(existingRaw) : [];
    list.unshift({
      orderId: input.orderId,
      ...(input.userId ? { userId: input.userId } : {}),
      customerName: clampStr(input.customerName, 120),
      ...(input.customerEmail ? { customerEmail: clampStr(input.customerEmail, 254) } : {}),
      phone: clampStr(input.phone, 25),
      city: clampStr(input.city, 80),
      address: clampStr(input.address, 300),
      itemsSummary: clampStr(input.itemsSummary, 1200),
      itemsCount: Math.max(1, Math.min(100, Math.round(input.itemsCount))),
      totalAmount: Math.max(0, Math.min(1000000, Math.round(input.totalAmount))),
      status: 'pending',
      createdAt: new Date().toISOString(),
    });
    localStorage.setItem('mrherbal_admin_all_orders', JSON.stringify(list.slice(0, 100)));
  } catch {
    // ignore storage errors
  }
}

export function saveGuestOrderRecord(input: {
  customerName: string;
  customerEmail?: string;
  phone: string;
  city: string;
  address: string;
  itemsSummary: string;
  itemsCount: number;
  totalAmount: number;
}): string {
  const orderId = sanitizeId(`KM-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`);
  saveAdminLocalOrder({
    orderId,
    ...input,
  });
  return orderId;
}

export async function createOrderRecord(
  uid: string,
  input: {
    customerName: string;
    customerEmail?: string;
    phone: string;
    city: string;
    address: string;
    itemsSummary: string;
    itemsCount: number;
    totalAmount: number;
  }
): Promise<string> {
  const safeUid = sanitizeId(uid);
  const orderId = sanitizeId(`KM-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`);
  const path = `users/${safeUid}/orders/${orderId}`;

  try {
    await setDoc(doc(db, 'users', safeUid, 'orders', orderId), {
      orderId,
      userId: safeUid,
      customerName: clampStr(input.customerName, 120),
      phone: clampStr(input.phone, 25),
      city: clampStr(input.city, 80),
      address: clampStr(input.address, 300),
      itemsSummary: clampStr(input.itemsSummary, 1200),
      itemsCount: Math.max(1, Math.min(100, Math.round(input.itemsCount))),
      totalAmount: Math.max(0, Math.min(1000000, Math.round(input.totalAmount))),
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    saveAdminLocalOrder({
      orderId,
      userId: safeUid,
      ...input,
    });

    return orderId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}


export function subscribeUserOrders(
  uid: string,
  onOrders: (orders: OrderRecord[]) => void
): () => void {
  const safeUid = sanitizeId(uid);
  const path = `users/${safeUid}/orders`;
  const q = query(collection(db, 'users', safeUid, 'orders'), where('userId', '==', safeUid));

  return onSnapshot(
    q,
    (snapshot) => {
      const orders: OrderRecord[] = snapshot.docs
        .map((d) => {
          const data = d.data();
          return {
            orderId: String(data.orderId || d.id),
            userId: String(data.userId || safeUid),
            customerName: String(data.customerName || ''),
            phone: String(data.phone || ''),
            city: String(data.city || ''),
            address: String(data.address || ''),
            itemsSummary: String(data.itemsSummary || ''),
            itemsCount: Number(data.itemsCount || 1),
            totalAmount: Number(data.totalAmount || 0),
            status: (data.status as OrderRecord['status']) || 'pending',
            createdAt: (data.createdAt as Timestamp | undefined) ?? null,
          };
        })
        .sort((a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0));
      onOrders(orders);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function createConsultationRecord(
  uid: string,
  input: {
    patientName: string;
    phone: string;
    concern: string;
    slot: string;
    notes?: string;
  }
): Promise<string> {
  const safeUid = sanitizeId(uid);
  const consultId = sanitizeId(`HC-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`);
  const path = `users/${safeUid}/consultations/${consultId}`;

  try {
    const payload: Record<string, unknown> = {
      consultId,
      userId: safeUid,
      patientName: clampStr(input.patientName, 120),
      phone: clampStr(input.phone, 25),
      concern: clampStr(input.concern, 100),
      slot: clampStr(input.slot, 100),
      status: 'scheduled',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    const cleanedNotes = input.notes ? clampStr(input.notes, 600) : '';
    if (cleanedNotes) {
      payload.notes = cleanedNotes;
    }

    await setDoc(doc(db, 'users', safeUid, 'consultations', consultId), payload);

    try {
      const existingRaw = localStorage.getItem('mrherbal_admin_consults');
      const list = existingRaw ? JSON.parse(existingRaw) : [];
      list.unshift({
        consultId,
        userId: safeUid,
        patientName: clampStr(input.patientName, 120),
        phone: clampStr(input.phone, 25),
        concern: clampStr(input.concern, 100),
        slot: clampStr(input.slot, 100),
        notes: cleanedNotes || undefined,
        status: 'scheduled',
        createdAt: new Date().toISOString(),
      });
      localStorage.setItem('mrherbal_admin_consults', JSON.stringify(list.slice(0, 100)));
    } catch {
      // ignore storage errors
    }

    return consultId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeUserConsultations(
  uid: string,
  onConsultations: (items: ConsultationRecord[]) => void
): () => void {
  const safeUid = sanitizeId(uid);
  const path = `users/${safeUid}/consultations`;
  const q = query(
    collection(db, 'users', safeUid, 'consultations'),
    where('userId', '==', safeUid)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const list: ConsultationRecord[] = snapshot.docs
        .map((d) => {
          const data = d.data();
          return {
            consultId: String(data.consultId || d.id),
            userId: String(data.userId || safeUid),
            patientName: String(data.patientName || ''),
            phone: String(data.phone || ''),
            concern: String(data.concern || ''),
            slot: String(data.slot || ''),
            notes: typeof data.notes === 'string' ? data.notes : undefined,
            status: (data.status as ConsultationRecord['status']) || 'scheduled',
            createdAt: (data.createdAt as Timestamp | undefined) ?? null,
          };
        })
        .sort((a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0));
      onConsultations(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function createContactMessageRecord(input: {
  email: string;
  message: string;
}): Promise<string> {
  const messageId = sanitizeId(`MSG-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`);
  const path = `contactMessages/${messageId}`;

  try {
    await setDoc(doc(db, 'contactMessages', messageId), {
      messageId,
      email: clampStr(input.email, 254),
      message: clampStr(input.message, 2000),
      status: 'new',
      createdAt: serverTimestamp(),
    });

    try {
      const existingRaw = localStorage.getItem('mrherbal_admin_messages');
      const list = existingRaw ? JSON.parse(existingRaw) : [];
      list.unshift({
        id: messageId,
        email: clampStr(input.email, 254),
        message: clampStr(input.message, 2000),
        status: 'new',
        createdAt: new Date().toISOString(),
      });
      localStorage.setItem('mrherbal_admin_messages', JSON.stringify(list.slice(0, 100)));
    } catch {
      // ignore storage errors
    }

    return messageId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}


