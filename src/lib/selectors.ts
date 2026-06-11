import type { AppState, Post, Profile } from '../types'
import { HOUR, weekKey, weekStart } from './time'

/** 前段+後段をつないだ全文(ランキング等の一覧表示用) */
export function fullText(p: Post): string {
  return p.punch ? `${p.body} ${p.punch}` : p.body
}

export function isVisible(state: AppState, p: Post): boolean {
  return !p.deleted && !state.reported[p.id]
}

export function allVisible(state: AppState): Post[] {
  return Object.values(state.posts).filter((p) => isVisible(state, p))
}

/** 巣: 孵化待ちの卵(残り時間が近い順 = もうすぐ孵化する卵を上に) */
export function eggFeed(state: AppState): Post[] {
  return allVisible(state)
    .filter((p) => (p.type === 'trivia' || p.type === 'verification') && p.hatchAt && !p.hatched)
    .sort((a, b) => (a.hatchAt ?? 0) - (b.hatchAt ?? 0))
}

/** 巣: 最近孵化した卵(新しい順) */
export function recentlyHatched(state: AppState, withinMs = 24 * HOUR): Post[] {
  return allVisible(state)
    .filter(
      (p) =>
        (p.type === 'trivia' || p.type === 'verification') &&
        p.hatched &&
        p.hatchAt &&
        state.now - p.hatchAt <= withinMs,
    )
    .sort((a, b) => (b.hatchAt ?? 0) - (a.hatchAt ?? 0))
}

export function seeds(state: AppState, order: 'hot' | 'new'): Post[] {
  const list = allVisible(state).filter((p) => p.type === 'seed')
  if (order === 'hot') return list.sort((a, b) => b.bookmarkCount - a.bookmarkCount)
  return list.sort((a, b) => b.createdAt - a.createdAt)
}

export function childrenOf(state: AppState, parentId: string, type?: Post['type']): Post[] {
  return allVisible(state)
    .filter((p) => p.parentId === parentId && (!type || p.type === type))
    .sort((a, b) => a.createdAt - b.createdAt)
}

export function myPosts(state: AppState): Post[] {
  return Object.values(state.posts)
    .filter((p) => p.authorId === 'me' && !p.deleted)
    .sort((a, b) => b.createdAt - a.createdAt)
}

/** 今週(月曜04:00 JST〜)に孵化したトリビア/検証 TOP10 */
export function weeklyTopPosts(state: AppState): Post[] {
  const start = weekStart(state.now)
  return allVisible(state)
    .filter(
      (p) =>
        (p.type === 'trivia' || p.type === 'verification') &&
        p.hatched &&
        p.hatchAt !== undefined &&
        p.hatchAt >= start,
    )
    .sort((a, b) => b.hooCount - a.hooCount)
    .slice(0, 10)
}

export function weeklyTopUsers(state: AppState): { profile: Profile; hoo: number }[] {
  const start = weekStart(state.now)
  const sums = new Map<string, number>()
  for (const p of allVisible(state)) {
    if (!p.hatched || p.hatchAt === undefined || p.hatchAt < start) continue
    sums.set(p.authorId, (sums.get(p.authorId) ?? 0) + p.hooCount)
  }
  return [...sums.entries()]
    .map(([id, hoo]) => ({ profile: state.profiles[id], hoo }))
    .filter((x) => x.profile)
    .sort((a, b) => b.hoo - a.hoo)
    .slice(0, 10)
}

/** 殿堂: 完了した各週の1位投稿(新しい週から) */
export function hallOfFame(state: AppState): { week: string; post: Post }[] {
  const currentWeek = weekKey(state.now)
  const byWeek = new Map<string, Post>()
  for (const p of allVisible(state)) {
    if (p.type !== 'trivia' && p.type !== 'verification') continue
    if (!p.hatched || p.hatchAt === undefined) continue
    const wk = weekKey(p.hatchAt)
    if (wk >= currentWeek) continue
    const cur = byWeek.get(wk)
    if (!cur || p.hooCount > cur.hooCount) byWeek.set(wk, p)
  }
  return [...byWeek.entries()]
    .map(([week, post]) => ({ week, post }))
    .sort((a, b) => (a.week < b.week ? 1 : -1))
}

export function hallOfFameCountOf(state: AppState, userId: string): number {
  return hallOfFame(state).filter((h) => h.post.authorId === userId).length
}

export function unreadCount(state: AppState): number {
  return state.notifications.filter((n) => !n.read).length
}
