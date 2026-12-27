import { useCallback, useEffect, useRef, useState } from 'react';
import { BottomNav } from './components/BottomNav.jsx';
import { BottomSheet } from './components/BottomSheet.jsx';
import { ExamDateModal } from './components/ExamDateModal.jsx';
import { ExamSwitcherSheet } from './components/ExamSwitcherSheet.jsx';
import { LabsSheet } from './components/LabsSheet.jsx';
import { MediaViewer } from './components/MediaViewer.jsx';
import { ReaderSheet } from './components/ReaderSheet.jsx';
import { TopBar } from './components/TopBar.jsx';
import { EXAMS, GLOSSARY } from './data/exams.js';
import { LearnView } from './views/LearnView.jsx';
import { MasteryView } from './views/MasteryView.jsx';
import { MocksView } from './views/MocksView.jsx';
import { PracticeView } from './views/PracticeView.jsx';
import { ProfileView } from './views/ProfileView.jsx';
import { SettingsView } from './views/SettingsView.jsx';
import { TodayView } from './views/TodayView.jsx';

const STORAGE_KEY = 'resident_app_v4';

function loadPrefs() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) || {};
  } catch {
    return {};
  }
}

function getDoctorInitials(name) {
  const cleaned = String(name || 'Dr. Ahmed').trim();
  const withoutTitle = cleaned.replace(/^(dr\.?|prof\.?)\s+/i, '').trim();
  const parts = withoutTitle.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  if (/^(dr\.?)\s+/i.test(cleaned) && parts.length === 1) {
    return ('D' + parts[0][0]).toUpperCase();
  }
  return (withoutTitle.slice(0, 2) || 'DR').toUpperCase();
}

function computeCountdown(isoDate, nowMs) {
  if (!isoDate) return null;
  const target = new Date(`${isoDate}T09:00:00`).getTime();
  if (Number.isNaN(target)) return null;
  const diff = target - nowMs;
  if (diff <= 0) {
    return { days: 0, hours: 0, mins: 0, compact: 'Exam Day', minsLabel: '' };
  }
  const totalMins = Math.floor(diff / 60000);
  const days = Math.floor(totalMins / (60 * 24));
  const hours = Math.floor((totalMins % (60 * 24)) / 60);
  const mins = totalMins % 60;
  return {
    days,
    hours,
    mins,
    compact: days > 0 ? `${days}d ${hours}h` : `${hours}h ${mins}m`,
    minsLabel: days > 0 ? `${String(mins).padStart(2, '0')}m` : '',
  };
}

function createInitialExamState(examId) {
  const exam = EXAMS[examId];
  const highlights = {};
  const struck = {};
  const extraComments = {};
  exam.questions.forEach((q) => {
    highlights[q.id] = new Set(q.defaultHighlights || []);
    struck[q.id] = new Set();
    extraComments[q.id] = [];
  });

  const firstHmKey = Object.keys(exam.heatmap.notes)[0] || null;
  return {
    currentQIndex: 0,
    highlightMode: false,
    highlights,
    selected: {},
    struck,
    confidence: {},
    submitted: {},
    flagged: {},
    activeQaChip: {},
    savedPearls: {},
    votedComments: {},
    extraComments,
    qElapsedSec: 0,

    recallCards: [...exam.recallCards],
    recallIndex: 0,
    recallFlipped: false,

    activeChapterId: exam.lecture.chapters[0].id,
    videoPlaying: false,
    videoTimeSec: exam.lecture.chapters[0].time,
    videoSpeed: 1.25,
    trimSilences: true,
    audioOnly: false,
    buzzMode: false,
    inlineCheckPicked: null,

    mockView: 'forensics', // 'forensics' | 'sim' | 'sim-result'
    mockIndex: 0,
    mockAnswers: {},
    mockInitialAnswer: {},
    mockFlagged: {},
    mockChanges: 0,
    mockChangedFromCorrect: 0,
    mockEndTimeMs: null,

    selectedHmCell: firstHmKey,
  };
}

