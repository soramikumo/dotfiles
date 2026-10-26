---
name: tech-research
description: 技術名を1つ受け取り、調べるだけで終わらせず Docker で実際に動かして検証し、Zenn に出せる報告書.md とスライド.html（mi_queue デザイン）を ~/life-mikumo/執筆/<技術名>/ に作る。実ログ・失敗談・用語集つき。「/tech-research OpenTelemetry」「〇〇を技術調査して」「〇〇を触って記事にして」等の依頼時に使用。Web 調査だけのまとめ（research / deep-research）とは別。
---

# tech-research

`/tech-research <技術名>` で、調査 → 計画 → 実機検証 → 報告書 → スライドまでを行う。

記事の型は `~/life-mikumo/執筆/技術記事の型.md` に従う。**作業を始める前に必ず全文を読む。** このファイルには型を書き写さない。

## 大原則

1. **捏造しない。** 「きっかけ」は本人の言葉だけで書く。ログ・数値・スクショは実際に取れたものだけを使う。取れなかったものは「未検証」と書く。
2. **動かしたものが主役。** Web で調べた内容は前提と用語の説明に使い、本文は実物で書く。
3. **失敗はその場で記録する。** 後から思い出して再構成はできない。詰まったら、直す前に `試行ログ.md` へ書く。
4. **片付ける。** 検証が終わったらコンテナ・ボリューム・イメージを消す。
5. **鍵を残さない。** API キー・トークンは `検証/.env` だけに書く（git 管理外）。スクリプトはそこから読み、コマンドラインに直書きしない。echo もしない。`logs/` は保存した時点で鍵・IP を伏せる。`検証/` と `logs/` は git に入り、Syncthing で Windows にも届く。

## 成果物（`~/life-mikumo/執筆/<技術名>/`）

`<技術名>` は英小文字とハイフンの短い名前にする（例: `OpenTelemetry Collector` → `otel-collector`）。WSL 側の作業場所の名前（slug）にも同じものを使う。

| ファイル | 中身 | frontmatter |
|---|---|---|
| `調査メモ.md` | 動機・一次情報の要点・バージョン・計画・**状態** | OKF（`type: Reference`, `status: draft`） |
| `試行ログ.md` | 試した順の記録。コマンド・結果・失敗とその理由 | OKF（`type: Log`） |
| `検証/` | compose.yaml・設定・アプリ・手順スクリプト。鍵は `検証/.env`（git 管理外） | なし |
| `logs/` | 実ログの生データ（貼る箇所の元） | なし |
| `images/` | スクショ | なし |
| `報告書.md` | Zenn 記事 | Zenn 形式（下記） |
| `スライド.html` | 報告書を縦スクロールのスライドにしたもの | なし |

報告書.md の frontmatter は Zenn 形式にする。`type` が空でなければ okf.py check は通る。

```yaml
---
title: "<主張の入ったタイトル>"
emoji: "<1つ>"
type: "tech"
topics: ["<小文字>", ...]   # 5個まで
published: false
---
```

## 手順

### 0. 再開の確認

`執筆/<技術名>/調査メモ.md` があれば、`## 状態` を読んで途中から再開する。最初からやり直さない。

### 1. 動機を聞く

本人に1問だけ聞く。「なぜ <技術名> を触りたいと思ったか。きっかけや、いま困っていることは？」

- 対話できるとき：AskUserQuestion で聞く（選択肢は「仕事で使う予定」「名前を聞いて気になった」「〇〇の代わりを探している」など。自由記述も可）。
- `claude -p`（Slack bot）のとき：質問を出力して止まる。次の呼び出しで返答を受け取って再開する。
- 返答は**本人の言葉のまま** `調査メモ.md` の「動機」に残す。

### 2. Web で調べる → `調査メモ.md`

- 公式ドキュメント・リポジトリ・リリースノートを一次情報として読む。ブログは補助に使う。
- 押さえる項目：何を解決するものか、構成要素、隣の技術との違い、最新の安定版と**固定するタグ**、arm64 イメージの有無、最小で動かす方法、よくあるハマりどころ（Issue・既定値の変更）。
- 用語集の材料を集める。用語ごとに定義を1〜2文、混同しやすい隣の語、出典 URL。
- 調べた日付を書く。

### 3. 計画を見せて承認をもらう

`調査メモ.md` の「計画」に次を書き、本人に見せる。

- **この記事でやること**（1文の目的＋やること箇条書き）
- **構成図**（ASCII）
- **手順**（①②③…と、各手順で何を観察するか）
- **比較の軸**（before/after・できる/できない など、表にするもの）
- **検証環境**（Mac / Windows とその理由、固定するバージョン）

対話できるときは AskUserQuestion で「この計画で進める／直す」を聞く。`claude -p` のときは計画を出力して止まる。**承認なしで手順 4 に進まない。**

### 4. 実際に動かす

#### 環境を選ぶ

| 既定 | Mac の Docker Desktop（arm64）。手元ですぐ動く |
|---|---|
| Windows に切り替える | arm64 イメージがない・構成が重い（Kafka・Elasticsearch・k8s など）・長時間回す |

Windows は STORM-PC の WSL Ubuntu（x86_64・docker-ce・kind と kubectl は `~/.local/bin`）。Mac からは LAN 内でのみ届く。

**環境は手順 3 の計画を書く時点でこの表に当てて決める。** k8s を Mac にして計画し、検証で詰まったことがある（2026-10-14）。

#### 事前確認

