/** フクロウのロゴ(オリジナル描き起こし) */
export function OwlLogo({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden>
      {/* 耳羽 */}
      <path d="M14 18 L20 4 L28 14 Z" fill="#3b3566" />
      <path d="M50 18 L44 4 L36 14 Z" fill="#3b3566" />
      {/* 体 */}
      <ellipse cx="32" cy="36" rx="22" ry="24" fill="#4a4380" />
      {/* おなか */}
      <ellipse cx="32" cy="44" rx="13" ry="14" fill="#f6e7c8" />
      <path d="M26 40 q3 3 6 0 q3 3 6 0" stroke="#d9c49a" strokeWidth="1.6" fill="none" />
      <path d="M25 46 q3 3 7 0 q3 3 7 0" stroke="#d9c49a" strokeWidth="1.6" fill="none" />
      {/* 目のまわり */}
      <circle cx="23" cy="26" r="9.5" fill="#f6e7c8" />
      <circle cx="41" cy="26" r="9.5" fill="#f6e7c8" />
      {/* 目 */}
      <circle cx="23" cy="26" r="5" fill="#1d1a33" />
      <circle cx="41" cy="26" r="5" fill="#1d1a33" />
      <circle cx="24.6" cy="24.4" r="1.6" fill="#fff" />
      <circle cx="42.6" cy="24.4" r="1.6" fill="#fff" />
      {/* くちばし */}
      <path d="M32 30 L28.5 34 L32 38 L35.5 34 Z" fill="#f2a33c" />
      {/* 足 */}
      <path d="M26 59 l-2 4 M26 59 l0 4 M26 59 l2 4" stroke="#f2a33c" strokeWidth="2" strokeLinecap="round" />
      <path d="M38 59 l-2 4 M38 59 l0 4 M38 59 l2 4" stroke="#f2a33c" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

/** 卵。progress(0〜1)が進むほどヒビが深くなる */
export function EggSvg({ size = 40, progress = 0, hatched = false }: { size?: number; progress?: number; hatched?: boolean }) {
  if (hatched) {
    return (
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden>
        {/* 割れた殻から覗くひな */}
        <path d="M10 30 a14 12 0 0 0 28 0 l-3 -4 -4 4 -4 -5 -5 5 -4 -4 -5 4 Z" fill="#f6e7c8" stroke="#d9c49a" />
        <circle cx="24" cy="22" r="9" fill="#ffd76e" />
        <circle cx="21" cy="21" r="1.7" fill="#1d1a33" />
        <circle cx="27" cy="21" r="1.7" fill="#1d1a33" />
        <path d="M24 23.5 l-2 2.2 h4 Z" fill="#f2a33c" />
        <path d="M16 16 l3 -4 M32 16 l-3 -4" stroke="#ffd76e" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    )
  }
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden>
      <path
        d="M24 6 C15 6 10 18 10 27 a14 14 0 0 0 28 0 C38 18 33 6 24 6 Z"
        fill="#f6e7c8"
        stroke="#d9c49a"
        strokeWidth="1.5"
      />
      <ellipse cx="19" cy="16" rx="3.4" ry="5" fill="#fff8e9" opacity="0.9" />
      {progress > 0.45 && (
        <path d="M20 26 l4 3 l-3 4" stroke="#b89d6c" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      )}
      {progress > 0.75 && (
        <path d="M28 22 l3 4 l-4 2 l3 4" stroke="#b89d6c" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      )}
      {progress > 0.92 && (
        <path d="M15 30 l4 -2 l1 4 M30 14 l-2 4" stroke="#a8895a" strokeWidth="1.7" fill="none" strokeLinecap="round" />
      )}
    </svg>
  )
}

/** 孵化までの残り時間リング付きの卵 */
export function EggTimer({
  size = 52,
  progress,
  hatched = false,
}: {
  size?: number
  progress: number // 0(産みたて)〜1(孵化)
  hatched?: boolean
}) {
  const r = 46
  const c = 2 * Math.PI * r
  const clamped = Math.max(0, Math.min(1, progress))
  return (
    <div className="eggTimer" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 100 100" className="eggTimerRing" aria-hidden>
        <circle cx="50" cy="50" r={r} stroke="rgba(255,255,255,0.12)" strokeWidth="6" fill="none" />
        <circle
          cx="50"
          cy="50"
          r={r}
          stroke={hatched ? '#ffd76e' : clamped > 0.9 ? '#ff9d5c' : '#8d83d6'}
          strokeWidth="6"
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - clamped)}
          transform="rotate(-90 50 50)"
        />
      </svg>
      <div className="eggTimerEgg">
        <EggSvg size={size * 0.62} progress={clamped} hatched={hatched} />
      </div>
    </div>
  )
}

export function FeatherIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M20 4 C12 4 5 10 4 20 C13 20 19 14 20 4 Z"
        fill="#ffd76e"
        opacity="0.9"
      />
      <path d="M4 20 L17 7" stroke="#b8860b" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  )
}
