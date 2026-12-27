import { useState } from 'react';
import {
  ArrowLeft,
  BookmarkSimple,
  Books,
  Cards,
  CaretRight,
  GearSix,
  GraduationCap,
  Plus,
  Timer,
  UsersThree,
} from '@phosphor-icons/react';
import { EXAMS } from '../data/exams.js';
import { AVATARS } from '../data/media.js';

const AVATAR_KEYS = ['dr1', 'dr2', 'dr3', 'dr4'];

export function ProfileView({
  doctorName,
  doctorRole,
  doctorHospital,
  doctorAvatar,
  activeExamId,
  ownedExams,
  byExam,
  examDates,
  labNotesCount,
  ownedBooksCount,
  onSaveProfile,
  onBack,
  onOpenSettings,
  onSelectExam,
  onOpenExamSwitcher,
  onJumpTab,
  onOpenMocksHub,
}) {
  const [editing, setEditing] = useState(false);
  const [nameInput, setNameInput] = useState(doctorName);
  const [roleInput, setRoleInput] = useState(doctorRole);
  const [hospitalInput, setHospitalInput] = useState(doctorHospital);
  const [avatarPick, setAvatarPick] = useState(doctorAvatar);

  const activeExam = EXAMS[activeExamId];
  const activeState = byExam[activeExamId];

  const totalSolved = ownedExams.reduce((acc, id) => {
    const es = byExam[id];
    const submitted = es ? Object.values(es.submitted).filter(Boolean).length : 0;
    return acc + EXAMS[id].todayDoneBase + submitted;
  }, 0);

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
    <section aria-label="Doctor profile">
      <div className="account-topbar anim-stagger" style={{ '--d': '0ms' }}>
        <button type="button" className="btn-secondary btn-sm" onClick={onBack}>
          <ArrowLeft size={13} weight="bold" />
          <span>Back</span>
        </button>
        <div className="seg-switch">
          <button type="button" className="seg-btn active">Profile</button>
          <button type="button" className="seg-btn" id="btn-go-settings" onClick={onOpenSettings}>
            Settings
          </button>
        </div>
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

      {/* Compact 3-Stat Strip */}
      <div className="ios-mini-strip anim-stagger" style={{ '--d': '60ms' }}>
        <div className="ios-mini-stat">
          <strong>{activeExam.streakDays}d</strong>
          <span>Streak</span>
        </div>
        <div className="ios-mini-stat">
          <strong>{totalSolved}</strong>
          <span>Solved</span>
        </div>
        <div className="ios-mini-stat">
          <strong>{activeExam.weeklyAccuracy > 0 ? `${activeExam.weeklyAccuracy}%` : '—'}</strong>
          <span>Accuracy</span>
        </div>
      </div>

      {/* Group 1: My Exam Tracks */}
      <div className="ios-section-title anim-stagger" style={{ '--d': '80ms' }}>My Exam Tracks</div>
      <div className="ios-group anim-stagger" style={{ '--d': '90ms' }}>
        {ownedExams.map((id) => {
          const item = EXAMS[id];
          const es = byExam[id];
          const done = es ? Object.values(es.submitted).filter(Boolean).length : 0;
          const isCurrent = id === activeExamId;
          const targetDate = examDates[id];
          return (
            <button key={id} type="button" className="ios-row" onClick={() => onSelectExam(id)}>
              <span className="ios-icon" style={{ backgroundColor: item.accent }}>
                <GraduationCap size={15} weight="fill" />
              </span>
              <span className="ios-row-body">
                <span className="ios-row-title" style={{ display: 'block' }}>{item.name}</span>
                <span className="ios-row-sub" style={{ display: 'block' }}>
                  {done}/{item.questions.length} demo cases{targetDate ? ` · Target ${targetDate}` : ''}
                </span>
              </span>
              <span className="ios-row-trailing">
                {isCurrent ? <span className="chip chip-accent">Active</span> : <CaretRight size={14} weight="bold" />}
              </span>
            </button>
          );
        })}
        <button type="button" className="ios-row" onClick={onOpenExamSwitcher}>
          <span className="ios-icon bg-slate">
            <Plus size={15} weight="bold" />
          </span>
          <span className="ios-row-body">
            <span className="ios-row-title">Add Exam Pack</span>
          </span>
          <span className="ios-row-trailing">
            <span>Unlock separately</span>
            <CaretRight size={14} weight="bold" />
          </span>
        </button>
      </div>

      {/* Group 2: Study Portfolio */}
      <div className="ios-section-title anim-stagger" style={{ '--d': '105ms' }}>Study Portfolio</div>
      <div className="ios-group anim-stagger" style={{ '--d': '115ms' }}>
        <button type="button" className="ios-row" onClick={() => onJumpTab('lab')}>
          <span className="ios-icon bg-teal">
            <Books size={15} weight="fill" />
          </span>
          <span className="ios-row-body">
            <span className="ios-row-title">the Lab · Notes &amp; PDFs</span>
          </span>
          <span className="ios-row-trailing">
            <span>{labNotesCount} notes · {ownedBooksCount} PDFs</span>
            <CaretRight size={14} weight="bold" />
          </span>
        </button>
        <button type="button" className="ios-row" onClick={() => onJumpTab('today')}>
          <span className="ios-icon bg-amber">
            <Cards size={15} weight="fill" />
          </span>
          <span className="ios-row-body">
            <span className="ios-row-title">Rapid Recall Deck</span>
          </span>
          <span className="ios-row-trailing">
            <span>{activeState.recallCards.length} due</span>
            <CaretRight size={14} weight="bold" />
          </span>
        </button>
        <button type="button" className="ios-row" onClick={() => onJumpTab('practice')}>
          <span className="ios-icon bg-coral">
            <BookmarkSimple size={15} weight="fill" />
          </span>
          <span className="ios-row-body">
            <span className="ios-row-title">Bookmarked Vignettes</span>
          </span>
          <span className="ios-row-trailing">
            <span>{totalBookmarked} flagged</span>
            <CaretRight size={14} weight="bold" />
          </span>
        </button>
        <button type="button" className="ios-row" onClick={onOpenMocksHub}>
          <span className="ios-icon bg-blue">
            <Timer size={15} weight="fill" />
          </span>
          <span className="ios-row-body">
            <span className="ios-row-title">Mock Exam Forensics</span>
          </span>
          <span className="ios-row-trailing">
            <span>{activeExam.mockBaseline.scorePct > 0 ? `${activeExam.mockBaseline.scorePct}%` : 'Start'}</span>
            <CaretRight size={14} weight="bold" />
          </span>
        </button>
        <button type="button" className="ios-row" onClick={() => onJumpTab('mastery')}>
          <span className="ios-icon bg-mint">
            <UsersThree size={15} weight="fill" />
          </span>
          <span className="ios-row-body">
            <span className="ios-row-title">Cohort Study Pod</span>
          </span>
          <span className="ios-row-trailing">
            <span>{activeExam.pod.members.length} doctors</span>
            <CaretRight size={14} weight="bold" />
          </span>
        </button>
      </div>

      {/* Group 3: Preferences */}
      <div className="ios-section-title anim-stagger" style={{ '--d': '125ms' }}>Preferences</div>
      <div className="ios-group anim-stagger" style={{ '--d': '135ms' }}>
        <button type="button" className="ios-row" onClick={onOpenSettings}>
          <span className="ios-icon bg-slate">
            <GearSix size={15} weight="fill" />
          </span>
          <span className="ios-row-body">
            <span className="ios-row-title" style={{ display: 'block' }}>App Settings &amp; Exam Date</span>
            <span className="ios-row-sub" style={{ display: 'block' }}>Theme, countdown, lab units &amp; offline mode</span>
          </span>
          <span className="ios-row-trailing">
            <CaretRight size={14} weight="bold" />
          </span>
        </button>
      </div>
    </section>
  );
}
