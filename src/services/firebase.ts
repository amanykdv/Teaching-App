import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut as firebaseSignOut,
  User as FirebaseUser,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDocFromServer,
  setDoc,
  getDocs,
  deleteDoc,
  collection,
  query,
  limit,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { UserProfile, PresentationDeck, BookItem } from '../types';

const app = initializeApp(firebaseConfig);
const firestoreDbId = (firebaseConfig as { firestoreDatabaseId?: string }).firestoreDatabaseId;
export const db = firestoreDbId ? getFirestore(app, firestoreDbId) : getFirestore(app);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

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
): FirestoreErrorInfo {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid || null,
      email: auth.currentUser?.email || null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
      tenantId: auth.currentUser?.tenantId || null,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.warn('Firestore Operation Notice:', JSON.stringify(errInfo));
  return errInfo;
}

export async function testConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
      return false;
    }
    return true;
  }
}

export async function signInWithGooglePopup(): Promise<FirebaseUser> {
  googleProvider.setCustomParameters({ prompt: 'select_account' });
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutFirebase(): Promise<void> {
  try {
    await firebaseSignOut(auth);
  } catch {
    // Ignore if already signed out
  }
}

function stripUndefined<T extends Record<string, unknown>>(obj: T): Partial<T> {
  const clean: Partial<T> = {};
  for (const key in obj) {
    if (obj[key] !== undefined) {
      clean[key] = obj[key];
    }
  }
  return clean;
}

export async function syncUserToFirestore(user: UserProfile): Promise<void> {
  if (!auth.currentUser) return;
  try {
    const cleanUser = stripUndefined({ ...user });
    // Avoid storing huge base64 avatars directly if over 200KB
    if (cleanUser.avatarUrl && cleanUser.avatarUrl.length > 200_000) {
      delete cleanUser.avatarUrl;
    }
    await setDoc(doc(db, 'users', user.id), cleanUser, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${user.id}`);
  }
}

export async function fetchUsersFromFirestore(): Promise<UserProfile[]> {
  if (!auth.currentUser) return [];
  try {
    const q = query(collection(db, 'users'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as UserProfile);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'users');
    return [];
  }
}

export async function deleteUserFromFirestore(userId: string): Promise<void> {
  if (!auth.currentUser) return;
  try {
    await deleteDoc(doc(db, 'users', userId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `users/${userId}`);
  }
}

export async function syncDeckToFirestore(deck: PresentationDeck): Promise<void> {
  if (!auth.currentUser) return;
  try {
    const cleanDeck = stripUndefined({ ...deck });
    // Strip large local data URLs if > 500KB so Firestore 1MB limit isn't exceeded
    if (cleanDeck.externalEmbedUrl && cleanDeck.externalEmbedUrl.startsWith('data:') && cleanDeck.externalEmbedUrl.length > 500_000) {
      delete cleanDeck.externalEmbedUrl;
    }
    await setDoc(doc(db, 'decks', deck.id), cleanDeck, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `decks/${deck.id}`);
  }
}

export async function fetchDecksFromFirestore(): Promise<PresentationDeck[]> {
  try {
    const q = query(collection(db, 'decks'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as PresentationDeck);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'decks');
    return [];
  }
}

export async function deleteDeckFromFirestore(deckId: string): Promise<void> {
  if (!auth.currentUser) return;
  try {
    await deleteDoc(doc(db, 'decks', deckId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `decks/${deckId}`);
  }
}

export async function syncBookToFirestore(book: BookItem): Promise<void> {
  if (!auth.currentUser) return;
  try {
    const cleanBook = stripUndefined({ ...book });
    if (cleanBook.fileDataUrl && cleanBook.fileDataUrl.length > 500_000) {
      delete cleanBook.fileDataUrl;
    }
    await setDoc(doc(db, 'books', book.id), cleanBook, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `books/${book.id}`);
  }
}

export async function fetchBooksFromFirestore(): Promise<BookItem[]> {
  try {
    const q = query(collection(db, 'books'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as BookItem);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'books');
    return [];
  }
}

export async function deleteBookFromFirestore(bookId: string): Promise<void> {
  if (!auth.currentUser) return;
  try {
    await deleteDoc(doc(db, 'books', bookId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `books/${bookId}`);
  }
}
