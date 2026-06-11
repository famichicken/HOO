import { useState } from 'react'
import type { Tag } from '../types'
import { TAGS } from '../types'
import { createPost, pushToast, useAppState } from '../store'
import { EggSvg } from '../components/Icons'

type Mode = 'trivia' | 'seed'

export function Compose({ onClose }: { onClose: () => void }) {
  const state = useAppState()
  const [mode, setMode] = useState<Mode>('trivia')
  const [lead, setLead] = useState('')
  const [punch, setPunch] = useState('')
  const [explanation, setExplanation] = useState('')
  const [tag, setTag] = useState<Tag | undefined>(undefined)
  const [sourceUrl, setSourceUrl] = useState('')
  const [laid, setLaid] = useState(false)

  const leadLen = [...lead].length
  const punchLen = [...punch].length
  const explLen = [...explanation].length
  const recoveryLeft = 2 - state.wallet.postRecoveryCount

  const submit = () => {
    const res = createPost({
      type: mode,
      body: lead,
      punch: mode === 'trivia' ? punch : undefined,
      explanation: mode === 'trivia' ? explanation : undefined,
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

        {mode === 'trivia' ? (
          <>
            <div className="fieldBlock">
              <label className="fieldLabel">前段(ふり)</label>
              <input
                className="composerLead"
                value={lead}
                onChange={(e) => setLead(e.target.value)}
                placeholder="例: ラッコは寝るとき"
                maxLength={60}
                autoFocus
              />
              <span className={`charCount ${leadLen > 54 ? 'warn' : ''}`}>{leadLen}/60</span>
            </div>
            <div className="fieldBlock">
              <label className="fieldLabel punch">後段(オチ)</label>
              <input
                className="composerPunch"
                value={punch}
                onChange={(e) => setPunch(e.target.value)}
                placeholder="例: 流されないように海藻を体に巻く"
                maxLength={60}
              />
              <span className={`charCount ${punchLen > 54 ? 'warn' : ''}`}>{punchLen}/60</span>
            </div>
            <div className="fieldBlock">
              <label className="fieldLabel">根拠・説明(任意・開いた人だけが読める)</label>
              <textarea
                className="composerBody"
                value={explanation}
                onChange={(e) => setExplanation(e.target.value)}
                placeholder="なぜそうなのか、補強する事実や背景を。"
                rows={3}
                maxLength={200}
              />
              <span className={`charCount ${explLen > 180 ? 'warn' : ''}`}>{explLen}/200</span>
            </div>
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
          </>
        ) : (
          <div className="fieldBlock">
            <textarea
              className="composerBody"
              value={lead}
              onChange={(e) => setLead(e.target.value)}
              placeholder="「○○って本当?」のかたちで書くと検証されやすい"
              rows={4}
              maxLength={120}
              autoFocus
            />
            <span className={`charCount ${leadLen > 110 ? 'warn' : ''}`}>{leadLen}/120</span>
          </div>
        )}

        <input
          className="composerUrl"
          value={sourceUrl}
          onChange={(e) => setSourceUrl(e.target.value)}
          placeholder="出典URL(任意。あると信じてもらいやすい)"
          type="url"
        />

        <button
          type="button"
          className="primaryBtn full"
          onClick={submit}
          disabled={mode === 'trivia' ? !lead.trim() || !punch.trim() : !lead.trim()}
        >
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
