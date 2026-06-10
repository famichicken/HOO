import { useState } from 'react'
import { toggleBookmark, useAppState } from '../store'
import { childrenOf, seeds } from '../lib/selectors'
import { formatRelative } from '../lib/time'

export function Seeds({ onOpenPost }: { onOpenPost: (id: string) => void }) {
  const state = useAppState()
  const [order, setOrder] = useState<'hot' | 'new'>('hot')
  const list = seeds(state, order)

  return (
    <div className="screen">
      <div className="screenIntro">
        <h2>タネ置き場</h2>
        <p>「○○って本当?」を置いていくと、誰かが検証してくれる場所。</p>
      </div>
      <div className="segmented">
        <button type="button" className={order === 'hot' ? 'on' : ''} onClick={() => setOrder('hot')}>
          気になる順
        </button>
        <button type="button" className={order === 'new' ? 'on' : ''} onClick={() => setOrder('new')}>
          新着順
        </button>
      </div>

      {list.length === 0 && (
        <div className="emptyState">
          <p>タネはまだありません。「って本当?」を置いてみよう。</p>
        </div>
      )}

      {list.map((s) => {
        const verifications = childrenOf(state, s.id, 'verification')
        const author = state.profiles[s.authorId]
        const bookmarked = !!state.myBookmarks[s.id]
        const adopted = verifications.some((v) => v.adopted)
        return (
          <article key={s.id} className="card seedCard" onClick={() => onOpenPost(s.id)}>
            <div className="seedTop">
              <span className="seedMark">🌰</span>
              <p className="seedBody clickable">{s.body}</p>
            </div>
            <div className="seedFootRow">
              <span className="cardMeta">
                {author?.avatar} {author?.displayName} ・ {formatRelative(state.now - s.createdAt)}
              </span>
              <div className="seedStats">
                {adopted && <span className="typeChip adopted">解決</span>}
                <span className="verifyCount">検証 {verifications.length}</span>
                <button
                  type="button"
                  className={`bookmarkBtn small ${bookmarked ? 'on' : ''}`}
                  onClick={(e) => {
                    e.stopPropagation()
                    toggleBookmark(s.id)
                  }}
                >
                  {bookmarked ? '★' : '☆'} {s.bookmarkCount}
                </button>
              </div>
            </div>
          </article>
        )
      })}
    </div>
  )
}
