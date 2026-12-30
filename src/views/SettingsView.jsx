import {
  ArrowCounterClockwise,
  ArrowLeft,
  BellRinging,
  CalendarCheck,
  CaretRight,
  DeviceMobile,
  Flask,
  GraduationCap,
  SignOut,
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

const THEME_LABELS = {
  paper: 'Warm Paper',
  daylight: 'Cool Daylight',
  night: 'Night Call',
};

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
  onLogout,
}) {
  return (
    <section aria-label="App settings" id="settings-view">
      <div className="account-topbar anim-stagger" style={{ '--d': '0ms' }}>
        <button type="button" className="btn-secondary btn-sm" id="btn-settings-back" onClick={onBack}>
          <ArrowLeft size={13} weight="bold" />
          <span>Back</span>
        </button>
        <h1 className="account-screen-title">Settings</h1>
      </div>

      {/* Account Shortcut Card */}
      <div className="ios-group is-clean anim-stagger" style={{ '--d': '35ms' }}>
        <button type="button" className="ios-row" onClick={onOpenProfile} style={{ minHeight: 56 }}>
          <span className="ios-avatar-lg" style={{ width: 40, height: 40, borderRadius: '50%' }}>
            <img className="avatar-img" src={avatarSrc} alt={doctorName} />
          </span>
          <span className="ios-row-body">
            <span className="ios-row-title" style={{ display: 'block' }}>{doctorName}</span>
            <span className="ios-row-value" style={{ display: 'block' }}>
              Profile, mastery code &amp; exam packs
            </span>
          </span>
          <span className="ios-row-trailing">
            <CaretRight size={15} weight="regular" />
          </span>
        </button>
      </div>

      {/* Category 1: Exam & Goals */}
      <div className="ios-section-title anim-stagger" style={{ '--d': '60ms' }}>Exam &amp; Goals</div>
      <div className="ios-group is-clean anim-stagger" style={{ '--d': '70ms' }}>
        <button type="button" className="ios-row" onClick={onOpenExamSwitcher}>
          <span className="ios-icon-outline" aria-hidden="true">
            <GraduationCap size={19} weight="regular" />
          </span>
          <span className="ios-row-body">
            <span className="ios-row-title" style={{ display: 'block' }}>Active Exam</span>
            <span className="ios-row-value" style={{ display: 'block' }}>{exam.name}</span>
          </span>
          <span className="ios-row-trailing">
            <CaretRight size={15} weight="regular" />
          </span>
        </button>

        <button
          type="button"
          className="ios-row"
          id="btn-settings-exam-date"
          onClick={onOpenExamDateModal}
        >
          <span className="ios-icon-outline" aria-hidden="true">
            <CalendarCheck size={19} weight="regular" />
          </span>
          <span className="ios-row-body">
            <span className="ios-row-title" style={{ display: 'block' }}>Target Exam Date</span>
            <span className="ios-row-value tabular" style={{ display: 'block' }}>
              {formatShortDate(examDate)}
              {countdown ? ` · ${countdown.compact} left` : ' · Tap to set timer'}
            </span>
          </span>
          <span className="ios-row-trailing">
            <CaretRight size={15} weight="regular" />
          </span>
        </button>

        <div className="ios-row">
          <span className="ios-icon-outline" aria-hidden="true">
            <Target size={19} weight="regular" />
          </span>
          <span className="ios-row-body">
            <span className="ios-row-title" style={{ display: 'block' }}>Daily Goal</span>
            <span className="ios-row-value tabular" style={{ display: 'block' }}>{dailyGoal} questions / day</span>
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

      {/* Category 2: Appearance & Reading */}
      <div className="ios-section-title anim-stagger" style={{ '--d': '95ms' }}>Appearance &amp; Reading</div>
      <div className="ios-group is-clean anim-stagger" style={{ '--d': '105ms' }}>
        <div className="ios-row">
          <span className="ios-icon-outline" aria-hidden="true">
            <Sun size={19} weight="regular" />
          </span>
          <span className="ios-row-body">
            <span className="ios-row-title" style={{ display: 'block' }}>Theme</span>
            <span className="ios-row-value" style={{ display: 'block' }}>{THEME_LABELS[theme] || 'Warm Paper'}</span>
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
          <span className="ios-icon-outline" aria-hidden="true">
            <TextAa size={19} weight="regular" />
          </span>
          <span className="ios-row-body">
            <span className="ios-row-title" style={{ display: 'block' }}>Stem Font Size</span>
            <span className="ios-row-value tabular" style={{ display: 'block' }}>{stemSize.toFixed(1)} px</span>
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
          <span className="ios-icon-outline" aria-hidden="true">
            <Flask size={19} weight="regular" />
          </span>
          <span className="ios-row-body">
            <span className="ios-row-title" style={{ display: 'block' }}>Lab Units</span>
            <span className="ios-row-value" style={{ display: 'block' }}>
              {labUnit === 'si' ? 'SI (mmol/L)' : 'Conventional (mg/dL)'}
            </span>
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

      {/* Category 3: Study & Offline */}
      <div className="ios-section-title anim-stagger" style={{ '--d': '125ms' }}>Study &amp; Offline</div>
      <div className="ios-group is-clean anim-stagger" style={{ '--d': '135ms' }}>
        <div className="ios-row">
          <span className="ios-icon-outline" aria-hidden="true">
            <WifiSlash size={19} weight="regular" />
          </span>
          <span className="ios-row-body">
            <span className="ios-row-title" style={{ display: 'block' }}>Dead-Zone Offline Mode</span>
            <span className="ios-row-value" style={{ display: 'block' }}>
              {offlineMode ? 'On · Cached cases active' : 'Off · Live sync'}
            </span>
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
          <span className="ios-icon-outline" aria-hidden="true">
            <Waveform size={19} weight="regular" />
          </span>
          <span className="ios-row-body">
            <span className="ios-row-title" style={{ display: 'block' }}>Trim Lecture Silences</span>
            <span className="ios-row-value" style={{ display: 'block' }}>
              {trimSilences ? 'On · Faster pacing' : 'Off · Original audio'}
            </span>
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
          <span className="ios-icon-outline" aria-hidden="true">
            <BellRinging size={19} weight="regular" />
          </span>
          <span className="ios-row-body">
            <span className="ios-row-title" style={{ display: 'block' }}>Evening Study Reminder</span>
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

        <button
          type="button"
          className="ios-row"
          id="btn-install-pwa"
          onClick={onInstallPwa}
        >
          <span className="ios-icon-outline" aria-hidden="true">
            <DeviceMobile size={19} weight="regular" />
          </span>
          <span className="ios-row-body">
            <span className="ios-row-title" style={{ display: 'block' }}>Install App (PWA)</span>
            <span className="ios-row-value" style={{ display: 'block' }}>
              {pwaInstalled
                ? 'Active · Installed on device'
                : pwaPromptReady
                ? 'Ready · One-tap install'
                : 'Not installed · Add to Home Screen'}
            </span>
          </span>
          <span className="ios-row-trailing">
            <CaretRight size={15} weight="regular" />
          </span>
        </button>
      </div>

      {/* Category 4: Account & Data */}
      <div className="ios-section-title anim-stagger" style={{ '--d': '155ms' }}>Account &amp; Data</div>
      <div className="ios-group is-clean anim-stagger" style={{ '--d': '165ms' }}>
        <button type="button" className="ios-row" onClick={onResetCurrentExam}>
          <span className="ios-icon-outline is-danger" aria-hidden="true">
            <ArrowCounterClockwise size={19} weight="regular" />
          </span>
          <span className="ios-row-body">
            <span className="ios-row-title danger" style={{ display: 'block' }}>Reset {exam.shortName} Progress</span>
            <span className="ios-row-value" style={{ display: 'block' }}>Clears local demo answers for this exam</span>
          </span>
        </button>

        <button type="button" className="ios-row" id="btn-settings-logout" onClick={onLogout}>
          <span className="ios-icon-outline is-danger" aria-hidden="true">
            <SignOut size={19} weight="regular" />
          </span>
          <span className="ios-row-body">
            <span className="ios-row-title danger" style={{ display: 'block' }}>Log Out</span>
            <span className="ios-row-value" style={{ display: 'block' }}>Signed in as {doctorName}</span>
          </span>
        </button>
      </div>

      <div className="ios-section-footer">
        Warm Paper is set as the default reading look. Each exam stores its own countdown date and practice history separately.
      </div>
    </section>
  );
}
