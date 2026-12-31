"use client";

import { useState, type MouseEvent } from "react";
import {
  ChevronDown,
  ChevronRight,
  FileCode2,
  FileJson,
  FilePlus2,
  FileText,
  Folder,
  FolderOpen,
  FolderPlus,
  Pencil,
  Play,
  Trash2,
} from "lucide-react";
import { cn } from "@/lib/cn";
import type { StudioTreeNode } from "@/lib/studio/types";

interface FileTreeProps {
  nodes: StudioTreeNode[];
  activeFilePath: string | null;
  entryFilePath: string;
  expandedFolders: Record<string, boolean>;
  onToggleFolder: (folderPath: string) => void;
  onSelectFile: (filePath: string) => void;
  onRequestNewFileInFolder: (folderPath: string) => void;
  onRequestNewFolderInFolder: (folderPath: string) => void;
  onRequestRename: (nodePath: string, isFolder: boolean) => void;
  onRequestDelete: (nodePath: string, isFolder: boolean) => void;
  onSetEntryFile: (filePath: string) => void;
}

interface ContextMenuState {
  x: number;
  y: number;
  node: StudioTreeNode;
}

function renderFileIcon(fileName: string) {
  const lower = fileName.toLowerCase();
  if (lower.endsWith(".py")) {
    return <FileCode2 className="h-3.5 w-3.5 shrink-0 text-blue-400" aria-hidden="true" />;
  }
  if (lower.endsWith(".java")) {
    return <FileCode2 className="h-3.5 w-3.5 shrink-0 text-orange-400" aria-hidden="true" />;
  }
  if (lower.endsWith(".cs")) {
    return <FileCode2 className="h-3.5 w-3.5 shrink-0 text-purple-400" aria-hidden="true" />;
  }
  if (lower.endsWith(".json")) {
    return <FileJson className="h-3.5 w-3.5 shrink-0 text-amber-300" aria-hidden="true" />;
  }
  if (lower.endsWith(".md")) {
    return <FileText className="h-3.5 w-3.5 shrink-0 text-sky-300" aria-hidden="true" />;
  }
  return <FileText className="h-3.5 w-3.5 shrink-0 text-zinc-400" aria-hidden="true" />;
}

