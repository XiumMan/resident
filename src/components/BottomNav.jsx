import {
  Books,
  Flask,
  PaperPlaneTilt,
  SquaresFour,
  SunHorizon,
} from '@phosphor-icons/react';

const NAV_ITEMS = [
  { id: 'today', label: 'Today', Icon: SunHorizon },
  { id: 'lab', label: 'the Lab', Icon: Flask },
  { id: 'chat', label: 'Chat', Icon: PaperPlaneTilt },
  { id: 'library', label: 'Library', Icon: Books },
  { id: 'mastery', label: 'Mastery', Icon: SquaresFour },
];

export function BottomNav({ activeTab, hidden, unreadChatCount = 0, onSelect }) {
  if (hidden) return null;

  return (
    <nav className="bottom-nav" id="bottom-nav" aria-label="Primary Navigation">
      {NAV_ITEMS.map(({ id, label, Icon }) => {
        const isActive = activeTab === id;
        const showUnread = id === 'chat' && unreadChatCount > 0 && !isActive;
        return (
          <button
            key={id}
            id={`tab-${id}`}
            type="button"
            className={`nav-item ${isActive ? 'active' : ''}`}
            aria-current={isActive ? 'page' : undefined}
            aria-label={showUnread ? `${label} (${unreadChatCount} unread)` : label}
            onClick={() => onSelect(id)}
          >
            <span className="nav-icon-wrap">
              <Icon size={17} weight={isActive ? 'fill' : 'regular'} aria-hidden="true" />
              {showUnread && <span className="nav-unread-dot" aria-hidden="true" />}
            </span>
            <span>{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
