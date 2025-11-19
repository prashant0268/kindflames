import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
  UploadResult,
} from 'firebase/storage';
import { storage } from './config';

/**
 * Upload an image to Firebase Storage
 */
export const uploadImage = async (
  path: string,
  file: File
): Promise<string> => {
  try {
    const storageRef = ref(storage, path);
    const snapshot: UploadResult = await uploadBytes(storageRef, file);
    const downloadURL = await getDownloadURL(snapshot.ref);
    return downloadURL;
  } catch (error: any) {
    console.error('Upload error:', error);
    throw new Error(`Failed to upload image: ${error.message}`);
  }
};

/**
 * Upload design image
 */
export const uploadDesignImage = async (
  designId: string,
  file: File
): Promise<string> => {
  const timestamp = Date.now();
  const path = `designs/${designId}/${timestamp}_${file.name}`;
  return uploadImage(path, file);
};

/**
 * Upload multiple design images
 */
export const uploadDesignImages = async (
  designId: string,
  files: File[]
): Promise<string[]> => {
  const uploadPromises = files.map(file => uploadDesignImage(designId, file));
  return Promise.all(uploadPromises);
};

/**
 * Upload material image
 */
export const uploadMaterialImage = async (
  materialId: string,
  file: File
): Promise<string> => {
  const path = `materials/${materialId}/${file.name}`;
  return uploadImage(path, file);
};

/**
 * Delete an image from Firebase Storage
 */
export const deleteImage = async (path: string): Promise<void> => {
  try {
    const storageRef = ref(storage, path);
    await deleteObject(storageRef);
  } catch (error: any) {
    console.error('Delete error:', error);
    throw new Error(`Failed to delete image: ${error.message}`);
  }
};

/**
 * Get image URL from path
 */
export const getImageURL = async (path: string): Promise<string> => {
  try {
    const storageRef = ref(storage, path);
    return await getDownloadURL(storageRef);
  } catch (error: any) {
    console.error('Get URL error:', error);
    throw new Error(`Failed to get image URL: ${error.message}`);
  }
};
