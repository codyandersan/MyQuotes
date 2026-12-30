import { evictImageCache } from '@/lib/renderCard';
import type {
  AppSettings,
  BackupPayload,
  QuoteCardState,
  SavedQuoteEntry,
  UploadedImageItem,
} from '@/types/quote';

const DRAFT_KEY = 'myquote:draft:v1';
const SETTINGS_KEY = 'myquote:settings:v1';
const SAVED_KEY = 'myquote:saved:v1';
const MAX_SAVED_QUOTES = 30;

const DB_NAME = 'myquote-assets';
const DB_VERSION = 2;
const IMAGE_STORE = 'images';
const QUOTES_STORE = 'quotes';

const objectUrlCache = new Map<string, string>();
let dbPromise: Promise<IDBDatabase> | null = null;
let migrationPromise: Promise<void> | null = null;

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
    (value.uploadedImageId === undefined || typeof value.uploadedImageId === 'string') &&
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
    (value.uploadedImageId === undefined || typeof value.uploadedImageId === 'string') &&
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

function isStringRecord(value: unknown): value is Record<string, string> {
  if (!isRecord(value)) return false;
  return Object.values(value).every((entry) => typeof entry === 'string');
}

function isBackupPayload(value: unknown): value is BackupPayload {
  if (!isRecord(value)) return false;
  return (
    value.version === 1 &&
    value.app === 'MyQuote' &&
    typeof value.exportedAt === 'string' &&
    isAppSettings(value.settings) &&
    (value.draft === null || value.draft === undefined || isQuoteCardState(value.draft)) &&
    isSavedQuoteList(value.quotes) &&
    isStringRecord(value.uploadedImages)
  );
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

/** @deprecated Use `loadSavedQuotesAsync()` instead. */
export function loadSavedQuotes(): SavedQuoteEntry[] {
  return readJson(SAVED_KEY, isSavedQuoteList) ?? [];
}

/** @deprecated Use `addSavedQuoteAsync()` instead. */
export function addSavedQuote(entry: SavedQuoteEntry): SavedQuoteEntry[] {
  const existing = loadSavedQuotes();
  const filtered = existing.filter((item) => item.id !== entry.id);
  const next = [entry, ...filtered].slice(0, MAX_SAVED_QUOTES);
  writeJson(SAVED_KEY, next);
  return next;
}

/** @deprecated Use `deleteSavedQuoteAsync()` instead. */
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
      if (!db.objectStoreNames.contains(QUOTES_STORE)) {
        const quotesStore = db.createObjectStore(QUOTES_STORE, { keyPath: 'id' });
        quotesStore.createIndex('savedAt', 'savedAt', { unique: false });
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

interface StoredImageRecord {
  id: string;
  blob: Blob;
  name: string;
  createdAt: number;
}

const MAX_UPLOAD_NAME_LENGTH = 32;

function normalizeImageName(rawName: string | undefined): string {
  const trimmed = (rawName ?? '').replace(/\s+/g, ' ').trim();
  if (!trimmed) return 'Photo';
  return trimmed.slice(0, MAX_UPLOAD_NAME_LENGTH).trim();
}

function extractImageRecord(id: string, record: unknown): StoredImageRecord | null {
  if (record instanceof Blob) {
    return {
      id,
      blob: record,
      name: 'Photo',
      createdAt: 0,
    };
  }

  if (isRecord(record) && record.blob instanceof Blob) {
    const recordId = typeof record.id === 'string' && record.id.length > 0 ? record.id : id;
    const createdAt =
      typeof record.createdAt === 'number' && Number.isFinite(record.createdAt)
        ? record.createdAt
        : 0;
    const name = typeof record.name === 'string' ? normalizeImageName(record.name) : 'Photo';
    return {
      id: recordId,
      blob: record.blob,
      name,
      createdAt,
    };
  }

  return null;
}

function getOrCreateObjectUrl(id: string, blob: Blob): string {
  const cached = objectUrlCache.get(id);
  if (cached) return cached;
  const url = URL.createObjectURL(blob);
  objectUrlCache.set(id, url);
  return url;
}

export async function saveUploadedImage(
  file: Blob,
  preferredId?: string,
): Promise<string> {
  const id = preferredId ?? `upload-${createQuoteId()}`;
  const name = file instanceof File ? normalizeImageName(file.name) : 'Photo';
  const createdAt = Date.now();
  const record: StoredImageRecord = {
    id,
    blob: file,
    name,
    createdAt,
  };
  const db = await openAssetDb();

  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(IMAGE_STORE, 'readwrite');
    const store = tx.objectStore(IMAGE_STORE);
    store.put(record, id);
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
    const raw = await new Promise<unknown>((resolve, reject) => {
      const tx = db.transaction(IMAGE_STORE, 'readonly');
      const store = tx.objectStore(IMAGE_STORE);
      const req = store.get(id);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error ?? new Error('Failed reading uploaded image.'));
    });

    const normalized = extractImageRecord(id, raw);
    if (normalized) {
      return getOrCreateObjectUrl(id, normalized.blob);
    }
    return null;
  } catch (err) {
    console.warn(`Failed loading uploaded image "${id}" from IndexedDB:`, err);
    return null;
  }
}

