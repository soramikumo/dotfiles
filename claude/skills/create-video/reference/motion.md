# 映像（Motion）

## 毎回、先に読むもの

Motionの決まりは更新される。覚えている内容で書かず、`describe_type`で読む。

1. `list_types`でMotionを探す（2026年12月時点のslugは`cafef8cb-05c3-4c0f-9c4b-e4455f0b7a40`）
2. 型の説明（`file`なし。`create_from_type`の結果にも同じものが付く）と、`artifact-type/reference/`の`v2-film.md`、`v2-paint.md`、`v2-motion.md`、`v2-film-api.md`、`v2-look.md`

守ること：題材や表現の禁止事項、点滅の上限、`index.html`・`SKILL.md`・`artifact-type/`に書かないこと。

このスキルのほうを使うところ：

| 型の手順 | このスキルでは |
|---|---|
| 見た目や長さを聞く | SKILL.mdの質問で済んでいる。重ねて聞かない |
| 声の案内（`v2-voice.md`など） | 声はVOICEVOXで作り、書き出したあとに合成する |
| 粗い版を先に入れ、場面を1つずつ書く | 作業フォルダで全部書き、まとめて入れる |
| 渡すときの決まり文句と質問 | SKILL.mdの「渡す」に従う |

## 場面を書く

`scenes/scene-<id>.js`を、`kit/sample-scene.js`の形で書く。画面は1920×1080。

```js
kit.scene('scan', {
  init(kit) {
    W.open(this, kit, 'scan', {
      tone: 'indigo',                                   // 背景の色
      heads: [[0, '1行ずつ探す'], [6.2, '遅い']],        // [出る秒, 見出し]。次が出ると消える
      back: (c, f) => W.shelf(c, f, 560, 70, 'indigo'), // 動かないもの
      draws: { tiles: (c, t, f, k) => { const p = k('go'); /* plan.pyのgoが0から1へ */ } },
    });
    this.a = this.say('24回', 104, 'font-weight:800');  // 文字。描き込まず、必ずこれで置く
    this.note('条件や出典を小さく');                     // y=944に出る
  },
  render(t) { W.frame(this, t); W.put(this.a, 960, 700, W.s(t, 4, 4.4)); },  // x, y, 濃さ
});
```

`x`と`y`は、どれも真ん中の位置。`draws`の名前と、`k('go')`のキーは、`plan.py`の`th('tiles',…,go=k(…))`と同じにする。場面のファイルで決めた定数は、ほかの場面とぶつからない。

| 部品 | 使い道 |
|---|---|
| `W.tile(c,f,x,y,w,h,色,{lit,lift,dim,into,ring,seed})` | 絵の具の板。`lit`で金色の縁、`ring`で白い縁（どちらも0から1）、`lift`で持ち上がる（px）。`dim`で暗くするときは、混ぜる先の色を`into: W.col(tone)`で必ず渡す。`seed`で筆の跡を変える |
| `this.say(文字, 大きさ, CSS, クラス)` | 文字を作る。色は`'color:var(--accent)'`。明るい板の上ではクラスを`'inked'`にする |
| `W.put(文字, x, y, 濃さ, 揃え)` | 文字を置く。揃えは省略すると中央、`-100`で右端が`x`、`0`で左端が`x` |
| `W.chip(c,x,y,w,h,色,{lit,alpha,r})` | 軽い板。数が多いとき |
| `W.board(c,f,x,y,w,h,色,{lit,r,alpha})` | 大きな面。表の台紙、棒グラフ |
| `W.slot(c,x,y,w,h,濃さ)` | 空いた場所（点線） |
| `W.shelf(c,f,y,高さ,tone)`、`W.rail(c,f,y,tone)` | 棚、ランプの通る棒 |
| `W.lampAt(c,f,x,棒のy,下端のy)` | 読む場所を示すランプ。`c.globalAlpha *= 濃さ`のあとに呼ぶと、ふわっと出る |
| `W.arrow(c,x0,y0,x1,y1,色,太さ,p)`、`W.cross(c,x,y,r,色,太さ,p)` | 矢印、バツ。`p`で伸びる |
| `W.s(t,a,b)`、`W.mix(a,b,p)`、`W.io(p)`、`W.oc(p)` | a秒からb秒で0→1、間の値、動きの緩急 |
| `W.span(p,i,n,s)` | n個を順に動かすときの、i番目の進み具合 |
| `W.now(場面,もの,キー,t,初期値)` | plan.pyの値を`render`で読む |
| `W.col('red')` | 色。`main`（青緑）`blue` `cream` `red` `accent`（金）`pale` `second`（白）`ink` |

背景の`tone`は`ground` `indigo` `bottle` `lagoon` `umber`。章ごとに変える。

題材だけの部品は`scenes/shared-3-<名前>.js`に、`window.W ||= {};`で始めて書く。
`W`の`ease col key cam run layer space take h`は再生側が使っている。上書きしない。

### 画面の決まり

- 見出しは上（y=64から160）、字幕は下。絵と文字は y=190から960に収める
- 1場面で見る場所は1つ。言葉が出る瞬間に、対応するものを動かす
- 同じものは全場面で同じ色にする
- 文字は36px以上（条件の注記だけ28px）。枠や別の文字に重ねない
- 測った数字の場面には、条件を`this.note`で書く

## Motionに入れる

`film.py`が`docs/`に文書を作り、まだ入れていないものを表示する。

1. `create_from_type`で動画を1つ作る。最初から非公開
2. `db_write_files`で入れる。1回に50件まで。`path`は表示された名前（`modules/scene-scan.js`など）、`op`は`set`
3. 入れ終えたら`film.py "$WORK" --sent`で記録し、返ってきた`version`を控える。直すときは、表示された文書だけを`ifVersion`つきで入れる

## 静止画で確かめる

1. `navigate`で動画のページをChromeに開く。閉じていると描かれない
2. `look/ask`に`{"n": 6桁の乱数, "times": [見たい秒, …]}`を書く。1回に16枚まで。2回目からは`ifVersion`が要る
3. `look/seen`を数秒おきに読む。`n`が**いま書いた数と同じ**で、`state`が`drawn`になったら、`picture`を`read_asset`（`max_bytes`は4194304）で開く。前回の結果が残っているので、`n`を見ないと古い絵で確かめたことになる。ページを開いてすぐは、`exists: false`がしばらく続く
4. `errors`と絵を見て直す。`scenes`の`state`が全部`final`かも見る

各場面の、言葉が出そろった時刻を選ぶ。場面が16を超えるときは2回に分ける。

## 書き出す

画面の位置は変わることがある。毎回スクリーンショットを撮り、文字を見て押す。

1. `~/Downloads/<題名>.mp4`があれば、先に作業フォルダへ移す。自分で書き出したものでなければ、動かさずに題名を変える
2. ページを開き、下の一覧に全場面の絵と、音楽の波形が出るまで待つ
3. 「共有」→「エクスポート」→「動画」。共有が開かないときは、ページを読み込み直す。共有の範囲は変えない
4. 1080p、30fps、画質は高、「2倍でレンダリング」は切る。開き直すと720p・60fps・2倍に戻っているので、毎回4つとも見る
5. 「エクスポート」を押す。5分の動画で約5分かかる。タブは閉じない
6. ファイルが届き、大きさが変わらなくなるまで、バックグラウンドのコマンドで待つ
