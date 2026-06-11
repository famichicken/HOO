import { useSyncExternalStore } from 'react'
import type { AppState, Notice, NoticeType, Post, PostType, Profile, Tag, Wallet } from './types'
import { DAY, HOUR, MIN, bizDate, isNightTime } from './lib/time'
import { NPC_PROFILES, SEED_POOL, TRIVIA_POOL } from './lib/content'

const STORAGE_KEY = 'hoo-app-state-v2'
const LEGACY_KEYS = ['hoo-app-state-v1']
const HATCH_MS = 24 * HOUR
const DAILY_GRANT = 10
const WALLET_CAP = 20
const POST_RECOVERY = 5
const VERIFY_RECOVERY = 10
const DAILY_POST_LIMIT = 10
const NPC_SPAWN_INTERVAL = 9 * MIN
const MAX_BACKFILL = 16

export const ME_ID = 'me'

let counter = 0
function uid(): string {
  counter += 1
  return `p-${Date.now().toString(36)}-${counter}-${Math.floor(Math.random() * 1e6).toString(36)}`
}

/** 他の住人たちのほぉの集まり方(孵化時に確定する隠し値) */
function rollNpcFinal(boost = 0): number {
  const r = Math.random()
  let n: number
  if (r < 0.5) n = 2 + Math.floor(Math.random() * 20)
  else if (r < 0.83) n = 20 + Math.floor(Math.random() * 40)
  else if (r < 0.97) n = 60 + Math.floor(Math.random() * 70)
  else n = 130 + Math.floor(Math.random() * 150)
  return n + boost
}

function freshWallet(now: number): Wallet {
  return {
    bizDate: bizDate(now),
    remaining: DAILY_GRANT,
    postRecoveryCount: 0,
    verifyRecoveryUsed: false,
    postedToday: 0,
  }
}

function notice(type: NoticeType, title: string, body: string, postId?: string, at?: number): Notice {
  return { id: uid(), type, title, body, postId, read: false, createdAt: at ?? Date.now() }
}

// ---------------------------------------------------------------------------
// 初期世界の生成(夜の森には、すでに住人がいる)
// ---------------------------------------------------------------------------

