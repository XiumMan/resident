import { useRef } from 'react';
import {
  ArrowRight,
  Cards,
  Target,
  TrendUp,
  WarningCircle,
  WifiSlash,
} from '@phosphor-icons/react';

function getGreetingPrefix() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function formatTodayDate() {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }).format(new Date());
  } catch {
    return 'Today';
  }
}

export function TodayView({
  doctorName,
  exam,
  es,
  offlineMode,
  onStartPractice,
  onStartMock,
  onFlipRecall,
  onRateRecall,
}) {
  const recallRef = useRef(null);

  const submittedCount = Object.values(es.submitted).filter(Boolean).length;
  const practicedTotal = exam.todayDoneBase + submittedCount;
  const practicedPct = Math.min(100, Math.round((practicedTotal / exam.dailyGoal) * 100));

  const correctSubmitted = exam.questions.filter(
    (q) => es.submitted[q.id] && q.options.find((o) => o.id === es.selected[q.id])?.isCorrect
  ).length;
  const liveAccuracy =
    submittedCount > 0
      ? Math.round((correctSubmitted / submittedCount) * 100)
      : exam.weeklyAccuracy;

  const blindSpotQ = exam.questions.find(
    (q) =>
      es.submitted[q.id] &&
      es.confidence[q.id] === 'sure' &&
      !q.options.find((o) => o.id === es.selected[q.id])?.isCorrect
  );
  const blindSpotCount =
    exam.questions.filter(
      (q) =>
        es.submitted[q.id] &&
        es.confidence[q.id] === 'sure' &&
        !q.options.find((o) => o.id === es.selected[q.id])?.isCorrect
    ).length + (exam.defaultOwned ? 2 : 0);

  const card = es.recallCards[es.recallIndex % es.recallCards.length];

  const handleJumpRecall = () => {
    recallRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <section aria-label="Today dashboard">
      <div className="phead">
        <h1>{getGreetingPrefix()}, {doctorName}</h1>
        <p>{formatTodayDate()} · {exam.name} · {exam.examDateLabel}</p>
      </div>

      {offlineMode && (
        <div className="offline-banner">
          <WifiSlash size={16} weight="bold" />
          <span>Hospital Dead-Zone · Using cached {exam.shortName} cases &amp; labs offline</span>
        </div>
      )}

      {/* 3-Column Airy KPI Squircles */}
      <div className="stats-row">
        <div className="stat-card">
          <div className="stat-icon blue">
            <Target size={17} weight="duotone" />
          </div>
          <span className="stat-label">Practiced</span>
          <span className="stat-value">{practicedTotal}/{exam.dailyGoal}</span>
          <span className="stat-sub">Daily goal</span>
        </div>

        <div className="stat-card">
          <div className="stat-icon mint">
            <TrendUp size={17} weight="duotone" />
          </div>
          <span className="stat-label">Accuracy</span>
          <span className="stat-value">{liveAccuracy > 0 ? `${liveAccuracy}%` : '—'}</span>
          <span className="stat-sub">{submittedCount > 0 ? 'Live block' : 'This week'}</span>
        </div>

        <button type="button" className="stat-card" onClick={handleJumpRecall}>
          <div className="stat-icon amber">
            <Cards size={17} weight="duotone" />
          </div>
          <span className="stat-label">Recall</span>
          <span className="stat-value">{es.recallCards.length}</span>
          <span className="stat-sub">Cards due</span>
        </button>
      </div>

      {/* Single Vibrant Hero Squircle Card */}
      <div className="hero-card">
        <div className="hero-top">
          <span className="hero-eyebrow">{exam.name} · {exam.subtitle}</span>
          <span className="hero-pill-badge">{submittedCount}/{exam.questions.length}</span>
        </div>
        <h2 className="hero-title">{exam.continueTitle}</h2>
        <div className="hero-progress">
          <div className="hero-progress-fill" style={{ width: `${Math.max(12, practicedPct)}%` }} />
        </div>
        <div className="hero-actions">
          <button
            type="button"
            className="btn-hero-white"
            id="btn-resume-practice"
            onClick={() => onStartPractice(es.currentQIndex)}
          >
            <span>Resume Practice</span>
            <ArrowRight size={14} weight="bold" />
          </button>
          <div className="quick-pills">
            <button type="button" className="quick-pill" onClick={() => onStartPractice(0)}>
              5m Quick
            </button>
            <button type="button" className="quick-pill" onClick={() => onStartPractice(0)}>
              15m Mix
            </button>
            <button type="button" className="quick-pill" onClick={onStartMock}>
              Timed Mock
            </button>
          </div>
        </div>
      </div>

      {/* Compact Rapid Recall Squircle */}
      <div className="flashcard-shell" ref={recallRef} id="recall-card">
        <div className="flashcard-head">
          <span className="chip chip-accent">{card.tag}</span>
          <span className="mono" style={{ fontSize: 11, color: 'var(--ink-muted)' }}>
            {(es.recallIndex % es.recallCards.length) + 1}/{es.recallCards.length}
          </span>
        </div>
        <p className="flashcard-q">{card.q}</p>
        {es.recallFlipped && <div className="flashcard-a">{card.a}</div>}

        {es.recallFlipped ? (
          <div className="srs-actions">
            <button type="button" className="srs-btn again" onClick={() => onRateRecall('again')}>
              Again <span>10m</span>
            </button>
            <button type="button" className="srs-btn good" onClick={() => onRateRecall('good')}>
              Good <span>1d</span>
            </button>
            <button type="button" className="srs-btn easy" onClick={() => onRateRecall('easy')}>
              Easy <span>4d</span>
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="btn-secondary btn-sm"
            id="btn-reveal-recall"
            style={{ width: '100%' }}
            onClick={onFlipRecall}
          >
            Reveal Answer
          </button>
        )}
      </div>

      {blindSpotCount > 0 && (
        <button
          type="button"
          className="blindspot-link"
          id="btn-open-blindspot"
          onClick={() => {
            const idx = blindSpotQ ? exam.questions.findIndex((q) => q.id === blindSpotQ.id) : 0;
            onStartPractice(idx >= 0 ? idx : 0);
          }}
        >
          <span className="blindspot-link-left">
            <WarningCircle size={17} weight="fill" />
            <span>{blindSpotCount} &ldquo;Confident + Wrong&rdquo; blind spots to review</span>
          </span>
          <ArrowRight size={15} weight="bold" />
        </button>
      )}
    </section>
  );
}
