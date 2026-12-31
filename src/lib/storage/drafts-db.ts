import { openDB, type DBSchema, type IDBPDatabase } from "idb";

export type DraftRecord = {
  key: string;
  code: string;
  language: string;
  updatedAt: number;
  syncState: "local" | "synced";
};

interface DraftsSchema extends DBSchema {
  drafts: {
    key: string;
    value: DraftRecord;
  };
}

let dbPromise: Promise<IDBPDatabase<DraftsSchema>> | null = null;

function getDb() {
  if (!dbPromise) {
    dbPromise = openDB<DraftsSchema>("codepro-drafts", 1, {
      upgrade(db) {
        db.createObjectStore("drafts", { keyPath: "key" });
      },
    });
  }
  return dbPromise;
}

export async function saveDraft(record: DraftRecord): Promise<void> {
  const db = await getDb();
  await db.put("drafts", record);
}

export async function loadDraft(key: string): Promise<DraftRecord | undefined> {
  const db = await getDb();
  return db.get("drafts", key);
}

export async function listDrafts(): Promise<DraftRecord[]> {
  const db = await getDb();
  return db.getAll("drafts");
}
