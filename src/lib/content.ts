import type { Tag } from '../types'

/** 巣に住むNPCたち */
export const NPC_PROFILES: {
  id: string
  handle: string
  displayName: string
  avatar: string
  baseHoo: number
}[] = [
  { id: 'npc-fukurou', handle: 'fukurou_hakase', displayName: 'ふくろう博士', avatar: '🦉', baseHoo: 4280 },
  { id: 'npc-yodaka', handle: 'yodaka_3', displayName: 'よだか', avatar: '🌙', baseHoo: 2150 },
  { id: 'npc-mimizuku', handle: 'mimizuku_zzz', displayName: 'みみずく(夜型)', avatar: '🪶', baseHoo: 1930 },
  { id: 'npc-konohazuku', handle: 'konoha_9', displayName: 'このは', avatar: '🍂', baseHoo: 1545 },
  { id: 'npc-shirofuku', handle: 'shiro_fuku', displayName: 'しろふく', avatar: '⛄', baseHoo: 1320 },
  { id: 'npc-yomawari', handle: 'yomawari_neko', displayName: 'よまわり猫', avatar: '🐈‍⬛', baseHoo: 980 },
  { id: 'npc-tukimi', handle: 'tsukimi_dango', displayName: 'つきみ', avatar: '🌕', baseHoo: 760 },
  { id: 'npc-hakubutsu', handle: 'hakubutsu_kun', displayName: 'はくぶつくん', avatar: '🏛️', baseHoo: 690 },
  { id: 'npc-zatsugaku', handle: 'zatsu_gakuin', displayName: 'ざつがく院生', avatar: '📚', baseHoo: 540 },
  { id: 'npc-yofukashi', handle: 'yofukashi_dx', displayName: 'よふかしDX', avatar: '🌃', baseHoo: 410 },
  { id: 'npc-hiyoko', handle: 'hiyoko_beta', displayName: 'ひよこ(新人)', avatar: '🐣', baseHoo: 85 },
  { id: 'npc-morinokai', handle: 'morino_kaigi', displayName: '森の会議', avatar: '🌲', baseHoo: 1110 },
]

export interface PoolTrivia {
  body: string
  tag: Tag
  sourceUrl?: string
}

