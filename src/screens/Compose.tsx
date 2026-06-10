import { useState } from 'react'
import type { Tag } from '../types'
import { TAGS } from '../types'
import { createPost, pushToast, useAppState } from '../store'
import { EggSvg } from '../components/Icons'

type Mode = 'trivia' | 'seed'

export function Compose({ onClose }: { onClose: () => void }) {
  const state = useAppState()
  const [mode, setMode] = useState<Mode>('trivia')
  const [body, setBody] = useState('')
  const [tag, setTag] = useState<Tag | undefined>(undefined)
  const [sourceUrl, setSourceUrl] = useState('')
  const [laid, setLaid] = useState(false)

  const len = [...body].length
  const recoveryLeft = 2 - state.wallet.postRecoveryCount

  const submit = () => {
    const res = createPost({
      type: mode,
      body,
      tag: mode === 'trivia' ? tag : undefined,
      sourceUrl: sourceUrl || undefined,
    })
    if (res.error) {
      pushToast(res.error, 'error')
      return
    }
    setLaid(true)
  }

  if (laid) {
    return (
      <div className="overlay" onClick={onClose}>
        <div className="sheet laidSheet" onClick={(e) => e.stopPropagation()}>
          <div className="laidEgg">
            <span className="nestStraw" aria-hidden>🪺</span>
            <div className="laidEggDrop">
              <EggSvg size={88} progress={0} />
            </div>
          </div>
          <h2 className="laidTitle">{mode === 'trivia' ? '産卵しました' : 'タネを置きました'}</h2>
          {mode === 'trivia' ? (
            <>
              <p className="laidCountdown">孵化まで 23:59:59</p>
              <p className="obText">
                ほぉの数は孵化の瞬間まで秘密。<br />通知でお知らせします。
              </p>
            </>
          ) : (
            <p className="obText">誰かが検証してくれるのを待ちましょう。</p>
          )}
          <button type="button" className="primaryBtn" onClick={onClose}>巣にもどる</button>
        </div>
      </div>
    )
  }

  return (
    <div className="overlay" onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        <div className="sheetHandle" />
        <button type="button" className="sheetClose" onClick={onClose} aria-label="閉じる">×</button>
        <h2 className="sheetTitle">{mode === 'trivia' ? '産卵する' : 'タネをまく'}</h2>

        <div className="segmented">
          <button type="button" className={mode === 'trivia' ? 'on' : ''} onClick={() => setMode('trivia')}>
            🥚 トリビア
          </button>
          <button type="button" className={mode === 'seed' ? 'on' : ''} onClick={() => setMode('seed')}>
            🌰 タネ(検証依頼)
          </button>
        </div>

        <textarea
          className="composerBody"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder={
            mode === 'trivia'
              ? '一文で言い切る無駄知識を。(例: ラッコは海藻を体に巻いて眠る。)'
              : '「○○って本当?」のかたちで書くと検証されやすい'
          }
          rows={4}
          maxLength={120}
          autoFocus
        />
        <div className="composerRow">
          <span className={`charCount ${len > 110 ? 'warn' : ''}`}>{len}/120</span>
        </div>

        {mode === 'trivia' && (
          <div className="tagPicker">
            {TAGS.map((t) => (
              <button
                key={t}
                type="button"
                className={`tagChip pick ${tag === t ? 'on' : ''}`}
                onClick={() => setTag(tag === t ? undefined : t)}
              >
                #{t}
              </button>
            ))}
          </div>
        )}

        <input
          className="composerUrl"
          value={sourceUrl}
          onChange={(e) => setSourceUrl(e.target.value)}
          placeholder="出典URL(任意。あると信じてもらいやすい)"
          type="url"
        />

        <button type="button" className="primaryBtn full" onClick={submit} disabled={!body.trim()}>
          {mode === 'trivia' ? '🥚 産卵する' : '🌰 タネをまく'}
        </button>

        {mode === 'trivia' && (
          <p className="composerNote">
            {recoveryLeft > 0
              ? `産卵すると ほぉ残高 +5 回復(本日あと${recoveryLeft}回)`
              : '本日の産卵回復は使い切りました(投稿はできます)'}
            ・投稿後の編集はできません(孵化前の削除のみ)
          </p>
        )}
      </div>
    </div>
  )
}