- Mac：`docker info` が通るか、に加えて小さなイメージを実際に pull できるか（`docker pull busybox:1.36` が30秒で終わるか）。Docker Desktop は `docker version` が応答しても pull だけ止まることがある。止まったら Windows に切り替える。
- Windows：`printf 'docker info --format {{.ServerVersion}}\n' | ssh -o ConnectTimeout=8 win "wsl -d Ubuntu -- bash -s"`。届かなければ（家の外など）Mac で進めるか本人に聞く。
- どちらも使えなければ止まって伝える。

#### Windows で動かすとき

`ssh win` に入れ子のクォートでコマンドを渡さない（cmd がパイプを先に解釈して壊れる）。必ず補助スクリプトを使う。

```sh
~/.claude/skills/tech-research/wsl-run.sh <slug> 執筆/<技術名>/検証 <手順スクリプト.sh> > 執筆/<技術名>/logs/<手順>.log
```

- `検証/` 一式を WSL の `~/tech-research/<slug>/` に送り、そこでスクリプトを実行し、出力を手元に返す。
- 手順スクリプトに `set -e` を書かない。失敗する操作（タイムアウトする `rollout status` など）も観察の対象なので、止まらずに次の行を実行させる。
- SKILL.md にドル記号と数字を続けて書かない（awk の列番号の変数など）。skill の引数に置き換わる。
- WSL の中の Web UI は Windows の localhost からは見えない。WSL の IP へ SSH でポートを転送してから、Mac の Chrome で `http://localhost:<port>` を開く。

  ```sh
  IP=$(printf 'hostname -I\n' | ssh win "wsl -d Ubuntu -- bash -s" 2>/dev/null | cut -d' ' -f1)
  ssh -f -N -o ExitOnForwardFailure=yes -L <port>:$IP:<port> win   # 終わったら pkill -f "L <port>:"
  ```
- 未対応：Slack bot（Windows 上の `claude -p`）からは使えない。skill が Mac にしかなく、`WSL_LOCAL=1` も Windows で試していない。使うには skill を Windows にも置いて試す。

#### 進め方

- イメージのタグは必ず固定する（`latest` を使わない）。
- 手順ごとに、出力を `logs/` に保存してから次へ進む。
- 期待と違う結果が出たら、直す前に `試行ログ.md` に書く。書く内容は、やったこと・起きたこと（エラー文そのまま）・原因・どう直したか。これが記事の「失敗談」になる。
- 既定値を変えた設定、ドキュメントと違った挙動も `試行ログ.md` に残す（記事の「補足」と `:::message` の材料）。
- Web UI があるものはヘッドレス Chrome でスクショを撮り `images/` に置く。

  `"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --hide-scrollbars --window-size=1400,900 --screenshot=<出力.png> <URL>`
- 終わったら片付ける：`docker compose down -v --rmi all`。Windows では `~/tech-research/<slug>/` も消す。

### 5. 報告書.md を書く

- `技術記事の型.md` の章立てと書き方に従う。
- 「きっかけ」は手順 1 の本人の言葉を元に書く。言い回しは整えてよいが、中身を足さない。
- 実ログは `logs/` から必要な部分だけ抜粋し、「（実ログ・抜粋）」と書き添える。
- 文体はスキル zenn-write の規則に従う（読点は一文に最大ひとつ・前置きを書かない）。
- 製品名は公式表記に揃える。
- 画像は `![説明](./images/<名前>.png)` で参照する（執筆/ の下書きと同じ書き方）。zenn/ に移すときに、Zenn へのアップロード URL か `/images/<記事slug>/` に書き換える。

### 6. スライド.html を作る

- スキル mi-queue-design の手順で作る。見本は `~/life-mikumo/loop-engineering/自宅監視/スライド構成.html`（縦スクロール、`SLIDE 01` の番号つき）。
- スタイルシートは `../../デザインシステム/styles.css` で読む（`執筆/<技術名>/` は見本と同じ深さ）。
- 構成は報告書の章に合わせて7〜10枚にする。1枚1メッセージで、h2 には主張を書く。
  - 表紙 → やること → 結果 → 用語（カードで並べる）→ 構成図 → 手順の要点（実物の抜粋）→ 失敗談 → 比較表 → まとめ
- ヘッドレス Chrome で 1200px と 390px のスクショを撮り、はみ出し・文字の折れを直す。

### 7. 仕上げ

1. **公開前の伏せ字**：報告書.md・スライド.html・logs から貼った部分について、LAN と Tailscale の IP、ホスト名（STORM-PC・mikumo-wsl など）、パス中のユーザー名、API キーやトークンを確認し、伏せる。
2. `調査メモ.md` の `## 状態` を更新する。
3. `cd ~/life-mikumo && python3 scripts/okf.py index && python3 scripts/okf.py check`（Mac で実行。Windows では ssh で Mac に頼む）。
4. `log.md` の当日見出しに1行追記する。
5. 本人には、記事の要点3行・ファイルの場所・未検証で残ったことを伝える。Zenn への公開（`zenn/` への移動と push）は本人が決める。勝手に移さない。

## 調査メモ.md の状態欄

再開のために、次のチェックリストを `調査メモ.md` の末尾に置いて更新していく。

```markdown
## 状態

- [ ] 1. 動機
- [ ] 2. 調査
- [ ] 3. 計画の承認
- [ ] 4. 検証（環境: Mac / Windows）
- [ ] 5. 報告書
- [ ] 6. スライド
- [ ] 7. 伏せ字・OKF・log
```
