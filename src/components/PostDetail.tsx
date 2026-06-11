import { useState } from 'react'
import { ME_ID, adoptVerification, createPost, pushToast, toggleBookmark, useAppState } from '../store'
import { childrenOf } from '../lib/selectors'
import { PostCard } from './PostCard'

export function PostDetail({ postId, onClose }: { postId: string; onClose: () => void }) {
  const state = useAppState()
  const post = state.posts[postId]
  const [suppText, setSuppText] = useState('')
  const [verifying, setVerifying] = useState(false)
  const [vBody, setVBody] = useState('')
  const [vUrl, setVUrl] = useState('')

  if (!post || post.deleted) return null

  const isSeed = post.type === 'seed'
  const supplements = childrenOf(state, post.id, 'supplement')
  const verifications = isSeed ? childrenOf(state, post.id, 'verification') : []
  const bookmarked = !!state.myBookmarks[post.id]
  const mySeed = isSeed && post.authorId === ME_ID
  const anyAdopted = verifications.some((v) => v.adopted)

  const submitSupplement = () => {
    const res = createPost({ type: 'supplement', body: suppText, parentId: post.id })
    if (res.error) pushToast(res.error, 'error')
    else {
      setSuppText('')
      pushToast('補足の卵を産みました(24時間後に孵化)', 'gold')
    }
  }

  const submitVerification = () => {
    const res = createPost({ type: 'verification', body: vBody, sourceUrl: vUrl, parentId: post.id })
    if (res.error) pushToast(res.error, 'error')
    else {
      setVerifying(false)
      setVBody('')
      setVUrl('')
      pushToast('検証の卵を産みました(孵化後、タネ主が採用を判断)', 'gold')
    }
  }

  return (
    <div className="overlay" onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        <div className="sheetHandle" />
        <button type="button" className="sheetClose" onClick={onClose} aria-label="閉じる">×</button>

        {isSeed ? (
          <div className="seedDetail">
            <div className="seedHero">
              <span className="seedMark">🌰</span>
              <p className="seedBody">{post.body}</p>
              <div className="seedMeta">
                <span>{state.profiles[post.authorId]?.avatar} {state.profiles[post.authorId]?.displayName} のタネ</span>
              </div>
              <button
                type="button"
                className={`bookmarkBtn ${bookmarked ? 'on' : ''}`}
                onClick={() => toggleBookmark(post.id)}
              >
                {bookmarked ? '★' : '☆'} 気になる {post.bookmarkCount}
              </button>
            </div>

            <h3 className="sheetSection">検証回答 {verifications.length > 0 && `(${verifications.length})`}</h3>
            {verifications.length === 0 && (
              <p className="emptyNote">まだ検証がありません。最初の検証者になろう(残高+10回復)。</p>
            )}
            {verifications.map((v) => (
              <div key={v.id} className="verifyRow">
                <PostCard post={v} compact />
                {mySeed && v.hatched && !anyAdopted && (
                  <button
                    type="button"
                    className="adoptBtn"
                    onClick={() => {
                      const err = adoptVerification(v.id)
                      if (err) pushToast(err, 'error')
                    }}
                  >
                    この検証を採用する(+20 総ほぉ)
                  </button>
                )}
              </div>
            ))}

            {!verifying ? (
              <button type="button" className="primaryBtn" onClick={() => setVerifying(true)}>
                🔍 検証する(証拠が必要・残高+10)
              </button>
            ) : (
              <div className="composerInline">
                <textarea
                  value={vBody}
                  onChange={(e) => setVBody(e.target.value)}
                  placeholder="検証結果を書く(最大120文字)"
                  maxLength={120}
                  rows={3}
                />
                <input
                  value={vUrl}
                  onChange={(e) => setVUrl(e.target.value)}
                  placeholder="証拠の出典URL(必須)"
                  type="url"
                />
                <div className="composerRow">
                  <button type="button" className="ghostBtn" onClick={() => setVerifying(false)}>やめる</button>
                  <button type="button" className="primaryBtn" onClick={submitVerification}>検証を産む</button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <PostCard post={post} revealPunch />
        )}

        {!isSeed && (post.explanation || post.sourceUrl) && (
          <div className="explBox">
            <h3 className="sheetSection">📖 根拠・説明</h3>
            {post.explanation && <p className="explText">{post.explanation}</p>}
            {post.sourceUrl && (
              <a className="sourceChip" href={post.sourceUrl} target="_blank" rel="noreferrer">
                出典を見る ↗
              </a>
            )}
          </div>
        )}

        {!isSeed && (
          <>
            <h3 className="sheetSection">ちなみに…(補足トリビア)</h3>
            {supplements.length === 0 && (
              <p className="emptyNote">補足はまだありません。知っていることがあれば、そっと足そう。</p>
            )}
            {supplements.map((s) => (
              <PostCard key={s.id} post={s} compact />
            ))}
            <div className="composerInline">
              <div className="suppInputWrap">
                <span className="chinamini">ちなみに…</span>
                <input
                  value={suppText}
                  onChange={(e) => setSuppText(e.target.value)}
                  placeholder="追加の知識をひとこと(60文字まで)"
                  maxLength={60}
                />
              </div>
              <div className="composerRow">
                <span className="charCount">{[...suppText].length}/60</span>
                <button type="button" className="primaryBtn small" onClick={submitSupplement} disabled={!suppText.trim()}>
                  補足を産む
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
