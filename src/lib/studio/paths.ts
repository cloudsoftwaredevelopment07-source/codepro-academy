import type { Language } from "@/content/schemas";
import type { StudioFileNode, StudioTreeNode } from "@/lib/studio/types";

export const STUDIO_MAX_FILES = 20;
export const STUDIO_MAX_TOTAL_BYTES = 150 * 1024; // 150 KB
export const STUDIO_MAX_PATH_LENGTH = 160;

const VALID_SEGMENT_RE = /^[A-Za-z0-9][A-Za-z0-9._-]*$|^__init__\.py$/;

export interface PathValidationResult {
  ok: boolean;
  normalized: string;
  error?: string;
}

/**
 * Normaliza y valida estrictamente una ruta relativa dentro de un workspace.
 * Prohíbe traversal (`..`), rutas absolutas (`/`, `\`, unidad Windows), segmentos vacíos
 * y caracteres fuera de `[A-Za-z0-9._-]`.
 */
export function sanitizeStudioPath(rawPath: string): PathValidationResult {
  const trimmed = rawPath.trim();
  if (!trimmed) {
    return { ok: false, normalized: "", error: "La ruta no puede estar vacía." };
  }
  if (trimmed.length > STUDIO_MAX_PATH_LENGTH) {
    return {
      ok: false,
      normalized: "",
      error: `La ruta excede el máximo de ${STUDIO_MAX_PATH_LENGTH} caracteres.`,
    };
  }
  if (
    trimmed.startsWith("/") ||
    trimmed.startsWith("\\") ||
    /^[A-Za-z]:/.test(trimmed) ||
    trimmed.includes("\0")
  ) {
    return {
      ok: false,
      normalized: "",
      error: "No se permiten rutas absolutas ni prefijos de unidad.",
    };
  }
  if (trimmed.includes("\\")) {
    return {
      ok: false,
      normalized: "",
      error: "Usa barras diagonales `/` para separar carpetas.",
    };
  }

  const normalized = trimmed.replace(/\/+$/, "");
  if (!normalized) {
    return { ok: false, normalized: "", error: "La ruta no puede estar vacía." };
  }

  const segments = normalized.split("/");
  for (const segment of segments) {
    if (!segment || segment === "." || segment === "..") {
      return {
        ok: false,
        normalized: "",
        error: "La ruta contiene segmentos prohibidos (`.` o `..`) o barras dobles.",
      };
    }
    if (!VALID_SEGMENT_RE.test(segment)) {
      return {
        ok: false,
        normalized: "",
        error: `Nombre inválido "${segment}". Usa letras, números, puntos, guiones o guion bajo.`,
      };
    }
  }

  return { ok: true, normalized: segments.join("/") };
}

export function validateMultiFilePayload(
  files: Array<{ path: string; content: string }>,
): { ok: boolean; error?: string; totalBytes: number } {
  if (files.length === 0) {
    return { ok: false, error: "Debes incluir al menos un archivo.", totalBytes: 0 };
  }
  if (files.length > STUDIO_MAX_FILES) {
    return {
      ok: false,
      error: `Máximo ${STUDIO_MAX_FILES} archivos por ejecución.`,
      totalBytes: 0,
    };
  }

  const seen = new Set<string>();
  let totalBytes = 0;

  for (const file of files) {
    const check = sanitizeStudioPath(file.path);
    if (!check.ok) {
      return { ok: false, error: `Ruta inválida "${file.path}": ${check.error}`, totalBytes };
    }
    const key = check.normalized.toLowerCase();
    if (seen.has(key)) {
      return {
        ok: false,
        error: `Ruta duplicada en el proyecto: "${check.normalized}".`,
        totalBytes,
      };
    }
    seen.add(key);
    totalBytes += new TextEncoder().encode(file.content).byteLength;
    if (totalBytes > STUDIO_MAX_TOTAL_BYTES) {
      return {
        ok: false,
        error: `El proyecto supera el tamaño máximo permitido de ${Math.round(STUDIO_MAX_TOTAL_BYTES / 1024)} KB.`,
        totalBytes,
      };
    }
  }

  return { ok: true, totalBytes };
}

