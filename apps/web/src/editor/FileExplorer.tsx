import { useState, useCallback, useRef, useEffect } from 'react';
import { Folder, File, ChevronRight, ChevronDown, Plus, Trash2, Edit, Copy, Download, Upload, Search, MoreVertical, FolderOpen } from 'lucide-react';
import { clsx } from 'clsx';
import { useProjectStore } from '@stores/projectStore';

interface FileNode {
  id: string;
  name: string;
  path: string;
  type: 'file' | 'folder';
  children?: FileNode[];
  isExpanded?: boolean;
  language?: string;
  size?: number;
  modifiedAt?: Date;
}

interface FileExplorerProps {
  rootNodes: FileNode[];
  onFileSelect: (file: FileNode) => void;
  onFileCreate: (parentPath: string, name: string, type: 'file' | 'folder') => void;
  onFileRename: (file: FileNode, newName: string) => void;
  onFileDelete: (file: FileNode) => void;
  onFileDuplicate: (file: FileNode) => void;
  onImportFiles: (files: File[]) => void;
  onExportFiles: (files: FileNode[]) => void;
  selectedFile?: FileNode;
  showHidden?: boolean;
}

function FileTreeNode({
  node,
  depth = 0,
  selectedFile,
  onFileSelect,
  onFileCreate,
  onFileRename,
  onFileDelete,
  onFileDuplicate,
  showHidden,
}: {
  node: FileNode;
  depth?: number;
  selectedFile?: FileNode;
  onFileSelect: (file: FileNode) => void;
  onFileCreate: (parentPath: string, name: string, type: 'file' | 'folder') => void;
  onFileRename: (file: FileNode, newName: string) => void;
  onFileDelete: (file: FileNode) => void;
  onFileDuplicate: (file: FileNode) => void;
  showHidden?: boolean;
}) {
  const [isRenaming, setIsRenaming] = useState(false);
  const [newName, setNewName] = useState(node.name);
  const [showContextMenu, setShowContextMenu] = useState(false);
  const [contextMenuPosition, setContextMenuPosition] = useState({ x: 0, y: 0 });
  const inputRef = useRef<HTMLInputElement>(null);
  const isSelected = selectedFile?.id === node.id;

  useEffect(() => {
    if (isRenaming && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isRenaming]);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (node.type === 'folder') {
      // Toggle expansion handled by parent
    } else {
      onFileSelect(node);
    }
  };

  const handleDoubleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (node.type === 'folder') {
      // Toggle expansion handled by parent
    } else {
      onFileSelect(node);
    }
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setContextMenuPosition({ x: e.clientX, y: e.clientY });
    setShowContextMenu(true);
  };

  const handleRename = () => {
    if (newName.trim() && newName !== node.name) {
      onFileRename(node, newName.trim());
    }
    setIsRenaming(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleRename();
    } else if (e.key === 'Escape') {
      setNewName(node.name);
      setIsRenaming(false);
    }
  };

  const handleCreateFile = () => {
    onFileCreate(node.path, 'new-file.txt', 'file');
    setShowContextMenu(false);
  };

  const handleCreateFolder = () => {
    onFileCreate(node.path, 'new-folder', 'folder');
    setShowContextMenu(false);
  };

  const handleDuplicate = () => {
    onFileDuplicate(node);
    setShowContextMenu(false);
  };

  const handleDelete = () => {
    if (window.confirm(`Delete ${node.name}?`)) {
      onFileDelete(node);
    }
    setShowContextMenu(false);
  };

  if (!showHidden && node.name.startsWith('.')) {
    return null;
  }

  const icon = node.type === 'folder' 
    ? (node.isExpanded ? <FolderOpen className="w-4 h-4" /> : <Folder className="w-4 h-4" />)
    : <File className="w-4 h-4" />;

  return (
    <div className="file-tree-node">
      <div
        className={clsx(
          'flex items-center gap-1 px-2 py-1.5 rounded transition-colors',
          isSelected && 'bg-brand-primary-light text-brand-primary',
          !isSelected && 'hover:bg-bg-tertiary'
        )}
        style={{ paddingLeft: `${12 + depth * 16}px` }}
        onClick={handleClick}
        onDoubleClick={handleDoubleClick}
        onContextMenu={handleContextMenu}
      >
        {node.type === 'folder' && (
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); node.isExpanded = !node.isExpanded; }}
            className="p-0.5 text-text-tertiary hover:text-text-primary transition-colors"
            aria-label={node.isExpanded ? 'Collapse' : 'Expand'}
            aria-expanded={node.isExpanded}
          >
            {node.isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>
        )}

        {!node.type === 'folder' && <span className="w-5" />}

        {isRenaming ? (
          <input
            ref={inputRef}
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onBlur={handleRename}
            onKeyDown={handleKeyDown}
            className="input flex-1 text-xs py-0.5 px-1.5"
            autoFocus
          />
        ) : (
          <span className="flex-1 truncate text-sm flex items-center gap-1.5" onDoubleClick={(e) => { e.stopPropagation(); setIsRenaming(true); }}>
            {icon}
            {node.name}
            {node.type === 'file' && node.language && (
              <span className="text-xs px-1.5 py-0.5 rounded bg-bg-tertiary text-text-tertiary">{node.language}</span>
            )}
          </span>
        )}

        {isSelected && node.type === 'file' && (
          <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
            <button type="button" onClick={(e) => { e.stopPropagation(); setIsRenaming(true); }} className="p-1 rounded hover:bg-bg-secondary" aria-label="Rename"><Edit className="w-3.5 h-3.5" /></button>
            <button type="button" onClick={(e) => { e.stopPropagation(); handleDuplicate(); }} className="p-1 rounded hover:bg-bg-secondary" aria-label="Duplicate"><Copy className="w-3.5 h-3.5" /></button>
            <button type="button" onClick={(e) => { e.stopPropagation(); handleDelete(); }} className="p-1 rounded hover:bg-error-bg/10 text-error-icon" aria-label="Delete"><Trash2 className="w-3.5 h-3.5" /></button>
          </div>
        )}
      </div>

      {node.type === 'folder' && node.isExpanded && node.children && (
        <div className="file-tree-children">
          {node.children.map((child) => (
            <FileTreeNode
              key={child.id}
              node={child}
              depth={depth + 1}
              selectedFile={selectedFile}
              onFileSelect={onFileSelect}
              onFileCreate={onFileCreate}
              onFileRename={onFileRename}
              onFileDelete={onFileDelete}
              onFileDuplicate={onFileDuplicate}
              showHidden={showHidden}
            />
          ))}
        </div>
      )}

      {showContextMenu && (
        <div
          className="context-menu fixed z-tooltip bg-bg-primary border border-border-primary rounded-lg shadow-dropdown py-1 animate-fade-in"
          style={{ left: contextMenuPosition.x, top: contextMenuPosition.y }}
          role="menu"
        >
          <button type="button" role="menuitem" onClick={handleCreateFile} className="w-full px-3 py-2 text-sm text-left flex items-center gap-2 text-text-primary hover:bg-bg-tertiary"><File className="w-4 h-4" />New File</button>
          <button type="button" role="menuitem" onClick={handleCreateFolder} className="w-full px-3 py-2 text-sm text-left flex items-center gap-2 text-text-primary hover:bg-bg-tertiary"><Folder className="w-4 h-4" />New Folder</button>
          <hr className="my-1 border-border-primary" />
          <button type="button" role="menuitem" onClick={() => { setIsRenaming(true); setShowContextMenu(false); }} className="w-full px-3 py-2 text-sm text-left flex items-center gap-2 text-text-primary hover:bg-bg-tertiary"><Edit className="w-4 h-4" />Rename</button>
          <button type="button" role="menuitem" onClick={handleDuplicate} className="w-full px-3 py-2 text-sm text-left flex items-center gap-2 text-text-primary hover:bg-bg-tertiary"><Copy className="w-4 h-4" />Duplicate</button>
          <hr className="my-1 border-border-primary" />
          <button type="button" role="menuitem" onClick={handleDelete} className="w-full px-3 py-2 text-sm text-left flex items-center gap-2 text-error-icon hover:bg-error-bg/10"><Trash2 className="w-4 h-4" />Delete</button>
        </div>
      )}
    </div>
  );
}

