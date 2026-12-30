import { useLayoutEffect, useRef, useState } from 'react';
import {
  Books,
  ChatsCircle,
  Flask,
  ShoppingCart,
  SunHorizon,
} from '@phosphor-icons/react';

const NAV_ITEMS = [
  { id: 'today', label: 'Today', Icon: SunHorizon },
  { id: 'lab', label: 'Lab', Icon: Flask },
  { id: 'forum', label: 'Forum', Icon: ChatsCircle },
  { id: 'library', label: 'Library', Icon: Books },
  { id: 'store', label: 'Store', Icon: ShoppingCart },
];

export function BottomNav({ activeTab, hidden, unreadChatCount = 0, onSelect }) {
  const navRef = useRef(null);
  const itemRefs = useRef({});
  const [indicator, setIndicator] = useState(null);
  const [animateReady, setAnimateReady] = useState(false);

  useLayoutEffect(() => {
    if (hidden) {
      return undefined;
    }

    let rafId = null;
    const measure = () => {
      const btn = itemRefs.current[activeTab];
      if (!btn) {
        setIndicator(null);
        return;
      }
      setIndicator({ left: btn.offsetLeft, width: btn.offsetWidth });
    };

    measure();
    rafId = window.requestAnimationFrame(() => {
      setAnimateReady(true);
    });

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    if (ro && navRef.current) ro.observe(navRef.current);
    window.addEventListener('resize', measure);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (ro) ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [activeTab, hidden]);

  return (
    <nav
      className={`bottom-nav ${hidden ? 'is-hidden' : ''}`}
      id="bottom-nav"
      ref={navRef}
      aria-label="Primary Navigation"
      aria-hidden={hidden || undefined}
    >
      {/* Fluidly moving top indicator bar above the active tab */}
      {indicator && (
        <span
          className={`nav-top-bar ${animateReady ? 'is-ready' : ''}`}
          aria-hidden="true"
          style={{
            width: `${Math.round(indicator.width * 0.54)}px`,
            transform: `translate3d(${indicator.left + indicator.width * 0.23}px, 0, 0)`,
          }}
        />
      )}

      {NAV_ITEMS.map(({ id, label, Icon }) => {
        const isActive = activeTab === id;
        const showUnread = id === 'forum' && unreadChatCount > 0 && !isActive;
        return (
          <button
            key={id}
            ref={(el) => {
              itemRefs.current[id] = el;
            }}
            id={`tab-${id}`}
            type="button"
            tabIndex={hidden ? -1 : undefined}
            className={`nav-item ${isActive ? 'active' : ''}`}
            aria-current={isActive ? 'page' : undefined}
            aria-label={showUnread ? `${label} (${unreadChatCount} unread)` : label}
            onClick={() => onSelect(id)}
          >
            <span className="nav-icon-wrap">
              <Icon size={18} weight="regular" aria-hidden="true" />
              {showUnread && <span className="nav-unread-dot" aria-hidden="true" />}
            </span>
            <span>{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
