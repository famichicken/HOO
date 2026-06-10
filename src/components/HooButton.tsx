import { useEffect, useRef, useState } from 'react'
import type { Post } from '../types'
import { ME_ID, commitHoo, pushToast, useAppState } from '../store'

const COMMIT_DELAY = 1500

interface Particle {
  id: number
  x: number
  text: string
}

/**
 * ほぉボタン。
 * 連打はクライアント側でバッファし、指を離して1.5秒後に
 * 確定値を1回だけ commitHoo(=RPC相当)へ送る。確定後の変更は不可。
 */
export function HooButton({ post, big = false }: { post: Post; big?: boolean }) {
  const state = useAppState()
  const [buffer, setBuffer] = useState(0)
  const [particles, setParticles] = useState<Particle[]>([])
  const [manhooBurst, setManhooBurst] = useState(false)
  const timerRef = useRef<number | null>(null)
  const bufferRef = useRef(0)
  const pid = useRef(0)

  const committed = state.myReactions[post.id]?.amount
  const isMine = post.authorId === ME_ID
  const closed = post.hatched || !post.hatchAt
  const maxPerPost = post.type === 'supplement' ? 3 : 10
  const remaining = state.wallet.remaining

  useEffect(() => {
    return () => {
      // 画面離脱時、バッファが残っていればその場で確定(取りこぼし防止)
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current)
        if (bufferRef.current > 0) commitHoo(post.id, bufferRef.current)
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (isMine) {
    return <div className={`hooBtnState ${big ? 'big' : ''}`}>🪺 あなたの卵</div>
  }
  if (committed !== undefined) {
    return (
      <div className={`hooBtnState committed ${big ? 'big' : ''} ${committed >= maxPerPost ? 'manhoo' : ''}`}>
        {committed >= maxPerPost && post.type !== 'supplement' ? '満ほぉ!' : 'ほぉ'} × {committed}
        {!post.hatched && <span className="hooHint">孵化で答え合わせ</span>}
      </div>
    )
  }
  if (closed) {
    return <div className={`hooBtnState muted ${big ? 'big' : ''}`}>受付終了</div>
  }
  if (remaining <= 0 && buffer === 0) {
    return (
      <div className={`hooBtnState empty ${big ? 'big' : ''}`}>
        残高 0<span className="hooHint">卵を産むと回復します</span>
      </div>
    )
  }

  const cap = Math.min(maxPerPost, remaining)

  const tap = () => {
    if (bufferRef.current >= cap) {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
      timerRef.current = window.setTimeout(fire, COMMIT_DELAY)
      return
    }
    const next = bufferRef.current + 1
    bufferRef.current = next
    setBuffer(next)
    pid.current += 1
    const particle: Particle = {
      id: pid.current,
      x: ((pid.current * 37) % 45) - 22,
      text: next >= maxPerPost && post.type !== 'supplement' ? '満ほぉ!!' : 'ほぉ',
    }
    setParticles((ps) => [...ps.slice(-7), particle])
    if (next >= maxPerPost && post.type !== 'supplement') {
      setManhooBurst(true)
      window.setTimeout(() => setManhooBurst(false), 1200)
    }
    if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(fire, COMMIT_DELAY)
  }

  const fire = () => {
    timerRef.current = null
    const amt = bufferRef.current
    if (amt <= 0) return
    bufferRef.current = 0
    setBuffer(0)
    setParticles([])
    const err = commitHoo(post.id, amt)
    if (err) pushToast(err, 'error')
  }

  return (
    <button
      type="button"
      className={`hooBtn ${big ? 'big' : ''} ${buffer > 0 ? 'active' : ''} ${manhooBurst ? 'burst' : ''}`}
      onPointerDown={(e) => {
        e.preventDefault()
        tap()
      }}
      aria-label="ほぉを入れる"
    >
      <span className="hooBtnFace">
        {buffer === 0 ? (
          <>ほぉ<span className="hooBtnSub">〜</span></>
        ) : (
          <>
            <span className="hooBtnCount">{buffer}</span>
            <span className="hooBtnSub">/{cap}</span>
          </>
        )}
      </span>
      {buffer > 0 && <span className="hooBtnTimer" key={buffer} />}
      <span className="hooParticles" aria-hidden>
        {particles.map((p) => (
          <span key={p.id} className="hooParticle" style={{ '--x': `${p.x}px` } as React.CSSProperties}>
            {p.text}
          </span>
        ))}
      </span>
      {manhooBurst && <span className="manhooRing" aria-hidden />}
    </button>
  )
}
