import { useMemo, useRef, useState } from 'react';
import { CheckCircle, Lightning, Trophy, XCircle } from '@phosphor-icons/react';
import { AVATARS } from '../data/media.js';

export function CompArena({
  title,
  questions,
  scores,
  doctorName,
  doctorAvatar,
  compact = false,
  onCompleteScore,
}) {
  const [answers, setAnswers] = useState({});
  const firstPickRef = useRef(null);
  const [submitted, setSubmitted] = useState(false);

  const correctCount = useMemo(
    () => questions.filter((q) => answers[q.id] === q.correctIndex).length,
    [questions, answers]
  );

  const ranked = useMemo(
    () => [...scores].sort((a, b) => b.score - a.score || parseInt(a.time, 10) - parseInt(b.time, 10)),
    [scores]
  );

  const allPicked = questions.every((q) => answers[q.id] !== undefined);

  const handleFinish = () => {
    if (submitted) return;
    const secs = firstPickRef.current
      ? Math.max(12, Math.round((Date.now() - firstPickRef.current) / 1000))
      : 15;
    setSubmitted(true);
    onCompleteScore?.({
      name: `${doctorName} (You)`,
      avatar: doctorAvatar,
      score: correctCount,
      total: questions.length,
      time: `${secs}s`,
    });
  };

  return (
    <div className={`comp-arena ${compact ? 'is-compact' : ''}`}>
      <div className="comp-arena-head">
        <span className="comp-arena-badge">
          <Lightning size={12} weight="fill" />
          <span>{compact ? 'In-Chat Competition' : 'Live Competition'}</span>
        </span>
        <span className="tabular" style={{ fontSize: 10.5, fontWeight: 700, color: 'rgba(255,255,255,0.82)' }}>
          {questions.length} Qs
        </span>
      </div>
      <div className="comp-arena-title">{title}</div>

      <div className="comp-q-stack">
        {questions.map((q, qIdx) => {
          const picked = answers[q.id];
          return (
            <div key={q.id} className="comp-q-card">
              <div className="comp-q-stem">
                <span className="tabular" style={{ color: 'var(--accent)', fontWeight: 600, marginRight: 4 }}>
                  Q{qIdx + 1}.
                </span>
                {q.prompt}
              </div>
              <div className="comp-opt-grid">
                {q.options.map((opt, idx) => {
                  const isSelected = picked === idx;
                  const isCorrect = idx === q.correctIndex;
                  let cls = 'comp-opt';
                  if (submitted) {
                    if (isCorrect) cls += ' correct';
                    else if (isSelected) cls += ' wrong';
                  } else if (isSelected) {
                    cls += ' selected';
                  }
                  return (
                    <button
                      key={opt}
                      type="button"
                      className={cls}
                      disabled={submitted}
                      onClick={() => {
                        if (!firstPickRef.current) firstPickRef.current = Date.now();
                        setAnswers((prev) => ({ ...prev, [q.id]: idx }));
                      }}
                    >
                      <span>{opt}</span>
                      {submitted && isCorrect && <CheckCircle size={12} weight="fill" />}
                      {submitted && isSelected && !isCorrect && <XCircle size={12} weight="fill" />}
                    </button>
                  );
                })}
              </div>
              {submitted && (
                <div className="comp-q-exp">{q.explanation}</div>
              )}
            </div>
          );
        })}
      </div>

      {!submitted ? (
        <button
          type="button"
          className="btn-hero-white"
          style={{ width: '100%', justifyContent: 'center', marginTop: 8 }}
          disabled={!allPicked}
          onClick={handleFinish}
        >
          <Trophy size={13} weight="fill" />
          <span>{allPicked ? 'Submit & Post Score' : `Answer All ${questions.length} Qs to Score`}</span>
        </button>
      ) : (
        <div className="comp-score-banner">
          <Trophy size={14} weight="fill" />
          <span className="tabular">
            You scored <strong>{correctCount}/{questions.length}</strong> — added to live board!
          </span>
        </div>
      )}

      {/* Live Mini Leaderboard */}
      <div className="comp-board">
        <div className="comp-board-label">
          <Trophy size={11} weight="fill" />
          <span>Live Standings</span>
        </div>
        {ranked.slice(0, 5).map((row, idx) => (
          <div key={`${row.name}-${idx}`} className="comp-board-row">
            <span className="comp-rank tabular">{idx + 1}</span>
            <img
              className="comp-board-avatar"
              src={AVATARS[row.avatar] || AVATARS.dr1}
              alt={row.name}
            />
            <span className="comp-board-name">{row.name}</span>
            <span className="comp-board-score tabular">
              {row.score}/{row.total} · {row.time}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
