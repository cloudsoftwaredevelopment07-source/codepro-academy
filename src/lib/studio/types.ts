import type { Language } from "@/content/schemas";

export interface StudioFileNode {
  path: string;
  isFolder: boolean;
  content: string;
  updatedAt: string;
}

export interface StudioWorkspace {
  id: string;
  name: string;
  language: Language;
  entryFile: string;
  files: StudioFileNode[];
  createdAt: string;
  updatedAt: string;
}

export interface StudioTreeNode {
  name: string;
  path: string;
  isFolder: boolean;
  children: StudioTreeNode[];
}

export type StudioSyncStatus = "synced" | "saving" | "offline";

export interface StudioEditorSettings {
  fontSize: number;
  ligatures: boolean;
  tabSize: number;
  wordWrap: boolean;
}

export interface StudioProblemItem {
  id: string;
  filePath: string;
  line: number;
  severity: "error" | "warning" | "info";
  title: string;
  message: string;
  analogy?: string;
  whatToCheck?: string[];
  glossarySlug?: string;
}