function buildWorld(now: number): AppState {
  const profiles: Record<string, Profile> = {}
  for (const n of NPC_PROFILES) {
    profiles[n.id] = {
      id: n.id,
      handle: n.handle,
      displayName: n.displayName,
      avatar: n.avatar,
      totalHoo: n.baseHoo,
      hallOfFameCount: 0,
      verifiedAdoptions: 0,
      createdAt: now - 60 * DAY,
      isNpc: true,
    }
  }

  const posts: Record<string, Post> = {}
  const npcIds = NPC_PROFILES.map((n) => n.id)
  const npcAt = (i: number) => npcIds[i % npcIds.length]

  let poolIdx = 0
  const takeTrivia = () => TRIVIA_POOL[poolIdx++ % TRIVIA_POOL.length]

  const addPost = (p: Partial<Post> & { authorId: string; type: PostType; body: string }): Post => {
    const post: Post = {
      id: uid(),
      hooCount: 0,
      npcFinal: 0,
      hatched: false,
      adopted: false,
      deleted: false,
      bookmarkCount: 0,
      createdAt: now,
      ...p,
    }
    posts[post.id] = post
    return post
  }

  // --- 孵化待ちの卵 12個(最初の数個は数分以内に孵化して、すぐ体験できる) ---
  const eggAges = [
    HATCH_MS - 90 * 1000, // 90秒後に孵化!
    HATCH_MS - 4 * MIN,
    HATCH_MS - 11 * MIN,
    HATCH_MS - 40 * MIN,
    HATCH_MS - 2 * HOUR,
    HATCH_MS - 5 * HOUR,
    HATCH_MS - 8 * HOUR,
    HATCH_MS - 11 * HOUR,
    HATCH_MS - 14 * HOUR,
    HATCH_MS - 17 * HOUR,
    HATCH_MS - 20 * HOUR,
    HATCH_MS - 23 * HOUR,
  ]
  let firstEgg: Post | null = null
  eggAges.forEach((age, i) => {
    const t = takeTrivia()
    const created = now - age
    const p = addPost({
      authorId: npcAt(i),
      type: 'trivia',
      body: t.lead,
      punch: t.punch,
      explanation: t.explanation,
      tag: t.tag,
      createdAt: created,
      hatchAt: created + HATCH_MS,
      npcFinal: rollNpcFinal(),
    })
    if (i === 0) firstEgg = p
  })

  // 最初に孵化する卵(ラッコ)には補足をひとつ(補足トリビアのデモ)
  if (firstEgg) {
    const fe = firstEgg as Post
    addPost({
      authorId: npcAt(5),
      type: 'supplement',
      parentId: fe.id,
      body: 'ラッコの毛は動物界最高密度。1平方cmに10万本以上生えている。',
      createdAt: fe.createdAt + 20 * MIN,
      hatchAt: fe.createdAt + 20 * MIN + HATCH_MS,
      npcFinal: 1 + Math.floor(Math.random() * 8),
    })
  }

  // --- 今日すでに孵化した卵 6個 ---
  let starHatched: Post | null = null
  for (let i = 0; i < 6; i++) {
    const t = takeTrivia()
    const hatchedAt = now - (0.5 + i * 1.7) * HOUR
    const p = addPost({
      authorId: npcAt(i + 3),
      type: 'trivia',
      body: t.lead,
      punch: t.punch,
      explanation: t.explanation,
      tag: t.tag,
      createdAt: hatchedAt - HATCH_MS,
      hatchAt: hatchedAt,
      hatched: true,
      hooCount: rollNpcFinal(i === 0 ? 40 : 0),
    })
    if (i === 0) starHatched = p // 先頭はキノコのトリビア(プール13番目)
  }

  // 今日の話題作には補足がつく
  if (starHatched) {
    const sh = starHatched as Post
    addPost({
      authorId: npcAt(7),
      type: 'supplement',
      parentId: sh.id,
      body: '世界最大の生物もキノコ(ナラタケ菌)。米国で東京ドーム190個分に広がる。',
      createdAt: sh.hatchAt! + 30 * MIN,
      hatchAt: sh.hatchAt! + 30 * MIN + HATCH_MS,
      npcFinal: 2 + Math.floor(Math.random() * 10),
    })
  }

  // --- 過去2週間の孵化履歴(ランキング・殿堂のため) ---
  for (let i = 0; i < 10; i++) {
    const t = takeTrivia()
    const hatchedAt = now - (1 + i * 1.55) * DAY
    addPost({
      authorId: npcAt(i),
      type: 'trivia',
      body: t.lead,
      punch: t.punch,
      explanation: t.explanation,
      tag: t.tag,
      createdAt: hatchedAt - HATCH_MS,
      hatchAt: hatchedAt,
      hatched: true,
      hooCount: rollNpcFinal(i % 4 === 0 ? 80 : 0),
    })
  }

  // --- タネと検証 ---
  const seed1 = addPost({
    authorId: npcAt(1),
    type: 'seed',
    body: SEED_POOL[0], // ナポリタン
    createdAt: now - 2 * DAY,
    bookmarkCount: 23,
  })
  const v1 = addPost({
    authorId: npcAt(4),
    type: 'verification',
    parentId: seed1.id,
    body: 'ナポリ在住の友人に確認。現地のメニューには無く、横浜のホテル発祥とされる説が有力。',
    sourceUrl: 'https://example.com/naporitan-yokohama',
    createdAt: now - 1.4 * DAY,
    hatchAt: now - 1.4 * DAY + HATCH_MS,
    hatched: true,
    hooCount: 47,
  })
  v1.adopted = true
  profiles[v1.authorId].verifiedAdoptions += 1

  const seed2 = addPost({
    authorId: npcAt(6),
    type: 'seed',
    body: SEED_POOL[3], // パンダのしっぽ
    createdAt: now - 8 * HOUR,
    bookmarkCount: 11,
  })
  addPost({
    authorId: npcAt(9),
    type: 'verification',
    parentId: seed2.id,
    body: '動物園で確認してきた。しっぽは白い。座っていると見えないだけだった。',
    sourceUrl: 'https://example.com/panda-tail-photo',
    createdAt: now - 3 * HOUR,
    hatchAt: now - 3 * HOUR + HATCH_MS,
    npcFinal: rollNpcFinal(),
  })

  addPost({
    authorId: npcAt(8),
    type: 'seed',
    body: SEED_POOL[2], // シュークリーム
    createdAt: now - 5 * HOUR,
    bookmarkCount: 6,
  })

  return {
    onboarded: false,
    meId: null,
    hidePunchInFeed: false,
    profiles,
    posts,
    myReactions: {},
    myBookmarks: {},
    passed: {},
    reported: {},
    wallet: freshWallet(now),
    notifications: [],
    timeOffset: 0,
    now,
    lastNpcSpawnAt: now,
    npcCursor: poolIdx,
    ceremonyQueue: [],
  }
}

