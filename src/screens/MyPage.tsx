import { useState } from 'react'
import { ME_ID, resetWorld, skipTime, useAppState } from '../store'
import { hallOfFameCountOf, myPosts } from '../lib/selectors'
import { DAY, HOUR, formatCountdown, formatJst } from '../lib/time'
import { PostCard } from '../components/PostCard'
import { EggSvg } from '../components/Icons'

export function MyPage({ onOpenPost }: { onOpenPost: (id: string) => void }) {
  const state = useAppState()
  const me = state.profiles[ME_ID]
  const [shelf, setShelf] = useState<'eggs' | 'history'>('eggs')
  const posts = myPosts(state)
  const eggs = posts.filter((p) => p.hatchAt && !p.hatched)
  const history = posts.filter((p) => p.hatched)
  const seedsMine = posts.filter((p) => p.type === 'seed')
  const hofCount = hallOfFameCountOf(state, ME_ID)

  if (!me) return null

  return (
    <div className="screen">
      <div className="profileHero">
        <span className="profileAvatar">{me.avatar}</span>
        <div className="profileNames">
          <h2>{me.displayName}</h2>
          <span className="cardMeta">@{me.handle}</span>
        </div>
      </div>

      <div className="totalHooBox">
        <span className="totalHooLabel">総ほぉ</span>
        <span className="totalHooNum">{me.totalHoo.toLocaleString()}</span>
        <span className="totalHooNote">孵化のたびに増える、あなたの名声</span>
      </div>

      <div className="statRow">
        <div className="statBox">
          <span className="statNum">{hofCount}</span>
          <span className="statLabel">殿堂入り</span>
        </div>
        <div className="statBox">
          <span className="statNum">{me.verifiedAdoptions}</span>
          <span className="statLabel">検証採用</span>
        </div>
        <div className="statBox">
          <span className="statNum">{eggs.length}</span>
          <span className="statLabel">孵化待ち</span>
        </div>
      </div>

      <div className="walletCard">
        <h3>きょうのほぉ残高</h3>
        <div className="walletGauge">
          {Array.from({ length: 20 }, (_, i) => (
            <span key={i} className={`walletDot ${i < state.wallet.remaining ? 'on' : ''} ${i >= 10 ? 'bonus' : ''}`} />
          ))}
        </div>
        <p className="walletText">
          {state.wallet.remaining} / 上限20 ・ 産卵回復 残り{2 - state.wallet.postRecoveryCount}回
          {state.wallet.verifyRecoveryUsed ? '' : ' ・ 検証回復 未使用(+10)'}
        </p>
        <p className="composerNote">毎朝 04:00(JST)に10ほぉへリセット。現在: {formatJst(state.now)} JST</p>
      </div>

      <div className="segmented">
        <button type="button" className={shelf === 'eggs' ? 'on' : ''} onClick={() => setShelf('eggs')}>
          🥚 卵棚({eggs.length})
        </button>
        <button type="button" className={shelf === 'history' ? 'on' : ''} onClick={() => setShelf('history')}>
          🐣 孵化済み({history.length})
        </button>
      </div>

      {shelf === 'eggs' && (
        <>
          {eggs.length === 0 && (
            <div className="emptyState">
              <EggSvg size={56} progress={0} />
              <p>孵化待ちの卵はありません。産卵タブから産んでみよう。</p>
            </div>
          )}
          {eggs.map((p) => (
            <div key={p.id} className="shelfRow">
              <PostCard post={p} onOpen={onOpenPost} compact />
              <p className="shelfCountdown">孵化まで {formatCountdown((p.hatchAt ?? 0) - state.now)}</p>
            </div>
          ))}
        </>
      )}
      {shelf === 'history' && (
        <>
          {history.length === 0 && (
            <div className="emptyState"><p>まだ孵化した卵はありません。</p></div>
          )}
          {history.map((p) => (
            <PostCard key={p.id} post={p} onOpen={onOpenPost} compact />
          ))}
        </>
      )}

      {seedsMine.length > 0 && (
        <>
          <h3 className="rankSection">まいたタネ</h3>
          {seedsMine.map((s) => (
            <article key={s.id} className="card seedCard clickable" onClick={() => onOpenPost(s.id)}>
              <div className="seedTop">
                <span className="seedMark">🌰</span>
                <p className="seedBody">{s.body}</p>
              </div>
              <span className="cardMeta">気になる {s.bookmarkCount}</span>
            </article>
          ))}
        </>
      )}

      <div className="demoPanel">
        <h3>🛠 デモ操作(開発用)</h3>
        <p className="composerNote">
          本来は実時間で24時間かかる孵化を、時間をスキップして体験できます。
        </p>
        <div className="demoBtns">
          <button type="button" className="ghostBtn" onClick={() => skipTime(HOUR)}>+1時間</button>
          <button type="button" className="ghostBtn" onClick={() => skipTime(6 * HOUR)}>+6時間</button>
          <button type="button" className="ghostBtn" onClick={() => skipTime(DAY)}>+24時間</button>
          <button type="button" className="ghostBtn" onClick={() => skipTime(7 * DAY)}>+1週間</button>
        </div>
        <button
          type="button"
          className="ghostBtn danger"
          onClick={() => {
            if (window.confirm('すべてのデータを消して、世界を作り直しますか?')) resetWorld()
          }}
        >
          世界をリセット
        </button>
      </div>
    </div>
  )
}
