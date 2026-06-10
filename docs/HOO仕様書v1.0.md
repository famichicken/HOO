# HOO 仕様書 v1.0

無駄知識を孵化させるSNS

作成日: 2026-06-10 / 想定スタック: Expo (React Native) + Supabase

---

## 1. コンセプト

- 無駄知識(トリビア)を投稿し、「ほぉ〜」ボタンで評価し合うSNS。
- 評価軸は「同意・好感(いいね)」ではなく「知らなかった度(ほぉ)」。
- **ほぉ数は投稿から24時間封印され、「孵化」した瞬間に初めて判明する。**
- フクロウ=知恵の象徴を全面に出した世界観。投稿=産卵、開封=孵化。
- 真偽不問。出典・証拠は任意添付。ガセはほぉが入らず自然淘汰される設計。
- コメント機能なし。「ほぉで語れ」。リプライの代わりに「補足トリビア」のみ。

### 用語定義

| 用語 | 意味 |
|---|---|
| ほぉ | 1票。「知らなかった」の表明。1ユーザー1投稿に最大10ほぉ |
| 満ほぉ | 1ユーザーが1投稿に10ほぉ入れた状態。専用演出あり |
| 卵 | 孵化前(ほぉ数非公開)の投稿 |
| 産卵 | トリビアを投稿すること |
| 孵化 | 投稿24時間後にほぉ数が公開されるイベント |
| タネ | 検証依頼投稿(「○○って本当?」) |
| 検証 | タネへの証拠付き回答(写真・動画・出典) |
| 補足 | 投稿にぶら下げる追加トリビア(コメントの代替) |
| 総ほぉ | ユーザーの累計獲得ほぉ。名声スコア(フォロワー数の代替) |
| 殿堂 | 週間ランキング上位の称号 |

---

## 2. コアルール(ほぉ経済)

### 2.1 残高

- 1日の配布: **10ほぉ**(JST 04:00 リセット。深夜ユーザーの日付跨ぎ対策)
- 産卵(トリビア投稿)で **+5ほぉ** 回復。回復は1日2回まで(=最大+10)
- 検証回答の投稿で **+10ほぉ** 回復(1日1回まで)
- 残高上限: 20ほぉ(貯め込み防止)
- 残高が尽きたらほぉボタン無効化。「卵を産むと回復します」導線を表示

### 2.2 ほぉの投入

- 1ユーザー1投稿につき 1〜10ほぉ(連打した分だけ)
- 連打はクライアント側でバッファし、**指を離して一定時間(1.5秒)後に確定値を1リクエストで送信**(連打ごとにAPIを叩かない)
- 確定後の取り消し・追加は不可(1投稿1回勝負)
- 自分の投稿へのほぉ(セルフほぉ)は不可

### 2.3 非公開ルール(本アプリの核)

| 状態 | 投稿者から | 閲覧者から |
|---|---|---|
| 孵化前 | ほぉ数 **非公開**(誰かがほぉした気配のみ通知可) | ほぉ数 **非公開**。自分が入れた数のみ表示 |
| 孵化後 | 公開 | 公開 |

- **ほぉを受け付けるのは孵化前の24時間のみ。** 孵化後の投稿は閲覧・共有・補足のみ可能
  - 理由: 「24時間一本勝負」にすることで孵化発表に意味が出る。フィードの鮮度も保たれる
  - ※要検討の代替案B: 孵化後もほぉ受付を続け「初回発表値+その後の累計」を分けて表示。バズの寿命は伸びるが開封の緊張感は薄れる。MVPはA(24時間限定)で実装

### 2.4 孵化

- `hatch_at = created_at + 24h`
- 孵化処理はサーバー側バッチ(5分間隔)で実行
- 孵化時に行うこと:
  1. `hatched = true` に更新、ほぉ受付終了
  2. ほぉ合計を投稿者の `total_hoo` に加算(**総ほぉは孵化時にのみ増える**)
  3. 投稿者へプッシュ通知「あなたの卵が孵化しました 結果: ○○ほぉ」
  4. ほぉを入れた閲覧者にも通知「あなたが温めた卵が孵化: ○○ほぉ」(自分の見立てと答え合わせできる)

---

## 3. 投稿仕様

### 3.1 トリビア(産卵)

| 項目 | 仕様 |
|---|---|
| 本文 | 必須。最大120文字。一文で言い切るフォーマットを推奨 |
| タグ | 任意。プリセットから1つ(生きもの/たべもの/ことば/からだ/歴史/科学/ご当地/その他) |
| 出典URL | 任意 |
| メディア | 任意。画像1枚 or 動画30秒まで |
| 編集 | 投稿後の編集不可(孵化前の削除のみ可) |

### 3.2 タネ(検証依頼)

