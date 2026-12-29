<div align="center">

<img src="../../assets/icon.svg" alt="Maze ロゴ" width="140" />

# Maze：AI エージェント向けオンデマンド・スキルインベントリ

**小さなカタログひとつ。必要なときにだけ読み込み。**

あらゆる MCP コーディングエージェントに、8 分野にわたる 257 個の精査済みエキスパートスキルを提供——ディスクを圧迫せず、コンテキストも肥大化させません。<br />
スキルはタスクが実際に必要とするまでリモートに保持され、必要になった時点でピン留めされた GitHub コミットから容量制限付きのローカルキャッシュへ取得されます。

[![GitHub stars](https://img.shields.io/github/stars/Thanujgthub/maze?style=flat-square&logo=github)](https://github.com/Thanujgthub/maze/stargazers)
[![精査済みスキル](https://img.shields.io/badge/vetted%20skills-257%20across%208%20fields-1d4ed8?style=flat-square)](#what-maze-covers)
[![Node.js](https://img.shields.io/badge/node-%3E%3D20-339933?style=flat-square&logo=node.js&logoColor=white)](#get-started)
[![MIT](https://img.shields.io/badge/license-MIT-f4c430?style=flat-square)](../../LICENSE)

<sub>[English](../../README.md) · [简体中文](README_zh.md) · [繁體中文](README_zh-TW.md) · **日本語** · [한국어](README_ko.md) · [Türkçe](README_tr.md) · [Русский](README_ru.md) · [Tiếng Việt](README_vi.md) · [ไทย](README_th.md) · [Deutsch](README_de.md) · [Español](README_es.md) · [Français](README_fr.md) · [Українська](README_uk.md) · [Polski](README_pl.md) · [Português (Brasil)](README_pt-BR.md) · [العربية](README_ar.md) · [فارسی](README_fa.md) · [Bahasa Indonesia](README_id.md) · [Italiano](README_it.md) · [Ελληνικά](README_el.md) · [മലയാളം](README_ml.md) · [Roman Urdu](README_ur-Latn.md) · [Română](README_ro.md) · [Български](README_bg.md) · [हिन्दी](README_hi.md) · [Nederlands](README_nl.md) · [বাংলা](README_bn.md)</sub>

<a href="#get-started"><img alt="はじめに" src="https://img.shields.io/badge/Get%20started-1d4ed8?style=for-the-badge" height="40" /></a> <a href="../GUIDE.md"><img alt="完全ガイド" src="https://img.shields.io/badge/Complete%20guide-0f172a?style=for-the-badge" height="40" /></a> <a href="../../CONTRIBUTING.md"><img alt="コントリビュート" src="https://img.shields.io/badge/Contributing-2563eb?style=for-the-badge" height="40" /></a>

<br />

<img src="../maze-promo-poster.png" alt="Maze：意図認識型 BM25F 検索、スキルインスペクター、容量制限付き LRU キャッシュを備えた、オンデマンド読み込みの精査済み 257 スキル・コンパクトカタログ。" width="1000" />

<sub>約 397 KB のカタログに 257 個の精査済みスキルを収録。ファイルはタスクが要求したときにのみダウンロードされ、ストレージ上限内に保たれます。</sub>

</div>

## Maze の役割

エージェントスキルとは、AI コーディングエージェントに特定の作業を上手にこなす方法を教える `SKILL.md` を含むフォルダのことです。オンライン上には 100 万以上の公開スキルが存在しますが、数十個インストールするだけでもディスクを埋め尽くし、あらゆるセッションを煩雑にしてしまいます。

Maze はこれを**オンデマンド・インベントリ**へと変えます。**8 分野・257 個のレビュー済みスキル**を収めたコンパクトなカタログを同梱し、意図認識型 BM25F 検索でプロンプトをローカルにマッチングし、すべてのファイルを危険なパターンについてスキャンしたうえで、タスクが実際に必要としたときにのみピン留めされた GitHub コミットからスキルをダウンロードします。MCP、ネイティブプロンプトフック、CLI、またはローカルの 4 タブ構成ダッシュボードから利用できます。

<a id="get-started"></a>
## はじめに

**Node.js 20 以上**が必要です。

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

ダッシュボードは `127.0.0.1` のみで待ち受け、起動ごとに生成されるシークレットトークンを使用します。257 個すべてのスキルの閲覧、プロンプトのライブテスト、ビルドの実行、ビフォー／アフター結果の比較が行えます。

## ショーケース

### ゼロからの構築、または既存 Git リポジトリの強化

<img src="../dashboard-create.png" alt="プロンプト入力欄、8 つのスキル分野、スターターパック、新規フォルダ / 既存 Git リポジトリ強化モードを表示した Maze ビルドタブ。" width="800" />

分野または 6 つの組み込みスターターパックから 1 つを選び、Maze が読み込む具体的なスキルをプレビューして、新しいフォルダで実行するか、作業ツリーに触れずに隔離された `git worktree` ブランチ内で安全に実行できます。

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

1. **インストールではなくインベントリ。** `catalog/catalog.json` にはメタデータのみを保持します（正確な GitHub コミットにピン留めされた 257 スキルで約 397 KB）。ファイルは初回使用時に `~/.maze/cache` へダウンロードされ、ストレージ上限（既定 `200 MB`）を超えると、`keep` で保護したスキルを除き、最も長く使われていない項目から自動的に削除されます。
2. **スキルは補完するものであり、制限しません。** Maze は任意の専門リファレンスとして最大 5 個のスキルを提示します。ユーザーのリクエストとエージェントの判断が常に優先され、無関係なプロンプトでは何も返しません。
3. **スキルテキストは信頼されない入力として扱います。** Maze はスキルファイルを一切実行しません。すべてのダウンロードでパスとサイズを検証し、危険なパターン（`prompt-injection`、`remote-exec`、`secrets`、`destructive`、`obfuscated`）をスキャンして、フラグが立った未精査スキルのエージェントへの提供を拒否します。

<a id="what-maze-covers"></a>
## Maze がカバーする分野

| 分野 | ID | スキル数 | 主な内容 |
|---|---|---:|---|
| **動画＆アニメーション** | `video` | 22 | HyperFrames、Remotion、**Sculta**（ヘッドレス Rust 3D エンジン）、FFmpeg、Lottie モーションデザイン、字幕＆ショート動画 |
| **Web サイト＆Web デザイン** | `web` | 27 | shadcn/ui、GSAP（Core、ScrollTrigger、Plugins、React）、Tailwind v4、WCAG 2.2 アクセシビリティ、Core Web Vitals |
| **アプリ＆プロジェクト構築** | `app` | 41 | Next.js、Supabase、Cloudflare、Expo / React Native、MCP ビルダー、Vercel AI SDK、Gemini API、Azure、CI/CD |
| **3D＆ゲーム** | `3d` | 41 | **Sculta**、Three.js＆R3F、Godot 4、Unity 6、PixiJS v8、glTF アセットパイプライン、build123d CAD |
| **ドキュメント＆スライド** | `docs` | 30 | PowerPoint（`.pptx`）、Excel（`.xlsx`）、Word（`.docx`）、PDF、Mermaid 図、ADR、ランブック＆テクニカルライティング |
| **データ＆チャート** | `data` | 19 | 統計的厳密性、matplotlib/plotly データ可視化、PyTorch パターン、ディープリサーチ、Search Console＆RevOps |
| **マーケティング＆コンテンツ** | `marketing` | 32 | テクニカル＆AI SEO、有料広告診断、コンバージョン計測、コピーライティング、SNS＆メールフロー |
| **コード品質** | `quality` | 32 | セキュリティ監査、Playwright＆Vitest テスト、TDD、体系的デバッグ、Go＆Swift ベストプラクティス |
| **トークン節約** | — | 19 | caveman, ponytail, handoff, Graphify, agent-browser, DuckDB, Defuddle, ast-grep, LiteParse |

*（6 つのスキルが 2 分野にまたがっており、合計 **257 個のユニークな精査済みスキル**を収録しています。）*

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
