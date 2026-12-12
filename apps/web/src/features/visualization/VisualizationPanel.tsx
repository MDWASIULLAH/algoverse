import React, { useMemo } from 'react';
import { useVisualizationStore } from './stores/visualizationStore';
import { DataStructureType, QualityLevel, ThemeMode, DataStructureState } from './types/visualization';

interface VisualizationPanelProps {
  className?: string;
  onStructureSelect?: (id: string | null) => void;
  onQualityChange?: (quality: QualityLevel) => void;
  onThemeChange?: (theme: ThemeMode) => void;
  showStructures?: boolean;
  showSettings?: boolean;
  showPerformance?: boolean;
}

const QUALITY_OPTIONS: { value: QualityLevel; label: string }[] = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
];

const THEME_OPTIONS: { value: ThemeMode; label: string }[] = [
  { value: 'dark', label: 'Dark' },
  { value: 'light', label: 'Light' },
];

const STRUCTURE_ICONS: Record<DataStructureType, string> = {
  array: '??',
  stack: '??',
  queue: '??',
  'linked-list': '??',
  tree: '??',
  graph: '??',
  'call-stack': '??',
  memory: '??',
  matrix: '??',
};

export const VisualizationPanel: React.FC<VisualizationPanelProps> = ({
  className,
  onStructureSelect,
  onQualityChange,
  onThemeChange,
  showStructures = true,
  showSettings = true,
  showPerformance = true,
}) => {
  const recognizedStructures = useVisualizationStore(s => s.recognizedStructures);
  const selectedStructureId = useVisualizationStore(s => s.selectedStructureId);
  const quality = useVisualizationStore(s => s.quality);
  const theme = useVisualizationStore(s => s.theme);
  const performanceMetrics = useVisualizationStore(s => s.performanceMetrics);
  const playbackState = useVisualizationStore(s => s.playbackState);
  const currentFrame = useVisualizationStore(s => s.currentFrame);
  const totalFrames = useVisualizationStore(s => s.totalFrames);

  const setSelectedStructure = useVisualizationStore(s => s.setSelectedStructure);
  const setQuality = useVisualizationStore(s => s.setQuality);
  const setTheme = useVisualizationStore(s => s.setTheme);

  const structuresArray = useMemo(() => Array.from(recognizedStructures.entries()), [recognizedStructures]);

  const handleStructureSelect = (id: string | null) => {
    setSelectedStructure(id);
    onStructureSelect?.(id);
  };

  const handleQualityChange = (newQuality: QualityLevel) => {
    setQuality(newQuality);
    onQualityChange?.(newQuality);
  };

  const handleThemeChange = (newTheme: ThemeMode) => {
    setTheme(newTheme);
    onThemeChange?.(newTheme);
  };

  const panelStyle: React.CSSProperties = {
    width: '280px',
    background: '#0F172A',
    border: '1px solid #1E293B',
    borderRadius: '0.5rem',
    padding: '1rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
    overflow: 'auto',
    maxHeight: '100%',
  };

  const sectionStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  };

  const labelStyle: React.CSSProperties = {
    fontSize: '0.75rem',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    color: '#64748B',
  };

  const selectStyle: React.CSSProperties = {
    padding: '0.5rem',
    border: '1px solid #334155',
    borderRadius: '0.375rem',
    background: '#0F172A',
    color: '#F8FAFC',
    fontSize: '0.875rem',
    cursor: 'pointer',
    width: '100%',
  };

  const structureItemStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.5rem',
    borderRadius: '0.375rem',
    background: '#1E293B',
    cursor: 'pointer',
    transition: 'background 0.15s ease',
    border: '1px solid transparent',
  };

  const metricStyle: React.CSSProperties = {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '0.25rem 0',
    borderBottom: '1px solid #1E293B',
    fontSize: '0.875rem',
  };

  return (
    <div className={className} style={panelStyle} role="complementary" aria-label="Visualization panel">
      {showStructures && structuresArray.length > 0 && (
        <section style={sectionStyle}>
          <label style={labelStyle}>Data Structures ({structuresArray.length})</label>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', maxHeight: '200px', overflow: 'auto' }}>
            {structuresArray.map(([id, structure]) => (
              <div
                key={id}
                style={{
                  ...structureItemStyle,
                  borderColor: selectedStructureId === id ? '#06B6D4' : 'transparent',
                  background: selectedStructureId === id ? '#0E1A2B' : '#1E293B',
                }}
                onClick={() => handleStructureSelect(selectedStructureId === id ? null : id)}
                role="button"
                tabIndex={0}
                onKeyDown={e => e.key === 'Enter' && handleStructureSelect(selectedStructureId === id ? null : id)}
                aria-pressed={selectedStructureId === id}
              >
                <span style={{ fontSize: '1.25rem' }}>{STRUCTURE_ICONS[structure.type] || '??'}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: '500', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {id}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#64748B', textTransform: 'capitalize' }}>
                    {structure.type.replace('-', ' ')}
                  </div>
                </div>
                <div style={{ fontSize: '0.75rem', color: '#94A3B8' }}>
                  {structure.highlights.length} highlights
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {showSettings && (
        <section style={sectionStyle}>
          <label style={labelStyle}>Quality</label>
          <select value={quality} onChange={e => handleQualityChange(e.target.value as QualityLevel)} style={selectStyle}>
            {QUALITY_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
          </select>

          <label style={labelStyle}>Theme</label>
          <select value={theme} onChange={e => handleThemeChange(e.target.value as ThemeMode)} style={selectStyle}>
            {THEME_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
          </select>
        </section>
      )}

      {showPerformance && (
        <section style={sectionStyle}>
          <label style={labelStyle}>Performance</label>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
            <div style={metricStyle}>
              <span>FPS</span>
              <span style={{ fontWeight: '600', color: performanceMetrics.fps >= 55 ? '#22C55E' : performanceMetrics.fps >= 30 ? '#F59E0B' : '#EF4444' }}>
                {performanceMetrics.fps}
              </span>
            </div>
            <div style={metricStyle}>
              <span>Frame Time</span>
              <span>{performanceMetrics.frameTime.toFixed(2)} ms</span>
            </div>
            <div style={metricStyle}>
              <span>Draw Calls</span>
              <span>{performanceMetrics.drawCalls}</span>
            </div>
            <div style={metricStyle}>
              <span>Triangles</span>
              <span>{performanceMetrics.triangles.toLocaleString()}</span>
            </div>
            <div style={metricStyle}>
              <span>Geometries</span>
              <span>{performanceMetrics.geometries}</span>
            </div>
            <div style={metricStyle}>
              <span>Playback</span>
              <span style={{ textTransform: 'capitalize' }}>{playbackState}</span>
            </div>
            <div style={metricStyle}>
              <span>Frame</span>
              <span>{currentFrame} / {totalFrames}</span>
            </div>
          </div>
        </section>
      )}

      {selectedStructureId && (
        <section style={sectionStyle}>
          <label style={labelStyle}>Selected Structure</label>
          <div style={{ padding: '0.5rem', background: '#1E293B', borderRadius: '0.375rem', fontSize: '0.875rem' }}>
            <div><strong>ID:</strong> {selectedStructureId}</div>
            <div><strong>Type:</strong> {recognizedStructures.get(selectedStructureId)?.type || 'unknown'}</div>
            <button
              onClick={() => handleStructureSelect(null)}
              style={{
                marginTop: '0.5rem',
                padding: '0.25rem 0.5rem',
                background: '#EF4444',
                color: '#F8FAFC',
                border: 'none',
                borderRadius: '0.25rem',
                cursor: 'pointer',
                fontSize: '0.75rem',
              }}
            >
              Deselect
            </button>
          </div>
        </section>
      )}
    </div>
  );
};

export default VisualizationPanel;

