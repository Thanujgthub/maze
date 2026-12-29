<div align="center">

<img src="../../assets/icon.svg" alt="Maze 로고" width="140" />

# Maze: AI 에이전트를 위한 온디맨드 스킬 인벤토리

**작은 카탈로그 하나. 필요할 때만 로드.**

디스크를 채우거나 컨텍스트를 부풀리지 않고, 어떤 MCP 코딩 에이전트에게든 8개 분야의 검증된 전문 스킬 257개를 제공하세요.<br />
스킬은 작업에 실제로 필요할 때까지 원격에 머무르다가, 고정된 GitHub 커밋에서 용량 제한이 있는 로컬 캐시로 가져옵니다.

[![GitHub stars](https://img.shields.io/github/stars/Thanujgthub/maze?style=flat-square&logo=github)](https://github.com/Thanujgthub/maze/stargazers)
[![검증된 스킬](https://img.shields.io/badge/vetted%20skills-257%20across%208%20fields-1d4ed8?style=flat-square)](#what-maze-covers)
[![Node.js](https://img.shields.io/badge/node-%3E%3D20-339933?style=flat-square&logo=node.js&logoColor=white)](#get-started)
[![MIT](https://img.shields.io/badge/license-MIT-f4c430?style=flat-square)](../../LICENSE)

<sub>[English](../../README.md) · [简体中文](README_zh.md) · [繁體中文](README_zh-TW.md) · [日本語](README_ja.md) · **한국어** · [Türkçe](README_tr.md) · [Русский](README_ru.md) · [Tiếng Việt](README_vi.md) · [ไทย](README_th.md) · [Deutsch](README_de.md) · [Español](README_es.md) · [Français](README_fr.md) · [Українська](README_uk.md) · [Polski](README_pl.md) · [Português (Brasil)](README_pt-BR.md) · [العربية](README_ar.md) · [فارسی](README_fa.md) · [Bahasa Indonesia](README_id.md) · [Italiano](README_it.md) · [Ελληνικά](README_el.md) · [മലയാളം](README_ml.md) · [Roman Urdu](README_ur-Latn.md) · [Română](README_ro.md) · [Български](README_bg.md) · [हिन्दी](README_hi.md) · [Nederlands](README_nl.md) · [বাংলা](README_bn.md)</sub>

<a href="#get-started"><img alt="시작하기" src="https://img.shields.io/badge/Get%20started-1d4ed8?style=for-the-badge" height="40" /></a> <a href="../GUIDE.md"><img alt="전체 가이드" src="https://img.shields.io/badge/Complete%20guide-0f172a?style=for-the-badge" height="40" /></a> <a href="../../CONTRIBUTING.md"><img alt="기여하기" src="https://img.shields.io/badge/Contributing-2563eb?style=for-the-badge" height="40" /></a>

<br />

<img src="../maze-promo-poster.png" alt="Maze: 의도 인식 BM25F 검색, 스킬 인스펙터, 용량 제한 LRU 캐시를 갖춘 검증된 257개 스킬의 온디맨드 컴팩트 카탈로그." width="1000" />

<sub>약 397 KB 카탈로그에 담긴 257개의 검증된 스킬. 작업이 요청할 때만 파일이 다운로드되며 설정한 저장 공간 상한 내에서 유지됩니다.</sub>

</div>

## Maze가 하는 일

에이전트 스킬은 AI 코딩 에이전트에게 특정 종류의 작업을 잘 수행하는 방법을 알려 주는 `SKILL.md`가 담긴 폴더입니다. 온라인에는 백만 개가 넘는 공개 스킬이 존재하지만, 수십 개만 설치해도 디스크가 가득 차고 모든 세션이 복잡해집니다.

Maze는 이를 **온디맨드 인벤토리**로 바꿉니다. **8개 분야에 걸친 257개의 검토 완료 스킬**로 구성된 컴팩트 카탈로그를 기본 제공하며, 의도 인식 BM25F 검색으로 프롬프트를 로컬에서 매칭하고, 모든 파일에서 위험 패턴을 스캔하며, 작업에 실제로 필요할 때만 고정된 GitHub 커밋에서 스킬을 다운로드합니다. MCP, 네이티브 프롬프트 훅(prompt hooks), CLI 또는 로컬 4탭 대시보드를 통해 사용할 수 있습니다.

<a id="get-started"></a>
## 시작하기

**Node.js 20 이상**이 필요합니다.

### 1. 클론 및 설치

```bash
git clone https://github.com/Thanujgthub/maze.git
cd maze
npm install
```

*(선택 사항: 어느 폴더에서나 `maze`를 실행할 수 있도록 머신에 `maze` 명령을 전역 연결합니다)*

```bash
npm link
```

### 2. AI 코딩 에이전트 연결

```bash
node bin/maze.js init          # 설치된 에이전트를 감지하고 Maze를 연결합니다
node bin/maze.js doctor        # Node, 카탈로그, 캐시, 에이전트, 브라우저 및 ffmpeg를 점검합니다
```

`maze init`은 먼저 기존 에이전트 설정을 백업하며 **12개 이상의 도구**를 지원합니다: Claude Code, Codex CLI, Claude Desktop, Cursor / Grok Build, Windsurf / Devin Desktop, VS Code Copilot, Antigravity, Gemini CLI, Cline, Roo Code, OpenCode, Zed.

나중에 연결을 해제하려면:

```bash
node bin/maze.js uninstall all
```

### 3. 로컬 대시보드 열기

```bash
node bin/maze.js ui
```

대시보드는 `127.0.0.1`에서만 수신 대기하며 시작 시마다 생성되는 비밀 토큰을 사용합니다. 257개 스킬 전체 탐색, 실시간 프롬프트 테스트, 빌드 실행 및 전/후 결과 비교를 수행할 수 있습니다.

## 주요 기능 미리보기

### 처음부터 새로 빌드하거나 기존 Git 저장소 개선하기

<img src="../dashboard-create.png" alt="프롬프트 입력창, 8개 스킬 분야, 스타터 팩, 새 폴더 / Git 저장소 개선 모드를 보여 주는 Maze 빌드 탭." width="800" />

분야 또는 6개의 내장 스타터 팩 중 하나를 선택하고 Maze가 가져올 정확한 스킬을 미리 본 뒤, 새 폴더에서 실행하거나 작업 트리를 건드리지 않고 격리된 `git worktree` 브랜치 내부에서 안전하게 실행하세요.

### 블라인드 전/후 비교 입증

**전후 비교 입증 표시**를 켜거나(또는 CLI에서 `--compare` 전달) 격리된 폴더에서 Maze 스킬 유무에 따라 동일한 프롬프트를 실행한 다음, 5가지 분야별 평가 기준으로 두 결과를 블라인드 채점합니다. 모든 결과는 스킬 랭킹에 다시 반영됩니다.

### 실시간 프롬프트 테스터가 포함된 스킬 & 팩 인벤토리

<img src="../dashboard-inventory.png" alt="캐시 사용량, 실시간 프롬프트 테스터, 분야 필터 및 검사/다운로드 작업을 보여 주는 Maze 스킬 및 팩 인벤토리 탭." width="800" />

**다운로드하기 전에** 모든 스킬의 `SKILL.md`, 고정된 커밋 SHA, 파일 목록, 라이선스를 미리 검사하세요. 프롬프트 훅에서 사용하는 것과 동일한 새니타이저, 부정 표현 가드, BM25F 매처를 대상으로 로컬에서 어떤 프롬프트든 테스트할 수 있습니다.

### 12개 에이전트 연결 및 시스템 상태

<img src="../dashboard-agents.png" alt="Node 런타임, 카탈로그 상태, 브라우저/FFmpeg 점검 및 감지된 에이전트용 원클릭 연결 카드를 보여 주는 Maze 에이전트 및 시스템 상태 탭." width="800" />

감지된 모든 AI 도구, 설정 경로, MCP 연결 상태, 프롬프트 훅 상태를 한 화면에서 확인하고 원클릭 연결/해제 및 `maze sync`를 실행할 수 있습니다.

## Maze의 동작 방식

Maze는 세 가지 엄격한 규칙을 지킵니다:

1. **설치가 아닌 인벤토리.** `catalog/catalog.json`은 메타데이터만 저장합니다(정확한 GitHub 커밋에 고정된 257개 스킬 기준 약 397 KB). 파일은 처음 사용할 때 `~/.maze/cache`에 다운로드되며, `keep`으로 보호한 스킬을 제외하고 저장 용량 상한(기본값 `200 MB`)을 넘으면 가장 오래 사용하지 않은 항목부터 자동으로 제거됩니다.
2. **스킬은 보조할 뿐 제한하지 않습니다.** Maze는 선택 가능한 전문가 참고 자료로 최대 5개의 스킬만 제시합니다. 사용자의 요청과 에이전트의 판단이 항상 최우선이며, 관련 없는 프롬프트에는 아무것도 반환하지 않습니다.
3. **스킬 텍스트는 신뢰할 수 없는 입력으로 취급합니다.** Maze는 스킬 파일을 절대 실행하지 않습니다. 모든 다운로드마다 경로와 크기를 검증하고 위험 패턴(`prompt-injection`, `remote-exec`, `secrets`, `destructive`, `obfuscated`)을 스캔하며, 플래그가 지정된 미검증 스킬은 에이전트에게 제공하지 않습니다.

<a id="what-maze-covers"></a>
## Maze가 다루는 분야

| 분야 | ID | 스킬 수 | 주요 하이라이트 |
|---|---|---:|---|
| **비디오 및 애니메이션** | `video` | 22 | HyperFrames, Remotion, **Sculta**(헤드리스 Rust 3D 엔진), FFmpeg, Lottie 모션 디자인, 자막 및 쇼츠 |
| **웹사이트 및 웹 디자인** | `web` | 27 | shadcn/ui, GSAP(Core, ScrollTrigger, Plugins, React), Tailwind v4, WCAG 2.2 접근성, Core Web Vitals |
| **앱 및 프로젝트 빌드** | `app` | 41 | Next.js, Supabase, Cloudflare, Expo / React Native, MCP 빌더, Vercel AI SDK, Gemini API, Azure, CI/CD |
| **3D 및 게임** | `3d` | 41 | **Sculta**, Three.js 및 R3F, Godot 4, Unity 6, PixiJS v8, glTF 에셋 파이프라인, build123d CAD |
| **문서 및 슬라이드** | `docs` | 30 | PowerPoint(`.pptx`), Excel(`.xlsx`), Word(`.docx`), PDF, Mermaid 다이어그램, ADR, 런북 및 테크니컬 라이팅 |
| **데이터 및 차트** | `data` | 19 | 통계적 엄밀성, matplotlib/plotly 데이터 시각화, PyTorch 패턴, 심층 리서치, Search Console 및 RevOps |
| **마케팅 및 콘텐츠** | `marketing` | 32 | 테크니컬 및 AI SEO, 유료 광고 진단, 전환 추적, 카피라이팅, 소셜 및 이메일 플로우 |
| **코드 품질** | `quality` | 32 | 보안 감사, Playwright 및 Vitest 테스트, TDD, 체계적 디버깅, Go 및 Swift 모범 사례 |
| **토큰 절약** | — | 19 | caveman, ponytail, handoff, Graphify, agent-browser, DuckDB, Defuddle, ast-grep, LiteParse |

*(6개 스킬은 두 분야에 걸쳐 있어, 총 **257개의 고유한 검증 완료 스킬**을 제공합니다.)*

## 함께 포함된 기능

### 에이전트용 MCP 도구

| 도구 | 역할 |
|---|---|
| `maze_find` | 로컬에서 최대 5개의 일치하는 스킬을 찾습니다(`remote: true`를 사용하면 `skills.sh`도 검색). 적합한 스킬이 없으면 아무것도 반환하지 않습니다. |
| `maze_inspect` | 캐싱이나 캐시 제거를 유발하지 않고 `SKILL.md`, 고정된 커밋 SHA, 파일 목록, 라이선스를 미리 봅니다. |
| `maze_use` | 고정된 커밋에서 `~/.maze/cache`로 스킬을 다운로드하고 스캔한 뒤 지침을 반환합니다. |
| `maze_box` | 분야 목록이나 한 분야의 상위 스킬을 나열하며, 선택적으로 선택 항목을 `maze.json`에 저장합니다. |
| `maze_compare` | 두 빌드 출력에서 블라인드 전/후 비교 리포트를 생성하고 결과를 기록합니다. |

### 명령줄 인터페이스

```bash
maze find "<task>" [--field id] [--remote] [--explain]   # 카탈로그 검색(또는 --remote로 skills.sh 검색)
maze inspect <id>                                        # 캐싱 없이 SKILL.md 미리 보기
maze use <id> [--unvetted]                               # ~/.maze/cache로 다운로드
maze box [field] [sub...]                                # 분야 또는 상위 스킬 탐색
maze ls | keep <id> | rm <id> | cap <MB>                 # 로컬 캐시 관리
maze sync [--dir path]                                   # 고정된 maze.json 스킬을 .agents/ 및 .claude/에 설치
maze build "<topic>" --field id [--compare | --enhance]  # 에이전트 빌드 실행(선택적 블라인드 비교 포함)
maze ui [--port n]                                       # 로컬 대시보드 열기
maze serve [--port n] [--host 127.0.0.1]                 # 읽기 전용 Streamable HTTP /mcp 서버 실행
```

### 이식 가능한 팀 설정(`maze.json` + `maze sync`)

어떤 저장소에든 작은 `maze.json` 파일을 커밋해 두면 팀원 모두가 `maze sync`를 통해 정확히 동일한 고정 버전의 스킬을 받을 수 있습니다. 수 MB의 스킬 파일을 커밋하지 않고도 `.agents/skills/`와 `.claude/skills/`에 깔끔하게 반영됩니다.

> Additional details (English): [Token savers & data-upload notes](../../README.md#token-savers) · [Questions / FAQ](../../README.md#questions) · [Security Policy](../../SECURITY.md)

## 문서

- [전체 가이드](../GUIDE.md): 4탭 대시보드, `maze sync`, 커스텀 스킬, 스타터 팩 및 `maze serve` 전체 안내.
- [기여 가이드](../../CONTRIBUTING.md): 로컬 설정, 테스트 실행, 스킬 추가/검토 및 풀 리퀘스트 워크플로우.
- [스킬 검토 기준](../../scripts/SCOUT.md): 카탈로그 후보가 평가, 채점 및 안전성 검증을 거치는 방법.
- [보안 정책](../../SECURITY.md): 안전 모델, 스캐너 규칙 및 책임 있는 취약점 제보 절차.

## 기여하기

기여를 환영합니다! 로컬 설정과 테스트 방법은 [CONTRIBUTING.md](../../CONTRIBUTING.md)를, 그리고 [행동 강령](../../CODE_OF_CONDUCT.md)도 확인해 주세요.

<a href="https://www.star-history.com/?repos=Thanujgthub%2Fmaze&amp;type=date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date&amp;theme=dark&amp;legend=top-left" />
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date" />
    <img alt="Maze GitHub 스타 히스토리" src="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date" />
  </picture>
</a>

<a id="license"></a>
## 라이선스

Maze는 [MIT 라이선스](../../LICENSE)로 배포됩니다. 카탈로그의 스킬에는 각각의 라이선스가 적용됩니다. [THIRD_PARTY_NOTICES.md](../../THIRD_PARTY_NOTICES.md)를 참고하세요.
