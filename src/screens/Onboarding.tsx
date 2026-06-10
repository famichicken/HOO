import { useState } from 'react'
import { completeOnboarding, pushToast } from '../store'
import { EggSvg, OwlLogo } from '../components/Icons'

const AVATARS = ['🦉', '🐣', '🌙', '🪶', '🍄', '🌰', '🔭', '📖', '🫎', '🦔']

export function Onboarding() {
  const [step, setStep] = useState(0)
  const [handle, setHandle] = useState('')
  const [name, setName] = useState('')
  const [avatar, setAvatar] = useState('🦉')

  const finish = () => {
    const h = handle.trim().toLowerCase()
    if (!/^[a-z0-9_]{3,15}$/.test(h)) {
      pushToast('IDは英小文字・数字・_ の3〜15文字で', 'error')
      return
    }
    if (!name.trim()) {
      pushToast('名前を入れてください', 'error')
      return
    }
    completeOnboarding(h, name.trim().slice(0, 20), avatar)
  }

  return (
    <div className="onboarding">
      <div className="obStars" aria-hidden />
      {step === 0 && (
        <div className="obSlide">
          <OwlLogo size={96} />
          <h1 className="obLogo">HOO</h1>
          <p className="obCatch">知らなくても生きていける。<br />でも、ほぉ。</p>
          <p className="obText">
            HOOは、無駄知識を産んで育てるSNS。<br />
            「いいね」はありません。あるのは<br />
            <strong>「知らなかった」の数 = ほぉ</strong> だけ。
          </p>
          <button type="button" className="primaryBtn" onClick={() => setStep(1)}>つぎへ</button>
        </div>
      )}
      {step === 1 && (
        <div className="obSlide">
          <div className="obBigEmoji">🪶</div>
          <h2 className="obTitle">ほぉは1日10個</h2>
          <p className="obText">
            毎朝4時に <strong>10ほぉ</strong> が配られます。<br />
            連打した分だけ(最大10)1つの卵に注げます。<br />
            足りなくなったら? <strong>卵を産むと+5回復</strong>。<br />
            知識は、出すと増える。
          </p>
          <button type="button" className="primaryBtn" onClick={() => setStep(2)}>つぎへ</button>
        </div>
      )}
      {step === 2 && (
        <div className="obSlide">
          <div className="obBigEmoji"><EggSvg size={84} progress={0.8} /></div>
          <h2 className="obTitle">数字は24時間、秘密</h2>
          <p className="obText">
            投稿は「卵」として巣に置かれ、<br />
            ほぉの数は <strong>24時間後の孵化まで誰にも見えません</strong>。<br />
            孵化の瞬間、初めて答えがわかる。<br />
            さあ、最初の卵を産みにいこう。
          </p>
          <button type="button" className="primaryBtn" onClick={() => setStep(3)}>巣に入る</button>
        </div>
      )}
      {step === 3 && (
        <div className="obSlide">
          <h2 className="obTitle">あなたの止まり木を作る</h2>
          <div className="obAvatars">
            {AVATARS.map((a) => (
              <button
                key={a}
                type="button"
                className={`obAvatar ${avatar === a ? 'on' : ''}`}
                onClick={() => setAvatar(a)}
              >
                {a}
              </button>
            ))}
          </div>
          <input
            className="obInput"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="表示名(例: よるのもり)"
            maxLength={20}
          />
          <input
            className="obInput"
            value={handle}
            onChange={(e) => setHandle(e.target.value)}
            placeholder="ID(英数字 3〜15文字)"
            maxLength={15}
          />
          <button type="button" className="primaryBtn" onClick={finish}>はじめる</button>
          <p className="obNote">※デモ版: 実サービスでは Apple / Google サインインが必要です(閲覧のみ匿名可)</p>
        </div>
      )}
      <div className="obDots">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={`obDot ${i === step ? 'on' : ''}`} />
        ))}
      </div>
    </div>
  )
}
