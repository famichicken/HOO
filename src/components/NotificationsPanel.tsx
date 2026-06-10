import { markAllNoticesRead, useAppState } from '../store'
import { formatRelative } from '../lib/time'

const ICONS: Record<string, string> = {
  hatch_own: '🐣',
  hatch_warmed: '🔥',
  adopted: '🏅',
  hall_of_fame: '👑',
  balance_reset: '🌅',
}

export function NotificationsPanel({
  onClose,
  onOpenPost,
}: {
  onClose: () => void
  onOpenPost: (id: string) => void
}) {
  const state = useAppState()

  return (
    <div className="overlay" onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        <div className="sheetHandle" />
        <div className="sheetTitleRow">
          <h2 className="sheetTitle">通知</h2>
          <button type="button" className="ghostBtn" onClick={markAllNoticesRead}>
            すべて既読
          </button>
        </div>
        {state.notifications.length === 0 && (
          <p className="emptyNote">まだ通知はありません。卵を産んで、孵化を待とう。</p>
        )}
        <ul className="noticeList">
          {state.notifications.map((n) => (
            <li
              key={n.id}
              className={`noticeItem ${n.read ? '' : 'unread'} ${n.postId ? 'clickable' : ''}`}
              onClick={() => {
                if (n.postId) {
                  onOpenPost(n.postId)
                  onClose()
                }
              }}
            >
              <span className="noticeIcon">{ICONS[n.type] ?? '🦉'}</span>
              <div className="noticeBody">
                <span className="noticeTitle">{n.title}</span>
                <span className="noticeText">{n.body}</span>
                <span className="noticeTime">{formatRelative(state.now - n.createdAt)}</span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
