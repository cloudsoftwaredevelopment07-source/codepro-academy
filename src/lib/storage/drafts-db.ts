import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import type { Language } from "@/content/schemas";

interface DraftRecord {
  key: string;
  lessonSlug: string;
  language: Language;
  code: string;
  updatedAt: string;
}

interface CodeProDb extends DBSchema {
  drafts: {
    key: string;
    value: DraftRecord;
  };
}

const DB_NAME = "codepro-academy-drafts";
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<CodeProDb>> | null = null;

function getDb(): Promise<IDBPDatabase<CodeProDb>> | null {
  if (typeof indexedDB === "undefined") return null;
  if (!dbPromise) {
    dbPromise = openDB<CodeProDb>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains("drafts")) {
          db.createObjectStore("drafts", { keyPath: "key" });
        }
      },
    });
  }
  return dbPromise;
}

export function makeDraftKey(lessonSlug: string, language: Language): string {
  return `${lessonSlug}::${language}`;
}

export async function saveDraftSilent(
  lessonSlug: string,
  language: Language,
  code: string,
): Promise<void> {
  const db = await getDb();
  if (!db) return;
  await db.put("drafts", {
    key: makeDraftKey(lessonSlug, language),
    lessonSlug,
    language,
    code,
    updatedAt: new Date().toISOString(),
  });
}

export async function loadDraftSilent(
  lessonSlug: string,
  language: Language,
): Promise<string | null> {
  const db = await getDb();
  if (!db) return null;
  const record = await db.get("drafts", makeDraftKey(lessonSlug, language));
  return record?.code ?? null;
}

export async function clearDraftSilent(
  lessonSlug: string,
  language: Language,
): Promise<void> {
  const db = await getDb();
  if (!db) return;
  await db.delete("drafts", makeDraftKey(lessonSlug, language));
}
