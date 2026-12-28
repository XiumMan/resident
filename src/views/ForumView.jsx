import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookmarkSimple,
  ChatCircleDots,
  ChatTeardropText,
  Lightning,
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
import { COMP_QUESTION_TEMPLATES, FORUM_CATEGORIES, VERIFIED_DOCTORS } from '../data/forumData.js';
import { AVATARS } from '../data/media.js';

export function ForumView({
  exam,
  doctorName,
  doctorAvatar,
  posts,
  chats,
  comps,
  upvotedPosts,
  forumFocus,
  onClearFocus,
  onCreatePost,
  onToggleUpvote,
  onAddReply,
  onCreateChatGroup,
  onStartDirectChat,
  onAddChatTopic,
  onStartInChatComp,
  onSendChatMsg,
  onRecordInChatCompScore,
  onCreateStandaloneComp,
  onSendCompMsg,
  onRecordCompScore,
  onSaveTipToNotes,
  showToast,
}) {
  const [subTab, setSubTab] = useState('feed'); // 'feed' | 'chats' | 'comps'
  const [catFilter, setCatFilter] = useState('All');
  const [chatFilter, setChatFilter] = useState('all'); // 'all' | 'group' | 'dm'
  const [activeChatId, setActiveChatId] = useState(null);
  const [activeThreadId, setActiveThreadId] = useState('general');
  const [activeCompId, setActiveCompId] = useState(null);
  const [expandedPostId, setExpandedPostId] = useState(null);

  // Inputs & sheets
  const [replyDrafts, setReplyDrafts] = useState({});
  const [chatInput, setChatInput] = useState('');
  const [compChatInput, setCompChatInput] = useState('');
  const [profileDoc, setProfileDoc] = useState(null);
  const [showNewPost, setShowNewPost] = useState(false);
  const [showNewGroup, setShowNewGroup] = useState(false);
  const [showNewTopic, setShowNewTopic] = useState(false);
  const [showNewComp, setShowNewComp] = useState(false);

  const [postDraft, setPostDraft] = useState({ title: '', category: 'Exam Tips', examTag: exam.shortName, body: '' });
  const [groupDraft, setGroupDraft] = useState({ name: '', examTag: exam.shortName });
  const [topicDraft, setTopicDraft] = useState('');
  const [compDraft, setCompDraft] = useState({ title: '', pack: 'shock', scope: 'standalone', targetChatId: chats[0]?.id || 'chat-fcps-pod' });

  // Apply deep-link focus when navigating from Home carousel or Feed post
  useEffect(() => {
    if (!forumFocus) return;
    if (forumFocus.subTab) setSubTab(forumFocus.subTab);
    if (forumFocus.subTab === 'chats' && forumFocus.targetId) {
      setActiveChatId(forumFocus.targetId);
      setActiveThreadId(forumFocus.threadId || 'general');
    } else if (forumFocus.subTab === 'comps' && forumFocus.targetId) {
      setActiveCompId(forumFocus.targetId);
    } else if (forumFocus.subTab === 'feed' && forumFocus.targetId) {
      setExpandedPostId(forumFocus.targetId);
    }
    onClearFocus?.();
  }, [forumFocus, onClearFocus]);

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

  const filteredChats = useMemo(
    () => chats.filter((c) => chatFilter === 'all' || c.type === chatFilter),
    [chats, chatFilter]
  );

  const activeChat = chats.find((c) => c.id === activeChatId) || null;
  const activeComp = comps.find((c) => c.id === activeCompId) || null;

  const activeThreadObj = activeChat?.threads?.find((t) => t.id === activeThreadId) || null;

  const visibleChatMessages = useMemo(() => {
    if (!activeChat) return [];
    if (activeThreadId === 'general') return activeChat.messages;
    return activeChat.messages.filter((m) => m.threadId === activeThreadId);
  }, [activeChat, activeThreadId]);

  const handleOpenChat = (chatId, threadId = 'general') => {
    setSubTab('chats');
    setActiveChatId(chatId);
    setActiveThreadId(threadId);
    setActiveCompId(null);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleOpenComp = (compId) => {
    setSubTab('comps');
    setActiveCompId(compId);
    setActiveChatId(null);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  // ================= ACTIVE CHAT / GROUP THREAD VIEW =================
  if (subTab === 'chats' && activeChat) {
    return (
      <section aria-label={activeChat.name} id="forum-chat-room" className="anim-stagger" style={{ '--d': '0ms' }}>
        <div className="doc-topbar">
          <button
            type="button"
            id="btn-back-chat-list"
            className="btn-secondary btn-sm"
            onClick={() => setActiveChatId(null)}
          >
            <ArrowLeft size={13} weight="bold" />
            <span>Chats</span>
          </button>
          <div style={{ display: 'flex', gap: 5 }}>
            <button
              type="button"
              id="btn-add-chat-topic"
              className="btn-secondary btn-sm"
              onClick={() => {
                setTopicDraft('');
                setShowNewTopic(true);
              }}
            >
              <Plus size={12} weight="bold" />
              <span>Topic</span>
            </button>
            <button
              type="button"
              id="btn-start-inchat-comp"
              className="btn-primary btn-sm"
              onClick={() => {
                setCompDraft({
                  title: `${activeChat.examTag} Rapid Blitz`,
                  pack: 'shock',
                  scope: 'inchat',
                  targetChatId: activeChat.id,
                });
                setShowNewComp(true);
              }}
            >
              <Lightning size={12} weight="fill" />
              <span>Start Comp</span>
            </button>
          </div>
        </div>

        {/* Chat Header */}
        <div className="card" style={{ marginBottom: 9, padding: '10px 12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
            <span className="forum-avatar-lg">
              <img className="avatar-img" src={AVATARS[activeChat.avatar] || AVATARS.dr2} alt={activeChat.name} />
              <span className="verified-dot" aria-label="Verified">
                <SealCheck size={11} weight="fill" />
              </span>
            </span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 13.5, fontWeight: 800, color: 'var(--ink)' }}>{activeChat.name}</div>
              <div style={{ fontSize: 10.5, color: 'var(--ink-muted)' }}>{activeChat.subtitle}</div>
            </div>
            <span className="chip chip-accent">{activeChat.examTag}</span>
          </div>

          {/* Horizontal Topic & Competition Thread Pills inside Chat */}
          <div className="lab-pills" style={{ marginTop: 9 }}>
            <button
              type="button"
              className={`qa-chip ${activeThreadId === 'general' ? 'active' : ''}`}
              onClick={() => setActiveThreadId('general')}
            >
              All Messages
            </button>
            {(activeChat.threads || []).map((th) => (
              <button
                key={th.id}
                type="button"
                id={`thread-pill-${th.id}`}
                className={`qa-chip ${activeThreadId === th.id ? 'active' : ''} ${th.kind === 'comp' ? 'thread-comp-pill' : ''}`}
                onClick={() => setActiveThreadId(th.id)}
              >
                {th.kind === 'comp' ? '⚡ ' : '📌 '}
                {th.title}
              </button>
            ))}
          </div>
        </div>

        {/* In-Chat Competition Arena when active thread is a comp */}
        {activeThreadObj?.kind === 'comp' && (
          <div style={{ marginBottom: 10 }}>
            <CompArena
              key={activeThreadObj.id}
              title={activeThreadObj.title}
              questions={activeThreadObj.questions || COMP_QUESTION_TEMPLATES.rta}
              scores={activeThreadObj.scores || []}
              doctorName={doctorName}
              doctorAvatar={doctorAvatar}
              compact
              onCompleteScore={(entry) => {
                onRecordInChatCompScore(activeChat.id, activeThreadObj.id, entry);
                showToast(`Posted ${entry.score}/${entry.total} in chat thread!`);
              }}
            />
          </div>
        )}

        {/* Messages */}
        <div className="card chat-stream-card">
          {visibleChatMessages.length === 0 ? (
            <p style={{ margin: '6px 0', fontSize: 12, color: 'var(--ink-muted)', textAlign: 'center' }}>
              Start the conversation inside this thread below.
            </p>
          ) : (
            visibleChatMessages.map((msg) => {
              const isMe = msg.authorId === 'me';
              const author = getDoctor(msg.authorId);
              const msgThread =
                activeThreadId === 'general' && msg.threadId && msg.threadId !== 'general'
                  ? activeChat.threads?.find((t) => t.id === msg.threadId)
                  : null;
              return (
                <div key={msg.id} className={`chat-bubble-row ${isMe ? 'is-me' : ''}`}>
                  {!isMe && (
                    <button
                      type="button"
                      className="chat-avatar-btn"
                      aria-label={`View ${author.name}`}
                      onClick={() => setProfileDoc(author)}
                    >
                      <img className="avatar-img" src={AVATARS[author.avatar] || AVATARS.dr2} alt={author.name} />
                    </button>
                  )}
                  <div className={`chat-bubble ${isMe ? 'is-me' : ''}`}>
                    {!isMe && (
                      <div className="chat-bubble-meta">
                        <span className="chat-author-name">{author.name}</span>
                        {author.verified && <SealCheck size={11} weight="fill" className="verified-icon" />}
                        <span className="tabular">{msg.time}</span>
                      </div>
                    )}
                    {msgThread && (
                      <button
                        type="button"
                        className="chat-thread-tag"
                        onClick={() => setActiveThreadId(msgThread.id)}
                      >
                        {msgThread.kind === 'comp' ? '⚡ ' : '📌 '}
                        {msgThread.title}
                      </button>
                    )}
                    <div className="chat-bubble-text">{msg.text}</div>
                    {isMe && <div className="chat-me-time tabular">{msg.time}</div>}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Send Message Input */}
        <form
          className="chat-compose-bar"
          onSubmit={(e) => {
            e.preventDefault();
            if (!chatInput.trim()) return;
            onSendChatMsg(activeChat.id, activeThreadId, chatInput.trim());
            setChatInput('');
          }}
        >
          <input
            type="text"
            id="input-chat-msg"
            className="field-input"
            placeholder={
              activeThreadObj
                ? `Message in "${activeThreadObj.title}"...`
                : 'Share a tip or clinical pearl...'
            }
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
          />
          <button type="submit" id="btn-send-chat-msg" className="btn-primary btn-sm" aria-label="Send message">
            <PaperPlaneTilt size={14} weight="fill" />
          </button>
        </form>

        {/* Add Topic Thread Sheet */}
        {showNewTopic && (
          <BottomSheet title="New Thread / Topic" onClose={() => setShowNewTopic(false)}>
            <form
              style={{ display: 'flex', flexDirection: 'column', gap: 9 }}
              onSubmit={(e) => {
                e.preventDefault();
                if (!topicDraft.trim()) return;
                const tid = onAddChatTopic(activeChat.id, topicDraft.trim());
                setActiveThreadId(tid);
                setShowNewTopic(false);
                showToast('New topic thread created');
              }}
            >
              <input
                type="text"
                className="field-input"
                placeholder="Topic title (e.g. ECG Mimics & Wellens)"
                value={topicDraft}
                onChange={(e) => setTopicDraft(e.target.value)}
                autoFocus
              />
              <button type="submit" className="btn-primary" disabled={!topicDraft.trim()}>
                Create Topic Thread
              </button>
            </form>
          </BottomSheet>
        )}

        {/* Start In-Chat Competition Sheet */}
        {showNewComp && (
          <BottomSheet title="Start In-Chat Competition" onClose={() => setShowNewComp(false)}>
            <form
              style={{ display: 'flex', flexDirection: 'column', gap: 9 }}
              onSubmit={(e) => {
                e.preventDefault();
                if (!compDraft.title.trim()) return;
                const tid = onStartInChatComp(activeChat.id, compDraft.title.trim(), compDraft.pack);
                setActiveThreadId(tid);
                setShowNewComp(false);
                showToast('Competition thread launched in chat!');
              }}
            >
              <input
                type="text"
                className="field-input"
                placeholder="Competition name"
                value={compDraft.title}
                onChange={(e) => setCompDraft((p) => ({ ...p, title: e.target.value }))}
              />
              <div className="section-label" style={{ margin: '2px 0 0' }}>Question Deck</div>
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
                <Lightning size={13} weight="fill" />
                <span>Launch Inside This Chat</span>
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
              handleOpenChat(cid);
            }}
          />
        )}
      </section>
    );
  }

  // ================= STANDALONE COMPETITION ROOM VIEW =================
  if (subTab === 'comps' && activeComp) {
    const host = getDoctor(activeComp.hostId);
    return (
      <section aria-label={activeComp.title} id="forum-comp-room" className="anim-stagger" style={{ '--d': '0ms' }}>
        <div className="doc-topbar">
          <button
            type="button"
            id="btn-back-comps"
            className="btn-secondary btn-sm"
            onClick={() => setActiveCompId(null)}
          >
            <ArrowLeft size={13} weight="bold" />
            <span>Comps</span>
          </button>
          <span className="chip chip-correct tabular">{activeComp.participants} MDs · {activeComp.endsIn}</span>
        </div>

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

        <div className="section-label" style={{ marginTop: 12 }}>
          Competition Chat · Hosted by {host.name}
        </div>
        <div className="card chat-stream-card">
          {activeComp.messages.map((m) => {
            const isMe = m.authorId === 'me';
            const author = getDoctor(m.authorId);
            return (
              <div key={m.id} className={`chat-bubble-row ${isMe ? 'is-me' : ''}`}>
                {!isMe && (
                  <button type="button" className="chat-avatar-btn" onClick={() => setProfileDoc(author)}>
                    <img className="avatar-img" src={AVATARS[author.avatar] || AVATARS.dr2} alt={author.name} />
                  </button>
                )}
                <div className={`chat-bubble ${isMe ? 'is-me' : ''}`}>
                  {!isMe && (
                    <div className="chat-bubble-meta">
                      <span className="chat-author-name">{author.name}</span>
                      {author.verified && <SealCheck size={11} weight="fill" className="verified-icon" />}
                      <span className="tabular">{m.time}</span>
                    </div>
                  )}
                  <div className="chat-bubble-text">{m.text}</div>
                </div>
              </div>
            );
          })}
        </div>

        <form
          className="chat-compose-bar"
          onSubmit={(e) => {
            e.preventDefault();
            if (!compChatInput.trim()) return;
            onSendCompMsg(activeComp.id, compChatInput.trim());
            setCompChatInput('');
          }}
        >
          <input
            type="text"
            className="field-input"
            placeholder="Discuss traps or cheer your cohort..."
            value={compChatInput}
            onChange={(e) => setCompChatInput(e.target.value)}
          />
          <button type="submit" className="btn-primary btn-sm" aria-label="Send competition message">
            <PaperPlaneTilt size={14} weight="fill" />
          </button>
        </form>

        {profileDoc && (
          <VerifiedDoctorSheet
            doc={profileDoc}
            onClose={() => setProfileDoc(null)}
            onMessage={() => {
              const cid = onStartDirectChat(profileDoc);
              setProfileDoc(null);
              handleOpenChat(cid);
            }}
          />
        )}
      </section>
    );
  }

  // ================= MAIN RESIDENT FORUM HUB =================
  return (
    <section aria-label="Resident Forum social network" id="resident-forum-view">
      {/* Header with exact requested typography: Resident + italic serif Forum */}
      <div className="screen-header-row anim-stagger" style={{ '--d': '0ms' }}>
        <div className="phead" style={{ marginBottom: 0 }}>
          <h1 className="forum-heading">
            Resident <em className="forum-word-serif">Forum</em>
          </h1>
          <p>Verified doctors · tips, study groups, threads &amp; comps</p>
        </div>
        <span className="chip chip-correct tabular">
          <span className="pulse-dot" />
          <span>18 online</span>
        </span>
      </div>

      {/* 3 Sub-Tabs */}
      <div className="seg-switch seg-switch-3 anim-stagger" style={{ '--d': '30ms' }}>
        <button
          type="button"
          id="forum-tab-feed"
          className={`seg-btn ${subTab === 'feed' ? 'active' : ''}`}
          onClick={() => setSubTab('feed')}
        >
          Feed &amp; Tips
        </button>
        <button
          type="button"
          id="forum-tab-chats"
          className={`seg-btn ${subTab === 'chats' ? 'active' : ''}`}
          onClick={() => setSubTab('chats')}
        >
          Chats ({chats.length})
        </button>
        <button
          type="button"
          id="forum-tab-comps"
          className={`seg-btn ${subTab === 'comps' ? 'active' : ''}`}
          onClick={() => setSubTab('comps')}
        >
          Comps ({comps.length})
        </button>
      </div>

      {/* ---------------- FEED & TIPS ---------------- */}
      {subTab === 'feed' && (
        <div className="anim-stagger" style={{ '--d': '60ms' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 8 }}>
            <div className="lab-pills" style={{ flex: 1, margin: 0 }}>
              {FORUM_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`qa-chip ${catFilter === cat ? 'active' : ''}`}
                  onClick={() => setCatFilter(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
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
          </div>

          <div className="forum-post-stack">
            {filteredPosts.map((post) => {
              const author = getDoctor(post.authorId);
              const isUpvoted = Boolean(upvotedPosts[post.id]);
              const isExpanded = expandedPostId === post.id;
              return (
                <article key={post.id} className="card forum-post-card">
                  <div className="forum-post-head">
                    <button
                      type="button"
                      className="forum-author-btn"
                      onClick={() => setProfileDoc(author)}
                    >
                      <span className="forum-avatar-sm">
                        <img className="avatar-img" src={AVATARS[author.avatar] || AVATARS.dr2} alt={author.name} />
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
                    <span className="chip chip-accent" style={{ height: 19, fontSize: 9.5 }}>{post.category}</span>
                  </div>

                  <h3 className="forum-post-title">{post.title}</h3>
                  <p className="forum-post-body">{post.body}</p>

                  <div className="forum-post-actions">
                    <button
                      type="button"
                      className={`forum-act-btn ${isUpvoted ? 'active' : ''}`}
                      onClick={() => onToggleUpvote(post.id)}
                    >
                      <ThumbsUp size={13} weight={isUpvoted ? 'fill' : 'regular'} />
                      <span className="tabular">{post.upvotes + (isUpvoted ? 1 : 0)}</span>
                    </button>
                    <button
                      type="button"
                      className="forum-act-btn"
                      onClick={() => setExpandedPostId(isExpanded ? null : post.id)}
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
                        onClick={() => handleOpenChat(post.linkedChatId)}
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

                  {isExpanded && (
                    <div className="forum-replies-box">
                      {post.replies.map((rep) => {
                        const rDoc = getDoctor(rep.authorId);
                        return (
                          <div key={rep.id} className="forum-reply-row">
                            <img className="forum-reply-avatar" src={AVATARS[rDoc.avatar] || AVATARS.dr2} alt={rDoc.name} />
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--ink)' }}>
                                {rDoc.name}{' '}
                                <SealCheck size={10} weight="fill" className="verified-icon" />{' '}
                                <span style={{ fontWeight: 500, color: 'var(--ink-muted)' }}>· {rep.time}</span>
                              </div>
                              <div style={{ fontSize: 11.5, color: 'var(--ink-secondary)', lineHeight: 1.4 }}>{rep.text}</div>
                            </div>
                          </div>
                        );
                      })}
                      <form
                        style={{ display: 'flex', gap: 6, marginTop: 6 }}
                        onSubmit={(e) => {
                          e.preventDefault();
                          const txt = (replyDrafts[post.id] || '').trim();
                          if (!txt) return;
                          onAddReply(post.id, txt);
                          setReplyDrafts((prev) => ({ ...prev, [post.id]: '' }));
                        }}
                      >
                        <input
                          type="text"
                          className="comment-input"
                          placeholder="Add a verified reply..."
                          value={replyDrafts[post.id] || ''}
                          onChange={(e) => setReplyDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))}
                        />
                        <button type="submit" className="btn-primary btn-sm" aria-label="Post reply">
                          <PaperPlaneTilt size={12} weight="fill" />
                        </button>
                      </form>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* ---------------- CHATS & STUDY GROUPS ---------------- */}
      {subTab === 'chats' && (
        <div className="anim-stagger" style={{ '--d': '60ms' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 9 }}>
            <div className="chip-row" style={{ margin: 0 }}>
              {[
                { id: 'all', label: 'All' },
                { id: 'group', label: 'Study Groups' },
                { id: 'dm', label: 'Direct 1:1' },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className={`qa-chip ${chatFilter === f.id ? 'active' : ''}`}
                  onClick={() => setChatFilter(f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              id="btn-new-study-group"
              className="btn-primary btn-sm"
              onClick={() => setShowNewGroup(true)}
            >
              <Plus size={12} weight="bold" />
              <span>Group</span>
            </button>
          </div>

          <div className="compact-list-group">
            {filteredChats.map((chat) => {
              const compThreads = (chat.threads || []).filter((t) => t.kind === 'comp').length;
              return (
                <button
                  key={chat.id}
                  type="button"
                  id={`chat-row-${chat.id}`}
                  className="chat-list-row"
                  onClick={() => handleOpenChat(chat.id)}
                >
                  <span className="forum-avatar-md">
                    <img className="avatar-img" src={AVATARS[chat.avatar] || AVATARS.dr2} alt={chat.name} />
                    <span className="verified-dot" aria-label={chat.type === 'group' ? 'Study Group' : 'Verified MD'}>
                      {chat.type === 'group' ? <UsersThree size={10} weight="fill" /> : <SealCheck size={10} weight="fill" />}
                    </span>
                  </span>
                  <div className="compact-row-main">
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                      <span className="compact-row-title">{chat.name}</span>
                      <span className="tabular" style={{ fontSize: 10, color: 'var(--ink-muted)', flexShrink: 0 }}>{chat.lastTime}</span>
                    </div>
                    <div className="compact-row-meta">{chat.lastMessage}</div>
                    <div style={{ display: 'flex', gap: 4, marginTop: 3 }}>
                      <span className="chip" style={{ height: 17, fontSize: 9 }}>{chat.examTag}</span>
                      {chat.threads?.length > 0 && (
                        <span className="chip" style={{ height: 17, fontSize: 9 }}>
                          <PushPin size={9} weight="fill" /> {chat.threads.length} {chat.threads.length === 1 ? 'thread' : 'threads'}
                        </span>
                      )}
                      {compThreads > 0 && (
                        <span className="chip chip-warning" style={{ height: 17, fontSize: 9 }}>
                          ⚡ {compThreads} live comp
                        </span>
                      )}
                    </div>
                  </div>
                  {chat.unread > 0 && <span className="unread-badge tabular">{chat.unread}</span>}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ---------------- COMPETITIONS (Standalone + In-Chat) ---------------- */}
      {subTab === 'comps' && (
        <div className="anim-stagger" style={{ '--d': '60ms' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 8 }}>
            <span className="section-label" style={{ margin: 0 }}>Standalone Competition Rooms</span>
            <button
              type="button"
              id="btn-new-standalone-comp"
              className="btn-primary btn-sm"
              onClick={() => {
                setCompDraft({
                  title: `${exam.shortName} Rapid Sprint`,
                  pack: 'shock',
                  scope: 'standalone',
                  targetChatId: chats[0]?.id || 'chat-fcps-pod',
                });
                setShowNewComp(true);
              }}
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
                    onClick={() => handleOpenChat(c.id, t.id)}
                  >
                    <span className="compact-kind-icon note">
                      <Lightning size={13} weight="fill" />
                    </span>
                    <div className="compact-row-main">
                      <div className="compact-row-title">{t.title}</div>
                      <div className="compact-row-meta">Inside {c.name} · {t.scores?.length || 0} scored</div>
                    </div>
                    <span className="focus-btn-inline">Play</span>
                  </button>
                ))
            )}
          </div>
        </div>
      )}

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
            <button type="submit" className="btn-primary" disabled={!postDraft.title.trim() || !postDraft.body.trim()}>
              Publish Verified Post
            </button>
          </form>
        </BottomSheet>
      )}

      {/* New Study Group Sheet */}
      {showNewGroup && (
        <BottomSheet title="Create Study Group Chat" onClose={() => setShowNewGroup(false)}>
          <form
            style={{ display: 'flex', flexDirection: 'column', gap: 9 }}
            onSubmit={(e) => {
              e.preventDefault();
              if (!groupDraft.name.trim()) return;
              const cid = onCreateChatGroup(groupDraft.name.trim(), groupDraft.examTag);
              setGroupDraft({ name: '', examTag: exam.shortName });
              setShowNewGroup(false);
              handleOpenChat(cid);
              showToast('Study group created!');
            }}
          >
            <input
              type="text"
              className="field-input"
              placeholder="Group name (e.g. Ward Calls & ABG Pod)"
              value={groupDraft.name}
              onChange={(e) => setGroupDraft((p) => ({ ...p, name: e.target.value }))}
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
                handleOpenChat(compDraft.targetChatId, tid);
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
            handleOpenChat(cid);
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
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 15, fontWeight: 800, color: 'var(--ink)' }}>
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
          <ChatTeardropText size={14} weight="fill" />
          <span>Message 1:1 in Forum</span>
        </button>
      )}
    </BottomSheet>
  );
}
