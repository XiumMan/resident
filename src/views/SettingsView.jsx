import {
  ArrowCounterClockwise,
  ArrowLeft,
  BellRinging,
  CalendarCheck,
  DeviceMobile,
  CaretRight,
  Flask,
  GraduationCap,
  Sun,
  Target,
  TextAa,
  Waveform,
  WifiSlash,
} from '@phosphor-icons/react';

function formatShortDate(iso) {
  if (!iso) return 'Not set';
  const d = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(d);
}

export function SettingsView({
  doctorName,
  avatarSrc,
  exam,
  examDate,
  countdown,
  dailyGoal,
  theme,
  stemSize,
  labUnit,
  offlineMode,
  trimSilences,
  reminderOn,
  onBack,
  onOpenProfile,
  onOpenExamSwitcher,
  onOpenExamDateModal,
  onChangeDailyGoal,
  onChangeTheme,
  onChangeStemSize,
  onChangeLabUnit,
  onToggleOffline,
  onToggleTrim,
  onToggleReminder,
  pwaInstalled,
  pwaPromptReady,
  onInstallPwa,
  onResetCurrentExam,
}) {
  return (
    <section aria-label="App settings">
      <div className="account-topbar anim-stagger" style={{ '--d': '0ms' }}>
        <button type="button" className="btn-secondary btn-sm" onClick={onBack}>
          <ArrowLeft size={13} weight="bold" />
          <span>Back</span>
        </button>
        <div className="seg-switch">
          <button type="button" className="seg-btn" id="btn-go-profile" onClick={onOpenProfile}>
            Profile
          </button>
          <button type="button" className="seg-btn active">Settings</button>
        </div>
      </div>

      {/* Top Profile Shortcut Card */}
      <div className="ios-group anim-stagger" style={{ '--d': '40ms' }}>
        <button type="button" className="ios-row" onClick={onOpenProfile} style={{ minHeight: 54 }}>
          <span className="ios-avatar-lg" style={{ width: 38, height: 38, borderRadius: '50%' }}>
            <img className="avatar-img" src={avatarSrc} alt={doctorName} />
          </span>
          <span className="ios-row-body">
            <span className="ios-row-title" style={{ display: 'block', fontSize: 14 }}>{doctorName}</span>
            <span className="ios-row-sub" style={{ display: 'block' }}>Profile, specialty &amp; exam packs</span>
          </span>
          <span className="ios-row-trailing">
            <CaretRight size={14} weight="bold" />
          </span>
        </button>
      </div>

      {/* Group 1: Exam & Countdown */}
      <div className="ios-section-title anim-stagger" style={{ '--d': '80ms' }}>Exam &amp; Countdown</div>
      <div className="ios-group anim-stagger" style={{ '--d': '90ms' }}>
        <button type="button" className="ios-row" onClick={onOpenExamSwitcher}>
          <span className="ios-icon bg-blue">
            <GraduationCap size={15} weight="fill" />
          </span>
          <span className="ios-row-body">
            <span className="ios-row-title">Active Exam</span>
          </span>
          <span className="ios-row-trailing">
            <span>{exam.name}</span>
            <CaretRight size={14} weight="bold" />
          </span>
        </button>

        <button
          type="button"
          className="ios-row"
          id="btn-settings-exam-date"
          onClick={onOpenExamDateModal}
        >
          <span className="ios-icon bg-coral">
            <CalendarCheck size={15} weight="fill" />
          </span>
          <span className="ios-row-body">
            <span className="ios-row-title" style={{ display: 'block' }}>Target Exam Date</span>
            <span className="ios-row-sub" style={{ display: 'block' }}>
              {countdown ? `${countdown.compact} left` : 'Tap to show top bar timer'}
            </span>
          </span>
          <span className="ios-row-trailing">
            <span>{formatShortDate(examDate)}</span>
            <CaretRight size={14} weight="bold" />
          </span>
        </button>

        <div className="ios-row">
          <span className="ios-icon bg-mint">
            <Target size={15} weight="fill" />
          </span>
          <span className="ios-row-body">
            <span className="ios-row-title">Daily Goal</span>
          </span>
          <div className="ios-inline-pills">
            {[15, 20, 30].map((g) => (
              <button
                key={g}
                type="button"
                className={`ios-inline-pill tabular ${dailyGoal === g ? 'active' : ''}`}
                onClick={() => onChangeDailyGoal(g)}
              >
                {g}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Group 2: Appearance & Reading */}
      <div className="ios-section-title anim-stagger" style={{ '--d': '120ms' }}>Appearance &amp; Reading</div>
      <div className="ios-group anim-stagger" style={{ '--d': '130ms' }}>
        <div className="ios-row">
          <span className="ios-icon bg-amber">
            <Sun size={15} weight="fill" />
          </span>
          <span className="ios-row-body">
            <span className="ios-row-title">Theme</span>
          </span>
          <div className="ios-inline-pills">
            {[
              { id: 'paper', label: 'Paper' },
              { id: 'daylight', label: 'Day' },
              { id: 'night', label: 'Night' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                id={`btn-theme-${t.id}`}
                className={`ios-inline-pill ${theme === t.id ? 'active' : ''}`}
                onClick={() => onChangeTheme(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="ios-row">
          <span className="ios-icon bg-blue">
            <TextAa size={15} weight="bold" />
          </span>
          <span className="ios-row-body">
            <span className="ios-row-title">Stem Font Size</span>
          </span>
          <div className="ios-inline-pills">
            <button
              type="button"
              className="ios-inline-pill"
              aria-label="Decrease text size"
              onClick={() => onChangeStemSize(Math.max(13, stemSize - 0.5))}
            >
              A−
            </button>
            <span className="ios-inline-pill tabular" style={{ cursor: 'default' }}>
              {stemSize.toFixed(1)}
            </span>
            <button
              type="button"
              className="ios-inline-pill"
              aria-label="Increase text size"
              onClick={() => onChangeStemSize(Math.min(19, stemSize + 0.5))}
            >
              A+
            </button>
          </div>
        </div>

        <div className="ios-row">
          <span className="ios-icon bg-teal">
            <Flask size={15} weight="fill" />
          </span>
          <span className="ios-row-body">
            <span className="ios-row-title">Lab Units</span>
          </span>
          <div className="ios-inline-pills">
            <button
              type="button"
              className={`ios-inline-pill ${labUnit === 'conv' ? 'active' : ''}`}
              onClick={() => onChangeLabUnit('conv')}
            >
              Conv
            </button>
            <button
              type="button"
              className={`ios-inline-pill ${labUnit === 'si' ? 'active' : ''}`}
              onClick={() => onChangeLabUnit('si')}
            >
              SI
            </button>
          </div>
        </div>
      </div>

      {/* Group 3: Study & Offline */}
      <div className="ios-section-title anim-stagger" style={{ '--d': '100ms' }}>Study &amp; Offline</div>
      <div className="ios-group anim-stagger" style={{ '--d': '110ms' }}>
        <div className="ios-row">
          <span className="ios-icon bg-amber">
            <WifiSlash size={15} weight="bold" />
          </span>
          <span className="ios-row-body">
            <span className="ios-row-title" style={{ display: 'block' }}>Dead-Zone Offline Mode</span>
            <span className="ios-row-sub" style={{ display: 'block' }}>Serve cached cases in basement wards</span>
          </span>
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

        <div className="ios-row">
          <span className="ios-icon bg-sky">
            <Waveform size={15} weight="bold" />
          </span>
          <span className="ios-row-body">
            <span className="ios-row-title">Trim Lecture Silences</span>
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={trimSilences}
            aria-label="Toggle silence trimming"
            className={`switch ${trimSilences ? 'on' : ''}`}
            onClick={onToggleTrim}
          />
        </div>

        <div className="ios-row">
          <span className="ios-icon bg-coral">
            <BellRinging size={15} weight="fill" />
          </span>
          <span className="ios-row-body">
            <span className="ios-row-title" style={{ display: 'block' }}>Evening Study Reminder</span>
            <span className="ios-row-sub" style={{ display: 'block' }}>Gentle 20:00 nudge for due recall cards</span>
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

        <button
          type="button"
          className="ios-row"
          id="btn-install-pwa"
          onClick={onInstallPwa}
        >
          <span className="ios-icon bg-blue">
            <DeviceMobile size={15} weight="fill" />
          </span>
          <span className="ios-row-body">
            <span className="ios-row-title" style={{ display: 'block' }}>Install App (PWA)</span>
            <span className="ios-row-sub" style={{ display: 'block' }}>
              {pwaInstalled
                ? 'Installed on this device'
                : pwaPromptReady
                ? 'Ready for one-tap install'
                : 'Add to Home Screen for offline use'}
            </span>
          </span>
          <span className="ios-row-trailing">
            <span>{pwaInstalled ? 'Active' : 'Install'}</span>
            <CaretRight size={14} weight="bold" />
          </span>
        </button>
      </div>

      {/* Group 4: Reset */}
      <div className="ios-section-title anim-stagger" style={{ '--d': '125ms' }}>Demo Data</div>
      <div className="ios-group anim-stagger" style={{ '--d': '135ms' }}>
        <button type="button" className="ios-row" onClick={onResetCurrentExam}>
          <span className="ios-icon bg-red">
            <ArrowCounterClockwise size={15} weight="bold" />
          </span>
          <span className="ios-row-body">
            <span className="ios-row-title danger">Reset {exam.shortName} Progress</span>
          </span>
        </button>
      </div>
      <div className="ios-section-footer">
        Warm Paper is set as the default reading look. Each exam stores its own countdown date and practice history separately.
      </div>
    </section>
  );
}
