import { ArrowRight, UsersThree } from '@phosphor-icons/react';
import { RollNumber } from '../components/RollNumber.jsx';
import { AVATARS } from '../data/media.js';

export function MasteryView({ exam, es, embedded = false, onSelectCell, onDrillQuestion, showToast }) {
  const hm = exam.heatmap;
  const firstNoteKey = Object.keys(hm.notes)[0];
  const selectedKey = es.selectedHmCell && hm.notes[es.selectedHmCell]
    ? es.selectedHmCell
    : firstNoteKey || `${hm.disciplines[0]}-${hm.systems[0]}`;

  const selectedNote = hm.notes[selectedKey] || {
    weakest: 'Review high-yield clinical stems in this intersection',
    due: 2,
    targetQ: exam.questions[0].id,
  };

  let sureWrong = exam.defaultOwned ? 2 : 0;
  let sureRight = exam.defaultOwned ? 14 : 0;
  let guessRight = exam.defaultOwned ? 5 : 0;
  let guessWrong = exam.defaultOwned ? 4 : 0;

  exam.questions.forEach((q) => {
    if (!es.submitted[q.id]) return;
    const ok = !!q.options.find((o) => o.id === es.selected[q.id])?.isCorrect;
    const cf = es.confidence[q.id] || '50-50';
    if (cf === 'sure' && !ok) sureWrong += 1;
    else if (cf === 'sure' && ok) sureRight += 1;
    else if (ok) guessRight += 1;
    else guessWrong += 1;
  });

  return (
    <section aria-label="Mastery analytics and study pod" id="profile-mastery-panel">
      {embedded ? (
        <div className="screen-header-row" style={{ marginBottom: 8 }}>
          <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--ink-secondary)' }}>
            {exam.name} readiness &amp; weak spots
          </span>
          <span className="chip chip-correct tabular">
            {exam.weeklyAccuracy > 0 ? <RollNumber value={exam.weeklyAccuracy} suffix="% Avg" /> : 'New Pack'}
          </span>
        </div>
      ) : (
        <div className="screen-header-row anim-stagger" style={{ '--d': '0ms' }}>
          <div className="phead" style={{ marginBottom: 0 }}>
            <h1>Mastery</h1>
            <p>{exam.name} readiness &amp; weak spots</p>
          </div>
          <span className="chip chip-correct tabular">
            {exam.weeklyAccuracy > 0 ? <RollNumber value={exam.weeklyAccuracy} suffix="% Avg" /> : 'New Pack'}
          </span>
        </div>
      )}

      <div className="section-label anim-stagger" style={{ '--d': '30ms' }}>Discipline × Organ System</div>
      <div className="card anim-stagger" style={{ padding: 11, '--d': '45ms' }}>
        <table className="heatmap-table" aria-label="Mastery percentage by discipline and organ system">
          <thead>
            <tr>
              <th className="row-head" />
              {hm.systems.map((sys) => (
                <th key={sys}>{sys}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {hm.disciplines.map((disc) => (
              <tr key={disc}>
                <th className="row-head">{disc}</th>
                {hm.systems.map((sys, idx) => {
                  const val = hm.values[disc][idx];
                  const cls = val < 60 ? 'hm-low' : val < 75 ? 'hm-mid' : 'hm-high';
                  const key = `${disc}-${sys}`;
                  return (
                    <td key={key}>
                      <button
                        type="button"
                        className={`hm-cell ${cls} ${selectedKey === key ? 'selected' : ''}`}
                        onClick={() => onSelectCell(key)}
                      >
                        {val}%
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>

        <div
          className="card-subtle"
          style={{ marginTop: 7, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}
        >
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 11.5, fontWeight: 700 }}>{selectedKey.replace('-', ' × ')}</div>
            <div style={{ fontSize: 11, color: 'var(--ink-muted)', marginTop: 2 }}>{selectedNote.weakest}</div>
          </div>
          <button
            type="button"
            className="btn-primary btn-sm"
            onClick={() => onDrillQuestion(selectedNote.targetQ)}
          >
            <span>Drill {selectedNote.due}</span>
            <ArrowRight size={12} weight="bold" />
          </button>
        </div>
      </div>

      <div className="section-label anim-stagger" style={{ '--d': '75ms' }}>Confidence vs. Accuracy</div>
      <div className="quad-grid anim-stagger" style={{ '--d': '90ms' }}>
        <div className="quad-cell danger">
          <div className="quad-count" style={{ color: 'var(--danger)' }}>
            <RollNumber value={sureWrong} />
          </div>
          <div className="quad-title">Confident + Wrong</div>
          <div className="quad-desc">Priority blind spots</div>
        </div>
        <div className="quad-cell">
          <div className="quad-count" style={{ color: 'var(--correct)' }}>
            <RollNumber value={sureRight} />
          </div>
          <div className="quad-title">Confident + Right</div>
          <div className="quad-desc">Exam-ready mastery</div>
        </div>
        <div className="quad-cell">
          <div className="quad-count" style={{ color: 'var(--warning)' }}>
            <RollNumber value={guessRight} />
          </div>
          <div className="quad-title">Guessed + Right</div>
          <div className="quad-desc">Fragile knowledge</div>
        </div>
        <div className="quad-cell">
          <div className="quad-count" style={{ color: 'var(--ink-muted)' }}>
            <RollNumber value={guessWrong} />
          </div>
          <div className="quad-title">Uncertain + Wrong</div>
          <div className="quad-desc">Review Smart Notes</div>
        </div>
      </div>

      <div className="section-label anim-stagger" style={{ '--d': '110ms' }}>Study Pod · {exam.pod.name}</div>
      <div className="card anim-stagger" style={{ '--d': '120ms' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8, gap: 8 }}>
          <span style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--ink-muted)', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <UsersThree size={14} weight="bold" />
            <span>Weekly goal: {exam.pod.weeklyGoal}</span>
          </span>
          <button
            type="button"
            className="btn-primary btn-sm"
            onClick={() => showToast(`Shared "${exam.pod.challengeText}" to ${exam.pod.name}`)}
          >
            Challenge
          </button>
        </div>

        {exam.pod.members.map((m) => {
          const avSrc = AVATARS[m.avatar || 'dr2'] || AVATARS.dr2;
          return (
            <div key={m.name} className="pod-member">
              <div className="pod-avatar">
                <img className="avatar-img" src={avSrc} alt={m.name} />
              </div>
              <div className="pod-info">
                <div className="pod-name">{m.name}</div>
                <div className="pod-status">{m.role} · {m.progress}</div>
                <div className="progress-track" style={{ marginTop: 4, height: 4 }}>
                  <div className="progress-fill" style={{ width: `${m.pct}%` }} />
                </div>
              </div>
              <span className="tabular" style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--ink-secondary)' }}>
                <RollNumber value={m.pct} suffix="%" />
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
