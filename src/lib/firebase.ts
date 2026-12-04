import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  getAuth, 
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInAnonymously,
  signOut,
  onAuthStateChanged,
  updateProfile,
  type User
} from 'firebase/auth';
import { 
  getFirestore, 
  doc, 
  getDocFromServer,
  collection,
  setDoc as firestoreSetDoc,
  getDoc,
  getDocs,
  deleteDoc,
  updateDoc as firestoreUpdateDoc,
  query,
  orderBy,
  onSnapshot,
  serverTimestamp,
  type SetOptions,
  type DocumentReference,
  type UpdateData
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

// Initialize Firebase App singleton
export const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Firebase Auth & Firestore instances
export const auth = getAuth(app);
export const db = firebaseConfig.firestoreDatabaseId 
  ? getFirestore(app, firebaseConfig.firestoreDatabaseId) 
  : getFirestore(app);

// Providers
export const googleProvider = new GoogleAuthProvider();

// Operation Types for Structured Error Handling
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

/**
 * Standardized Firestore error handler adhering to Firebase integration guidelines
 */
export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('[Firestore Error]', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

/**
 * Recursively cleans an object or data payload before passing to Firestore setDoc() or updateDoc().
 * Firestore strictly rejects documents containing `undefined` values with:
 * "Function setDoc() called with invalid data. Unsupported field value: undefined"
 *
 * This function:
 * 1. Filters out and omits properties with `undefined` values.
 * 2. Recursively sanitizes nested objects and arrays.
 * 3. Preserves primitives, valid nulls, booleans, numbers, strings, and Dates.
 * 4. Can optionally replace undefined with null if replaceUndefinedWithNull is set to true.
 */
export function cleanFirestoreData<T>(data: T, replaceUndefinedWithNull: boolean = false): T {
  if (data === undefined) {
    return (replaceUndefinedWithNull ? null : undefined) as unknown as T;
  }

  if (data === null || typeof data !== 'object') {
    return data;
  }

  // Preserve Date objects
  if (data instanceof Date) {
    return data;
  }

  // Handle Arrays: recursively clean each element, discarding any undefined entries
  if (Array.isArray(data)) {
    const cleanedArray = data
      .map(item => cleanFirestoreData(item, replaceUndefinedWithNull))
      .filter(item => item !== undefined);
    return cleanedArray as unknown as T;
  }

  // Handle Objects: iterate over keys and omit undefined properties
  const cleanedObj: Record<string, any> = {};
  for (const [key, value] of Object.entries(data as Record<string, any>)) {
    if (value === undefined) {
      if (replaceUndefinedWithNull) {
        cleanedObj[key] = null;
      }
      // Otherwise, omitted completely
      continue;
    }

    if (value !== null && typeof value === 'object') {
      const nestedCleaned = cleanFirestoreData(value, replaceUndefinedWithNull);
      if (nestedCleaned !== undefined) {
        cleanedObj[key] = nestedCleaned;
      }
    } else {
      cleanedObj[key] = value;
    }
  }

  return cleanedObj as T;
}

/**
 * Enhanced setDoc wrapper that automatically filters out all `undefined` values
 * recursively to prevent Firestore data validation errors.
 */
export async function setDoc<T extends Record<string, any>>(
  reference: DocumentReference<T> | DocumentReference<any>,
  data: T,
  options?: SetOptions
): Promise<void> {
  const sanitized = cleanFirestoreData(data);
  try {
    if (options) {
      return await firestoreSetDoc(reference, sanitized, options);
    }
    return await firestoreSetDoc(reference, sanitized);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, reference.path);
  }
}

/**
 * Enhanced updateDoc wrapper that filters out all `undefined` values.
 */
export async function updateDoc<T extends Record<string, any>>(
  reference: DocumentReference<T> | DocumentReference<any>,
  data: UpdateData<T>
): Promise<void> {
  const sanitized = cleanFirestoreData(data as any);
  try {
    return await firestoreUpdateDoc(reference, sanitized as UpdateData<any>);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, reference.path);
  }
}

// Connection verification as mandated by Firebase skill
export async function testFirebaseConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    console.info('[Firebase] Firestore connected successfully');
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn('[Firebase] Firestore client offline or waiting for network');
    } else {
      console.info('[Firebase] Firestore initialized');
    }
    return false;
  }
}

// Auto-run connection check in browser
if (typeof window !== 'undefined') {
  testFirebaseConnection();
}

export {
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInAnonymously,
  signOut,
  onAuthStateChanged,
  updateProfile,
  type User,
  collection,
  doc,
  getDoc,
  getDocs,
  deleteDoc,
  query,
  orderBy,
  onSnapshot,
  serverTimestamp
};
