import { openDB, type DBSchema, type IDBPDatabase } from "idb";

export type SyncItem = {
  idempotencyKey: string;
  kind: "progress" | "draft";
  payload: Record<string, string>;
  createdAt: number;
};

interface SyncSchema extends DBSchema {
  outbox: {
    key: string;
    value: SyncItem;
  };
}

let dbPromise: Promise<IDBPDatabase<SyncSchema>> | null = null;

function getDb() {
  if (!dbPromise) {
    dbPromise = openDB<SyncSchema>("codepro-sync", 1, {
      upgrade(db) {
        db.createObjectStore("outbox", { keyPath: "idempotencyKey" });
      },
    });
  }
  return dbPromise;
}

export async function enqueueSync(item: SyncItem): Promise<"inserted" | "duplicate"> {
  const db = await getDb();
  const existing = await db.get("outbox", item.idempotencyKey);
  if (existing) {
    return "duplicate";
  }
  await db.put("outbox", item);
  return "inserted";
}

export async function listSyncQueue(): Promise<SyncItem[]> {
  const db = await getDb();
  return db.getAll("outbox");
}

export async function removeSyncItem(idempotencyKey: string): Promise<void> {
  const db = await getDb();
  await db.delete("outbox", idempotencyKey);
}

export async function flushSyncQueue(
  sender: (item: SyncItem) => Promise<boolean>,
): Promise<{ sent: number; remaining: number }> {
  const items = await listSyncQueue();
  let sent = 0;
  for (const item of items) {
    const ok = await sender(item);
    if (ok) {
      await removeSyncItem(item.idempotencyKey);
      sent += 1;
    }
  }
  const remaining = (await listSyncQueue()).length;
  return { sent, remaining };
}
