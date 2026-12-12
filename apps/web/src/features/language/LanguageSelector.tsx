import React, { useState, useRef, useEffect } from 'react';
import {
  LanguageMetadata,
  LanguageCapabilityFlag,
  getAllLanguages,
} from '@algoverse/simulation-engine';
import {
  LanguageSelectorProps,
  CapabilityBadgeProps,
  CAPABILITY_LABELS,
  CAPABILITY_DESCRIPTIONS,
  CAPABILITY_ICONS,
  getEnabledCapabilities,
  getDisabledCapabilities,
  isCapabilityEnabled,
} from './LanguageUtils';
import './LanguageSelector.css';

const ALL_CAPABILITIES: LanguageCapabilityFlag[] = [
  'canEdit',
  'canHighlight',
  'canParse',
  'canStaticAnalysis',
  'canCompile',
  'canExecute',
  'canTrace',
  'canInspectVariables',
  'canInspectObjects',
  'canVisualizeStructures',
  'canAIExplain',
];

export const CapabilityBadge: React.FC<CapabilityBadgeProps> = ({
  capability,
  enabled,
  compact = false,
  tooltip = true,
}) => {
  const label = CAPABILITY_LABELS[capability];
  const description = CAPABILITY_DESCRIPTIONS[capability];
  const icon = CAPABILITY_ICONS[capability];

  if (compact) {
    return (
      <span
        className={`capability-badge compact ${enabled ? 'enabled' : 'disabled'}`}
        title={tooltip ? description : undefined}
      >
        {icon}
      </span>
    );
  }

  return (
    <span
      className={`capability-badge ${enabled ? 'enabled' : 'disabled'}`}
      title={tooltip ? description : undefined}
    >
      <span className="capability-icon">{icon}</span>
      <span className="capability-label">{label}</span>
    </span>
  );
};

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  selectedLanguage,
  onLanguageChange,
  showCapabilities = true,
  filterCapabilities,
  disabledLanguages = [],
  className = '',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const languages = getAllLanguages().filter(
    (lang) => !disabledLanguages.includes(lang.id)
  );

  const filteredLanguages = languages.filter((lang) => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      lang.displayName.toLowerCase().includes(query) ||
      lang.id.toLowerCase().includes(query) ||
      lang.extensions.some((ext) => ext.includes(query)) ||
      lang.aliases.some((alias) => alias.toLowerCase().includes(query))
    );
  });

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selectedLang = languages.find((l) => l.id === selectedLanguage) || languages[0];

  const handleSelect = (languageId: string) => {
    onLanguageChange(languageId);
    setIsOpen(false);
    setSearchQuery('');
  };

  const capabilityBadges = showCapabilities
    ? ALL_CAPABILITIES.map((cap) => (
        <CapabilityBadge
          key={cap}
          capability={cap}
          enabled={isCapabilityEnabled(selectedLang, cap)}
          compact={true}
        />
      ))
    : null;

  const filteredCaps = filterCapabilities
    ? filterCapabilities
    : getEnabledCapabilities(selectedLang);

  return (
    <div className={`language-selector ${className}`}>
      <button
        ref={buttonRef}
        className="language-selector-button"
        onClick={() => setIsOpen(!isOpen)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <span className="language-icon">{getLanguageIcon(selectedLang.id)}</span>
        <span className="language-name">{selectedLang.displayName}</span>
        <span className="language-dropdown-arrow">{isOpen ? '▲' : '▼'}</span>
        {showCapabilities && (
          <span className="capability-badges-inline">
            {capabilityBadges}
          </span>
        )}
      </button>

      {isOpen && (
        <div
          ref={dropdownRef}
          className="language-selector-dropdown"
          role="listbox"
        >
          <div className="language-selector-search">
            <input
              type="text"
              placeholder="Search languages..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              autoFocus
            />
          </div>

          <div className="language-selector-capabilities-summary">
            <span className="capabilities-label">Capabilities:</span>
            {filteredCaps.map((cap) => (
              <CapabilityBadge
                key={cap}
                capability={cap}
                enabled={true}
                compact={true}
              />
            ))}
            {getDisabledCapabilities(selectedLang, ALL_CAPABILITIES).map((cap) => (
              <CapabilityBadge
                key={cap}
                capability={cap}
                enabled={false}
                compact={true}
              />
            ))}
          </div>

          <ul className="language-selector-list" role="listbox">
            {filteredLanguages.map((lang) => (
              <li
                key={lang.id}
                className={`language-option ${lang.id === selectedLanguage ? 'selected' : ''}`}
                role="option"
                aria-selected={lang.id === selectedLanguage}
                onClick={() => handleSelect(lang.id)}
              >
                <span className="language-option-icon">{getLanguageIcon(lang.id)}</span>
                <div className="language-option-info">
                  <span className="language-option-name">{lang.displayName}</span>
                  <span className="language-option-extensions">{lang.extensions.join(', ')}</span>
                </div>
                <div className="language-option-capabilities">
                  {ALL_CAPABILITIES.map((cap) => (
                    <CapabilityBadge
                      key={cap}
                      capability={cap}
                      enabled={isCapabilityEnabled(lang, cap)}
                      compact={true}
                    />
                  ))}
                </div>
              </li>
            ))}
          </ul>

          {filteredLanguages.length === 0 && (
            <div className="language-selector-empty">
              No languages match your search
            </div>
          )}
        </div>
      )}
    </div>
  );
};

function getLanguageIcon(languageId: string): string {
  const icons: Record<string, string> = {
    python: '🐍',
    javascript: '📜',
    typescript: '📘',
    cpp: '⚙️',
    c: '⚙️',
    java: '☕',
    dart: '🎯',
    csharp: '🔷',
    go: '🐹',
    rust: '🦀',
    kotlin: '🟣',
    swift: '🐦',
    ruby: '💎',
    php: '🐘',
    r: '📊',
    lua: '🌙',
    perl: '🐪',
    scala: '🔴',
    haskell: 'λ',
    julia: '🔬',
    elixir: '💧',
    bash: '🖥️',
  };
  return icons[languageId] || '📄';
}

export default LanguageSelector;

