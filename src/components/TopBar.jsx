import { BookmarkSimple, CaretDown, Flask, WifiSlash } from '@phosphor-icons/react';
import { LogoMark } from './LogoMark.jsx';

function formatMMSS(sec) {
  const clamped = Math.max(0, Math.floor(sec));
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function TopBar({
  exam,
  initials,
  offlineMode,
  isMockSim,
  mockTimerSec,
  mockFlagged,
  onHome,
  onOpenExamSwitcher,
  onOpenProfile,
  onOpenLabs,
  onToggleMockFlag,
  onEndMock,
}) {
  if (isMockSim) {
    return (
      <header className="app-topbar exam-mode" id="app-topbar">
        <div className="topbar-inner">
          <div className="exam-top-meta">
            <span className="exam-top-name">{exam.shortName}</span>
            <span className="exam-timer-pill" id="mock-timer">
              {formatMMSS(mockTimerSec)}
            </span>
          </div>
          <div className="exam-top-actions">
            <button
              type="button"
              className="exam-top-btn"
              id="mock-labs-btn"
              onClick={onOpenLabs}
              aria-label="Open reference labs"
            >
              <Flask size={15} weight="bold" />
              <span>Labs</span>
            </button>
            <button
              type="button"
              className={`exam-top-btn ${mockFlagged ? 'flagged' : ''}`}
              id="mock-flag-btn"
              onClick={onToggleMockFlag}
              aria-label="Bookmark question"
              aria-pressed={mockFlagged}
            >
              <BookmarkSimple size={15} weight={mockFlagged ? 'fill' : 'bold'} />
            </button>
            <button
              type="button"
              className="exam-top-btn end"
              id="mock-end-btn"
              onClick={onEndMock}
            >
              End
            </button>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="app-topbar" id="app-topbar">
      <div className="topbar-inner">
        <button
          type="button"
          className="topbar-brand"
          id="btn-brand-home"
          onClick={onHome}
          aria-label="the Resident home"
        >
          <LogoMark />
        </button>

        <div className="topbar-right">
          {offlineMode && (
            <span className="topbar-offline-pill" id="topbar-offline-pill">
              <WifiSlash size={13} weight="bold" />
              <span>Offline</span>
            </span>
          )}
          <button
            type="button"
            className="exam-switcher-pill"
            id="btn-exam-switcher"
            aria-haspopup="dialog"
            aria-label="Switch or unlock exam pack"
            onClick={onOpenExamSwitcher}
          >
            <span
              className="exam-dot"
              id="exam-switcher-dot"
              style={{ backgroundColor: exam.accent }}
              aria-hidden="true"
            />
            <span id="exam-switcher-label">{exam.shortName}</span>
            <CaretDown size={13} weight="bold" aria-hidden="true" />
          </button>
          <button
            type="button"
            className="avatar-btn"
            id="btn-profile-settings"
            aria-label="Doctor profile and settings"
            onClick={onOpenProfile}
          >
            {initials}
          </button>
        </div>
      </div>
    </header>
  );
}
