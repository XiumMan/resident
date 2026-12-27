import { ArrowLeft, ArrowRight } from '@phosphor-icons/react';

export function MocksView({ exam, es, onFinishMock, onUpdateExamState }) {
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

      <div className="card" style={{ marginBottom: 10 }}>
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
          <ArrowLeft size={13} weight="bold" />
          <span>Prev</span>
        </button>
        {es.mockIndex < exam.questions.length - 1 ? (
          <button
            type="button"
            className="btn-primary"
            onClick={() => onUpdateExamState((prev) => ({ ...prev, mockIndex: prev.mockIndex + 1 }))}
          >
            <span>Next Item</span>
            <ArrowRight size={13} weight="bold" />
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
