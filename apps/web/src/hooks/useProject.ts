import { useState, useCallback, useEffect } from "react";
import { apiClient } from "@services/api";
import { useProjectStore } from "@stores/projectStore";
import * as traceSchema from "@algoverse/trace-schema";

interface ProjectFile {
  id: string;
  name: string;
  path: string;
  content: string;
  language: traceSchema.Language;
  isDirty: boolean;
  size: number;
  modifiedAt: Date;
  createdAt: Date;
}

interface Project {
  id: string;
  name: string;
  description: string;
  files: ProjectFile[];
  createdAt: Date;
  updatedAt: Date;
  ownerId: string;
  isPublic: boolean;
  tags: string[];
  language: traceSchema.Language;
}

interface UseProjectReturn {
  project: Project | null;
  projects: Project[];
  isLoading: boolean;
  error: string | null;
  createProject: (name: string, description: string, language: traceSchema.Language) => Promise<Project>;
  loadProject: (projectId: string) => Promise<void>;
  saveProject: () => Promise<void>;
  deleteProject: (projectId: string) => Promise<void>;
  addFile: (name: string, content: string, language: traceSchema.Language, parentPath?: string) => Promise<ProjectFile>;
  updateFile: (fileId: string, content: string) => Promise<void>;
  deleteFile: (fileId: string) => Promise<void>;
  renameFile: (fileId: string, newName: string) => Promise<void>;
  duplicateFile: (fileId: string) => Promise<ProjectFile>;
  importFiles: (files: File[]) => Promise<ProjectFile[]>;
  exportFiles: (fileIds: string[]) => Promise<Blob>;
  autoSave: () => Promise<void>;
}

