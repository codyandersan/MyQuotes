import type { AppSettings, QuoteCardState, SavedQuoteEntry } from '@/types/quote';

const DRAFT_KEY = 'myquote:draft:v1';
const SETTINGS_KEY = 'myquote:settings:v1';
const SAVED_KEY = 'myquote:saved:v1';
const MAX_SAVED_QUOTES = 30;

const DB_NAME = 'myquote-assets';
const DB_VERSION = 1;
const IMAGE_STORE = 'images';

const objectUrlCache = new Map<string, string>();
let dbPromise: Promise<IDBDatabase> | null = null;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function readJson<T>(key: string, validate: (value: unknown) => value is T): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!validate(parsed)) {
      console.warn(`Invalid stored payload shape for key "${key}".`);
      return null;
    }
    return parsed;
  } catch (err) {
    console.warn(`Failed reading localStorage key "${key}":`, err);
    return null;
  }
}

function writeJson(key: string, value: unknown): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (err) {
    console.warn(`Failed writing localStorage key "${key}":`, err);
    return false;
  }
}

function isQuoteCardState(value: unknown): value is QuoteCardState {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === 'string' &&
    typeof value.text === 'string' &&
    (value.aspectRatio === '1:1' || value.aspectRatio === '4:5') &&
    typeof value.backgroundId === 'string' &&
    typeof value.backgroundKind === 'string' &&
    (value.alignH === 'left' || value.alignH === 'center' || value.alignH === 'right') &&
    (value.alignV === 'top' || value.alignV === 'middle' || value.alignV === 'bottom') &&
    typeof value.fontId === 'string' &&
    typeof value.fontScale === 'number' &&
    typeof value.textColorId === 'string' &&
    typeof value.dim === 'number' &&
    typeof value.showSignature === 'boolean' &&
    typeof value.updatedAt === 'number'
  );
}

function isAppSettings(value: unknown): value is AppSettings {
  if (!isRecord(value)) return false;
  return (
    typeof value.signature === 'string' &&
    typeof value.defaultShowSignature === 'boolean'
  );
}

function isSavedQuoteEntry(value: unknown): value is SavedQuoteEntry {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === 'string' &&
    typeof value.text === 'string' &&
    typeof value.snippet === 'string' &&
    (value.aspectRatio === '1:1' || value.aspectRatio === '4:5') &&
    typeof value.backgroundId === 'string' &&
    typeof value.backgroundKind === 'string' &&
    (value.alignH === 'left' || value.alignH === 'center' || value.alignH === 'right') &&
    (value.alignV === 'top' || value.alignV === 'middle' || value.alignV === 'bottom') &&
    typeof value.fontId === 'string' &&
    typeof value.fontScale === 'number' &&
    typeof value.textColorId === 'string' &&
    typeof value.dim === 'number' &&
    typeof value.showSignature === 'boolean' &&
    typeof value.thumbnailDataUrl === 'string' &&
    typeof value.savedAt === 'number'
  );
}

function isSavedQuoteList(value: unknown): value is SavedQuoteEntry[] {
  return Array.isArray(value) && value.every(isSavedQuoteEntry);
}

