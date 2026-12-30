import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Checks,
  Heart,
  Lightning,
  MagnifyingGlass,
  PaperPlaneTilt,
  Plus,
  PlusCircle,
  PushPin,
  SealCheck,
  UsersThree,
} from '@phosphor-icons/react';
import { BottomSheet } from '../components/BottomSheet.jsx';
import { CompArena } from '../components/CompArena.jsx';
import { COMP_QUESTION_TEMPLATES, VERIFIED_DOCTORS } from '../data/forumData.js';
import { AVATARS } from '../data/media.js';

const DOCTOR_STATUS_NOTES = {
  'doc-ayesha': 'V4R pearls',
  'doc-oliver': 'NG245 notes',
  'doc-sana': 'Step 2 traps',
  'doc-ibrahim': 'On call',
  'doc-farah': 'RTA blitz',
  'doc-ali': 'Acute Rx',
};

function useIsDesktopChat() {
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 900px)').matches : false
  );
  useEffect(() => {
    const mq = window.matchMedia?.('(min-width: 900px)');
    if (!mq) return undefined;
    const onChange = (e) => setIsDesktop(e.matches);
    setIsDesktop(mq.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);
  return isDesktop;
}

export function ChatView({
  exam,
  doctorName,
  doctorAvatar,
  chats,
  initialChatRoom,
  onClearInitialChatRoom,
  onExitChat,
  onCreateChatGroup,
  onStartDirectChat,
  onAddChatTopic,
  onStartInChatComp,
  onSendChatMsg,
  onMarkChatRead,
  onRecordInChatCompScore,
  showToast,
}) {
  const isDesktop = useIsDesktopChat();
  const [activeChatId, setActiveChatId] = useState(() => initialChatRoom?.chatId || null);
  const [activeThreadId, setActiveThreadId] = useState(() => initialChatRoom?.threadId || 'general');
  const [search, setSearch] = useState('');
  const [chatFilter, setChatFilter] = useState('all'); // 'all' | 'group' | 'dm' | 'comps'
  const [chatInput, setChatInput] = useState('');
  const [likedMsgs, setLikedMsgs] = useState({});

  // Modal sheets
  const [profileDoc, setProfileDoc] = useState(null);
  const [showNewGroup, setShowNewGroup] = useState(false);
  const [showNewTopic, setShowNewTopic] = useState(false);
  const [showNewComp, setShowNewComp] = useState(false);
  const [groupDraft, setGroupDraft] = useState({ name: '', examTag: exam.shortName });
  const [topicDraft, setTopicDraft] = useState('');
  const [compDraft, setCompDraft] = useState({ title: '', pack: 'shock' });

  const scrollContainerRef = useRef(null);
  const prevRoomKeyRef = useRef('');
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Sync deep-link navigation (e.g. from ForumView or Home carousel)
  useEffect(() => {
    if (!initialChatRoom) return;
    if (initialChatRoom.chatId) {
      setActiveChatId(initialChatRoom.chatId);
      setActiveThreadId(initialChatRoom.threadId || 'general');
      onMarkChatRead?.(initialChatRoom.chatId);
    }
    onClearInitialChatRoom?.();
  }, [initialChatRoom, onClearInitialChatRoom, onMarkChatRead]);

  // Keep desktop right pane populated with the first conversation
  const effectiveChatId = activeChatId || (isDesktop ? chats[0]?.id || null : null);
  const activeChat = chats.find((c) => c.id === effectiveChatId) || null;
  const activeThreadObj = activeChat?.threads?.find((t) => t.id === activeThreadId) || null;

  const visibleMessages = useMemo(() => {
    if (!activeChat) return [];
    if (activeThreadId === 'general') return activeChat.messages;
    return activeChat.messages.filter((m) => m.threadId === activeThreadId);
  }, [activeChat, activeThreadId]);

  const lastMyMsgId = useMemo(() => {
    for (let i = visibleMessages.length - 1; i >= 0; i -= 1) {
      if (visibleMessages[i].authorId === 'me') return visibleMessages[i].id;
    }
    return null;
  }, [visibleMessages]);

  useEffect(() => {
    const scroller = scrollContainerRef.current;
    const roomKey = `${effectiveChatId || ''}:${activeThreadId}`;
    if (prevRoomKeyRef.current !== roomKey) {
      prevRoomKeyRef.current = roomKey;
      if (scroller) scroller.scrollTop = scroller.scrollHeight;
      return;
    }
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [visibleMessages.length, effectiveChatId, activeThreadId]);

  const filteredChats = useMemo(() => {
    const q = search.trim().toLowerCase();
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
  }, [chats, chatFilter, search]);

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

  const openConversation = (chatId, threadId = 'general') => {
    setActiveChatId(chatId);
    setActiveThreadId(threadId);
    onMarkChatRead?.(chatId);
  };

  const toggleHeart = (msgId) => {
    setLikedMsgs((prev) => ({ ...prev, [msgId]: !prev[msgId] }));
  };

  const handleOpenHeaderProfile = () => {
    if (!activeChat) return;
    if (activeChat.type === 'dm' && activeChat.peerId) {
      setProfileDoc(getDoctor(activeChat.peerId));
    } else {
      setProfileDoc({
        id: activeChat.id,
        name: activeChat.name,
        handle: `${activeChat.memberCount || 1} verified doctors`,
        avatar: activeChat.avatar,
        verified: true,
        credential: `${activeChat.examTag} Study Group`,
        examTrack: activeChat.examTag,
        streakDays: exam.streakDays,
        accuracyPct: exam.weeklyAccuracy,
        bio: `${activeChat.subtitle}. Start topic threads or launch live timed competition sprints directly inside this room.`,
        isGroup: true,
      });
    }
  };

  const showInboxPane = isDesktop || !activeChatId;
  const showRoomPane = isDesktop || Boolean(activeChatId);

  return (
    <section
      id="chat-fullscreen-shell"
      className={`chat-fullscreen-shell ${activeChatId ? 'has-active-chat' : ''}`}
      aria-label="Full-screen direct and group chats"
    >
      {/* ================= LEFT / MOBILE INBOX PANE ================= */}
      {showInboxPane && (
        <aside id="chat-inbox-pane" className="ig-inbox-pane">
          {/* Instagram-style Inbox Top Header */}
          <div className="ig-inbox-header">
            <button
              type="button"
              id="btn-exit-chat"
              className="ig-icon-btn"
              aria-label="Exit Chat"
              onClick={onExitChat}
            >
              <ArrowLeft size={19} weight="bold" />
            </button>
            <div className="ig-inbox-handle">
              <span>{doctorName}</span>
              <SealCheck size={15} weight="fill" className="verified-icon" />
            </div>
            <button
              type="button"
              id="btn-chat-new-group"
              className="ig-icon-btn"
              aria-label="New study group"
              title="New study group"
              onClick={() => {
                setGroupDraft({ name: '', examTag: exam.shortName });
                setShowNewGroup(true);
              }}
            >
              <PlusCircle size={21} weight="regular" />
            </button>
          </div>

          {/* Search Pill */}
          <div className="ig-search-row">
            <div className="ig-search-pill">
              <MagnifyingGlass size={14} weight="bold" />
              <input
                type="search"
                id="input-chat-search"
                placeholder="Search doctors, pods, or topics..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search chats"
              />
            </div>
          </div>

          {/* Active Verified Doctors Rail with Status Bubbles */}
          <div className="ig-active-rail" aria-label="Active verified doctors">
            {VERIFIED_DOCTORS.map((doc) => (
              <button
                key={doc.id}
                type="button"
                id={`ig-active-${doc.id}`}
                className="ig-active-item"
                onClick={() => {
                  const cid = onStartDirectChat(doc);
                  openConversation(cid, 'general');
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

          {/* Filter Pills */}
          <div className="ig-filter-row">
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

          {/* Section Title */}
          <div className="ig-section-row">
            <span>Messages</span>
            <span className="tabular">{filteredChats.length} chats</span>
          </div>

          {/* Edge-to-Edge Conversation List */}
          <div className="ig-inbox-list">
            {filteredChats.length === 0 ? (
              <div className="ig-empty-inline">
                No matching conversations. Tap any active doctor above or + to start a group.
              </div>
            ) : (
              filteredChats.map((chat) => {
                const isSelected = isDesktop && effectiveChatId === chat.id;
                const compCount = (chat.threads || []).filter((t) => t.kind === 'comp').length;
                const threadCount = (chat.threads || []).length;
                const hasUnread = chat.unread > 0;
                return (
                  <button
                    key={chat.id}
                    type="button"
                    id={`chat-row-${chat.id}`}
                    className={`ig-chat-row ${isSelected ? 'is-selected' : ''} ${hasUnread ? 'is-unread' : ''}`}
                    onClick={() => openConversation(chat.id, 'general')}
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
        </aside>
      )}

      {/* ================= RIGHT / MOBILE CONVERSATION ROOM PANE ================= */}
      {showRoomPane && (
        <div id="chat-room-pane" className="ig-room-pane">
          {!activeChat ? (
            <div className="ig-room-empty">
              <div className="ig-empty-circle">
                <PaperPlaneTilt size={28} weight="duotone" />
              </div>
              <h3>Your Resident Chats</h3>
              <p>Message verified colleagues 1:1, open study pods, and run live MCQ competitions inside topic threads.</p>
              <button
                type="button"
                className="btn-primary btn-sm"
                onClick={() => {
                  setGroupDraft({ name: '', examTag: exam.shortName });
                  setShowNewGroup(true);
                }}
              >
                <Plus size={12} weight="bold" />
                <span>New Study Group</span>
              </button>
            </div>
          ) : (
            <>
              {/* Sticky Instagram-style Conversation Header */}
              <header className="ig-room-header">
                <div className="ig-room-header-left">
                  <button
                    type="button"
                    id="btn-chat-back-inbox"
                    className="ig-icon-btn ig-mobile-back"
                    aria-label="Back to chats"
                    onClick={() => onExitChat?.()}
                  >
                    <ArrowLeft size={19} weight="bold" />
                  </button>

                  <button
                    type="button"
                    className="ig-room-peer-btn"
                    onClick={handleOpenHeaderProfile}
                  >
                    <span className="ig-header-avatar-wrap">
                      <img
                        className="ig-header-avatar"
                        src={AVATARS[activeChat.avatar] || AVATARS.dr2}
                        alt={activeChat.name}
                      />
                      <span className="ig-online-dot sm" aria-hidden="true" />
                    </span>
                    <div className="ig-header-copy">
                      <div className="ig-header-title">
                        <span>{activeChat.name}</span>
                        <SealCheck size={12} weight="fill" className="verified-icon" />
                      </div>
                      <div className="ig-header-sub">
                        {activeChat.type === 'group'
                          ? `${activeChat.memberCount || 1} verified MDs · ${activeChat.examTag}`
                          : `Active now · ${activeChat.examTag}`}
                      </div>
                    </div>
                  </button>
                </div>

                <div className="ig-room-actions">
                  <button
                    type="button"
                    id="btn-add-chat-topic"
                    className="btn-secondary btn-sm ig-room-pill"
                    onClick={() => {
                      setTopicDraft('');
                      setShowNewTopic(true);
                    }}
                  >
                    <span># Topic</span>
                  </button>
                  <button
                    type="button"
                    id="btn-start-inchat-comp"
                    className="btn-primary btn-sm ig-room-pill"
                    onClick={() => {
                      setCompDraft({ title: `${activeChat.examTag} Rapid Blitz`, pack: 'shock' });
                      setShowNewComp(true);
                    }}
                  >
                    <Lightning size={11} weight="fill" />
                    <span>Comp</span>
                  </button>
                </div>
              </header>

              {/* Topic & Competition Thread Strip */}
              <div className="ig-threads-strip">
                <button
                  type="button"
                  className={`qa-chip ${activeThreadId === 'general' ? 'active' : ''}`}
                  onClick={() => setActiveThreadId('general')}
                >
                  All
                </button>
                {(activeChat.threads || []).map((th) => (
                  <button
                    key={th.id}
                    type="button"
                    id={`thread-pill-${th.id}`}
                    className={`qa-chip ${activeThreadId === th.id ? 'active' : ''} ${th.kind === 'comp' ? 'thread-comp-pill' : ''}`}
                    onClick={() => setActiveThreadId(th.id)}
                  >
                    {th.kind === 'comp' ? '⚡ ' : '# '}
                    {th.title}
                  </button>
                ))}
              </div>

              {/* Scrollable Message Stream (messages anchored bottom-to-up) */}
              <div className="ig-messages-scroll" id="ig-messages-scroll" ref={scrollContainerRef}>
                {activeThreadObj?.kind === 'comp' && (
                  <div style={{ marginBottom: 12 }}>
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

                <div className="ig-messages-stack">
                  {visibleMessages.length === 0 ? (
                    <div className="ig-empty-inline">
                      Start the conversation in {activeThreadObj ? `"${activeThreadObj.title}"` : 'this chat'} below.
                    </div>
                  ) : (
                    visibleMessages.map((msg) => {
                      const isMe = msg.authorId === 'me';
                      const author = getDoctor(msg.authorId);
                      const isLiked = Boolean(likedMsgs[msg.id]);
                      const msgThread =
                        activeThreadId === 'general' && msg.threadId && msg.threadId !== 'general'
                          ? activeChat.threads?.find((t) => t.id === msg.threadId)
                          : null;
                      return (
                        <div key={msg.id} className={`ig-msg-row ${isMe ? 'is-me' : ''}`}>
                          {!isMe && (
                            <button
                              type="button"
                              className="chat-avatar-btn"
                              aria-label={`View ${author.name}`}
                              onClick={() => setProfileDoc(author)}
                            >
                              <img
                                className="avatar-img"
                                src={AVATARS[author.avatar] || AVATARS.dr2}
                                alt={author.name}
                              />
                            </button>
                          )}
                          <div className={`ig-msg-col ${isMe ? 'is-me' : ''}`}>
                            {!isMe && activeChat.type === 'group' && (
                              <div className="ig-msg-author">
                                <span>{author.name}</span>
                                {author.verified && <SealCheck size={10} weight="fill" className="verified-icon" />}
                                <span className="tabular">{msg.time}</span>
                              </div>
                            )}
                            <div className={`ig-bubble-line ${isMe ? 'is-me' : ''}`}>
                              <div
                                className={`ig-bubble ${isMe ? 'is-me' : ''}`}
                                onDoubleClick={() => toggleHeart(msg.id)}
                              >
                                {msgThread && (
                                  <button
                                    type="button"
                                    className={`chat-thread-tag ${isMe ? 'on-accent' : ''}`}
                                    onClick={() => setActiveThreadId(msgThread.id)}
                                  >
                                    {msgThread.kind === 'comp' ? '⚡ ' : '# '}
                                    {msgThread.title}
                                  </button>
                                )}
                                <div className="ig-bubble-text">{msg.text}</div>
                                {isLiked && (
                                  <span className="ig-heart-badge" aria-label="Liked message">
                                    <Heart size={10} weight="fill" />
                                  </span>
                                )}
                              </div>
                              <button
                                type="button"
                                className={`ig-react-btn ${isLiked ? 'active' : ''}`}
                                aria-label={isLiked ? 'Remove heart reaction' : 'Like message'}
                                onClick={() => toggleHeart(msg.id)}
                              >
                                <Heart size={13} weight={isLiked ? 'fill' : 'regular'} />
                              </button>
                            </div>
                            {isMe && (
                              <div className="ig-seen-row tabular">
                                <span>{msg.time}</span>
                                {msg.id === lastMyMsgId && (
                                  <>
                                    <Checks size={11} weight="bold" />
                                    <span>Seen</span>
                                  </>
                                )}
                              </div>
                            )}
                            {!isMe && activeChat.type === 'dm' && (
                              <div className="ig-peer-time tabular">{msg.time}</div>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                  <div ref={messagesEndRef} />
                </div>
              </div>

              {/* Sticky Bottom Instagram-style Capsule Composer */}
              <form
                className="ig-composer-bar"
                onSubmit={(e) => {
                  e.preventDefault();
                  const text = chatInput.trim();
                  if (!text) return;
                  onSendChatMsg(activeChat.id, activeThreadId, text);
                  setChatInput('');
                  inputRef.current?.focus();
                }}
              >
                <div className="ig-composer-pill">
                  <input
                    ref={inputRef}
                    type="text"
                    id="input-chat-msg"
                    placeholder={
                      activeThreadObj
                        ? `Message #${activeThreadObj.title}...`
                        : 'Message...'
                    }
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    aria-label="Write a message"
                  />
                  <button
                    type="submit"
                    id="btn-send-chat-msg"
                    className={`ig-send-btn ${chatInput.trim() ? 'ready' : ''}`}
                    aria-label="Send message"
                    disabled={!chatInput.trim()}
                  >
                    <PaperPlaneTilt size={15} weight="fill" />
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      )}

      {/* Create New Study Group Sheet */}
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
              openConversation(cid, 'general');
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

      {/* Add Topic Thread Sheet */}
      {showNewTopic && activeChat && (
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
      {showNewComp && activeChat && (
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

      {/* Verified Doctor Profile Sheet */}
      {profileDoc && (
        <BottomSheet title={profileDoc.isGroup ? 'Study Group Info' : 'Verified Doctor Profile'} onClose={() => setProfileDoc(null)}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
            <span className="ios-avatar-lg" style={{ width: 52, height: 52, borderRadius: '50%' }}>
              <img className="avatar-img" src={AVATARS[profileDoc.avatar] || AVATARS.dr2} alt={profileDoc.name} />
            </span>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 15, fontWeight: 600, color: 'var(--ink)' }}>
                <span>{profileDoc.name}</span>
                <SealCheck size={15} weight="fill" className="verified-icon" />
              </div>
              <div style={{ fontSize: 11, color: 'var(--accent)', fontWeight: 700 }}>{profileDoc.handle}</div>
              <div style={{ fontSize: 10.5, color: 'var(--ink-muted)' }}>{profileDoc.credential}</div>
            </div>
          </div>

          <p style={{ margin: '0 0 11px', fontSize: 12.5, lineHeight: 1.5, color: 'var(--ink-secondary)' }}>
            {profileDoc.bio}
          </p>

          <div className="ios-mini-strip" style={{ marginBottom: 12 }}>
            <div className="ios-mini-stat">
              <strong>{profileDoc.examTrack}</strong>
              <span>Track</span>
            </div>
            <div className="ios-mini-stat">
              <strong>{profileDoc.streakDays}d</strong>
              <span>Streak</span>
            </div>
            <div className="ios-mini-stat">
              <strong>{profileDoc.accuracyPct}%</strong>
              <span>Accuracy</span>
            </div>
          </div>

          {!profileDoc.isGroup && profileDoc.id !== 'me' && (
            <button
              type="button"
              className="btn-primary"
              style={{ width: '100%' }}
              onClick={() => {
                const cid = onStartDirectChat(profileDoc);
                setProfileDoc(null);
                openConversation(cid, 'general');
              }}
            >
              <PaperPlaneTilt size={14} weight="fill" />
              <span>Send Direct Message</span>
            </button>
          )}
        </BottomSheet>
      )}
    </section>
  );
}
