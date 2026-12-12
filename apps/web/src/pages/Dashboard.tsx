import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Plus, Folder, FileCode, Clock, Trash2, Edit, ExternalLink, Search, Filter, ChevronDown } from "lucide-react";
import { clsx } from "clsx";
import { useProjectStore } from "@stores/projectStore";
import { useAuthStore } from "@stores/authStore";
import { Button } from "@components/ui/Button";
import { Card } from "@components/ui/Card";
import { Input } from "@components/ui/Input";
import * as traceSchema from "@algoverse/trace-schema";

interface ProjectCardProps {
  project: any;
  onEdit: (project: any) => void;
  onDelete: (projectId: string) => void;
  onOpen: (projectId: string) => void;
}

function ProjectCard({ project, onEdit, onDelete, onOpen }: ProjectCardProps) {
  const [showMenu, setShowMenu] = useState(false);

  return (
    <Card className="relative group hover:shadow-card-hover transition-shadow">
      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <div className="relative">
          <button onClick={() => setShowMenu(!showMenu)} className="p-1.5 rounded text-text-tertiary hover:text-text-primary hover:bg-bg-tertiary"><ChevronDown className="w-4 h-4" /></button>
          {showMenu && (
            <div className="absolute right-0 top-full mt-1 w-40 bg-bg-primary border border-border-primary rounded-lg shadow-dropdown z-popover py-1 animate-fade-in">
              <button onClick={() => { onEdit(project); setShowMenu(false); }} className="w-full px-3 py-2 text-sm text-left flex items-center gap-2 text-text-primary hover:bg-bg-tertiary"><Edit className="w-4 h-4" />Edit</button>
              <button onClick={() => { onOpen(project.id); setShowMenu(false); }} className="w-full px-3 py-2 text-sm text-left flex items-center gap-2 text-text-primary hover:bg-bg-tertiary"><ExternalLink className="w-4 h-4" />Open in Editor</button>
              <hr className="my-1 border-border-primary" />
              <button onClick={() => { onDelete(project.id); setShowMenu(false); }} className="w-full px-3 py-2 text-sm text-left flex items-center gap-2 text-error-icon hover:bg-error-bg/10"><Trash2 className="w-4 h-4" />Delete</button>
            </div>
          )}
        </div>
      </div>

      <div className="p-4 space-y-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-brand-primary-light flex items-center justify-center"><FileCode className="w-5 h-5 text-brand-primary" /></div>
            <div>
              <h3 className="font-semibold text-text-primary truncate max-w-[200px]">{project.name}</h3>
              <p className="text-sm text-text-tertiary truncate max-w-[200px]">{project.description || "No description"}</p>
            </div>
          </div>
          <span className={clsx("badge px-2 py-1 text-xs", project.language === "python" ? "badge-primary" : "badge-neutral")}>{project.language}</span>
        </div>

        <div className="flex items-center gap-4 text-xs text-text-tertiary">
          <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />Updated {new Date(project.updatedAt).toLocaleDateString()}</span>
          <span className="flex items-center gap-1"><Folder className="w-3.5 h-3.5" />{project.files?.length || 0} files</span>
        </div>

        <div className="flex items-center gap-2 pt-2 border-t border-border-primary">
          <Button variant="primary" size="sm" className="flex-1" onClick={() => onOpen(project.id)}><FileCode className="w-3.5 h-3.5 mr-1.5" />Open Editor</Button>
          <Button variant="outline" size="sm" onClick={() => onEdit(project)}><Edit className="w-3.5 h-3.5" /></Button>
        </div>
      </div>
    </Card>
  );
}

import { useState } from "react";

