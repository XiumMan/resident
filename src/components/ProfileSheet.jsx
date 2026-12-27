import { useState } from 'react';
import { BookOpen, Moon, Stack, Sun, WifiSlash } from '@phosphor-icons/react';

export function ProfileSheet({
  doctorName,
  theme,
  offlineMode,
  onSaveName,
  onChangeTheme,
  onToggleOffline,
  onOpenExamSwitcher,
}) {
  const [nameInput, setNameInput] = useState(doctorName);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = nameInput.trim();
    if (!trimmed) return;
    onSaveName(trimmed);
  };

  return (
    <div>
      <div className="section-label" style={{ marginTop: 0 }}>Doctor Name</div>
      <form className="field-row" onSubmit={handleSubmit}>
        <input
          id="doctor-name-input"
          type="text"
          className="field-input"
          value={nameInput}
          onChange={(e) => setNameInput(e.target.value)}
          placeholder="e.g. Dr. Ahmed"
          aria-label="Doctor name"
        />
        <button type="submit" className="btn-primary btn-sm" id="btn-save-doctor-name">
          Save
        </button>
      </form>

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
            id={`btn-theme-${id}`}
            className={`theme-opt ${theme === id ? 'active' : ''}`}
            onClick={() => onChangeTheme(id)}
          >
            <Icon size={18} weight={theme === id ? 'fill' : 'regular'} />
            <span>{label}</span>
          </button>
        ))}
      </div>

      <div className="section-label">Hospital Connectivity</div>
      <div className="toggle-row">
        <div>
          <div className="toggle-title">
            <WifiSlash size={15} weight="bold" />
            <span>Dead-Zone Offline Mode</span>
          </div>
          <div className="toggle-sub">Use cached cases &amp; labs in basement wards</div>
        </div>
        <button
          type="button"
          id="btn-offline-toggle"
          role="switch"
          aria-checked={offlineMode}
          aria-label="Toggle offline mode"
          className={`switch ${offlineMode ? 'on' : ''}`}
          onClick={onToggleOffline}
        />
      </div>

      <div className="section-label">Exam Packs</div>
      <button
        type="button"
        className="btn-secondary"
        style={{ width: '100%' }}
        onClick={onOpenExamSwitcher}
      >
        <Stack size={15} weight="bold" />
        <span>Manage &amp; Unlock Exam Packs</span>
      </button>
    </div>
  );
}
