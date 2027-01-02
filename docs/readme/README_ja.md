<div align="center">

<img src="../../assets/icon.svg" alt="Maze ロゴ" width="140" />

# Maze：AI エージェント向けオンデマンド・スキルインベントリ

**小さなカタログひとつ。必要なときにだけ読み込み。**

ディスクを圧迫したりコンテキストを膨らませたりすることなく、あらゆる MCP コーディングエージェントに多分野のオンデマンド専門スキルカタログを提供します。<br />
スキルはタスクが実際に必要とするまでリモートに保持され、必要になった時点でピン留めされた GitHub コミットから容量制限付きのローカルキャッシュへ取得されます。

[![GitHub stars](https://img.shields.io/github/stars/Thanujgthub/maze?style=flat-square&logo=github)](https://github.com/Thanujgthub/maze/stargazers)
[![オンデマンドカタログ](https://img.shields.io/badge/catalog-on--demand-1d4ed8?style=flat-square)](../../README.md#what-maze-covers)
[![Node.js](https://img.shields.io/badge/node-%3E%3D22.12.0-339933?style=flat-square&logo=node.js&logoColor=white)](#get-started)
[![MIT](https://img.shields.io/badge/license-MIT-f4c430?style=flat-square)](../../LICENSE)

<sub>[English](../../README.md) · [简体中文](README_zh.md) · [繁體中文](README_zh-TW.md) · **日本語** · [한국어](README_ko.md) · [Türkçe](README_tr.md) · [Русский](README_ru.md) · [Tiếng Việt](README_vi.md) · [ไทย](README_th.md) · [Deutsch](README_de.md) · [Español](README_es.md) · [Français](README_fr.md) · [Українська](README_uk.md) · [Polski](README_pl.md) · [Português (Brasil)](README_pt-BR.md) · [العربية](README_ar.md) · [فارسی](README_fa.md) · [Bahasa Indonesia](README_id.md) · [Italiano](README_it.md) · [Ελληνικά](README_el.md) · [മലയാളം](README_ml.md) · [Roman Urdu](README_ur-Latn.md) · [Română](README_ro.md) · [Български](README_bg.md) · [हिन्दी](README_hi.md) · [Nederlands](README_nl.md) · [বাংলা](README_bn.md)</sub>

<a href="#get-started"><img alt="はじめに" src="https://img.shields.io/badge/Get%20started-1d4ed8?style=for-the-badge" height="40" /></a> <a href="../GUIDE.md"><img alt="完全ガイド" src="https://img.shields.io/badge/Complete%20guide-0f172a?style=for-the-badge" height="40" /></a> <a href="../../CONTRIBUTING.md"><img alt="コントリビュート" src="https://img.shields.io/badge/Contributing-2563eb?style=for-the-badge" height="40" /></a>

<br />

<img src="../maze-promo-poster.png" alt="Maze: 意図を捉える BM25F 検索、スキルインスペクター、上限付き LRU キャッシュを備えたオンデマンド読み込みのコンパクトなスキルカタログ。" width="1000" />

<sub>メタデータのみのコンパクトなカタログです。ファイルはタスクで必要になったときにのみダウンロードされ、ストレージ上限内に収まります。</sub>

</div>

## Maze の役割

エージェントスキルとは、AI コーディングエージェントに特定の作業を上手にこなす方法を教える `SKILL.md` を含むフォルダのことです。オンライン上には 100 万以上の公開スキルが存在しますが、数十個インストールするだけでもディスクを埋め尽くし、あらゆるセッションを煩雑にしてしまいます。

Maze はこれを**オンデマンド・インベントリ**へと変えます。**多分野の精査済みスキル**をまとめたコンパクトなカタログを内蔵し、意図を考慮した BM25F 検索でプロンプトをローカルに照合し、すべてのファイルを危険なパターンについてスキャンしたうえで、タスクで実際に必要になったときだけ固定された GitHub コミットからスキルをダウンロードします。MCP、ネイティブのプロンプトフック（prompt hooks）、CLI、またはローカルの 4 タブダッシュボードから利用できます。

<a id="get-started"></a>
## はじめに

**Node.js 22.12.0 以上**が必要です。

### 1. クローンとインストール

```bash
git clone https://github.com/Thanujgthub/maze.git
cd maze
npm install
```

*（任意：`maze` コマンドをマシン全体にリンクし、どのフォルダからでも `maze` を実行できるようにします）*

```bash
npm link
```

### 2. AI コーディングエージェントを接続する

```bash
node bin/maze.js init          # インストール済みのエージェントを検出し、Maze を接続します
node bin/maze.js doctor        # Node、カタログ、キャッシュ、エージェント、ブラウザ、ffmpeg を確認します
```

`maze init` はまず既存のエージェント設定をバックアップし、**12 以上のツール**に対応しています：Claude Code、Codex CLI、Claude Desktop、Cursor / Grok Build、Windsurf / Devin Desktop、VS Code Copilot、Antigravity、Gemini CLI、Cline、Roo Code、OpenCode、Zed。

後から接続を解除するには：

```bash
node bin/maze.js uninstall all
```

### 3. ローカルダッシュボードを開く

```bash
node bin/maze.js ui
```

ダッシュボードは `127.0.0.1` のみで待ち受け、起動ごとに秘密トークンを生成します。カタログ内のすべてのスキルの閲覧、プロンプトのライブテスト、ビルドの実行、前後結果の比較が可能です。

## ショーケース

### ゼロからの構築、または既存 Git リポジトリの強化

<img src="../dashboard-create.png" alt="プロンプト入力欄、スキル分野、スターターパック、新規フォルダ / Git リポジトリ拡張モードを表示した Maze の Build タブ。" width="800" />

分野または内蔵のスターターパック（Starter Packs）を選び、Maze が取り込むスキルを正確にプレビューしてから、新しいフォルダで実行するか、作業ツリーに触れず隔離された `git worktree` ブランチ内で安全に実行できます。

### ブラインドによるビフォー・アフター検証

**ビフォー・アフター検証を表示**を切り替える（または CLI で `--compare` を指定する）と、同じプロンプトを Maze スキルあり・なしの両方で隔離フォルダにて実行し、5 つの分野別評価基準で両方の結果をブラインド採点します。すべての結果はスキルのランキングへとフィードバックされます。

### ライブプロンプトテスター付きスキル＆パック・インベントリ

<img src="../dashboard-inventory.png" alt="キャッシュ使用量、ライブプロンプトテスター、分野フィルタ、検査／ダウンロード操作を表示する Maze スキル＆パック・インベントリタブ。" width="800" />

任意のスキルの `SKILL.md`、ピン留めされたコミット SHA、ファイル一覧、ライセンスを**ダウンロード前に**確認できます。プロンプトフックで使われるのとまったく同じサニタイザ、否定表現ガード、BM25F マッチャーに対して、任意のプロンプトをローカルでテストできます。

### 12 エージェント接続とシステムヘルス

<img src="../dashboard-agents.png" alt="Node ランタイム、カタログ状態、ブラウザ／FFmpeg チェック、検出されたエージェント向けワンクリック接続カードを表示する Maze エージェント＆システムヘルスタブ。" width="800" />

検出されたすべての AI ツール、その設定パス、MCP 接続ステータス、プロンプトフックのステータスを 1 画面で確認でき、ワンクリックでの接続／解除や `maze sync` も行えます。

## Maze の仕組み

Maze は 3 つの厳格なルールを守ります：

1. **インストールではなくインベントリ。** `catalog/catalog.json` は正確な GitHub コミットに固定されたエントリのメタデータのみを保持します。ファイルは初回利用時に `~/.maze/cache` にダウンロードされ、ストレージ上限（既定 `200 MB`）を超えると `keep` で保護したスキルを除き最も長く使われていない項目から自動的に削除されます。
2. **スキルは補完するものであり、制限しません。** Maze は任意の専門リファレンスとして最大 5 個のスキルを提示します。ユーザーのリクエストとエージェントの判断が常に優先され、無関係なプロンプトでは何も返しません。
3. **スキルテキストは信頼されない入力として扱います。** Maze はスキルファイルを一切実行しません。すべてのダウンロードでパスとサイズを検証し、危険なパターン（`prompt-injection`、`remote-exec`、`secrets`、`destructive`、`obfuscated`、`review-required`）をスキャンして、フラグが立った未精査スキルのエージェントへの提供を拒否します。

<a id="what-maze-covers"></a>
## Maze がカバーする分野

最新の分野一覧、カタログ件数、レビュー保留中のエントリ、トークン節約スキルについては [README.md](../../README.md#what-maze-covers) を参照してください。

## その他の同梱機能

### エージェント向け MCP ツール

| ツール | 機能 |
|---|---|
| `maze_find` | ローカルで最大 5 件の一致するスキルを検索します（`remote: true` を指定すると `skills.sh` も検索可能）。該当がない場合は何も返しません。 |
| `maze_inspect` | キャッシュや削除処理を発動させずに、`SKILL.md`、ピン留めされたコミット SHA、ファイル一覧、ライセンスをプレビューします。 |
| `maze_use` | ピン留めされたコミットから `~/.maze/cache` へスキルをダウンロードし、スキャンを実行したうえで指示内容を返します。 |
| `maze_box` | 分野一覧または特定分野のトップスキルを一覧表示し、必要に応じて選択内容を `maze.json` に保存します。 |
| `maze_compare` | 2 つのビルド出力からブラインドのビフォー／アフターレポートを生成し、結果を記録します。 |

### コマンドラインインターフェース

```bash
maze find "<task>" [--field id] [--remote] [--explain]   # カタログを検索（--remote で skills.sh も検索）
maze inspect <id>                                        # キャッシュせずに SKILL.md をプレビュー
maze use <id> [--unvetted]                               # ~/.maze/cache にダウンロード
maze box [field] [sub...]                                # 分野やトップスキルを閲覧
maze ls | keep <id> | rm <id> | cap <MB>                 # ローカルキャッシュを管理
maze sync [--dir path]                                   # maze.json のピン留めスキルを .agents/ と .claude/ にインストール
maze build "<topic>" --field id [--compare | --enhance]  # エージェントビルドを実行（任意でブラインド比較）
maze ui [--port n]                                       # ローカルダッシュボードを開く
maze serve [--port n] [--host 127.0.0.1]                 # 読み取り専用 Streamable HTTP /mcp サーバーを起動
```

### ポータブルなチーム設定（`maze.json` + `maze sync`）

任意のリポジトリに小さな `maze.json` をコミットしておけば、チームの全員が `maze sync` によってまったく同じピン留めバージョンのスキルを取得できます——数 MB ものスキルファイルをリポジトリにコミットすることなく、`.agents/skills/` や `.claude/skills/` へクリーンに展開されます。

> Additional details (English): [Token savers & data-upload notes](../../README.md#token-savers) · [Questions / FAQ](../../README.md#questions) · [Security Policy](../../SECURITY.md)

## ドキュメント

- [完全ガイド](../GUIDE.md)：4 タブ構成ダッシュボード、`maze sync`、カスタムスキル、スターターパック、`maze serve` の完全解説。
- [コントリビュートガイド](../../CONTRIBUTING.md)：ローカルセットアップ、テスト実行、スキルの追加／レビュー、プルリクエストのワークフロー。
- [スキルレビュー評価基準](../../scripts/SCOUT.md)：カタログ候補の評価・採点・安全性チェックの方法。
- [セキュリティポリシー](../../SECURITY.md)：セキュリティモデル、スキャナールール、責任ある脆弱性報告手順。

## コントリビュート

コントリビューションを歓迎します！ローカル環境の構築とテストについては [CONTRIBUTING.md](../../CONTRIBUTING.md) を、あわせて[行動規範](../../CODE_OF_CONDUCT.md)もご覧ください。

<a href="https://www.star-history.com/?repos=Thanujgthub%2Fmaze&amp;type=date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date&amp;theme=dark&amp;legend=top-left" />
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date" />
    <img alt="Maze GitHub スター推移" src="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date" />
  </picture>
</a>

<a id="license"></a>
## ライセンス

Maze は [MIT ライセンス](../../LICENSE)で公開されています。カタログ内のスキルにはそれぞれのライセンスが適用されます。詳細は [THIRD_PARTY_NOTICES.md](../../THIRD_PARTY_NOTICES.md) をご覧ください。
