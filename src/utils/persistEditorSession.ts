import type {
  ColorFilter,
  CropData,
  ImageAdjustments,
} from '@/types/imageEditor'

const DB_NAME = 'vue-image-editor'
const DB_VERSION = 1
const STORE_NAME = 'session'
const SESSION_KEY = 'current'

export interface PersistedEditorSession {
  version: 1
  fileName: string
  fileType: string
  fileLastModified: number
  imageBlob: Blob
  previewMode: 'edited' | 'original'
  appliedCrop: CropData | null
  adjustments: ImageAdjustments
  colorFilter: ColorFilter
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION)

    request.onerror = () => reject(request.error ?? new Error('Failed to open IndexedDB'))
    request.onsuccess = () => resolve(request.result)
    request.onupgradeneeded = () => {
      const db = request.result

      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME)
      }
    }
  })
}

function runTransaction<T>(
  mode: IDBTransactionMode,
  callback: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  return openDb().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, mode)
        const store = transaction.objectStore(STORE_NAME)
        const request = callback(store)

        request.onerror = () => reject(request.error ?? new Error('IndexedDB request failed'))
        request.onsuccess = () => resolve(request.result as T)
        transaction.oncomplete = () => db.close()
        transaction.onerror = () => reject(transaction.error ?? new Error('IndexedDB transaction failed'))
      }),
  )
}

export function saveEditorSession(session: PersistedEditorSession): Promise<void> {
  return runTransaction('readwrite', (store) => store.put(session, SESSION_KEY)).then(() => undefined)
}

export function loadEditorSession(): Promise<PersistedEditorSession | null> {
  return runTransaction<PersistedEditorSession | undefined>('readonly', (store) =>
    store.get(SESSION_KEY),
  ).then((result) => result ?? null)
}

export function clearEditorSession(): Promise<void> {
  return runTransaction('readwrite', (store) => store.delete(SESSION_KEY)).then(() => undefined)
}
