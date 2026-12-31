import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import type { Language } from "@/content/schemas";
import { createWorkspaceFromTemplate } from "@/lib/studio/templates";
import type { StudioFileNode, StudioWorkspace } from "@/lib/studio/types";
import { createClient } from "@/lib/supabase/client";

function isMissingRelationError(
  error: { code?: string | null; message?: string | null } | null | undefined,
): boolean {
  if (!error) return false;
  const code = (error.code ?? "").toUpperCase();
  if (code === "42P01" || code === "PGRST205") return true;
  const message = (error.message ?? "").toLowerCase();
  return (
    message.includes("does not exist") ||
    message.includes("could not find the table") ||
    message.includes("schema cache")
  );
}

interface StudioDbSchema extends DBSchema {
  workspaces: {
    key: string;
    value: StudioWorkspace;
  };
}

const STUDIO_DB_NAME = "codepro-studio-workspaces";
const STUDIO_DB_VERSION = 1;

let studioDbPromise: Promise<IDBPDatabase<StudioDbSchema>> | null = null;
let supabaseTablesUnavailable = false;

function getStudioDb(): Promise<IDBPDatabase<StudioDbSchema>> | null {
  if (typeof indexedDB === "undefined") return null;
  if (!studioDbPromise) {
    studioDbPromise = openDB<StudioDbSchema>(STUDIO_DB_NAME, STUDIO_DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains("workspaces")) {
          db.createObjectStore("workspaces", { keyPath: "id" });
        }
      },
    });
  }
  return studioDbPromise;
}

async function readAllIdbWorkspaces(): Promise<StudioWorkspace[]> {
  try {
    const db = await getStudioDb();
    if (!db) return [];
    const list = await db.getAll("workspaces");
    return list.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  } catch {
    return [];
  }
}

async function writeIdbWorkspace(workspace: StudioWorkspace): Promise<void> {
  try {
    const db = await getStudioDb();
    if (!db) return;
    await db.put("workspaces", workspace);
  } catch {
    // Respaldo tolerante a cuotas o entornos privados
  }
}

async function deleteIdbWorkspace(workspaceId: string): Promise<void> {
  try {
    const db = await getStudioDb();
    if (!db) return;
    await db.delete("workspaces", workspaceId);
  } catch {
    // Sin fallo bloqueante
  }
}

interface RemoteWorkspaceRow {
  id: string;
  name: string;
  language: Language;
  entry_file: string;
  created_at: string;
  updated_at: string;
}

interface RemoteFileRow {
  workspace_id: string;
  path: string;
  is_folder: boolean;
  content: string;
  updated_at: string;
}

export interface StudioLoadResult {
  workspaces: StudioWorkspace[];
  source: "supabase" | "indexeddb";
}

/**
 * Carga proyectos del estudiante desde Supabase (cuando está autenticado y las tablas
 * `studio_workspaces` / `studio_files` ya fueron migradas) o desde IndexedDB sin errores.
 */
export async function loadStudioWorkspaces(userId: string | null): Promise<StudioLoadResult> {
  const localWorkspaces = await readAllIdbWorkspaces();

  if (userId && !supabaseTablesUnavailable) {
    const supabase = createClient();
    if (supabase) {
      try {
        const wsRes = await supabase
          .from("studio_workspaces")
          .select("id, name, language, entry_file, created_at, updated_at")
          .eq("user_id", userId)
          .order("updated_at", { ascending: false });

        if (wsRes.error) {
          if (isMissingRelationError(wsRes.error)) {
            supabaseTablesUnavailable = true;
          }
        } else if (wsRes.data && wsRes.data.length > 0) {
          const rows = wsRes.data as RemoteWorkspaceRow[];
          const ids = rows.map((r) => r.id);
          const filesRes = await supabase
            .from("studio_files")
            .select("workspace_id, path, is_folder, content, updated_at")
            .in("workspace_id", ids);

          if (!filesRes.error && filesRes.data) {
            const byWs = new Map<string, StudioFileNode[]>();
            for (const f of filesRes.data as RemoteFileRow[]) {
              const bucket = byWs.get(f.workspace_id) ?? [];
              bucket.push({
                path: f.path,
                isFolder: Boolean(f.is_folder),
                content: f.content ?? "",
                updatedAt: f.updated_at,
              });
              byWs.set(f.workspace_id, bucket);
            }

            const remoteWorkspaces: StudioWorkspace[] = rows.map((r) => ({
              id: r.id,
              name: r.name,
              language: r.language,
              entryFile: r.entry_file,
              files: byWs.get(r.id) ?? [],
              createdAt: r.created_at,
              updatedAt: r.updated_at,
            }));

            await Promise.all(remoteWorkspaces.map((ws) => writeIdbWorkspace(ws)));
            return { workspaces: remoteWorkspaces, source: "supabase" };
          }
        }
      } catch {
        // Fallback silencioso a IndexedDB
      }
    }
  }

  if (localWorkspaces.length > 0) {
    return { workspaces: localWorkspaces, source: "indexeddb" };
  }

  // Semilla inicial con la plantilla Python multi-archivo lista para ejecutar
  const initial = createWorkspaceFromTemplate("tpl-python-paquetes");
  await writeIdbWorkspace(initial);
  return { workspaces: [initial], source: "indexeddb" };
}