export async function listUploadedImagesAsync(): Promise<UploadedImageItem[]> {
  try {
    const db = await openAssetDb();
    const items = await new Promise<UploadedImageItem[]>((resolve, reject) => {
      const results: UploadedImageItem[] = [];
      const tx = db.transaction(IMAGE_STORE, 'readonly');
      const store = tx.objectStore(IMAGE_STORE);
      const req = store.openCursor();

      req.onsuccess = () => {
        const cursor = req.result;
        if (!cursor) {
          resolve(results);
          return;
        }
        const key = typeof cursor.key === 'string' ? cursor.key : String(cursor.key);
        const normalized = extractImageRecord(key, cursor.value);
        if (normalized) {
          results.push({
            id: key,
            name: normalized.name,
            createdAt: normalized.createdAt,
            url: getOrCreateObjectUrl(key, normalized.blob),
          });
        }
        cursor.continue();
      };

      req.onerror = () => {
        reject(req.error ?? new Error('Failed listing uploaded images.'));
      };
    });

    return items.sort((a, b) => b.createdAt - a.createdAt);
  } catch (err) {
    console.warn('Failed listing uploaded images from IndexedDB:', err);
    return [];
  }
}

export function revokeUploadedImageUrl(id: string): void {
  const existing = objectUrlCache.get(id);
  if (existing) {
    evictImageCache(existing);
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

export async function deleteUploadedImageAsync(id: string): Promise<UploadedImageItem[]> {
  revokeUploadedImageUrl(id);
  try {
    const db = await openAssetDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(IMAGE_STORE, 'readwrite');
      const store = tx.objectStore(IMAGE_STORE);
      store.delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Failed deleting uploaded image.'));
      tx.onabort = () => reject(tx.error ?? new Error('Delete image transaction aborted.'));
    });

    return await listUploadedImagesAsync();
  } catch (err) {
    console.warn(`Failed deleting uploaded image "${id}" from IndexedDB:`, err);
    throw err;
  }
}

function sortQuotesNewestFirst(quotes: SavedQuoteEntry[]): SavedQuoteEntry[] {
  return [...quotes].sort((a, b) => b.savedAt - a.savedAt);
}

async function readAllQuotesFromDb(db: IDBDatabase): Promise<SavedQuoteEntry[]> {
  const records = await new Promise<unknown>((resolve, reject) => {
    const tx = db.transaction(QUOTES_STORE, 'readonly');
    const store = tx.objectStore(QUOTES_STORE);
    const req = store.getAll();
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Failed reading saved quotes.'));
  });

  if (!Array.isArray(records)) return [];
  const valid = records.filter(isSavedQuoteEntry);
  return sortQuotesNewestFirst(valid);
}

function removeLegacySavedQuotesKey(): void {
  try {
    window.localStorage.removeItem(SAVED_KEY);
  } catch (err) {
    console.warn(`Failed clearing legacy localStorage key "${SAVED_KEY}":`, err);
  }
}