export function Dashboard() {
  const navigate = useNavigate();
  const { projects, currentProject, loadProject, deleteProject: deleteProjectStore, isLoading, error } = useProjectStore();
  const { user } = useAuthStore();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newProject, setNewProject] = useState({ name: "", description: "", language: "python" as traceSchema.Language });
  const [searchQuery, setSearchQuery] = useState("");
  const [filterLanguage, setFilterLanguage] = useState<string>("all");

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const project = await apiClient.createProject(newProject);
      setShowCreateModal(false);
      setNewProject({ name: "", description: "", language: "python" });
      navigate(`/studio/${project.id}`);
    } catch (err) {
      console.error("Failed to create project:", err);
    }
  };

  const handleDeleteProject = async (projectId: string) => {
    if (window.confirm("Are you sure you want to delete this project?")) {
      try {
        await apiClient.deleteProject(projectId);
        deleteProjectStore(projectId);
      } catch (err) {
        console.error("Failed to delete project:", err);
      }
    }
  };

  const filteredProjects = projects.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesLanguage = filterLanguage === "all" || p.language === filterLanguage;
    return matchesSearch && matchesLanguage;
  });

  const languages = [...new Set(projects.map((p) => p.language))];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Dashboard</h1>
          <p className="text-text-secondary mt-1">Welcome back, {user?.username || "User"}! Manage your algorithm projects.</p>
        </div>
        <Button onClick={() => setShowCreateModal(true)}><Plus className="w-4 h-4 mr-2" />New Project</Button>
      </div>

      <div className="card card-padded">
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-tertiary" />
            <Input placeholder="Search projects..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10" />
          </div>
          <div className="relative">
            <select value={filterLanguage} onChange={(e) => setFilterLanguage(e.target.value)} className="input pr-8 appearance-none">
              <option value="all">All Languages</option>
              {languages.map((lang) => <option key={lang} value={lang}>{lang}</option>)}
            </select>
            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-text-tertiary pointer-events-none" />
          </div>
        </div>

        {filteredProjects.length === 0 ? (
          <div className="text-center py-12">
            <Folder className="w-16 h-16 text-text-tertiary mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-semibold text-text-primary mb-2">No projects found</h3>
            <p className="text-text-secondary mb-4">{projects.length === 0 ? "Get started by creating your first algorithm project" : "Try adjusting your search or filter"}</p>
            {projects.length === 0 && <Button onClick={() => setShowCreateModal(true)}><Plus className="w-4 h-4 mr-2" />Create Project</Button>}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredProjects.map((project) => (
              <ProjectCard key={project.id} project={project} onEdit={() => {}} onDelete={handleDeleteProject} onOpen={(id) => navigate(`/studio/${id}`)} />
            ))}
          </div>
        )}
      </div>

      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-bg-modal">
          <div className="bg-bg-primary border border-border-primary rounded-xl shadow-modal w-full max-w-md p-6 animate-fade-in">
            <h2 className="text-lg font-semibold text-text-primary mb-4">Create New Project</h2>
            <form onSubmit={handleCreateProject} className="space-y-4">
              <div>
                <label className="label">Project Name</label>
                <Input value={newProject.name} onChange={(e) => setNewProject({ ...newProject, name: e.target.value })} placeholder="My Algorithm Project" required />
              </div>
              <div>
                <label className="label">Description (optional)</label>
                <textarea value={newProject.description} onChange={(e) => setNewProject({ ...newProject, description: e.target.value })} placeholder="Describe your project" className="input min-h-[80px] resize-y" />
              </div>
              <div>
                <label className="label">Language</label>
                <select value={newProject.language} onChange={(e) => setNewProject({ ...newProject, language: e.target.value as traceSchema.Language })} className="input">
                  {["python", "javascript", "typescript", "cpp", "java", "dart", "go", "rust", "c", "csharp"].map((lang) => <option key={lang} value={lang}>{lang}</option>)}
                </select>
              </div>
              <div className="flex gap-2 pt-2">
                <Button type="button" variant="outline" className="flex-1" onClick={() => setShowCreateModal(false)}>Cancel</Button>
                <Button type="submit" className="flex-1">Create Project</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

import { apiClient } from "@services/api";