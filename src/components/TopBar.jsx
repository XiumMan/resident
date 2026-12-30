import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  BookmarkSimple,
  CalendarBlank,
  CalendarPlus,
  CaretDown,
  ChartPolar,
  Flask,
  GearSix,
  SignOut,
  Timer,
  UserCircle,
} from '@phosphor-icons/react';
import { LogoMark } from './LogoMark.jsx';

function formatMMSS(sec) {
  const clamped = Math.max(0, Math.floor(sec));
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function TopBar({
  exam,
  doctorName,
  avatarSrc,
  countdown,
  isAccountActive,
  isMockSim,
  mockTimerSec,
  mockFlagged,
  onHome,
  onOpenExamDateModal,
  onOpenExamSwitcher,
  onOpenProfile,
  onOpenMastery,
  onOpenSettings,
  onLogout,
  onOpenLabs,
  onToggleMockFlag,
  onEndMock,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuCoords, setMenuCoords] = useState({ top: 52, right: 16 });
  const avatarBtnRef = useRef(null);

  const measureMenuPosition = useCallback(() => {
    const rect = avatarBtnRef.current?.getBoundingClientRect();
    if (!rect) return;
    setMenuCoords({
      top: Math.round(rect.bottom + 8),
      right: Math.max(12, Math.round(window.innerWidth - rect.right)),
    });
  }, []);

  useLayoutEffect(() => {
    if (!menuOpen) return undefined;
    measureMenuPosition();
    window.addEventListener('resize', measureMenuPosition);
    window.addEventListener('scroll', measureMenuPosition, { passive: true });
    return () => {
      window.removeEventListener('resize', measureMenuPosition);
      window.removeEventListener('scroll', measureMenuPosition);
    };
  }, [menuOpen, measureMenuPosition]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [menuOpen]);

  const getAvatarOrigin = () => {
    const rect = avatarBtnRef.current?.getBoundingClientRect();
    if (!rect) return { x: window.innerWidth - 28, y: 28 };
    return { x: Math.round(rect.left + rect.width / 2), y: Math.round(rect.top + rect.height / 2) };
  };

  const triggerMenuAction = (handler, withReveal = false) => {
    const origin = withReveal ? getAvatarOrigin() : null;
    setMenuOpen(false);
    handler?.(origin);
  };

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
              <Flask size={14} weight="bold" />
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
              <BookmarkSimple size={14} weight={mockFlagged ? 'fill' : 'bold'} />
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
    <>
      <header className={`app-topbar ${menuOpen ? 'is-menu-open' : ''}`} id="app-topbar">
        <div className="topbar-inner">
          <button
            type="button"
            className="topbar-brand"
            id="btn-brand-home"
            onClick={() => {
              setMenuOpen(false);
              onHome();
            }}
            aria-label="the Resident home"
          >
            <LogoMark />
          </button>

          <div className="topbar-right">
            {countdown ? (
              <button
                type="button"
                className="countdown-pill"
                id="topbar-countdown"
                aria-label={`Exam countdown: ${countdown.compact}. Tap to change date`}
                onClick={() => {
                  setMenuOpen(false);
                  onOpenExamDateModal();
                }}
              >
                <Timer size={12} weight="bold" aria-hidden="true" />
                <span className="tabular">
                  {countdown.compact}
                  {countdown.minsLabel && <span className="cd-mins"> {countdown.minsLabel}</span>}
                </span>
              </button>
            ) : (
              <button
                type="button"
                className="countdown-pill is-unset"
                id="topbar-countdown"
                aria-label="Set target exam date"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenExamDateModal();
                }}
              >
                <CalendarPlus size={12} weight="bold" aria-hidden="true" />
                <span>Set date</span>
              </button>
            )}

            <button
              type="button"
              className="exam-switcher-pill"
              id="btn-exam-switcher"
              aria-haspopup="dialog"
              aria-label="Switch or unlock exam pack"
              onClick={() => {
                setMenuOpen(false);
                onOpenExamSwitcher();
              }}
            >
              <span
                className="exam-dot"
                id="exam-switcher-dot"
                style={{ backgroundColor: exam.accent }}
                aria-hidden="true"
              />
              <span id="exam-switcher-label">{exam.shortName}</span>
              <CaretDown size={11} weight="bold" aria-hidden="true" />
            </button>

            <div className="avatar-menu-anchor">
              <button
                ref={avatarBtnRef}
                type="button"
                className={`avatar-btn ${isAccountActive || menuOpen ? 'active' : ''}`}
                id="btn-profile-settings"
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                aria-controls="profile-context-menu"
                aria-label="Doctor account menu"
                onClick={() => {
                  if (!menuOpen) measureMenuPosition();
                  setMenuOpen((prev) => !prev);
                }}
              >
                <img className="avatar-img" src={avatarSrc} alt={doctorName} />
              </button>
            </div>
          </div>
        </div>
      </header>

      {menuOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <>
            <div
              className="profile-menu-backdrop"
              id="profile-menu-backdrop"
              aria-hidden="true"
              onClick={() => setMenuOpen(false)}
            />
            <div
              className="profile-context-menu"
              id="profile-context-menu"
              role="menu"
              aria-label="Account options"
              style={{ top: `${menuCoords.top}px`, right: `${menuCoords.right}px` }}
            >
              <div className="profile-menu-head" style={{ '--md': '20ms' }}>
                <img className="profile-menu-avatar" src={avatarSrc} alt="" />
                <div className="profile-menu-identity">
                  <div className="profile-menu-name">{doctorName}</div>
                  <div className="profile-menu-sub">{exam.name}</div>
                </div>
              </div>

              <div className="profile-menu-sep" role="separator" />

              <button
                type="button"
                id="menu-item-profile"
                role="menuitem"
                className="profile-menu-item"
                style={{ '--md': '45ms' }}
                onClick={() => triggerMenuAction(onOpenProfile, true)}
              >
                <UserCircle size={17} weight="regular" aria-hidden="true" />
                <span>Profile</span>
              </button>

              <button
                type="button"
                id="menu-item-mastery"
                role="menuitem"
                className="profile-menu-item"
                style={{ '--md': '70ms' }}
                onClick={() => triggerMenuAction(onOpenMastery, true)}
              >
                <ChartPolar size={17} weight="regular" aria-hidden="true" />
                <span>Mastery Code</span>
              </button>

              <button
                type="button"
                id="menu-item-settings"
                role="menuitem"
                className="profile-menu-item"
                style={{ '--md': '95ms' }}
                onClick={() => triggerMenuAction(onOpenSettings, true)}
              >
                <GearSix size={17} weight="regular" aria-hidden="true" />
                <span>Settings</span>
              </button>

              <button
                type="button"
                id="menu-item-exam-date"
                role="menuitem"
                className="profile-menu-item"
                style={{ '--md': '120ms' }}
                onClick={() => triggerMenuAction(onOpenExamDateModal, false)}
              >
                <CalendarBlank size={17} weight="regular" aria-hidden="true" />
                <span>Exam Date</span>
              </button>

              <div className="profile-menu-sep" role="separator" />

              <button
                type="button"
                id="menu-item-logout"
                role="menuitem"
                className="profile-menu-item is-danger"
                style={{ '--md': '145ms' }}
                onClick={() => triggerMenuAction(onLogout, false)}
              >
                <SignOut size={17} weight="regular" aria-hidden="true" />
                <span>Log Out</span>
              </button>
            </div>
          </>,
          document.body
        )}
    </>
  );
}
