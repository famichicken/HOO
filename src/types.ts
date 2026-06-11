export const TAGS = [
  '生きもの',
  'たべもの',
  'ことば',
  'からだ',
  '歴史',
  '科学',
  'ご当地',
  'その他',
] as const

export type Tag = (typeof TAGS)[number]

export type PostType = 'trivia' | 'seed' | 'verification' | 'supplement'

export interface Profile {
  id: string
  handle: string
  displayName: string
  avatar: string // emoji
  totalHoo: number
  hallOfFameCount: number
  verifiedAdoptions: number
  createdAt: number
  isNpc: boolean
}

export interface Post {
  id: string
  authorId: string
  type: PostType
  parentId?: string
  /** トリビアの場合は前段(ふり)。他typeは本文 */
  body: string
  /** 後段(オチ)。トリビアのみ */
  punch?: string
  /** 根拠・説明。詳細を開いた人だけが読める */
  explanation?: string
  tag?: Tag
  sourceUrl?: string
  /** 孵化後にのみ意味を持つ確定ほぉ数。孵化前はUIに出さない */
  hooCount: number
  /** シミュレーション上の「他の住人たち」からのほぉ。孵化時に確定する隠し値 */
  npcFinal: number
  hatchAt?: number
  hatched: boolean
  adopted: boolean
  deleted: boolean
  bookmarkCount: number
  createdAt: number
}

export interface Wallet {
  bizDate: string
  remaining: number
  postRecoveryCount: number
  verifyRecoveryUsed: boolean
  postedToday: number
}

export type NoticeType =
  | 'hatch_own'
  | 'hatch_warmed'
  | 'adopted'
  | 'hall_of_fame'
  | 'balance_reset'

export interface Notice {
  id: string
  type: NoticeType
  title: string
  body: string
  postId?: string
  read: boolean
  createdAt: number
}

export interface AppState {
  onboarded: boolean
  meId: string | null
  /** 一覧で後段(オチ)を隠すか(トグルで切替) */
  hidePunchInFeed: boolean
  profiles: Record<string, Profile>
  posts: Record<string, Post>
  /** 自分が入れた確定ほぉ post_id -> amount */
  myReactions: Record<string, { amount: number; at: number }>
  myBookmarks: Record<string, true>
  /** 見送った投稿 */
  passed: Record<string, true>
  reported: Record<string, true>
  wallet: Wallet
  notifications: Notice[]
  timeOffset: number
  now: number
  lastNpcSpawnAt: number
  npcCursor: number
  /** 孵化セレモニー待ちの自分の投稿 */
  ceremonyQueue: string[]
}
