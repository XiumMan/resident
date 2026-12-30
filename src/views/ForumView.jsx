import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookmarkSimple,
  ChatCircleDots,
  Lightning,
  MagnifyingGlass,
  PaperPlaneTilt,
  Plus,
  PushPin,
  SealCheck,
  ThumbsUp,
  Trophy,
  UsersThree,
} from '@phosphor-icons/react';
import { BottomSheet } from '../components/BottomSheet.jsx';
import { CompArena } from '../components/CompArena.jsx';
import { RollNumber } from '../components/RollNumber.jsx';
import { FORUM_CATEGORIES, VERIFIED_DOCTORS } from '../data/forumData.js';
import { AVATARS } from '../data/media.js';

const DOCTOR_STATUS_NOTES = {
  'doc-ayesha': 'V4R pearls',
  'doc-oliver': 'NG245 notes',
  'doc-sana': 'Step 2 traps',
  'doc-ibrahim': 'On call',
  'doc-farah': 'RTA blitz',
  'doc-ali': 'Acute Rx',
};

const FEED_FILTERS = [...FORUM_CATEGORIES, '⚡ Comps'];

export function ForumView({
  exam,
  doctorName,
  doctorAvatar,
  posts,
  chats,
  comps,
  upvotedPosts,
  subTab = 'feed',
  onChangeSubTab,
  activeRoom = null,
  onOpenRoom,
  onCloseRoom,
  onCreatePost,
  onToggleUpvote,
  onAddReply,
  onCreateChatGroup,
  onStartDirectChat,
  onStartInChatComp,
  onCreateStandaloneComp,
  onSendCompMsg,
  onRecordCompScore,
  onOpenChatRoom,
  onSaveTipToNotes,
  showToast,
}) {
  const [catFilter, setCatFilter] = useState('All');
  const [chatSearch, setChatSearch] = useState('');
  const [chatFilter, setChatFilter] = useState('all'); // 'all' | 'group' | 'dm' | 'comps'
  const [subTabSwipeDir, setSubTabSwipeDir] = useState('swipe-fade');
  const prevSubTabRef = useRef(subTab);
  const touchStartRef = useRef(null);

  // Inputs & sheets
  const [threadReplyInput, setThreadReplyInput] = useState('');
  const [compChatInput, setCompChatInput] = useState('');
  const [profileDoc, setProfileDoc] = useState(null);
  const [showNewPost, setShowNewPost] = useState(false);
  const [showNewComp, setShowNewComp] = useState(false);
  const [showNewGroup, setShowNewGroup] = useState(false);

  const [postDraft, setPostDraft] = useState({
    title: '',
    category: 'Exam Tips',
    examTag: exam.shortName,
    body: '',
  });
  const [compDraft, setCompDraft] = useState({
    title: '',
    pack: 'shock',
    scope: 'standalone',
    targetChatId: chats[0]?.id || 'chat-fcps-pod',
  });
  const [groupDraft, setGroupDraft] = useState({ name: '', examTag: exam.shortName });

  const repliesEndRef = useRef(null);
  const replyInputRef = useRef(null);
  const compEndRef = useRef(null);
  const compInputRef = useRef(null);

  useEffect(() => {
    if (prevSubTabRef.current !== subTab) {
      setSubTabSwipeDir(subTab === 'chats' ? 'swipe-right' : 'swipe-left');
      prevSubTabRef.current = subTab;
    }
  }, [subTab]);

  const activePost = activeRoom?.type === 'post'
    ? posts.find((p) => p.id === activeRoom.postId) || null
    : null;
  const activeComp = activeRoom?.type === 'comp'
    ? comps.find((c) => c.id === activeRoom.compId) || null
    : null;

  useEffect(() => {
    if (activePost) {
      repliesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [activePost?.id, activePost?.replies?.length]);

  useEffect(() => {
    if (activeComp) {
      compEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [activeComp?.id, activeComp?.messages?.length]);

  const getDoctor = (authorId) => {
    if (authorId === 'me') {
      return {
        id: 'me',
        name: doctorName,
        handle: '@you.md',
        avatar: doctorAvatar,
        verified: true,
        credential: 'Verified Resident Account',
        hospital: exam.name,
        examTrack: exam.shortName,
        streakDays: exam.streakDays,
        accuracyPct: exam.weeklyAccuracy,
        bio: 'Active member of Resident Forum preparing for postgraduate board exams.',
      };
    }
    return VERIFIED_DOCTORS.find((d) => d.id === authorId) || VERIFIED_DOCTORS[0];
  };

  const filteredPosts = useMemo(
    () => posts.filter((p) => catFilter === 'All' || p.category === catFilter),
    [posts, catFilter]
  );

  const filteredChats = useMemo(() => {
    const q = chatSearch.trim().toLowerCase();
    return chats.filter((c) => {
      if (chatFilter === 'group' && c.type !== 'group') return false;
      if (chatFilter === 'dm' && c.type !== 'dm') return false;
      if (chatFilter === 'comps' && !(c.threads || []).some((t) => t.kind === 'comp')) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.lastMessage.toLowerCase().includes(q) ||
        (c.examTag || '').toLowerCase().includes(q)
      );
    });
  }, [chats, chatFilter, chatSearch]);

  const unreadChatCount = useMemo(
    () => chats.reduce((sum, c) => sum + (c.unread || 0), 0),
    [chats]
  );

  const switchSubTab = (next) => {
    if (next === subTab) return;
    setSubTabSwipeDir(next === 'chats' ? 'swipe-right' : 'swipe-left');
    prevSubTabRef.current = next;
    onChangeSubTab?.(next);
  };

  const handleTouchStart = (e) => {
    const target = e.target;
    // Ignore swipes starting inside horizontally scrollable rails/strips
    if (target.closest?.('.ig-active-rail, .forum-comps-strip, .lab-pills, .ig-filter-row, input, textarea')) {
      touchStartRef.current = null;
      return;
    }
    const touch = e.touches[0];
    if (touch) {
      touchStartRef.current = { x: touch.clientX, y: touch.clientY };
    }
  };

  const handleTouchEnd = (e) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start) return;
    const touch = e.changedTouches[0];
    if (!touch) return;
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0 && subTab === 'feed') switchSubTab('chats');
      else if (dx > 0 && subTab === 'chats') switchSubTab('feed');
    }
  };

  const handleOpenComp = (compId) => {
    onOpenRoom?.({ type: 'comp', compId });
  };

  const handleOpenPost = (postId) => {
    setThreadReplyInput('');
    onOpenRoom?.({ type: 'post', postId });
  };

  const openNewCompSheet = () => {
    setCompDraft({
      title: `${exam.shortName} Rapid Sprint`,
      pack: 'shock',
      scope: 'standalone',
      targetChatId: chats[0]?.id || 'chat-fcps-pod',
    });
    setShowNewComp(true);
  };

  // ================= MODE A: FULL-SCREEN FORUM POST THREAD ROOM =================
  if (activeRoom?.type === 'post' && activePost) {
    const author = getDoctor(activePost.authorId);
    const isUpvoted = Boolean(upvotedPosts[activePost.id]);
    return (
      <section
        id="forum-thread-shell"
        className="forum-room-shell"
        aria-label={activePost.title}
      >
        <header className="ig-room-header">
          <div className="ig-room-header-left">
            <button
              type="button"
              id="btn-back-forum-thread"
              className="ig-icon-btn"
              aria-label="Back to Forum"
              onClick={() => onCloseRoom?.()}
            >
              <ArrowLeft size={19} weight="bold" />
            </button>
            <div className="ig-header-copy">
              <div className="ig-header-title">
                <span>Discussion Thread</span>
              </div>
              <div className="ig-header-sub">
                {activePost.category} · {activePost.replies.length}{' '}
                {activePost.replies.length === 1 ? 'reply' : 'replies'}
              </div>
            </div>
          </div>

          <div className="ig-room-actions">
            <button
              type="button"
              className="ig-icon-btn"
              aria-label="Save tip to Notes"
              title="Save tip to Notes"
              onClick={() => {
                onSaveTipToNotes(activePost, author);
                showToast('Tip saved to Library → Notes');
              }}
            >
              <BookmarkSimple size={17} weight="regular" />
            </button>
            {activePost.linkedChatId && (
              <button
                type="button"
                className="btn-primary btn-sm ig-room-pill"
                onClick={() => onOpenChatRoom?.(activePost.linkedChatId, 'general')}
              >
                <span>Group Chat</span>
              </button>
            )}
            {activePost.linkedCompId && !activePost.linkedChatId && (
              <button
                type="button"
                className="btn-primary btn-sm ig-room-pill"
                onClick={() => handleOpenComp(activePost.linkedCompId)}
              >
                <Lightning size={11} weight="fill" />
                <span>Compete</span>
              </button>
            )}
          </div>
        </header>

        <div className="forum-room-scroll">
          <article className="card forum-post-card forum-thread-origin">
            <div className="forum-post-head">
              <button
                type="button"
                className="forum-author-btn"
                onClick={() => setProfileDoc(author)}
              >
                <span className="forum-avatar-sm">
                  <img
                    className="avatar-img"
                    src={AVATARS[author.avatar] || AVATARS.dr2}
                    alt={author.name}
                  />
                </span>
                <div style={{ minWidth: 0, textAlign: 'left' }}>
                  <div className="forum-author-name">
                    <span>{author.name}</span>
                    {author.verified && <SealCheck size={12} weight="fill" className="verified-icon" />}
                  </div>
                  <div className="forum-author-sub">
                    {author.examTrack} · {activePost.createdAt}
                  </div>
                </div>
              </button>
              <span className="chip chip-accent" style={{ height: 20, fontSize: 10 }}>
                {activePost.category}
              </span>
            </div>

            <h2 className="forum-thread-title">{activePost.title}</h2>
            <p className="forum-post-body forum-thread-body">{activePost.body}</p>

            <div className="forum-post-actions">
              <button
                type="button"
                className={`forum-act-btn ${isUpvoted ? 'active' : ''}`}
                onClick={() => onToggleUpvote(activePost.id)}
              >
                <ThumbsUp size={14} weight={isUpvoted ? 'fill' : 'regular'} />
                <span className="tabular">{activePost.upvotes + (isUpvoted ? 1 : 0)}</span>
              </button>
              <span className="forum-act-btn" style={{ cursor: 'default' }}>
                <ChatCircleDots size={14} weight="fill" />
                <span className="tabular">{activePost.replies.length}</span>
              </span>
              <button
                type="button"
                className="forum-act-btn"
                onClick={() => {
                  onSaveTipToNotes(activePost, author);
                  showToast('Tip saved to Library → Notes');
                }}
              >
                <BookmarkSimple size={14} weight="regular" />
                <span>Save</span>
              </button>
            </div>
          </article>

          <div className="section-label">
            Verified Replies ({activePost.replies.length})
          </div>

          <div className="forum-thread-replies">
            {activePost.replies.length === 0 ? (
              <div className="ig-empty-inline">
                No replies yet. Add the first clinical pearl below.
              </div>
            ) : (
              activePost.replies.map((rep) => {
                const rDoc = getDoctor(rep.authorId);
                return (
                  <div key={rep.id} className="forum-thread-reply-card">
                    <button
                      type="button"
                      className="chat-avatar-btn"
                      aria-label={`View ${rDoc.name}`}
                      onClick={() => setProfileDoc(rDoc)}
                    >
                      <img
                        className="avatar-img"
                        src={AVATARS[rDoc.avatar] || AVATARS.dr2}
                        alt={rDoc.name}
                      />
                    </button>
                    <div className="forum-thread-reply-body">
                      <div className="forum-author-name" style={{ fontSize: 12.5 }}>
                        <span>{rDoc.name}</span>
                        {rDoc.verified && <SealCheck size={11} weight="fill" className="verified-icon" />}
                        <span className="forum-reply-time tabular">· {rep.time}</span>
                      </div>
                      <p className="forum-reply-text">{rep.text}</p>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={repliesEndRef} />
          </div>
        </div>

        <form
          className="ig-composer-bar"
          onSubmit={(e) => {
            e.preventDefault();
            const txt = threadReplyInput.trim();
            if (!txt) return;
            onAddReply(activePost.id, txt);
            setThreadReplyInput('');
            replyInputRef.current?.focus();
          }}
        >
          <div className="ig-composer-pill">
            <input
              ref={replyInputRef}
              type="text"
              id="input-thread-reply"
              placeholder="Add a verified clinical reply..."
              value={threadReplyInput}
              onChange={(e) => setThreadReplyInput(e.target.value)}
              aria-label="Add a verified clinical reply"
            />
            <button
              type="submit"
              id="btn-send-thread-reply"
              className={`ig-send-btn ${threadReplyInput.trim() ? 'ready' : ''}`}
              aria-label="Post reply"
              disabled={!threadReplyInput.trim()}
            >
              <PaperPlaneTilt size={15} weight="fill" />
            </button>
          </div>
        </form>

        {profileDoc && (
          <VerifiedDoctorSheet
            doc={profileDoc}
            onClose={() => setProfileDoc(null)}
            onMessage={() => {
              const cid = onStartDirectChat(profileDoc);
              setProfileDoc(null);
              onOpenChatRoom?.(cid, 'general');
            }}
          />
        )}
      </section>
    );
  }

  // ================= MODE B: FULL-SCREEN STANDALONE COMPETITION ROOM =================
  if (activeRoom?.type === 'comp' && activeComp) {
    const host = getDoctor(activeComp.hostId);
    return (
      <section
        id="forum-comp-shell"
        className="forum-room-shell"
        aria-label={activeComp.title}
      >
        <header className="ig-room-header">
          <div className="ig-room-header-left">
            <button
              type="button"
              id="btn-back-forum-comp"
              className="ig-icon-btn"
              aria-label="Back to Forum"
              onClick={() => onCloseRoom?.()}
            >
              <ArrowLeft size={19} weight="bold" />
            </button>
            <div className="ig-header-copy">
              <div className="ig-header-title">
                <span>{activeComp.title}</span>
              </div>
              <div className="ig-header-sub tabular">
                Hosted by {host.name} · {activeComp.participants} MDs · {activeComp.endsIn}
              </div>
            </div>
          </div>
          <span className="chip chip-correct tabular" style={{ flexShrink: 0 }}>
            <span className="pulse-dot" />
            <span>{activeComp.status}</span>
          </span>
        </header>

        <div className="forum-room-scroll">
          <CompArena
            key={activeComp.id}
            title={activeComp.title}
            questions={activeComp.questions}
            scores={activeComp.leaderboard}
            doctorName={doctorName}
            doctorAvatar={doctorAvatar}
            onCompleteScore={(entry) => {
              onRecordCompScore(activeComp.id, entry);
              showToast(`Score ${entry.score}/${entry.total} posted to leaderboard!`);
            }}
          />

          <div className="section-label">
            Competition Chat
          </div>
          <div className="ig-messages-stack forum-comp-stream">
            {activeComp.messages.map((m) => {
              const isMe = m.authorId === 'me';
              const mAuthor = getDoctor(m.authorId);
              return (
                <div key={m.id} className={`ig-msg-row ${isMe ? 'is-me' : ''}`}>
                  {!isMe && (
                    <button
                      type="button"
                      className="chat-avatar-btn"
                      onClick={() => setProfileDoc(mAuthor)}
                    >
                      <img
                        className="avatar-img"
                        src={AVATARS[mAuthor.avatar] || AVATARS.dr2}
                        alt={mAuthor.name}
                      />
                    </button>
                  )}
                  <div className={`ig-msg-col ${isMe ? 'is-me' : ''}`}>
                    {!isMe && (
                      <div className="ig-msg-author">
                        <span>{mAuthor.name}</span>
                        {mAuthor.verified && <SealCheck size={10} weight="fill" className="verified-icon" />}
                        <span className="tabular">{m.time}</span>
                      </div>
                    )}
                    <div className={`ig-bubble ${isMe ? 'is-me' : ''}`}>
                      <div className="ig-bubble-text">{m.text}</div>
                    </div>
                    {isMe && <div className="ig-seen-row tabular">{m.time}</div>}
                  </div>
                </div>
              );
            })}
            <div ref={compEndRef} />
          </div>
        </div>

        <form
          className="ig-composer-bar"
          onSubmit={(e) => {
            e.preventDefault();
            const txt = compChatInput.trim();
            if (!txt) return;
            onSendCompMsg(activeComp.id, txt);
            setCompChatInput('');
            compInputRef.current?.focus();
          }}
        >
          <div className="ig-composer-pill">
            <input
              ref={compInputRef}
              type="text"
              id="input-comp-msg"
              placeholder="Discuss traps or cheer your cohort..."
              value={compChatInput}
              onChange={(e) => setCompChatInput(e.target.value)}
              aria-label="Send competition message"
            />
            <button
              type="submit"
              id="btn-send-comp-msg"
              className={`ig-send-btn ${compChatInput.trim() ? 'ready' : ''}`}
              aria-label="Send competition message"
              disabled={!compChatInput.trim()}
            >
              <PaperPlaneTilt size={15} weight="fill" />
            </button>
          </div>
        </form>

        {profileDoc && (
          <VerifiedDoctorSheet
            doc={profileDoc}
            onClose={() => setProfileDoc(null)}
            onMessage={() => {
              const cid = onStartDirectChat(profileDoc);
              setProfileDoc(null);
              onOpenChatRoom?.(cid, 'general');
            }}
          />
        )}
      </section>
    );
  }

  // ================= MODE C: MERGED 2-TAB FORUM HUB (TopBar & BottomNav VISIBLE) =================
  return (
    <section aria-label="Resident Forum and Chats" id="resident-forum-view">
      {/* Header: crisp modern sans-serif weight hierarchy */}
      <div className="screen-header-row anim-stagger" style={{ '--d': '0ms' }}>
        <div className="phead" style={{ marginBottom: 0 }}>
          <h1 className="forum-heading">
            Resident <span className="forum-word-accent">forum</span>
          </h1>
          <p>Verified doctors · discussions, comps &amp; chats</p>
        </div>
        {subTab === 'feed' ? (
          <button
            type="button"
            id="btn-new-forum-post"
            className="btn-primary btn-sm"
            style={{ flexShrink: 0 }}
            onClick={() => setShowNewPost(true)}
          >
            <Plus size={12} weight="bold" />
            <span>Post</span>
          </button>
        ) : (
          <button
            type="button"
            id="btn-forum-new-group"
            className="btn-primary btn-sm"
            style={{ flexShrink: 0 }}
            onClick={() => {
              setGroupDraft({ name: '', examTag: exam.shortName });
              setShowNewGroup(true);
            }}
          >
            <Plus size={12} weight="bold" />
            <span>Group</span>
          </button>
        )}
      </div>

      {/* 2-Tab Gooey Liquid Switcher: Forum | Chats */}
      <div
        className={`forum-mode-switch anim-stagger ${subTab === 'chats' ? 'is-chats' : ''}`}
        style={{ '--d': '30ms' }}
        role="tablist"
        aria-label="Forum Sections"
      >
        <div className="lab-gooey-stage" aria-hidden="true">
          <span className="lab-goo-lead" />
          <span className="lab-goo-tail" />
        </div>
        <button
          type="button"
          id="forum-tab-feed"
          role="tab"
          aria-selected={subTab === 'feed'}
          className={`lab-mode-tab ${subTab === 'feed' ? 'active' : ''}`}
          onClick={() => switchSubTab('feed')}
        >
          <span>Forum</span>
          <span className="pulse-dot forum-tab-dot" />
        </button>
        <button
          type="button"
          id="forum-tab-chats"
          role="tab"
          aria-selected={subTab === 'chats'}
          className={`lab-mode-tab ${subTab === 'chats' ? 'active' : ''}`}
          onClick={() => switchSubTab('chats')}
        >
          <span>Chats</span>
          {unreadChatCount > 0 && (
            <span className="forum-tab-unread tabular">{unreadChatCount}</span>
          )}
        </button>
      </div>

      {/* Swipeable Tab Body */}
      <div
        key={subTab}
        className={`subtab-swipe ${subTabSwipeDir}`}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* ---------------- TAB 1: FORUM FEED & COMPS ---------------- */}
        {subTab === 'feed' && (
          <div>
            <div className="lab-pills" style={{ marginBottom: 10 }}>
              {FEED_FILTERS.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  id={`forum-cat-${cat.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                  className={`qa-chip ${catFilter === cat ? 'active' : ''}`}
                  onClick={() => setCatFilter(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>

            {catFilter === '⚡ Comps' ? (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 8 }}>
                  <span className="section-label" style={{ margin: 0 }}>Standalone Competition Rooms</span>
                  <button
                    type="button"
                    id="btn-new-standalone-comp"
                    className="btn-primary btn-sm"
                    onClick={openNewCompSheet}
                  >
                    <Lightning size={12} weight="fill" />
                    <span>New Comp</span>
                  </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 9, marginBottom: 14 }}>
                  {comps.map((comp) => (
                    <button
                      key={comp.id}
                      type="button"
                      id={`comp-card-${comp.id}`}
                      className="comp-room-card"
                      onClick={() => handleOpenComp(comp.id)}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                        <span className="chip chip-correct">
                          <span className="pulse-dot" />
                          <span>{comp.status} · {comp.endsIn}</span>
                        </span>
                        <span className="chip tabular">{comp.participants} MDs</span>
                      </div>
                      <div className="comp-room-title">{comp.title}</div>
                      <div className="comp-room-sub">{comp.subtitle}</div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 }}>
                        <div className="rec-avatars">
                          {comp.leaderboard.slice(0, 3).map((lb) => (
                            <img key={lb.name} src={AVATARS[lb.avatar] || AVATARS.dr1} alt={lb.name} />
                          ))}
                        </div>
                        <span className="focus-btn-inline">Join Room →</span>
                      </div>
                    </button>
                  ))}
                </div>

                <div className="section-label">In-Chat Competition Threads</div>
                <div className="compact-list-group">
                  {chats.flatMap((c) =>
                    (c.threads || [])
                      .filter((t) => t.kind === 'comp')
                      .map((t) => (
                        <button
                          key={`${c.id}-${t.id}`}
                          type="button"
                          className="compact-list-row"
                          onClick={() => onOpenChatRoom?.(c.id, t.id)}
                        >
                          <span className="compact-kind-icon note">
                            <Lightning size={13} weight="fill" />
                          </span>
                          <div className="compact-row-main">
                            <div className="compact-row-title">{t.title}</div>
                            <div className="compact-row-meta">
                              Inside {c.name} · {t.scores?.length || 0} scored
                            </div>
                          </div>
                          <span className="focus-btn-inline">Open Chat</span>
                        </button>
                      ))
                  )}
                </div>
              </div>
            ) : (
              <div>
                {/* Compact Horizontal Live Competitions Strip when viewing All */}
                {catFilter === 'All' && comps.length > 0 && (
                  <div className="forum-comps-block">
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 7 }}>
                      <span className="section-label" style={{ margin: 0 }}>Live Competitions</span>
                      <button
                        type="button"
                        id="btn-new-standalone-comp"
                        className="focus-btn-inline"
                        onClick={openNewCompSheet}
                      >
                        + Comp
                      </button>
                    </div>
                    <div className="forum-comps-strip" id="forum-live-comps-strip">
                      {comps.map((comp) => (
                        <button
                          key={comp.id}
                          type="button"
                          id={`comp-card-${comp.id}`}
                          className="forum-comp-mini-card"
                          onClick={() => handleOpenComp(comp.id)}
                        >
                          <div className="forum-comp-mini-top">
                            <span className="chip chip-correct" style={{ height: 19, fontSize: 9.5 }}>
                              <span className="pulse-dot" />
                              <span>{comp.endsIn}</span>
                            </span>
                            <span className="forum-comp-mini-mds tabular">
                              <RollNumber value={comp.participants} suffix=" MDs" />
                            </span>
                          </div>
                          <div className="forum-comp-mini-title">{comp.title}</div>
                          <div className="forum-comp-mini-foot">
                            <div className="rec-avatars">
                              {comp.leaderboard.slice(0, 3).map((lb) => (
                                <img key={lb.name} src={AVATARS[lb.avatar] || AVATARS.dr1} alt={lb.name} />
                              ))}
                            </div>
                            <span className="focus-btn-inline">Join →</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="forum-post-stack">
                  {filteredPosts.map((post) => {
                    const author = getDoctor(post.authorId);
                    const isUpvoted = Boolean(upvotedPosts[post.id]);
                    return (
                      <article key={post.id} className="card forum-post-card">
                        <div className="forum-post-head">
                          <button
                            type="button"
                            className="forum-author-btn"
                            onClick={() => setProfileDoc(author)}
                          >
                            <span className="forum-avatar-sm">
                              <img
                                className="avatar-img"
                                src={AVATARS[author.avatar] || AVATARS.dr2}
                                alt={author.name}
                              />
                            </span>
                            <div style={{ minWidth: 0, textAlign: 'left' }}>
                              <div className="forum-author-name">
                                <span>{author.name}</span>
                                {author.verified && <SealCheck size={12} weight="fill" className="verified-icon" />}
                              </div>
                              <div className="forum-author-sub">
                                {author.examTrack} · {post.createdAt}
                              </div>
                            </div>
                          </button>
                          <span className="chip chip-accent" style={{ height: 20, fontSize: 10 }}>
                            {post.category}
                          </span>
                        </div>

                        <button
                          type="button"
                          className="forum-post-open-btn"
                          onClick={() => handleOpenPost(post.id)}
                        >
                          <h3 className="forum-post-title">{post.title}</h3>
                          <p className="forum-post-body">{post.body}</p>
                        </button>

                        <div className="forum-post-actions">
                          <button
                            type="button"
                            className={`forum-act-btn ${isUpvoted ? 'active' : ''}`}
                            onClick={() => onToggleUpvote(post.id)}
                          >
                            <ThumbsUp size={13} weight={isUpvoted ? 'fill' : 'regular'} />
                            <RollNumber value={post.upvotes + (isUpvoted ? 1 : 0)} />
                          </button>
                          <button
                            type="button"
                            id={`btn-open-post-${post.id}`}
                            className="forum-act-btn"
                            onClick={() => handleOpenPost(post.id)}
                          >
                            <ChatCircleDots size={13} weight="regular" />
                            <span className="tabular">{post.replies.length}</span>
                          </button>
                          <button
                            type="button"
                            className="forum-act-btn"
                            onClick={() => {
                              onSaveTipToNotes(post, author);
                              showToast('Tip saved to Library → Notes');
                            }}
                          >
                            <BookmarkSimple size={13} weight="regular" />
                            <span>Save</span>
                          </button>
                          {post.linkedChatId && (
                            <button
                              type="button"
                              className="focus-btn-inline"
                              style={{ marginLeft: 'auto' }}
                              onClick={() => onOpenChatRoom?.(post.linkedChatId, 'general')}
                            >
                              Group Chat →
                            </button>
                          )}
                          {post.linkedCompId && !post.linkedChatId && (
                            <button
                              type="button"
                              className="focus-btn-inline"
                              style={{ marginLeft: 'auto' }}
                              onClick={() => handleOpenComp(post.linkedCompId)}
                            >
                              Compete →
                            </button>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ---------------- TAB 2: CHATS INBOX (BottomNav stays visible) ---------------- */}
        {subTab === 'chats' && (
          <div id="forum-chats-panel">
            {/* Search Pill */}
            <div className="forum-search-wrap">
              <div className="ig-search-pill">
                <MagnifyingGlass size={14} weight="bold" />
                <input
                  type="search"
                  id="input-chat-search"
                  placeholder="Search doctors, pods, or topics..."
                  value={chatSearch}
                  onChange={(e) => setChatSearch(e.target.value)}
                  aria-label="Search chats"
                />
              </div>
            </div>

            {/* Active Verified Doctors Rail */}
            <div className="ig-active-rail forum-active-rail" aria-label="Active verified doctors">
              {VERIFIED_DOCTORS.map((doc) => (
                <button
                  key={doc.id}
                  type="button"
                  id={`ig-active-${doc.id}`}
                  className="ig-active-item"
                  onClick={() => {
                    const cid = onStartDirectChat(doc);
                    onOpenChatRoom?.(cid, 'general');
                  }}
                >
                  <span className="ig-status-bubble">{DOCTOR_STATUS_NOTES[doc.id] || doc.examTrack}</span>
                  <span className="ig-active-avatar-ring">
                    <img
                      className="ig-active-avatar"
                      src={AVATARS[doc.avatar] || AVATARS.dr2}
                      alt={doc.name}
                    />
                    <span className="ig-online-dot" aria-hidden="true" />
                  </span>
                  <span className="ig-active-name">{doc.name.replace('Dr. ', '').split(' ')[0]}</span>
                </button>
              ))}
            </div>

            {/* Filter Chips */}
            <div className="ig-filter-row forum-chat-filters">
              {[
                { id: 'all', label: 'All' },
                { id: 'group', label: 'Groups' },
                { id: 'dm', label: 'Direct' },
                { id: 'comps', label: '⚡ Comps' },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  id={`chat-filter-${f.id}`}
                  className={`qa-chip ${chatFilter === f.id ? 'active' : ''}`}
                  onClick={() => setChatFilter(f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="ig-section-row forum-msg-heading">
              <span>Messages</span>
              <span className="tabular">{filteredChats.length} chats</span>
            </div>

            {/* Squircle Glass Conversation List */}
            <div className="forum-chats-card" id="forum-chats-list">
              {filteredChats.length === 0 ? (
                <div className="ig-empty-inline">
                  No matching conversations. Tap any active doctor above or + Group to start one.
                </div>
              ) : (
                filteredChats.map((chat) => {
                  const compCount = (chat.threads || []).filter((t) => t.kind === 'comp').length;
                  const threadCount = (chat.threads || []).length;
                  const hasUnread = chat.unread > 0;
                  return (
                    <button
                      key={chat.id}
                      type="button"
                      id={`chat-row-${chat.id}`}
                      className={`ig-chat-row ${hasUnread ? 'is-unread' : ''}`}
                      onClick={() => onOpenChatRoom?.(chat.id, 'general')}
                    >
                      <span className={`ig-row-avatar-wrap ${chat.type === 'dm' ? 'has-ring' : ''}`}>
                        <img
                          className="ig-row-avatar"
                          src={AVATARS[chat.avatar] || AVATARS.dr2}
                          alt={chat.name}
                        />
                        <span className="verified-dot">
                          {chat.type === 'group' ? (
                            <UsersThree size={10} weight="fill" />
                          ) : (
                            <SealCheck size={10} weight="fill" />
                          )}
                        </span>
                      </span>

                      <div className="ig-row-body">
                        <div className="ig-row-top">
                          <span className="ig-row-name">{chat.name}</span>
                          <span className="ig-row-time tabular">{chat.lastTime}</span>
                        </div>
                        <div className="ig-row-preview">{chat.lastMessage}</div>
                        <div className="ig-row-meta">
                          <span className="ig-meta-tag">{chat.examTag}</span>
                          {threadCount > 0 && (
                            <span className="ig-meta-tag">
                              <PushPin size={9} weight="fill" /> {threadCount} {threadCount === 1 ? 'thread' : 'threads'}
                            </span>
                          )}
                          {compCount > 0 && (
                            <span className="ig-meta-tag is-comp">⚡ {compCount} comp</span>
                          )}
                        </div>
                      </div>

                      {hasUnread && <span className="unread-badge tabular">{chat.unread}</span>}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>

      {/* New Post Sheet */}
      {showNewPost && (
        <BottomSheet title="Post to Resident Forum" onClose={() => setShowNewPost(false)}>
          <form
            style={{ display: 'flex', flexDirection: 'column', gap: 9 }}
            onSubmit={(e) => {
              e.preventDefault();
              if (!postDraft.title.trim() || !postDraft.body.trim()) return;
              onCreatePost(postDraft);
              setPostDraft({ title: '', category: 'Exam Tips', examTag: exam.shortName, body: '' });
              setShowNewPost(false);
              showToast('Posted to Resident Forum');
            }}
          >
            <input
              type="text"
              className="field-input"
              placeholder="Headline (e.g. Fast trick for posterior MI leads)"
              value={postDraft.title}
              onChange={(e) => setPostDraft((p) => ({ ...p, title: e.target.value }))}
            />
            <div className="chip-row">
              {FORUM_CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`qa-chip ${postDraft.category === cat ? 'active' : ''}`}
                  onClick={() => setPostDraft((p) => ({ ...p, category: cat }))}
                >
                  {cat}
                </button>
              ))}
            </div>
            <textarea
              className="note-textarea"
              placeholder="Share clinical reasoning, study tip, or recruit a study group..."
              value={postDraft.body}
              onChange={(e) => setPostDraft((p) => ({ ...p, body: e.target.value }))}
            />
            <button
              type="submit"
              className="btn-primary"
              disabled={!postDraft.title.trim() || !postDraft.body.trim()}
            >
              Publish Verified Post
            </button>
          </form>
        </BottomSheet>
      )}

      {/* New Study Group Sheet */}
      {showNewGroup && (
        <BottomSheet title="New Study Group" onClose={() => setShowNewGroup(false)}>
          <form
            style={{ display: 'flex', flexDirection: 'column', gap: 9 }}
            onSubmit={(e) => {
              e.preventDefault();
              if (!groupDraft.name.trim()) return;
              const cid = onCreateChatGroup(groupDraft.name.trim(), groupDraft.examTag);
              setGroupDraft({ name: '', examTag: exam.shortName });
              setShowNewGroup(false);
              onOpenChatRoom?.(cid, 'general');
              showToast('Study group created!');
            }}
          >
            <input
              type="text"
              className="field-input"
              placeholder="Group name (e.g. Ward Calls & ABG Pod)"
              value={groupDraft.name}
              onChange={(e) => setGroupDraft((p) => ({ ...p, name: e.target.value }))}
              autoFocus
            />
            <input
              type="text"
              className="field-input"
              placeholder="Exam tag (e.g. FCPS 1)"
              value={groupDraft.examTag}
              onChange={(e) => setGroupDraft((p) => ({ ...p, examTag: e.target.value }))}
            />
            <button type="submit" className="btn-primary" disabled={!groupDraft.name.trim()}>
              Create Group &amp; Open Chat
            </button>
          </form>
        </BottomSheet>
      )}

      {/* New Competition Sheet (Standalone OR In-Chat Thread) */}
      {showNewComp && (
        <BottomSheet title="Start a Competition" onClose={() => setShowNewComp(false)}>
          <form
            style={{ display: 'flex', flexDirection: 'column', gap: 9 }}
            onSubmit={(e) => {
              e.preventDefault();
              if (!compDraft.title.trim()) return;
              if (compDraft.scope === 'inchat') {
                const tid = onStartInChatComp(compDraft.targetChatId, compDraft.title.trim(), compDraft.pack);
                setShowNewComp(false);
                onOpenChatRoom?.(compDraft.targetChatId, tid);
                showToast('In-chat competition thread launched!');
              } else {
                const cid = onCreateStandaloneComp(compDraft.title.trim(), compDraft.pack, exam.shortName);
                setShowNewComp(false);
                handleOpenComp(cid);
                showToast('Standalone competition room live!');
              }
            }}
          >
            <input
              type="text"
              className="field-input"
              placeholder="Competition title"
              value={compDraft.title}
              onChange={(e) => setCompDraft((p) => ({ ...p, title: e.target.value }))}
            />
            <div className="seg-switch">
              <button
                type="button"
                className={`seg-btn ${compDraft.scope === 'standalone' ? 'active' : ''}`}
                onClick={() => setCompDraft((p) => ({ ...p, scope: 'standalone' }))}
              >
                Separate Room
              </button>
              <button
                type="button"
                className={`seg-btn ${compDraft.scope === 'inchat' ? 'active' : ''}`}
                onClick={() => setCompDraft((p) => ({ ...p, scope: 'inchat' }))}
              >
                Inside Group Chat
              </button>
            </div>
            {compDraft.scope === 'inchat' && (
              <select
                className="field-input"
                value={compDraft.targetChatId}
                onChange={(e) => setCompDraft((p) => ({ ...p, targetChatId: e.target.value }))}
              >
                {chats.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            )}
            <div className="chip-row">
              {[
                { id: 'shock', label: 'Shock & ECG' },
                { id: 'rta', label: 'Acid-Base & RTA' },
                { id: 'rx', label: 'Acute Rx Traps' },
              ].map((dk) => (
                <button
                  key={dk.id}
                  type="button"
                  className={`qa-chip ${compDraft.pack === dk.id ? 'active' : ''}`}
                  onClick={() => setCompDraft((p) => ({ ...p, pack: dk.id }))}
                >
                  {dk.label}
                </button>
              ))}
            </div>
            <button type="submit" className="btn-primary" disabled={!compDraft.title.trim()}>
              <Trophy size={13} weight="fill" />
              <span>Launch Competition</span>
            </button>
          </form>
        </BottomSheet>
      )}

      {profileDoc && (
        <VerifiedDoctorSheet
          doc={profileDoc}
          onClose={() => setProfileDoc(null)}
          onMessage={() => {
            const cid = onStartDirectChat(profileDoc);
            setProfileDoc(null);
            onOpenChatRoom?.(cid, 'general');
          }}
        />
      )}
    </section>
  );
}

function VerifiedDoctorSheet({ doc, onClose, onMessage }) {
  return (
    <BottomSheet title="Verified Doctor Profile" onClose={onClose}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
        <span className="ios-avatar-lg" style={{ width: 52, height: 52, borderRadius: '50%' }}>
          <img className="avatar-img" src={AVATARS[doc.avatar] || AVATARS.dr2} alt={doc.name} />
        </span>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 15, fontWeight: 600, color: 'var(--ink)' }}>
            <span>{doc.name}</span>
            <SealCheck size={15} weight="fill" className="verified-icon" />
          </div>
          <div style={{ fontSize: 11, color: 'var(--accent)', fontWeight: 700 }}>{doc.handle}</div>
          <div style={{ fontSize: 10.5, color: 'var(--ink-muted)' }}>{doc.credential}</div>
        </div>
      </div>

      <p style={{ margin: '0 0 11px', fontSize: 12.5, lineHeight: 1.5, color: 'var(--ink-secondary)' }}>
        {doc.bio}
      </p>

      <div className="ios-mini-strip" style={{ marginBottom: 12 }}>
        <div className="ios-mini-stat">
          <strong>{doc.examTrack}</strong>
          <span>Track</span>
        </div>
        <div className="ios-mini-stat">
          <strong>{doc.streakDays}d</strong>
          <span>Streak</span>
        </div>
        <div className="ios-mini-stat">
          <strong>{doc.accuracyPct}%</strong>
          <span>Accuracy</span>
        </div>
      </div>

      {doc.id !== 'me' && (
        <button type="button" className="btn-primary" style={{ width: '100%' }} onClick={onMessage}>
          <PaperPlaneTilt size={14} weight="fill" />
          <span>Message 1:1 in Chat</span>
        </button>
      )}
    </BottomSheet>
  );
}
