import { CheckCircle, LockSimple } from '@phosphor-icons/react';
import { EXAM_ORDER, EXAMS } from '../data/exams.js';

export function ExamSwitcherSheet({ activeExam, ownedExams, byExam, onSelectExam, onUnlockExam }) {
  const ownedIds = EXAM_ORDER.filter((id) => ownedExams.includes(id));
  const lockedIds = EXAM_ORDER.filter((id) => !ownedExams.includes(id));

  return (
    <div>
      <p style={{ margin: '0 0 12px', fontSize: 12.5, color: 'var(--ink-muted)', lineHeight: 1.45 }}>
        Each exam track keeps its own separate questions, flashcards, notes, mocks, and mastery progress.
      </p>

      <div className="section-label" style={{ marginTop: 4 }}>My Active Exams</div>
      {ownedIds.map((id) => {
        const exam = EXAMS[id];
        const es = byExam[id];
        const isCurrent = id === activeExam;
        const doneCount = es ? Object.values(es.submitted).filter(Boolean).length : 0;

        return (
          <div
            key={id}
            className={`exam-pack-card ${isCurrent ? 'is-active' : ''}`}
            id={`exam-pack-${id}`}
          >
            <div className="exam-pack-info">
              <div className="exam-pack-title-row">
                <span className="exam-dot" style={{ backgroundColor: exam.accent }} />
                <span>{exam.name}</span>
                {isCurrent && <CheckCircle size={15} weight="fill" style={{ color: 'var(--accent)' }} />}
              </div>
              <div className="exam-pack-sub">{exam.subtitle}</div>
              <div className="exam-pack-meta">
                <span className="mono">{doneCount}/{exam.questions.length} demo cases</span>
                <span>·</span>
                <span>{exam.examDateLabel}</span>
              </div>
            </div>
            <button
              type="button"
              id={`btn-select-exam-${id}`}
              className={isCurrent ? 'btn-secondary btn-sm' : 'btn-primary btn-sm'}
              onClick={() => onSelectExam(id)}
            >
              {isCurrent ? 'Active' : 'Practice'}
            </button>
          </div>
        );
      })}

      {lockedIds.length > 0 && (
        <>
          <div className="section-label">Add Exam Pack (Sold Separately)</div>
          {lockedIds.map((id) => {
            const exam = EXAMS[id];
            return (
              <div key={id} className="exam-pack-card" id={`exam-pack-${id}`}>
                <div className="exam-pack-info">
                  <div className="exam-pack-title-row">
                    <span className="exam-dot" style={{ backgroundColor: exam.accent }} />
                    <span>{exam.name}</span>
                    <LockSimple size={13} weight="bold" style={{ color: 'var(--ink-muted)' }} />
                  </div>
                  <div className="exam-pack-sub">{exam.packHighlights}</div>
                  <div className="exam-pack-meta">
                    <span className="chip">{exam.totalBankLabel}</span>
                    <span>{exam.period}</span>
                  </div>
                </div>
                <button
                  type="button"
                  id={`btn-unlock-exam-${id}`}
                  className="btn-primary btn-sm"
                  onClick={() => onUnlockExam(id)}
                >
                  Unlock · {exam.price}
                </button>
              </div>
            );
          })}
          <p style={{ margin: '8px 0 0', fontSize: 11, color: 'var(--ink-muted)' }}>
            Demo note: tapping Unlock activates that exam pack locally right away so you can test switching.
          </p>
        </>
      )}
    </div>
  );
}
