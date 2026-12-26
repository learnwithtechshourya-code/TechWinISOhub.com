import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Timestamp,
} from 'firebase/firestore';
import {
  FAQ_ITEMS,
  TUTORIALS,
  VIRTUAL_USBS,
  WINDOWS_ISOS,
  type FaqItem,
  type TutorialItem,
  type VirtualUsbProduct,
  type WindowsIsoItem,
} from '../data/catalog';
import { db, handleFirestoreError, OperationType } from './firebase';
import { resolveCatalogImage, toPresetKeyOrUrl } from './mediaPresets';
import { clip, LIMITS, ORDER_REF_PATTERN } from './validation';

export type OrderStatus = 'pending' | 'processing' | 'fulfilled' | 'cancelled';
export type MessageStatus = 'new' | 'read' | 'resolved';

export interface OrderLineItem {
  productId: string;
  name: string;
  variantId: string;
  variantLabel: string;
  price: number;
  qty: number;
}

export interface OrderRecord {
  id: string;
  orderRef: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  items: OrderLineItem[];
  subtotal: number;
  status: OrderStatus;
  adminNotes?: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface ContactMessageRecord {
  id: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  status: MessageStatus;
  adminNotes?: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface StoredVirtualUsb extends VirtualUsbProduct {
  rawImage: string;
  sortOrder: number;
  inFirestore: boolean;
}

export interface StoredWindowsIso extends Omit<WindowsIsoItem, 'id'> {
  id: string;
  sortOrder: number;
  inFirestore: boolean;
}

export interface StoredTutorial extends TutorialItem {
  rawImage: string;
  sortOrder: number;
  inFirestore: boolean;
}

export interface StoredFaqItem extends FaqItem {
  sortOrder: number;
  inFirestore: boolean;
}

export async function fetchVirtualUsbs(): Promise<StoredVirtualUsb[]> {
  const path = 'virtual_usbs';
  try {
    const q = query(collection(db, path), orderBy('sortOrder', 'asc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      const rawImage = typeof data.image === 'string' ? data.image : 'preset:win11-boot';
      return {
        id: d.id,
        name: String(data.name ?? ''),
        subtitle: String(data.subtitle ?? ''),
        description: String(data.description ?? ''),
        rawImage,
        image: resolveCatalogImage(rawImage),
        imageAlt: String(data.imageAlt ?? ''),
        format: String(data.format ?? ''),
        includes: Array.isArray(data.includes) ? data.includes.map(String) : [],
        variants: Array.isArray(data.variants)
          ? data.variants.map((v) => {
              const obj = v as Record<string, unknown>;
              return {
                id: String(obj.id ?? 'default'),
                label: String(obj.label ?? 'Standard'),
                price: Number(obj.price ?? 0),
              };
            })
          : [],
        sortOrder: Number(data.sortOrder ?? 0),
        inFirestore: true,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchWindowsIsos(): Promise<StoredWindowsIso[]> {
  const path = 'windows_isos';
  try {
    const q = query(collection(db, path), orderBy('sortOrder', 'asc'), limit(30));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      return {
        id: d.id,
        name: String(data.name ?? ''),
        tagline: String(data.tagline ?? ''),
        description: String(data.description ?? ''),
        version: String(data.version ?? ''),
        build: String(data.build ?? ''),
        architecture: String(data.architecture ?? ''),
        fileSize: String(data.fileSize ?? ''),
        releaseDate: String(data.releaseDate ?? ''),
        supportStatus: String(data.supportStatus ?? ''),
        sourceLabel: String(data.sourceLabel ?? ''),
        officialUrl: String(data.officialUrl ?? ''),
        editions: Array.isArray(data.editions) ? data.editions.map(String) : [],
        requirements: Array.isArray(data.requirements)
          ? data.requirements.map((r) => {
              const obj = r as Record<string, unknown>;
              return {
                label: String(obj.label ?? ''),
                value: String(obj.value ?? ''),
              };
            })
          : [],
        verifyCommand: String(data.verifyCommand ?? ''),
        notes: String(data.notes ?? ''),
        sortOrder: Number(data.sortOrder ?? 0),
        inFirestore: true,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchTutorials(): Promise<StoredTutorial[]> {
  const path = 'tutorials';
  try {
    const q = query(collection(db, path), orderBy('sortOrder', 'asc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      const rawImage = typeof data.image === 'string' ? data.image : 'preset:usb-install';
      return {
        id: d.id,
        category: String(data.category ?? 'Guides'),
        title: String(data.title ?? ''),
        excerpt: String(data.excerpt ?? ''),
        readTime: String(data.readTime ?? '5 min read'),
        published: String(data.published ?? ''),
        rawImage,
        image: resolveCatalogImage(rawImage),
        imageAlt: String(data.imageAlt ?? ''),
        intro: String(data.intro ?? ''),
        steps: Array.isArray(data.steps)
          ? data.steps.map((s) => {
              const obj = s as Record<string, unknown>;
              return {
                title: String(obj.title ?? ''),
                body: String(obj.body ?? ''),
                ...(typeof obj.command === 'string' && obj.command.trim()
                  ? { command: obj.command.trim() }
                  : {}),
              };
            })
          : [],
        tip: String(data.tip ?? ''),
        sortOrder: Number(data.sortOrder ?? 0),
        inFirestore: true,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchFaqs(): Promise<StoredFaqItem[]> {
  const path = 'faqs';
  try {
    const q = query(collection(db, path), orderBy('sortOrder', 'asc'), limit(60));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      return {
        id: d.id,
        category: (data.category as FaqItem['category']) ?? 'Activation',
        question: String(data.question ?? ''),
        answer: String(data.answer ?? ''),
        sortOrder: Number(data.sortOrder ?? 0),
        inFirestore: true,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveVirtualUsb(
  input: Omit<StoredVirtualUsb, 'image' | 'inFirestore'> & { image?: string },
  isNew: boolean
): Promise<void> {
  const path = `virtual_usbs/${input.id}`;
  const rawImg = clip(toPresetKeyOrUrl(input.rawImage || input.image || 'preset:win11-boot'), LIMITS.usbImage.max);
  const includes = input.includes
    .map((s) => clip(s, 200))
    .filter(Boolean)
    .slice(0, LIMITS.usbIncludesMax);
  const variants = input.variants
    .map((v) => ({
      id: clip(v.id, 40) || 'default',
      label: clip(v.label, 80) || 'Standard',
      price: Math.max(0, Math.round(Number(v.price) * 100) / 100),
    }))
    .slice(0, LIMITS.usbVariantsMax);

  const common = {
    name: clip(input.name, LIMITS.usbName.max),
    subtitle: clip(input.subtitle, LIMITS.usbSubtitle.max),
    description: clip(input.description, LIMITS.usbDescription.max),
    image: rawImg,
    imageAlt: clip(input.imageAlt || input.name, LIMITS.usbImageAlt.max),
    format: clip(input.format, LIMITS.usbFormat.max),
    includes: includes.length > 0 ? includes : ['Digital toolkit configuration pack'],
    variants: variants.length > 0 ? variants : [{ id: 'standard', label: 'Standard Layout', price: 19 }],
    sortOrder: Math.min(9999, Math.max(0, Math.round(input.sortOrder))),
    updatedAt: serverTimestamp(),
  };

  try {
    if (isNew) {
      await setDoc(doc(db, 'virtual_usbs', input.id), {
        id: clip(input.id, LIMITS.usbId.max),
        ...common,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'virtual_usbs', input.id), common);
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteVirtualUsb(id: string): Promise<void> {
  const path = `virtual_usbs/${id}`;
  try {
    await deleteDoc(doc(db, 'virtual_usbs', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveWindowsIso(
  input: Omit<StoredWindowsIso, 'inFirestore'>,
  isNew: boolean
): Promise<void> {
  const path = `windows_isos/${input.id}`;
  const editions = input.editions
    .map((e) => clip(e, 80))
    .filter(Boolean)
    .slice(0, LIMITS.isoEditionsMax);
  const requirements = input.requirements
    .map((r) => ({ label: clip(r.label, 60), value: clip(r.value, 200) }))
    .filter((r) => r.label && r.value)
    .slice(0, LIMITS.isoRequirementsMax);

  const common = {
    name: clip(input.name, LIMITS.isoName.max),
    tagline: clip(input.tagline, LIMITS.isoTagline.max),
    description: clip(input.description, LIMITS.isoDescription.max),
    version: clip(input.version, LIMITS.isoVersion.max),
    build: clip(input.build, LIMITS.isoBuild.max),
    architecture: clip(input.architecture, LIMITS.isoArch.max),
    fileSize: clip(input.fileSize, LIMITS.isoSize.max),
    releaseDate: clip(input.releaseDate, LIMITS.isoReleaseDate.max),
    supportStatus: clip(input.supportStatus, LIMITS.isoSupportStatus.max),
    sourceLabel: clip(input.sourceLabel, LIMITS.isoSourceLabel.max),
    officialUrl: clip(input.officialUrl, LIMITS.isoUrl.max),
    editions: editions.length > 0 ? editions : ['Home', 'Pro'],
    requirements:
      requirements.length > 0 ? requirements : [{ label: 'Processor', value: '1 GHz+ compatible CPU' }],
    verifyCommand: clip(input.verifyCommand, LIMITS.isoVerifyCmd.max),
    notes: clip(input.notes, LIMITS.isoNotes.max),
    sortOrder: Math.min(9999, Math.max(0, Math.round(input.sortOrder))),
    updatedAt: serverTimestamp(),
  };

  try {
    if (isNew) {
      await setDoc(doc(db, 'windows_isos', input.id), {
        id: clip(input.id, LIMITS.isoId.max),
        ...common,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'windows_isos', input.id), common);
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteWindowsIso(id: string): Promise<void> {
  const path = `windows_isos/${id}`;
  try {
    await deleteDoc(doc(db, 'windows_isos', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveTutorial(
  input: Omit<StoredTutorial, 'image' | 'inFirestore'> & { image?: string },
  isNew: boolean
): Promise<void> {
  const path = `tutorials/${input.id}`;
  const rawImg = clip(toPresetKeyOrUrl(input.rawImage || input.image || 'preset:usb-install'), LIMITS.tutorialImage.max);
  const steps = input.steps
    .map((s) => ({
      title: clip(s.title, 160),
      body: clip(s.body, 1000),
      ...(s.command && s.command.trim() ? { command: clip(s.command, 400) } : {}),
    }))
    .filter((s) => s.title && s.body)
    .slice(0, LIMITS.tutorialStepsMax);

  const common = {
    category: clip(input.category, LIMITS.tutorialCategory.max),
    title: clip(input.title, LIMITS.tutorialTitle.max),
    excerpt: clip(input.excerpt, LIMITS.tutorialExcerpt.max),
    readTime: clip(input.readTime, LIMITS.tutorialReadTime.max),
    published: clip(input.published, LIMITS.tutorialPublished.max),
    image: rawImg,
    imageAlt: clip(input.imageAlt || input.title, LIMITS.tutorialImageAlt.max),
    intro: clip(input.intro, LIMITS.tutorialIntro.max),
    steps: steps.length > 0 ? steps : [{ title: '1. Overview', body: 'Step details coming soon.' }],
    tip: clip(input.tip, LIMITS.tutorialTip.max),
    sortOrder: Math.min(9999, Math.max(0, Math.round(input.sortOrder))),
    updatedAt: serverTimestamp(),
  };

  try {
    if (isNew) {
      await setDoc(doc(db, 'tutorials', input.id), {
        id: clip(input.id, LIMITS.tutorialId.max),
        ...common,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'tutorials', input.id), common);
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteTutorial(id: string): Promise<void> {
  const path = `tutorials/${id}`;
  try {
    await deleteDoc(doc(db, 'tutorials', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveFaq(
  input: Omit<StoredFaqItem, 'inFirestore'>,
  isNew: boolean
): Promise<void> {
  const path = `faqs/${input.id}`;
  const common = {
    category: input.category,
    question: clip(input.question, LIMITS.faqQuestion.max),
    answer: clip(input.answer, LIMITS.faqAnswer.max),
    sortOrder: Math.min(9999, Math.max(0, Math.round(input.sortOrder))),
    updatedAt: serverTimestamp(),
  };

  try {
    if (isNew) {
      await setDoc(doc(db, 'faqs', input.id), {
        id: clip(input.id, LIMITS.faqId.max),
        ...common,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'faqs', input.id), common);
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteFaq(id: string): Promise<void> {
  const path = `faqs/${id}`;
  try {
    await deleteDoc(doc(db, 'faqs', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createOrder(params: {
  userId: string;
  customerName: string;
  customerEmail: string;
  items: OrderLineItem[];
}): Promise<string> {
  const suffix = `${Date.now().toString(36).toUpperCase().slice(-4)}${Math.floor(10 + Math.random() * 89)}`;
  const rawRef = `WIN-USB-${suffix}`;
  const orderRef = ORDER_REF_PATTERN.test(rawRef) ? rawRef : `WIN-USB-${Math.floor(1000 + Math.random() * 9000)}`;
  const docId = `ord-${Date.now().toString(36)}-${Math.floor(100 + Math.random() * 900)}`;
  const path = `orders/${docId}`;

  const cleanItems = params.items.slice(0, LIMITS.orderItemsMax).map((i) => ({
    productId: clip(i.productId, 64),
    name: clip(i.name, 120),
    variantId: clip(i.variantId, 40),
    variantLabel: clip(i.variantLabel, 80),
    price: Math.max(0.01, Number(i.price)),
    qty: Math.max(1, Math.round(i.qty)),
  }));

  const subtotal = Math.round(cleanItems.reduce((sum, item) => sum + item.price * item.qty, 0) * 100) / 100;

  try {
    await setDoc(doc(db, 'orders', docId), {
      orderRef,
      userId: params.userId,
      customerName: clip(params.customerName || 'Customer', LIMITS.orderCustomerName.max),
      customerEmail: clip(params.customerEmail, LIMITS.email.max),
      items: cleanItems,
      subtotal,
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return orderRef;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchMyOrders(userId: string): Promise<OrderRecord[]> {
  const path = 'orders';
  try {
    const q = query(
      collection(db, path),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapOrderDoc(d.id, d.data() as Record<string, unknown>));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllOrders(): Promise<OrderRecord[]> {
  const path = 'orders';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapOrderDoc(d.id, d.data() as Record<string, unknown>));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

function mapOrderDoc(id: string, data: Record<string, unknown>): OrderRecord {
  return {
    id,
    orderRef: String(data.orderRef ?? id),
    userId: String(data.userId ?? ''),
    customerName: String(data.customerName ?? ''),
    customerEmail: String(data.customerEmail ?? ''),
    items: Array.isArray(data.items)
      ? data.items.map((item) => {
          const obj = item as Record<string, unknown>;
          return {
            productId: String(obj.productId ?? ''),
            name: String(obj.name ?? ''),
            variantId: String(obj.variantId ?? ''),
            variantLabel: String(obj.variantLabel ?? ''),
            price: Number(obj.price ?? 0),
            qty: Number(obj.qty ?? 1),
          };
        })
      : [],
    subtotal: Number(data.subtotal ?? 0),
    status: (data.status as OrderStatus) ?? 'pending',
    adminNotes: typeof data.adminNotes === 'string' ? data.adminNotes : undefined,
    createdAt: (data.createdAt as Timestamp) ?? null,
    updatedAt: (data.updatedAt as Timestamp) ?? null,
  };
}

export async function cancelOwnOrder(orderId: string): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      status: 'cancelled',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateOrderAdmin(
  orderId: string,
  status: OrderStatus,
  adminNotes: string
): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      status,
      adminNotes: clip(adminNotes, LIMITS.adminNotes.max),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteOrder(orderId: string): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await deleteDoc(doc(db, 'orders', orderId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function submitContactMessage(params: {
  name: string;
  email: string;
  topic: string;
  message: string;
}): Promise<void> {
  const docId = `msg-${Date.now().toString(36)}-${Math.floor(100 + Math.random() * 900)}`;
  const path = `contact_messages/${docId}`;
  try {
    await setDoc(doc(db, 'contact_messages', docId), {
      name: clip(params.name, LIMITS.contactName.max),
      email: clip(params.email, LIMITS.email.max),
      topic: clip(params.topic, LIMITS.contactTopic.max),
      message: clip(params.message, LIMITS.contactMessage.max),
      status: 'new',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchAllMessages(): Promise<ContactMessageRecord[]> {
  const path = 'contact_messages';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      return {
        id: d.id,
        name: String(data.name ?? ''),
        email: String(data.email ?? ''),
        topic: String(data.topic ?? ''),
        message: String(data.message ?? ''),
        status: (data.status as MessageStatus) ?? 'new',
        adminNotes: typeof data.adminNotes === 'string' ? data.adminNotes : undefined,
        createdAt: (data.createdAt as Timestamp) ?? null,
        updatedAt: (data.updatedAt as Timestamp) ?? null,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateMessageAdmin(
  msgId: string,
  status: MessageStatus,
  adminNotes: string
): Promise<void> {
  const path = `contact_messages/${msgId}`;
  try {
    await updateDoc(doc(db, 'contact_messages', msgId), {
      status,
      adminNotes: clip(adminNotes, LIMITS.adminNotes.max),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteMessage(msgId: string): Promise<void> {
  const path = `contact_messages/${msgId}`;
  try {
    await deleteDoc(doc(db, 'contact_messages', msgId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedStarterCatalog(): Promise<{
  usbs: number;
  isos: number;
  tutorials: number;
  faqs: number;
}> {
  const path = 'batch_seed_catalog';
  try {
    const batch = writeBatch(db);
    VIRTUAL_USBS.forEach((p, idx) => {
      batch.set(doc(db, 'virtual_usbs', p.id), {
        id: p.id,
        name: clip(p.name, LIMITS.usbName.max),
        subtitle: clip(p.subtitle, LIMITS.usbSubtitle.max),
        description: clip(p.description, LIMITS.usbDescription.max),
        image: toPresetKeyOrUrl(p.image),
        imageAlt: clip(p.imageAlt, LIMITS.usbImageAlt.max),
        format: clip(p.format, LIMITS.usbFormat.max),
        includes: p.includes.slice(0, LIMITS.usbIncludesMax),
        variants: p.variants.slice(0, LIMITS.usbVariantsMax),
        sortOrder: idx,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });

    WINDOWS_ISOS.forEach((iso, idx) => {
      batch.set(doc(db, 'windows_isos', iso.id), {
        id: iso.id,
        name: clip(iso.name, LIMITS.isoName.max),
        tagline: clip(iso.tagline, LIMITS.isoTagline.max),
        description: clip(iso.description, LIMITS.isoDescription.max),
        version: clip(iso.version, LIMITS.isoVersion.max),
        build: clip(iso.build, LIMITS.isoBuild.max),
        architecture: clip(iso.architecture, LIMITS.isoArch.max),
        fileSize: clip(iso.fileSize, LIMITS.isoSize.max),
        releaseDate: clip(iso.releaseDate, LIMITS.isoReleaseDate.max),
        supportStatus: clip(iso.supportStatus, LIMITS.isoSupportStatus.max),
        sourceLabel: clip(iso.sourceLabel, LIMITS.isoSourceLabel.max),
        officialUrl: clip(iso.officialUrl, LIMITS.isoUrl.max),
        editions: iso.editions.slice(0, LIMITS.isoEditionsMax),
        requirements: iso.requirements.slice(0, LIMITS.isoRequirementsMax),
        verifyCommand: clip(iso.verifyCommand, LIMITS.isoVerifyCmd.max),
        notes: clip(iso.notes, LIMITS.isoNotes.max),
        sortOrder: idx,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });

    TUTORIALS.forEach((tut, idx) => {
      batch.set(doc(db, 'tutorials', tut.id), {
        id: tut.id,
        category: clip(tut.category, LIMITS.tutorialCategory.max),
        title: clip(tut.title, LIMITS.tutorialTitle.max),
        excerpt: clip(tut.excerpt, LIMITS.tutorialExcerpt.max),
        readTime: clip(tut.readTime, LIMITS.tutorialReadTime.max),
        published: clip(tut.published, LIMITS.tutorialPublished.max),
        image: toPresetKeyOrUrl(tut.image),
        imageAlt: clip(tut.imageAlt, LIMITS.tutorialImageAlt.max),
        intro: clip(tut.intro, LIMITS.tutorialIntro.max),
        steps: tut.steps.slice(0, LIMITS.tutorialStepsMax),
        tip: clip(tut.tip, LIMITS.tutorialTip.max),
        sortOrder: idx,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });

    FAQ_ITEMS.forEach((faq, idx) => {
      batch.set(doc(db, 'faqs', faq.id), {
        id: faq.id,
        category: faq.category,
        question: clip(faq.question, LIMITS.faqQuestion.max),
        answer: clip(faq.answer, LIMITS.faqAnswer.max),
        sortOrder: idx,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });

    await batch.commit();
    return {
      usbs: VIRTUAL_USBS.length,
      isos: WINDOWS_ISOS.length,
      tutorials: TUTORIALS.length,
      faqs: FAQ_ITEMS.length,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function formatFirestoreDate(ts: Timestamp | null): string {
  if (!ts) return 'Just now';
  try {
    return ts.toDate().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return '—';
  }
}
