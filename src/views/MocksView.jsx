import { ArrowLeft, ArrowRight, Play } from '@phosphor-icons/react';

export function MocksView({ exam, es, onStartMock, onFinishMock, onUpdateExamState }) {
  if (es.mockView === 'sim') {
    const q = exam.questions[es.mockIndex] || exam.questions[0];
    const picked = es.mockAnswers[q.id];

    const pickMockOpt = (optId) => {
      onUpdateExamState((prev) => {
        const prevAns = prev.mockAnswers[q.id];
        const nextInit = { ...prev.mockInitialAnswer };
        let nextChanges = prev.mockChanges;
        let nextChangedWrong = prev.mockChangedFromCorrect;

        if (!nextInit[q.id]) {
          nextInit[q.id] = optId;
        } else if (prevAns && prevAns !== optId) {
          nextChanges += 1;
          const prevOk = q.options.find((o) => o.id === prevAns)?.isCorrect;
          const nextOk = q.options.find((o) => o.id === optId)?.isCorrect;
          if (prevOk && !nextOk) nextChangedWrong += 1;
        }

        return {
          ...prev,
          mockInitialAnswer: nextInit,
          mockAnswers: { ...prev.mockAnswers, [q.id]: optId },
          mockChanges: nextChanges,
          mockChangedFromCorrect: nextChangedWrong,
        };
      });
    };

    return (
      <section aria-label="Strict mock exam simulation">
        <div className="section-label" style={{ marginTop: 0 }}>
          Strict Simulation · Item {es.mockIndex + 1} of {exam.questions.length}
        </div>

        <div className="card" style={{ marginBottom: 12 }}>
          <p className="q-stem" style={{ marginBottom: 10 }}>{q.stemClauses.join('')}</p>
          <p className="q-leadin" style={{ marginBottom: 0 }}>{q.leadIn}</p>
        </div>

        <div className="options-list">
          {q.options.map((opt) => (
            <div key={opt.id} className={`option-row ${picked === opt.id ? 'selected' : ''}`}>
              <button
                type="button"
                className="option-main"
                onClick={() => pickMockOpt(opt.id)}
              >
                <span className="option-letter">{opt.id}</span>
                <span className="option-text">{opt.text}</span>
              </button>
            </div>
          ))}
        </div>

        <div className="section-label">Question Navigator</div>
        <div className="nav-grid">
          {exam.questions.map((item, idx) => {
            let cls = 'nav-q-btn';
            if (idx === es.mockIndex) cls += ' current';
            if (es.mockAnswers[item.id]) cls += ' answered';
            if (es.mockFlagged[item.id]) cls += ' flagged';
            return (
              <button
                key={item.id}
                type="button"
                className={cls}
                onClick={() => onUpdateExamState((prev) => ({ ...prev, mockIndex: idx }))}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>

        <div className="exam-bottombar">
          <button
            type="button"
            className="btn-secondary"
            disabled={es.mockIndex === 0}
            onClick={() => onUpdateExamState((prev) => ({ ...prev, mockIndex: Math.max(0, prev.mockIndex - 1) }))}
          >
            <ArrowLeft size={14} weight="bold" />
            <span>Prev</span>
          </button>
          {es.mockIndex < exam.questions.length - 1 ? (
            <button
              type="button"
              className="btn-primary"
              onClick={() => onUpdateExamState((prev) => ({ ...prev, mockIndex: prev.mockIndex + 1 }))}
            >
              <span>Next Item</span>
              <ArrowRight size={14} weight="bold" />
            </button>
          ) : (
            <button type="button" className="btn-primary" onClick={onFinishMock}>
              End &amp; Score Block
            </button>
          )}
        </div>
      </section>
    );
  }

  const isLiveResult = es.mockView === 'sim-result';
  const base = exam.mockBaseline;
  let scorePct = base.scorePct;
  let totalChanged = base.totalChanged;
  let changedWrong = base.changedWrong;
  let pacingLabel = base.pacingLabel;

  if (isLiveResult) {
    const correctCount = exam.questions.filter(
      (q) => q.options.find((o) => o.id === es.mockAnswers[q.id])?.isCorrect
    ).length;
    scorePct = Math.round((correctCount / exam.questions.length) * 100);
    totalChanged = es.mockChanges;
    changedWrong = es.mockChangedFromCorrect;
    pacingLabel = `${Object.keys(es.mockAnswers).length}/${exam.questions.length} done`;
  }

  return (
    <section aria-label="Mock exams and forensics">
      <div className="phead">
        <h1>Mock Exams</h1>
        <p>{exam.name} · Behavioral forensics &amp; strict timed blocks</p>
      </div>

      <div className="seg-switch">
        <button type="button" className="seg-btn active">Results &amp; Forensics</button>
        <button type="button" className="seg-btn" onClick={onStartMock}>Strict Exam Sim</button>
      </div>

      <div className="card">
        <div className="score-hero">
          <div>
            <div className="section-label" style={{ margin: 0 }}>
              {isLiveResult ? 'Your Completed Block' : base.title}
            </div>
            <div className="score-big">{scorePct > 0 || isLiveResult ? `${scorePct}%` : '—'}</div>
          </div>
          <span className={`chip ${scorePct >= 70 ? 'chip-correct' : scorePct > 0 ? 'chip-warning' : 'chip-accent'}`}>
            {scorePct >= 70 ? 'Pass Projection' : scorePct > 0 ? 'Needs Review' : 'Ready'}
          </span>
        </div>
        <p style={{ margin: '4px 0 0', fontSize: 12.5, color: 'var(--ink-muted)' }}>
          {isLiveResult ? 'Scored using continuous wall-clock timing.' : base.percentile}
        </p>

        <div className="forensic-grid">
          <div className="forensic-stat">
            <div className={`forensic-val ${changedWrong > 0 ? 'bad' : 'good'}`}>
              {changedWrong} of {totalChanged}
            </div>
            <div className="forensic-label">Changes went Correct → Wrong</div>
          </div>
          <div className="forensic-stat">
            <div className="forensic-val warn">{pacingLabel}</div>
            <div className="forensic-label">
              {isLiveResult ? 'Items answered before End' : 'Spent >2m & missed'}
            </div>
          </div>
        </div>
      </div>

      <div className="section-label">Start Timed Simulation</div>
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10, marginBottom: 12 }}>
          <div>
            <div style={{ fontSize: 14.5, fontWeight: 700 }}>{exam.questions.length}-Item Strict Block</div>
            <div style={{ fontSize: 12, color: 'var(--ink-muted)', marginTop: 2 }}>
              6 min · No explanations · Navigator Grid · Live countdown
            </div>
          </div>
          <span className="chip chip-accent">Live</span>
        </div>
        <button type="button" className="btn-primary" style={{ width: '100%' }} onClick={onStartMock}>
          <Play size={14} weight="fill" />
          <span>Start Strict Simulation</span>
        </button>
      </div>
    </section>
  );
}
