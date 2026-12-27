import { useMemo, useState } from 'react';
import { CalendarCheck, Clock } from '@phosphor-icons/react';
import { EXAMS } from '../data/exams.js';

function addDaysISO(days) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getTodayISO() {
  return addDaysISO(0);
}

function diffPreview(isoDate) {
  if (!isoDate) return null;
  const target = new Date(`${isoDate}T09:00:00`);
  const ms = target.getTime() - Date.now();
  if (Number.isNaN(ms)) return null;
  if (ms <= 0) return 'Exam day!';
  const totalHours = Math.floor(ms / (1000 * 60 * 60));
  const days = Math.floor(totalHours / 24);
  const hours = totalHours % 24;
  return `${days} ${days === 1 ? 'day' : 'days'} · ${hours} hrs remaining`;
}

const PRESETS = [30, 45, 60, 90];

export function ExamDateModal({
  exam,
  ownedExams,
  examDates,
  isInitialOnboarding,
  onSaveDate,
  onClose,
}) {
  const [selectedExamId, setSelectedExamId] = useState(exam.id);
  const [dateValue, setDateValue] = useState(
    () => examDates[exam.id] || addDaysISO(exam.daysLeft)
  );

  const minDate = useMemo(() => getTodayISO(), []);
  const preview = useMemo(() => diffPreview(dateValue), [dateValue]);

  const handleSelectExam = (id) => {
    setSelectedExamId(id);
    setDateValue(examDates[id] || addDaysISO(EXAMS[id].daysLeft));
  };

  return (
    <div
      className="exam-modal-backdrop"
      id="exam-date-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="exam-modal-title"
      onClick={(e) => {
        if (!isInitialOnboarding && e.target === e.currentTarget) onClose();
      }}
    >
      <div className="exam-modal-card">
        <div className="exam-modal-icon">
          <CalendarCheck size={21} weight="duotone" />
        </div>
        <h2 className="modal-title" id="exam-modal-title">When is your exam?</h2>
        <p className="modal-sub">
          Set your target date to keep a live countdown timer in your top bar. You can change it anytime in Settings.
        </p>

        {ownedExams.length > 1 && (
          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginBottom: 10 }}>
            {ownedExams.map((id) => (
              <button
                key={id}
                type="button"
                className={`chip ${selectedExamId === id ? 'chip-accent' : ''}`}
                style={{ cursor: 'pointer', border: selectedExamId === id ? '1px solid var(--accent)' : '1px solid var(--line)' }}
                onClick={() => handleSelectExam(id)}
              >
                <span className="exam-dot" style={{ backgroundColor: EXAMS[id].accent, width: 6, height: 6 }} />
                <span>{EXAMS[id].shortName}</span>
              </button>
            ))}
          </div>
        )}

        <label htmlFor="exam-date-input" className="section-label" style={{ display: 'block', margin: '0 0 5px' }}>
          {EXAMS[selectedExamId].name} Date
        </label>
        <input
          id="exam-date-input"
          type="date"
          className="date-input-field"
          min={minDate}
          value={dateValue}
          onChange={(e) => setDateValue(e.target.value)}
        />

        <div className="preset-row">
          {PRESETS.map((days) => {
            const presetISO = addDaysISO(days);
            const active = dateValue === presetISO;
            return (
              <button
                key={days}
                type="button"
                id={`btn-preset-${days}d`}
                className={`preset-pill ${active ? 'active' : ''}`}
                onClick={() => setDateValue(presetISO)}
              >
                +{days}d
              </button>
            );
          })}
        </div>

        <div className="countdown-preview">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <Clock size={14} weight="bold" />
            <span>Top bar countdown</span>
          </span>
          <span className="tabular">{preview || 'Pick a date'}</span>
        </div>

        <div className="exam-modal-actions">
          <button
            type="button"
            className="btn-secondary"
            id="btn-skip-exam-modal"
            onClick={onClose}
          >
            {isInitialOnboarding ? 'Skip for now' : 'Cancel'}
          </button>
          <button
            type="button"
            className="btn-primary"
            id="btn-save-exam-date"
            disabled={!dateValue}
            onClick={() => onSaveDate(selectedExamId, dateValue)}
          >
            {isInitialOnboarding ? 'Start Countdown' : 'Save Date'}
          </button>
        </div>
      </div>
    </div>
  );
}
