import type { ScaleId } from "../core/schemas";

export interface SavedSession {
  id: string;
  name: string;
  savedAt: string;
  usageId: string;
  modelId: string;
  contextMultiplier: number;
  weightMode?: "sourced" | "manual";
  zoneWeights: Record<string, number>;
  activeZoneId: string;
  activeScale: ScaleId;
  estimatedZoneWarning?: string | null;
}

const DB_NAME = "delambre_local_db";
const DB_VERSION = 1;
const STORE_NAME = "sessions";

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveSessionLocal(session: SavedSession): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).put(session);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function listSessionsLocal(): Promise<SavedSession[]> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const req = tx.objectStore(STORE_NAME).getAll();
    req.onsuccess = () => resolve((req.result as SavedSession[]) ?? []);
    req.onerror = () => reject(req.error);
  });
}

export function exportSessionJson(session: SavedSession): void {
  const blob = new Blob([JSON.stringify(session, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `delambre-session-${session.id}.json`;
  a.click();
  URL.revokeObjectURL(url);
}
