<div align="center">

<img src="../../assets/icon.svg" alt="Maze 徽标" width="140" />

# Maze：面向 AI 智能体的按需技能清单

**一个精简目录，按需加载。**

为任意 MCP 编程智能体提供覆盖 8 大领域的 257 项经过审查的专业技能——既不占满硬盘，也不让上下文膨胀。<br />
技能在任务真正需要之前一直保存在远端，随后从固定的 GitHub 提交拉取到有上限的本地缓存中。

[![GitHub stars](https://img.shields.io/github/stars/Thanujgthub/maze?style=flat-square&logo=github)](https://github.com/Thanujgthub/maze/stargazers)
[![经过审查的技能](https://img.shields.io/badge/vetted%20skills-257%20across%208%20fields-1d4ed8?style=flat-square)](#what-maze-covers)
[![Node.js](https://img.shields.io/badge/node-%3E%3D20-339933?style=flat-square&logo=node.js&logoColor=white)](#get-started)
[![MIT](https://img.shields.io/badge/license-MIT-f4c430?style=flat-square)](../../LICENSE)

<sub>[English](../../README.md) · **简体中文** · [繁體中文](README_zh-TW.md) · [日本語](README_ja.md) · [한국어](README_ko.md) · [Türkçe](README_tr.md) · [Русский](README_ru.md) · [Tiếng Việt](README_vi.md) · [ไทย](README_th.md) · [Deutsch](README_de.md) · [Español](README_es.md) · [Français](README_fr.md) · [Українська](README_uk.md) · [Polski](README_pl.md) · [Português (Brasil)](README_pt-BR.md) · [العربية](README_ar.md) · [فارسی](README_fa.md) · [Bahasa Indonesia](README_id.md) · [Italiano](README_it.md) · [Ελληνικά](README_el.md) · [മലയാളം](README_ml.md) · [Roman Urdu](README_ur-Latn.md) · [Română](README_ro.md) · [Български](README_bg.md) · [हिन्दी](README_hi.md) · [Nederlands](README_nl.md) · [বাংলা](README_bn.md)</sub>

<a href="#get-started"><img alt="快速开始" src="https://img.shields.io/badge/Get%20started-1d4ed8?style=for-the-badge" height="40" /></a> <a href="../GUIDE.md"><img alt="完整指南" src="https://img.shields.io/badge/Complete%20guide-0f172a?style=for-the-badge" height="40" /></a> <a href="../../CONTRIBUTING.md"><img alt="参与贡献" src="https://img.shields.io/badge/Contributing-2563eb?style=for-the-badge" height="40" /></a>

<br />

<img src="../maze-promo-poster.png" alt="Maze：一个包含 257 项经过审查、按需加载技能的精简目录，配备意图感知 BM25F 搜索、技能检查器与有界 LRU 缓存。" width="1000" />

<sub>约 397 KB 的目录收录 257 项经过审查的技能。仅在任务需要时下载文件，并将其控制在你的存储上限之内。</sub>

</div>

## Maze 的作用

智能体技能（Agent Skill）是一个包含 `SKILL.md` 的文件夹，用于教导 AI 编程智能体把某类工作做好。网上存在超过一百万个公开技能，但安装几十个就会占满磁盘空间并使每次会话变得杂乱。

Maze 将其转化为**按需技能清单**。它内置一个包含 **8 大领域 257 项经过评审的技能**的紧凑目录，通过意图感知 BM25F 搜索在本地匹配提示词，扫描每个文件中的风险模式，并仅在任务实际需要时从固定的 GitHub 提交下载对应技能。你可以通过 MCP、原生提示词钩子（prompt hooks）、CLI 或本地 4 标签页仪表盘使用它。

<a id="get-started"></a>
## 快速开始

需要 **Node.js 20 或更高版本**。

### 1. 克隆并安装

```bash
git clone https://github.com/Thanujgthub/maze.git
cd maze
npm install
```

*（可选：在本地全局链接 `maze` 命令，以便从任意目录运行 `maze`）*

```bash
npm link
```

### 2. 连接你的 AI 编程智能体

```bash
node bin/maze.js init          # 检测已安装的智能体并连接 Maze
node bin/maze.js doctor        # 检查 Node、目录、缓存、智能体、浏览器和 ffmpeg
```

`maze init` 会先备份你现有的智能体配置，并支持 **12+ 款工具**：Claude Code、Codex CLI、Claude Desktop、Cursor / Grok Build、Windsurf / Devin Desktop、VS Code Copilot、Antigravity、Gemini CLI、Cline、Roo Code、OpenCode 和 Zed。

如需稍后断开连接：

```bash
node bin/maze.js uninstall all
```

### 3. 打开本地仪表盘

```bash
node bin/maze.js ui
```

仪表盘仅在 `127.0.0.1` 上监听，使用每次启动生成的密钥令牌，让你能够浏览全部 257 项技能、实时测试提示词、发起构建以及对比前后效果。

## 功能展示

### 从零构建或增强现有 Git 仓库

<img src="../dashboard-create.png" alt="Maze 构建标签页，展示提示词输入框、8 个技能领域、入门包（Starter Packs），以及新建文件夹 / 增强 Git 仓库模式。" width="800" />

选择一个领域或 6 个内置入门包之一，预览 Maze 将引入的具体技能，然后在全新文件夹中运行，或在隔离的 `git worktree` 分支中安全运行而不触动你的工作区。

### 盲测前后对比证明

开启**显示前后对比证明**（或在 CLI 中传入 `--compare`），即可在隔离文件夹中分别用“无技能”和“有 Maze 技能”运行同一提示词，并围绕五项领域标准对两份结果进行盲测评分。每次结果都会反馈到技能排序中。

### 带实时提示词测试器的技能与包清单

<img src="../dashboard-inventory.png" alt="Maze 技能与包清单标签页，展示缓存占用、实时提示词测试器、领域筛选以及检查/下载操作。" width="800" />

**在下载前**即可查看任意技能的 `SKILL.md`、固定的提交 SHA、文件列表与许可证。你可以直接使用提示词钩子同款的净化器、否定词防护和 BM25F 匹配器在本地测试任意提示词。

### 12 款智能体连接与系统健康状态

<img src="../dashboard-agents.png" alt="Maze 智能体与系统健康标签页，展示 Node 运行时、目录状态、浏览器/FFmpeg 检查，以及针对已检测智能体的一键连接卡片。" width="800" />

在一屏内查看每款已检测到的 AI 工具、其配置路径、MCP 连接状态以及提示词钩子状态——支持一键连接/断开和 `maze sync`。

## Maze 的工作原理

Maze 遵循三条严格规则：

1. **只列清单，不预先安装。** `catalog/catalog.json` 仅保存元数据（257 项固定到精确 GitHub 提交的技能约占 397 KB）。文件在首次使用时下载到 `~/.maze/cache`，当超过存储上限（默认 `200 MB`）时自动淘汰最久未使用的条目，除非你使用 `keep` 保护该技能。
2. **技能是补充，而非限制。** Maze 最多提供 5 项技能作为可选的专业参考。你的需求与智能体自身的判断永远优先；不相关的提示词不会返回任何技能。
3. **技能文本视为不可信输入。** Maze 绝不执行技能文件。每次下载都会校验路径与大小，扫描风险模式（`prompt-injection`、`remote-exec`、`secrets`、`destructive`、`obfuscated`），并拒绝向智能体提供被标记的未审查技能。

<a id="what-maze-covers"></a>
## Maze 覆盖的领域

| 领域 | ID | 技能数 | 亮点 |
|---|---|---:|---|
| **视频与动画** | `video` | 22 | HyperFrames、Remotion、**Sculta**（无头 Rust 3D 引擎）、FFmpeg、Lottie 动效设计、字幕与短视频 |
| **网站与网页设计** | `web` | 27 | shadcn/ui、GSAP（Core、ScrollTrigger、Plugins、React）、Tailwind v4、WCAG 2.2 无障碍、Core Web Vitals |
| **应用与项目构建** | `app` | 41 | Next.js、Supabase、Cloudflare、Expo / React Native、MCP 构建器、Vercel AI SDK、Gemini API、Azure、CI/CD |
| **3D 与游戏** | `3d` | 41 | **Sculta**、Three.js 与 R3F、Godot 4、Unity 6、PixiJS v8、glTF 资产管线、build123d CAD |
| **文档与幻灯片** | `docs` | 30 | PowerPoint（`.pptx`）、Excel（`.xlsx`）、Word（`.docx`）、PDF、Mermaid 图表、ADR、运维手册与技术写作 |
| **数据与图表** | `data` | 19 | 统计学严谨性、matplotlib/plotly 数据可视化、PyTorch 模式、深度研究、Search Console 与 RevOps |
| **营销与内容** | `marketing` | 32 | 技术与 AI SEO、付费广告诊断、转化追踪、文案写作、社交媒体与邮件营销流 |
| **代码质量** | `quality` | 32 | 安全审计、Playwright 与 Vitest 测试、TDD、系统化调试、Go 与 Swift 最佳实践 |
| **节省 token** | — | 19 | caveman, ponytail, handoff, Graphify, agent-browser, DuckDB, Defuddle, ast-grep, LiteParse |

*（其中 6 项技能横跨两个领域，共计 **257 项唯一经过审查的技能**。）*

## 其他内置工具

### 面向智能体的 MCP 工具

| 工具 | 功能 |
|---|---|
| `maze_find` | 在本地查找最多 5 项匹配技能（也可配合 `remote: true` 搜索 `skills.sh`）。没有合适技能时返回空结果。 |
| `maze_inspect` | 在不缓存且不触发淘汰的情况下预览 `SKILL.md`、固定的提交 SHA、文件列表与许可证。 |
| `maze_use` | 从固定的提交下载技能到 `~/.maze/cache`，进行安全扫描并返回其指令内容。 |
| `maze_box` | 列出所有领域或某一领域的热门技能，并可选择将所选技能保存到 `maze.json`。 |
| `maze_compare` | 基于两次构建输出生成盲测前后对比报告，并记录结果。 |

### 命令行界面

```bash
maze find "<task>" [--field id] [--remote] [--explain]   # 搜索目录（或使用 --remote 搜索 skills.sh）
maze inspect <id>                                        # 预览 SKILL.md 而不写入缓存
maze use <id> [--unvetted]                               # 下载至 ~/.maze/cache
maze box [field] [sub...]                                # 浏览领域或热门技能
maze ls | keep <id> | rm <id> | cap <MB>                 # 管理本地缓存
maze sync [--dir path]                                   # 将 maze.json 中固定的技能安装到 .agents/ 和 .claude/
maze build "<topic>" --field id [--compare | --enhance]  # 运行智能体构建（可选盲测对比）
maze ui [--port n]                                       # 打开本地仪表盘
maze serve [--port n] [--host 127.0.0.1]                 # 运行只读 Streamable HTTP /mcp 服务
```

### 可移植的团队配置（`maze.json` + `maze sync`）

在任意仓库中提交一个精简的 `maze.json`，团队中的每位成员就能通过 `maze sync` 获取完全一致的固定版本技能——干净地投影到 `.agents/skills/` 和 `.claude/skills/` 中，而无需把数 MB 的技能文件提交进仓库。

> Additional details (English): [Token savers & data-upload notes](../../README.md#token-savers) · [Questions / FAQ](../../README.md#questions) · [Security Policy](../../SECURITY.md)

## 文档

- [完整指南](../GUIDE.md)：全面介绍 4 标签页仪表盘、`maze sync`、自定义技能、入门包以及 `maze serve`。
- [贡献指南](../../CONTRIBUTING.md)：本地环境配置、运行测试、添加/审查技能以及 Pull Request 工作流。
- [技能审查评分标准](../../scripts/SCOUT.md)：候选技能如何评估、打分与安全检查。
- [安全策略](../../SECURITY.md)：安全模型、扫描器规则与负责任的漏洞披露方式。

## 参与贡献

欢迎贡献！本地环境配置和测试方法请参阅 [CONTRIBUTING.md](../../CONTRIBUTING.md)，并请阅读我们的[行为准则](../../CODE_OF_CONDUCT.md)。

<a href="https://www.star-history.com/?repos=Thanujgthub%2Fmaze&amp;type=date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date&amp;theme=dark&amp;legend=top-left" />
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date" />
    <img alt="Maze GitHub Star 历史曲线" src="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date" />
  </picture>
</a>

<a id="license"></a>
## 许可证

Maze 基于 [MIT 许可证](../../LICENSE)发布。目录中的技能仍适用各自的许可证，详见 [THIRD_PARTY_NOTICES.md](../../THIRD_PARTY_NOTICES.md)。
