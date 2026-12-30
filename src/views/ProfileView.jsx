import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BellRinging,
  BookmarkSimple,
  Books,
  Cards,
  CaretRight,
  GearSix,
  GraduationCap,
  Plus,
  SealCheck,
  SignOut,
  Timer,
  UsersThree,
  WifiSlash,
} from '@phosphor-icons/react';
import { EXAMS } from '../data/exams.js';
import { AVATARS } from '../data/media.js';
import { RollNumber } from '../components/RollNumber.jsx';
import { MasteryView } from './MasteryView.jsx';

const AVATAR_KEYS = ['dr1', 'dr2', 'dr3', 'dr4'];

function getOrdinalSuffix(n) {
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 13) return 'th';
  const mod10 = n % 10;
  if (mod10 === 1) return 'st';
  if (mod10 === 2) return 'nd';
  if (mod10 === 3) return 'rd';
  return 'th';
}

function getMasteryBadge(accuracy, streakDays, shortName) {
  const prefix = (shortName || 'MD').replace(/[^A-Za-z0-9]/g, '').slice(0, 3).toUpperCase();
  if (accuracy >= 85) {
    return {
      code: `${prefix}-${accuracy}S`,
      title: 'Chief Ready',
      tip: 'Exam-day sharpness · keep pacing tight',
      pct: Math.min(99, accuracy + 9),
    };
  }
  if (accuracy >= 72) {
    return {
      code: `${prefix}-${accuracy}A`,
      title: 'Ward Navigator',
      tip: `Strong clinical recall · ${streakDays}d steady streak`,
      pct: Math.min(95, accuracy + 7),
    };
  }
  if (accuracy >= 55) {
    return {
      code: `${prefix}-${accuracy}B`,
      title: 'Morning Rounds',
      tip: 'Building momentum · review flagged traps',
      pct: Math.min(82, accuracy + 6),
    };
  }
  return {
    code: `${prefix}-${Math.max(accuracy, 10)}C`,
    title: 'On-Call Warmup',
    tip: 'Fresh start · complete your first 5 cases',
    pct: Math.max(24, accuracy + 12),
  };
}

