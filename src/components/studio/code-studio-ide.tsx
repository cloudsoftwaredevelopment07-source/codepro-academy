"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  AlertCircle,
  Check,
  ChevronsDownUp,
  Eraser,
  FileCode2,
  FilePlus2,
  FolderPlus,
  FolderTree,
  Layers,
  Loader2,
  PanelBottom,
  PanelLeft,
  Play,
  Plus,
  Search,
  Settings,
  Sparkles,
  Terminal,
  Trash2,
  X,
} from "lucide-react";
import { MobileSymbolBar } from "@/components/ide/mobile-symbol-bar";
import { FileTree } from "@/components/studio/file-tree";
import { StudioEditor, type StudioEditorHandle } from "@/components/studio/studio-editor";
import { Button } from "@/components/ui/button";
import type { Language } from "@/content/schemas";
import { cn } from "@/lib/cn";
import { translateError, type PedagogicalErrorCard } from "@/lib/errors/translator";
import { PyodideWorkerRunner } from "@/lib/execution/pyodide-runner";
import {
  buildFileTree,
  deleteNodePath,
  detectExecutableLanguage,
  detectLanguageFromPath,
  getBaseName,
  getParentFolder,
  hasDuplicatePath,
  renameNodePath,
  sanitizeStudioPath,
  validateMultiFilePayload,
} from "@/lib/studio/paths";
import {
  loadStudioWorkspaces,
  removeStudioWorkspace,
  saveStudioWorkspace,
} from "@/lib/studio/storage";
import {
  STUDIO_TEMPLATES,
  createWorkspaceFromTemplate,
} from "@/lib/studio/templates";
import type {
  StudioEditorSettings,
  StudioFileNode,
  StudioProblemItem,
  StudioSyncStatus,
  StudioWorkspace,
} from "@/lib/studio/types";

type ActivityTab = "explorer" | "search" | "templates" | "settings";
type BottomTab = "console" | "problems" | "stdin";

type ExplorerModalAction =
  | { kind: "new-file"; parentFolder: string }
  | { kind: "new-folder"; parentFolder: string }
  | { kind: "rename"; targetPath: string; isFolder: boolean }
  | { kind: "new-project" };

interface CodeStudioIdeProps {
  userId: string | null;
}

const LANGUAGE_LABELS: Record<Language | "json" | "markdown" | "text", string> = {
  python: "Python 3.14",
  java: "Java 25 LTS",
  csharp: "C# 14 (.NET 10)",
  json: "JSON",
  markdown: "Markdown",
  text: "Texto plano",
};

const DEFAULT_SETTINGS: StudioEditorSettings = {
  fontSize: 14,
  ligatures: false,
  tabSize: 4,
  wordWrap: false,
};

function defaultStarterForExtension(path: string): string {
  const lower = path.toLowerCase();
  if (lower.endsWith(".py")) {
    return 'def saludar(nombre: str) -> str:\n    return f"Hola, {nombre}"\n';
  }
  if (lower.endsWith(".java")) {
    return 'void main() {\n    IO.println("Hola desde Java 25");\n}\n';
  }
  if (lower.endsWith(".cs")) {
    return 'Console.WriteLine("Hola desde C# 14");\n';
  }
  if (lower.endsWith(".json")) {
    return "{\n  \n}\n";
  }
  return "";
}

