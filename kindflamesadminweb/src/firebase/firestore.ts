import {
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  Timestamp,
  serverTimestamp,
  QueryConstraint,
} from 'firebase/firestore';
import { db } from './config';

/**
 * Generic Firestore operations
 */

// Create a document
export const createDocument = async <T>(
  collectionName: string,
  data: T
): Promise<string> => {
  const docRef = await addDoc(collection(db, collectionName), {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
};

// Get a document by ID
export const getDocument = async <T>(
  collectionName: string,
  docId: string
): Promise<T | null> => {
  const docRef = doc(db, collectionName, docId);
  const docSnap = await getDoc(docRef);

  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() } as T;
  }
  return null;
};

// Get all documents from a collection
export const getDocuments = async <T>(
  collectionName: string,
  ...constraints: QueryConstraint[]
): Promise<T[]> => {
  const q = query(collection(db, collectionName), ...constraints);
  const querySnapshot = await getDocs(q);

  return querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
  })) as T[];
};

// Update a document
export const updateDocument = async (
  collectionName: string,
  docId: string,
  data: Partial<any>
): Promise<void> => {
  const docRef = doc(db, collectionName, docId);
  await updateDoc(docRef, {
    ...data,
    updatedAt: serverTimestamp(),
  });
};

// Delete a document
export const deleteDocument = async (
  collectionName: string,
  docId: string
): Promise<void> => {
  const docRef = doc(db, collectionName, docId);
  await deleteDoc(docRef);
};

/**
 * Specific collection operations
 */

// Categories
export const getCategories = () =>
  getDocuments('categories', orderBy('name', 'asc'));

export const createCategory = (data: any) =>
  createDocument('categories', data);

export const updateCategory = (id: string, data: any) =>
  updateDocument('categories', id, data);

export const deleteCategory = (id: string) =>
  deleteDocument('categories', id);

// Materials
export const getMaterials = (categoryId?: string) => {
  const constraints: QueryConstraint[] = [
    where('isActive', '==', true),
    orderBy('name', 'asc'),
  ];

  if (categoryId) {
    constraints.unshift(where('categoryId', '==', categoryId));
  }

  return getDocuments('materials', ...constraints);
};

export const createMaterial = (data: any) =>
  createDocument('materials', data);

export const updateMaterial = (id: string, data: any) =>
  updateDocument('materials', id, data);

export const deleteMaterial = (id: string) =>
  updateDocument('materials', id, { isActive: false });

// Designs
export const getDesigns = (status?: string) => {
  const constraints: QueryConstraint[] = [orderBy('createdAt', 'desc')];

  if (status) {
    constraints.unshift(where('status', '==', status));
  }

  return getDocuments('designs', ...constraints);
};

export const getDesignWithMaterials = async (designId: string) => {
  const design = await getDocument('designs', designId);

  if (!design) return null;

  const materialsSnapshot = await getDocs(
    collection(db, 'designs', designId, 'materials')
  );

  const materials = materialsSnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
  }));

  return { ...design, materials };
};

export const createDesign = (data: any) =>
  createDocument('designs', data);

export const updateDesign = (id: string, data: any) =>
  updateDocument('designs', id, data);

export const deleteDesign = (id: string) =>
  deleteDocument('designs', id);

// Design Materials (subcollection)
export const addMaterialToDesign = async (
  designId: string,
  materialId: string,
  data: any
) => {
  const materialRef = doc(db, 'designs', designId, 'materials', materialId);
  await updateDoc(materialRef, {
    ...data,
    materialId,
    createdAt: serverTimestamp(),
  });
};

// Settings
export const getSetting = (key: string) =>
  getDocument('settings', key);

export const updateSetting = (key: string, value: any) =>
  updateDocument('settings', key, { value });

// Cost History
export const getMaterialCostHistory = (materialId: string) =>
  getDocuments(
    'costHistory',
    where('materialId', '==', materialId),
    orderBy('changedAt', 'desc'),
    limit(10)
  );

// Campaign Themes
export const getCampaignThemes = () =>
  getDocuments('campaignThemes', orderBy('name', 'asc'));

export const getActiveCampaignThemes = () =>
  getDocuments('campaignThemes', where('isActive', '==', true), orderBy('name', 'asc'));

export const createCampaignTheme = (data: any) =>
  createDocument('campaignThemes', data);

export const updateCampaignTheme = (id: string, data: any) =>
  updateDocument('campaignThemes', id, data);

export const deleteCampaignTheme = (id: string) =>
  deleteDocument('campaignThemes', id);

// Campaign Notes
export const getCampaignNotes = () =>
  getDocuments('campaignNotes', orderBy('date', 'asc'));

export const getCampaignNotesForDate = (date: Timestamp) => {
  const startOfDay = new Date(date.toDate());
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(date.toDate());
  endOfDay.setHours(23, 59, 59, 999);

  return getDocuments(
    'campaignNotes',
    where('date', '>=', Timestamp.fromDate(startOfDay)),
    where('date', '<=', Timestamp.fromDate(endOfDay)),
    orderBy('date', 'asc')
  );
};

export const createCampaignNote = (data: any) =>
  createDocument('campaignNotes', data);

export const updateCampaignNote = (id: string, data: any) =>
  updateDocument('campaignNotes', id, data);

export const deleteCampaignNote = (id: string) =>
  deleteDocument('campaignNotes', id);

// Export timestamp utilities
export { Timestamp, serverTimestamp };
