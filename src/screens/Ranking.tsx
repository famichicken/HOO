import { useState } from 'react'
import { ME_ID, useAppState } from '../store'
import { fullText, hallOfFame, weeklyTopPosts, weeklyTopUsers } from '../lib/selectors'
import { weekKey } from '../lib/time'

const MEDALS = ['🥇', '🥈', '🥉']

export function Ranking({ onOpenPost }: { onOpenPost: (id: string) => void }) {
  const state = useAppState()
  const [tab, setTab] = useState<'weekly' | 'hall'>('weekly')
  const posts = weeklyTopPosts(state)
  const users = weeklyTopUsers(state)
  const hall = hallOfFame(state)

  return (
    <div className="screen">
      <div className="screenIntro">
        <h2>ランキング</h2>
        <p>今週(月曜04:00 JST〜)に孵化した卵の記録。</p>
      </div>
      <div className="segmented">
        <button type="button" className={tab === 'weekly' ? 'on' : ''} onClick={() => setTab('weekly')}>
          📅 週間
        </button>
        <button type="button" className={tab === 'hall' ? 'on' : ''} onClick={() => setTab('hall')}>
          👑 殿堂
        </button>
      </div>

      {tab === 'weekly' && (
        <>
          <h3 className="rankSection">今週の最多ほぉトリビア TOP10</h3>
          {posts.length === 0 && <p className="emptyNote">今週はまだ孵化した卵がありません。</p>}
          <ol className="rankList">
            {posts.map((p, i) => (
              <li key={p.id} className="rankItem clickable" onClick={() => onOpenPost(p.id)}>
                <span className="rankNo">{MEDALS[i] ?? `${i + 1}.`}</span>
                <div className="rankBody">
                  <p>{fullText(p)}</p>
                  <span className="cardMeta">
                    {state.profiles[p.authorId]?.avatar} {state.profiles[p.authorId]?.displayName}
                  </span>
                </div>
                <span className="rankHoo">{p.hooCount}<small>ほぉ</small></span>
              </li>
            ))}
          </ol>

          <h3 className="rankSection">今週の総ほぉユーザー TOP10</h3>
          <ol className="rankList">
            {users.map((u, i) => (
              <li key={u.profile.id} className={`rankItem ${u.profile.id === ME_ID ? 'meRow' : ''}`}>
                <span className="rankNo">{MEDALS[i] ?? `${i + 1}.`}</span>
                <div className="rankBody">
                  <p>
                    {u.profile.avatar} {u.profile.displayName}
                    {u.profile.id === ME_ID && '(あなた)'}
                  </p>
                  <span className="cardMeta">@{u.profile.handle}</span>
                </div>
                <span className="rankHoo">{u.hoo}<small>ほぉ</small></span>
              </li>
            ))}
          </ol>
        </>
      )}

      {tab === 'hall' && (
        <>
          <h3 className="rankSection">殿堂 — 各週の頂点に立った卵たち</h3>
          {hall.length === 0 && <p className="emptyNote">まだ殿堂入りはありません。</p>}
          {hall.map((h) => (
            <article key={h.week} className="card hallCard clickable" onClick={() => onOpenPost(h.post.id)}>
              <div className="hallWeek">👑 {h.week} の週</div>
              <p className="cardBody">{fullText(h.post)}</p>
              <div className="hallFoot">
                <span className="cardMeta">
                  {state.profiles[h.post.authorId]?.avatar} {state.profiles[h.post.authorId]?.displayName}
                </span>
                <span className="rankHoo gold">{h.post.hooCount}<small>ほぉ</small></span>
              </div>
            </article>
          ))}
          <p className="composerNote">今週({weekKey(state.now)} の週)の1位は、週明け月曜04:00に殿堂入りします。</p>
        </>
      )}
    </div>
  )
}
