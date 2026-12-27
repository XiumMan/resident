import { BookOpen, Moon, Sun } from '@phosphor-icons/react';

export function ReaderSheet({ stemSize, theme, onChangeStemSize, onChangeTheme }) {
  return (
    <div>
      <div className="section-label" style={{ marginTop: 0 }}>Stem Text Size</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <span style={{ fontSize: 12.5, fontWeight: 700 }}>A</span>
        <input
          type="range"
          min={14}
          max={21}
          step={1}
          value={stemSize}
          onChange={(e) => onChangeStemSize(Number(e.target.value))}
          style={{ flex: 1, accentColor: 'var(--accent)' }}
          aria-label="Stem font size"
        />
        <span style={{ fontSize: 18, fontWeight: 700 }}>A</span>
        <span className="mono" style={{ fontSize: 12, width: 34, textAlign: 'right' }}>{stemSize}px</span>
      </div>

      <div className="section-label">Reading Theme</div>
      <div className="theme-row">
        {[
          { id: 'daylight', label: 'Daylight', Icon: Sun },
          { id: 'paper', label: 'Paper', Icon: BookOpen },
          { id: 'night', label: 'Night Call', Icon: Moon },
        ].map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            className={`theme-opt ${theme === id ? 'active' : ''}`}
            onClick={() => onChangeTheme(id)}
          >
            <Icon size={18} weight={theme === id ? 'fill' : 'regular'} />
            <span>{label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
