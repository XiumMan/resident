import {
  CheckSquareOffset,
  PlayCircle,
  SquaresFour,
  SunHorizon,
  Timer,
} from '@phosphor-icons/react';

const NAV_ITEMS = [
  { id: 'today', label: 'Today', Icon: SunHorizon },
  { id: 'practice', label: 'Practice', Icon: CheckSquareOffset },
  { id: 'learn', label: 'Learn', Icon: PlayCircle },
  { id: 'mocks', label: 'Mocks', Icon: Timer },
  { id: 'mastery', label: 'Mastery', Icon: SquaresFour },
];

export function BottomNav({ activeTab, hidden, onSelect }) {
  if (hidden) return null;

  return (
    <nav className="bottom-nav" id="bottom-nav" aria-label="Primary Navigation">
      {NAV_ITEMS.map(({ id, label, Icon }) => {
        const isActive = activeTab === id;
        return (
          <button
            key={id}
            id={`tab-${id}`}
            type="button"
            className={`nav-item ${isActive ? 'active' : ''}`}
            aria-current={isActive ? 'page' : undefined}
            onClick={() => onSelect(id)}
          >
            <Icon size={19} weight={isActive ? 'fill' : 'regular'} aria-hidden="true" />
            <span>{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
