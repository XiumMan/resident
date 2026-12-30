import { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookmarkSimple,
  CheckCircle,
  Flask,
  ListChecks,
  PlayCircle,
  SlidersHorizontal,
  Timer,
  WarningCircle,
  X,
} from '@phosphor-icons/react';
import { RollNumber } from '../components/RollNumber.jsx';

export function PracticeHubView({
  exam,
  es,
  onLaunchPractice,
  onLaunchMockSim,
  onOpenLearn,
  onOpenLabs,
}) {
  const [filterType, setFilterType] = useState('all'); // 'all' | 'unanswered' | 'flagged' | 'high-yield'
  const [systemFilter, setSystemFilter] = useState('All');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [openAbove, setOpenAbove] = useState(false);
  const filterBtnRef = useRef(null);

  const activeFilterCount = (filterType !== 'all' ? 1 : 0) + (systemFilter !== 'All' ? 1 : 0);

  const toggleFiltersModal = () => {
    setFiltersOpen((prev) => {
      if (!prev) {
        const rect = filterBtnRef.current?.getBoundingClientRect();
        const spaceBelow = rect ? window.innerHeight - rect.bottom : 400;
        setOpenAbove(spaceBelow < 308);
      }
      return !prev;
    });
  };

  const systems = useMemo(
    () => ['All', ...new Set(exam.questions.map((q) => q.system))],
    [exam.questions]
  );

  const submittedCount = Object.values(es.submitted).filter(Boolean).length;
  const isLiveMock = es.mockView === 'sim-result';
  const mockChangedWrong = isLiveMock ? es.mockChangedFromCorrect : exam.mockBaseline.changedWrong;

  const matchingQuestions = useMemo(() => {
    return exam.questions.filter((q) => {
      if (systemFilter !== 'All' && q.system !== systemFilter) return false;
      if (filterType === 'unanswered' && es.submitted[q.id]) return false;
      if (filterType === 'flagged' && !es.flagged[q.id]) return false;
      if (filterType === 'high-yield' && q.difficulty !== 'High-Yield') return false;
      return true;
    });
  }, [exam.questions, systemFilter, filterType, es.submitted, es.flagged]);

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

  const resetFilters = () => {
    setFilterType('all');
    setSystemFilter('All');
  };

  return (
    <section aria-label="Resident lab practice and mock exams hub" id="lab-home-section" className="lab-home-section">
      <div className="lab-header-block anim-stagger" style={{ '--d': '0ms' }}>
        <div className="phead" style={{ marginBottom: 0 }}>
          <h1 className="lab-heading">
            Resident <span className="lab-word-accent">lab</span>
          </h1>
          <p>{exam.name} · Practice Q-Bank &amp; Mock Simulations</p>
        </div>

        <div className="lab-header-actions" id="lab-header-actions">
          <button
            type="button"
            id="btn-lab-top-practice"
            className="lab-mini-pill is-practice"
            onClick={() => onLaunchPractice(es.currentQIndex)}
            aria-label="Start Practice"
          >
            <ListChecks size={13} weight="bold" aria-hidden="true" />
            <span>Practice</span>
          </button>
          <button
            type="button"
            id="btn-lab-top-mocks"
            className="lab-mini-pill is-mocks"
            onClick={onLaunchMockSim}
            aria-label="Start Mock Exam"
          >
            <Timer size={13} weight="bold" aria-hidden="true" />
            <span>Mocks</span>
          </button>
          <button
            type="button"
            id="btn-lab-values"
            className="lab-mini-pill is-labs"
            onClick={onOpenLabs}
            aria-label="Lab Values"
          >
            <Flask size={13} weight="bold" aria-hidden="true" />
            <span>Lab Values</span>
          </button>
        </div>
      </div>

      {/* Last Practiced */}
      <div className="section-label anim-stagger" style={{ '--d': '30ms' }}>Last Practiced</div>
      <div className="hub-card anim-stagger" id="lab-last-practiced" style={{ '--d': '55ms' }}>
        <div className="last-prac-row">
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
              <span className="chip chip-accent">{lastQ.system}</span>
              <span className={`chip ${lastQDone ? (lastQCorrect ? 'chip-correct' : 'chip-danger') : 'chip-warning'}`}>
                {lastQDone
                  ? (lastQCorrect ? 'Correct' : 'Needs Review')
                  : (
                    <>
                      <span>In Progress · </span>
                      <RollNumber value={submittedCount} suffix={`/${exam.questions.length}`} />
                    </>
                  )}
              </span>
            </div>
            <div style={{ fontSize: 'var(--t-md)', fontWeight: 600, color: 'var(--ink)' }}>
              Q{lastQIndex + 1} · {lastQ.tags[0]}
            </div>
            <div style={{ fontSize: 'var(--t-sm)', color: 'var(--ink-muted)', marginTop: 4 }}>
              {lastQ.discipline} · {lastQ.difficulty} · <RollNumber value={submittedCount} suffix={`/${exam.questions.length} block solved`} />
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
      <div className="ios-group anim-stagger" id="lab-what-next" style={{ '--d': '135ms' }}>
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
          onClick={onLaunchMockSim}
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

      {/* Individual Case Drills with Glassmorphic Context Menu Filter Modal */}
      <div className="drill-filter-header-wrap">
        <div className="section-label-row" style={{ marginBottom: 0 }}>
          <div className="section-label" style={{ margin: 0 }}>Individual Case Drills</div>
          <div className="drill-filter-anchor">
            <button
              ref={filterBtnRef}
              type="button"
              id="btn-toggle-drill-filters"
              className={`drill-glass-filter-btn ${filtersOpen ? 'is-open' : ''}`}
              aria-haspopup="dialog"
              aria-expanded={filtersOpen}
              aria-controls="drill-filters-modal"
              onClick={toggleFiltersModal}
            >
              <SlidersHorizontal size={13} weight="regular" aria-hidden="true" />
              <span>{activeFilterCount > 0 ? `Filters · ${activeFilterCount}` : 'Filters'}</span>
            </button>

            {filtersOpen && (
              <>
                <div
                  className="drill-filters-backdrop"
                  id="drill-filters-backdrop"
                  aria-hidden="true"
                  onClick={() => setFiltersOpen(false)}
                />
                <div
                  id="drill-filters-modal"
                  role="dialog"
                  aria-label="Filter case drills"
                  className={`drill-filters-glass-modal ${openAbove ? 'is-above' : ''}`}
                >
                  <div className="drill-modal-head">
                    <span className="drill-modal-title">Filter cases</span>
                    <div className="drill-modal-head-actions">
                      {activeFilterCount > 0 && (
                        <button
                          type="button"
                          id="btn-reset-drill-filters"
                          className="drill-modal-reset"
                          onClick={resetFilters}
                        >
                          Reset
                        </button>
                      )}
                      <button
                        type="button"
                        className="drill-modal-close"
                        aria-label="Close filters"
                        onClick={() => setFiltersOpen(false)}
                      >
                        <X size={13} weight="bold" />
                      </button>
                    </div>
                  </div>

                  <div className="drill-modal-group-label">Status</div>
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

                  <div className="drill-modal-group-label">System</div>
                  <div className="lab-pills" style={{ marginBottom: 0 }}>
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
                    id="btn-apply-drill-filters"
                    className="drill-modal-apply"
                    onClick={() => setFiltersOpen(false)}
                  >
                    Show {matchingQuestions.length} {matchingQuestions.length === 1 ? 'case' : 'cases'}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        {activeFilterCount > 0 && (
          <div className="active-drill-filters" id="active-drill-filters" aria-label="Selected filters">
            {filterType !== 'all' && (
              <button
                type="button"
                className="selected-filter-pill"
                onClick={() => setFilterType('all')}
                aria-label={`Remove ${filterType} filter`}
              >
                <span>
                  {filterType === 'unanswered'
                    ? 'Unanswered'
                    : filterType === 'flagged'
                    ? 'Bookmarked'
                    : 'High-Yield'}
                </span>
                <X size={11} weight="bold" aria-hidden="true" />
              </button>
            )}
            {systemFilter !== 'All' && (
              <button
                type="button"
                className="selected-filter-pill"
                onClick={() => setSystemFilter('All')}
                aria-label={`Remove ${systemFilter} filter`}
              >
                <span>{systemFilter}</span>
                <X size={11} weight="bold" aria-hidden="true" />
              </button>
            )}
            <button
              type="button"
              className="selected-filter-clear"
              onClick={resetFilters}
            >
              Clear
            </button>
          </div>
        )}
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