export function FileTree({
  nodes,
  activeFilePath,
  entryFilePath,
  expandedFolders,
  onToggleFolder,
  onSelectFile,
  onRequestNewFileInFolder,
  onRequestNewFolderInFolder,
  onRequestRename,
  onRequestDelete,
  onSetEntryFile,
}: FileTreeProps) {
  const [contextMenu, setContextMenu] = useState<ContextMenuState | null>(null);

  function handleContextMenu(event: MouseEvent, node: StudioTreeNode) {
    event.preventDefault();
    setContextMenu({ x: event.clientX, y: event.clientY, node });
  }

  function renderNodes(items: StudioTreeNode[], depth: number) {
    return items.map((node) => {
      const isExpanded = Boolean(expandedFolders[node.path]);
      const isActive = !node.isFolder && activeFilePath === node.path;
      const isEntry = !node.isFolder && entryFilePath === node.path;

      return (
        <div key={node.path} role="treeitem" aria-selected={isActive} aria-expanded={node.isFolder ? isExpanded : undefined}>
          <div
            onContextMenu={(e) => handleContextMenu(e, node)}
            data-testid={`tree-node-${node.path}`}
            style={{ paddingLeft: `${depth * 14 + 8}px` }}
            className={cn(
              "group flex items-center justify-between gap-1 rounded-md py-1 pr-1.5 text-xs transition-colors",
              isActive
                ? "bg-blue-500/20 text-white"
                : "text-[var(--text-secondary)] hover:bg-white/5 hover:text-[var(--text-primary)]",
            )}
          >
            <button
              type="button"
              onClick={() =>
                node.isFolder ? onToggleFolder(node.path) : onSelectFile(node.path)
              }
              className="flex min-w-0 flex-1 items-center gap-1.5 text-left cursor-pointer"
            >
              {node.isFolder ? (
                <>
                  {isExpanded ? (
                    <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
                  ) : (
                    <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
                  )}
                  {isExpanded ? (
                    <FolderOpen className="h-3.5 w-3.5 shrink-0 text-amber-300" aria-hidden="true" />
                  ) : (
                    <Folder className="h-3.5 w-3.5 shrink-0 text-amber-400/85" aria-hidden="true" />
                  )}
                </>
              ) : (
                <>
                  <span className="w-3.5 shrink-0" />
                  {renderFileIcon(node.name)}
                </>
              )}
              <span className="truncate font-mono text-[12px]">{node.name}</span>
              {isEntry ? (
                <span
                  title="Archivo principal de ejecución"
                  className="ml-1 shrink-0 rounded bg-emerald-500/20 px-1 py-0.2 text-[9px] font-semibold uppercase tracking-wide text-emerald-300"
                >
                  main
                </span>
              ) : null}
            </button>

            {/* Acciones discretas al pasar el ratón o enfocar */}
            <div className="flex shrink-0 items-center gap-0.5 opacity-75 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
              {node.isFolder ? (
                <>
                  <button
                    type="button"
                    aria-label={`Nuevo archivo en ${node.path}`}
                    title={`Nuevo archivo en ${node.path}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onRequestNewFileInFolder(node.path);
                    }}
                    className="inline-flex h-6 w-6 items-center justify-center rounded hover:bg-white/10 text-[var(--text-muted)] hover:text-white cursor-pointer"
                  >
                    <FilePlus2 className="h-3 w-3" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Nueva carpeta en ${node.path}`}
                    title={`Nueva carpeta en ${node.path}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onRequestNewFolderInFolder(node.path);
                    }}
                    className="inline-flex h-6 w-6 items-center justify-center rounded hover:bg-white/10 text-[var(--text-muted)] hover:text-white cursor-pointer"
                  >
                    <FolderPlus className="h-3 w-3" aria-hidden="true" />
                  </button>
                </>
              ) : !isEntry ? (
                <button
                  type="button"
                  aria-label={`Marcar ${node.path} como principal`}
                  title="Marcar como archivo principal"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSetEntryFile(node.path);
                  }}
                  className="inline-flex h-6 w-6 items-center justify-center rounded hover:bg-white/10 text-[var(--text-muted)] hover:text-emerald-300 cursor-pointer"
                >
                  <Play className="h-3 w-3" aria-hidden="true" />
                </button>
              ) : null}

              <button
                type="button"
                aria-label={`Renombrar ${node.path}`}
                title="Renombrar"
                onClick={(e) => {
                  e.stopPropagation();
                  onRequestRename(node.path, node.isFolder);
                }}
                className="inline-flex h-6 w-6 items-center justify-center rounded hover:bg-white/10 text-[var(--text-muted)] hover:text-white cursor-pointer"
              >
                <Pencil className="h-3 w-3" aria-hidden="true" />
              </button>

              <button
                type="button"
                aria-label={`Eliminar ${node.path}`}
                title="Eliminar"
                onClick={(e) => {
                  e.stopPropagation();
                  onRequestDelete(node.path, node.isFolder);
                }}
                className="inline-flex h-6 w-6 items-center justify-center rounded hover:bg-rose-500/20 text-[var(--text-muted)] hover:text-rose-300 cursor-pointer"
              >
                <Trash2 className="h-3 w-3" aria-hidden="true" />
              </button>
            </div>
          </div>

          {node.isFolder && isExpanded && node.children.length > 0 ? (
            <div role="group">{renderNodes(node.children, depth + 1)}</div>
          ) : null}
        </div>
      );
    });
  }

  return (
    <div
      role="tree"
      aria-label="Árbol de archivos del proyecto"
      className="select-none space-y-0.5 py-1"
      onClick={() => {
        if (contextMenu) setContextMenu(null);
      }}
    >
      {nodes.length === 0 ? (
        <p className="px-3 py-6 text-center text-xs text-[var(--text-muted)]">
          Este proyecto aún no tiene archivos. Crea uno con el botón superior.
        </p>
      ) : (
        renderNodes(nodes, 0)
      )}

      {/* Menú contextual por clic derecho estilo VS Code */}
      {contextMenu ? (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setContextMenu(null)}
            onContextMenu={(e) => {
              e.preventDefault();
              setContextMenu(null);
            }}
          />
          <div
            role="menu"
            style={{ top: contextMenu.y, left: contextMenu.x }}
            className="fixed z-50 min-w-[190px] rounded-lg border border-white/15 bg-[#181b26] p-1 text-xs shadow-2xl"
          >
            {contextMenu.node.isFolder ? (
              <>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onRequestNewFileInFolder(contextMenu.node.path);
                    setContextMenu(null);
                  }}
                  className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-zinc-200 hover:bg-blue-600 hover:text-white cursor-pointer"
                >
                  <FilePlus2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Nuevo archivo aquí</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onRequestNewFolderInFolder(contextMenu.node.path);
                    setContextMenu(null);
                  }}
                  className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-zinc-200 hover:bg-blue-600 hover:text-white cursor-pointer"
                >
                  <FolderPlus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Nueva subcarpeta</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onSetEntryFile(contextMenu.node.path);
                  setContextMenu(null);
                }}
                className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-zinc-200 hover:bg-blue-600 hover:text-white cursor-pointer"
              >
                <Play className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                <span>Marcar como principal</span>
              </button>
            )}
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onRequestRename(contextMenu.node.path, contextMenu.node.isFolder);
                setContextMenu(null);
              }}
              className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-zinc-200 hover:bg-blue-600 hover:text-white cursor-pointer"
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Renombrar</span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onRequestDelete(contextMenu.node.path, contextMenu.node.isFolder);
                setContextMenu(null);
              }}
              className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-rose-300 hover:bg-rose-600 hover:text-white cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Eliminar</span>
            </button>
          </div>
        </>
      ) : null}
    </div>
  );
}
