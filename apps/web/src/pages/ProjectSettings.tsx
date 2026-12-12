import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Save, ArrowLeft, Trash2, UserPlus, UserMinus, Key, Eye, EyeOff } from "lucide-react";
import { clsx } from "clsx";
import { useProjectStore } from "@stores/projectStore";
import { Button } from "@components/ui/Button";
import { Card } from "@components/ui/Card";
import { Input } from "@components/ui/Input";
import * as traceSchema from "@algoverse/trace-schema";
import { apiClient } from "@services/api";

interface ProjectMember {
  id: string;
  username: string;
  email: string;
  role: "owner" | "editor" | "viewer";
  avatar?: string;
}

export function ProjectSettings() {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const { currentProject, updateProject: updateProjectStore } = useProjectStore();
  const [activeTab, setActiveTab] = useState<"general" | "members" | "danger">("general");
  const [isSaving, setIsSaving] = useState(false);
  const [project, setProject] = useState<any>(null);
  const [members, setMembers] = useState<ProjectMember[]>([]);
  const [newMemberEmail, setNewMemberEmail] = useState("");

  useEffect(() => {
    if (projectId) {
      loadProject();
    }
  }, [projectId]);

  const loadProject = async () => {
    try {
      const response = await apiClient.getProject(projectId!);
      setProject(response);
    } catch (err) {
      console.error("Failed to load project:", err);
      navigate("/dashboard");
    }
  };

  const handleSave = async () => {
    if (!project) return;
    setIsSaving(true);
    try {
      await apiClient.updateProject(project.id, {
        name: project.name,
        description: project.description,
        isPublic: project.isPublic,
        tags: project.tags,
      });
      updateProjectStore(project.id, project);
    } catch (err) {
      console.error("Failed to save project:", err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm("Are you sure you want to delete this project? This action cannot be undone.")) {
      try {
        await apiClient.deleteProject(projectId!);
        navigate("/dashboard");
      } catch (err) {
        console.error("Failed to delete project:", err);
      }
    }
  };

  const handleAddMember = async () => {
    if (!newMemberEmail.trim()) return;
    try {
      await apiClient.addProjectMember(projectId!, { email: newMemberEmail, role: "viewer" });
      loadProject();
      setNewMemberEmail("");
    } catch (err) {
      console.error("Failed to add member:", err);
    }
  };

  const handleRemoveMember = async (memberId: string) => {
    try {
      await apiClient.removeProjectMember(projectId!, memberId);
      loadProject();
    } catch (err) {
      console.error("Failed to remove member:", err);
    }
  };

  const handleUpdateRole = async (memberId: string, role: ProjectMember["role"]) => {
    try {
      await apiClient.updateProjectMemberRole(projectId!, memberId, { role });
      loadProject();
    } catch (err) {
      console.error("Failed to update role:", err);
    }
  };

  if (!project) {
    return (
      <div className="flex h-screen items-center justify-center bg-bg-primary">
        <div className="w-8 h-8 border-4 border-brand-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(`/studio/${projectId}`)}><ArrowLeft className="w-4 h-4" /></Button>
          <div>
            <h1 className="text-2xl font-bold text-text-primary">Settings</h1>
            <p className="text-text-secondary">Manage project settings for {project.name}</p>
          </div>
        </div>
        <Button onClick={handleSave} disabled={isSaving}><Save className="w-4 h-4 mr-2" />{isSaving ? "Saving..." : "Save Changes"}</Button>
      </div>

      <div className="flex border-b border-border-primary" role="tablist">
        {["general", "members", "danger"].map((tab) => (
          <button key={tab} type="button" role="tab" aria-selected={activeTab === tab} onClick={() => setActiveTab(tab as typeof activeTab)} className={clsx("px-4 py-3 text-sm font-medium border-b-2 transition-colors", activeTab === tab ? "text-brand-primary border-brand-primary" : "text-text-tertiary hover:text-text-primary border-transparent")}>{tab.charAt(0).toUpperCase() + tab.slice(1)}</button>
        ))}
      </div>

      <div className="card card-padded">
        {activeTab === "general" && (
          <div className="space-y-6 max-w-2xl">
            <div>
              <h3 className="text-lg font-semibold text-text-primary mb-4">Basic Information</h3>
              <div className="space-y-4">
                <div>
                  <label className="label">Project Name</label>
                  <Input value={project.name} onChange={(e) => setProject({ ...project, name: e.target.value })} placeholder="Project name" />
                </div>
                <div>
                  <label className="label">Description</label>
                  <textarea value={project.description} onChange={(e) => setProject({ ...project, description: e.target.value })} placeholder="Describe your project" className="input min-h-[100px] resize-y" />
                </div>
                <div>
                  <label className="label">Language</label>
                  <select value={project.language} onChange={(e) => setProject({ ...project, language: e.target.value as traceSchema.Language })} className="input" disabled>
                    {["python", "javascript", "typescript", "cpp", "java", "dart", "go", "rust", "c", "csharp"].map((lang) => <option key={lang} value={lang}>{lang}</option>)}
                  </select>
                  <p className="form-hint">Language cannot be changed after project creation</p>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-text-primary mb-4">Visibility</h3>
              <div className="space-y-3">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" checked={project.isPublic} onChange={(e) => setProject({ ...project, isPublic: e.target.checked })} className="w-4 h-4 accent-brand-primary rounded border-border-primary" />
                  <div>
                    <p className="font-medium text-text-primary">Public Project</p>
                    <p className="text-sm text-text-tertiary">Anyone can view this project</p>
                  </div>
                </label>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-text-primary mb-4">Tags</h3>
              <div className="flex flex-wrap gap-2">
                {project.tags?.map((tag: string) => (
                  <span key={tag} className="badge badge-neutral flex items-center gap-1">{tag}<button type="button" onClick={() => setProject({ ...project, tags: project.tags.filter((t: string) => t !== tag) })} className="ml-1 p-0.5"><X className="w-3 h-3" /></button></span>
                ))}
                <input type="text" placeholder="Add tag..." onKeyDown={(e) => { if (e.key === "Enter" && e.currentTarget.value.trim()) { setProject({ ...project, tags: [...(project.tags || []), e.currentTarget.value.trim()] }); e.currentTarget.value = ""; } }} className="input w-auto px-3 py-1.5 text-sm" />
              </div>
            </div>

            <div className="pt-4 border-t border-border-primary">
              <h3 className="text-lg font-semibold text-text-primary mb-4">Project Info</h3>
              <dl className="grid grid-cols-2 gap-4 text-sm">
                <dt className="text-text-tertiary">Created</dt>
                <dd className="text-text-primary font-mono">{new Date(project.createdAt).toLocaleString()}</dd>
                <dt className="text-text-tertiary">Last Updated</dt>
                <dd className="text-text-primary font-mono">{new Date(project.updatedAt).toLocaleString()}</dd>
                <dt className="text-text-tertiary">Files</dt>
                <dd className="text-text-primary font-mono">{project.files?.length || 0}</dd>
                <dt className="text-text-tertiary">Owner</dt>
                <dd className="text-text-primary font-mono">{project.ownerId}</dd>
              </dl>
            </div>
          </div>
        )}

        {activeTab === "members" && (
          <div className="space-y-6 max-w-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-text-primary">Collaborators</h3>
              <div className="flex gap-2">
                <Input value={newMemberEmail} onChange={(e) => setNewMemberEmail(e.target.value)} placeholder="Email address" type="email" className="w-64" />
                <Button onClick={handleAddMember}><UserPlus className="w-4 h-4 mr-1.5" />Add</Button>
              </div>
            </div>

            <div className="space-y-3">
              {members.map((member) => (
                <div key={member.id} className="flex items-center justify-between p-3 bg-bg-secondary rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="avatar avatar-md bg-brand-primary-light text-brand-primary-dark">{member.username.charAt(0).toUpperCase()}</div>
                    <div>
                      <p className="font-medium text-text-primary">{member.username}</p>
                      <p className="text-sm text-text-tertiary">{member.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <select value={member.role} onChange={(e) => handleUpdateRole(member.id, e.target.value as ProjectMember["role"])} className="input text-sm py-1.5 w-auto">
                      <option value="owner">Owner</option>
                      <option value="editor">Editor</option>
                      <option value="viewer">Viewer</option>
                    </select>
                    {member.role !== "owner" && <Button variant="ghost" size="icon" onClick={() => handleRemoveMember(member.id)} className="text-error-icon hover:text-error"><UserMinus className="w-4 h-4" /></Button>}
                  </div>
                </div>
              ))}
              {members.length === 0 && <p className="text-center text-text-tertiary py-8">No collaborators yet. Add members by email above.</p>}
            </div>
          </div>
        )}

        {activeTab === "danger" && (
          <div className="max-w-md">
            <div className="p-4 bg-error-bg border border-error-bg/50 rounded-lg">
              <h3 className="text-lg font-semibold text-error mb-2 flex items-center gap-2"><Trash2 className="w-5 h-5" />Danger Zone</h3>
              <p className="text-sm text-error-text">Once you delete this project, there is no going back. All files, execution history, and settings will be permanently deleted.</p>
            </div>
            <div className="mt-6 pt-6 border-t border-border-primary">
              <Button variant="danger" onClick={handleDelete} className="w-full"><Trash2 className="w-4 h-4 mr-2" />Delete Project Permanently</Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}