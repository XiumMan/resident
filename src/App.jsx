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
import { SHORT_COURSES } from './data/coursesData.js';
import {
  COMP_QUESTION_TEMPLATES,
  INITIAL_FORUM_CHATS,
  INITIAL_FORUM_POSTS,
  INITIAL_STANDALONE_COMPS,
} from './data/forumData.js';
import { INITIAL_LIBRARY_NOTES, LIBRARY_BOOKS, buildStructuredNoteFromPlain } from './data/libraryData.js';
import { AVATARS } from './data/media.js';
import { ChatView } from './views/ChatView.jsx';
import { ForumView } from './views/ForumView.jsx';
import { LibraryView } from './views/LibraryView.jsx';
import { MasteryView } from './views/MasteryView.jsx';
import { MocksView } from './views/MocksView.jsx';
import { PracticeHubView } from './views/PracticeHubView.jsx';
import { PracticeView } from './views/PracticeView.jsx';
import { ProfileView } from './views/ProfileView.jsx';
import { SettingsView } from './views/SettingsView.jsx';
import { TodayView } from './views/TodayView.jsx';

const STORAGE_KEY = 'resident_app_v8';

const EXAM_DEFAULT_COURSE = {
  fcps1: 'course-rv-shock',
  mrcp1: 'course-mrcp-acute',
  usmle2: 'course-step2-traps',
  plab1: 'course-ukmla-nice',
};

function createAllCourseStates() {
  const map = {};
  SHORT_COURSES.forEach((c) => {
    map[c.id] = {
      activeChapterId: c.chapters[0]?.id || '',
      videoPlaying: false,
      videoTimeSec: c.chapters[0]?.time || 0,
      videoSpeed: 1.25,
      trimSilences: true,
      audioOnly: false,
      buzzMode: false,
      inlineCheckPicked: null,
    };
  });
  return map;
}

function loadPrefs() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) || {};
    const v7 = localStorage.getItem('resident_app_v7');
    if (v7) return JSON.parse(v7) || {};
    const prevRaw = localStorage.getItem('resident_app_v6');
    if (prevRaw) {
      const prev = JSON.parse(prevRaw) || {};
      delete prev.labNotes;
      return prev;
    }
    return {};
  } catch {
    return {};
  }
}

