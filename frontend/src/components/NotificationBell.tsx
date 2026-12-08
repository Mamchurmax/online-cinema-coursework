import { useEffect, useRef, useState } from "react";

import { useMarkNotificationsRead, useNotifications } from "../hooks/useAccount";

const timeFormat = new Intl.DateTimeFormat("uk-UA", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
});

const ICONS = {
  payment_succeeded: "✓",
  payment_failed: "✕",
  subscription_activated: "★",
  subscription_expiring: "⏰",
} as const;

const PANEL_ID = "notifications-panel";

/**
 * The panel is a popover: the browser opens it from the button, puts it above everything
 * and closes it on Escape or a click outside. We only place it under the bell.
 */
export function NotificationBell() {
  const { data } = useNotifications();
  const markRead = useMarkNotificationsRead();
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const unread = data?.unread_count ?? 0;
  // The listeners are added once; these refs give them the current values.
  const unreadRef = useRef(unread);
  unreadRef.current = unread;
  const markReadRef = useRef(markRead.mutate);
  markReadRef.current = markRead.mutate;

  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;

    const place = (event: Event) => {
      if ((event as ToggleEvent).newState !== "open" || !buttonRef.current) return;
      const rect = buttonRef.current.getBoundingClientRect();
      panel.style.top = `${rect.bottom + 10}px`;
      panel.style.right = `${Math.max(16, window.innerWidth - rect.right - 8)}px`;
    };
    const toggled = (event: Event) => {
      const opened = (event as ToggleEvent).newState === "open";
      setOpen(opened);
      if (opened && unreadRef.current > 0) markReadRef.current(); // seen = read
    };

    panel.addEventListener("beforetoggle", place);
    panel.addEventListener("toggle", toggled);
    return () => {
      panel.removeEventListener("beforetoggle", place);
      panel.removeEventListener("toggle", toggled);
    };
  }, []);

  return (
    <div className="bell">
      <button
        ref={buttonRef}
        className="bell__button"
        popoverTarget={PANEL_ID}
        aria-expanded={open}
        aria-label={unread ? `Сповіщення: ${unread} непрочитаних` : "Сповіщення"}
      >
        🔔
        {unread > 0 && <span className="bell__count">{unread > 9 ? "9+" : unread}</span>}
      </button>

      <div id={PANEL_ID} ref={panelRef} popover="auto" className="bell__panel" role="dialog" aria-label="Сповіщення">
        <h2 className="bell__title">Сповіщення</h2>
        {!data?.items.length ? (
          <p className="muted bell__empty">Поки що сповіщень немає.</p>
        ) : (
          <ul className="bell__list">
            {data.items.map((item) => (
              <li key={item.id} className={`bell__item ${item.is_read ? "" : "bell__item--unread"}`}>
                <span className={`bell__icon bell__icon--${item.type}`} aria-hidden="true">
                  {ICONS[item.type]}
                </span>
                <div>
                  <p className="bell__message">{item.message}</p>
                  <time className="muted bell__time" dateTime={item.created_at}>
                    {timeFormat.format(new Date(item.created_at))}
                  </time>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
