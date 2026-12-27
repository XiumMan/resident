import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookmarkSimple,
  CheckCircle,
  Flask,
  Play,
  PlayCircle,
  Target,
  Timer,
  TrendUp,
  WarningCircle,
} from '@phosphor-icons/react';

export function PracticeHubView({
  exam,
  es,
  dailyGoal,
  hubSection,
  onChangeHubSection,
  onLaunchPractice,
  onLaunchMockSim,
  onOpenLearn,
  onOpenLabs,
}) {
  const carouselRef = useRef(null);
  const practiceCardRef = useRef(null);
  const mocksCardRef = useRef(null);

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

  // Sync horizontal carousel position when parent switches hubSection (e.g. returning from mock sim)
  useEffect(() => {
    const track = carouselRef.current;
    const target = hubSection === 'mocks' ? mocksCardRef.current : practiceCardRef.current;
    if (!track || !target) return;
    track.scrollTo({ left: target.offsetLeft - track.offsetLeft, behavior: 'auto' });
  }, [hubSection]);

  const handleCarouselScroll = () => {
    const track = carouselRef.current;
    if (!track || !mocksCardRef.current) return;
    const threshold = mocksCardRef.current.offsetWidth * 0.42;
    const next = track.scrollLeft > threshold ? 'mocks' : 'practice';
    if (next !== hubSection) onChangeHubSection(next);
  };

  const scrollToSlide = (section) => {
    onChangeHubSection(section);
    const track = carouselRef.current;
    const target = section === 'mocks' ? mocksCardRef.current : practiceCardRef.current;
    if (track && target) {
      track.scrollTo({ left: target.offsetLeft - track.offsetLeft, behavior: 'smooth' });
    }
  };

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
    if (sessionMode === 'timed') {
      onLaunchMockSim();
      return;
    }
    const target = matchingQuestions[0] || exam.questions[0];
    const idx = exam.questions.findIndex((q) => q.id === target.id);
    onLaunchPractice(idx >= 0 ? idx : 0);
  };

  // Last Practiced vignette calculation
  const lastQIndex = useMemo(() => {
    for (let i = exam.questions.length - 1; i >= 0; i -= 1) {
      if (es.submitted[exam.questions[i].id]) return i;
    }
    return es.currentQIndex || 0;
  }, [exam.questions, es.submitted, es.currentQIndex]);
  const lastQ = exam.questions[lastQIndex] || exam.questions[0];
  const lastQDone = Boolean(es.submitted[lastQ.id]);
  const lastQCorrect = lastQDone && lastQ.options.find((o) => o.id === es.selected[lastQ.id])?.isCorrect;
  const blockPct = Math.round((submittedCount / exam.questions.length) * 100);

  // Weakest heatmap cell for "What to Do Next"
  const weakestCell = useMemo(() => {
    const entries = Object.entries(exam.heatmap.notes || {});
    if (entries.length === 0) return null;
    const [key, note] = entries[0];
    return { label: key.replace('-', ' × '), ...note };
  }, [exam.heatmap.notes]);

  return (
    <section aria-label="the Lab practice and mock exams hub">
      <div className="screen-header-row anim-stagger" style={{ '--d': '0ms' }}>
        <div className="phead" style={{ marginBottom: 0 }}>
          <h1>the Lab</h1>
          <p>{exam.name} · Practice Q-Bank &amp; Mock Simulations</p>
        </div>
        <button type="button" id="btn-lab-values" className="btn-secondary btn-sm" onClick={onOpenLabs}>
          <Flask size={13} weight="bold" />
          <span>Lab Values</span>
        </button>
      </div>

      {/* Frosted 3-Stat Summary Strip */}
      <div className="stats-row anim-stagger" style={{ '--d': '35ms' }}>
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

      {/* Synced Carousel Mode Pill Indicator */}
      <div className="carousel-indicator-bar anim-stagger" style={{ '--d': '60ms' }}>
        <button
          type="button"
          id="carousel-pill-practice"
          className={`carousel-pill ${hubSection === 'practice' ? 'active' : ''}`}
          onClick={() => scrollToSlide('practice')}
        >
          <span className="carousel-num">01</span>
          <span>Practice Mode</span>
        </button>
        <button
          type="button"
          id="carousel-pill-mocks"
          className={`carousel-pill ${hubSection === 'mocks' ? 'active' : ''}`}
          onClick={() => scrollToSlide('mocks')}
        >
          <span className="carousel-num">02</span>
          <span>Mock Exams</span>
        </button>
      </div>

      {/* Horizontal Scroll-Snap Mode Carousel */}
      <div className="lab-carousel-wrap anim-stagger" style={{ '--d': '85ms' }}>
        <div
          className="lab-carousel-track"
          id="lab-mode-carousel"
          ref={carouselRef}
          onScroll={handleCarouselScroll}
        >
          {/* Card 1: Practice Mode (Oxford Sapphire) */}
          <article
            ref={practiceCardRef}
            id="carousel-card-practice"
            className="lab-mode-card mode-practice"
          >
            <div className="mode-card-top">
              <span className="mode-card-eyebrow">Practice Mode · {exam.shortName}</span>
              <span className="mode-card-badge tabular">{matchingQuestions.length} ready</span>
            </div>
            <h2 className="mode-card-title">Practice Clinical Vignettes</h2>
            <p className="mode-card-sub">
              Instant explanations, vitals highlighting, peer threads &amp; recall cards.
            </p>

            <div className="mode-chip-row">
              <button
                type="button"
                className={`mode-chip ${sessionMode === 'tutor' ? 'active' : ''}`}
                onClick={() => setSessionMode('tutor')}
              >
                Tutor Mode
              </button>
              <button
                type="button"
                className={`mode-chip ${sessionMode === 'timed' ? 'active' : ''}`}
                onClick={() => setSessionMode('timed')}
              >
                Timed Block
              </button>
              {systems.slice(0, 4).map((sys) => (
                <button
                  key={sys}
                  type="button"
                  className={`mode-chip ${systemFilter === sys ? 'active' : ''}`}
                  onClick={() => setSystemFilter(sys)}
                >
                  {sys}
                </button>
              ))}
            </div>

            <div className="mode-card-actions">
              <button
                type="button"
                id="btn-launch-practice"
                className="btn-hero-white"
                onClick={handleStartConfigured}
              >
                <span>
                  {sessionMode === 'timed'
                    ? 'Start Timed Block'
                    : `Start Practice (${matchingQuestions.length || exam.questions.length})`}
                </span>
                <ArrowRight size={13} weight="bold" />
              </button>
              <button
                type="button"
                className="btn-hero-ghost"
                onClick={() => scrollToSlide('mocks')}
              >
                Mock Exams →
              </button>
            </div>
          </article>

          {/* Card 2: Timed Mock Exams (Clinical Slate-Teal) */}
          <article
            ref={mocksCardRef}
            id="carousel-card-mocks"
            className="lab-mode-card mode-mocks"
          >
            <div className="mode-card-top">
              <span className="mode-card-eyebrow">Timed Simulation · {exam.shortName}</span>
              <span className="mode-card-badge">
                {mockScore >= 70 ? 'Pass Projection' : mockScore > 0 ? 'Needs Review' : 'Ready'}
              </span>
            </div>
            <h2 className="mode-card-title">Timed Mock Simulations</h2>
            <p className="mode-card-sub">
              Strict exam-day pacing with no explanations until you finish the block.
            </p>

            <div className="mode-forensics-row">
              <div className="mode-forensic-cell">
                <strong className="tabular">{mockChangedWrong} of {mockChangedTotal}</strong>
                <span>Changed C → W</span>
              </div>
              <div className="mode-forensic-cell">
                <strong className="tabular">{mockPacing}</strong>
                <span>{isLiveMock ? 'Completed' : 'Spent >2m & missed'}</span>
              </div>
            </div>

            <div className="mode-card-actions">
              <button
                type="button"
                id="btn-launch-mock-sim"
                className="btn-hero-white"
                style={{ color: '#123542' }}
                onClick={onLaunchMockSim}
              >
                <Play size={12} weight="fill" />
                <span>Start 6m Timed Mock</span>
              </button>
              <button
                type="button"
                className="btn-hero-ghost"
                onClick={onLaunchMockSim}
              >
                Full {exam.shortName} Paper
              </button>
            </div>
          </article>
        </div>
      </div>

      {/* Last Practiced */}
      <div className="section-label" style={{ marginTop: 14 }}>Last Practiced</div>
      <div className="hub-card anim-stagger" id="lab-last-practiced" style={{ '--d': '110ms' }}>
        <div className="last-prac-row">
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap', marginBottom: 4 }}>
              <span className="chip chip-accent">{lastQ.system}</span>
              <span className={`chip ${lastQDone ? (lastQCorrect ? 'chip-correct' : 'chip-danger') : 'chip-warning'}`}>
                {lastQDone
                  ? (lastQCorrect ? 'Correct' : 'Needs Review')
                  : `In Progress · ${submittedCount}/${exam.questions.length}`}
              </span>
            </div>
            <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--ink)' }}>
              Q{lastQIndex + 1} · {lastQ.tags[0]}
            </div>
            <div style={{ fontSize: 11, color: 'var(--ink-muted)', marginTop: 2 }}>
              {lastQ.discipline} · {lastQ.difficulty} · {submittedCount}/{exam.questions.length} block solved
            </div>
            <div className="last-prac-bar">
              <div className="progress-fill" style={{ width: `${Math.max(blockPct, submittedCount > 0 ? 18 : 8)}%` }} />
            </div>
          </div>
          <button
            type="button"
            id="btn-resume-last"
            className="btn-primary btn-sm"
            onClick={() => {
              const nextIdx = lastQDone && lastQIndex + 1 < exam.questions.length ? lastQIndex + 1 : lastQIndex;
              onLaunchPractice(nextIdx);
            }}
          >
            <span>{lastQDone ? 'Next' : 'Resume'}</span>
            <ArrowRight size={12} weight="bold" />
          </button>
        </div>
      </div>

      {/* What to Do Next */}
      <div className="section-label">What to Do Next</div>
      <div className="ios-group anim-stagger" id="lab-what-next" style={{ '--d': '135ms', marginBottom: 12 }}>
        <button
          type="button"
          className="ios-row"
          onClick={() => {
            const idx = weakestCell ? exam.questions.findIndex((q) => q.id === weakestCell.targetQ) : 0;
            onLaunchPractice(idx >= 0 ? idx : 0);
          }}
        >
          <span className="ios-icon bg-coral">
            <WarningCircle size={15} weight="fill" />
          </span>
          <span className="ios-row-body">
            <span className="ios-row-title" style={{ display: 'block' }}>
              {weakestCell ? `Drill Weak Spot · ${weakestCell.label}` : 'Drill High-Yield Missed Vignettes'}
            </span>
            <span className="ios-row-sub" style={{ display: 'block' }}>
              {weakestCell ? `${weakestCell.weakest} · ${weakestCell.due} targeted` : 'Target your lowest-accuracy organ systems'}
            </span>
          </span>
          <span className="ios-row-trailing">
            <span className="focus-btn-inline">Drill</span>
          </span>
        </button>

        <button
          type="button"
          className="ios-row"
          onClick={() => scrollToSlide('mocks')}
        >
          <span className="ios-icon bg-teal">
            <Timer size={15} weight="fill" />
          </span>
          <span className="ios-row-body">
            <span className="ios-row-title" style={{ display: 'block' }}>Run Strict Timed Mock Block</span>
            <span className="ios-row-sub" style={{ display: 'block' }}>
              Audit pacing &amp; avoid second-guessing traps ({mockChangedWrong} C→W)
            </span>
          </span>
          <span className="ios-row-trailing">
            <span className="focus-btn-inline">Mock</span>
          </span>
        </button>

        <button
          type="button"
          className="ios-row"
          onClick={onOpenLearn}
        >
          <span className="ios-icon bg-blue">
            <PlayCircle size={15} weight="fill" />
          </span>
          <span className="ios-row-body">
            <span className="ios-row-title" style={{ display: 'block' }}>Watch Synced Micro-Lecture</span>
            <span className="ios-row-sub" style={{ display: 'block' }}>
              {exam.lecture.title} · smart notes &amp; recall check
            </span>
          </span>
          <span className="ios-row-trailing">
            <span className="focus-btn-inline">Watch</span>
          </span>
        </button>
      </div>

      {/* Individual Case Drills with Filter Chips */}
      <div className="section-label">Individual Case Drills</div>
      <div className="chip-row" style={{ marginBottom: 8 }}>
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

      <div>
        {matchingQuestions.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 16 }}>
            <p style={{ margin: 0, fontSize: 12, color: 'var(--ink-muted)' }}>
              No vignettes match this filter yet.
            </p>
          </div>
        ) : (
          matchingQuestions.map((q) => {
            const idx = exam.questions.findIndex((item) => item.id === q.id);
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
          })
        )}
      </div>
    </section>
  );
}
