import { useEffect, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  fetchNotificationsRequest,
  markAllNotificationsReadRequest,
  markNotificationReadRequest,
} from '../store/notificationsSlice'
import { formatDateTime } from '../utils/dates'

function showBrowserNotice(item) {
  if (typeof Notification === 'undefined') return
  if (Notification.permission !== 'granted') return
  try {
    new Notification(item.title, { body: item.message, tag: item.id })
  } catch {
    // Ignore browsers that block Notification construction.
  }
}

export default function NotificationBell() {
  const [open, setOpen] = useState(false)
  const [permission, setPermission] = useState(
    typeof Notification === 'undefined' ? 'unsupported' : Notification.permission,
  )
  const seenIds = useRef(new Set())
  const panelRef = useRef(null)
  const dispatch = useDispatch()
  const { items, unreadCount } = useSelector((state) => state.notifications)

  useEffect(() => {
    dispatch(fetchNotificationsRequest())
    const timer = window.setInterval(() => {
      dispatch(fetchNotificationsRequest())
    }, 60_000)
    return () => window.clearInterval(timer)
  }, [dispatch])

  useEffect(() => {
    items
      .filter((item) => item.read_at == null && !seenIds.current.has(item.id))
      .slice(0, 3)
      .forEach((item) => {
        seenIds.current.add(item.id)
        showBrowserNotice(item)
      })
  }, [items])

  useEffect(() => {
    function onClick(event) {
      if (panelRef.current && !panelRef.current.contains(event.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  async function enableBrowserNotifications() {
    if (typeof Notification === 'undefined') return
    const result = await Notification.requestPermission()
    setPermission(result)
    if (result === 'granted') {
      items.filter((item) => item.read_at == null).slice(0, 1).forEach(showBrowserNotice)
    }
  }

  return (
    <div className="relative" ref={panelRef}>
      <button
        type="button"
        className="relative rounded-md px-3 py-2 text-sm font-semibold text-muted hover:bg-surface-low hover:text-ink"
        aria-label="Notifications"
        onClick={() => setOpen((current) => !current)}
      >
        <span className="material-symbols-outlined text-xl" aria-hidden>
          notifications
        </span>
        {unreadCount > 0 ? (
          <span className="absolute right-1 top-1 min-w-4 rounded-full bg-error px-1 text-[10px] font-bold leading-4 text-white">
            {unreadCount}
          </span>
        ) : null}
      </button>

      {open ? (
        <div className="absolute right-0 z-20 mt-2 w-[min(20rem,calc(100vw-2rem))] rounded-md border border-line bg-white p-3 shadow-md">
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className="text-sm font-bold text-ink">Reminders</p>
            {unreadCount > 0 ? (
              <button
                type="button"
                className="text-xs font-semibold text-primary hover:underline"
                onClick={() => dispatch(markAllNotificationsReadRequest())}
              >
                Mark all read
              </button>
            ) : null}
          </div>

          {permission === 'default' ? (
            <button
              type="button"
              className="btn-secondary mb-2 w-full !px-3 !py-2 text-xs"
              onClick={enableBrowserNotifications}
            >
              Enable browser notifications
            </button>
          ) : null}

          {items.length === 0 ? (
            <p className="px-1 py-4 text-center text-sm text-muted">No reminders yet.</p>
          ) : (
            <ul className="max-h-80 overflow-y-auto">
              {items.map((item) => (
                <li
                  key={item.id}
                  className={`border-t border-line/70 px-1 py-2.5 ${
                    item.read_at ? 'opacity-70' : ''
                  }`}
                >
                  <p className="text-sm font-semibold text-ink">{item.title}</p>
                  <p className="text-xs text-muted">{item.message}</p>
                  <div className="mt-1 flex items-center justify-between gap-2">
                    <span className="text-[11px] text-muted">
                      {formatDateTime(item.created_at)}
                    </span>
                    {item.read_at == null ? (
                      <button
                        type="button"
                        className="text-[11px] font-semibold text-primary hover:underline"
                        onClick={() => dispatch(markNotificationReadRequest(item.id))}
                      >
                        Mark read
                      </button>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </div>
  )
}
