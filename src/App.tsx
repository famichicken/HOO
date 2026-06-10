import { useEffect, useState } from 'react'
import { tick, useAppState, useToasts } from './store'
import { unreadCount } from './lib/selectors'
import { isNightTime } from './lib/time'
import { OwlLogo, FeatherIcon } from './components/Icons'
import { HatchModal } from './components/HatchModal'
import { NotificationsPanel } from './components/NotificationsPanel'
import { PostDetail } from './components/PostDetail'
import { Onboarding } from './screens/Onboarding'
import { Nest } from './screens/Nest'
import { Seeds } from './screens/Seeds'
import { Compose } from './screens/Compose'
import { Ranking } from './screens/Ranking'
import { MyPage } from './screens/MyPage'

type TabId = 'nest' | 'seeds' | 'ranking' | 'me'

export default function App() {
  const state = useAppState()
  const toasts = useToasts()
  const [tab, setTab] = useState<TabId>('nest')
  const [composing, setComposing] = useState(false)
  const [detailId, setDetailId] = useState<string | null>(null)
  const [showNotices, setShowNotices] = useState(false)

  useEffect(() => {
    const t = window.setInterval(tick, 1000)
    return () => window.clearInterval(t)
  }, [])

  if (!state.onboarded) {
    return (
      <div className="appFrame night">
        <Onboarding />
        <ToastStack toasts={toasts} />
      </div>
    )
  }

  const unread = unreadCount(state)
  const night = isNightTime(state.now)

  return (
    <div className={`appFrame ${night ? 'night' : ''}`}>
      <header className="topBar">
        <div className="topBrand">
          <OwlLogo size={30} />
          <span className="topLogo">HOO</span>
          {night && <span className="nightBadge" title="夜間はフクロウたちの活動時間">🌙 夜の森</span>}
        </div>
        <div className="topRight">
          <div className="walletPill" title="きょうのほぉ残高">
            <FeatherIcon size={15} />
            <span>{state.wallet.remaining}</span>
          </div>
          <button type="button" className="bellBtn" onClick={() => setShowNotices(true)} aria-label="通知">
            🔔
            {unread > 0 && <span className="bellBadge">{unread > 9 ? '9+' : unread}</span>}
          </button>
        </div>
      </header>

      <main className="content">
        {tab === 'nest' && <Nest onOpenPost={setDetailId} />}
        {tab === 'seeds' && <Seeds onOpenPost={setDetailId} />}
        {tab === 'ranking' && <Ranking onOpenPost={setDetailId} />}
        {tab === 'me' && <MyPage onOpenPost={setDetailId} />}
      </main>

      <nav className="tabBar">
        <TabButton id="nest" current={tab} onTab={setTab} icon="🪺" label="巣" />
        <TabButton id="seeds" current={tab} onTab={setTab} icon="🌰" label="タネ" />
        <button type="button" className="layBtn" onClick={() => setComposing(true)} aria-label="産卵">
          <span className="layBtnEgg">🥚</span>
          <span className="layBtnLabel">産卵</span>
        </button>
        <TabButton id="ranking" current={tab} onTab={setTab} icon="👑" label="ランキング" />
        <TabButton id="me" current={tab} onTab={setTab} icon="🦉" label="マイページ" />
      </nav>

      {composing && <Compose onClose={() => setComposing(false)} />}
      {detailId && <PostDetail postId={detailId} onClose={() => setDetailId(null)} />}
      {showNotices && (
        <NotificationsPanel onClose={() => setShowNotices(false)} onOpenPost={setDetailId} />
      )}
      <HatchModal />
      <ToastStack toasts={toasts} />
    </div>
  )
}

function TabButton({
  id,
  current,
  onTab,
  icon,
  label,
}: {
  id: TabId
  current: TabId
  onTab: (t: TabId) => void
  icon: string
  label: string
}) {
  return (
    <button
      type="button"
      className={`tabBtn ${current === id ? 'on' : ''}`}
      onClick={() => onTab(id)}
    >
      <span className="tabIcon">{icon}</span>
      <span className="tabLabel">{label}</span>
    </button>
  )
}

function ToastStack({ toasts }: { toasts: { id: string; text: string; kind: string }[] }) {
  return (
    <div className="toastStack" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast ${t.kind}`}>
          {t.text}
        </div>
      ))}
    </div>
  )
}
