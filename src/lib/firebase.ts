import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
const firebaseConfig = {
  apiKey: "AIzaSyBoYd66uPgaYMMJ0dV3ilskhT6C6qPNSy4",
  authDomain: "wecare-hospitals-4073d.firebaseapp.com",
  projectId: "wecare-hospitals-4073d",
  storageBucket: "wecare-hospitals-4073d.firebasestorage.app",
  messagingSenderId: "700969233615",
  appId: "1:700969233615:web:6bf1dded725720025b9bba"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);

import { doc, getDocFromServer, collection, addDoc, serverTimestamp } from 'firebase/firestore';

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    console.log("Firebase connection successful.");
  } catch (error) {
    if(error instanceof Error && error.message.includes('the client is offline')) {
      console.error("Please check your Firebase configuration: Client is offline.");
    } else {
      console.log("Firestore connection test (ignore if project is new):", error);
    }
  }
}
testConnection();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

// Helper to log user activities
export async function logActivity(userId: string, type: 'VIEW_DOCTOR' | 'BOOK_APPOINTMENT' | 'CANCEL_APPOINTMENT' | 'VIEW_PAGE', title: string, metadata: any = {}) {
  try {
    await addDoc(collection(db, 'activities'), {
      userId,
      type,
      title,
      metadata,
      createdAt: serverTimestamp()
    });
  } catch (error) {
    console.warn('Silent activity log failure:', error);
    // We don't throw here to avoid interrupting the user flow for a side effect
  }
}

interface FirestoreErrorInfo {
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
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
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
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}