export function createQuoteId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `q-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function createSnippet(text: string, maxLength = 56): string {
  const singleLine = text.replace(/\s+/g, ' ').trim();
  if (singleLine.length <= maxLength) return singleLine;
  return `${singleLine.slice(0, maxLength - 1).trimEnd()}…`;
}

export function createDefaultState(defaultShowSignature = false): QuoteCardState {
  return {
    id: createQuoteId(),
    text: '',
    aspectRatio: '4:5',
    backgroundId: 'paper-parchment',
    backgroundKind: 'paper-svg',
    alignH: 'center',
    alignV: 'middle',
    fontId: 'noto-serif',
    fontScale: 0,
    textColorId: 'ink',
    dim: 0,
    showSignature: defaultShowSignature,
    updatedAt: Date.now(),
  };
}

export function loadDraft(): QuoteCardState | null {
  return readJson(DRAFT_KEY, isQuoteCardState);
}

export function saveDraft(state: QuoteCardState): void {
  writeJson(DRAFT_KEY, state);
}

export function clearDraft(): void {
  try {
    window.localStorage.removeItem(DRAFT_KEY);
  } catch (err) {
    console.warn(`Failed clearing localStorage key "${DRAFT_KEY}":`, err);
  }
}

export function loadSettings(): AppSettings {
  const stored = readJson(SETTINGS_KEY, isAppSettings);
  return (
    stored ?? {
      signature: '',
      defaultShowSignature: false,
    }
  );
}

export function saveSettings(settings: AppSettings): void {
  writeJson(SETTINGS_KEY, settings);
}

export function loadSavedQuotes(): SavedQuoteEntry[] {
  return readJson(SAVED_KEY, isSavedQuoteList) ?? [];
}

export function addSavedQuote(entry: SavedQuoteEntry): SavedQuoteEntry[] {
  const existing = loadSavedQuotes();
  const filtered = existing.filter((item) => item.id !== entry.id);
  const next = [entry, ...filtered].slice(0, MAX_SAVED_QUOTES);
  writeJson(SAVED_KEY, next);
  return next;
}

export function deleteSavedQuote(id: string): SavedQuoteEntry[] {
  const existing = loadSavedQuotes();
  const next = existing.filter((item) => item.id !== id);
  writeJson(SAVED_KEY, next);
  return next;
}

function openAssetDb(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;

  dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is unavailable in this browser.'));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(IMAGE_STORE)) {
        db.createObjectStore(IMAGE_STORE);
      }
    };

    request.onsuccess = () => {
      resolve(request.result);
    };

    request.onerror = () => {
      dbPromise = null;
      reject(request.error ?? new Error('Failed opening asset IndexedDB.'));
    };
  });

  return dbPromise;
}

export async function saveUploadedImage(
  file: Blob,
  preferredId?: string,
): Promise<string> {
  const id = preferredId ?? `upload-${createQuoteId()}`;
  const db = await openAssetDb();

  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(IMAGE_STORE, 'readwrite');
    const store = tx.objectStore(IMAGE_STORE);
    store.put(file, id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Failed storing uploaded image.'));
    tx.onabort = () => reject(tx.error ?? new Error('Image storage transaction aborted.'));
  });

  revokeUploadedImageUrl(id);
  const url = URL.createObjectURL(file);
  objectUrlCache.set(id, url);
  return id;
}

export async function getUploadedImageUrl(id: string): Promise<string | null> {
  const cached = objectUrlCache.get(id);
  if (cached) return cached;

  try {
    const db = await openAssetDb();
    const record = await new Promise<unknown>((resolve, reject) => {
      const tx = db.transaction(IMAGE_STORE, 'readonly');
      const store = tx.objectStore(IMAGE_STORE);
      const req = store.get(id);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error ?? new Error('Failed reading uploaded image.'));
    });

    if (record instanceof Blob) {
      const url = URL.createObjectURL(record);
      objectUrlCache.set(id, url);
      return url;
    }
    return null;
  } catch (err) {
    console.warn(`Failed loading uploaded image "${id}" from IndexedDB:`, err);
    return null;
  }
}

export function revokeUploadedImageUrl(id: string): void {
  const existing = objectUrlCache.get(id);
  if (existing) {
    URL.revokeObjectURL(existing);
    objectUrlCache.delete(id);
  }
}

export async function deleteUploadedImage(id: string): Promise<void> {
  revokeUploadedImageUrl(id);
  try {
    const db = await openAssetDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(IMAGE_STORE, 'readwrite');
      const store = tx.objectStore(IMAGE_STORE);
      store.delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Failed deleting uploaded image.'));
    });
  } catch (err) {
    console.warn(`Failed deleting uploaded image "${id}" from IndexedDB:`, err);
  }
}