/**
 * Sincroniza un workspace completo hacia IndexedDB (inmediato) y Supabase (si autenticado y migrado).
 * Tolerante a 42P01 / PGRST205 y a desconexiones de red.
 */
export async function saveStudioWorkspace(
  workspace: StudioWorkspace,
  userId: string | null,
): Promise<{ syncedRemote: boolean }> {
  const stamped: StudioWorkspace = {
    ...workspace,
    updatedAt: new Date().toISOString(),
  };

  await writeIdbWorkspace(stamped);

  if (!userId || supabaseTablesUnavailable) {
    return { syncedRemote: false };
  }

  const supabase = createClient();
  if (!supabase) {
    return { syncedRemote: false };
  }

  try {
    const wsUpsert = await supabase.from("studio_workspaces").upsert(
      {
        id: stamped.id,
        user_id: userId,
        name: stamped.name,
        language: stamped.language,
        entry_file: stamped.entryFile,
        updated_at: stamped.updatedAt,
      },
      { onConflict: "id" },
    );

    if (wsUpsert.error) {
      if (isMissingRelationError(wsUpsert.error)) {
        supabaseTablesUnavailable = true;
      }
      return { syncedRemote: false };
    }

    // Sincronizar archivos: upsert de los actuales y limpieza de rutas eliminadas
    const currentPaths = new Set(stamped.files.map((f) => f.path));
    if (stamped.files.length > 0) {
      const filesPayload = stamped.files.map((file) => ({
        workspace_id: stamped.id,
        user_id: userId,
        path: file.path,
        is_folder: file.isFolder,
        content: file.isFolder ? "" : file.content,
        updated_at: file.updatedAt || stamped.updatedAt,
      }));

      const filesUpsert = await supabase
        .from("studio_files")
        .upsert(filesPayload, { onConflict: "workspace_id,path" });

      if (filesUpsert.error) {
        if (isMissingRelationError(filesUpsert.error)) {
          supabaseTablesUnavailable = true;
        }
        return { syncedRemote: false };
      }
    }

    const existingRemote = await supabase
      .from("studio_files")
      .select("path")
      .eq("workspace_id", stamped.id);

    if (!existingRemote.error && existingRemote.data) {
      const obsoletePaths = (existingRemote.data as Array<{ path: string }>)
        .map((row) => row.path)
        .filter((p) => !currentPaths.has(p));

      if (obsoletePaths.length > 0) {
        await supabase
          .from("studio_files")
          .delete()
          .eq("workspace_id", stamped.id)
          .in("path", obsoletePaths);
      }
    }

    return { syncedRemote: true };
  } catch {
    return { syncedRemote: false };
  }
}

export async function removeStudioWorkspace(
  workspaceId: string,
  userId: string | null,
): Promise<void> {
  await deleteIdbWorkspace(workspaceId);
  if (!userId || supabaseTablesUnavailable) return;

  const supabase = createClient();
  if (!supabase) return;

  try {
    const { error } = await supabase
      .from("studio_workspaces")
      .delete()
      .eq("id", workspaceId)
      .eq("user_id", userId);
    if (error && isMissingRelationError(error)) {
      supabaseTablesUnavailable = true;
    }
  } catch {
    // Eliminación local ya completada
  }
}