export function FileExplorer({
  rootNodes,
  onFileSelect,
  onFileCreate,
  onFileRename,
  onFileDelete,
  onFileDuplicate,
  onImportFiles,
  onExportFiles,
  selectedFile,
  showHidden = false,
}: FileExplorerProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [showHiddenFiles, setShowHiddenFiles] = useState(showHidden);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      onImportFiles(files);
    }
    e.target.value = '';
  };

  const handleExportClick = () => {
    // Collect all files for export
    const collectFiles = (nodes: FileNode[]): FileNode[] => {
      let result: FileNode[] = [];
      nodes.forEach((node) => {
        if (node.type === 'file') result.push(node);
        if (node.children) result.push(...collectFiles(node.children));
      });
      return result;
    };
    onExportFiles(collectFiles(rootNodes));
  };

  const filteredNodes = useMemo(() => {
    if (!searchQuery) return rootNodes;

    const query = searchQuery.toLowerCase();
    const filterNodes = (nodes: FileNode[]): FileNode[] => {
      return nodes
        .filter((node) => {
          const matches = node.name.toLowerCase().includes(query);
          const hasMatchingChildren = node.children && filterNodes(node.children).length > 0;
          return matches || hasMatchingChildren;
        })
        .map((node) => ({
          ...node,
          isExpanded: node.isExpanded || node.name.toLowerCase().includes(query),
          children: node.children ? filterNodes(node.children) : undefined,
        }));
    };

    return filterNodes(rootNodes);
  }, [rootNodes, searchQuery]);

  return (
    <div className="file-explorer flex flex-col h-full bg-bg-primary">
      <div className="file-explorer-header flex items-center justify-between px-3 py-2 border-b border-editor-border">
        <h3 className="text-sm font-semibold text-text-primary">Explorer</h3>
        <div className="flex items-center gap-1">
          <button type="button" onClick={handleImportClick} className="p-1.5 rounded text-text-tertiary hover:text-text-primary hover:bg-bg-tertiary" aria-label="Import files"><Upload className="w-4 h-4" /></button>
          <button type="button" onClick={handleExportClick} className="p-1.5 rounded text-text-tertiary hover:text-text-primary hover:bg-bg-tertiary" aria-label="Export files"><Download className="w-4 h-4" /></button>
          <button type="button" onClick={() => setShowHiddenFiles(!showHiddenFiles)} className={clsx('p-1.5 rounded transition-colors', showHiddenFiles ? 'text-brand-primary' : 'text-text-tertiary hover:text-text-primary hover:bg-bg-tertiary')} aria-label={showHiddenFiles ? 'Hide hidden files' : 'Show hidden files'}><Search className="w-4 h-4" /></button>
          <input type="file" ref={fileInputRef} onChange={handleFileImport} multiple style={{ display: 'none' }} />
        </div>
      </div>

      <div className="file-explorer-search px-3 py-2 border-b border-editor-border">
        <div className="relative">
          <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-text-tertiary" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search files..."
            className="input w-full pl-8 pr-2 py-1.5 text-sm"
          />
        </div>
      </div>

      <div className="file-explorer-tree flex-1 overflow-y-auto scrollbar-thin p-2">
        {filteredNodes.length === 0 ? (
          <div className="text-center py-8 text-text-tertiary">
            <Folder className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No files in project</p>
            <p className="text-xs mt-1">Right-click to create files</p>
          </div>
        ) : (
          filteredNodes.map((node) => (
            <FileTreeNode
              key={node.id}
              node={node}
              selectedFile={selectedFile}
              onFileSelect={onFileSelect}
              onFileCreate={onFileCreate}
              onFileRename={onFileRename}
              onFileDelete={onFileDelete}
              onFileDuplicate={onFileDuplicate}
              showHidden={showHiddenFiles}
            />
          ))
        )}
      </div>
    </div>
  );
}

