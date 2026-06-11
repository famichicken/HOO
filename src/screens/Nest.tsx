import { useState } from 'react'
import { setHidePunchInFeed, useAppState } from '../store'
import { eggFeed, recentlyHatched } from '../lib/selectors'
import { PostCard } from '../components/PostCard'

type Filter = 'eggs' | 'hatched'

export function Nest({ onOpenPost }: { onOpenPost: (id: string) => void }) {
  const state = useAppState()
  const [filter, setFilter] = useState<Filter>('eggs')

  const eggs = eggFeed(state)
  const hatched = recentlyHatched(state)

  return (
    <div className="screen">
      <div className="punchToggleRow">
        <span className="punchToggleLabel">後段(オチ)の表示</span>
        <div className="punchToggle">
          <button
            type="button"
            className={!state.hidePunchInFeed ? 'on' : ''}
            onClick={() => setHidePunchInFeed(false)}
          >
            見せる
          </button>
          <button
            type="button"
            className={state.hidePunchInFeed ? 'on' : ''}
            onClick={() => setHidePunchInFeed(true)}
          >
            開くまで隠す
          </button>
        </div>
      </div>
      <div className="segmented">
        <button
          type="button"
          className={filter === 'eggs' ? 'on' : ''}
          onClick={() => setFilter('eggs')}
        >
          🥚 孵化待ち {eggs.length}
        </button>
        <button
          type="button"
          className={filter === 'hatched' ? 'on' : ''}
          onClick={() => setFilter('hatched')}
        >
          🐣 今日孵化した卵
        </button>
      </div>

      {filter === 'eggs' && (
        <>
          {eggs.length === 0 && (
            <div className="emptyState">
              <p>いま巣に卵はありません。</p>
              <p>最初の一個を産んでみよう。</p>
            </div>
          )}
          {eggs.map((p) => (
            <PostCard key={p.id} post={p} onOpen={onOpenPost} />
          ))}
        </>
      )}

      {filter === 'hatched' && (
        <>
          {hatched.length === 0 && (
            <div className="emptyState">
              <p>この24時間で孵化した卵はまだありません。</p>
            </div>
          )}
          {hatched.map((p) => (
            <PostCard key={p.id} post={p} onOpen={onOpenPost} />
          ))}
        </>
      )}
    </div>
  )
}