async function migrateLegacySavedQuotes(db: IDBDatabase): Promise<void> {
  if (migrationPromise) return migrationPromise;

  migrationPromise = (async () => {
    let raw: string | null = null;
    try {
      raw = window.localStorage.getItem(SAVED_KEY);
    } catch (err) {
      console.warn(`Failed checking legacy localStorage key "${SAVED_KEY}":`, err);
      return;
    }

    if (!raw) return;

    const legacyQuotes = readJson(SAVED_KEY, isSavedQuoteList);
    if (!legacyQuotes) return;

    if (legacyQuotes.length === 0) {
      removeLegacySavedQuotesKey();
      return;
    }

    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(QUOTES_STORE, 'readwrite');
      const store = tx.objectStore(QUOTES_STORE);
      const keysReq = store.getAllKeys();

      keysReq.onsuccess = () => {
        const existingKeys = new Set(
          Array.isArray(keysReq.result)
            ? keysReq.result.filter((key): key is string => typeof key === 'string')
            : [],
        );

        for (const entry of legacyQuotes) {
          if (!existingKeys.has(entry.id)) {
            store.put(entry);
          }
        }
      };

      keysReq.onerror = () => {
        reject(keysReq.error ?? new Error('Failed reading existing quote keys during migration.'));
      };

      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Failed migrating legacy saved quotes.'));
      tx.onabort = () => reject(tx.error ?? new Error('Legacy saved quotes migration aborted.'));
    });

    removeLegacySavedQuotesKey();
  })().catch((err: unknown) => {
    migrationPromise = null;
    throw err;
  });

  return migrationPromise;
}

export async function loadSavedQuotesAsync(): Promise<SavedQuoteEntry[]> {
  try {
    const db = await openAssetDb();
    await migrateLegacySavedQuotes(db);
    return await readAllQuotesFromDb(db);
  } catch (err) {
    console.warn('Failed loading saved quotes from IndexedDB; falling back to localStorage:', err);
    return sortQuotesNewestFirst(loadSavedQuotes());
  }
}

export async function addSavedQuoteAsync(entry: SavedQuoteEntry): Promise<SavedQuoteEntry[]> {
  try {
    const db = await openAssetDb();
    await migrateLegacySavedQuotes(db);

    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(QUOTES_STORE, 'readwrite');
      const store = tx.objectStore(QUOTES_STORE);
      store.put(entry);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Failed saving quote to IndexedDB.'));
      tx.onabort = () => reject(tx.error ?? new Error('Save quote transaction aborted.'));
    });

    return await readAllQuotesFromDb(db);
  } catch (err) {
    console.warn(`Failed saving quote "${entry.id}" to IndexedDB:`, err);
    throw err;
  }
}

export async function deleteSavedQuoteAsync(id: string): Promise<SavedQuoteEntry[]> {
  try {
    const db = await openAssetDb();
    await migrateLegacySavedQuotes(db);

    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(QUOTES_STORE, 'readwrite');
      const store = tx.objectStore(QUOTES_STORE);
      store.delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Failed deleting quote from IndexedDB.'));
      tx.onabort = () => reject(tx.error ?? new Error('Delete quote transaction aborted.'));
    });

    return await readAllQuotesFromDb(db);
  } catch (err) {
    console.warn(`Failed deleting quote "${id}" from IndexedDB:`, err);
    throw err;
  }
}

export async function requestPersistentStorage(): Promise<boolean> {
  if (
    typeof navigator === 'undefined' ||
    !navigator.storage ||
    typeof navigator.storage.persist !== 'function'
  ) {
    return false;
  }

  try {
    if (typeof navigator.storage.persisted === 'function') {
      const alreadyPersisted = await navigator.storage.persisted();
      if (alreadyPersisted) return true;
    }
    return await navigator.storage.persist();
  } catch (err) {
    console.warn('Failed requesting persistent storage:', err);
    return false;
  }
}

async function getUploadedImageBlob(id: string): Promise<Blob | null> {
  try {
    const db = await openAssetDb();
    const raw = await new Promise<unknown>((resolve, reject) => {
      const tx = db.transaction(IMAGE_STORE, 'readonly');
      const store = tx.objectStore(IMAGE_STORE);
      const req = store.get(id);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error ?? new Error('Failed reading uploaded image blob.'));
    });

    const normalized = extractImageRecord(id, raw);
    return normalized ? normalized.blob : null;
  } catch (err) {
    console.warn(`Failed reading uploaded image blob "${id}" from IndexedDB:`, err);
    return null;
  }
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed converting image blob to data URL.'));
      }
    };
    reader.onerror = () => {
      reject(reader.error ?? new Error('FileReader error while converting image blob.'));
    };
    reader.readAsDataURL(blob);
  });
}

