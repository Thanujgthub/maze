<div align="center">

<img src="../../assets/icon.svg" alt="Maze 標誌" width="140" />

# Maze：面向 AI 代理的隨需技能清單

**一個精巧目錄，隨需載入。**

為任何 MCP 程式設計代理提供橫跨 8 大領域的 257 項經過審查的專業技能——既不會佔滿磁碟，也不會讓上下文膨脹。<br />
在任務真正需要之前，技能會維持在遠端，隨後才從固定的 GitHub 提交拉取到設有上限的本機快取中。

[![GitHub stars](https://img.shields.io/github/stars/Thanujgthub/maze?style=flat-square&logo=github)](https://github.com/Thanujgthub/maze/stargazers)
[![經過審查的技能](https://img.shields.io/badge/vetted%20skills-257%20across%208%20fields-1d4ed8?style=flat-square)](#what-maze-covers)
[![Node.js](https://img.shields.io/badge/node-%3E%3D20-339933?style=flat-square&logo=node.js&logoColor=white)](#get-started)
[![MIT](https://img.shields.io/badge/license-MIT-f4c430?style=flat-square)](../../LICENSE)

<sub>[English](../../README.md) · [简体中文](README_zh.md) · **繁體中文** · [日本語](README_ja.md) · [한국어](README_ko.md) · [Türkçe](README_tr.md) · [Русский](README_ru.md) · [Tiếng Việt](README_vi.md) · [ไทย](README_th.md) · [Deutsch](README_de.md) · [Español](README_es.md) · [Français](README_fr.md) · [Українська](README_uk.md) · [Polski](README_pl.md) · [Português (Brasil)](README_pt-BR.md) · [العربية](README_ar.md) · [فارسی](README_fa.md) · [Bahasa Indonesia](README_id.md) · [Italiano](README_it.md) · [Ελληνικά](README_el.md) · [മലയാളം](README_ml.md) · [Roman Urdu](README_ur-Latn.md) · [Română](README_ro.md) · [Български](README_bg.md) · [हिन्दी](README_hi.md) · [Nederlands](README_nl.md) · [বাংলা](README_bn.md)</sub>

<a href="#get-started"><img alt="快速開始" src="https://img.shields.io/badge/Get%20started-1d4ed8?style=for-the-badge" height="40" /></a> <a href="../GUIDE.md"><img alt="完整指南" src="https://img.shields.io/badge/Complete%20guide-0f172a?style=for-the-badge" height="40" /></a> <a href="../../CONTRIBUTING.md"><img alt="參與貢獻" src="https://img.shields.io/badge/Contributing-2563eb?style=for-the-badge" height="40" /></a>

<br />

<img src="../maze-promo-poster.png" alt="Maze：包含 257 項經過審查且隨需載入技能的精巧目錄，具備意圖感知 BM25F 搜尋、技能檢查器與有界 LRU 快取。" width="1000" />

<sub>約 397 KB 的目錄收錄 257 項經過審查的技能。檔案僅在任務需要時下載，並保持在您的儲存空間上限之內。</sub>

</div>

## Maze 的功能

代理技能（Agent Skill）是一個包含 `SKILL.md` 的資料夾，用來教導 AI 程式設計代理如何把特定類型的工作做好。網路上有超過一百萬個公開技能，但安裝數十個就會塞滿磁碟，並讓每次對話變得雜亂。

Maze 將此轉變為**隨需技能清單**。它內建一個收錄 **8 大領域 257 項經過審查的技能**的精巧目錄，透過意圖感知 BM25F 搜尋在本機比對提示詞，掃描每個檔案中的風險模式，並僅在任務實際需要時從固定的 GitHub 提交下載對應技能。您可以透過 MCP、原生提示詞掛鉤（prompt hooks）、CLI 或本機 4 分頁儀表板來使用它。

<a id="get-started"></a>
## 快速開始

需要 **Node.js 20 或更新版本**。

### 1. 複製並安裝

```bash
git clone https://github.com/Thanujgthub/maze.git
cd maze
npm install
```

*（選用：在您的電腦上全域連結 `maze` 指令，讓您可以從任何資料夾執行 `maze`）*

```bash
npm link
```

### 2. 連接您的 AI 程式設計代理

```bash
node bin/maze.js init          # 偵測已安裝的代理並連接 Maze
node bin/maze.js doctor        # 驗證 Node、目錄、快取、代理、瀏覽器與 ffmpeg
```

`maze init` 會先備份您現有的代理設定，並支援 **12+ 款工具**：Claude Code、Codex CLI、Claude Desktop、Cursor / Grok Build、Windsurf / Devin Desktop、VS Code Copilot、Antigravity、Gemini CLI、Cline、Roo Code、OpenCode 與 Zed。

若之後需要中斷連接：

```bash
node bin/maze.js uninstall all
```

### 3. 開啟本機儀表板

```bash
node bin/maze.js ui
```

儀表板僅監聽 `127.0.0.1`，使用每次啟動時產生的密鑰權杖，讓您瀏覽全部 257 項技能、即時測試提示詞、啟動建置，並比較前後結果。

## 功能展示

### 從零建置或強化現有 Git 儲存庫

<img src="../dashboard-create.png" alt="Maze 建置分頁，顯示提示詞輸入框、8 個技能領域、入門包（Starter Packs），以及新建資料夾 / 強化 Git 儲存庫模式。" width="800" />

選擇一個領域或 6 個內建入門包之一，預覽 Maze 將帶入的確切技能，並在全新資料夾中執行，或在隔離的 `git worktree` 分支中安全執行而不更動您的工作區。

### 盲測前後對比證明

切換**顯示前後對比證明**（或在 CLI 中傳入 `--compare`），即可在隔離資料夾中分別以「不使用技能」與「使用 Maze 技能」執行相同提示詞，接著依五項領域標準對兩份結果進行盲測評分。每次結果都會回饋至技能排序中。

### 附帶即時提示詞測試器的技能與套件清單

<img src="../dashboard-inventory.png" alt="Maze 技能與套件清單分頁，顯示快取用量、即時提示詞測試器、領域篩選以及檢查/下載操作。" width="800" />

**在下載前**即可檢視任何技能的 `SKILL.md`、固定的提交 SHA、檔案清單與授權條款。您可以使用與提示詞掛鉤完全相同的淨化器、否定詞防護與 BM25F 比對器，在本機測試任何提示詞。

### 12 款代理連接與系統健康狀態

<img src="../dashboard-agents.png" alt="Maze 代理與系統健康分頁，顯示 Node 執行環境、目錄狀態、瀏覽器/FFmpeg 檢查，以及針對已偵測代理的一鍵連接卡片。" width="800" />

在單一畫面中檢視每個已偵測到的 AI 工具、其設定路徑、MCP 連線狀態與提示詞掛鉤狀態——並支援一鍵連接/中斷連接與 `maze sync`。

## Maze 的運作方式

Maze 遵守三項嚴格規則：

1. **只列清單，不預先安裝。** `catalog/catalog.json` 僅保存中繼資料（257 項固定至精確 GitHub 提交的技能約為 397 KB）。檔案僅在首次使用時下載至 `~/.maze/cache`，並在超過儲存上限（預設 `200 MB`）時自動淘汰最久未使用的項目，除非您使用 `keep` 保護該技能。
2. **技能是輔助，絕不設限。** Maze 最多提供 5 項技能作為選用的專業參考。您的需求與代理的判斷永遠優先；不相關的提示詞不會傳回任何內容。
3. **技能文字視為不受信任。** Maze 絕不執行技能檔案。每次下載都會驗證路徑與大小，掃描風險模式（`prompt-injection`、`remote-exec`、`secrets`、`destructive`、`obfuscated`），並拒絕將標記為未經審查的技能提供給代理。

<a id="what-maze-covers"></a>
## Maze 涵蓋的領域

| 領域 | ID | 技能數 | 重點精選 |
|---|---|---:|---|
| **影片與動畫** | `video` | 22 | HyperFrames、Remotion、**Sculta**（無頭 Rust 3D 引擎）、FFmpeg、Lottie 動態設計、字幕與短片 |
| **網站與網頁設計** | `web` | 27 | shadcn/ui、GSAP（Core、ScrollTrigger、Plugins、React）、Tailwind v4、WCAG 2.2 無障礙、Core Web Vitals |
| **應用程式與專案建置** | `app` | 41 | Next.js、Supabase、Cloudflare、Expo / React Native、MCP 建置器、Vercel AI SDK、Gemini API、Azure、CI/CD |
| **3D 與遊戲** | `3d` | 41 | **Sculta**、Three.js 與 R3F、Godot 4、Unity 6、PixiJS v8、glTF 資產管線、build123d CAD |
| **文件與簡報** | `docs` | 30 | PowerPoint（`.pptx`）、Excel（`.xlsx`）、Word（`.docx`）、PDF、Mermaid 圖表、ADR、維運手冊與技術寫作 |
| **資料與圖表** | `data` | 19 | 統計嚴謹性、matplotlib/plotly 資料視覺化、PyTorch 模式、深度研究、Search Console 與 RevOps |
| **行銷與內容** | `marketing` | 32 | 技術與 AI SEO、付費廣告診斷、轉換追蹤、文案撰寫、社群與電子郵件行銷流程 |
| **程式碼品質** | `quality` | 32 | 安全性稽核、Playwright 與 Vitest 測試、TDD、系統化除錯、Go 與 Swift 最佳實務 |
| **節省 token** | — | 19 | caveman, ponytail, handoff, Graphify, agent-browser, DuckDB, Defuddle, ast-grep, LiteParse |

*（其中 6 項技能橫跨兩個領域，合計共 **257 項獨立且經過審查的技能**。）*

## 內附其他工具

### 供代理使用的 MCP 工具

| 工具 | 功能說明 |
|---|---|
| `maze_find` | 在本機尋找最多 5 項相符技能（亦可搭配 `remote: true` 搜尋 `skills.sh`）。無合適項目時不傳回任何內容。 |
| `maze_inspect` | 在不寫入快取且不觸發淘汰的情況下預覽 `SKILL.md`、固定的提交 SHA、檔案清單與授權條款。 |
| `maze_use` | 從固定的提交下載技能至 `~/.maze/cache`，進行掃描並傳回其指示內容。 |
| `maze_box` | 列出所有領域或單一領域的熱門技能，並可選擇將選取結果儲存至 `maze.json`。 |
| `maze_compare` | 根據兩份建置輸出產生盲測前後對比報告並記錄結果。 |

### 命令列介面

```bash
maze find "<task>" [--field id] [--remote] [--explain]   # 搜尋目錄（或搭配 --remote 搜尋 skills.sh）
maze inspect <id>                                        # 預覽 SKILL.md 而不寫入快取
maze use <id> [--unvetted]                               # 下載至 ~/.maze/cache
maze box [field] [sub...]                                # 瀏覽領域或熱門技能
maze ls | keep <id> | rm <id> | cap <MB>                 # 管理本機快取
maze sync [--dir path]                                   # 將 maze.json 中固定的技能安裝至 .agents/ 與 .claude/
maze build "<topic>" --field id [--compare | --enhance]  # 執行代理建置（可選盲測比較）
maze ui [--port n]                                       # 開啟本機儀表板
maze serve [--port n] [--host 127.0.0.1]                 # 執行唯讀 Streamable HTTP /mcp 伺服器
```

### 可攜式團隊設定（`maze.json` + `maze sync`）

在任何儲存庫中提交一個精巧的 `maze.json`，團隊中的每個人就能透過 `maze sync` 取得完全相同的固定版本技能——乾淨地投影到 `.agents/skills/` 與 `.claude/skills/` 中，而不必將數 MB 的技能檔案提交進儲存庫。

> Additional details (English): [Token savers & data-upload notes](../../README.md#token-savers) · [Questions / FAQ](../../README.md#questions) · [Security Policy](../../SECURITY.md)

## 說明文件

- [完整指南](../GUIDE.md)：完整介紹 4 分頁儀表板、`maze sync`、自訂技能、入門包與 `maze serve`。
- [貢獻指南](../../CONTRIBUTING.md)：本機環境設定、執行測試、新增/審查技能與 Pull Request 工作流程。
- [技能審查評分標準](../../scripts/SCOUT.md)：如何評估、評分與安全檢查目錄候選技能。
- [安全性政策](../../SECURITY.md)：安全模型、掃描器規則與負責任的漏洞通報方式。

## 參與貢獻

歡迎貢獻！本機環境設定與測試方式請參閱 [CONTRIBUTING.md](../../CONTRIBUTING.md)，並請閱讀我們的[行為準則](../../CODE_OF_CONDUCT.md)。

<a href="https://www.star-history.com/?repos=Thanujgthub%2Fmaze&amp;type=date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date&amp;theme=dark&amp;legend=top-left" />
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date" />
    <img alt="Maze GitHub Star 歷史圖表" src="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date" />
  </picture>
</a>

<a id="license"></a>
## 授權條款

Maze 以 [MIT 授權條款](../../LICENSE)發布。目錄中的技能仍適用各自的授權條款，詳見 [THIRD_PARTY_NOTICES.md](../../THIRD_PARTY_NOTICES.md)。
