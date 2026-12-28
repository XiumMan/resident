import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Cards,
  ChartBar,
  Check,
  Crosshair,
  Flame,
  Lightning,
  ListChecks,
  SealCheck,
  Storefront,
  Target,
  TrendUp,
  WarningCircle,
  WifiSlash,
} from '@phosphor-icons/react';
import { LIBRARY_BOOKS } from '../data/libraryData.js';
import { AVATARS, BOOK_COVERS } from '../data/media.js';

function getGreetingPrefix() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function formatTodayDate() {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }).format(new Date());
  } catch {
    return 'Today';
  }
}

export function TodayView({
  doctorName,
  exam,
  es,
  dailyGoal,
  countdown,
  offlineMode,
  ownedBookIds = [],
  forumPosts = [],
  forumChats = [],
  forumComps = [],
  onStartPractice,
  onOpenLearn,
  onStartMock,
  onOpenForum,
  onOpenBookStore,
  onOpenBookDetail,
  onFlipRecall,
  onRateRecall,
}) {
  const recallRef = useRef(null);
  const [donePlanIds, setDonePlanIds] = useState({});
  const [forumSlide, setForumSlide] = useState(0);
  const [storeSlide, setStoreSlide] = useState(0);
  const [forumPaused, setForumPaused] = useState(false);
  const [storePaused, setStorePaused] = useState(false);

  // Build 3 rotating Resident Forum highlights
  const forumSlides = useMemo(() => {
    const topComp = forumComps[0];
    const topPost = [...forumPosts].sort((a, b) => b.upvotes - a.upvotes)[0];
    const topGroup = forumChats.find((c) => c.type === 'group') || forumChats[0];
    const compThread = topGroup?.threads?.find((t) => t.kind === 'comp');
    return [
      topComp
        ? {
            id: topComp.id,
            badge: `Live Comp · ${topComp.participants} MDs`,
            title: topComp.title,
            sub: topComp.subtitle,
            cta: 'Compete',
            avatars: topComp.leaderboard.slice(0, 3).map((l) => l.avatar),
            target: { subTab: 'comps', targetId: topComp.id },
          }
        : null,
      topPost
        ? {
            id: topPost.id,
            badge: `${topPost.category} · ${topPost.upvotes} upvotes`,
            title: topPost.title,
            sub: topPost.body,
            cta: 'Read Tip',
            avatars: ['dr2', 'dr3', 'dr4'],
            target: { subTab: 'feed', targetId: topPost.id },
          }
        : null,
      topGroup
        ? {
            id: topGroup.id,
            badge: `${topGroup.memberCount} Doctors · Study Group`,
            title: topGroup.name,
            sub: compThread ? `Active in-chat comp: ${compThread.title}` : topGroup.lastMessage,
            cta: 'Join Chat',
            avatars: ['dr2', 'dr1', 'dr4'],
            target: { subTab: 'chats', targetId: topGroup.id, threadId: compThread?.id || 'general' },
          }
        : null,
    ].filter(Boolean);
  }, [forumComps, forumPosts, forumChats]);

  // Top 4 Medical Book Store picks sorted by recommendation % for active exam
  const storeSlides = useMemo(() => {
    const unowned = LIBRARY_BOOKS.filter((b) => !ownedBookIds.includes(b.id));
    const source = unowned.length >= 2 ? unowned : LIBRARY_BOOKS;
    return [...source]
      .sort((a, b) => (b.recByExam[exam.id]?.pct || 0) - (a.recByExam[exam.id]?.pct || 0))
      .slice(0, 4);
  }, [ownedBookIds, exam.id]);

  // Respect prefers-reduced-motion before starting auto-rotation timers
  useEffect(() => {
    if (forumPaused || forumSlides.length <= 1) return undefined;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return undefined;
    const id = setInterval(() => {
      setForumSlide((prev) => (prev + 1) % forumSlides.length);
    }, 4500);
    return () => clearInterval(id);
  }, [forumPaused, forumSlides.length]);

  useEffect(() => {
    if (storePaused || storeSlides.length <= 1) return undefined;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return undefined;
    const id = setInterval(() => {
      setStoreSlide((prev) => (prev + 1) % storeSlides.length);
    }, 5300);
    return () => clearInterval(id);
  }, [storePaused, storeSlides.length]);

  const submittedCount = Object.values(es.submitted).filter(Boolean).length;
  const practicedTotal = exam.todayDoneBase + submittedCount;
  const practicedPct = Math.min(100, Math.round((practicedTotal / dailyGoal) * 100));

  const correctSubmitted = exam.questions.filter(
    (q) => es.submitted[q.id] && q.options.find((o) => o.id === es.selected[q.id])?.isCorrect
  ).length;
  const liveAccuracy =
    submittedCount > 0
      ? Math.round((correctSubmitted / submittedCount) * 100)
      : exam.weeklyAccuracy;

  const blindSpotQ = exam.questions.find(
    (q) =>
      es.submitted[q.id] &&
      es.confidence[q.id] === 'sure' &&
      !q.options.find((o) => o.id === es.selected[q.id])?.isCorrect
  );
  const blindSpotCount =
    exam.questions.filter(
      (q) =>
        es.submitted[q.id] &&
        es.confidence[q.id] === 'sure' &&
        !q.options.find((o) => o.id === es.selected[q.id])?.isCorrect
    ).length + (exam.defaultOwned ? 2 : 0);

  const card = es.recallCards[es.recallIndex % es.recallCards.length];
  const weekMax = Math.max(10, ...exam.weeklyActivity.map((d) => d.count));

  const handleJumpRecall = () => {
    recallRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const togglePlanItem = (id) => {
    setDonePlanIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handlePlanGo = (item) => {
    if (item.actionTab === 'learn') {
      onOpenLearn();
    } else if (item.actionTab === 'today-recall') {
      handleJumpRecall();
    } else if (item.targetQ) {
      const idx = exam.questions.findIndex((q) => q.id === item.targetQ);
      onStartPractice(idx >= 0 ? idx : 0);
    } else {
      onStartPractice(es.currentQIndex);
    }
  };

  const planDoneCount = exam.studyPlan.filter((p) => donePlanIds[p.id]).length;
  const curForum = forumSlides[forumSlide % forumSlides.length];
  const curBook = storeSlides[storeSlide % storeSlides.length];
  const curBookRec = curBook?.recByExam[exam.id] || curBook?.recByExam.fcps1;

  return (
    <section aria-label="Today dashboard">
      {/* Greeting + Live Streak Pill */}
      <div className="screen-header-row anim-stagger" style={{ '--d': '0ms' }}>
        <div className="phead" style={{ marginBottom: 0 }}>
          <h1>{getGreetingPrefix()}, {doctorName}</h1>
          <p>
            {formatTodayDate()} · {exam.name}
            {countdown ? ` · ${countdown.compact}` : ''}
          </p>
        </div>
        <span className="streak-pill" title="Daily study streak">
          <Flame size={13} weight="fill" />
          <span className="tabular">{exam.streakDays}d</span>
        </span>
      </div>

      {offlineMode && (
        <div className="offline-banner anim-stagger" style={{ '--d': '30ms' }}>
          <WifiSlash size={15} weight="bold" />
          <span>Hospital Dead-Zone · Serving cached {exam.shortName} cases &amp; labs offline</span>
        </div>
      )}

      {/* 3 Compact KPI Squircles */}
      <div className="stats-row anim-stagger" style={{ '--d': '40ms' }}>
        <div className="stat-card">
          <div className="stat-icon blue">
            <Target size={15} weight="duotone" />
          </div>
          <span className="stat-label">Practiced</span>
          <span className="stat-value">{practicedTotal}/{dailyGoal}</span>
          <div className="stat-mini-bar">
            <div style={{ width: `${Math.max(6, practicedPct)}%` }} />
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon mint">
            <TrendUp size={15} weight="duotone" />
          </div>
          <span className="stat-label">Accuracy</span>
          <span className="stat-value">{liveAccuracy > 0 ? `${liveAccuracy}%` : '—'}</span>
          <span className="stat-sub">{submittedCount > 0 ? 'Live block' : '+4% vs last wk'}</span>
        </div>

        <button type="button" className="stat-card" onClick={handleJumpRecall}>
          <div className="stat-icon amber">
            <Cards size={15} weight="duotone" />
          </div>
          <span className="stat-label">Recall</span>
          <span className="stat-value">{es.recallCards.length}</span>
          <span className="stat-sub">Cards due</span>
        </button>
      </div>

      {/* Rotating Carousels: Resident Forum & Medical Book Store (right after stats cards!) */}
      <div className="home-carousels-stack anim-stagger" id="home-spotlight-carousels" style={{ '--d': '60ms' }}>
        {/* 1. Resident Forum Rotating Carousel */}
        {curForum && (
          <div
            className="home-rotator-card"
            id="home-forum-carousel"
            onMouseEnter={() => setForumPaused(true)}
            onMouseLeave={() => setForumPaused(false)}
            onFocus={() => setForumPaused(true)}
            onBlur={() => setForumPaused(false)}
          >
            <div className="home-rotator-head">
              <div className="home-rotator-brand">
                <SealCheck size={14} weight="fill" className="verified-icon" />
                <span>
                  Resident <em className="forum-word-serif">Forum</em>
                </span>
              </div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                <div className="rotator-dots" role="tablist" aria-label="Forum highlights">
                  {forumSlides.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      className={`rotator-dot ${forumSlide === idx ? 'active' : ''}`}
                      aria-label={`Forum highlight ${idx + 1}`}
                      onClick={() => setForumSlide(idx)}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  id="btn-home-open-forum"
                  className="focus-btn-inline"
                  onClick={() => onOpenForum?.({ subTab: 'feed' })}
                >
                  Open →
                </button>
              </div>
            </div>

            <button
              key={curForum.id}
              type="button"
              className="home-rotator-slide"
              onClick={() => onOpenForum?.(curForum.target)}
            >
              <div style={{ flex: 1, minWidth: 0 }}>
                <span className="home-rotator-pill forum">
                  <Lightning size={10} weight="fill" />
                  <span>{curForum.badge}</span>
                </span>
                <div className="home-rotator-title">{curForum.title}</div>
                <div className="home-rotator-sub">{curForum.sub}</div>
              </div>
              <div className="home-rotator-right">
                <div className="rec-avatars">
                  {curForum.avatars.map((av, i) => (
                    <img key={`${av}-${i}`} src={AVATARS[av] || AVATARS.dr2} alt="Verified MD" />
                  ))}
                </div>
                <span className="home-rotator-cta">{curForum.cta} →</span>
              </div>
            </button>
          </div>
        )}

        {/* 2. Medical Book Store Rotating Carousel */}
        {curBook && (
          <div
            className="home-rotator-card"
            id="home-bookstore-carousel"
            onMouseEnter={() => setStorePaused(true)}
            onMouseLeave={() => setStorePaused(false)}
            onFocus={() => setStorePaused(true)}
            onBlur={() => setStorePaused(false)}
          >
            <div className="home-rotator-head">
              <div className="home-rotator-brand">
                <Storefront size={14} weight="fill" style={{ color: 'var(--accent)' }} />
                <span>Medical Book Store</span>
              </div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                <div className="rotator-dots" role="tablist" aria-label="Book store highlights">
                  {storeSlides.map((b, idx) => (
                    <button
                      key={b.id}
                      type="button"
                      className={`rotator-dot ${storeSlide === idx ? 'active' : ''}`}
                      aria-label={`Book highlight ${idx + 1}`}
                      onClick={() => setStoreSlide(idx)}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  id="btn-home-open-store"
                  className="focus-btn-inline"
                  onClick={() => onOpenBookStore?.()}
                >
                  Store →
                </button>
              </div>
            </div>

            <button
              key={curBook.id}
              type="button"
              className="home-rotator-slide store-slide"
              onClick={() => onOpenBookDetail?.(curBook.id)}
            >
              <img
                className="home-rotator-book-cover"
                src={BOOK_COVERS[curBook.cover]}
                alt={curBook.title}
              />
              <div style={{ flex: 1, minWidth: 0 }}>
                <span className="home-rotator-pill store tabular">
                  {curBookRec.pct}% rec · {exam.shortName}
                </span>
                <div className="home-rotator-title">{curBook.title}</div>
                <div className="home-rotator-sub">
                  {curBook.author} · {curBook.publisher}
                </div>
              </div>
              <span className="home-book-price-cta tabular">
                {ownedBookIds.includes(curBook.id) ? 'Read' : `${curBook.price} · View`}
              </span>
            </button>
          </div>
        )}
      </div>

      {/* Single Calm Hero Squircle */}
      <div className="hero-card anim-stagger" style={{ '--d': '85ms' }}>
        <div className="hero-top">
          <span className="hero-eyebrow">Continue where you left off · {exam.shortName}</span>
          <span className="hero-pill-badge">{submittedCount}/{exam.questions.length}</span>
        </div>
        <h2 className="hero-title">{exam.continueTitle}</h2>
        <div className="hero-progress">
          <div className="hero-progress-fill" style={{ width: `${Math.max(12, practicedPct)}%` }} />
        </div>
        <div className="hero-actions">
          <button
            type="button"
            className="btn-hero-white"
            id="btn-resume-practice"
            onClick={() => onStartPractice(es.currentQIndex)}
          >
            <span>Resume Practice</span>
            <ArrowRight size={13} weight="bold" />
          </button>
          <div className="quick-pills">
            <button type="button" className="quick-pill" onClick={() => onStartPractice(0)}>
              5m Quick
            </button>
            <button type="button" className="quick-pill" onClick={() => onStartPractice(0)}>
              15m Mix
            </button>
            <button type="button" className="quick-pill" onClick={onStartMock}>
              Timed Mock
            </button>
          </div>
        </div>
      </div>

      {/* Today's Interactive Study Plan */}
      <div className="plan-card anim-stagger" style={{ '--d': '120ms' }}>
        <div className="card-head-row">
          <h3 className="card-head-title">
            <ListChecks size={15} weight="bold" style={{ color: 'var(--accent)' }} />
            <span>Today&apos;s Study Plan</span>
          </h3>
          <span className="chip tabular">{planDoneCount}/{exam.studyPlan.length} done</span>
        </div>
        {exam.studyPlan.map((item) => {
          const isDone = Boolean(donePlanIds[item.id]);
          return (
            <div key={item.id} className="plan-row">
              <button
                type="button"
                className={`plan-check ${isDone ? 'done' : ''}`}
                aria-label={`Mark ${item.title} ${isDone ? 'incomplete' : 'complete'}`}
                onClick={() => togglePlanItem(item.id)}
              >
                {isDone && <Check size={12} weight="bold" />}
              </button>
              <div className="plan-body">
                <div className={`plan-title ${isDone ? 'done' : ''}`}>{item.title}</div>
                <div className="plan-meta">{item.meta}</div>
              </div>
              <button
                type="button"
                className="focus-btn-inline"
                onClick={() => handlePlanGo(item)}
              >
                Open
              </button>
            </div>
          );
        })}
      </div>

      {/* Compact Rapid Recall Flip Card */}
      <div className="flashcard-shell anim-stagger" style={{ '--d': '155ms' }} ref={recallRef} id="recall-card">
        <div className="flashcard-head">
          <span className="chip chip-accent">{card.tag}</span>
          <span className="tabular" style={{ fontSize: 10.5, fontWeight: 600, color: 'var(--ink-muted)' }}>
            {(es.recallIndex % es.recallCards.length) + 1}/{es.recallCards.length}
          </span>
        </div>
        <p className="flashcard-q">{card.q}</p>
        {es.recallFlipped && <div className="flashcard-a">{card.a}</div>}

        {es.recallFlipped ? (
          <div className="srs-actions">
            <button type="button" className="srs-btn again" onClick={() => onRateRecall('again')}>
              Again <span>10m</span>
            </button>
            <button type="button" className="srs-btn good" onClick={() => onRateRecall('good')}>
              Good <span>1d</span>
            </button>
            <button type="button" className="srs-btn easy" onClick={() => onRateRecall('easy')}>
              Easy <span>4d</span>
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="btn-secondary btn-sm"
            id="btn-reveal-recall"
            style={{ width: '100%' }}
            onClick={onFlipRecall}
          >
            Reveal Answer
          </button>
        )}
      </div>

      {/* 2-Column Insights: 7-Day Momentum & Focus Systems */}
      <div className="insights-grid anim-stagger" style={{ '--d': '190ms' }}>
        <div className="activity-card">
          <div className="card-head-row" style={{ marginBottom: 4 }}>
            <h3 className="card-head-title">
              <ChartBar size={14} weight="bold" style={{ color: 'var(--accent)' }} />
              <span>7-Day Momentum</span>
            </h3>
            <span className="tabular" style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--ink-muted)' }}>
              {exam.weeklyActivity.reduce((a, b) => a + b.count, 0)} Qs
            </span>
          </div>
          <div className="week-bars" aria-label="Last 7 days question count">
            {exam.weeklyActivity.map((d, idx) => {
              const isToday = idx === exam.weeklyActivity.length - 1;
              const pct = Math.max(8, Math.round((d.count / weekMax) * 100));
              return (
                <div key={`${d.day}-${idx}`} className="week-col">
                  <div className="week-bar-track">
                    <div
                      className={`week-bar-fill bar-grow ${isToday ? 'is-today' : ''}`}
                      style={{ height: `${pct}%`, '--d': `${idx * 45}ms` }}
                      title={`${d.day}: ${d.count} Qs`}
                    />
                  </div>
                  <span className={`week-day ${isToday ? 'is-today' : ''}`}>{d.day}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="activity-card">
          <div className="card-head-row" style={{ marginBottom: 4 }}>
            <h3 className="card-head-title">
              <Crosshair size={14} weight="bold" style={{ color: 'var(--coral)' }} />
              <span>Focus Systems</span>
            </h3>
          </div>
          {exam.focusTopics.map((topic) => {
            const barColor =
              topic.pct < 55 ? 'var(--danger)' : topic.pct < 70 ? 'var(--warning)' : 'var(--correct)';
            return (
              <div key={topic.label} className="focus-row">
                <div className="focus-head">
                  <span className="focus-label">{topic.label}</span>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <span className="focus-pct">{topic.pct}%</span>
                    <button
                      type="button"
                      className="focus-btn-inline"
                      onClick={() => {
                        const idx = exam.questions.findIndex((q) => q.id === topic.targetQ);
                        onStartPractice(idx >= 0 ? idx : 0);
                      }}
                    >
                      Drill
                    </button>
                  </div>
                </div>
                <div className="focus-bar">
                  <div
                    className="focus-bar-fill"
                    style={{ width: `${topic.pct}%`, background: barColor }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {blindSpotCount > 0 && (
        <button
          type="button"
          className="blindspot-link anim-stagger"
          style={{ '--d': '220ms' }}
          id="btn-open-blindspot"
          onClick={() => {
            const idx = blindSpotQ ? exam.questions.findIndex((q) => q.id === blindSpotQ.id) : 0;
            onStartPractice(idx >= 0 ? idx : 0);
          }}
        >
          <span className="blindspot-link-left">
            <WarningCircle size={15} weight="fill" />
            <span>{blindSpotCount} &ldquo;Confident + Wrong&rdquo; blind spots to review</span>
          </span>
          <ArrowRight size={14} weight="bold" />
        </button>
      )}
    </section>
  );
}
