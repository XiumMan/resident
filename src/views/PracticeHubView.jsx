import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookmarkSimple,
  CheckCircle,
  Flask,
  Play,
  SlidersHorizontal,
  Target,
  Timer,
  TrendUp,
} from '@phosphor-icons/react';

export function PracticeHubView({
  exam,
  es,
  dailyGoal,
  hubSection,
  onChangeHubSection,
  onLaunchPractice,
  onLaunchMockSim,
  onOpenLabs,
}) {
  const [sessionMode, setSessionMode] = useState('tutor'); // 'tutor' | 'timed'
  const [filterType, setFilterType] = useState('all'); // 'all' | 'unanswered' | 'flagged' | 'high-yield'
  const [systemFilter, setSystemFilter] = useState('All');

  const systems = useMemo(
    () => ['All', ...new Set(exam.questions.map((q) => q.system))],
    [exam.questions]
  );

  const submittedCount = Object.values(es.submitted).filter(Boolean).length;
  const practicedTotal = exam.todayDoneBase + submittedCount;

  const correctSubmitted = exam.questions.filter(
    (q) => es.submitted[q.id] && q.options.find((o) => o.id === es.selected[q.id])?.isCorrect
  ).length;
  const liveAccuracy =
    submittedCount > 0 ? Math.round((correctSubmitted / submittedCount) * 100) : exam.weeklyAccuracy;

  const isLiveMock = es.mockView === 'sim-result';
  const base = exam.mockBaseline;
  let mockScore = base.scorePct;
  let mockChangedTotal = base.totalChanged;
  let mockChangedWrong = base.changedWrong;
  let mockPacing = base.pacingLabel;

  if (isLiveMock) {
    const mockCorrect = exam.questions.filter(
      (q) => q.options.find((o) => o.id === es.mockAnswers[q.id])?.isCorrect
    ).length;
    mockScore = Math.round((mockCorrect / exam.questions.length) * 100);
    mockChangedTotal = es.mockChanges;
    mockChangedWrong = es.mockChangedFromCorrect;
    mockPacing = `${Object.keys(es.mockAnswers).length}/${exam.questions.length} done`;
  }

  const matchingQuestions = useMemo(() => {
    return exam.questions.filter((q) => {
      if (systemFilter !== 'All' && q.system !== systemFilter) return false;
      if (filterType === 'unanswered' && es.submitted[q.id]) return false;
      if (filterType === 'flagged' && !es.flagged[q.id]) return false;
      if (filterType === 'high-yield' && q.difficulty !== 'High-Yield') return false;
      return true;
    });
  }, [exam.questions, systemFilter, filterType, es.submitted, es.flagged]);

  const handleStartConfigured = () => {
    if (sessionMode === 'timed' && hubSection === 'practice') {
      onLaunchMockSim();
      return;
    }
    const target = matchingQuestions[0] || exam.questions[0];
    const idx = exam.questions.findIndex((q) => q.id === target.id);
    onLaunchPractice(idx >= 0 ? idx : 0);
  };

  return (
    <section aria-label="Practice and mock exams menu">
      <div className="screen-header-row anim-stagger" style={{ '--d': '0ms' }}>
        <div className="phead" style={{ marginBottom: 0 }}>
          <h1>Practice &amp; Mocks</h1>
          <p>{exam.name} · Choose a session or timed simulation</p>
        </div>
        <button type="button" className="btn-secondary btn-sm" onClick={onOpenLabs}>
          <Flask size={13} weight="bold" />
          <span>Labs</span>
        </button>
      </div>

      {/* 3-Stat Summary Strip */}
      <div className="stats-row anim-stagger" style={{ '--d': '40ms' }}>
        <div className="stat-card">
          <div className="stat-icon blue">
            <Target size={15} weight="duotone" />
          </div>
          <span className="stat-label">Q-Bank</span>
          <span className="stat-value">{practicedTotal}/{dailyGoal}</span>
          <span className="stat-sub">Today&apos;s goal</span>
        </div>
        <div className="stat-card">
          <div className="stat-icon mint">
            <TrendUp size={15} weight="duotone" />
          </div>
          <span className="stat-label">Accuracy</span>
          <span className="stat-value">{liveAccuracy > 0 ? `${liveAccuracy}%` : '—'}</span>
          <span className="stat-sub">{submittedCount > 0 ? 'Live block' : 'Tutor avg'}</span>
        </div>
        <div className="stat-card">
          <div className="stat-icon amber">
            <Timer size={15} weight="duotone" />
          </div>
          <span className="stat-label">Mock Score</span>
          <span className="stat-value">{mockScore > 0 || isLiveMock ? `${mockScore}%` : '—'}</span>
          <span className="stat-sub">{isLiveMock ? 'Latest sim' : 'Baseline'}</span>
        </div>
      </div>

      {/* Combined Practice / Mocks Switcher */}
      <div className="seg-switch anim-stagger" style={{ '--d': '70ms' }}>
        <button
          type="button"
          id="hub-tab-practice"
          className={`seg-btn ${hubSection === 'practice' ? 'active' : ''}`}
          onClick={() => onChangeHubSection('practice')}
        >
          Practice Q-Bank
        </button>
        <button
          type="button"
          id="hub-tab-mocks"
          className={`seg-btn ${hubSection === 'mocks' ? 'active' : ''}`}
          onClick={() => onChangeHubSection('mocks')}
        >
          Mock Exams
        </button>
      </div>

      {hubSection === 'practice' ? (
        <div className="anim-stagger" style={{ '--d': '100ms' }}>
          <div className="hub-card">
            <div className="card-head-row">
              <h2 className="card-head-title">
                <SlidersHorizontal size={14} weight="bold" style={{ color: 'var(--accent)' }} />
                <span>Build Practice Session</span>
              </h2>
              <span className="chip chip-accent tabular">{matchingQuestions.length} ready</span>
            </div>

            <div className="hub-group-label">Mode</div>
            <div className="chip-row">
              <button
                type="button"
                className={`qa-chip ${sessionMode === 'tutor' ? 'active' : ''}`}
                onClick={() => setSessionMode('tutor')}
              >
                Tutor Mode
              </button>
              <button
                type="button"
                className={`qa-chip ${sessionMode === 'timed' ? 'active' : ''}`}
                onClick={() => setSessionMode('timed')}
              >
                Timed Block
              </button>
            </div>

            <div className="hub-group-label">Case Filter</div>
            <div className="chip-row">
              {[
                { id: 'all', label: `All (${exam.questions.length})` },
                { id: 'unanswered', label: 'Unanswered' },
                { id: 'flagged', label: 'Bookmarked' },
                { id: 'high-yield', label: 'High-Yield' },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className={`qa-chip ${filterType === f.id ? 'active' : ''}`}
                  onClick={() => setFilterType(f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="hub-group-label">Organ System</div>
            <div className="chip-row" style={{ marginBottom: 12 }}>
              {systems.map((sys) => (
                <button
                  key={sys}
                  type="button"
                  className={`qa-chip ${systemFilter === sys ? 'active' : ''}`}
                  onClick={() => setSystemFilter(sys)}
                >
                  {sys}
                </button>
              ))}
            </div>

            <button
              type="button"
              id="btn-launch-practice"
              className="btn-primary"
              style={{ width: '100%' }}
              onClick={handleStartConfigured}
            >
              <span>
                {sessionMode === 'timed'
                  ? 'Start Timed Session'
                  : `Start Practice (${matchingQuestions.length || exam.questions.length} ${
                      (matchingQuestions.length || exam.questions.length) === 1 ? 'case' : 'cases'
                    })`}
              </span>
              <ArrowRight size={14} weight="bold" />
            </button>
          </div>

          <div className="section-label">Individual Case Drills</div>
          <div>
            {exam.questions.map((q, idx) => {
              const done = Boolean(es.submitted[q.id]);
              const ok = done && q.options.find((o) => o.id === es.selected[q.id])?.isCorrect;
              const flagged = Boolean(es.flagged[q.id]);
              return (
                <button
                  key={q.id}
                  type="button"
                  className="topic-drill-row"
                  onClick={() => onLaunchPractice(idx)}
                >
                  <div style={{ minWidth: 0 }}>
                    <div className="topic-drill-title">
                      Q{idx + 1} · {q.tags[0]} {q.media ? `(${q.media.type === 'ecg' ? 'ECG' : 'CXR'})` : ''}
                    </div>
                    <div className="topic-drill-meta">{q.system} · {q.discipline} · {q.difficulty}</div>
                  </div>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, flexShrink: 0 }}>
                    {flagged && <BookmarkSimple size={14} weight="fill" style={{ color: 'var(--warning)' }} />}
                    {done ? (
                      <span className={`chip ${ok ? 'chip-correct' : 'chip-danger'}`}>
                        <CheckCircle size={11} weight="fill" />
                        <span>{ok ? 'Correct' : 'Review'}</span>
                      </span>
                    ) : (
                      <span className="focus-btn-inline">Start</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="anim-stagger" style={{ '--d': '100ms' }}>
          <div className="hub-card">
            <div className="score-hero">
              <div>
                <div className="section-label" style={{ margin: 0 }}>
                  {isLiveMock ? 'Latest Completed Mock' : base.title}
                </div>
                <div className="score-big">{mockScore > 0 || isLiveMock ? `${mockScore}%` : '—'}</div>
              </div>
              <span className={`chip ${mockScore >= 70 ? 'chip-correct' : mockScore > 0 ? 'chip-warning' : 'chip-accent'}`}>
                {mockScore >= 70 ? 'Pass Projection' : mockScore > 0 ? 'Needs Review' : 'Ready'}
              </span>
            </div>
            <p style={{ margin: '3px 0 0', fontSize: 11.5, color: 'var(--ink-muted)' }}>
              {isLiveMock ? 'Scored using continuous wall-clock timing.' : base.percentile}
            </p>
            <div className="forensic-grid">
              <div className="forensic-stat">
                <div className={`forensic-val ${mockChangedWrong > 0 ? 'bad' : 'good'}`}>
                  {mockChangedWrong} of {mockChangedTotal}
                </div>
                <div className="forensic-label">Changes went Correct → Wrong</div>
              </div>
              <div className="forensic-stat">
                <div className="forensic-val warn">{mockPacing}</div>
                <div className="forensic-label">
                  {isLiveMock ? 'Answered before End' : 'Spent >2m & missed'}
                </div>
              </div>
            </div>
          </div>

          <div className="section-label">Available Mock Simulations</div>
          <div className="hub-card">
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10, marginBottom: 10 }}>
              <div>
                <div style={{ fontSize: 13.5, fontWeight: 700 }}>{exam.questions.length}-Item Rapid Strict Block</div>
                <div style={{ fontSize: 11.5, color: 'var(--ink-muted)', marginTop: 2 }}>
                  6 min · No explanations · Navigator Grid · Live timer
                </div>
              </div>
              <span className="chip chip-accent">Live</span>
            </div>
            <button
              type="button"
              id="btn-launch-mock-sim"
              className="btn-primary"
              style={{ width: '100%' }}
              onClick={onLaunchMockSim}
            >
              <Play size={13} weight="fill" />
              <span>Start Timed Mock</span>
            </button>
          </div>

          <div className="hub-card">
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10, marginBottom: 10 }}>
              <div>
                <div style={{ fontSize: 13.5, fontWeight: 700 }}>Full {exam.shortName} Paper 1</div>
                <div style={{ fontSize: 11.5, color: 'var(--ink-muted)', marginTop: 2 }}>
                  50 items · 60 min · Exam-day conditions
                </div>
              </div>
              <span className="chip">Preview</span>
            </div>
            <button
              type="button"
              className="btn-secondary"
              style={{ width: '100%' }}
              onClick={onLaunchMockSim}
            >
              Launch Sample Block
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
