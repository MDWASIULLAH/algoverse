import { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import { X, FileCode, Plus, MoreVertical, Search } from 'lucide-react';
import { useEditorStore } from '@stores/editorStore';
import { clsx } from 'clsx';

interface EditorTab {
  id: string;
  filePath: string;
  fileName: string;
  language: string;
  isDirty: boolean;
  isActive: boolean;
  content?: string;
}

interface EditorTabsProps {
  tabs: EditorTab[];
  activeTabId: string | null;
  onTabClick: (tabId: string) => void;
  onTabClose: (tabId: string) => void;
  onNewFile: () => void;
  onTabReorder?: (fromIndex: number, toIndex: number) => void;
  maxTabs?: number;
  showSearch?: boolean;
}

export function EditorTabs({
  tabs,
  activeTabId,
  onTabClick,
  onTabClose,
  onNewFile,
  onTabReorder,
  maxTabs = 50,
  showSearch = false,
}: EditorTabsProps) {
  const [showDropdown, setShowDropdown] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  const visibleTabs = useMemo(() => {
    let filtered = tabs;
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = tabs.filter(
        (tab) =>
          tab.fileName.toLowerCase().includes(query) ||
          tab.filePath.toLowerCase().includes(query)
      );
    }
    return filtered;
  }, [tabs, searchQuery]);

  const handleTabClick = useCallback(
    (tabId: string, e: React.MouseEvent) => {
      e.stopPropagation();
      onTabClick(tabId);
    },
    [onTabClick]
  );

  const handleTabClose = useCallback(
    (tabId: string, e: React.MouseEvent) => {
      e.stopPropagation();
      onTabClose(tabId);
    },
    [onTabClose]
  );

  const handleNewFile = useCallback(() => {
    onNewFile();
    setShowDropdown(false);
  }, [onNewFile]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent, tabId: string) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onTabClick(tabId);
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        onTabClose(tabId);
      }
    },
    [onTabClick, onTabClose]
  );

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="editor-tabs-container flex flex-1 min-w-0">
      <div className="editor-tabs flex items-center gap-1 overflow-x-auto scrollbar-thin pb-1">
        {visibleTabs.map((tab, index) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={tab.isActive}
            aria-label={`${tab.fileName}${tab.isDirty ? ' (modified)' : ''}`}
            onClick={(e) => handleTabClick(tab.id, e)}
            onKeyDown={(e) => handleKeyDown(e, tab.id)}
            className={clsx(
              'editor-tab flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-t-md transition-all duration-150 min-w-0 max-w-[200px]',
              tab.isActive
                ? 'text-brand-primary border-b-2 border-brand-primary bg-editor-bg'
                : 'text-text-tertiary hover:text-text-primary hover:bg-bg-tertiary border-b-2 border-transparent'
            )}
            style={{ animationDelay: `${index * 20}ms` }}
          >
            <FileCode className={clsx('w-3.5 h-3.5 flex-shrink-0', tab.isDirty && 'text-warning-icon')} />
            <span className={clsx('truncate', tab.isDirty && 'font-medium')}>{tab.fileName}</span>
            {tab.isDirty && <span className="w-1.5 h-1.5 rounded-full bg-warning-icon" />}
            {!tab.isActive && (
              <button
                type="button"
                onClick={(e) => handleTabClose(tab.id, e)}
                className="ml-1 p-0.5 rounded text-text-tertiary hover:text-error-icon hover:bg-error-bg/10 transition-colors"
                aria-label={`Close ${tab.fileName}`}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </button>
        ))}

        {tabs.length >= maxTabs && (
          <span className="px-2 text-xs text-text-tertiary">Max tabs reached</span>
        )}

        <button
          type="button"
          onClick={handleNewFile}
          className="editor-tab flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-text-tertiary hover:text-text-primary hover:bg-bg-tertiary rounded-t-md transition-colors"
          aria-label="New file"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      </div>

      {showSearch && (
        <div className="editor-tabs-search px-2 py-1 border-t border-editor-border">
          <div className="relative">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-text-tertiary" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tabs..."
              className="input w-full pl-8 pr-2 py-1 text-xs"
            />
          </div>
        </div>
      )}

      <div className="relative">
        <button
          type="button"
          onClick={() => setShowDropdown(!showDropdown)}
          className="p-1.5 rounded text-text-tertiary hover:text-text-primary hover:bg-bg-tertiary transition-colors"
          aria-label="More tabs"
          aria-expanded={showDropdown}
          aria-haspopup="true"
        >
          <MoreVertical className="w-4 h-4" />
        </button>

        {showDropdown && (
          <div
            ref={dropdownRef}
            className="absolute right-0 top-full mt-1 w-56 bg-bg-primary border border-border-primary rounded-lg shadow-dropdown z-popover py-1 animate-fade-in"
            role="menu"
          >
            <div className="px-3 py-2 text-xs font-medium text-text-tertiary border-b border-border-primary">
              Open Tabs ({tabs.length})
            </div>
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="menuitem"
                onClick={() => {
                  onTabClick(tab.id);
                  setShowDropdown(false);
                }}
                className={clsx(
                  'w-full px-3 py-2 text-sm text-left flex items-center gap-2 transition-colors',
                  tab.isActive
                    ? 'bg-brand-primary-light text-brand-primary'
                    : 'text-text-primary hover:bg-bg-tertiary'
                )}
              >
                <FileCode className="w-4 h-4 flex-shrink-0" />
                <span className="truncate">{tab.fileName}</span>
                {tab.isDirty && <span className="w-1.5 h-1.5 rounded-full bg-warning-icon ml-auto" />}
              </button>
            ))}
            <hr className="my-1 border-border-primary" />
            <button
              type="button"
              role="menuitem"
              onClick={handleNewFile}
              className="w-full px-3 py-2 text-sm text-left flex items-center gap-2 text-text-primary hover:bg-bg-tertiary transition-colors"
            >
              <Plus className="w-4 h-4" />
              New File
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                tabs.forEach((tab) => onTabClose(tab.id));
                setShowDropdown(false);
              }}
              className="w-full px-3 py-2 text-sm text-left flex items-center gap-2 text-error-icon hover:bg-error-bg/10 transition-colors"
            >
              <X className="w-4 h-4" />
              Close All
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

