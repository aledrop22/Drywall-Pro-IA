import { GessoCadProject, GessoCadSyncStatus } from '../types/gessocad';

const DB_NAME = 'drywall_pro_gessocad_db';
const DB_VERSION = 1;
const STORE_PROJECTS = 'projects';
const STORE_FLOORPLANS = 'floorplans';

export interface StoredGessoCadRecord {
  id: string;
  project: GessoCadProject;
  syncStatus: GessoCadSyncStatus;
  savedAt: string;
}

export interface StoredFloorPlanRecord {
  id: string;
  blob: Blob;
  fileName: string;
  mimeType: string;
  updatedAt: string;
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB não está disponível neste navegador.'));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_PROJECTS)) {
        db.createObjectStore(STORE_PROJECTS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_FLOORPLANS)) {
        db.createObjectStore(STORE_FLOORPLANS, { keyPath: 'id' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Falha ao abrir IndexedDB.'));
  });
}

export async function saveGessoCadProjectLocal(
  project: GessoCadProject,
  syncStatus: GessoCadSyncStatus
): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_PROJECTS, 'readwrite');
    const store = tx.objectStore(STORE_PROJECTS);
    const record: StoredGessoCadRecord = {
      id: project.id,
      project,
      syncStatus,
      savedAt: new Date().toISOString(),
    };
    const req = store.put(record);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error || new Error('Falha ao salvar projeto offline.'));
    tx.oncomplete = () => db.close();
  });
}

export async function getGessoCadProjectLocal(
  projectId: string
): Promise<StoredGessoCadRecord | null> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_PROJECTS, 'readonly');
    const store = tx.objectStore(STORE_PROJECTS);
    const req = store.get(projectId);
    req.onsuccess = () => resolve((req.result as StoredGessoCadRecord) || null);
    req.onerror = () => reject(req.error || new Error('Falha ao carregar projeto offline.'));
    tx.oncomplete = () => db.close();
  });
}

export async function saveFloorPlanBlobLocal(
  projectId: string,
  file: Blob,
  fileName: string
): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_FLOORPLANS, 'readwrite');
    const store = tx.objectStore(STORE_FLOORPLANS);
    const record: StoredFloorPlanRecord = {
      id: projectId,
      blob: file,
      fileName: fileName.slice(0, 120),
      mimeType: file.type || 'image/png',
      updatedAt: new Date().toISOString(),
    };
    const req = store.put(record);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error || new Error('Falha ao salvar planta baixa no IndexedDB.'));
    tx.oncomplete = () => db.close();
  });
}

export async function getFloorPlanBlobLocal(
  projectId: string
): Promise<StoredFloorPlanRecord | null> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_FLOORPLANS, 'readonly');
    const store = tx.objectStore(STORE_FLOORPLANS);
    const req = store.get(projectId);
    req.onsuccess = () => resolve((req.result as StoredFloorPlanRecord) || null);
    req.onerror = () => reject(req.error || new Error('Falha ao carregar planta baixa do IndexedDB.'));
    tx.oncomplete = () => db.close();
  });
}

export async function deleteFloorPlanBlobLocal(projectId: string): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_FLOORPLANS, 'readwrite');
    const store = tx.objectStore(STORE_FLOORPLANS);
    const req = store.delete(projectId);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error || new Error('Falha ao remover planta baixa do IndexedDB.'));
    tx.oncomplete = () => db.close();
  });
}
