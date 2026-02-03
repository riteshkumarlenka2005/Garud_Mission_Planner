/**
 * BaseCrudService - Firebase-based CRUD service
 * Provides getAll, getById, create, update, delete operations
 */

import {
    getFirestore,
    collection,
    getDocs,
    doc,
    getDoc,
    addDoc,
    updateDoc,
    deleteDoc,
    query,
    orderBy,
    limit,
    where
} from 'firebase/firestore';
import { getApp } from 'firebase/app';

interface PaginatedResult<T> {
    items: T[];
    total: number;
    page: number;
    pageSize: number;
    hasNext: boolean;
}

// Initialize Firestore - will use existing Firebase app if available
const getDb = () => {
    try {
        const app = getApp();
        return getFirestore(app);
    } catch {
        // Firebase not initialized, return mock
        console.warn('Firebase not initialized, using mock data');
        return null;
    }
};

export const BaseCrudService = {
    /**
     * Get all documents from a collection
     */
    async getAll<T extends { _id: string }>(
        collectionName: string,
        _filters?: Record<string, unknown>,
        options?: {
            page?: number;
            pageSize?: number;
            limit?: number;
            skip?: number;
            orderByField?: string;
            orderDirection?: 'asc' | 'desc';
        }
    ): Promise<PaginatedResult<T>> {
        const db = getDb();

        // Return mock data if Firebase not available
        if (!db) {
            return { items: [], total: 0, page: 1, pageSize: 10, hasNext: false };
        }

        try {
            const { page = 1, pageSize = 10, orderByField, orderDirection = 'desc' } = options || {};
            const limitCount = options?.limit ?? pageSize;

            let q = query(collection(db, collectionName));

            if (orderByField) {
                q = query(q, orderBy(orderByField, orderDirection));
            }

            q = query(q, limit(limitCount + 1)); // Fetch one extra to check hasNext

            const snapshot = await getDocs(q);
            const allItems = snapshot.docs.map(docSnap => ({
                _id: docSnap.id,
                ...docSnap.data()
            })) as T[];

            const hasNext = allItems.length > limitCount;
            const items = hasNext ? allItems.slice(0, limitCount) : allItems;

            return {
                items,
                total: items.length,
                page,
                pageSize,
                hasNext
            };
        } catch (error) {
            console.error(`Error fetching ${collectionName}:`, error);
            return { items: [], total: 0, page: 1, pageSize: 10, hasNext: false };
        }
    },

    /**
     * Get a single document by ID
     */
    async getById<T extends { _id: string }>(
        collectionName: string,
        id: string
    ): Promise<T | null> {
        const db = getDb();
        if (!db) return null;

        try {
            const docRef = doc(db, collectionName, id);
            const docSnap = await getDoc(docRef);

            if (docSnap.exists()) {
                return { _id: docSnap.id, ...docSnap.data() } as T;
            }
            return null;
        } catch (error) {
            console.error(`Error fetching ${collectionName}/${id}:`, error);
            return null;
        }
    },

    /**
     * Create a new document
     */
    async create<T extends { _id: string }>(
        collectionName: string,
        data: Omit<T, '_id'>
    ): Promise<T | null> {
        const db = getDb();
        if (!db) return null;

        try {
            const docRef = await addDoc(collection(db, collectionName), data as Record<string, unknown>);
            return { _id: docRef.id, ...data } as T;
        } catch (error) {
            console.error(`Error creating document in ${collectionName}:`, error);
            return null;
        }
    },

    /**
     * Update an existing document
     */
    async update<T extends { _id: string }>(
        collectionName: string,
        id: string,
        data: Partial<T>
    ): Promise<boolean> {
        const db = getDb();
        if (!db) return false;

        try {
            const docRef = doc(db, collectionName, id);
            await updateDoc(docRef, data as Record<string, unknown>);
            return true;
        } catch (error) {
            console.error(`Error updating ${collectionName}/${id}:`, error);
            return false;
        }
    },

    /**
     * Delete a document
     */
    async delete(
        collectionName: string,
        id: string
    ): Promise<boolean> {
        const db = getDb();
        if (!db) return false;

        try {
            const docRef = doc(db, collectionName, id);
            await deleteDoc(docRef);
            return true;
        } catch (error) {
            console.error(`Error deleting ${collectionName}/${id}:`, error);
            return false;
        }
    },

    /**
     * Query documents with filters
     */
    async query<T extends { _id: string }>(
        collectionName: string,
        filters: { field: string; operator: '==' | '!=' | '<' | '<=' | '>' | '>=' | 'array-contains'; value: unknown }[]
    ): Promise<T[]> {
        const db = getDb();
        if (!db) return [];

        try {
            let q = query(collection(db, collectionName));

            filters.forEach(filter => {
                q = query(q, where(filter.field, filter.operator, filter.value));
            });

            const snapshot = await getDocs(q);
            return snapshot.docs.map(docSnap => ({
                _id: docSnap.id,
                ...docSnap.data()
            })) as T[];
        } catch (error) {
            console.error(`Error querying ${collectionName}:`, error);
            return [];
        }
    }
};

export default BaseCrudService;