// ---------------------------------------------------------------------------
// ストア本体
// ---------------------------------------------------------------------------

let state: AppState = load()
const listeners = new Set<() => void>()

function load(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const s = JSON.parse(raw) as AppState
      s.now = Date.now() + s.timeOffset
      s.hidePunchInFeed = !!s.hidePunchInFeed
      return s
    }
  } catch {
    // 壊れていたら作り直す
  }
  // 旧バージョンのデータがあればプロフィールだけ引き継いで世界を作り直す
  const world = buildWorld(Date.now())
  for (const key of LEGACY_KEYS) {
    try {
      const raw = localStorage.getItem(key)
      if (!raw) continue
      const old = JSON.parse(raw) as Partial<AppState>
      const oldMe = old.profiles?.[ME_ID]
      if (old.onboarded && oldMe) {
        world.onboarded = true
        world.meId = ME_ID
        world.profiles[ME_ID] = { ...oldMe, totalHoo: oldMe.totalHoo ?? 0 }
      }
      localStorage.removeItem(key)
      break
    } catch {
      // 旧データが読めなければ無視
    }
  }
  return world
}

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // private mode などでは諦める
  }
}

function emit() {
  persist()
  for (const fn of listeners) fn()
}

export function subscribe(fn: () => void): () => void {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

export function getState(): AppState {
  return state
}

export function useAppState(): AppState {
  return useSyncExternalStore(subscribe, getState)
}

// --- トースト(軽量メッセージ) ---
export type Toast = { id: string; text: string; kind: 'info' | 'error' | 'gold' }
let toasts: Toast[] = []
const toastListeners = new Set<() => void>()
export function subscribeToasts(fn: () => void): () => void {
  toastListeners.add(fn)
  return () => toastListeners.delete(fn)
}
export function getToasts(): Toast[] {
  return toasts
}
export function useToasts(): Toast[] {
  return useSyncExternalStore(subscribeToasts, getToasts)
}
export function pushToast(text: string, kind: Toast['kind'] = 'info') {
  const t = { id: uid(), text, kind }
  toasts = [...toasts, t]
  for (const fn of toastListeners) fn()
  setTimeout(() => {
    toasts = toasts.filter((x) => x.id !== t.id)
    for (const fn of toastListeners) fn()
  }, 2600)
}

// ---------------------------------------------------------------------------
// 時間の経過処理(wallet日替わり / NPCの産卵 / 孵化バッチ)
// ---------------------------------------------------------------------------

function processTime(next: AppState): AppState {
  const now = next.now

  // 1) wallet 日替わり(JST 04:00)
  if (next.wallet.bizDate !== bizDate(now)) {
    next.wallet = freshWallet(now)
    if (next.onboarded) {
      next.notifications = [
        notice('balance_reset', '朝が来ました', `ほぉ残高が ${DAILY_GRANT} に回復しました。今日も良い「ほぉ」を。`, undefined, now),
        ...next.notifications,
      ]
    }
  }

  // 2) NPCの産卵(時間スキップ時はまとめて湧く)
  let spawned = 0
  while (now - next.lastNpcSpawnAt >= NPC_SPAWN_INTERVAL && spawned < MAX_BACKFILL) {
    next.lastNpcSpawnAt += NPC_SPAWN_INTERVAL
    const at = next.lastNpcSpawnAt
    const author = NPC_PROFILES[Math.floor(Math.random() * NPC_PROFILES.length)].id
    if (next.npcCursor % 6 === 5) {
      const body = SEED_POOL[Math.floor(next.npcCursor / 6) % SEED_POOL.length]
      const p: Post = {
        id: uid(), authorId: author, type: 'seed', body,
        hooCount: 0, npcFinal: 0, hatched: false, adopted: false, deleted: false,
        bookmarkCount: 2 + Math.floor(Math.random() * 18), createdAt: at,
      }
      next.posts = { ...next.posts, [p.id]: p }
    } else {
      const t = TRIVIA_POOL[next.npcCursor % TRIVIA_POOL.length]
      const p: Post = {
        id: uid(), authorId: author, type: 'trivia',
        body: t.lead, punch: t.punch, explanation: t.explanation, tag: t.tag,
        hooCount: 0, npcFinal: rollNpcFinal(), hatched: false, adopted: false, deleted: false,
        bookmarkCount: 0, createdAt: at, hatchAt: at + HATCH_MS,
      }
      next.posts = { ...next.posts, [p.id]: p }
    }
    next.npcCursor += 1
    spawned += 1
  }
  if (now - next.lastNpcSpawnAt >= NPC_SPAWN_INTERVAL) {
    // バックフィル上限を超えたぶんは湧かせずカーソルだけ進める
    next.lastNpcSpawnAt = now
  }

  // 3) 孵化バッチ
  const newNotices: Notice[] = []
  let posts = next.posts
  let changed = false
  for (const id of Object.keys(posts)) {
    const p = posts[id]
    if (!p.hatchAt || p.hatched || p.deleted || p.hatchAt > now) continue
    if (!changed) {
      posts = { ...posts }
      changed = true
    }
    const mine = next.myReactions[p.id]?.amount ?? 0
    const final = p.authorId === ME_ID ? p.npcFinal + p.hooCount : p.npcFinal + mine
    const hatchedPost: Post = { ...p, hatched: true, hooCount: final }
    posts[id] = hatchedPost

    const author = next.profiles[p.authorId]
    if (author) {
      next.profiles = {
        ...next.profiles,
        [p.authorId]: { ...author, totalHoo: author.totalHoo + final },
      }
    }

    if (p.authorId === ME_ID) {
      newNotices.push(
        notice('hatch_own', 'あなたの卵が孵化しました', `結果: ${final} ほぉ`, p.id, p.hatchAt),
      )
      next.ceremonyQueue = [...next.ceremonyQueue, p.id]
    } else if (mine > 0) {
      newNotices.push(
        notice('hatch_warmed', 'あなたが温めた卵が孵化', `結果: ${final} ほぉ(あなたの見立て: ${mine} ほぉ)`, p.id, p.hatchAt),
      )
    }

    // 自分の検証が孵化 → NPCのタネ主が採用してくれる(まだ採用が無ければ)
    if (hatchedPost.type === 'verification' && hatchedPost.authorId === ME_ID && hatchedPost.parentId) {
      const parent = posts[hatchedPost.parentId] ?? next.posts[hatchedPost.parentId]
      const siblingAdopted = Object.values(posts).some(
        (s) => s.parentId === hatchedPost.parentId && s.adopted,
      )
      if (parent && parent.authorId !== ME_ID && !siblingAdopted) {
        posts[id] = { ...hatchedPost, adopted: true }
        const me = next.profiles[ME_ID]
        next.profiles = {
          ...next.profiles,
          [ME_ID]: {
            ...me,
            totalHoo: me.totalHoo + 20,
            verifiedAdoptions: me.verifiedAdoptions + 1,
          },
        }
        newNotices.push(
          notice('adopted', '検証が採用されました', `タネ主があなたの検証を採用。ボーナス +20 総ほぉ!`, p.id, p.hatchAt),
        )
      }
    }
  }
  if (changed) next.posts = posts
  if (newNotices.length > 0) {
    next.notifications = [...newNotices.reverse(), ...next.notifications].slice(0, 100)
  }
  return next
}

export function tick() {
  const next: AppState = { ...state, now: Date.now() + state.timeOffset }
  state = processTime(next)
  emit()
}

/** デモ用: 時間をスキップ(孵化やNPC産卵もまとめて進む) */
export function skipTime(ms: number) {
  const next: AppState = {
    ...state,
    timeOffset: state.timeOffset + ms,
    now: Date.now() + state.timeOffset + ms,
  }
  state = processTime(next)
  emit()
  pushToast(`時間を ${Math.round(ms / HOUR)} 時間すすめました`, 'info')
}

// ---------------------------------------------------------------------------
// アクション(仕様書5.1のRPC相当)
// ---------------------------------------------------------------------------

export function completeOnboarding(handle: string, displayName: string, avatar: string) {
  const me: Profile = {
    id: ME_ID,
    handle,
    displayName,
    avatar,
    totalHoo: 0,
    hallOfFameCount: 0,
    verifiedAdoptions: 0,
    createdAt: state.now,
    isNpc: false,
  }
  state = {
    ...state,
    onboarded: true,
    meId: ME_ID,
    profiles: { ...state.profiles, [ME_ID]: me },
  }
  emit()
}

/** commit_hoo RPC 相当。エラー文字列を返す(成功時 null) */
export function commitHoo(postId: string, amount: number): string | null {
  const p = state.posts[postId]
  if (!p || p.deleted) return 'この卵は見つかりませんでした'
  if (!p.hatchAt) return 'タネにはほぉを入れられません'
  if (p.hatched) return 'この卵はもう孵化しています'
  if (p.authorId === ME_ID) return '自分の卵は温められません(セルフほぉ禁止)'
  if (state.myReactions[postId]) return 'この卵にはもう、ほぉを入れています'
  const max = p.type === 'supplement' ? 3 : 10
  const amt = Math.max(1, Math.min(max, Math.floor(amount)))
  if (state.wallet.remaining < amt) return 'ほぉ残高が足りません。卵を産むと回復します'

  state = {
    ...state,
    wallet: { ...state.wallet, remaining: state.wallet.remaining - amt },
    myReactions: { ...state.myReactions, [postId]: { amount: amt, at: state.now } },
    posts: { ...state.posts, [postId]: { ...p, hooCount: p.hooCount } },
  }
  emit()
  return null
}

export interface CreatePostInput {
  type: PostType
  body: string
  punch?: string
  explanation?: string
  tag?: Tag
  sourceUrl?: string
  parentId?: string
}

export function createPost(input: CreatePostInput): { error?: string; post?: Post } {
  const body = input.body.trim()
  const punch = input.punch?.trim() || undefined
  const explanation = input.explanation?.trim() || undefined
  if (input.type === 'trivia') {
    if (!body) return { error: '前段(ふり)を入れてください' }
    if (!punch) return { error: '後段(オチ)を入れてください' }
    if ([...body].length > 60) return { error: '前段は60文字までです' }
    if ([...punch].length > 60) return { error: '後段は60文字までです' }
    if (explanation && [...explanation].length > 200) return { error: '根拠・説明は200文字までです' }
  } else {
    const maxLen = input.type === 'supplement' ? 60 : 120
    if (!body) return { error: '本文を入れてください' }
    if ([...body].length > maxLen) return { error: `本文は${maxLen}文字までです` }
  }
  if (state.wallet.postedToday >= DAILY_POST_LIMIT) return { error: '投稿は1日10件までです' }
  if (input.type === 'verification') {
    if (!input.parentId) return { error: '検証先のタネがありません' }
    if (!input.sourceUrl?.trim()) return { error: '検証には証拠(出典URL)が必要です' }
  }
  if (input.type === 'supplement' && !input.parentId) return { error: '補足先の投稿がありません' }

  const now = state.now
  const post: Post = {
    id: uid(),
    authorId: ME_ID,
    type: input.type,
    parentId: input.parentId,
    body,
    punch: input.type === 'trivia' ? punch : undefined,
    explanation: input.type === 'trivia' ? explanation : undefined,
    tag: input.tag,
    sourceUrl: input.sourceUrl?.trim() || undefined,
    hooCount: 0,
    // 夜間(22時〜2時)はフクロウたちの活動時間。少しだけ注目されやすい
    npcFinal:
      input.type === 'seed' ? 0
      : input.type === 'supplement' ? Math.floor(Math.random() * 12)
      : rollNpcFinal(isNightTime(now) ? 8 : 0) + 3,
    hatchAt: input.type === 'seed' ? undefined : now + HATCH_MS,
    hatched: false,
    adopted: false,
    deleted: false,
    bookmarkCount: 0,
    createdAt: now,
  }

  let wallet = { ...state.wallet, postedToday: state.wallet.postedToday + 1 }
  let recovered = 0
  if (post.type === 'trivia' && wallet.postRecoveryCount < 2) {
    recovered = POST_RECOVERY
    wallet = {
      ...wallet,
      remaining: Math.min(wallet.remaining + POST_RECOVERY, WALLET_CAP),
      postRecoveryCount: wallet.postRecoveryCount + 1,
    }
  } else if (post.type === 'verification' && !wallet.verifyRecoveryUsed) {
    recovered = VERIFY_RECOVERY
    wallet = {
      ...wallet,
      remaining: Math.min(wallet.remaining + VERIFY_RECOVERY, WALLET_CAP),
      verifyRecoveryUsed: true,
    }
  }

  state = {
    ...state,
    posts: { ...state.posts, [post.id]: post },
    wallet,
  }
  emit()
  if (recovered > 0) pushToast(`残高 +${recovered} ほぉ 回復!`, 'gold')
  return { post }
}

export function deletePost(postId: string): string | null {
  const p = state.posts[postId]
  if (!p || p.authorId !== ME_ID) return '削除できません'
  if (p.hatched) return '孵化済みの投稿は削除できません'
  state = { ...state, posts: { ...state.posts, [postId]: { ...p, deleted: true } } }
  emit()
  return null
}

/** 一覧での後段(オチ)表示を切り替え */
export function setHidePunchInFeed(hide: boolean) {
  state = { ...state, hidePunchInFeed: hide }
  emit()
}

export function passPost(postId: string) {
  state = { ...state, passed: { ...state.passed, [postId]: true } }
  emit()
}

export function toggleBookmark(seedId: string) {
  const p = state.posts[seedId]
  if (!p || p.type !== 'seed') return
  const has = !!state.myBookmarks[seedId]
  const myBookmarks = { ...state.myBookmarks }
  if (has) delete myBookmarks[seedId]
  else myBookmarks[seedId] = true
  state = {
    ...state,
    myBookmarks,
    posts: {
      ...state.posts,
      [seedId]: { ...p, bookmarkCount: Math.max(0, p.bookmarkCount + (has ? -1 : 1)) },
    },
  }
  emit()
}

export function adoptVerification(verificationId: string): string | null {
  const v = state.posts[verificationId]
  if (!v || v.type !== 'verification' || !v.parentId) return '採用できません'
  const seed = state.posts[v.parentId]
  if (!seed || seed.authorId !== ME_ID) return '自分のタネの検証だけ採用できます'
  if (!v.hatched) return '孵化前の検証は採用できません'
  const already = Object.values(state.posts).some((s) => s.parentId === v.parentId && s.adopted)
  if (already) return 'すでに採用済みの検証があります'

  const author = state.profiles[v.authorId]
  state = {
    ...state,
    posts: { ...state.posts, [verificationId]: { ...v, adopted: true } },
    profiles: {
      ...state.profiles,
      [v.authorId]: {
        ...author,
        totalHoo: author.totalHoo + 20,
        verifiedAdoptions: author.verifiedAdoptions + 1,
      },
    },
  }
  emit()
  pushToast('検証を採用しました(検証者に +20 総ほぉ)', 'gold')
  return null
}

export function reportPost(postId: string) {
  state = { ...state, reported: { ...state.reported, [postId]: true } }
  emit()
  pushToast('通報を受け付けました。ご協力ありがとうございます', 'info')
}

export function markAllNoticesRead() {
  if (!state.notifications.some((n) => !n.read)) return
  state = {
    ...state,
    notifications: state.notifications.map((n) => (n.read ? n : { ...n, read: true })),
  }
  emit()
}

export function popCeremony() {
  state = { ...state, ceremonyQueue: state.ceremonyQueue.slice(1) }
  emit()
}

export function resetWorld() {
  localStorage.removeItem(STORAGE_KEY)
  state = buildWorld(Date.now())
  emit()
}