function getInitialRouteFromQuery() {
  try {
    const tab = new URLSearchParams(window.location.search).get('tab');
    if (tab === 'chat') return { activeTab: 'chat', labSubTab: 'arena' };
    if (tab === 'forum') return { activeTab: 'lab', labSubTab: 'forum' };
    if (tab === 'lab') return { activeTab: 'lab', labSubTab: 'arena' };
    if (tab === 'library') return { activeTab: 'library', labSubTab: 'arena' };
  } catch {
    // ignore
  }
  return { activeTab: 'today', labSubTab: 'arena' };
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

    mockView: 'forensics',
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

const DEFAULT_OWNED_BOOKS = LIBRARY_BOOKS.filter((b) => b.owned).map((b) => b.id);

export function App() {
  const saved = useRef(loadPrefs()).current;

  const [doctorName, setDoctorName] = useState(saved.doctorName || 'Dr. Ahmed');
  const [doctorRole, setDoctorRole] = useState(saved.doctorRole || 'Resident · Internal Medicine');
  const [doctorHospital, setDoctorHospital] = useState(saved.doctorHospital || 'IGMH');
  const [doctorAvatar, setDoctorAvatar] = useState(
    saved.doctorAvatar && AVATARS[saved.doctorAvatar] ? saved.doctorAvatar : 'dr1'
  );

  const [ownedExams, setOwnedExams] = useState(
    Array.isArray(saved.ownedExams) && saved.ownedExams.length > 0
      ? saved.ownedExams.filter((id) => EXAMS[id])
      : ['fcps1', 'mrcp1']
  );
  const [activeExamId, setActiveExamId] = useState(
    saved.activeExam && EXAMS[saved.activeExam] ? saved.activeExam : 'fcps1'
  );
  const [theme, setTheme] = useState(saved.theme || 'paper');
  const [offlineMode, setOfflineMode] = useState(Boolean(saved.offlineMode));
  const [reminderOn, setReminderOn] = useState(saved.reminderOn !== false);
  const [stemSize, setStemSize] = useState(saved.stemSize || 14.5);
  const [dailyGoals, setDailyGoals] = useState(saved.dailyGoals || {});
  const [examDates, setExamDates] = useState(saved.examDates || {});
  const [examModalCompleted, setExamModalCompleted] = useState(Boolean(saved.examModalCompleted));
  const [examModalOpen, setExamModalOpen] = useState(!saved.examModalCompleted);
  const [isInitialModal, setIsInitialModal] = useState(!saved.examModalCompleted);

  const [labNotes, setLabNotes] = useState(
    Array.isArray(saved.labNotes) ? saved.labNotes : INITIAL_LIBRARY_NOTES
  );
  const [ownedBookIds, setOwnedBookIds] = useState(
    Array.isArray(saved.ownedBookIds) && saved.ownedBookIds.length > 0
      ? saved.ownedBookIds
      : DEFAULT_OWNED_BOOKS
  );
  const [bookVotes, setBookVotes] = useState(saved.bookVotes || {});
  const [libraryRoute, setLibraryRoute] = useState({ view: 'home', tab: 'books' });

  const [labUnit, setLabUnit] = useState(
    EXAMS[saved.activeExam && EXAMS[saved.activeExam] ? saved.activeExam : 'fcps1'].defaultLabUnit
  );

  const initRoute = useRef(getInitialRouteFromQuery()).current;
  const [activeTab, setActiveTab] = useState(initRoute.activeTab);
  const [lastMainTab, setLastMainTab] = useState(initRoute.activeTab);
  const [lastNonChatTab, setLastNonChatTab] = useState(
    initRoute.activeTab === 'chat' ? 'today' : initRoute.activeTab
  );
  const [activeChatRoom, setActiveChatRoom] = useState(null);
  const [courseStates, setCourseStates] = useState(createAllCourseStates);
  const [practiceStage, setPracticeStage] = useState('hub'); // 'hub' | 'question' | 'mock-sim'
  const [hubSection, setHubSection] = useState('practice'); // 'practice' | 'mocks'
  const [labSubTab, setLabSubTab] = useState(initRoute.labSubTab); // 'arena' | 'forum'
  const [forumFocus, setForumFocus] = useState(null);

  const [forumPosts, setForumPosts] = useState(
    Array.isArray(saved.forumPosts) && saved.forumPosts.length > 0 ? saved.forumPosts : INITIAL_FORUM_POSTS
  );
  const [forumChats, setForumChats] = useState(
    Array.isArray(saved.forumChats) && saved.forumChats.length > 0 ? saved.forumChats : INITIAL_FORUM_CHATS
  );
  const [forumComps, setForumComps] = useState(
    Array.isArray(saved.forumComps) && saved.forumComps.length > 0 ? saved.forumComps : INITIAL_STANDALONE_COMPS
  );
  const [upvotedPosts, setUpvotedPosts] = useState(saved.upvotedPosts || {});

  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [pwaInstalled, setPwaInstalled] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia?.('(display-mode: standalone)').matches
  );

  const [byExam, setByExam] = useState(createAllExamStates);
  const [sheet, setSheet] = useState(null);
  const [viewerMedia, setViewerMedia] = useState(null);
  const [toast, setToast] = useState(null);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const toastTimer = useRef(null);

  const exam = EXAMS[activeExamId];
  const es = byExam[activeExamId];
  const dailyGoal = dailyGoals[activeExamId] || exam.dailyGoal;
  const countdown = computeCountdown(examDates[activeExamId], nowMs);
  const isMockSim = activeTab === 'lab' && practiceStage === 'mock-sim';
  const isChatFullScreen = activeTab === 'chat';
  const isAccountActive = activeTab === 'profile' || activeTab === 'settings';
  const unreadChatCount = forumChats.reduce((sum, c) => sum + (c.unread || 0), 0);
  const currentMockQ = exam.questions[es.mockIndex] || exam.questions[0];
  const mockRemainingSec = es.mockEndTimeMs
    ? Math.max(0, Math.round((es.mockEndTimeMs - nowMs) / 1000))
    : 0;
  const activeAvatarSrc = AVATARS[doctorAvatar] || AVATARS.dr1;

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

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          doctorName,
          doctorRole,
          doctorHospital,
          doctorAvatar,
          activeExam: activeExamId,
          ownedExams,
          theme,
          offlineMode,
          reminderOn,
          stemSize,
          dailyGoals,
          examDates,
          examModalCompleted,
          labNotes,
          ownedBookIds,
          bookVotes,
          forumPosts,
          forumChats,
          forumComps,
          upvotedPosts,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [
    doctorName,
    doctorRole,
    doctorHospital,
    doctorAvatar,
    activeExamId,
    ownedExams,
    theme,
    offlineMode,
    reminderOn,
    stemSize,
    dailyGoals,
    examDates,
    examModalCompleted,
    labNotes,
    ownedBookIds,
    bookVotes,
    forumPosts,
    forumChats,
    forumComps,
    upvotedPosts,
  ]);

  useEffect(() => {
    document.body.style.overflow = sheet || viewerMedia || examModalOpen || isChatFullScreen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [sheet, viewerMedia, examModalOpen, isChatFullScreen]);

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

  useEffect(() => {
    const onPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    const onInstalled = () => {
      setDeferredPrompt(null);
      setPwaInstalled(true);
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const handleInstallPwa = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const res = await deferredPrompt.userChoice.catch(() => null);
      if (res?.outcome === 'accepted') {
        setPwaInstalled(true);
        setDeferredPrompt(null);
        showToast('the Resident installed!');
        return;
      }
      setDeferredPrompt(null);
    }
    setSheet({ type: 'pwa-install' });
  };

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

  const updateCourseState = useCallback((courseId, updater) => {
    setCourseStates((prev) => ({
      ...prev,
      [courseId]: updater(prev[courseId] || {}),
    }));
  }, []);

  const pauseAllVideos = useCallback(() => {
    setCourseStates((prev) => {
      let changed = false;
      const next = { ...prev };
      Object.keys(next).forEach((id) => {
        if (next[id]?.videoPlaying) {
          next[id] = { ...next[id], videoPlaying: false };
          changed = true;
        }
      });
      return changed ? next : prev;
    });
  }, []);

  const activeCourseId =
    activeTab === 'library' && libraryRoute.view === 'course'
      ? libraryRoute.courseId || EXAM_DEFAULT_COURSE[activeExamId] || SHORT_COURSES[0].id
      : null;
  const activeCoursePlaying = activeCourseId ? Boolean(courseStates[activeCourseId]?.videoPlaying) : false;

  useEffect(() => {
    const timer = setInterval(() => {
      const currentNow = Date.now();
      setNowMs(currentNow);

      if (activeTab === 'lab' && practiceStage === 'question') {
        const curQ = exam.questions[es.currentQIndex] || exam.questions[0];
        if (!es.submitted[curQ.id]) {
          updateExamState((prev) => ({ ...prev, qElapsedSec: prev.qElapsedSec + 1 }));
        }
      } else if (activeCourseId && activeCoursePlaying) {
        const courseObj = SHORT_COURSES.find((c) => c.id === activeCourseId);
        if (courseObj) {
          updateCourseState(activeCourseId, (prev) => {
            const inc = (prev.videoSpeed || 1.25) * (prev.trimSilences ? 1.15 : 1);
            const nextTime = Math.min(courseObj.totalSeconds, (prev.videoTimeSec || 0) + inc);
            let matched = courseObj.chapters[0]?.id || '';
            courseObj.chapters.forEach((ch) => {
              if (nextTime >= ch.time) matched = ch.id;
            });
            return {
              ...prev,
              videoTimeSec: nextTime,
              videoPlaying: nextTime < courseObj.totalSeconds,
              activeChapterId: matched,
            };
          });
        }
      } else if (isMockSim && es.mockEndTimeMs) {
        const rem = Math.max(0, Math.round((es.mockEndTimeMs - currentNow) / 1000));
        if (rem === 0) {
          updateExamState((prev) => ({ ...prev, mockView: 'sim-result', mockEndTimeMs: null }));
          setPracticeStage('hub');
          setHubSection('mocks');
        }
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [
    activeTab,
    practiceStage,
    exam,
    es.currentQIndex,
    es.submitted,
    es.mockEndTimeMs,
    isMockSim,
    activeCourseId,
    activeCoursePlaying,
    updateExamState,
    updateCourseState,
  ]);

  const handleMarkChatRead = useCallback((chatId) => {
    setForumChats((prev) =>
      prev.map((c) => (c.id === chatId && c.unread > 0 ? { ...c, unread: 0 } : c))
    );
  }, []);

  const switchTab = (tab) => {
    pauseAllVideos();
    if (tab === 'chat') {
      if (activeTab !== 'chat' && activeTab !== 'profile' && activeTab !== 'settings') {
        setLastNonChatTab(activeTab);
      }
      setActiveChatRoom(null);
      setSheet(null);
      setActiveTab('chat');
      return;
    }
    if (tab === 'lab') {
      // Never load a question automatically — always open the Lab Practice & Mocks Hub menu
      setPracticeStage('hub');
      setLabSubTab('arena');
    }
    if (tab === 'library') {
      setLibraryRoute({ view: 'home', tab: 'books' });
    }
    if (tab !== 'profile' && tab !== 'settings') {
      setLastMainTab(tab);
      setLastNonChatTab(tab);
    }
    setSheet(null);
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const openLearnCourse = (courseId, chapterId = null) => {
    const resolvedId = courseId || EXAM_DEFAULT_COURSE[activeExamId] || SHORT_COURSES[0].id;
    const courseObj = SHORT_COURSES.find((c) => c.id === resolvedId) || SHORT_COURSES[0];
    pauseAllVideos();
    if (chapterId) {
      const ch = courseObj.chapters.find((item) => item.id === chapterId) || courseObj.chapters[0];
      if (ch) {
        updateCourseState(courseObj.id, (prev) => ({
          ...prev,
          activeChapterId: ch.id,
          videoTimeSec: ch.time,
          videoPlaying: true,
        }));
      }
    }
    setLibraryRoute({ view: 'course', tab: 'courses', courseId: courseObj.id });
    setLastMainTab('library');
    setLastNonChatTab('library');
    setSheet(null);
    setActiveTab('library');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const openChatRoom = useCallback(
    (chatId, threadId = 'general') => {
      pauseAllVideos();
      if (activeTab !== 'chat' && activeTab !== 'profile' && activeTab !== 'settings') {
        setLastNonChatTab(activeTab);
      }
      setActiveChatRoom({ chatId, threadId });
      handleMarkChatRead(chatId);
      setSheet(null);
      setActiveTab('chat');
    },
    [activeTab, pauseAllVideos, handleMarkChatRead]
  );

  const openChatInbox = useCallback(() => {
    pauseAllVideos();
    if (activeTab !== 'chat' && activeTab !== 'profile' && activeTab !== 'settings') {
      setLastNonChatTab(activeTab);
    }
    setActiveChatRoom(null);
    setSheet(null);
    setActiveTab('chat');
  }, [activeTab, pauseAllVideos]);

  const openForum = (focus = { subTab: 'feed' }) => {
    if (focus?.subTab === 'chats' && focus?.targetId) {
      openChatRoom(focus.targetId, focus.threadId || 'general');
      return;
    }
    pauseAllVideos();
    setLabSubTab('forum');
    setPracticeStage('hub');
    setForumFocus(focus);
    setLastMainTab('lab');
    setLastNonChatTab('lab');
    setActiveTab('lab');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const openBookStore = () => {
    pauseAllVideos();
    setLibraryRoute({ view: 'store', tab: 'books' });
    setLastMainTab('library');
    setLastNonChatTab('library');
    setActiveTab('library');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const openBookDetailFromHome = (bookId) => {
    pauseAllVideos();
    setLibraryRoute({ view: 'book-detail', bookId, returnTo: 'store' });
    setLastMainTab('library');
    setLastNonChatTab('library');
    setActiveTab('library');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const nowTimeLabel = () =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });

  const handleCreateForumPost = (draft) => {
    setForumPosts((prev) => [
      {
        id: `post-${Date.now()}`,
        authorId: 'me',
        category: draft.category,
        examTag: draft.examTag || exam.shortName,
        title: draft.title.trim(),
        body: draft.body.trim(),
        upvotes: 1,
        createdAt: 'Just now',
        replies: [],
      },
      ...prev,
    ]);
  };

  const handleToggleForumUpvote = (postId) => {
    setUpvotedPosts((prev) => ({ ...prev, [postId]: !prev[postId] }));
  };

  const handleAddForumReply = (postId, text) => {
    setForumPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? {
              ...p,
              replies: [...p.replies, { id: `rep-${Date.now()}`, authorId: 'me', text, time: 'Just now' }],
            }
          : p
      )
    );
  };

  const handleCreateChatGroup = (name, examTag) => {
    const cid = `chat-grp-${Date.now()}`;
    setForumChats((prev) => [
      {
        id: cid,
        type: 'group',
        name,
        subtitle: '1 verified member · Study group',
        examTag: examTag || exam.shortName,
        avatar: doctorAvatar,
        memberCount: 1,
        unread: 0,
        lastMessage: 'You created this study group',
        lastTime: 'Now',
        threads: [{ id: `th-${Date.now()}`, title: 'Study Plan & Pearls', kind: 'topic' }],
        messages: [
          { id: `m-${Date.now()}`, threadId: 'general', authorId: 'me', text: `Welcome to ${name}! Drop tips or start a competition thread anytime.`, time: nowTimeLabel() },
        ],
      },
      ...prev,
    ]);
    return cid;
  };

  const handleStartDirectChat = (peerDoc) => {
    const existing = forumChats.find((c) => c.type === 'dm' && c.peerId === peerDoc.id);
    if (existing) return existing.id;
    const cid = `chat-dm-${peerDoc.id}`;
    setForumChats((prev) => [
      {
        id: cid,
        type: 'dm',
        peerId: peerDoc.id,
        name: peerDoc.name,
        subtitle: peerDoc.credential,
        examTag: peerDoc.examTrack,
        avatar: peerDoc.avatar,
        memberCount: 2,
        unread: 0,
        lastMessage: 'New direct chat started',
        lastTime: 'Now',
        threads: [],
        messages: [],
      },
      ...prev,
    ]);
    return cid;
  };

  const handleAddChatTopic = (chatId, title) => {
    const tid = `th-${Date.now()}`;
    setForumChats((prev) =>
      prev.map((c) =>
        c.id === chatId
          ? {
              ...c,
              threads: [...(c.threads || []), { id: tid, title, kind: 'topic' }],
            }
          : c
      )
    );
    return tid;
  };

  const handleStartInChatComp = (chatId, title, pack) => {
    const tid = `th-comp-${Date.now()}`;
    const qs = COMP_QUESTION_TEMPLATES[pack] || COMP_QUESTION_TEMPLATES.shock;
    setForumChats((prev) =>
      prev.map((c) =>
        c.id === chatId
          ? {
              ...c,
              lastMessage: `Started competition: ${title}`,
              lastTime: 'Now',
              threads: [...(c.threads || []), { id: tid, title, kind: 'comp', questions: qs, scores: [] }],
              messages: [
                ...c.messages,
                {
                  id: `m-${Date.now()}`,
                  threadId: tid,
                  authorId: 'me',
                  text: `⚡ Launched "${title}" right inside this chat — answer the 3 Qs above to join the board!`,
                  time: nowTimeLabel(),
                },
              ],
            }
          : c
      )
    );
    return tid;
  };

  const handleSendChatMsg = (chatId, threadId, text) => {
    const msg = { id: `m-${Date.now()}`, threadId, authorId: 'me', text, time: nowTimeLabel() };
    setForumChats((prev) =>
      prev.map((c) =>
        c.id === chatId
          ? { ...c, unread: 0, lastMessage: `You: ${text}`, lastTime: 'Now', messages: [...c.messages, msg] }
          : c
      )
    );
  };

  const handleRecordInChatCompScore = (chatId, threadId, entry) => {
    setForumChats((prev) =>
      prev.map((c) =>
        c.id === chatId
          ? {
              ...c,
              threads: c.threads.map((t) =>
                t.id === threadId ? { ...t, scores: [...(t.scores || []), entry] } : t
              ),
              messages: [
                ...c.messages,
                {
                  id: `m-${Date.now()}`,
                  threadId,
                  authorId: 'me',
                  text: `Scored ${entry.score}/${entry.total} in ${entry.time}!`,
                  time: nowTimeLabel(),
                },
              ],
            }
          : c
      )
    );
  };

  const handleCreateStandaloneComp = (title, pack, examTag) => {
    const cid = `comp-${Date.now()}`;
    const qs = COMP_QUESTION_TEMPLATES[pack] || COMP_QUESTION_TEMPLATES.shock;
    setForumComps((prev) => [
      {
        id: cid,
        title,
        subtitle: `Custom ${qs.length}-Q live sprint`,
        examTag: examTag || exam.shortName,
        participants: 1,
        status: 'Live Now',
        endsIn: '24h',
        hostId: 'me',
        questions: qs,
        leaderboard: [],
        messages: [
          { id: `cm-${Date.now()}`, authorId: 'me', text: `Room opened! First to ${qs.length}/${qs.length} takes top spot.`, time: nowTimeLabel() },
        ],
      },
      ...prev,
    ]);
    return cid;
  };

  const handleSendCompMsg = (compId, text) => {
    setForumComps((prev) =>
      prev.map((c) =>
        c.id === compId
          ? { ...c, messages: [...c.messages, { id: `cm-${Date.now()}`, authorId: 'me', text, time: nowTimeLabel() }] }
          : c
      )
    );
  };

  const handleRecordCompScore = (compId, entry) => {
    setForumComps((prev) =>
      prev.map((c) =>
        c.id === compId
          ? { ...c, participants: c.participants + 1, leaderboard: [...c.leaderboard, entry] }
          : c
      )
    );
  };

  const launchPracticeQuestion = (idx) => {
    updateExamState((prev) => ({ ...prev, currentQIndex: idx, qElapsedSec: 0 }));
    setPracticeStage('question');
    setLastMainTab('lab');
    setActiveTab('lab');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const selectExam = (examId) => {
    if (es.videoPlaying) {
      updateExamState((prev) => ({ ...prev, videoPlaying: false }));
    }
    setActiveExamId(examId);
    setLabUnit(EXAMS[examId].defaultLabUnit);
    setPracticeStage('hub');
    setLibraryRoute({ view: 'home', tab: 'books' });
    setSheet(null);
    window.scrollTo({ top: 0, behavior: 'instant' });
    showToast(`Switched to ${EXAMS[examId].name}`);
  };

  const unlockExam = (examId) => {
    setOwnedExams((prev) => (prev.includes(examId) ? prev : [...prev, examId]));
    setActiveExamId(examId);
    setLabUnit(EXAMS[examId].defaultLabUnit);
    setPracticeStage('hub');
    setHubSection('practice');
    setLastMainTab('lab');
    setActiveTab('lab');
    setSheet(null);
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
    setHubSection('mocks');
    setPracticeStage('mock-sim');
    setLastMainTab('lab');
    setActiveTab('lab');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const finishMockSimulation = () => {
    updateExamState((prev) => ({ ...prev, mockView: 'sim-result', mockEndTimeMs: null }));
    setHubSection('mocks');
    setPracticeStage('hub');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleSaveLabNote = (noteInput) => {
    const cleanTitle = noteInput.title.trim();
    const sections =
      Array.isArray(noteInput.sections) && noteInput.sections.length > 0
        ? noteInput.sections
        : buildStructuredNoteFromPlain(cleanTitle, noteInput.body, noteInput.source || 'Library');
    const readMins = Math.max(2, Math.round(JSON.stringify(sections).split(/\s+/).length / 190));

    if (noteInput.id) {
      setLabNotes((prev) =>
        prev.map((n) =>
          n.id === noteInput.id
            ? {
                ...n,
                title: cleanTitle,
                subtitle: noteInput.subtitle || n.subtitle || `${noteInput.topic || n.topic} reference note`,
                topic: noteInput.topic || n.topic || 'Cardiology',
                tag: noteInput.tag?.trim() || n.tag || 'Personal Note',
                body: noteInput.body || n.body || '',
                sections,
                readTime: `${readMins} min read`,
                updatedAt: 'Just now',
              }
            : n
        )
      );
      return noteInput.id;
    }
    const newId = `note-${Date.now()}`;
    setLabNotes((prev) => [
      {
        id: newId,
        title: cleanTitle,
        subtitle: noteInput.subtitle || `${noteInput.topic || 'Cardiology'} clinical reference note`,
        topic: noteInput.topic || 'Cardiology',
        tag: noteInput.tag?.trim() || 'Personal Note',
        examTags: [exam.shortName],
        source: noteInput.source || 'Library',
        author: doctorName,
        authorRole: doctorRole,
        authorAvatar: doctorAvatar,
        readTime: `${readMins} min read`,
        updatedAt: 'Just now',
        pinned: false,
        body: noteInput.body || '',
        sections,
      },
      ...prev,
    ]);
    return newId;
  };

  const handleTogglePinNote = (id) => {
    setLabNotes((prev) => prev.map((n) => (n.id === id ? { ...n, pinned: !n.pinned } : n)));
  };

  const handleDeleteNote = (id) => {
    setLabNotes((prev) => prev.filter((n) => n.id !== id));
  };

  const handleBuyBook = (bookId) => {
    setOwnedBookIds((prev) => (prev.includes(bookId) ? prev : [...prev, bookId]));
    const book = LIBRARY_BOOKS.find((b) => b.id === bookId);
    showToast(`Added "${book?.title || 'Book'}" to Library`);
  };

  const handleToggleBookVote = (bookId, examId) => {
    const key = `${bookId}:${examId}`;
    setBookVotes((prev) => {
      const next = !prev[key];
      showToast(next ? `Recommended for ${EXAMS[examId].shortName}` : 'Recommendation removed');
      return { ...prev, [key]: next };
    });
  };

  const handleSavePearl = (q) => {
    if (es.savedPearls[q.id]) {
      showToast('Already saved to Recall & Library');
      return;
    }
    updateExamState((prev) => ({
      ...prev,
      savedPearls: { ...prev.savedPearls, [q.id]: true },
      recallCards: [{ id: `pearl-${q.id}`, ...q.pearl }, ...prev.recallCards],
      recallIndex: 0,
      recallFlipped: false,
    }));
    handleSaveLabNote({
      title: q.pearl.q,
      tag: q.pearl.tag,
      source: `${exam.shortName} · Practice`,
      body: q.pearl.a,
    });
    showToast('Saved to Rapid Recall & Library Notes');
  };

  const handleSaveChapterNote = (ch, course) => {
    const plain = ch.html.replace(/<[^>]+>/g, '');
    handleSaveLabNote({
      title: ch.title,
      topic: course?.category || 'Cardiology',
      tag: `${exam.shortName} · Lecture`,
      source: course ? `${course.title} · ${ch.label}` : `Learn · ${ch.label}`,
      body: plain,
    });
    showToast('Chapter saved to Library → Notes');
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
              setSheet(null);
              openLearnCourse(EXAM_DEFAULT_COURSE[activeExamId], ch.id);
            }}
          >
            Open Lecture at {ch.label}
          </button>
        </BottomSheet>
      );
    }

    if (sheet.type === 'pwa-install') {
      return (
        <BottomSheet title="Install the Resident" onClose={() => setSheet(null)}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 11, marginBottom: 11 }}>
            <img
              src="/icons/icon-192.png"
              alt="the Resident icon"
              style={{ width: 48, height: 48, borderRadius: '50%', flexShrink: 0 }}
            />
            <div>
              <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--ink)' }}>Installable PWA Ready</div>
              <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>
                Full-screen home screen launch &amp; cached offline shell
              </div>
            </div>
          </div>
          <div className="card-subtle" style={{ fontSize: 12, lineHeight: 1.56, marginBottom: 12 }}>
            <div style={{ marginBottom: 6 }}>
              <strong>iPhone / iPad (Safari):</strong> Tap <strong>Share</strong> → <strong>Add to Home Screen</strong>.
            </div>
            <div style={{ marginBottom: 6 }}>
              <strong>Android (Chrome):</strong> Tap the menu (<strong>⋮</strong>) → <strong>Install app</strong>.
            </div>
            <div>
              <strong>Desktop Chrome / Edge:</strong> Click the install icon in the address bar.
            </div>
          </div>
          <button type="button" className="btn-primary" style={{ width: '100%' }} onClick={() => setSheet(null)}>
            Got it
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
      {!isChatFullScreen && (
        <TopBar
          exam={exam}
          doctorName={doctorName}
          avatarSrc={activeAvatarSrc}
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
      )}

      {isChatFullScreen ? (
        <ChatView
          exam={exam}
          doctorName={doctorName}
          doctorAvatar={doctorAvatar}
          chats={forumChats}
          initialChatRoom={activeChatRoom}
          onClearInitialChatRoom={() => setActiveChatRoom(null)}
          onExitChat={() => switchTab(lastNonChatTab === 'chat' ? 'today' : lastNonChatTab)}
          onCreateChatGroup={handleCreateChatGroup}
          onStartDirectChat={handleStartDirectChat}
          onAddChatTopic={handleAddChatTopic}
          onStartInChatComp={handleStartInChatComp}
          onSendChatMsg={handleSendChatMsg}
          onMarkChatRead={handleMarkChatRead}
          onRecordInChatCompScore={handleRecordInChatCompScore}
          showToast={showToast}
        />
      ) : (
        <main className="app-main" id="app-main">
          {activeTab === 'today' && (
            <TodayView
              doctorName={doctorName}
              exam={exam}
              es={es}
              dailyGoal={dailyGoal}
              countdown={countdown}
              offlineMode={offlineMode}
              ownedBookIds={ownedBookIds}
              forumPosts={forumPosts}
              forumChats={forumChats}
              forumComps={forumComps}
              onStartPractice={launchPracticeQuestion}
              onOpenLearn={() => openLearnCourse()}
              onStartMock={startMockSimulation}
              onOpenForum={openForum}
              onOpenBookStore={openBookStore}
              onOpenBookDetail={openBookDetailFromHome}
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

          {activeTab === 'lab' && practiceStage === 'hub' && (
            <>
              <div className="lab-mode-switch anim-stagger" style={{ '--d': '0ms' }}>
                <button
                  type="button"
                  id="lab-tab-arena"
                  className={`lab-mode-tab ${labSubTab === 'arena' ? 'active' : ''}`}
                  onClick={() => setLabSubTab('arena')}
                >
                  Practice &amp; Mocks
                </button>
                <button
                  type="button"
                  id="lab-tab-forum"
                  className={`lab-mode-tab ${labSubTab === 'forum' ? 'active' : ''}`}
                  onClick={() => setLabSubTab('forum')}
                >
                  <span>
                    Resident <em className="forum-word-serif">Forum</em>
                  </span>
                  <span className="pulse-dot forum-tab-dot" />
                </button>
              </div>

              {labSubTab === 'arena' ? (
                <PracticeHubView
                  exam={exam}
                  es={es}
                  dailyGoal={dailyGoal}
                  hubSection={hubSection}
                  onChangeHubSection={setHubSection}
                  onLaunchPractice={launchPracticeQuestion}
                  onLaunchMockSim={startMockSimulation}
                  onOpenLearn={() => openLearnCourse()}
                  onOpenLabs={() => setSheet({ type: 'labs' })}
                />
              ) : (
                <ForumView
                  exam={exam}
                  doctorName={doctorName}
                  doctorAvatar={doctorAvatar}
                  posts={forumPosts}
                  chats={forumChats}
                  comps={forumComps}
                  upvotedPosts={upvotedPosts}
                  forumFocus={forumFocus}
                  onClearFocus={() => setForumFocus(null)}
                  onCreatePost={handleCreateForumPost}
                  onToggleUpvote={handleToggleForumUpvote}
                  onAddReply={handleAddForumReply}
                  onStartDirectChat={handleStartDirectChat}
                  onStartInChatComp={handleStartInChatComp}
                  onCreateStandaloneComp={handleCreateStandaloneComp}
                  onSendCompMsg={handleSendCompMsg}
                  onRecordCompScore={handleRecordCompScore}
                  onOpenChatRoom={openChatRoom}
                  onOpenChatInbox={openChatInbox}
                  onSaveTipToNotes={(post, author) =>
                    handleSaveLabNote({
                      title: post.title,
                      topic: 'Cardiology',
                      tag: `${post.examTag} · Forum Tip`,
                      source: `Resident Forum · ${author.name}`,
                      body: post.body,
                    })
                  }
                  showToast={showToast}
                />
              )}
            </>
          )}

          {activeTab === 'lab' && practiceStage === 'question' && (
            <PracticeView
              exam={exam}
              es={es}
              theme={theme}
              doctorName={doctorName}
              doctorAvatar={doctorAvatar}
              onUpdateExamState={updateExamState}
              onBackToHub={() => {
                setPracticeStage('hub');
                setHubSection('practice');
                window.scrollTo({ top: 0, behavior: 'instant' });
              }}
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

          {activeTab === 'lab' && practiceStage === 'mock-sim' && (
            <MocksView
              exam={exam}
              es={es}
              onFinishMock={finishMockSimulation}
              onUpdateExamState={updateExamState}
            />
          )}

          {activeTab === 'library' && (
            <LibraryView
              activeExamId={activeExamId}
              notes={labNotes}
              ownedBookIds={ownedBookIds}
              bookVotes={bookVotes}
              libraryRoute={libraryRoute}
              courseStates={courseStates}
              onSetLibraryRoute={setLibraryRoute}
              onUpdateCourseState={updateCourseState}
              onOpenGlossary={(term) => setSheet({ type: 'glossary', payload: term })}
              onSaveChapterNote={handleSaveChapterNote}
              onToggleBookVote={handleToggleBookVote}
              onSaveNote={handleSaveLabNote}
              onTogglePinNote={handleTogglePinNote}
              onDeleteNote={handleDeleteNote}
              onBuyBook={handleBuyBook}
              showToast={showToast}
            />
          )}

          {activeTab === 'mastery' && (
            <MasteryView
              exam={exam}
              es={es}
              onSelectCell={(key) => updateExamState((prev) => ({ ...prev, selectedHmCell: key }))}
              onDrillQuestion={(targetQ) => {
                const idx = exam.questions.findIndex((q) => q.id === targetQ);
                launchPracticeQuestion(idx >= 0 ? idx : 0);
              }}
              showToast={showToast}
            />
          )}

          {activeTab === 'profile' && (
            <ProfileView
              doctorName={doctorName}
              doctorRole={doctorRole}
              doctorHospital={doctorHospital}
              doctorAvatar={doctorAvatar}
              activeExamId={activeExamId}
              ownedExams={ownedExams}
              byExam={byExam}
              examDates={examDates}
              labNotesCount={labNotes.length}
              ownedBooksCount={ownedBookIds.length}
              onSaveProfile={({ name, role, hospital, avatar }) => {
                setDoctorName(name);
                setDoctorRole(role);
                setDoctorHospital(hospital);
                if (avatar) setDoctorAvatar(avatar);
                showToast(`Profile updated for ${name}`);
              }}
              onBack={() => switchTab(lastMainTab === 'chat' ? lastNonChatTab : lastMainTab)}
              onOpenSettings={() => switchTab('settings')}
              onSelectExam={selectExam}
              onOpenExamSwitcher={() => setSheet({ type: 'exams' })}
              onJumpTab={(t) => switchTab(t)}
              onOpenMocksHub={() => {
                setHubSection('mocks');
                setPracticeStage('hub');
                setLastMainTab('lab');
                setLastNonChatTab('lab');
                setActiveTab('lab');
                window.scrollTo({ top: 0, behavior: 'instant' });
              }}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              doctorName={doctorName}
              avatarSrc={activeAvatarSrc}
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
              onBack={() => switchTab(lastMainTab === 'chat' ? lastNonChatTab : lastMainTab)}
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
              pwaInstalled={pwaInstalled}
              pwaPromptReady={Boolean(deferredPrompt)}
              onInstallPwa={handleInstallPwa}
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
      )}

      <BottomNav
        activeTab={isAccountActive ? '' : activeTab}
        hidden={isMockSim || isChatFullScreen}
        unreadChatCount={unreadChatCount}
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