function createAllExamStates() {
  const map = {};
  Object.keys(EXAMS).forEach((id) => {
    map[id] = createInitialExamState(id);
  });
  return map;
}

export function App() {
  const saved = useRef(loadPrefs()).current;

  const [doctorName, setDoctorName] = useState(saved.doctorName || 'Dr. Ahmed');
  const [doctorRole, setDoctorRole] = useState(saved.doctorRole || 'Resident · Internal Medicine');
  const [doctorHospital, setDoctorHospital] = useState(saved.doctorHospital || 'IGMH');

  const [ownedExams, setOwnedExams] = useState(
    Array.isArray(saved.ownedExams) && saved.ownedExams.length > 0
      ? saved.ownedExams.filter((id) => EXAMS[id])
      : ['fcps1', 'mrcp1']
  );
  const [activeExamId, setActiveExamId] = useState(
    saved.activeExam && EXAMS[saved.activeExam] ? saved.activeExam : 'fcps1'
  );
  // Warm Paper is ALWAYS the default theme
  const [theme, setTheme] = useState(saved.theme || 'paper');
  const [offlineMode, setOfflineMode] = useState(Boolean(saved.offlineMode));
  const [reminderOn, setReminderOn] = useState(saved.reminderOn !== false);
  const [stemSize, setStemSize] = useState(saved.stemSize || 14.5);
  const [dailyGoals, setDailyGoals] = useState(saved.dailyGoals || {});
  const [examDates, setExamDates] = useState(saved.examDates || {});
  const [examModalCompleted, setExamModalCompleted] = useState(Boolean(saved.examModalCompleted));
  const [examModalOpen, setExamModalOpen] = useState(!saved.examModalCompleted);
  const [isInitialModal, setIsInitialModal] = useState(!saved.examModalCompleted);

  const [labUnit, setLabUnit] = useState(
    EXAMS[saved.activeExam && EXAMS[saved.activeExam] ? saved.activeExam : 'fcps1'].defaultLabUnit
  );

  const [activeTab, setActiveTab] = useState('today');
  const [lastMainTab, setLastMainTab] = useState('today');
  const [byExam, setByExam] = useState(createAllExamStates);
  const [sheet, setSheet] = useState(null); // { type, payload }
  const [viewerMedia, setViewerMedia] = useState(null);
  const [toast, setToast] = useState(null);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const toastTimer = useRef(null);

  const exam = EXAMS[activeExamId];
  const es = byExam[activeExamId];
  const dailyGoal = dailyGoals[activeExamId] || exam.dailyGoal;
  const countdown = computeCountdown(examDates[activeExamId], nowMs);
  const isMockSim = activeTab === 'mocks' && es.mockView === 'sim';
  const isAccountActive = activeTab === 'profile' || activeTab === 'settings';
  const currentMockQ = exam.questions[es.mockIndex] || exam.questions[0];
  const mockRemainingSec = es.mockEndTimeMs
    ? Math.max(0, Math.round((es.mockEndTimeMs - nowMs) / 1000))
    : 0;

  // Apply theme & stem size tokens
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute(
        'content',
        theme === 'night' ? '#0B1124' : theme === 'daylight' ? '#F4F7FC' : '#FAF6EE'
      );
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.style.setProperty('--stem-size', `${stemSize}px`);
  }, [stemSize]);

  // Persist user preferences
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          doctorName,
          doctorRole,
          doctorHospital,
          activeExam: activeExamId,
          ownedExams,
          theme,
          offlineMode,
          reminderOn,
          stemSize,
          dailyGoals,
          examDates,
          examModalCompleted,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [
    doctorName,
    doctorRole,
    doctorHospital,
    activeExamId,
    ownedExams,
    theme,
    offlineMode,
    reminderOn,
    stemSize,
    dailyGoals,
    examDates,
    examModalCompleted,
  ]);

  // Lock body scroll when modal sheet, exam modal, or media viewer is open
  useEffect(() => {
    document.body.style.overflow = sheet || viewerMedia || examModalOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [sheet, viewerMedia, examModalOpen]);

  // Escape closes overlays
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (viewerMedia) setViewerMedia(null);
        else if (examModalOpen) {
          setExamModalOpen(false);
          setExamModalCompleted(true);
          setIsInitialModal(false);
        } else if (sheet) setSheet(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [viewerMedia, examModalOpen, sheet]);

  const showToast = useCallback((msg) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2200);
  }, []);

  const updateExamState = useCallback(
    (updater, targetExamId = activeExamId) => {
      setByExam((prev) => ({
        ...prev,
        [targetExamId]: updater(prev[targetExamId]),
      }));
    },
    [activeExamId]
  );

  // Live 1-second timer for Practice, Learn video, Mock countdown, and TopBar exam countdown
  useEffect(() => {
    const timer = setInterval(() => {
      const currentNow = Date.now();
      setNowMs(currentNow);

      if (activeTab === 'practice') {
        const curQ = exam.questions[es.currentQIndex] || exam.questions[0];
        if (!es.submitted[curQ.id]) {
          updateExamState((prev) => ({ ...prev, qElapsedSec: prev.qElapsedSec + 1 }));
        }
      } else if (activeTab === 'learn' && es.videoPlaying) {
        updateExamState((prev) => {
          const inc = prev.videoSpeed * (prev.trimSilences ? 1.15 : 1);
          const nextTime = Math.min(exam.lecture.totalSeconds, prev.videoTimeSec + inc);
          let matched = exam.lecture.chapters[0].id;
          exam.lecture.chapters.forEach((ch) => {
            if (nextTime >= ch.time) matched = ch.id;
          });
          return {
            ...prev,
            videoTimeSec: nextTime,
            videoPlaying: nextTime < exam.lecture.totalSeconds,
            activeChapterId: matched,
          };
        });
      } else if (isMockSim && es.mockEndTimeMs) {
        const rem = Math.max(0, Math.round((es.mockEndTimeMs - currentNow) / 1000));
        if (rem === 0) {
          updateExamState((prev) => ({ ...prev, mockView: 'sim-result', mockEndTimeMs: null }));
        }
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [activeTab, exam, es.currentQIndex, es.submitted, es.videoPlaying, es.mockEndTimeMs, isMockSim, updateExamState]);

  const switchTab = (tab) => {
    if (tab !== 'learn' && es.videoPlaying) {
      updateExamState((prev) => ({ ...prev, videoPlaying: false }));
    }
    if (tab !== 'profile' && tab !== 'settings') {
      setLastMainTab(tab);
    }
    setSheet(null);
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const selectExam = (examId) => {
    if (es.videoPlaying) {
      updateExamState((prev) => ({ ...prev, videoPlaying: false }));
    }
    setActiveExamId(examId);
    setLabUnit(EXAMS[examId].defaultLabUnit);
    setSheet(null);
    window.scrollTo({ top: 0, behavior: 'instant' });
    showToast(`Switched to ${EXAMS[examId].name}`);
  };

  const unlockExam = (examId) => {
    setOwnedExams((prev) => (prev.includes(examId) ? prev : [...prev, examId]));
    setActiveExamId(examId);
    setLabUnit(EXAMS[examId].defaultLabUnit);
    setSheet(null);
    setLastMainTab('practice');
    setActiveTab('practice');
    window.scrollTo({ top: 0, behavior: 'instant' });
    showToast(`Unlocked ${EXAMS[examId].name} — ready to practice`);
  };

  const openExamDateModal = () => {
    setIsInitialModal(false);
    setExamModalOpen(true);
  };

  const handleSaveExamDate = (examId, isoDate) => {
    setExamDates((prev) => ({ ...prev, [examId]: isoDate }));
    setExamModalCompleted(true);
    setIsInitialModal(false);
    setExamModalOpen(false);
    showToast(`Countdown set for ${EXAMS[examId].shortName}`);
  };

  const handleCloseExamModal = () => {
    setExamModalCompleted(true);
    setIsInitialModal(false);
    setExamModalOpen(false);
  };

  const startMockSimulation = () => {
    updateExamState((prev) => ({
      ...prev,
      mockView: 'sim',
      mockIndex: 0,
      mockAnswers: {},
      mockInitialAnswer: {},
      mockFlagged: {},
      mockChanges: 0,
      mockChangedFromCorrect: 0,
      mockEndTimeMs: Date.now() + 6 * 60 * 1000,
    }));
    setLastMainTab('mocks');
    setActiveTab('mocks');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const finishMockSimulation = () => {
    updateExamState((prev) => ({ ...prev, mockView: 'sim-result', mockEndTimeMs: null }));
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleSavePearl = (q) => {
    if (es.savedPearls[q.id]) {
      showToast('Already in your Rapid Recall deck');
      return;
    }
    updateExamState((prev) => ({
      ...prev,
      savedPearls: { ...prev.savedPearls, [q.id]: true },
      recallCards: [{ id: `pearl-${q.id}`, ...q.pearl }, ...prev.recallCards],
      recallIndex: 0,
      recallFlipped: false,
    }));
    showToast('Saved pearl to Today → Rapid Recall');
  };

  const renderSheet = () => {
    if (!sheet) return null;

    if (sheet.type === 'exams') {
      return (
        <BottomSheet title="Switch or Add Exam" onClose={() => setSheet(null)}>
          <ExamSwitcherSheet
            activeExam={activeExamId}
            ownedExams={ownedExams}
            byExam={byExam}
            onSelectExam={selectExam}
            onUnlockExam={unlockExam}
          />
        </BottomSheet>
      );
    }

    if (sheet.type === 'labs') {
      return (
        <BottomSheet title="Reference Lab Values" onClose={() => setSheet(null)}>
          <LabsSheet labUnit={labUnit} onChangeUnit={setLabUnit} />
        </BottomSheet>
      );
    }

    if (sheet.type === 'reader') {
      return (
        <BottomSheet title="Reader & Display" onClose={() => setSheet(null)}>
          <ReaderSheet
            stemSize={stemSize}
            theme={theme}
            onChangeStemSize={setStemSize}
            onChangeTheme={setTheme}
          />
        </BottomSheet>
      );
    }

    if (sheet.type === 'peek') {
      const q = sheet.payload;
      const hlSet = es.highlights[q.id] || new Set(q.defaultHighlights || []);
      return (
        <BottomSheet title="Patient Vignette (Quick Peek)" onClose={() => setSheet(null)}>
          <div className="vitals-grid" style={{ marginBottom: 10 }}>
            {q.vitals.map((v) => (
              <div key={v.label} className="vital-cell">
                <div className="vital-label">{v.label}</div>
                <div className={`vital-val ${v.abnormal ? 'abnormal' : ''}`}>{v.value}</div>
              </div>
            ))}
          </div>
          <p style={{ fontSize: 13.5, lineHeight: 1.52, margin: '0 0 10px' }}>
            {q.stemClauses.map((c, idx) =>
              hlSet.has(idx) ? (
                <mark
                  key={idx}
                  style={{ background: 'var(--highlight-bg)', color: 'var(--highlight-ink)', borderRadius: 4, padding: '0 2px' }}
                >
                  {c}
                </mark>
              ) : (
                <span key={idx}>{c}</span>
              )
            )}
          </p>
          <p style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--accent)', margin: 0 }}>{q.leadIn}</p>
        </BottomSheet>
      );
    }

    if (sheet.type === 'concept') {
      const q = sheet.payload;
      const ch =
        exam.lecture.chapters.find((c) => c.id === q.linkedChapter.chapterId) ||
        exam.lecture.chapters[0];
      return (
        <BottomSheet title={q.linkedChapter.title} onClose={() => setSheet(null)}>
          <div className="concept-thumb">
            <img src={exam.lecture.thumbnail} alt={exam.lecture.title} />
          </div>
          <p
            className="note-prose"
            style={{ marginBottom: 12 }}
            dangerouslySetInnerHTML={{ __html: ch.html }}
          />
          <button
            type="button"
            className="btn-primary"
            style={{ width: '100%' }}
            onClick={() => {
              updateExamState((prev) => ({
                ...prev,
                activeChapterId: ch.id,
                videoTimeSec: ch.time,
                videoPlaying: true,
              }));
              setSheet(null);
              switchTab('learn');
            }}
          >
            Open Lecture at {ch.label}
          </button>
        </BottomSheet>
      );
    }

    if (sheet.type === 'glossary') {
      const entry = GLOSSARY[sheet.payload];
      if (!entry) return null;
      return (
        <BottomSheet title={entry.title} onClose={() => setSheet(null)}>
          <p style={{ fontSize: 13, lineHeight: 1.56, margin: 0, color: 'var(--ink-secondary)' }}>
            {entry.body}
          </p>
        </BottomSheet>
      );
    }

    return null;
  };

  return (
    <>
      <TopBar
        exam={exam}
        initials={getDoctorInitials(doctorName)}
        countdown={countdown}
        isAccountActive={isAccountActive}
        isMockSim={isMockSim}
        mockTimerSec={mockRemainingSec}
        mockFlagged={Boolean(es.mockFlagged[currentMockQ.id])}
        onHome={() => switchTab('today')}
        onOpenExamDateModal={openExamDateModal}
        onOpenExamSwitcher={() => setSheet({ type: 'exams' })}
        onOpenProfile={() => switchTab(activeTab === 'profile' ? 'settings' : 'profile')}
        onOpenLabs={() => setSheet({ type: 'labs' })}
        onToggleMockFlag={() =>
          updateExamState((prev) => ({
            ...prev,
            mockFlagged: {
              ...prev.mockFlagged,
              [currentMockQ.id]: !prev.mockFlagged[currentMockQ.id],
            },
          }))
        }
        onEndMock={finishMockSimulation}
      />

      <main className="app-main" id="app-main">
        {activeTab === 'today' && (
          <TodayView
            doctorName={doctorName}
            exam={exam}
            es={es}
            dailyGoal={dailyGoal}
            countdown={countdown}
            offlineMode={offlineMode}
            onStartPractice={(idx) => {
              updateExamState((prev) => ({ ...prev, currentQIndex: idx, qElapsedSec: 0 }));
              switchTab('practice');
            }}
            onOpenLearn={() => switchTab('learn')}
            onStartMock={startMockSimulation}
            onFlipRecall={() => updateExamState((prev) => ({ ...prev, recallFlipped: true }))}
            onRateRecall={(rating) => {
              showToast(
                rating === 'again'
                  ? 'Re-queued in 10 min'
                  : rating === 'good'
                  ? 'Scheduled for tomorrow'
                  : 'Scheduled in 4 days'
              );
              updateExamState((prev) => ({
                ...prev,
                recallIndex: (prev.recallIndex + 1) % prev.recallCards.length,
                recallFlipped: false,
              }));
            }}
          />
        )}

        {activeTab === 'practice' && (
          <PracticeView
            exam={exam}
            es={es}
            theme={theme}
            doctorName={doctorName}
            onUpdateExamState={updateExamState}
            onOpenLabs={() => setSheet({ type: 'labs' })}
            onOpenReader={() => setSheet({ type: 'reader' })}
            onOpenMedia={(media) => setViewerMedia(media)}
            onOpenPeekStem={(q) => setSheet({ type: 'peek', payload: q })}
            onOpenConcept={(q) => setSheet({ type: 'concept', payload: q })}
            onSavePearl={handleSavePearl}
            onGoMastery={() => switchTab('mastery')}
            showToast={showToast}
          />
        )}

        {activeTab === 'learn' && (
          <LearnView
            exam={exam}
            es={es}
            onUpdateExamState={updateExamState}
            onOpenGlossary={(term) => setSheet({ type: 'glossary', payload: term })}
            showToast={showToast}
          />
        )}

        {activeTab === 'mocks' && (
          <MocksView
            exam={exam}
            es={es}
            onStartMock={startMockSimulation}
            onFinishMock={finishMockSimulation}
            onUpdateExamState={updateExamState}
          />
        )}

        {activeTab === 'mastery' && (
          <MasteryView
            exam={exam}
            es={es}
            onSelectCell={(key) => updateExamState((prev) => ({ ...prev, selectedHmCell: key }))}
            onDrillQuestion={(targetQ) => {
              const idx = exam.questions.findIndex((q) => q.id === targetQ);
              updateExamState((prev) => ({
                ...prev,
                currentQIndex: idx >= 0 ? idx : 0,
                qElapsedSec: 0,
              }));
              switchTab('practice');
            }}
            showToast={showToast}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileView
            doctorName={doctorName}
            doctorRole={doctorRole}
            doctorHospital={doctorHospital}
            initials={getDoctorInitials(doctorName)}
            activeExamId={activeExamId}
            ownedExams={ownedExams}
            byExam={byExam}
            examDates={examDates}
            onSaveProfile={({ name, role, hospital }) => {
              setDoctorName(name);
              setDoctorRole(role);
              setDoctorHospital(hospital);
              showToast(`Profile updated for ${name}`);
            }}
            onBack={() => switchTab(lastMainTab)}
            onOpenSettings={() => switchTab('settings')}
            onSelectExam={selectExam}
            onOpenExamSwitcher={() => setSheet({ type: 'exams' })}
            onJumpTab={(t) => switchTab(t)}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            doctorName={doctorName}
            initials={getDoctorInitials(doctorName)}
            exam={exam}
            examDate={examDates[activeExamId]}
            countdown={countdown}
            dailyGoal={dailyGoal}
            theme={theme}
            stemSize={stemSize}
            labUnit={labUnit}
            offlineMode={offlineMode}
            trimSilences={es.trimSilences}
            reminderOn={reminderOn}
            onBack={() => switchTab(lastMainTab)}
            onOpenProfile={() => switchTab('profile')}
            onOpenExamSwitcher={() => setSheet({ type: 'exams' })}
            onOpenExamDateModal={openExamDateModal}
            onChangeDailyGoal={(g) => {
              setDailyGoals((prev) => ({ ...prev, [activeExamId]: g }));
              showToast(`Daily goal set to ${g} Qs`);
            }}
            onChangeTheme={setTheme}
            onChangeStemSize={setStemSize}
            onChangeLabUnit={setLabUnit}
            onToggleOffline={() => {
              setOfflineMode((prev) => {
                const next = !prev;
                showToast(next ? 'Offline ward mode enabled' : 'Back online');
                return next;
              });
            }}
            onToggleTrim={() =>
              updateExamState((prev) => {
                const next = !prev.trimSilences;
                showToast(next ? 'Silence trimming on' : 'Original lecture pacing');
                return { ...prev, trimSilences: next };
              })
            }
            onToggleReminder={() => {
              setReminderOn((prev) => {
                const next = !prev;
                showToast(next ? 'Evening reminder enabled' : 'Reminder paused');
                return next;
              });
            }}
            onResetCurrentExam={() => {
              setByExam((prev) => ({
                ...prev,
                [activeExamId]: createInitialExamState(activeExamId),
              }));
              showToast(`${exam.shortName} demo progress reset`);
            }}
          />
        )}
      </main>

      <BottomNav
        activeTab={isAccountActive ? '' : activeTab}
        hidden={isMockSim}
        onSelect={switchTab}
      />

      {examModalOpen && (
        <ExamDateModal
          exam={exam}
          ownedExams={ownedExams}
          examDates={examDates}
          isInitialOnboarding={isInitialModal}
          onSaveDate={handleSaveExamDate}
          onClose={handleCloseExamModal}
        />
      )}

      {renderSheet()}

      {viewerMedia && (
        <MediaViewer
          media={viewerMedia}
          theme={theme}
          onClose={() => setViewerMedia(null)}
        />
      )}

      {toast && (
        <div className="toast" id="toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </>
  );
}
