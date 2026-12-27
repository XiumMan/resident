import { BookOpen, Moon, Sun } from '@phosphor-icons/react';

export function ReaderSheet({ stemSize, theme, onChangeStemSize, onChangeTheme }) {
  return (
    <div>
      <div className="section-label" style={{ marginTop: 0 }}>Stem Text Size</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ fontSize: 11.5, fontWeight: 700 }}>A</span>
        <input
          type="range"
          min={13}
          max={19}
          step={0.5}
          value={stemSize}
          onChange={(e) => onChangeStemSize(Number(e.target.value))}
          style={{ flex: 1, accentColor: 'var(--accent)' }}
          aria-label="Stem font size"
        />
        <span style={{ fontSize: 16.5, fontWeight: 700 }}>A</span>
        <span className="tabular" style={{ fontSize: 11.5, width: 38, textAlign: 'right' }}>{stemSize.toFixed(1)}px</span>
      </div>

      <div className="section-label">Reading Theme</div>
      <div className="theme-row">
        {[
          { id: 'paper', label: 'Paper', Icon: BookOpen },
          { id: 'daylight', label: 'Daylight', Icon: Sun },
          { id: 'night', label: 'Night Call', Icon: Moon },
        ].map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            className={`theme-opt ${theme === id ? 'active' : ''}`}
            onClick={() => onChangeTheme(id)}
          >
            <Icon size={17} weight={theme === id ? 'fill' : 'regular'} />
            <span>{label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