- 本文: 「○○って本当?」形式。最大120文字
- タネ自体にはほぉは付かない。「気になる」ブックマーク数のみ表示
- タネへの回答=**検証投稿**。証拠(画像・動画・出典URL)のうち1つ以上必須
- 検証投稿は通常トリビアと同じく24時間孵化サイクルでほぉを受け付ける
- タネ作成者は孵化後の検証回答から1件を「採用」できる。採用された検証者にはバッジ表示+ボーナスほぉ(総ほぉ+20)

### 3.3 補足トリビア

- 任意の投稿(孵化前後問わず)にぶら下げ可能な、本文60文字までのミニ投稿
- 補足にもほぉ可能(上限3ほぉ/人、孵化サイクルは親と独立で24h)
- ネガティブな引用文化を防ぐため、補足は「追加の知識」であることをプレースホルダで誘導(「ちなみに…」固定プレフィックス)

### 3.4 モデレーション

- 真偽不問だが、以下は通報・削除対象: 誹謗中傷、個人情報、医療・投資等で実害を生む断定情報、スパム、わいせつ
- 通報 → 一定件数で自動非表示 → 運営判断(MVPでは手動)
- ガセ指摘機能は**意図的に作らない**(指摘合戦防止。ほぉが入らないことが市場の答え)

---

## 4. 画面構成

タブ構成(下部5タブ):

```
[巣(ホーム)] [タネ] [(+)産卵] [ランキング] [マイページ]
```

### 4.1 巣(ホームフィード)

- 「孵化待ちの卵」を中心に時系列+簡易スコアで表示
- カード要素: 本文 / タグ / 卵アイコン(孵化までの残り時間リング) / ほぉボタン / 見送るスワイプ
- 自分が判断(ほぉ確定 or 見送り)するまで他人の反応の痕跡は一切見せない
- 孵化済み投稿はセクション分け or フィルタで閲覧(「今日孵化した卵」)

### 4.2 産卵(投稿モーダル)

- 本文入力 → タグ → 出典/メディア任意 → 「産卵する」
- 投稿完了演出: 卵が巣に置かれる + 「孵化まで 23:59:59」+ 残高+5回復の表示

### 4.3 タネ

- タネ一覧(気になる数順/新着順)
- タネ詳細: 検証回答一覧(卵/孵化済み)、「検証する」ボタン

### 4.4 ランキング

- 週間(月曜04:00〜翌月曜04:00 JST)
  - 今週の最多ほぉトリビア TOP10
  - 今週の総ほぉユーザー TOP10
- 殿堂: 週間1位の投稿が永久掲示されるページ

### 4.5 マイページ

- 総ほぉ(大きく表示)、殿堂入り数、検証採用数
- 自分の卵棚: 孵化待ちの卵(残り時間付き)/ 孵化済み履歴(ほぉ数つき)
- 設定: 通知、アカウント、ブロック/通報管理

### 4.6 通知

- 孵化結果(自分の投稿)/ 温めた卵の孵化 / 検証採用 / 殿堂入り / 残高リセット(任意ON)

### 4.7 オンボーディング(初回3画面)

1. 「知らなくても生きていける。でも、ほぉ。」コンセプト
2. ほぉ残高と回復ルール(10/日、産卵で+5)
3. 卵と孵化のルール(24時間後に数字が判明)

---

## 5. データモデル(Supabase / PostgreSQL)

```sql
-- ユーザー
create table profiles (
  id uuid primary key references auth.users,
  handle text unique not null,
  display_name text not null,
  avatar_url text,
  total_hoo bigint not null default 0,
  hall_of_fame_count int not null default 0,
  verified_adoptions int not null default 0,
  created_at timestamptz not null default now()
);

-- 投稿(トリビア / タネ / 検証 / 補足 を type で一元管理)
create table posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references profiles(id),
  type text not null check (type in ('trivia','seed','verification','supplement')),
  parent_id uuid references posts(id),  -- verification→seed, supplement→任意の投稿
  body text not null check (char_length(body) <= 120),
  tag text,
  source_url text,
  media_url text,
  hoo_count int not null default 0,        -- 孵化前は集計のみ、APIでは隠す
  hatch_at timestamptz,                    -- seed は null(孵化なし)
  hatched boolean not null default false,
  adopted boolean not null default false,  -- verification 採用フラグ
  deleted boolean not null default false,
  created_at timestamptz not null default now()
);

-- ほぉ(1ユーザー1投稿1レコード、確定値のみ)
create table hoo_reactions (
  post_id uuid not null references posts(id),
  user_id uuid not null references profiles(id),
  amount int not null check (amount between 1 and 10),
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

-- 1日の残高(JST 04:00 区切りの「営業日」キー)
create table hoo_wallets (
  user_id uuid not null references profiles(id),
  biz_date date not null,
  remaining int not null default 10,
  post_recovery_count int not null default 0,   -- 産卵回復の回数(上限2)
  verify_recovery_used boolean not null default false,
  primary key (user_id, biz_date)
);

-- タネの「気になる」
create table seed_bookmarks (
  seed_id uuid not null references posts(id),
  user_id uuid not null references profiles(id),
  primary key (seed_id, user_id)
);

create table notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id),
  type text not null,         -- hatch_own / hatch_warmed / adopted / hall_of_fame
  payload jsonb not null,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create table reports (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references posts(id),
  reporter_id uuid not null references profiles(id),
  reason text not null,
  created_at timestamptz not null default now()
);
```

