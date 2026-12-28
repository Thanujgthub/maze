<div align="center">

<img src="../../assets/icon.svg" alt="Logo Maze" width="140" />

# Maze: Katalog umiejętności na żądanie dla agentów AI

**Jeden niewielki katalog. Ładowany na żądanie.**

Udostępnij dowolnemu agentowi kodującemu MCP 238 zweryfikowanych umiejętności eksperckich z 8 dziedzin — bez zapełniania dysku i rozdymania kontekstu.<br />
Umiejętności pozostają zdalne, dopóki zadanie faktycznie ich nie potrzebuje, a wtedy są pobierane z przypiętego commita GitHub do ograniczonej lokalnej pamięci podręcznej.

[![Gwiazdki GitHub](https://img.shields.io/github/stars/Thanujgthub/maze?style=flat-square&logo=github)](https://github.com/Thanujgthub/maze/stargazers)
[![Zweryfikowane umiejętności](https://img.shields.io/badge/vetted%20skills-238%20across%208%20fields-1d4ed8?style=flat-square)](#what-maze-covers)
[![Node.js](https://img.shields.io/badge/node-%3E%3D20-339933?style=flat-square&logo=node.js&logoColor=white)](#get-started)
[![Prywatna wersja zapoznawcza](https://img.shields.io/badge/status-private%20preview-6e7681?style=flat-square)](#license)

<sub>[English](../../README.md) · [简体中文](README_zh.md) · [繁體中文](README_zh-TW.md) · [日本語](README_ja.md) · [한국어](README_ko.md) · [Türkçe](README_tr.md) · [Русский](README_ru.md) · [Tiếng Việt](README_vi.md) · [ไทย](README_th.md) · [Deutsch](README_de.md) · [Español](README_es.md) · [Français](README_fr.md) · [Українська](README_uk.md) · **Polski** · [Português (Brasil)](README_pt-BR.md) · [العربية](README_ar.md) · [فارسی](README_fa.md) · [Bahasa Indonesia](README_id.md) · [Italiano](README_it.md) · [Ελληνικά](README_el.md) · [മലയാളം](README_ml.md) · [Roman Urdu](README_ur-Latn.md) · [Română](README_ro.md) · [Български](README_bg.md) · [हिन्दी](README_hi.md) · [Nederlands](README_nl.md) · [বাংলা](README_bn.md)</sub>

<a href="#get-started"><img alt="Pierwsze kroki" src="https://img.shields.io/badge/Get%20started-1d4ed8?style=for-the-badge" height="40" /></a> <a href="../GUIDE.md"><img alt="Kompletny przewodnik" src="https://img.shields.io/badge/Complete%20guide-0f172a?style=for-the-badge" height="40" /></a> <a href="../../CONTRIBUTING.md"><img alt="Współpraca" src="https://img.shields.io/badge/Contributing-2563eb?style=for-the-badge" height="40" /></a>

<br />

<img src="../maze-promo-poster.png" alt="Maze: jeden niewielki katalog 238 zweryfikowanych umiejętności ładowanych na żądanie, z wyszukiwaniem BM25F rozpoznającym intencje, inspektorem umiejętności i ograniczoną pamięcią podręczną LRU." width="1000" />

<sub>238 zweryfikowanych umiejętności w katalogu o rozmiarze ~371 KB. Pliki są pobierane tylko wtedy, gdy wymaga tego zadanie, i mieszczą się w ustalonym limicie miejsca.</sub>

</div>

## Co robi Maze

Umiejętność agenta (skill) to folder z plikiem `SKILL.md`, który uczy kodującego agenta AI, jak dobrze wykonać określony rodzaj pracy. W sieci istnieje ponad milion publicznych umiejętności, a instalowanie dziesiątek z nich zapełnia dysk i zaśmieca każdą sesję.

Maze zamienia to w **katalog na żądanie**. Dostarcza kompaktowy katalog **238 sprawdzonych umiejętności** w **8 dziedzinach**, lokalnie dopasowuje prompty za pomocą wyszukiwania BM25F rozpoznającego intencje, skanuje każdy plik pod kątem ryzykownych wzorców i pobiera umiejętność z przypiętego commita GitHub dopiero wtedy, gdy zadanie naprawdę jej potrzebuje. Korzystaj z niego przez MCP, natywne hooki promptów, CLI lub lokalny panel z 4 zakładkami.

<a id="get-started"></a>
## Pierwsze kroki

Wymaga **Node.js 20 lub nowszego**.

### 1. Klonowanie i instalacja

```bash
git clone https://github.com/Thanujgthub/maze.git
cd maze
npm install
```

*(Opcjonalnie: podlinkuj polecenie `maze` globalnie na swoim komputerze, aby uruchamiać `maze` z dowolnego folderu)*

```bash
npm link
```

### 2. Podłącz swoich kodujących agentów AI

```bash
node bin/maze.js init          # wykrywa zainstalowanych agentów i podłącza Maze
node bin/maze.js doctor        # weryfikuje Node, katalog, pamięć podręczną, agentów, przeglądarkę i ffmpeg
```

`maze init` najpierw tworzy kopię zapasową istniejącej konfiguracji agenta i obsługuje **12+ narzędzi**: Claude Code, Codex CLI, Claude Desktop, Cursor / Grok Build, Windsurf / Devin Desktop, VS Code Copilot, Antigravity, Gemini CLI, Cline, Roo Code, OpenCode i Zed.

Aby później odłączyć:

```bash
node bin/maze.js uninstall all
```

### 3. Otwórz lokalny panel sterowania

```bash
node bin/maze.js ui
```

Panel nasłuchuje wyłącznie na `127.0.0.1`, używa tajnego tokenu generowanego przy każdym uruchomieniu i pozwala przeglądać wszystkie 238 umiejętności, testować prompty na żywo, uruchamiać budowanie oraz porównywać wyniki przed i po.

## Prezentacja możliwości

### Buduj od zera lub ulepszaj istniejące repozytorium git

<img src="../dashboard-create.png" alt="Zakładka Build w Maze pokazująca pole promptu, 8 dziedzin umiejętności, pakiety startowe oraz tryby New folder / Enhance git repo." width="800" />

Wybierz dziedzinę lub jeden z 6 wbudowanych pakietów startowych (Starter Packs), podejrzyj dokładnie umiejętności, które dostarczy Maze, i uruchom zadanie w nowym folderze albo bezpiecznie w izolowanej gałęzi `git worktree` bez naruszania drzewa roboczego.

### Ślepy test porównawczy przed i po

<img src="../proof-report.png" alt="Raport ślepego testu przed i po w Maze porównujący stronę kawiarni zbudowaną bez umiejętności oraz z umiejętnościami Maze według pięciu kryteriów oceny." width="800" />

Włącz **Show before and after proof** (lub przekaż `--compare` w CLI), aby uruchomić ten sam prompt z umiejętnościami Maze i bez nich w izolowanych folderach, a następnie ocenić oba wyniki w ślepym teście według pięciu kryteriów danej dziedziny. Każdy wynik zasila ranking umiejętności.

### Katalog umiejętności i pakietów z testerem promptów na żywo

<img src="../dashboard-inventory.png" alt="Zakładka katalogu umiejętności i pakietów w Maze pokazująca użycie pamięci podręcznej, tester promptów na żywo, filtry dziedzin oraz akcje Inspect/Download." width="800" />

Sprawdź plik `SKILL.md`, przypięty SHA commita, listę plików i licencję dowolnej umiejętności **przed pobraniem**. Przetestuj dowolny prompt lokalnie z użyciem dokładnie tego samego sanitizera, strażnika negacji i dopasowania BM25F, których używa hook promptów.

### Połączenie z 12 agentami i kondycja systemu

<img src="../dashboard-agents.png" alt="Zakładka agentów i kondycji systemu w Maze pokazująca środowisko Node, stan katalogu, testy przeglądarki/FFmpeg oraz karty połączenia jednym kliknięciem dla wykrytych agentów." width="800" />

Zobacz każde wykryte narzędzie AI, ścieżkę do jego konfiguracji, stan połączenia MCP i stan hooka promptów na jednym ekranie — wraz z łączeniem/rozłączaniem jednym kliknięciem i `maze sync`.

## Jak działa Maze

Maze przestrzega trzech ścisłych zasad:

1. **Katalog, nie instalacja.** `catalog/catalog.json` przechowuje wyłącznie metadane (~371 KB dla 238 umiejętności przypiętych do dokładnych commitów GitHub). Pliki pobierają się do `~/.maze/cache` przy pierwszym użyciu i są automatycznie usuwane w kolejności LRU po przekroczeniu limitu miejsca (domyślnie `200 MB`), z wyjątkiem umiejętności chronionych przez `keep`.
2. **Umiejętności pomagają, nigdy nie ograniczają.** Maze przedstawia maksymalnie 5 umiejętności jako opcjonalne materiały specjalistyczne. Twoje polecenie i osąd agenta zawsze mają pierwszeństwo; niepowiązane prompty nie zwracają nic.
3. **Tekst umiejętności jest niezaufany.** Maze nigdy nie uruchamia plików umiejętności. Każde pobieranie weryfikuje ścieżki i rozmiary, skanuje pod kątem ryzykownych wzorców (`prompt-injection`, `remote-exec`, `secrets`, `destructive`, `obfuscated`) i odmawia przekazania agentom oznaczonych, niezweryfikowanych umiejętności.

<a id="what-maze-covers"></a>
## Co obejmuje Maze

| Dziedzina | ID | Umiejętności | Najważniejsze elementy |
|---|---|---:|---|
| **Wideo i animacja** | `video` | 22 | HyperFrames, Remotion, **Sculta** (bezgłowy silnik 3D w Rust), FFmpeg, motion design Lottie, napisy i krótkie formy |
| **Strony WWW i projektowanie webowe** | `web` | 27 | shadcn/ui, GSAP (Core, ScrollTrigger, Plugins, React), Tailwind v4, dostępność WCAG 2.2, Core Web Vitals |
| **Aplikacje i tworzenie projektów** | `app` | 41 | Next.js, Supabase, Cloudflare, Expo / React Native, kreator MCP, Vercel AI SDK, Gemini API, Azure, CI/CD |
| **3D i gry** | `3d` | 41 | **Sculta**, Three.js i R3F, Godot 4, Unity 6, PixiJS v8, potoki zasobów glTF, CAD build123d |
| **Dokumenty i prezentacje** | `docs` | 30 | PowerPoint (`.pptx`), Excel (`.xlsx`), Word (`.docx`), PDF, diagramy Mermaid, ADR, runbooki i dokumentacja techniczna |
| **Dane i wykresy** | `data` | 19 | Rygor statystyczny, wizualizacje matplotlib/plotly, wzorce PyTorch, głębokie analizy, Search Console i RevOps |
| **Marketing i treści** | `marketing` | 32 | Techniczne i AI SEO, diagnostyka płatnych reklam, śledzenie konwersji, copywriting, media społecznościowe i kampanie e-mail |
| **Jakość kodu** | `quality` | 32 | Audyty bezpieczeństwa, testy Playwright i Vitest, TDD, systematyczne debugowanie, dobre praktyki Go i Swift |

*(5 umiejętności obejmuje dwie dziedziny, co daje łącznie **238 unikalnych zweryfikowanych umiejętności**.)*

## Co jeszcze znajdziesz w pakiecie

### Narzędzia MCP dla agentów

| Narzędzie | Do czego służy |
|---|---|
| `maze_find` | Znajduje lokalnie do 5 pasujących umiejętności (i opcjonalnie przeszukuje `skills.sh` z `remote: true`). Zwraca pusty wynik, gdy nic nie pasuje. |
| `maze_inspect` | Wyświetla podgląd `SKILL.md`, przypiętego SHA commita, listy plików i licencji bez zapisywania w pamięci podręcznej ani wywoływania czyszczenia. |
| `maze_use` | Pobiera umiejętność z przypiętego commita do `~/.maze/cache`, skanuje ją i zwraca jej instrukcje. |
| `maze_box` | Wyświetla listę dziedzin lub najlepsze umiejętności z jednej dziedziny oraz opcjonalnie zapisuje wybór w `maze.json`. |
| `maze_compare` | Generuje ślepy raport porównawczy przed/po z wyników dwóch kompilacji i zapisuje rezultat. |

### Interfejs wiersza poleceń (CLI)

```bash
maze find "<task>" [--field id] [--remote] [--explain]   # przeszukaj katalog (lub skills.sh z opcją --remote)
maze inspect <id>                                        # podgląd SKILL.md bez zapisu w pamięci podręcznej
maze use <id> [--unvetted]                               # pobierz do ~/.maze/cache
maze box [field] [sub...]                                # przeglądaj dziedziny lub najlepsze umiejętności
maze ls | keep <id> | rm <id> | cap <MB>                 # zarządzaj lokalną pamięcią podręczną
maze sync [--dir path]                                   # zainstaluj przypięte umiejętności z maze.json w .agents/ i .claude/
maze build "<topic>" --field id [--compare | --enhance]  # uruchom budowanie przez agenta (z opcjonalnym ślepym porównaniem)
maze ui [--port n]                                       # otwórz lokalny panel sterowania
maze serve [--port n] [--host 127.0.0.1]                 # uruchom serwer HTTP Streamable /mcp tylko do odczytu
```

### Przenośna konfiguracja zespołowa (`maze.json` + `maze sync`)

Zatwierdź niewielki plik `maze.json` w dowolnym repozytorium, aby każdy w zespole otrzymał dokładnie te same przypięte umiejętności przez `maze sync` — czysto odwzorowane w `.agents/skills/` oraz `.claude/skills/` bez commitowania megabajtów plików umiejętności.

## Dokumentacja

- [Kompletny przewodnik](../GUIDE.md): pełne omówienie 4-zakładkowego panelu, `maze sync`, własnych umiejętności, pakietów startowych (Starter Packs) i `maze serve`.
- [Przewodnik współtworzenia](../../CONTRIBUTING.md): lokalna konfiguracja, uruchamianie testów, dodawanie/recenzowanie umiejętności oraz proces pull requestów.
- [Kryteria oceny umiejętności](../../scripts/SCOUT.md): jak kandydaci do katalogu są oceniani, punktowani i sprawdzani pod kątem bezpieczeństwa.
- [Polityka bezpieczeństwa](../../SECURITY.md): model bezpieczeństwa, reguły skanera i odpowiedzialne zgłaszanie podatności.

## Współpraca

To repozytorium jest obecnie **prywatne**, ponieważ dopracowujemy projekt ze współpracownikami przed publiczną premierą. Gdy uzyskasz dostęp, zajrzyj do [CONTRIBUTING.md](../../CONTRIBUTING.md), aby poznać konfigurację lokalną, zarządzanie katalogiem (`node scripts/catalog.js build` / `verify`) i uruchamianie zestawu testów (`npm test`).

<a href="https://www.star-history.com/?repos=Thanujgthub%2Fmaze&amp;type=date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date&amp;theme=dark&amp;legend=top-left" />
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date" />
    <img alt="Historia gwiazdek Maze na GitHubie" src="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date" />
  </picture>
</a>

<a id="license"></a>
## Licencja

**Prywatna wersja zapoznawcza — licencja w przygotowaniu.**

To repozytorium jest obecnie prywatne i służy do prac wewnętrznych oraz współpracy z zaproszonymi osobami. Nie udzielono jeszcze licencji open-source; zostanie ona wybrana i dodana, gdy Maze będzie gotowy do publicznego wydania.