export function CodeStudioIde({ userId }: CodeStudioIdeProps) {
  const [workspaces, setWorkspaces] = useState<StudioWorkspace[]>(() => [
    createWorkspaceFromTemplate("tpl-python-paquetes", undefined, {
      deterministicId: "00000000-0000-4000-8000-000000000001",
      deterministicTimestamp: "2026-01-01T00:00:00.000Z",
    }),
  ]);
  const [activeWorkspaceId, setActiveWorkspaceId] = useState<string>(
    "00000000-0000-4000-8000-000000000001",
  );
  const [openTabs, setOpenTabs] = useState<string[]>(["main.py"]);
  const [activeFilePath, setActiveFilePath] = useState<string>("main.py");
  const [dirtyFiles, setDirtyFiles] = useState<Record<string, boolean>>({});
  const [expandedFolders, setExpandedFolders] = useState<Record<string, boolean>>({
    paquete: true,
    datos: true,
    modelo: true,
    servicio: true,
    Modelos: true,
    Servicios: true,
  });

  const [activityTab, setActivityTab] = useState<ActivityTab>("explorer");
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState<boolean>(false);

  const [bottomPanelOpen, setBottomPanelOpen] = useState<boolean>(true);
  const [bottomPanelHeight, setBottomPanelHeight] = useState<number>(210);
  const [bottomTab, setBottomTab] = useState<BottomTab>("console");

  const [settings, setSettings] = useState<StudioEditorSettings>(DEFAULT_SETTINGS);
  const [cursorPos, setCursorPos] = useState<{ line: number; col: number }>({ line: 1, col: 1 });
  const [syncStatus, setSyncStatus] = useState<StudioSyncStatus>("synced");

  // Acciones en línea del Explorador (sin window.prompt / window.confirm)
  const [explorerAction, setExplorerAction] = useState<ExplorerModalAction | null>(null);
  const [actionInput, setActionInput] = useState<string>("");
  const [actionError, setActionError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<{ path: string; isFolder: boolean } | null>(
    null,
  );

  // Búsqueda global en archivos del workspace
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Estado de consola, ejecución y problemas
  const [stdin, setStdin] = useState<string>("");
  const [running, setRunning] = useState<boolean>(false);
  const [stdout, setStdout] = useState<string>("");
  const [stderr, setStderr] = useState<string>("");
  const [exitCode, setExitCode] = useState<number | null>(null);
  const [durationMs, setDurationMs] = useState<number | null>(null);
  const [runtimeNote, setRuntimeNote] = useState<string>(
    "Presiona ▶ Ejecutar (Ctrl+Enter) para correr tu proyecto multi-archivo.",
  );
  const [problems, setProblems] = useState<StudioProblemItem[]>([]);

  const editorRef = useRef<StudioEditorHandle | null>(null);
  const pyodideRef = useRef<PyodideWorkerRunner | null>(null);
  const syncTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hydratedRef = useRef<boolean>(false);

  const activeWorkspace = useMemo(
    () =>
      workspaces.find((w) => w.id === activeWorkspaceId) ?? workspaces[0]!,
    [workspaces, activeWorkspaceId],
  );

  const activeWorkspaceRef = useRef<StudioWorkspace>(activeWorkspace);
  useEffect(() => {
    activeWorkspaceRef.current = activeWorkspace;
  }, [activeWorkspace]);

  // Carga inicial desde Supabase / IndexedDB
  useEffect(() => {
    let active = true;
    void loadStudioWorkspaces(userId).then(({ workspaces: loaded }) => {
      if (!active || loaded.length === 0) return;
      hydratedRef.current = true;
      const first = loaded[0]!;
      setWorkspaces(loaded);
      setActiveWorkspaceId(first.id);
      const firstFile =
        first.files.find((f) => !f.isFolder && f.path === first.entryFile)?.path ??
        first.files.find((f) => !f.isFolder)?.path ??
        "";
      setOpenTabs(firstFile ? [firstFile] : []);
      setActiveFilePath(firstFile);
      const folders: Record<string, boolean> = {};
      for (const node of first.files) {
        if (node.isFolder) folders[node.path] = true;
      }
      setExpandedFolders(folders);
      setSyncStatus("synced");
    });

    return () => {
      active = false;
      pyodideRef.current?.terminate();
      pyodideRef.current = null;
      if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
    };
  }, [userId]);

  const flushSaveNow = useCallback(
    async (wsToSave?: StudioWorkspace) => {
      if (syncTimerRef.current) {
        clearTimeout(syncTimerRef.current);
        syncTimerRef.current = null;
      }
      const target = wsToSave ?? activeWorkspaceRef.current;
      setSyncStatus("saving");
      try {
        await saveStudioWorkspace(target, userId);
        setDirtyFiles({});
        setSyncStatus("synced");
      } catch {
        setSyncStatus("offline");
      }
    },
    [userId],
  );

  const scheduleAutoSave = useCallback(
    (nextWorkspace: StudioWorkspace) => {
      setSyncStatus("saving");
      if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
      syncTimerRef.current = setTimeout(() => {
        void saveStudioWorkspace(nextWorkspace, userId)
          .then(() => {
            setDirtyFiles({});
            setSyncStatus("synced");
          })
          .catch(() => setSyncStatus("offline"));
      }, 800);
    },
    [userId],
  );

  const updateActiveWorkspace = useCallback(
    (updater: (current: StudioWorkspace) => StudioWorkspace, immediateSave = false) => {
      setWorkspaces((prev) => {
        const current = prev.find((w) => w.id === activeWorkspaceRef.current.id) ?? prev[0]!;
        const updated = {
          ...updater(current),
          updatedAt: new Date().toISOString(),
        };
        activeWorkspaceRef.current = updated;
        if (immediateSave) {
          void flushSaveNow(updated);
        } else {
          scheduleAutoSave(updated);
        }
        return prev.map((w) => (w.id === updated.id ? updated : w));
      });
    },
    [flushSaveNow, scheduleAutoSave],
  );

  // Atajos globales estilo VS Code (Ctrl+Shift+E, Ctrl+J, Ctrl+S)
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const mod = event.ctrlKey || event.metaKey;
      if (!mod) return;
      const key = event.key.toLowerCase();

      if (event.shiftKey && key === "e") {
        event.preventDefault();
        setActivityTab("explorer");
        setSidebarOpen((prev) => !prev);
      } else if (key === "j" && !event.shiftKey) {
        event.preventDefault();
        setBottomPanelOpen((prev) => !prev);
      } else if (key === "s" && !event.shiftKey) {
        event.preventDefault();
        void flushSaveNow();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [flushSaveNow]);

  const fileTree = useMemo(
    () => buildFileTree(activeWorkspace.files),
    [activeWorkspace.files],
  );

  const executableFiles = useMemo(
    () => activeWorkspace.files.filter((f) => !f.isFolder),
    [activeWorkspace.files],
  );

  const activeFileNode = useMemo(
    () => activeWorkspace.files.find((f) => !f.isFolder && f.path === activeFilePath) ?? null,
    [activeWorkspace.files, activeFilePath],
  );

  const activeFileLang = activeFileNode
    ? detectLanguageFromPath(activeFileNode.path, activeWorkspace.language)
    : activeWorkspace.language;

  const entryExecLang = detectExecutableLanguage(
    activeWorkspace.entryFile,
    activeWorkspace.language,
  );

  // Resultados de búsqueda global en todos los archivos
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const matches: Array<{ filePath: string; line: number; preview: string }> = [];
    for (const file of activeWorkspace.files) {
      if (file.isFolder) continue;
      const lines = file.content.split(/\r?\n/);
      lines.forEach((lineText, idx) => {
        if (lineText.toLowerCase().includes(q)) {
          matches.push({
            filePath: file.path,
            line: idx + 1,
            preview: lineText.trim().slice(0, 90),
          });
        }
      });
    }
    return matches.slice(0, 60);
  }, [activeWorkspace.files, searchQuery]);

  function openFileTab(filePath: string) {
    setOpenTabs((prev) => (prev.includes(filePath) ? prev : [...prev, filePath]));
    setActiveFilePath(filePath);
    setMobileSidebarOpen(false);
  }

  function closeFileTab(filePath: string) {
    setOpenTabs((prev) => {
      const next = prev.filter((p) => p !== filePath);
      if (activeFilePath === filePath) {
        setActiveFilePath(next[next.length - 1] ?? "");
      }
      return next;
    });
  }

  function switchWorkspace(target: StudioWorkspace) {
    setActiveWorkspaceId(target.id);
    const firstFile =
      target.files.find((f) => !f.isFolder && f.path === target.entryFile)?.path ??
      target.files.find((f) => !f.isFolder)?.path ??
      "";
    setOpenTabs(firstFile ? [firstFile] : []);
    setActiveFilePath(firstFile);
    setDirtyFiles({});
    setProblems([]);
    setStdout("");
    setStderr("");
    setExitCode(null);
    setDurationMs(null);
    const folders: Record<string, boolean> = {};
    for (const f of target.files) {
      if (f.isFolder) folders[f.path] = true;
    }
    setExpandedFolders(folders);
    setMobileSidebarOpen(false);
  }

  function handleLoadTemplate(templateId: string) {
    const fresh = createWorkspaceFromTemplate(templateId);
    setWorkspaces((prev) => [fresh, ...prev]);
    switchWorkspace(fresh);
    void flushSaveNow(fresh);
  }

  function handleDeleteWorkspace(workspaceId: string) {
    if (workspaces.length <= 1) return;
    const remaining = workspaces.filter((w) => w.id !== workspaceId);
    setWorkspaces(remaining);
    if (activeWorkspace.id === workspaceId && remaining[0]) {
      switchWorkspace(remaining[0]);
    }
    void removeStudioWorkspace(workspaceId, userId);
  }

  function handleEditorChange(nextContent: string) {
    if (!activeFilePath) return;
    const now = new Date().toISOString();
    setDirtyFiles((prev) => ({ ...prev, [activeFilePath]: true }));
    updateActiveWorkspace((ws) => ({
      ...ws,
      files: ws.files.map((f) =>
        f.path === activeFilePath ? { ...f, content: nextContent, updatedAt: now } : f,
      ),
    }));
  }

  function startExplorerAction(action: ExplorerModalAction) {
    setActivityTab("explorer");
    setSidebarOpen(true);
    setActionError(null);
    setPendingDelete(null);
    setExplorerAction(action);
    if (action.kind === "rename") {
      setActionInput(getBaseName(action.targetPath));
    } else if (action.kind === "new-project") {
      setActionInput("");
    } else {
      setActionInput("");
    }
  }

  function submitExplorerAction(event: FormEvent) {
    event.preventDefault();
    if (!explorerAction) return;
    setActionError(null);

    if (explorerAction.kind === "new-project") {
      const name = actionInput.trim() || "Mi Proyecto Studio";
      const created = createWorkspaceFromTemplate("tpl-python-paquetes", name);
      setWorkspaces((prev) => [created, ...prev]);
      switchWorkspace(created);
      void flushSaveNow(created);
      setExplorerAction(null);
      setActionInput("");
      return;
    }

    const raw = actionInput.trim();
    const candidateFull =
      explorerAction.kind === "rename"
        ? (() => {
            const parent = getParentFolder(explorerAction.targetPath);
            return parent ? `${parent}/${raw}` : raw;
          })()
        : explorerAction.parentFolder
          ? `${explorerAction.parentFolder}/${raw}`
          : raw;

    const check = sanitizeStudioPath(candidateFull);
    if (!check.ok) {
      setActionError(check.error ?? "Nombre de ruta inválido.");
      return;
    }

    const normalized = check.normalized;
    const ignore = explorerAction.kind === "rename" ? explorerAction.targetPath : undefined;
    if (hasDuplicatePath(activeWorkspace.files, normalized, ignore)) {
      setActionError(`Ya existe un elemento en "${normalized}".`);
      return;
    }

    const now = new Date().toISOString();

    if (explorerAction.kind === "new-folder") {
      const newFolder: StudioFileNode = {
        path: normalized,
        isFolder: true,
        content: "",
        updatedAt: now,
      };
      updateActiveWorkspace(
        (ws) => ({ ...ws, files: [...ws.files, newFolder] }),
        true,
      );
      setExpandedFolders((prev) => ({
        ...prev,
        ...(explorerAction.parentFolder ? { [explorerAction.parentFolder]: true } : {}),
        [normalized]: true,
      }));
    } else if (explorerAction.kind === "new-file") {
      const currentFiles = activeWorkspace.files.filter((f) => !f.isFolder);
      if (currentFiles.length >= 20) {
        setActionError("Máximo 20 archivos por proyecto.");
        return;
      }
      const newFile: StudioFileNode = {
        path: normalized,
        isFolder: false,
        content: defaultStarterForExtension(normalized),
        updatedAt: now,
      };
      // Asegura que la carpeta padre exista y esté expandida
      const parent = getParentFolder(normalized);
      updateActiveWorkspace((ws) => {
        const extraFolder: StudioFileNode[] =
          parent && !ws.files.some((f) => f.path === parent)
            ? [{ path: parent, isFolder: true, content: "", updatedAt: now }]
            : [];
        return { ...ws, files: [...ws.files, ...extraFolder, newFile] };
      }, true);
      if (parent) {
        setExpandedFolders((prev) => ({ ...prev, [parent]: true }));
      }
      openFileTab(normalized);
    } else if (explorerAction.kind === "rename") {
      const oldPath = explorerAction.targetPath;
      editorRef.current?.clearCachedState(oldPath);
      updateActiveWorkspace((ws) => {
        const nextFiles = renameNodePath(ws.files, oldPath, normalized, now);
        const nextEntry =
          ws.entryFile === oldPath
            ? normalized
            : ws.entryFile.startsWith(`${oldPath}/`)
              ? `${normalized}/${ws.entryFile.slice(oldPath.length + 1)}`
              : ws.entryFile;
        return { ...ws, files: nextFiles, entryFile: nextEntry };
      }, true);
      setOpenTabs((prev) =>
        prev.map((tab) =>
          tab === oldPath
            ? normalized
            : tab.startsWith(`${oldPath}/`)
              ? `${normalized}/${tab.slice(oldPath.length + 1)}`
              : tab,
        ),
      );
      if (activeFilePath === oldPath) {
        setActiveFilePath(normalized);
      } else if (activeFilePath.startsWith(`${oldPath}/`)) {
        setActiveFilePath(`${normalized}/${activeFilePath.slice(oldPath.length + 1)}`);
      }
    }

    setExplorerAction(null);
    setActionInput("");
  }

  function confirmDeleteNode() {
    if (!pendingDelete) return;
    const { path: targetPath } = pendingDelete;
    const prefix = `${targetPath}/`;

    editorRef.current?.clearCachedState(targetPath);
    updateActiveWorkspace((ws) => {
      const nextFiles = deleteNodePath(ws.files, targetPath);
      const remainingExec = nextFiles.filter((f) => !f.isFolder);
      const entryDeleted = ws.entryFile === targetPath || ws.entryFile.startsWith(prefix);
      const nextEntry = entryDeleted ? (remainingExec[0]?.path ?? "") : ws.entryFile;
      return { ...ws, files: nextFiles, entryFile: nextEntry };
    }, true);

    setOpenTabs((prev) => {
      const next = prev.filter((p) => p !== targetPath && !p.startsWith(prefix));
      if (activeFilePath === targetPath || activeFilePath.startsWith(prefix)) {
        setActiveFilePath(next[0] ?? "");
      }
      return next;
    });

    setPendingDelete(null);
  }

  function handleSetEntryFile(filePath: string) {
    const lang = detectExecutableLanguage(filePath, activeWorkspace.language);
    updateActiveWorkspace((ws) => ({ ...ws, entryFile: filePath, language: lang }), true);
  }

  function recordPedagogicalProblem(
    card: PedagogicalErrorCard | null,
    targetFile: string,
    rawError: string,
  ) {
    if (!card) {
      if (!rawError.trim()) {
        setProblems([]);
        return;
      }
      setProblems([
        {
          id: `err-${Date.now()}`,
          filePath: targetFile,
          line: 1,
          severity: "error",
          title: "Error de ejecución",
          message: rawError.slice(0, 220),
        },
      ]);
      return;
    }

    // Intenta detectar si el error señala otro archivo del proyecto (ej. File "paquete/calculos.py")
    let matchedFile = targetFile;
    for (const f of activeWorkspaceRef.current.files) {
      if (!f.isFolder && rawError.includes(f.path)) {
        matchedFile = f.path;
        break;
      }
    }

    setProblems([
      {
        id: `${card.ruleId}-${Date.now()}`,
        filePath: matchedFile,
        line: card.line ?? 1,
        severity: "error",
        title: card.title,
        message: card.whatHappened,
        analogy: card.analogy,
        whatToCheck: card.whatToCheck,
        glossarySlug: card.glossarySlug,
      },
    ]);
  }

  const handleRunProject = useCallback(async () => {
    const ws = activeWorkspaceRef.current;
    const filesOnly = ws.files
      .filter((f) => !f.isFolder)
      .map((f) => ({ path: f.path, content: f.content }));

    const validation = validateMultiFilePayload(filesOnly);
    if (!validation.ok) {
      setBottomPanelOpen(true);
      setBottomTab("console");
      setStderr(validation.error ?? "Proyecto inválido.");
      setExitCode(1);
      return;
    }

    const entryFile =
      filesOnly.some((f) => f.path === ws.entryFile) ? ws.entryFile : filesOnly[0]!.path;
    const execLang = detectExecutableLanguage(entryFile, ws.language);

    setRunning(true);
    setBottomPanelOpen(true);
    setBottomTab("console");
    setStdout("");
    setStderr("");
    setExitCode(null);
    setDurationMs(null);
    setProblems([]);

    try {
      if (execLang === "python") {
        setRuntimeNote(`Ejecutando ${entryFile} en Pyodide (/workspace con ${filesOnly.length} archivos)...`);
        if (!pyodideRef.current) {
          pyodideRef.current = new PyodideWorkerRunner();
        }
        const result = await pyodideRef.current.executeProject({
          files: filesOnly,
          entryFile,
          stdin,
          timeoutMs: 10_000,
        });
        setStdout(result.stdout);
        setStderr(result.stderr);
        setExitCode(result.exitCode);
        setDurationMs(result.durationMs);
        setRuntimeNote(
          result.exitCode === 0
            ? `Completado en ${result.durationMs} ms con Pyodide (Python 3.14).`
            : `Finalizó con código ${result.exitCode}. Revisa la pestaña Problemas para diagnóstico en español.`,
        );
        if (result.stderr) {
          recordPedagogicalProblem(translateError(result.stderr, "python"), entryFile, result.stderr);
        }
      } else {
        setRuntimeNote(`Enviando proyecto ${LANGUAGE_LABELS[execLang]} (${filesOnly.length} archivos) al motor remoto...`);
        const response = await fetch("/api/execute", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            language: execLang,
            files: filesOnly,
            entryFile,
            stdin,
          }),
        });
        const payload = (await response.json()) as {
          stdout?: string;
          stderr?: string;
          exitCode?: number;
          durationMs?: number;
          error?: string;
          pedagogicalError?: PedagogicalErrorCard | null;
        };

        if (!response.ok) {
          const msg = payload.error ?? `HTTP ${response.status} al ejecutar el proyecto.`;
          setStderr(msg);
          setExitCode(response.status);
          setRuntimeNote("El motor remoto no pudo completar la compilación.");
          recordPedagogicalProblem(translateError(msg, execLang), entryFile, msg);
          return;
        }

        setStdout(payload.stdout ?? "");
        setStderr(payload.stderr ?? "");
        setExitCode(payload.exitCode ?? 0);
        setDurationMs(payload.durationMs ?? 0);
        setRuntimeNote(`Compilado y ejecutado en la nube (${payload.durationMs ?? 0} ms).`);
        if (payload.stderr) {
          recordPedagogicalProblem(
            payload.pedagogicalError ?? translateError(payload.stderr, execLang),
            entryFile,
            payload.stderr,
          );
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Error inesperado al ejecutar.";
      setStderr(msg);
      setExitCode(1);
    } finally {
      setRunning(false);
    }
  }, [stdin]);

  function handleBottomResizeStart(event: ReactPointerEvent<HTMLDivElement>) {
    event.preventDefault();
    const startY = event.clientY;
    const startHeight = bottomPanelHeight;

    function onMove(moveEvent: PointerEvent) {
      const delta = startY - moveEvent.clientY;
      setBottomPanelHeight(Math.max(120, Math.min(460, Math.round(startHeight + delta))));
    }
    function onUp() {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    }
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  }

  function jumpToProblem(problem: StudioProblemItem) {
    openFileTab(problem.filePath);
    setTimeout(() => {
      editorRef.current?.goToLine(problem.line);
    }, 60);
  }

  function toggleActivity(tab: ActivityTab) {
    if (sidebarOpen && activityTab === tab) {
      setSidebarOpen(false);
    } else {
      setActivityTab(tab);
      setSidebarOpen(true);
    }
  }

  const syncLabel =
    syncStatus === "saving"
      ? "Guardando..."
      : syncStatus === "offline"
        ? "● Sincronización pendiente"
        : "● Sincronizado";

  const sidePanelContent = (
    <div className="flex h-full min-w-0 flex-col bg-[#12151f] text-xs">
      {activityTab === "explorer" ? (
        <>
          <div className="flex items-center justify-between gap-1 border-b border-white/8 px-3 py-2">
            <span className="truncate text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              Explorador
            </span>
            <div className="flex items-center gap-0.5">
              <button
                type="button"
                data-testid="studio-new-file-btn"
                aria-label="Nuevo archivo"
                title="Nuevo archivo"
                onClick={() => startExplorerAction({ kind: "new-file", parentFolder: "" })}
                className="inline-flex h-6 w-6 items-center justify-center rounded text-zinc-400 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <FilePlus2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                data-testid="studio-new-folder-btn"
                aria-label="Nueva carpeta"
                title="Nueva carpeta"
                onClick={() => startExplorerAction({ kind: "new-folder", parentFolder: "" })}
                className="inline-flex h-6 w-6 items-center justify-center rounded text-zinc-400 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <FolderPlus className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Colapsar todo"
                title="Colapsar todo"
                onClick={() => setExpandedFolders({})}
                className="inline-flex h-6 w-6 items-center justify-center rounded text-zinc-400 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <ChevronsDownUp className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                data-testid="studio-new-project-btn"
                aria-label="Nuevo proyecto"
                title="Nuevo proyecto"
                onClick={() => startExplorerAction({ kind: "new-project" })}
                className="inline-flex h-6 w-6 items-center justify-center rounded text-zinc-400 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Nombre de proyecto activo y selector rápido */}
          <div className="border-b border-white/8 px-3 py-2">
            <label htmlFor="studio-ws-select" className="sr-only">
              Proyecto activo
            </label>
            <select
              id="studio-ws-select"
              value={activeWorkspace.id}
              onChange={(e) => {
                const found = workspaces.find((w) => w.id === e.target.value);
                if (found) switchWorkspace(found);
              }}
              className="w-full truncate rounded-md border border-white/10 bg-[#0d1017] px-2 py-1 text-xs font-semibold text-zinc-100 focus:border-blue-500 focus:outline-none"
            >
              {workspaces.map((ws) => (
                <option key={ws.id} value={ws.id}>
                  {ws.name}
                </option>
              ))}
            </select>
          </div>

          {/* Formulario en línea para crear/renombrar archivo, carpeta o proyecto */}
          {explorerAction ? (
            <form
              onSubmit={submitExplorerAction}
              data-testid="studio-explorer-form"
              className="space-y-2 border-b border-blue-500/30 bg-blue-500/10 p-2.5"
            >
              <p className="text-[11px] font-medium text-blue-200">
                {explorerAction.kind === "new-file"
                  ? explorerAction.parentFolder
                    ? `Nuevo archivo en ${explorerAction.parentFolder}/`
                    : "Nuevo archivo (ej. modulos/saludo.py)"
                  : explorerAction.kind === "new-folder"
                    ? explorerAction.parentFolder
                      ? `Nueva carpeta en ${explorerAction.parentFolder}/`
                      : "Nueva carpeta (ej. modulos)"
                    : explorerAction.kind === "rename"
                      ? `Renombrar ${explorerAction.targetPath}`
                      : "Nombre del nuevo proyecto"}
              </p>
              <input
                type="text"
                autoFocus
                data-testid="studio-explorer-input"
                value={actionInput}
                onChange={(e) => setActionInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    setExplorerAction(null);
                    setActionError(null);
                  }
                }}
                placeholder={
                  explorerAction.kind === "new-folder"
                    ? "modulos"
                    : explorerAction.kind === "new-project"
                      ? "Mi App Multi-Archivo"
                      : "saludo.py"
                }
                className="w-full rounded-md border border-white/15 bg-[#0b0d13] px-2.5 py-1.5 font-mono text-xs text-white focus:border-blue-400 focus:outline-none"
              />
              {actionError ? (
                <p role="alert" className="text-[11px] text-rose-300">
                  {actionError}
                </p>
              ) : null}
              <div className="flex items-center justify-end gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setExplorerAction(null);
                    setActionError(null);
                  }}
                  className="rounded px-2 py-1 text-[11px] text-zinc-400 hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  data-testid="studio-explorer-confirm"
                  className="rounded bg-blue-600 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-blue-500 cursor-pointer"
                >
                  Guardar
                </button>
              </div>
            </form>
          ) : null}

          {/* Confirmación segura de eliminación */}
          {pendingDelete ? (
            <div className="space-y-2 border-b border-rose-500/30 bg-rose-500/10 p-2.5">
              <p className="text-[11px] text-rose-200">
                ¿Eliminar {pendingDelete.isFolder ? "la carpeta y su contenido" : "el archivo"}{" "}
                <code className="font-mono font-semibold">{pendingDelete.path}</code>?
              </p>
              <div className="flex justify-end gap-1.5">
                <button
                  type="button"
                  onClick={() => setPendingDelete(null)}
                  className="rounded px-2 py-1 text-[11px] text-zinc-300 hover:bg-white/10 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  data-testid="studio-delete-confirm"
                  onClick={confirmDeleteNode}
                  className="rounded bg-rose-600 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-rose-500 cursor-pointer"
                >
                  Eliminar
                </button>
              </div>
            </div>
          ) : null}

          <div className="min-h-0 flex-1 overflow-y-auto px-1.5 py-1">
            <FileTree
              nodes={fileTree}
              activeFilePath={activeFilePath}
              entryFilePath={activeWorkspace.entryFile}
              expandedFolders={expandedFolders}
              onToggleFolder={(path) =>
                setExpandedFolders((prev) => ({ ...prev, [path]: !prev[path] }))
              }
              onSelectFile={openFileTab}
              onRequestNewFileInFolder={(folderPath) =>
                startExplorerAction({ kind: "new-file", parentFolder: folderPath })
              }
              onRequestNewFolderInFolder={(folderPath) =>
                startExplorerAction({ kind: "new-folder", parentFolder: folderPath })
              }
              onRequestRename={(targetPath, isFolder) =>
                startExplorerAction({ kind: "rename", targetPath, isFolder })
              }
              onRequestDelete={(path, isFolder) => {
                setExplorerAction(null);
                setPendingDelete({ path, isFolder });
              }}
              onSetEntryFile={handleSetEntryFile}
            />
          </div>
        </>
      ) : activityTab === "search" ? (
        <div className="flex h-full flex-col">
          <div className="border-b border-white/8 px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
            Buscar en archivos
          </div>
          <div className="border-b border-white/8 p-2.5">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar texto en el proyecto..."
              aria-label="Buscar en archivos del proyecto"
              className="w-full rounded-md border border-white/15 bg-[#0b0d13] px-2.5 py-1.5 text-xs text-white focus:border-blue-400 focus:outline-none"
            />
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto p-2 space-y-1">
            {!searchQuery.trim() ? (
              <p className="p-2 text-zinc-500">
                Escribe un símbolo o palabra clave para buscar en todos los archivos abiertos y
                carpetas.
              </p>
            ) : searchResults.length === 0 ? (
              <p className="p-2 text-zinc-500">Sin coincidencias para &ldquo;{searchQuery}&rdquo;.</p>
            ) : (
              searchResults.map((hit, idx) => (
                <button
                  key={`${hit.filePath}-${hit.line}-${idx}`}
                  type="button"
                  onClick={() => {
                    openFileTab(hit.filePath);
                    setTimeout(() => editorRef.current?.goToLine(hit.line), 60);
                  }}
                  className="block w-full rounded-md border border-transparent p-2 text-left hover:border-white/10 hover:bg-white/5 cursor-pointer"
                >
                  <p className="truncate font-mono text-[11px] text-blue-300">
                    {hit.filePath}:{hit.line}
                  </p>
                  <p className="truncate font-mono text-[11px] text-zinc-400">{hit.preview}</p>
                </button>
              ))
            )}
          </div>
        </div>
      ) : activityTab === "templates" ? (
        <div className="flex h-full flex-col">
          <div className="border-b border-white/8 px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
            Plantillas de proyecto
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto p-2.5 space-y-3">
            {STUDIO_TEMPLATES.map((tpl) => (
              <div
                key={tpl.id}
                className="rounded-xl border border-white/10 bg-[#0d1017] p-3 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-zinc-100">{tpl.name}</span>
                </div>
                <p className="text-[11px] text-blue-300 font-mono">{tpl.badge}</p>
                <p className="text-[11px] leading-relaxed text-zinc-400">{tpl.description}</p>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  data-testid={`studio-template-${tpl.language}`}
                  onClick={() => handleLoadTemplate(tpl.id)}
                  className="h-7 w-full text-xs"
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Cargar plantilla</span>
                </Button>
              </div>
            ))}

            {workspaces.length > 1 ? (
              <div className="space-y-1.5 border-t border-white/8 pt-3">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                  Tus proyectos guardados ({workspaces.length})
                </p>
                {workspaces.map((ws) => (
                  <div
                    key={ws.id}
                    className="flex items-center justify-between gap-1 rounded-md border border-white/8 bg-[#0b0d13] px-2 py-1.5"
                  >
                    <button
                      type="button"
                      onClick={() => switchWorkspace(ws)}
                      className="min-w-0 flex-1 truncate text-left text-[11px] text-zinc-200 hover:text-white cursor-pointer"
                    >
                      {ws.name}
                    </button>
                    <button
                      type="button"
                      aria-label={`Eliminar proyecto ${ws.name}`}
                      onClick={() => handleDeleteWorkspace(ws.id)}
                      className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded text-zinc-500 hover:bg-rose-500/20 hover:text-rose-300 cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      ) : (
        <div className="flex h-full flex-col">
          <div className="border-b border-white/8 px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
            Ajustes del Studio
          </div>
          <div className="space-y-4 p-3">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-zinc-300">
                <span>Tamaño de fuente</span>
                <span className="font-mono text-blue-300">{settings.fontSize}px</span>
              </div>
              <input
                type="range"
                min={12}
                max={22}
                value={settings.fontSize}
                onChange={(e) =>
                  setSettings((prev) => ({ ...prev, fontSize: Number(e.target.value) }))
                }
                className="w-full accent-blue-500"
              />
            </div>

            <label className="flex items-center justify-between gap-2 text-zinc-300 cursor-pointer">
              <span>Ligaduras tipográficas</span>
              <input
                type="checkbox"
                checked={settings.ligatures}
                onChange={(e) =>
                  setSettings((prev) => ({ ...prev, ligatures: e.target.checked }))
                }
                className="h-4 w-4 accent-blue-500"
              />
            </label>

            <label className="flex items-center justify-between gap-2 text-zinc-300 cursor-pointer">
              <span>Ajuste de línea (Word Wrap)</span>
              <input
                type="checkbox"
                checked={settings.wordWrap}
                onChange={(e) =>
                  setSettings((prev) => ({ ...prev, wordWrap: e.target.checked }))
                }
                className="h-4 w-4 accent-blue-500"
              />
            </label>

            <div className="flex items-center justify-between gap-2 text-zinc-300">
              <span>Espacios por Tab</span>
              <div className="flex gap-1">
                {[2, 4].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setSettings((prev) => ({ ...prev, tabSize: n }))}
                    className={cn(
                      "rounded border px-2 py-0.5 font-mono text-xs cursor-pointer",
                      settings.tabSize === n
                        ? "border-blue-500 bg-blue-500/20 text-blue-200"
                        : "border-white/10 text-zinc-400",
                    )}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-white/10 bg-[#0b0d13] p-2.5 text-[11px] leading-relaxed text-zinc-400 space-y-1">
              <p className="font-semibold text-zinc-200">Atajos de teclado</p>
              <p>
                <kbd className="font-mono text-zinc-200">Ctrl+S</kbd> Guardar inmediatamente
              </p>
              <p>
                <kbd className="font-mono text-zinc-200">Ctrl+Enter</kbd> Ejecutar proyecto
              </p>
              <p>
                <kbd className="font-mono text-zinc-200">Ctrl+Space</kbd> Autocompletado
              </p>
              <p>
                <kbd className="font-mono text-zinc-200">Ctrl+F / Ctrl+H</kbd> Buscar y reemplazar
              </p>
              <p>
                <kbd className="font-mono text-zinc-200">Ctrl+Shift+E</kbd> Explorador ·{" "}
                <kbd className="font-mono text-zinc-200">Ctrl+J</kbd> Panel inferior
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div
      data-testid="code-studio-ide"
      className="flex h-[calc(100vh-3.5rem-3.5rem)] min-h-[540px] w-full min-w-0 max-w-full flex-col overflow-hidden bg-[#0e1017] text-zinc-100 lg:h-screen"
    >
      {/* Área principal estilo VS Code: Activity Bar + Side Panel + Editor/Consola */}
      <div className="flex min-h-0 min-w-0 flex-1 overflow-hidden">
        {/* Activity Bar (izquierda) */}
        <aside
          aria-label="Barra de actividades de Code Studio"
          className="flex w-11 shrink-0 flex-col items-center justify-between border-r border-white/8 bg-[#0b0d13] py-2"
        >
          <div className="flex flex-col items-center gap-1">
            {[
              { id: "explorer" as const, label: "Explorador (Ctrl+Shift+E)", icon: FolderTree },
              { id: "search" as const, label: "Buscar en archivos", icon: Search },
              { id: "templates" as const, label: "Plantillas de proyecto", icon: Layers },
              { id: "settings" as const, label: "Ajustes del Studio", icon: Settings },
            ].map((item) => {
              const Icon = item.icon;
              const isActive = (sidebarOpen || mobileSidebarOpen) && activityTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-testid={`studio-activity-${item.id}`}
                  aria-label={item.label}
                  title={item.label}
                  onClick={() => {
                    if (typeof window !== "undefined" && window.innerWidth < 768) {
                      if (mobileSidebarOpen && activityTab === item.id) {
                        setMobileSidebarOpen(false);
                      } else {
                        setActivityTab(item.id);
                        setMobileSidebarOpen(true);
                      }
                    } else {
                      toggleActivity(item.id);
                    }
                  }}
                  className={cn(
                    "relative flex h-9 w-9 items-center justify-center rounded-md transition-colors cursor-pointer",
                    isActive
                      ? "bg-white/10 text-white"
                      : "text-zinc-500 hover:bg-white/5 hover:text-zinc-200",
                  )}
                >
                  {isActive ? (
                    <span className="absolute left-0 top-1.5 bottom-1.5 w-0.5 rounded-r bg-blue-400" />
                  ) : null}
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </button>
              );
            })}
          </div>
        </aside>

        {/* Side Panel fijo en tablet/laptop (>= md) */}
        {sidebarOpen ? (
          <aside
            data-testid="studio-side-panel"
            className="hidden w-[252px] shrink-0 overflow-hidden border-r border-white/8 md:flex md:flex-col"
          >
            {sidePanelContent}
          </aside>
        ) : null}

        {/* Side Panel deslizable en móvil (< md) para cero scroll horizontal en 320px/375px */}
        {mobileSidebarOpen ? (
          <div className="fixed inset-0 z-50 flex md:hidden">
            <div
              className="fixed inset-0 bg-black/70"
              onClick={() => setMobileSidebarOpen(false)}
              aria-hidden="true"
            />
            <div
              data-testid="studio-mobile-side-panel"
              className="relative z-10 flex h-full w-[min(280px,85vw)] flex-col border-r border-white/15 bg-[#12151f] shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-white/10 px-3 py-2">
                <span className="text-xs font-semibold text-zinc-200">CodePro Studio</span>
                <button
                  type="button"
                  aria-label="Cerrar panel del Studio"
                  onClick={() => setMobileSidebarOpen(false)}
                  className="inline-flex h-7 w-7 items-center justify-center rounded text-zinc-400 hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <div className="min-h-0 flex-1 overflow-hidden">{sidePanelContent}</div>
            </div>
          </div>
        ) : null}

        {/* Área central: Pestañas + Editor + Panel inferior */}
        <section className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-[#11131a]">
          {/* Barra superior de pestañas + selector archivo principal + botón Ejecutar */}
          <header className="flex min-w-0 flex-wrap items-center justify-between gap-1.5 border-b border-white/8 bg-[#0e1017] px-2 py-1.5">
            <div className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto">
              <button
                type="button"
                aria-label="Alternar explorador"
                title="Explorador (Ctrl+Shift+E)"
                onClick={() => {
                  if (typeof window !== "undefined" && window.innerWidth < 768) {
                    setMobileSidebarOpen((v) => !v);
                  } else {
                    setSidebarOpen((v) => !v);
                  }
                }}
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded border border-white/10 text-zinc-400 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <PanelLeft className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              <div
                role="tablist"
                aria-label="Pestañas de archivos abiertos"
                className="flex min-w-0 items-center gap-1 overflow-x-auto"
              >
                {openTabs.map((tabPath) => {
                  const isActive = tabPath === activeFilePath;
                  const isDirty = Boolean(dirtyFiles[tabPath]);
                  return (
                    <div
                      key={tabPath}
                      role="tab"
                      aria-selected={isActive}
                      data-testid={`studio-tab-${tabPath}`}
                      className={cn(
                        "group flex shrink-0 items-center gap-1.5 rounded-t-md border px-2.5 py-1 text-xs font-mono transition-colors",
                        isActive
                          ? "border-white/15 border-b-[#11131a] bg-[#11131a] text-white"
                          : "border-transparent bg-[#141722] text-zinc-400 hover:bg-[#191d2b] hover:text-zinc-200",
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => setActiveFilePath(tabPath)}
                        className="flex items-center gap-1.5 cursor-pointer"
                      >
                        <FileCode2 className="h-3 w-3 text-blue-400" aria-hidden="true" />
                        <span>{getBaseName(tabPath)}</span>
                        {isDirty ? (
                          <span
                            title="Cambios pendientes de sincronizar"
                            className="h-1.5 w-1.5 rounded-full bg-amber-400"
                          />
                        ) : null}
                      </button>
                      <button
                        type="button"
                        aria-label={`Cerrar pestaña ${tabPath}`}
                        onClick={() => closeFileTab(tabPath)}
                        className="inline-flex h-4 w-4 items-center justify-center rounded text-zinc-500 hover:bg-white/15 hover:text-white cursor-pointer"
                      >
                        <X className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Selector de archivo principal + botón Ejecutar + toggle panel inferior */}
            <div className="flex shrink-0 items-center gap-1.5">
              <div className="hidden items-center gap-1 sm:flex">
                <span className="text-[10px] uppercase tracking-wider text-zinc-500">Main:</span>
                <select
                  aria-label="Archivo principal de ejecución"
                  data-testid="studio-entry-select"
                  value={activeWorkspace.entryFile}
                  onChange={(e) => handleSetEntryFile(e.target.value)}
                  className="max-w-[150px] truncate rounded border border-white/12 bg-[#141722] px-2 py-1 font-mono text-[11px] text-zinc-200 focus:border-blue-500 focus:outline-none"
                >
                  {executableFiles.map((f) => (
                    <option key={f.path} value={f.path}>
                      {f.path}
                    </option>
                  ))}
                </select>
              </div>

              <Button
                type="button"
                size="sm"
                data-testid="studio-run-btn"
                disabled={running || executableFiles.length === 0}
                onClick={() => void handleRunProject()}
                className="h-7 gap-1.5 bg-emerald-600 px-2.5 text-xs text-white hover:bg-emerald-500"
              >
                {running ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{running ? "Ejecutando..." : "Ejecutar"}</span>
              </Button>

              <button
                type="button"
                aria-label="Alternar panel inferior"
                title="Panel inferior (Ctrl+J)"
                onClick={() => setBottomPanelOpen((v) => !v)}
                className="inline-flex h-7 w-7 items-center justify-center rounded border border-white/10 text-zinc-400 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <PanelBottom className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </header>

          {/* Migas de pan del archivo activo */}
          {activeFileNode ? (
            <div className="flex items-center justify-between gap-2 border-b border-white/6 bg-[#11131a] px-3 py-1 text-[11px] text-zinc-500">
              <span className="truncate font-mono">
                {activeWorkspace.name} / {activeFileNode.path}
              </span>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => editorRef.current?.openSearch()}
                  className="hover:text-zinc-200 cursor-pointer"
                >
                  Buscar (Ctrl+F)
                </button>
                <button
                  type="button"
                  data-testid="studio-trigger-autocomplete"
                  onClick={() => editorRef.current?.triggerCompletion()}
                  className="hover:text-zinc-200 cursor-pointer"
                >
                  Sugerencias
                </button>
              </div>
            </div>
          ) : null}

          {/* Editor principal CodeMirror 6 */}
          <div className="min-h-0 min-w-0 flex-1 overflow-hidden">
            {activeFileNode ? (
              <StudioEditor
                ref={editorRef}
                workspaceId={activeWorkspace.id}
                filePath={activeFileNode.path}
                value={activeFileNode.content}
                workspaceLanguage={activeWorkspace.language}
                workspaceFiles={activeWorkspace.files}
                settings={settings}
                problems={problems}
                onChange={handleEditorChange}
                onCursorChange={setCursorPos}
                onSaveShortcut={() => void flushSaveNow()}
                onRunShortcut={() => void handleRunProject()}
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center text-xs text-zinc-500">
                <FileCode2 className="h-8 w-8 text-zinc-600" aria-hidden="true" />
                <p>Selecciona un archivo en el Explorador o crea uno nuevo para comenzar.</p>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() => startExplorerAction({ kind: "new-file", parentFolder: "" })}
                >
                  <FilePlus2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Nuevo archivo</span>
                </Button>
              </div>
            )}
          </div>

          {/* Barra táctil de símbolos en pantallas pequeñas (< 768px) */}
          <div className="md:hidden">
            <MobileSymbolBar onInsert={(symbol) => editorRef.current?.insertAtCursor(symbol)} />
          </div>

          {/* Panel inferior redimensionable: Consola / Problemas / Entrada (stdin) */}
          {bottomPanelOpen ? (
            <>
              <div
                role="separator"
                aria-orientation="horizontal"
                aria-label="Redimensionar panel inferior"
                onPointerDown={handleBottomResizeStart}
                className="group relative h-1.5 shrink-0 cursor-row-resize bg-white/8 transition-colors hover:bg-blue-500/60"
              >
                <span className="absolute top-1/2 left-1/2 h-0.5 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full bg-zinc-500/60 group-hover:bg-blue-300" />
              </div>

              <div
                style={{ height: `${bottomPanelHeight}px` }}
                data-testid="studio-bottom-panel"
                className="flex shrink-0 flex-col bg-[#0c0e14]"
              >
                <div className="flex items-center justify-between gap-2 border-b border-white/8 px-3 py-1">
                  <div className="flex items-center gap-1" role="tablist" aria-label="Paneles de salida">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={bottomTab === "console"}
                      data-testid="studio-panel-tab-console"
                      onClick={() => setBottomTab("console")}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded px-2 py-1 text-[11px] font-medium cursor-pointer",
                        bottomTab === "console"
                          ? "bg-white/10 text-white"
                          : "text-zinc-400 hover:text-zinc-200",
                      )}
                    >
                      <Terminal className="h-3 w-3" aria-hidden="true" />
                      <span>Consola / Salida</span>
                    </button>

                    <button
                      type="button"
                      role="tab"
                      aria-selected={bottomTab === "problems"}
                      data-testid="studio-panel-tab-problems"
                      onClick={() => setBottomTab("problems")}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded px-2 py-1 text-[11px] font-medium cursor-pointer",
                        bottomTab === "problems"
                          ? "bg-white/10 text-white"
                          : "text-zinc-400 hover:text-zinc-200",
                      )}
                    >
                      <AlertCircle className="h-3 w-3" aria-hidden="true" />
                      <span>Problemas</span>
                      {problems.length > 0 ? (
                        <span className="rounded-full bg-rose-500/25 px-1.5 text-[10px] font-semibold text-rose-300">
                          {problems.length}
                        </span>
                      ) : null}
                    </button>

                    <button
                      type="button"
                      role="tab"
                      aria-selected={bottomTab === "stdin"}
                      data-testid="studio-panel-tab-stdin"
                      onClick={() => setBottomTab("stdin")}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded px-2 py-1 text-[11px] font-medium cursor-pointer",
                        bottomTab === "stdin"
                          ? "bg-white/10 text-white"
                          : "text-zinc-400 hover:text-zinc-200",
                      )}
                    >
                      <span>Entrada (stdin)</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-2 text-[11px] text-zinc-400">
                    {durationMs !== null ? <span className="font-mono">{durationMs} ms</span> : null}
                    {exitCode !== null ? (
                      <span
                        className={cn(
                          "rounded px-1.5 py-0.5 font-mono text-[10px]",
                          exitCode === 0
                            ? "bg-emerald-500/15 text-emerald-300"
                            : "bg-rose-500/15 text-rose-300",
                        )}
                      >
                        exit {exitCode}
                      </span>
                    ) : null}
                    <button
                      type="button"
                      aria-label="Limpiar consola"
                      title="Limpiar salida"
                      onClick={() => {
                        setStdout("");
                        setStderr("");
                        setExitCode(null);
                        setDurationMs(null);
                        setProblems([]);
                      }}
                      className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-zinc-400 hover:bg-white/10 hover:text-white cursor-pointer"
                    >
                      <Eraser className="h-3 w-3" aria-hidden="true" />
                      <span className="hidden sm:inline">Limpiar</span>
                    </button>
                  </div>
                </div>

                <div className="min-h-0 flex-1 overflow-y-auto p-3 font-mono text-xs">
                  {bottomTab === "console" ? (
                    <div data-testid="studio-console-output" className="space-y-2">
                      <p className="font-sans text-[11px] text-zinc-400">{runtimeNote}</p>
                      {stdout ? (
                        <pre className="whitespace-pre-wrap break-words text-emerald-300">
                          {stdout}
                        </pre>
                      ) : null}
                      {stderr ? (
                        <pre className="whitespace-pre-wrap break-words rounded-lg border border-rose-500/25 bg-rose-500/10 p-2.5 text-rose-200">
                          {stderr}
                        </pre>
                      ) : null}
                    </div>
                  ) : bottomTab === "problems" ? (
                    problems.length === 0 ? (
                      <div className="flex items-center gap-2 font-sans text-xs text-emerald-300">
                        <Check className="h-4 w-4" aria-hidden="true" />
                        <span>Sin problemas detectados en el workspace.</span>
                      </div>
                    ) : (
                      <div className="space-y-2 font-sans">
                        {problems.map((item) => (
                          <div
                            key={item.id}
                            className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 space-y-1.5"
                          >
                            <button
                              type="button"
                              onClick={() => jumpToProblem(item)}
                              className="flex w-full items-center justify-between gap-2 text-left cursor-pointer"
                            >
                              <span className="text-xs font-semibold text-rose-200">
                                {item.title}
                              </span>
                              <span className="shrink-0 rounded bg-black/40 px-1.5 py-0.5 font-mono text-[10px] text-rose-300">
                                {item.filePath}:{item.line}
                              </span>
                            </button>
                            <p className="text-xs text-zinc-200">{item.message}</p>
                            {item.analogy ? (
                              <p className="text-[11px] text-zinc-300">
                                <strong>Analogía:</strong> {item.analogy}
                              </p>
                            ) : null}
                            {item.glossarySlug ? (
                              <Link
                                href={`/glosario?q=${encodeURIComponent(item.glossarySlug)}`}
                                className="inline-block text-[11px] font-medium text-blue-400 hover:underline"
                              >
                                Ver término en el Glosario Vivo →
                              </Link>
                            ) : null}
                          </div>
                        ))}
                      </div>
                    )
                  ) : (
                    <div className="space-y-1.5 font-sans">
                      <label htmlFor="studio-stdin" className="block text-[11px] text-zinc-400">
                        Líneas precargadas para <code>input()</code>, <code>IO.readln()</code> o{" "}
                        <code>Console.ReadLine()</code> (una por línea):
                      </label>
                      <textarea
                        id="studio-stdin"
                        value={stdin}
                        onChange={(e) => setStdin(e.target.value)}
                        rows={4}
                        placeholder={"Ana Morales\n95"}
                        className="w-full rounded-lg border border-white/12 bg-[#11131a] p-2 font-mono text-xs text-zinc-100 focus:border-blue-500 focus:outline-none"
                      />
                    </div>
                  )}
                </div>
              </div>
            </>
          ) : null}
        </section>
      </div>

      {/* Status Bar inferior estilo VS Code */}
      <footer
        data-testid="studio-status-bar"
        className="flex h-7 shrink-0 items-center justify-between gap-2 overflow-hidden border-t border-white/10 bg-[#152238] px-3 text-[11px] text-blue-100"
      >
        <div className="flex min-w-0 items-center gap-3 overflow-hidden">
          <span className="truncate font-semibold">{LANGUAGE_LABELS[activeFileLang]}</span>
          <span
            data-testid="studio-cursor-pos"
            className="hidden shrink-0 font-mono text-blue-200 sm:inline"
          >
            Ln {cursorPos.line}, Col {cursorPos.col}
          </span>
          <span className="hidden shrink-0 text-blue-200/80 md:inline">UTF-8</span>
          <span className="hidden shrink-0 text-blue-200/80 md:inline">
            Espacios: {settings.tabSize}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <span className="hidden font-mono text-[10px] uppercase tracking-wider text-blue-200 sm:inline">
            Runtime: {entryExecLang === "python" ? "Pyodide" : "Cloud"}
          </span>
          <span
            data-testid="studio-sync-status"
            className={cn(
              "font-medium",
              syncStatus === "saving"
                ? "text-amber-300"
                : syncStatus === "offline"
                  ? "text-zinc-300"
                  : "text-emerald-300",
            )}
          >
            {syncLabel}
          </span>
        </div>
      </footer>
    </div>
  );
}
