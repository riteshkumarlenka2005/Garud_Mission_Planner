/**
 * Firebase SDK initialization and configuration
 * Provides Firestore and Realtime Database access for the frontend
 */

import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getFirestore, Firestore, collection, doc, onSnapshot, query, orderBy, limit, getDocs, DocumentData, QueryConstraint } from 'firebase/firestore';
import { getDatabase, Database, ref, onValue, off, DataSnapshot } from 'firebase/database';
import { getStorage, FirebaseStorage } from 'firebase/storage';

// Firebase configuration - set via environment variables
const firebaseConfig = {
    apiKey: import.meta.env.PUBLIC_FIREBASE_API_KEY || '',
    authDomain: import.meta.env.PUBLIC_FIREBASE_AUTH_DOMAIN || '',
    projectId: import.meta.env.PUBLIC_FIREBASE_PROJECT_ID || '',
    storageBucket: import.meta.env.PUBLIC_FIREBASE_STORAGE_BUCKET || '',
    messagingSenderId: import.meta.env.PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '',
    appId: import.meta.env.PUBLIC_FIREBASE_APP_ID || '',
    databaseURL: import.meta.env.PUBLIC_FIREBASE_DATABASE_URL || '',
};

// Initialize Firebase (singleton pattern)
let app: FirebaseApp;
let db: Firestore;
let rtdb: Database;
let storage: FirebaseStorage;

export function initFirebase(): { app: FirebaseApp; db: Firestore; rtdb: Database; storage: FirebaseStorage } {
    if (!getApps().length) {
        // Check if we have valid config
        if (!firebaseConfig.projectId) {
            console.warn('Firebase: No project ID configured. Running in mock mode.');
            // Return null-safe placeholder - will use mock data instead
            return { app: null as any, db: null as any, rtdb: null as any, storage: null as any };
        }

        app = initializeApp(firebaseConfig);
        db = getFirestore(app);
        rtdb = getDatabase(app);
        storage = getStorage(app);

        console.log('✅ Firebase initialized');
    }

    return { app, db, rtdb, storage };
}

// Helper to check if Firebase is available
export function isFirebaseAvailable(): boolean {
    return !!firebaseConfig.projectId && getApps().length > 0;
}

/**
 * Subscribe to Firestore collection with real-time updates
 */
export function subscribeToCollection<T extends { _id: string }>(
    collectionName: string,
    callback: (items: T[]) => void,
    queryConstraints: QueryConstraint[] = []
): () => void {
    if (!isFirebaseAvailable()) {
        console.warn(`Firebase not configured, skipping subscription to ${collectionName}`);
        return () => { };
    }

    const { db } = initFirebase();
    const collectionRef = collection(db, collectionName);
    const q = query(collectionRef, ...queryConstraints);

    const unsubscribe = onSnapshot(q, (snapshot) => {
        const items = snapshot.docs.map(doc => ({
            _id: doc.id,
            ...doc.data()
        })) as T[];
        callback(items);
    }, (error) => {
        console.error(`Error subscribing to ${collectionName}:`, error);
    });

    return unsubscribe;
}

/**
 * Subscribe to Realtime Database path
 */
export function subscribeToRealtimeDB<T>(
    path: string,
    callback: (data: T | null) => void
): () => void {
    if (!isFirebaseAvailable()) {
        console.warn(`Firebase not configured, skipping subscription to ${path}`);
        return () => { };
    }

    const { rtdb } = initFirebase();
    const dbRef = ref(rtdb, path);

    const handleValue = (snapshot: DataSnapshot) => {
        callback(snapshot.val() as T | null);
    };

    onValue(dbRef, handleValue, (error) => {
        console.error(`Error subscribing to ${path}:`, error);
    });

    return () => off(dbRef, 'value', handleValue);
}

/**
 * Fetch collection data once
 */
export async function fetchCollection<T extends { _id: string }>(
    collectionName: string,
    queryConstraints: QueryConstraint[] = []
): Promise<T[]> {
    if (!isFirebaseAvailable()) {
        console.warn(`Firebase not configured, returning empty array for ${collectionName}`);
        return [];
    }

    const { db } = initFirebase();
    const collectionRef = collection(db, collectionName);
    const q = query(collectionRef, ...queryConstraints);

    const snapshot = await getDocs(q);
    return snapshot.docs.map(docSnap => ({
        _id: docSnap.id,
        ...docSnap.data()
    })) as unknown as T[];
}

// Re-export commonly used Firestore functions
export { collection, doc, query, orderBy, limit };
