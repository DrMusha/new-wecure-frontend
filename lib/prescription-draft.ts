/**
 * Keeps the chosen prescription photo in this browser while the customer signs in or
 * creates an account, so they never have to choose it again. It is removed as soon as it
 * has been uploaded, and ignored after two hours.
 */
const DB_NAME = "wecure-prescription";
const STORE = "draft";
const KEY = "photo";
const MAX_AGE_MS = 2 * 60 * 60 * 1000;

type Draft = { file: File; savedAt: number };

/** Survives moving between pages when the browser blocks storage, as some private windows do. */
let inMemory: Draft | null = null;

function run<T>(mode: IDBTransactionMode, action: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    const open = window.indexedDB.open(DB_NAME, 1);
    open.onupgradeneeded = () => open.result.createObjectStore(STORE);
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const transaction = db.transaction(STORE, mode);
      const request = action(transaction.objectStore(STORE));
      transaction.oncomplete = () => { db.close(); resolve(request.result); };
      transaction.onerror = transaction.onabort = () => { db.close(); reject(transaction.error); };
    };
  });
}

export async function savePrescriptionDraft(file: File) {
  inMemory = { file, savedAt: Date.now() };
  await run("readwrite", (store) => store.put(inMemory, KEY)).catch(() => undefined);
}

export async function getPrescriptionDraft(): Promise<File | null> {
  const draft = inMemory ?? (await run<Draft | undefined>("readonly", (store) => store.get(KEY)).catch(() => undefined));
  if (!draft) return null;
  if (Date.now() - draft.savedAt > MAX_AGE_MS) {
    await clearPrescriptionDraft();
    return null;
  }
  return draft.file;
}

export async function clearPrescriptionDraft() {
  inMemory = null;
  await run("readwrite", (store) => store.delete(KEY)).catch(() => undefined);
}