export function useProject(): UseProjectReturn {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const {
    currentProject,
    projects,
    setCurrentProject,
    setProjects,
    addFile: addFileToStore,
    updateFile: updateFileInStore,
    deleteFile: deleteFileFromStore,
    renameFile: renameFileInStore,
  } = useProjectStore();

  const createProject = useCallback(async (name: string, description: string, language: traceSchema.Language): Promise<Project> => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await apiClient.createProject({ name, description, language });
      const project: Project = {
        id: response.id,
        name: response.name,
        description: response.description,
        files: [],
        createdAt: new Date(response.createdAt),
        updatedAt: new Date(response.updatedAt),
        ownerId: response.ownerId,
        isPublic: response.isPublic,
        tags: response.tags || [],
        language: response.language,
      };
      setProjects((prev) => [...prev, project]);
      setCurrentProject(project);
      return project;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to create project";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [setProjects, setCurrentProject]);

  const loadProject = useCallback(async (projectId: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await apiClient.getProject(projectId);
      const project: Project = {
        id: response.id,
        name: response.name,
        description: response.description,
        files: response.files.map((f) => ({
          id: f.id,
          name: f.name,
          path: f.path,
          content: f.content,
          language: f.language,
          isDirty: false,
          size: f.size,
          modifiedAt: new Date(f.modifiedAt),
          createdAt: new Date(f.createdAt),
        })),
        createdAt: new Date(response.createdAt),
        updatedAt: new Date(response.updatedAt),
        ownerId: response.ownerId,
        isPublic: response.isPublic,
        tags: response.tags || [],
        language: response.language,
      };
      setCurrentProject(project);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to load project";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [setCurrentProject]);

  const saveProject = useCallback(async () => {
    if (!currentProject) return;
    setIsLoading(true);
    setError(null);
    try {
      await apiClient.updateProject(currentProject.id, {
        name: currentProject.name,
        description: currentProject.description,
        files: currentProject.files.map((f) => ({
          id: f.id,
          path: f.path,
          content: f.content,
          language: f.language,
        })),
      });
      currentProject.files.forEach((f) => { f.isDirty = false; });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to save project";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [currentProject]);

  const deleteProject = useCallback(async (projectId: string) => {
    setIsLoading(true);
    setError(null);
    try {
      await apiClient.deleteProject(projectId);
      setProjects((prev) => prev.filter((p) => p.id !== projectId));
      if (currentProject?.id === projectId) {
        setCurrentProject(null);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to delete project";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [setProjects, currentProject, setCurrentProject]);

  const addFile = useCallback(async (name: string, content: string, language: traceSchema.Language, parentPath?: string): Promise<ProjectFile> => {
    if (!currentProject) throw new Error("No project loaded");
    setIsLoading(true);
    setError(null);
    try {
      const path = parentPath ? `${parentPath}/${name}` : name;
      const response = await apiClient.createFile(currentProject.id, { name, path, content, language });
      const file: ProjectFile = {
        id: response.id,
        name: response.name,
        path: response.path,
        content: response.content,
        language: response.language,
        isDirty: false,
        size: response.size,
        modifiedAt: new Date(response.modifiedAt),
        createdAt: new Date(response.createdAt),
      };
      addFileToStore(file);
      return file;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to create file";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [currentProject, addFileToStore]);

  const updateFile = useCallback(async (fileId: string, content: string) => {
    if (!currentProject) throw new Error("No project loaded");
    const file = currentProject.files.find((f) => f.id === fileId);
    if (!file) throw new Error("File not found");
    try {
      await apiClient.updateFile(currentProject.id, fileId, { content });
      updateFileInStore(fileId, { content, isDirty: true });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to update file";
      setError(message);
      throw err;
    }
  }, [currentProject, updateFileInStore]);

  const deleteFile = useCallback(async (fileId: string) => {
    if (!currentProject) throw new Error("No project loaded");
    setIsLoading(true);
    setError(null);
    try {
      await apiClient.deleteFile(currentProject.id, fileId);
      deleteFileFromStore(fileId);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to delete file";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [currentProject, deleteFileFromStore]);

  const renameFile = useCallback(async (fileId: string, newName: string) => {
    if (!currentProject) throw new Error("No project loaded");
    const file = currentProject.files.find((f) => f.id === fileId);
    if (!file) throw new Error("File not found");
    try {
      const newPath = file.path.replace(file.name, newName);
      await apiClient.renameFile(currentProject.id, fileId, { name: newName, path: newPath });
      renameFileInStore(fileId, newName, newPath);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to rename file";
      setError(message);
      throw err;
    }
  }, [currentProject, renameFileInStore]);

  const duplicateFile = useCallback(async (fileId: string): Promise<ProjectFile> => {
    if (!currentProject) throw new Error("No project loaded");
    const file = currentProject.files.find((f) => f.id === fileId);
    if (!file) throw new Error("File not found");
    const newName = `${file.name}.copy`;
    return addFile(newName, file.content, file.language, file.path.replace(file.name, ""));
  }, [currentProject, addFile]);

  const importFiles = useCallback(async (files: File[]): Promise<ProjectFile[]> => {
    if (!currentProject) throw new Error("No project loaded");
    setIsLoading(true);
    setError(null);
    try {
      const imported: ProjectFile[] = [];
      for (const file of files) {
        const content = await file.text();
        const language = detectLanguage(file.name);
        const newFile = await addFile(file.name, content, language);
        imported.push(newFile);
      }
      return imported;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to import files";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [currentProject, addFile]);

  const exportFiles = useCallback(async (fileIds: string[]): Promise<Blob> => {
    if (!currentProject) throw new Error("No project loaded");
    const files = currentProject.files.filter((f) => fileIds.includes(f.id));
    const zip = await createZip(files);
    return zip;
  }, [currentProject]);

  const autoSave = useCallback(async () => {
    if (!currentProject) return;
    const dirtyFiles = currentProject.files.filter((f) => f.isDirty);
    for (const file of dirtyFiles) {
      try {
        await apiClient.updateFile(currentProject.id, file.id, { content: file.content });
        updateFileInStore(file.id, { isDirty: false });
      } catch (err) {
        console.error(`Auto-save failed for ${file.path}:`, err);
      }
    }
  }, [currentProject, updateFileInStore]);

  useEffect(() => {
    const interval = setInterval(autoSave, 30000);
    return () => clearInterval(interval);
  }, [autoSave]);

  return {
    project: currentProject,
    projects,
    isLoading,
    error,
    createProject,
    loadProject,
    saveProject,
    deleteProject,
    addFile,
    updateFile,
    deleteFile,
    renameFile,
    duplicateFile,
    importFiles,
    exportFiles,
    autoSave,
  };
}

function detectLanguage(fileName: string): traceSchema.Language {
  const ext = fileName.split(".").pop()?.toLowerCase();
  const langMap: Record<string, traceSchema.Language> = {
    py: "python",
    js: "javascript",
    ts: "typescript",
    cpp: "cpp",
    cc: "cpp",
    cxx: "cpp",
    h: "cpp",
    hpp: "cpp",
    java: "java",
    dart: "dart",
    go: "go",
    rs: "rust",
    c: "c",
    cs: "csharp",
  };
  return langMap[ext || ""] || "python";
}

async function createZip(files: ProjectFile[]): Promise<Blob> {
  const JSZip = (await import("jszip")).default;
  const zip = new JSZip();
  files.forEach((file) => {
    zip.file(file.path, file.content);
  });
  return zip.generateAsync({ type: "blob" });
}

import { useState, useCallback, useEffect } from "react";