export function hasDuplicatePath(
  existingNodes: StudioFileNode[],
  candidatePath: string,
  ignorePath?: string,
): boolean {
  const target = candidatePath.toLowerCase();
  const ignore = ignorePath?.toLowerCase();
  return existingNodes.some((node) => {
    const current = node.path.toLowerCase();
    if (ignore && current === ignore) return false;
    return current === target;
  });
}

export function detectLanguageFromPath(
  filePath: string,
  fallback: Language = "python",
): Language | "json" | "markdown" | "text" {
  const lower = filePath.toLowerCase();
  if (lower.endsWith(".py")) return "python";
  if (lower.endsWith(".java")) return "java";
  if (lower.endsWith(".cs")) return "csharp";
  if (lower.endsWith(".json")) return "json";
  if (lower.endsWith(".md")) return "markdown";
  if (lower.endsWith(".txt")) return "text";
  return fallback;
}

export function detectExecutableLanguage(filePath: string, fallback: Language): Language {
  const detected = detectLanguageFromPath(filePath, fallback);
  if (detected === "python" || detected === "java" || detected === "csharp") {
    return detected;
  }
  return fallback;
}

export function getParentFolder(filePath: string): string {
  const idx = filePath.lastIndexOf("/");
  return idx === -1 ? "" : filePath.slice(0, idx);
}

export function getBaseName(filePath: string): string {
  const idx = filePath.lastIndexOf("/");
  return idx === -1 ? filePath : filePath.slice(idx + 1);
}

export function renameNodePath(
  nodes: StudioFileNode[],
  oldPath: string,
  newPath: string,
  nowIso: string,
): StudioFileNode[] {
  const prefix = `${oldPath}/`;
  return nodes.map((node) => {
    if (node.path === oldPath) {
      return { ...node, path: newPath, updatedAt: nowIso };
    }
    if (node.path.startsWith(prefix)) {
      return {
        ...node,
        path: `${newPath}/${node.path.slice(prefix.length)}`,
        updatedAt: nowIso,
      };
    }
    return node;
  });
}

export function deleteNodePath(nodes: StudioFileNode[], targetPath: string): StudioFileNode[] {
  const prefix = `${targetPath}/`;
  return nodes.filter((node) => node.path !== targetPath && !node.path.startsWith(prefix));
}

/**
 * Construye un árbol jerárquico determinista (carpetas primero, luego archivos, orden alfabético).
 */
export function buildFileTree(nodes: StudioFileNode[]): StudioTreeNode[] {
  const root: StudioTreeNode = { name: "", path: "", isFolder: true, children: [] };
  const byPath = new Map<string, StudioTreeNode>([["", root]]);

  function ensureFolder(folderPath: string): StudioTreeNode {
    const existing = byPath.get(folderPath);
    if (existing) return existing;
    const parentPath = getParentFolder(folderPath);
    const parent = ensureFolder(parentPath);
    const folderNode: StudioTreeNode = {
      name: getBaseName(folderPath),
      path: folderPath,
      isFolder: true,
      children: [],
    };
    parent.children.push(folderNode);
    byPath.set(folderPath, folderNode);
    return folderNode;
  }

  for (const node of nodes) {
    if (node.isFolder) {
      ensureFolder(node.path);
    } else {
      const parentPath = getParentFolder(node.path);
      const parent = ensureFolder(parentPath);
      if (!byPath.has(node.path)) {
        const fileNode: StudioTreeNode = {
          name: getBaseName(node.path),
          path: node.path,
          isFolder: false,
          children: [],
        };
        parent.children.push(fileNode);
        byPath.set(node.path, fileNode);
      }
    }
  }

  function sortRecursive(list: StudioTreeNode[]): void {
    list.sort((a, b) => {
      if (a.isFolder !== b.isFolder) return a.isFolder ? -1 : 1;
      return a.name.localeCompare(b.name, "es", { sensitivity: "base" });
    });
    for (const item of list) {
      if (item.children.length > 0) sortRecursive(item.children);
    }
  }

  sortRecursive(root.children);
  return root.children;
}