export function ProfileView({
  doctorName,
  doctorRole,
  doctorHospital,
  doctorAvatar,
  activeExamId,
  exam,
  es,
  ownedExams,
  byExam,
  examDates,
  labNotesCount,
  ownedBooksCount,
  offlineMode = false,
  reminderOn = true,
  profileSubTab = 'overview',
  onChangeProfileSubTab,
  onSelectMasteryCell,
  onDrillMasteryQuestion,
  onSaveProfile,
  onToggleOffline,
  onToggleReminder,
  onLogout,
  onBack,
  onOpenSettings,
  onSelectExam,
  onOpenExamSwitcher,
  onJumpTab,
  onOpenMocksHub,
  showToast,
}) {
  const [editing, setEditing] = useState(false);
  const [nameInput, setNameInput] = useState(doctorName);
  const [roleInput, setRoleInput] = useState(doctorRole);
  const [hospitalInput, setHospitalInput] = useState(doctorHospital);
  const [avatarPick, setAvatarPick] = useState(doctorAvatar);
  const [swipeDir, setSwipeDir] = useState('swipe-fade');
  const prevSubTabRef = useRef(profileSubTab);

  useEffect(() => {
    if (prevSubTabRef.current !== profileSubTab) {
      setSwipeDir(profileSubTab === 'mastery' ? 'swipe-right' : 'swipe-left');
      prevSubTabRef.current = profileSubTab;
    }
  }, [profileSubTab]);

  const switchSubTab = (next) => {
    if (next === profileSubTab) return;
    setSwipeDir(next === 'mastery' ? 'swipe-right' : 'swipe-left');
    prevSubTabRef.current = next;
    onChangeProfileSubTab?.(next);
  };

  const activeExam = exam || EXAMS[activeExamId];
  const activeState = es || byExam[activeExamId];

  const totalSolved = ownedExams.reduce((acc, id) => {
    const state = byExam[id];
    const submitted = state ? Object.values(state.submitted).filter(Boolean).length : 0;
    return acc + EXAMS[id].todayDoneBase + submitted;
  }, 0);

  const submittedNow = Object.values(activeState.submitted).filter(Boolean).length;
  const correctNow = activeExam.questions.filter(
    (q) => activeState.submitted[q.id] && q.options.find((o) => o.id === activeState.selected[q.id])?.isCorrect
  ).length;
  const displayAccuracy =
    submittedNow > 0
      ? Math.round((correctNow / submittedNow) * 100)
      : activeExam.weeklyAccuracy;

  const masteryBadge = useMemo(
    () => getMasteryBadge(displayAccuracy, activeExam.streakDays, activeExam.shortName),
    [displayAccuracy, activeExam.streakDays, activeExam.shortName]
  );

  const totalBookmarked = Object.values(activeState.flagged).filter(Boolean).length;

  const handleSave = (e) => {
    e.preventDefault();
    const cleanName = nameInput.trim();
    if (!cleanName) return;
    onSaveProfile({
      name: cleanName,
      role: roleInput.trim() || 'Resident · Internal Medicine',
      hospital: hospitalInput.trim() || 'IGMH',
      avatar: avatarPick,
    });
    setEditing(false);
  };

  return (
    <section aria-label="Doctor profile and mastery" id="profile-view">
      <div className="account-topbar anim-stagger" style={{ '--d': '0ms' }}>
        <button type="button" className="btn-secondary btn-sm" id="btn-profile-back" onClick={onBack}>
          <ArrowLeft size={13} weight="bold" />
          <span>Back</span>
        </button>
        <h1 className="account-screen-title">Profile</h1>
      </div>

      {/* Apple-ID style Doctor Card with Real Photo Avatar */}
      <div className="ios-profile-hero anim-stagger" style={{ '--d': '35ms' }}>
        <div className="ios-profile-row">
          <div className="ios-avatar-lg">
            <img className="avatar-img" src={AVATARS[doctorAvatar] || AVATARS.dr1} alt={doctorName} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="ios-profile-name">{doctorName}</div>
            <div className="ios-profile-sub">{doctorRole} · {doctorHospital}</div>
          </div>
          <button
            type="button"
            id="btn-toggle-edit-profile"
            className="btn-secondary btn-sm"
            onClick={() => {
              setNameInput(doctorName);
              setRoleInput(doctorRole);
              setHospitalInput(doctorHospital);
              setAvatarPick(doctorAvatar);
              setEditing((prev) => !prev);
            }}
          >
            {editing ? 'Cancel' : 'Edit'}
          </button>
        </div>

        {editing && (
          <form className="ios-edit-form" onSubmit={handleSave}>
            <div className="hub-group-label" style={{ margin: '0 0 2px' }}>Choose Avatar</div>
            <div className="avatar-picker-row">
              {AVATAR_KEYS.map((key) => (
                <button
                  key={key}
                  type="button"
                  className={`avatar-pick-btn ${avatarPick === key ? 'active' : ''}`}
                  aria-label={`Select doctor portrait ${key}`}
                  onClick={() => setAvatarPick(key)}
                >
                  <img className="avatar-img" src={AVATARS[key]} alt={`Doctor portrait ${key}`} />
                </button>
              ))}
            </div>
            <input
              id="doctor-name-input"
              type="text"
              className="field-input"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="Doctor name (e.g. Dr. Ahmed)"
              aria-label="Doctor name"
            />
            <input
              type="text"
              className="field-input"
              value={roleInput}
              onChange={(e) => setRoleInput(e.target.value)}
              placeholder="Specialty / role"
              aria-label="Specialty or role"
            />
            <input
              type="text"
              className="field-input"
              value={hospitalInput}
              onChange={(e) => setHospitalInput(e.target.value)}
              placeholder="Hospital"
              aria-label="Hospital"
            />
            <button type="submit" className="btn-primary btn-sm" id="btn-save-doctor-name">
              Save Profile
            </button>
          </form>
        )}
      </div>

      {/* Dashboard Stats & Fun Mastery Code Card (right after Profile Card) */}
      <div className="mastery-code-card anim-stagger" id="profile-mastery-code-card" style={{ '--d': '55ms' }}>
        <div className="mastery-code-head">
          <div className="mastery-code-id">
            <span className="mastery-code-eyebrow">Mastery Code</span>
            <div className="mastery-code-row">
              <span className="mastery-code-token tabular">{masteryBadge.code}</span>
              <span className="mastery-rank-pill">
                <SealCheck size={12} weight="fill" aria-hidden="true" />
                <span>{masteryBadge.title}</span>
              </span>
            </div>
          </div>
          <button
            type="button"
            className="mastery-code-link"
            onClick={() => switchSubTab('mastery')}
          >
            <span>Matrix</span>
            <ArrowRight size={12} weight="bold" aria-hidden="true" />
          </button>
        </div>

        <div className="mastery-code-stats">
          <div className="mastery-stat-tile">
            <strong>
              <RollNumber value={activeExam.streakDays} suffix="d" />
            </strong>
            <span>Streak</span>
          </div>
          <div className="mastery-stat-tile">
            <strong>
              <RollNumber value={totalSolved} />
            </strong>
            <span>Solved</span>
          </div>
          <div className="mastery-stat-tile">
            <strong>
              {displayAccuracy > 0 ? <RollNumber value={displayAccuracy} suffix="%" /> : '—'}
            </strong>
            <span>Accuracy</span>
          </div>
          <div className="mastery-stat-tile">
            <strong>
              <RollNumber value={masteryBadge.pct} suffix={getOrdinalSuffix(masteryBadge.pct)} />
            </strong>
            <span>Peer %ile</span>
          </div>
        </div>

        <div className="mastery-code-bar">
          <div className="mastery-code-fill" style={{ width: `${Math.max(12, displayAccuracy)}%` }} />
        </div>
        <div className="mastery-code-tip">{masteryBadge.tip}</div>
      </div>

      {/* 2-Tab Gooey Switcher: Overview | Mastery */}
      <div
        className={`profile-mode-switch anim-stagger ${profileSubTab === 'mastery' ? 'is-mastery' : ''}`}
        style={{ '--d': '75ms' }}
        role="tablist"
        aria-label="Profile sections"
      >
        <div className="lab-gooey-stage" aria-hidden="true">
          <span className="lab-goo-lead" />
          <span className="lab-goo-tail" />
        </div>
        <button
          type="button"
          id="profile-tab-overview"
          role="tab"
          aria-selected={profileSubTab === 'overview'}
          className={`lab-mode-tab ${profileSubTab === 'overview' ? 'active' : ''}`}
          onClick={() => switchSubTab('overview')}
        >
          <span>Overview</span>
        </button>
        <button
          type="button"
          id="profile-tab-mastery"
          role="tab"
          aria-selected={profileSubTab === 'mastery'}
          className={`lab-mode-tab ${profileSubTab === 'mastery' ? 'active' : ''}`}
          onClick={() => switchSubTab('mastery')}
        >
          <span>Mastery</span>
          <span className="forum-tab-unread tabular">
            {displayAccuracy > 0 ? `${displayAccuracy}%` : 'New'}
          </span>
        </button>
      </div>

      <div key={profileSubTab} className={`subtab-swipe ${swipeDir}`}>
        {profileSubTab === 'overview' ? (
          <>
            {/* Group 1: My Exam Tracks */}
            <div className="ios-section-title">My Exam Tracks</div>
            <div className="ios-group is-clean">
              {ownedExams.map((id) => {
                const item = EXAMS[id];
                const state = byExam[id];
                const done = state ? Object.values(state.submitted).filter(Boolean).length : 0;
                const isCurrent = id === activeExamId;
                const targetDate = examDates[id];
                return (
                  <button key={id} type="button" className="ios-row" onClick={() => onSelectExam(id)}>
                    <span className="ios-icon-outline" aria-hidden="true">
                      <GraduationCap size={19} weight="regular" />
                    </span>
                    <span className="ios-row-body">
                      <span className="ios-row-title" style={{ display: 'block' }}>{item.name}</span>
                      <span className="ios-row-value tabular" style={{ display: 'block' }}>
                        {isCurrent ? 'Active · ' : ''}
                        {done}/{item.questions.length} demo cases
                        {targetDate ? ` · Target ${targetDate}` : ''}
                      </span>
                    </span>
                    <span className="ios-row-trailing">
                      <CaretRight size={15} weight="regular" />
                    </span>
                  </button>
                );
              })}
              <button type="button" className="ios-row" onClick={onOpenExamSwitcher}>
                <span className="ios-icon-outline" aria-hidden="true">
                  <Plus size={19} weight="regular" />
                </span>
                <span className="ios-row-body">
                  <span className="ios-row-title" style={{ display: 'block' }}>Add Exam Pack</span>
                  <span className="ios-row-value" style={{ display: 'block' }}>Unlock tracks separately</span>
                </span>
                <span className="ios-row-trailing">
                  <CaretRight size={15} weight="regular" />
                </span>
              </button>
            </div>

            {/* Group 2: Study Portfolio */}
            <div className="ios-section-title">Study Portfolio</div>
            <div className="ios-group is-clean">
              <button type="button" className="ios-row" onClick={() => onJumpTab('library')}>
                <span className="ios-icon-outline" aria-hidden="true">
                  <Books size={19} weight="regular" />
                </span>
                <span className="ios-row-body">
                  <span className="ios-row-title" style={{ display: 'block' }}>Library · Books &amp; Notes</span>
                  <span className="ios-row-value tabular" style={{ display: 'block' }}>
                    {labNotesCount} notes · {ownedBooksCount} PDFs
                  </span>
                </span>
                <span className="ios-row-trailing">
                  <CaretRight size={15} weight="regular" />
                </span>
              </button>
              <button type="button" className="ios-row" onClick={() => onJumpTab('today')}>
                <span className="ios-icon-outline" aria-hidden="true">
                  <Cards size={19} weight="regular" />
                </span>
                <span className="ios-row-body">
                  <span className="ios-row-title" style={{ display: 'block' }}>Rapid Recall Deck</span>
                  <span className="ios-row-value tabular" style={{ display: 'block' }}>
                    {activeState.recallCards.length} cards due
                  </span>
                </span>
                <span className="ios-row-trailing">
                  <CaretRight size={15} weight="regular" />
                </span>
              </button>
              <button type="button" className="ios-row" onClick={() => onJumpTab('lab')}>
                <span className="ios-icon-outline" aria-hidden="true">
                  <BookmarkSimple size={19} weight="regular" />
                </span>
                <span className="ios-row-body">
                  <span className="ios-row-title" style={{ display: 'block' }}>Bookmarked Vignettes</span>
                  <span className="ios-row-value tabular" style={{ display: 'block' }}>
                    {totalBookmarked} flagged
                  </span>
                </span>
                <span className="ios-row-trailing">
                  <CaretRight size={15} weight="regular" />
                </span>
              </button>
              <button type="button" className="ios-row" onClick={onOpenMocksHub}>
                <span className="ios-icon-outline" aria-hidden="true">
                  <Timer size={19} weight="regular" />
                </span>
                <span className="ios-row-body">
                  <span className="ios-row-title" style={{ display: 'block' }}>Mock Exam Forensics</span>
                  <span className="ios-row-value tabular" style={{ display: 'block' }}>
                    {activeExam.mockBaseline.scorePct > 0 ? `Last score ${activeExam.mockBaseline.scorePct}%` : 'Not attempted yet'}
                  </span>
                </span>
                <span className="ios-row-trailing">
                  <CaretRight size={15} weight="regular" />
                </span>
              </button>
              <button
                type="button"
                id="btn-profile-open-mastery"
                className="ios-row"
                onClick={() => {
                  switchSubTab('mastery');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                <span className="ios-icon-outline" aria-hidden="true">
                  <UsersThree size={19} weight="regular" />
                </span>
                <span className="ios-row-body">
                  <span className="ios-row-title" style={{ display: 'block' }}>Mastery &amp; Study Pod</span>
                  <span className="ios-row-value tabular" style={{ display: 'block' }}>
                    {activeExam.pod.members.length} doctors in pod
                  </span>
                </span>
                <span className="ios-row-trailing">
                  <CaretRight size={15} weight="regular" />
                </span>
              </button>
            </div>

            {/* Group 3: Quick Controls & Account */}
            <div className="ios-section-title">Preferences &amp; Account</div>
            <div className="ios-group is-clean">
              <div className="ios-row">
                <span className="ios-icon-outline" aria-hidden="true">
                  <WifiSlash size={19} weight="regular" />
                </span>
                <span className="ios-row-body">
                  <span className="ios-row-title" style={{ display: 'block' }}>Offline Ward Mode</span>
                  <span className="ios-row-value" style={{ display: 'block' }}>
                    {offlineMode ? 'On · Cached locally' : 'Off · Live sync'}
                  </span>
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={offlineMode}
                  aria-label="Toggle offline ward mode"
                  className={`switch ${offlineMode ? 'on' : ''}`}
                  onClick={onToggleOffline}
                />
              </div>

              <div className="ios-row">
                <span className="ios-icon-outline" aria-hidden="true">
                  <BellRinging size={19} weight="regular" />
                </span>
                <span className="ios-row-body">
                  <span className="ios-row-title" style={{ display: 'block' }}>Evening Reminder</span>
                  <span className="ios-row-value" style={{ display: 'block' }}>
                    {reminderOn ? 'On · Daily at 20:00' : 'Off · Paused'}
                  </span>
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={reminderOn}
                  aria-label="Toggle evening reminder"
                  className={`switch ${reminderOn ? 'on' : ''}`}
                  onClick={onToggleReminder}
                />
              </div>

              <button type="button" className="ios-row" onClick={onOpenSettings}>
                <span className="ios-icon-outline" aria-hidden="true">
                  <GearSix size={19} weight="regular" />
                </span>
                <span className="ios-row-body">
                  <span className="ios-row-title" style={{ display: 'block' }}>All App Settings</span>
                  <span className="ios-row-value" style={{ display: 'block' }}>Theme, countdown, font size &amp; lab units</span>
                </span>
                <span className="ios-row-trailing">
                  <CaretRight size={15} weight="regular" />
                </span>
              </button>

              <button type="button" className="ios-row" id="btn-profile-logout" onClick={onLogout}>
                <span className="ios-icon-outline is-danger" aria-hidden="true">
                  <SignOut size={19} weight="regular" />
                </span>
                <span className="ios-row-body">
                  <span className="ios-row-title danger" style={{ display: 'block' }}>Log Out</span>
                  <span className="ios-row-value" style={{ display: 'block' }}>{doctorName}</span>
                </span>
              </button>
            </div>
          </>
        ) : (
          <MasteryView
            exam={activeExam}
            es={activeState}
            embedded
            onSelectCell={onSelectMasteryCell}
            onDrillQuestion={onDrillMasteryQuestion}
            showToast={showToast}
          />
        )}
      </div>
    </section>
  );
}