### 5.1 重要なサーバーロジック

**ほぉ確定(RPC関数 `commit_hoo(post_id, amount)`)** — 必ずDB関数でトランザクション処理:

1. 投稿が存在し、孵化前で、自分の投稿でないことを確認
2. `hoo_reactions` に未登録であることを確認(登録済みならエラー)
3. 当日walletの `remaining >= amount` を確認し減算
4. `hoo_reactions` insert、`posts.hoo_count` 加算
5. すべて単一トランザクション。クライアントから直接 `posts.hoo_count` は更新不可(RLSで遮断)

**孵化バッチ(pg_cron 5分間隔)**:

```sql
-- 概念コード
update posts set hatched = true
where hatch_at <= now() and not hatched and not deleted;
-- → トリガ or 同バッチ内で total_hoo 加算 + notifications insert
```

**産卵回復**: 投稿RPC内で wallet を確認し、`post_recovery_count < 2` なら `remaining = least(remaining + 5, 20)`

### 5.2 RLS方針

- `posts`: 全員 select 可。ただし**孵化前の `hoo_count` はビュー(`posts_public`)で null マスク**して配信。クライアントは必ずビュー経由で取得
- `hoo_reactions`: 自分のレコードのみ select 可(他人が誰に何ほぉ入れたかは非公開)
- `hoo_wallets` / `notifications`: 本人のみ
- insert/update はすべて RPC(security definer)経由。テーブル直接書き込みは禁止

---

## 6. 通知・バッチ基盤

- プッシュ: Expo Push Notifications
- バッチ: Supabase pg_cron(孵化処理、週間ランキング集計、wallet日次クリーンアップ)
- 週間集計: 毎週月曜04:05 JSTに前週分を集計し `weekly_rankings` テーブルへ。1位を殿堂登録+通知

---

## 7. 不正対策

- セルフほぉ禁止(RPCで author_id チェック)
- 複垢対策: 匿名認証は閲覧のみ。ほぉ・投稿は Apple/Google サインイン必須
- レート制限: 投稿は1日10件まで / 通報は1日20件まで
- 連打API乱打防止: ほぉ確定は1リクエスト方式(2.2参照)+ RPC側でも冪等

---

## 8. IP・商標上の注意(実装時の禁止表現)

- 「へぇ」ボタン、「トリビアの泉」「ガセビア」「トリビアの種」「金の脳」の名称は**UI・ストア説明文・SNS告知すべてで使用しない**
- 番組のへぇカウンター(木製ボタン+電光掲示板)の見た目を模倣しない
- 番組フォーマットへの言及は開発ブログ等でも「インスパイア元」程度に留める
- 本アプリ独自語彙で統一: ほぉ / 満ほぉ / 卵 / 孵化 / 産卵 / タネ / 検証 / 殿堂

---

## 9. MVPスコープ

### Phase 0(リリース必須)

- 認証(Apple / Google / 匿名閲覧)
- トリビア投稿(産卵)・削除
- ほぉボタン(残高・連打バッファ・確定RPC)
- 孵化バッチ+孵化通知
- 巣フィード(孵化待ち/孵化済み)
- マイページ(総ほぉ・卵棚)
- 通報・ブロック(ストア審査要件)

### Phase 1

- タネ・検証・採用フロー
- 補足トリビア
- 週間ランキング・殿堂
- 温めた卵の孵化通知(閲覧者側)

### Phase 2

- 孵化結果のシェア画像生成(OGP / X投稿用「○○ほぉ獲得」カード)
- 夜間ブースト(フクロウは夜行性: 22時〜2時はほぉ回復+α 等の味付け)
- タグ別フィード、検索
- 収益化検討(殿堂スポンサー枠 / 残高追加IAPは経済を壊すため**やらない**)

### 非スコープ(意図的に作らないもの)

- コメント・リプライ
- フォロー/フォロワー(MVPでは全体フィードのみ。Phase 2で再検討)
- ガセ指摘・ファクトチェック機能
- DM

---

## 10. 未決事項

1. 孵化後のほぉ受付(2.3の案A/B)— MVPはAで進め、リテンション見て判断
2. フィードの並び順アルゴリズム(時系列のみか、残り時間が近い卵を優先か)
3. 残高リセット時刻 04:00 JST の妥当性
4. 補足トリビアの孵化サイクル(親と同時刻に揃える案もあり)
5. アプリ名の正式表記(HOO / HOO(ほぉ) / サブタイトル文言)