/** トリビアの泉… ではなく、夜の森に流れてくる無駄知識たち */
export const TRIVIA_POOL: PoolTrivia[] = [
  { body: 'ラッコは寝ている間に流されないよう、海藻を体に巻きつけて眠る。', tag: '生きもの' },
  { body: 'キリンの睡眠時間は1日約20分しかない。', tag: '生きもの' },
  { body: 'ハチミツは適切に保存すれば、ほぼ永遠に腐らない。', tag: 'たべもの' },
  { body: 'タコには心臓が3つある。しかも血は青い。', tag: '生きもの' },
  { body: 'カタツムリには歯が1万本以上ある。', tag: '生きもの' },
  { body: 'バナナの「木」は木ではなく、巨大な草。', tag: 'たべもの' },
  { body: 'シロクマの毛は白いが、皮膚は黒い。', tag: '生きもの' },
  { body: 'ナマケモノは排泄のために週1回だけ木から降りる。', tag: '生きもの' },
  { body: 'ラムネとサイダーの中身はほぼ同じ。ビー玉の栓が入っていればラムネ。', tag: 'たべもの' },
  { body: '富士山の山頂(8合目から上)は、国有地ではなく神社の私有地。', tag: 'ご当地' },
  { body: '「経済」は「経世済民(世を治め民を救う)」の略語。', tag: 'ことば' },
  { body: 'イルカは脳を半分ずつ眠らせて、片目を開けたまま泳ぎ続ける。', tag: '生きもの' },
  { body: 'キノコは生物の分類上、植物よりも動物に近い。', tag: '科学' },
  { body: '雷の通り道の温度は約3万℃。太陽の表面温度の約5倍。', tag: '科学' },
  { body: '「うがい」の語源は、鳥の「鵜飼い」。', tag: 'ことば' },
  { body: 'ペンギンにも膝はある。羽毛の中に隠れていて見えないだけ。', tag: '生きもの' },
  { body: 'トマトが果物か野菜かで、アメリカ最高裁まで争われたことがある。判決は「野菜」。', tag: 'たべもの' },
  { body: '金魚の記憶力は3秒ではなく、数か月続くことが実験で確認されている。', tag: '生きもの' },
  { body: '「カルピス」の名前はカルシウムとサンスクリット語の「サルピス(熟酥)」の合成。', tag: 'たべもの' },
  { body: '香川県は日本で一番面積が小さい都道府県。2番目は大阪府。', tag: 'ご当地' },
  { body: 'マグロは泳ぐのをやめると呼吸ができなくなる。寝ている間も泳ぎ続ける。', tag: '生きもの' },
  { body: 'ヒトの鼻は約1兆種類のにおいを嗅ぎ分けられるという研究がある。', tag: 'からだ' },
  { body: 'ハトは鏡に映った自分を「自分」と認識できる、数少ない動物のひとつ。', tag: '生きもの' },
  { body: '「ありがとう」の語源は「有り難し」。めったに無いこと、の意味。', tag: 'ことば' },
  { body: 'カカオ豆はかつて通貨として使われていた。チョコは文字通り「お金」だった。', tag: '歴史' },
  { body: 'クレオパトラが生きた時代は、ピラミッド建設よりも現代のほうに近い。', tag: '歴史' },
  { body: 'オックスフォード大学は、アステカ帝国の建国よりも古い。', tag: '歴史' },
  { body: 'ハワイはプレートの移動で、毎年数cmずつ日本に近づいている。', tag: '科学' },
  { body: '月は毎年約3.8cmずつ、地球から遠ざかっている。', tag: '科学' },
  { body: '「九州」という名前なのに、現在の九州には7県しかない。', tag: 'ご当地' },
  { body: 'シャチは分類上「イルカ科」。つまり世界最大のイルカ。', tag: '生きもの' },
  { body: 'きゅうりは「最もカロリーが低い果実」としてギネス世界記録に載っている。', tag: 'たべもの' },
  { body: '人間の血管をすべてつなげると、長さ約10万km。地球2周半ぶん。', tag: 'からだ' },
  { body: 'ウサギは寂しいと死ぬ、というのは俗説。ただしストレスには本当に弱い。', tag: '生きもの' },
  { body: '「サボる」はフランス語のサボタージュが語源。外来語が動詞化したレアケース。', tag: 'ことば' },
  { body: '現在の大阪城天守閣は昭和6年製の鉄筋コンクリート造。エレベーターもある。', tag: '歴史' },
  { body: '爪は夏のほうが冬より速く伸びる。', tag: 'からだ' },
  { body: 'ヒトの目は約1000万色を見分けられると言われている。', tag: 'からだ' },
  { body: 'ゴリラの学名は「ゴリラ・ゴリラ」。ニシローランドゴリラは「ゴリラ・ゴリラ・ゴリラ」。', tag: '生きもの' },
  { body: 'かき氷のシロップは、ほとんどの味が同じ原料。違うのは香りと色だけ。', tag: 'たべもの' },
  { body: '南極大陸には砂漠が広がっている。降水量が少ないため分類上は「砂漠」。', tag: '科学' },
  { body: '「奈良の鹿」は野生動物。国の天然記念物だが、飼われてはいない。', tag: 'ご当地' },
  { body: 'バッタは群れると体の色と性格が変わる。「相変異」と呼ばれる現象。', tag: '生きもの' },
  { body: '日本語の「片仮名」は、漢字の一部を切り取って作られた文字。', tag: 'ことば' },
  { body: 'エッフェル塔は夏になると熱膨張で15cmほど背が伸びる。', tag: '科学' },
  { body: '寿司屋の「あがり」はもともと花柳界の言葉。客が使うのは本来は粋ではない。', tag: 'ことば' },
  { body: 'コンビニのレジ横チキンが冬に増えるのは、寒いと揚げ物が売れるから。', tag: 'たべもの' },
  { body: '「天高く馬肥ゆる秋」は、もともと騎馬民族の襲来への警戒を呼びかける言葉だった。', tag: '歴史' },
]

/** タネ(検証依頼)のプール */
export const SEED_POOL: string[] = [
  'ナポリタンはナポリに存在しないって本当?',
  'コアラは1日22時間寝てるって本当?',
  'シュークリームの「シュー」はキャベツって本当?',
  'パンダのしっぽは白いって本当?',
  '金縛りは科学で説明できるって本当?',
  '東京タワーの高さ333mは語呂合わせじゃないって本当?',
  '富士山の頂上には住所がないって本当?',
  '自動販売機の下には年間ですごい額の小銭が落ちてるって本当?',
]

/** 孵化までの残りに応じた、ことばの演出 */
export const HATCH_FLAVORS = [
  'もうすぐ殻にヒビが…',
  'なかで何かが動いている',
  'あたためられている気がする',
  '静かに時を待つ卵',
]