function dataUrlToBlob(dataUrl: string): Blob | null {
  const match = /^data:(image\/[a-zA-Z0-9.+-]+)(;base64)?,([\s\S]*)$/.exec(dataUrl);
  if (!match) {
    console.warn('Skipping invalid image data URL in backup.');
    return null;
  }

  const mimeType = match[1];
  const isBase64 = Boolean(match[2]);
  const dataPart = match[3];

  try {
    if (isBase64) {
      const binary = atob(dataPart);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i += 1) {
        bytes[i] = binary.charCodeAt(i);
      }
      return new Blob([bytes], { type: mimeType });
    }
    const decoded = decodeURIComponent(dataPart);
    return new Blob([decoded], { type: mimeType });
  } catch (err) {
    console.warn('Failed decoding image data URL from backup:', err);
    return null;
  }
}

export async function exportLibraryBackup(): Promise<{
  blob: Blob;
  filename: string;
  quoteCount: number;
  imageCount: number;
}> {
  const settings = loadSettings();
  const draft = loadDraft();
  const quotes = await loadSavedQuotesAsync();

  const referencedImageIds = new Set<string>();
  if (draft?.uploadedImageId) {
    referencedImageIds.add(draft.uploadedImageId);
  }
  for (const quote of quotes) {
    if (quote.uploadedImageId) {
      referencedImageIds.add(quote.uploadedImageId);
    }
  }

  const uploadedImages: Record<string, string> = {};
  for (const imageId of referencedImageIds) {
    const imageBlob = await getUploadedImageBlob(imageId);
    if (!imageBlob) {
      console.warn(`Referenced uploaded image "${imageId}" was not found during backup export.`);
      continue;
    }
    try {
      uploadedImages[imageId] = await blobToDataUrl(imageBlob);
    } catch (err) {
      console.warn(`Failed encoding uploaded image "${imageId}" for backup export:`, err);
    }
  }

  const payload: BackupPayload = {
    version: 1,
    app: 'MyQuote',
    exportedAt: new Date().toISOString(),
    settings,
    draft,
    quotes,
    uploadedImages,
  };

  const json = JSON.stringify(payload);
  const dateStamp = new Date().toISOString().slice(0, 10);
  return {
    blob: new Blob([json], { type: 'application/json' }),
    filename: `myquote-backup-${dateStamp}.json`,
    quoteCount: quotes.length,
    imageCount: Object.keys(uploadedImages).length,
  };
}

export async function importLibraryBackup(file: File): Promise<{
  importedQuotes: number;
  importedImages: number;
  settingsUpdated: boolean;
  quotes: SavedQuoteEntry[];
  settings: AppSettings;
}> {
  let parsed: unknown;
  try {
    const text = await file.text();
    parsed = JSON.parse(text);
  } catch (err) {
    console.warn('Failed parsing backup file JSON:', err);
    throw new Error('Could not read backup file. Please select a valid MyQuote JSON backup.');
  }

  if (!isBackupPayload(parsed)) {
    console.warn('Backup file failed schema validation.');
    throw new Error('Invalid MyQuote backup file.');
  }

  let importedImages = 0;
  for (const [imageId, dataUrl] of Object.entries(parsed.uploadedImages)) {
    if (!imageId) continue;
    const imageBlob = dataUrlToBlob(dataUrl);
    if (!imageBlob) continue;
    try {
      await saveUploadedImage(imageBlob, imageId);
      importedImages += 1;
    } catch (err) {
      console.warn(`Failed importing uploaded image "${imageId}" from backup:`, err);
    }
  }

  const dedupedQuotes = new Map<string, SavedQuoteEntry>();
  for (const entry of parsed.quotes) {
    const existing = dedupedQuotes.get(entry.id);
    if (!existing || entry.savedAt >= existing.savedAt) {
      dedupedQuotes.set(entry.id, entry);
    }
  }

  const quotesToMerge = Array.from(dedupedQuotes.values());
  const db = await openAssetDb();
  await migrateLegacySavedQuotes(db);

  if (quotesToMerge.length > 0) {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(QUOTES_STORE, 'readwrite');
      const store = tx.objectStore(QUOTES_STORE);
      for (const entry of quotesToMerge) {
        store.put(entry);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Failed merging imported quotes.'));
      tx.onabort = () => reject(tx.error ?? new Error('Import quotes transaction aborted.'));
    });
  }

  let settingsUpdated = false;
  let settings = loadSettings();
  if (parsed.settings.signature.trim().length > 0 || parsed.settings.defaultShowSignature) {
    saveSettings(parsed.settings);
    settings = parsed.settings;
    settingsUpdated = true;
  }

  const quotes = await readAllQuotesFromDb(db);
  return {
    importedQuotes: quotesToMerge.length,
    importedImages,
    settingsUpdated,
    quotes,
    settings,
  };
}

