export const SEC = 1000
export const MIN = 60 * SEC
export const HOUR = 60 * MIN
export const DAY = 24 * HOUR

/**
 * JST 04:00 区切りの「営業日」キー。
 * JST = UTC+9 なので、now + 9h - 4h = now + 5h をUTC日付で切ると
 * JST 04:00 がちょうど日付境界になる。
 */
export function bizDate(now: number): string {
  return new Date(now + 5 * HOUR).toISOString().slice(0, 10)
}

/** 週キー(月曜04:00 JST 始まり)。その週の月曜日のISO日付を返す */
export function weekKey(now: number): string {
  const shifted = new Date(now + 5 * HOUR)
  const dow = shifted.getUTCDay() // 0=日
  const back = (dow + 6) % 7 // 月曜まで戻る日数
  const monday = new Date(
    Date.UTC(shifted.getUTCFullYear(), shifted.getUTCMonth(), shifted.getUTCDate() - back),
  )
  return monday.toISOString().slice(0, 10)
}

/** 週の開始エポック(月曜04:00 JST) */
export function weekStart(now: number): number {
  return Date.parse(weekKey(now) + 'T00:00:00Z') - 5 * HOUR
}

export function formatCountdown(ms: number): string {
  if (ms <= 0) return '00:00:00'
  const h = Math.floor(ms / HOUR)
  const m = Math.floor((ms % HOUR) / MIN)
  const s = Math.floor((ms % MIN) / SEC)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${pad(h)}:${pad(m)}:${pad(s)}`
}

export function formatRelative(ms: number): string {
  if (ms < MIN) return 'たった今'
  if (ms < HOUR) return `${Math.floor(ms / MIN)}分前`
  if (ms < DAY) return `${Math.floor(ms / HOUR)}時間前`
  return `${Math.floor(ms / DAY)}日前`
}

export function formatJst(epoch: number): string {
  const d = new Date(epoch + 9 * HOUR)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getUTCMonth() + 1}/${d.getUTCDate()} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`
}

/** 夜間ブースト判定(フクロウは夜行性: JST 22時〜2時) */
export function isNightTime(now: number): boolean {
  const h = new Date(now + 9 * HOUR).getUTCHours()
  return h >= 22 || h < 2
}
