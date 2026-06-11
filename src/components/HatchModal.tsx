import { useEffect, useState } from 'react'
import type { Post } from '../types'
import { popCeremony, useAppState } from '../store'
import { EggSvg } from './Icons'

/** 自分の卵が孵化した瞬間のセレモニー。数字がついに判明する */
export function HatchModal() {
  const state = useAppState()
  const postId = state.ceremonyQueue[0]
  const post = postId ? state.posts[postId] : undefined
  if (!post) return null
  return <Ceremony key={post.id} post={post} />
}

function Ceremony({ post }: { post: Post }) {
  const [phase, setPhase] = useState<'crack' | 'reveal'>('crack')
  const [count, setCount] = useState(0)

  useEffect(() => {
    const t = window.setTimeout(() => setPhase('reveal'), 1600)
    return () => window.clearTimeout(t)
  }, [])

  useEffect(() => {
    if (phase !== 'reveal') return
    const target = post.hooCount
    if (target === 0) return
    const duration = Math.min(2400, 600 + target * 30)
    const start = performance.now()
    let raf = 0
    const step = (t: number) => {
      const p = Math.min(1, (t - start) / duration)
      const eased = 1 - Math.pow(1 - p, 3)
      setCount(Math.round(target * eased))
      if (p < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [phase, post.hooCount])

  const big = post.hooCount >= 60
  const zero = post.hooCount === 0

  return (
    <div className="overlay ceremony">
      <div className="ceremonyBox">
        {phase === 'crack' ? (
          <>
            <div className="ceremonyEgg shaking">
              <EggSvg size={120} progress={1} />
            </div>
            <p className="ceremonyText">卵が孵化しています…</p>
          </>
        ) : (
          <>
            <div className={`ceremonyEgg ${big ? 'glow' : ''}`}>
              <EggSvg size={120} hatched />
            </div>
            <div className="ceremonyResult">
              <span className={`ceremonyNum ${big ? 'gold' : ''}`}>{count}</span>
              <span className="ceremonyUnit">ほぉ</span>
            </div>
            <p className="ceremonyBody">
              {post.body}
              {post.punch && <strong className="ceremonyPunch"> {post.punch}</strong>}
            </p>
            <p className="ceremonyText">
              {zero
                ? '森は静かだった…。次の卵に期待。'
                : big
                  ? 'すごい!森じゅうに「ほぉ〜」が響きわたった!'
                  : `${post.hooCount} 人ぶんの「知らなかった」が届きました`}
            </p>
            <button type="button" className="primaryBtn" onClick={popCeremony}>
              巣にもどる
            </button>
          </>
        )}
      </div>
    </div>
  )
}
