import { useState } from 'react'
import type { Post } from '../types'
import { ME_ID, deletePost, passPost, pushToast, reportPost, useAppState } from '../store'
import { childrenOf } from '../lib/selectors'
import { DAY, formatCountdown, formatRelative } from '../lib/time'
import { EggTimer } from './Icons'
import { HooButton } from './HooButton'

export function PostCard({
  post,
  onOpen,
  compact = false,
  revealPunch = false,
}: {
  post: Post
  onOpen?: (id: string) => void
  compact?: boolean
  /** 詳細画面では後段を常に表示 */
  revealPunch?: boolean
}) {
  const state = useAppState()
  const [revealed, setRevealed] = useState(false)
  const author = state.profiles[post.authorId]
  const isMine = post.authorId === ME_ID
  const judged = !!state.myReactions[post.id] || !!state.passed[post.id]
  const supplements = childrenOf(state, post.id, 'supplement')

  const total = post.hatchAt && post.hatchAt > post.createdAt ? post.hatchAt - post.createdAt : DAY
  const progress = post.hatchAt ? Math.min(1, (state.now - post.createdAt) / total) : 0
  const remainMs = post.hatchAt ? post.hatchAt - state.now : 0

  // 自分の卵への「気配」: 誰かがほぉした雰囲気だけ伝わる(数は孵化まで秘密)
  const hasSign = isMine && !post.hatched && post.npcFinal > 0 && progress > 0.12

  // 後段(オチ)の表示判定: トグルで隠れていても、自分の投稿とタップ済みは見える
  const punchVisible =
    !post.punch || revealPunch || revealed || isMine || !state.hidePunchInFeed

  return (
    <article className={`card ${post.hatched ? 'hatchedCard' : 'eggCard'} ${compact ? 'compact' : ''}`}>
      <header className="cardHead">
        <span className="avatar" aria-hidden>{author?.avatar ?? '🦉'}</span>
        <div className="cardWho">
          <span className="cardName">{isMine ? `${author?.displayName}(あなた)` : author?.displayName}</span>
          <span className="cardMeta">
            @{author?.handle} ・ {formatRelative(state.now - post.createdAt)}
            {post.type === 'verification' && <span className="typeChip verify">検証</span>}
            {post.type === 'supplement' && <span className="typeChip supp">補足</span>}
            {post.adopted && <span className="typeChip adopted">採用</span>}
          </span>
        </div>
        {post.hatchAt && (
          <div className="cardEggCol">
            <EggTimer size={compact ? 44 : 54} progress={progress} hatched={post.hatched} />
            {!post.hatched && <span className="countdown">{formatCountdown(remainMs)}</span>}
          </div>
        )}
      </header>

      <div
        className={`cardBody ${onOpen ? 'clickable' : ''}`}
        onClick={onOpen ? () => onOpen(post.id) : undefined}
      >
        {post.type === 'supplement' && <span className="chinamini">ちなみに… </span>}
        <span className="leadText">{post.body}</span>
        {post.punch && (
          punchVisible ? (
            <span className="punchText">{post.punch}</span>
          ) : (
            <button
              type="button"
              className="punchVeil"
              onClick={(e) => {
                e.stopPropagation()
                setRevealed(true)
              }}
            >
              <span className="punchVeilText" aria-hidden>{post.punch}</span>
              <span className="punchVeilLabel">タップで後段を見る</span>
            </button>
          )
        )}
      </div>

      <div className="cardChips">
        {post.tag && <span className="tagChip">#{post.tag}</span>}
        {(post.explanation || (post.sourceUrl && post.type === 'trivia')) && onOpen && (
          <button type="button" className="explChip" onClick={() => onOpen(post.id)}>
            📖 根拠・説明
          </button>
        )}
        {post.sourceUrl && post.type !== 'trivia' && (
          <a className="sourceChip" href={post.sourceUrl} target="_blank" rel="noreferrer">
            出典 ↗
          </a>
        )}
        {supplements.length > 0 && onOpen && (
          <button type="button" className="suppChip" onClick={() => onOpen(post.id)}>
            ちなみに… ×{supplements.length}
          </button>
        )}
        {hasSign && <span className="signChip" title="誰かがほぉした気配">🪶 羽音がきこえる…</span>}
      </div>

      <footer className="cardFoot">
        {post.hatched ? (
          <div className="hatchResult">
            <span className="hatchNum">{post.hooCount}</span>
            <span className="hatchUnit">ほぉ</span>
            {state.myReactions[post.id] && (
              <span className="myGuess">あなたの見立て: {state.myReactions[post.id].amount}</span>
            )}
          </div>
        ) : (
          <HooButton post={post} />
        )}

        <div className="cardActions">
          {!post.hatched && !isMine && !judged && post.hatchAt && (
            <button type="button" className="ghostBtn" onClick={() => passPost(post.id)}>
              見送る
            </button>
          )}
          {isMine && !post.hatched && (
            <button
              type="button"
              className="ghostBtn danger"
              onClick={() => {
                const err = deletePost(post.id)
                if (err) pushToast(err, 'error')
                else pushToast('卵をそっと巣から下げました', 'info')
              }}
            >
              削除
            </button>
          )}
          {!isMine && (
            <button
              type="button"
              className="ghostBtn subtle"
              title="通報"
              onClick={() => {
                if (window.confirm('この投稿を通報しますか?')) reportPost(post.id)
              }}
            >
              ⚑
            </button>
          )}
        </div>
      </footer>
    </article>
  )
}
