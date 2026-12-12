import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";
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

interface ProjectState {
  currentProject: Project | null;
  projects: Project[];
  recentProjects: string[];
}

interface ProjectActions {
  setCurrentProject: (project: Project | null) => void;
  setProjects: (projects: Project[]) => void;
  addProject: (project: Project) => void;
  updateProject: (projectId: string, updates: Partial<Project>) => void;
  removeProject: (projectId: string) => void;
  addFile: (file: ProjectFile) => void;
  updateFile: (fileId: string, updates: Partial<ProjectFile>) => void;
  deleteFile: (fileId: string) => void;
  renameFile: (fileId: string, newName: string, newPath: string) => void;
  addToRecent: (projectId: string) => void;
  clearRecent: () => void;
}

export const useProjectStore = create<ProjectState & ProjectActions>()(
  persist(
    immer((set) => ({
      currentProject: null,
      projects: [],
      recentProjects: [],

      setCurrentProject: (project) => {
        set((state) => {
          state.currentProject = project;
          if (project) {
            state.addToRecent(project.id);
          }
        });
      },

      setProjects: (projects) => {
        set((state) => {
          state.projects = projects;
        });
      },

      addProject: (project) => {
        set((state) => {
          state.projects.push(project);
          state.addToRecent(project.id);
        });
      },

      updateProject: (projectId, updates) => {
        set((state) => {
          const project = state.projects.find((p) => p.id === projectId);
          if (project) {
            Object.assign(project, updates);
          }
          if (state.currentProject?.id === projectId) {
            Object.assign(state.currentProject, updates);
          }
        });
      },

      removeProject: (projectId) => {
        set((state) => {
          state.projects = state.projects.filter((p) => p.id !== projectId);
          state.recentProjects = state.recentProjects.filter((id) => id !== projectId);
          if (state.currentProject?.id === projectId) {
            state.currentProject = null;
          }
        });
      },

      addFile: (file) => {
        set((state) => {
          if (state.currentProject) {
            state.currentProject.files.push(file);
            state.currentProject.updatedAt = new Date();
          }
        });
      },

      updateFile: (fileId, updates) => {
        set((state) => {
          if (state.currentProject) {
            const file = state.currentProject.files.find((f) => f.id === fileId);
            if (file) {
              Object.assign(file, updates);
              state.currentProject.updatedAt = new Date();
            }
          }
        });
      },

      deleteFile: (fileId) => {
        set((state) => {
          if (state.currentProject) {
            state.currentProject.files = state.currentProject.files.filter((f) => f.id !== fileId);
            state.currentProject.updatedAt = new Date();
          }
        });
      },

      renameFile: (fileId, newName, newPath) => {
        set((state) => {
          if (state.currentProject) {
            const file = state.currentProject.files.find((f) => f.id === fileId);
            if (file) {
              file.name = newName;
              file.path = newPath;
              state.currentProject.updatedAt = new Date();
            }
          }
        });
      },

      addToRecent: (projectId) => {
        set((state) => {
          state.recentProjects = [projectId, ...state.recentProjects.filter((id) => id !== projectId)].slice(0, 10);
        });
      },

      clearRecent: () => {
        set((state) => {
          state.recentProjects = [];
        });
      },
    })),
    {
      name: "project-storage",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        projects: state.projects,
        recentProjects: state.recentProjects,
      }),
    }
  )
);