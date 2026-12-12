import { IDELayout } from "@components/layout/IDELayout";
import { useEditorStore } from "@stores/editorStore";
import { useProjectStore } from "@stores/projectStore";
import { useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { apiClient } from "@services/api";

export function CodeStudio() {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const { currentProject, loadProject, setCurrentProject } = useProjectStore();
  const { openFiles, addFile, setActiveFile } = useEditorStore();

  useEffect(() => {
    if (projectId) {
      loadProject(projectId).catch(() => navigate("/dashboard"));
    } else if (!currentProject) {
      navigate("/dashboard");
    }
  }, [projectId, loadProject, currentProject, navigate]);

  useEffect(() => {
    if (currentProject && openFiles.length === 0 && currentProject.files.length > 0) {
      const firstFile = currentProject.files[0];
      const fileId = addFile({
        path: firstFile.path,
        name: firstFile.name,
        language: firstFile.language,
        content: firstFile.content,
        isDirty: false,
      });
      setActiveFile(fileId);
    }
  }, [currentProject, openFiles.length, addFile, setActiveFile]);

  if (!currentProject) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-bg-primary">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-brand-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-text-secondary">Loading project...</p>
        </div>
      </div>
    );
  }

  return <IDELayout />;
}