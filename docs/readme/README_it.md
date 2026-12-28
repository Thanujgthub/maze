<div align="center">

<img src="../../assets/icon.svg" alt="Logo di Maze" width="140" />

# Maze: Inventario di skill su richiesta per agenti AI

**Un catalogo minuscolo. Caricato su richiesta.**

Offri a qualsiasi agente di programmazione MCP 238 skill esperti verificati in 8 ambiti — senza riempire il disco né appesantire il contesto.<br />
Gli skill restano remoti finché un'attività non ne ha davvero bisogno, poi vengono scaricati da un commit GitHub fissato in una cache locale delimitata.

[![Stelle GitHub](https://img.shields.io/github/stars/Thanujgthub/maze?style=flat-square&logo=github)](https://github.com/Thanujgthub/maze/stargazers)
[![Skill verificati](https://img.shields.io/badge/vetted%20skills-238%20across%208%20fields-1d4ed8?style=flat-square)](#what-maze-covers)
[![Node.js](https://img.shields.io/badge/node-%3E%3D20-339933?style=flat-square&logo=node.js&logoColor=white)](#get-started)
[![Anteprima privata](https://img.shields.io/badge/status-private%20preview-6e7681?style=flat-square)](#license)

<sub>[English](../../README.md) · [简体中文](README_zh.md) · [繁體中文](README_zh-TW.md) · [日本語](README_ja.md) · [한국어](README_ko.md) · [Türkçe](README_tr.md) · [Русский](README_ru.md) · [Tiếng Việt](README_vi.md) · [ไทย](README_th.md) · [Deutsch](README_de.md) · [Español](README_es.md) · [Français](README_fr.md) · [Українська](README_uk.md) · [Polski](README_pl.md) · [Português (Brasil)](README_pt-BR.md) · [العربية](README_ar.md) · [فارسی](README_fa.md) · [Bahasa Indonesia](README_id.md) · **Italiano** · [Ελληνικά](README_el.md) · [മലയാളം](README_ml.md) · [Roman Urdu](README_ur-Latn.md) · [Română](README_ro.md) · [Български](README_bg.md) · [हिन्दी](README_hi.md) · [Nederlands](README_nl.md) · [বাংলা](README_bn.md)</sub>

<a href="#get-started"><img alt="Per iniziare" src="https://img.shields.io/badge/Get%20started-1d4ed8?style=for-the-badge" height="40" /></a> <a href="../GUIDE.md"><img alt="Guida completa" src="https://img.shields.io/badge/Complete%20guide-0f172a?style=for-the-badge" height="40" /></a> <a href="../../CONTRIBUTING.md"><img alt="Contribuire" src="https://img.shields.io/badge/Contributing-2563eb?style=for-the-badge" height="40" /></a>

<br />

<img src="../maze-promo-poster.png" alt="Maze: Un catalogo minuscolo di 238 skill verificati caricati su richiesta, con ricerca BM25F orientata all'intento, Skill Inspector e cache LRU delimitata." width="1000" />

<sub>238 skill verificati in un catalogo di ~371 KB. I file vengono scaricati solo quando un'attività li richiede e restano entro il limite di spazio impostato.</sub>

</div>

## Cosa fa Maze

Uno skill per agenti è una cartella con un file `SKILL.md` che insegna a un agente di programmazione AI come svolgere al meglio un determinato tipo di lavoro. Online esistono oltre un milione di skill pubblici, e installarne decine riempie il disco e ingombra ogni sessione.

Maze trasforma tutto questo in un **inventario su richiesta**. Include un catalogo compatto di **238 skill revisionati** in **8 ambiti**, abbina i prompt localmente tramite ricerca BM25F orientata all'intento, analizza ogni file alla ricerca di pattern rischiosi e scarica uno skill dal suo commit GitHub fissato solo quando un'attività ne ha effettivamente bisogno. Usalo tramite MCP, hook nativi sui prompt, CLI o la dashboard locale a 4 schede.

<a id="get-started"></a>
## Per iniziare

Richiede **Node.js 20 o successivo**.

### 1. Clona e installa

```bash
git clone https://github.com/Thanujgthub/maze.git
cd maze
npm install
```

*(Opzionale: collega il comando `maze` globalmente sulla tua macchina così da poter eseguire `maze` da qualsiasi cartella)*

```bash
npm link
```

### 2. Collega i tuoi agenti di programmazione AI

```bash
node bin/maze.js init          # rileva gli agenti installati e collega Maze
node bin/maze.js doctor        # verifica Node, catalogo, cache, agenti, browser e ffmpeg
```

`maze init` esegue prima il backup della configurazione esistente dell'agente e supporta **oltre 12 strumenti**: Claude Code, Codex CLI, Claude Desktop, Cursor / Grok Build, Windsurf / Devin Desktop, VS Code Copilot, Antigravity, Gemini CLI, Cline, Roo Code, OpenCode e Zed.

Per scollegarli in seguito:

```bash
node bin/maze.js uninstall all
```

### 3. Apri la dashboard locale

```bash
node bin/maze.js ui
```

La dashboard è in ascolto solo su `127.0.0.1`, usa un token segreto per ogni avvio e ti permette di sfogliare tutti i 238 skill, testare i prompt dal vivo, avviare build e confrontare i risultati prima e dopo.

## Panoramica

### Crea da zero o migliora un repository git esistente

<img src="../dashboard-create.png" alt="Scheda Build di Maze che mostra il riquadro prompt, gli 8 ambiti di skill, gli Starter Pack e le modalità Nuova cartella / Migliora repo git." width="800" />

Scegli un ambito o uno dei 6 Starter Pack integrati, visualizza in anteprima gli skill esatti che Maze includerà ed esegui l'operazione in una nuova cartella oppure in sicurezza dentro un branch isolato `git worktree` senza toccare la tua working tree.

### Verifica cieca prima e dopo

<img src="../proof-report.png" alt="Report cieco prima e dopo di Maze che confronta la landing page di una caffetteria realizzata senza skill rispetto a una realizzata con gli skill di Maze su cinque criteri di valutazione." width="800" />

Attiva **Show before and after proof** (o passa `--compare` da CLI) per eseguire lo stesso prompt con e senza gli skill di Maze in cartelle isolate, poi valuta entrambi i risultati alla cieca su cinque criteri dell'ambito. Ogni esito aggiorna la classifica degli skill.

### Inventario di skill e pack con tester prompt dal vivo

<img src="../dashboard-inventory.png" alt="Scheda inventario skill e pack di Maze con utilizzo cache, tester prompt dal vivo, filtri per ambito e azioni Inspect/Download." width="800" />

Ispeziona `SKILL.md`, lo SHA del commit fissato, l'elenco dei file e la licenza di qualsiasi skill **prima di scaricarlo**. Testa qualsiasi prompt localmente con lo stesso sanitizzatore, protezione da negazione e matcher BM25F usati dall'hook sui prompt.

### Connessione di 12 agenti e stato del sistema

<img src="../dashboard-agents.png" alt="Scheda Agenti e stato del sistema di Maze con runtime Node, stato del catalogo, controlli browser/FFmpeg e schede di connessione in un clic per gli agenti rilevati." width="800" />

Visualizza ogni strumento AI rilevato, il suo percorso di configurazione, lo stato della connessione MCP e lo stato dell'hook sui prompt in un'unica schermata — più connessione/disconnessione in un clic e `maze sync`.

## Come funziona Maze

Maze segue tre regole rigorose:

1. **Inventario, non installazione.** `catalog/catalog.json` contiene solo metadati (~371 KB per 238 skill fissati a commit GitHub esatti). I file vengono scaricati in `~/.maze/cache` al primo utilizzo ed eliminati automaticamente in ordine di utilizzo meno recente oltre il limite di spazio (`200 MB` predefinito), tranne gli skill protetti con `keep`.
2. **Gli skill aggiungono, non limitano mai.** Maze propone al massimo 5 skill come riferimenti specialistici opzionali. La tua richiesta e il giudizio dell'agente hanno sempre la priorità; i prompt non pertinenti non restituiscono nulla.
3. **Il testo degli skill non è considerato attendibile.** Maze non esegue mai file di skill. Ogni download valida percorsi e dimensioni, scansiona alla ricerca di pattern rischiosi (`prompt-injection`, `remote-exec`, `secrets`, `destructive`, `obfuscated`) e rifiuta di fornire agli agenti skill segnalati e non verificati.

<a id="what-maze-covers"></a>
## Cosa copre Maze

| Ambito | ID | Skill | Punti salienti |
|---|---|---:|---|
| **Video e Animazione** | `video` | 22 | HyperFrames, Remotion, **Sculta** (motore 3D headless in Rust), FFmpeg, motion design Lottie, sottotitoli e shorts |
| **Siti web e Web design** | `web` | 27 | shadcn/ui, GSAP (Core, ScrollTrigger, Plugin, React), Tailwind v4, accessibilità WCAG 2.2, Core Web Vitals |
| **App e Sviluppo progetti** | `app` | 41 | Next.js, Supabase, Cloudflare, Expo / React Native, MCP builder, Vercel AI SDK, Gemini API, Azure, CI/CD |
| **3D e Giochi** | `3d` | 41 | **Sculta**, Three.js e R3F, Godot 4, Unity 6, PixiJS v8, pipeline di asset glTF, CAD build123d |
| **Documenti e Presentazioni** | `docs` | 30 | PowerPoint (`.pptx`), Excel (`.xlsx`), Word (`.docx`), PDF, diagrammi Mermaid, ADR, runbook e scrittura tecnica |
| **Dati e Grafici** | `data` | 19 | Rigore statistico, dataviz matplotlib/plotly, pattern PyTorch, ricerca approfondita, Search Console e RevOps |
| **Marketing e Contenuti** | `marketing` | 32 | SEO tecnico e AI, diagnostica annunci a pagamento, tracciamento conversioni, copywriting, flussi social ed email |
| **Qualità del codice** | `quality` | 32 | Audit di sicurezza, test Playwright e Vitest, TDD, debug sistematico, best practice Go e Swift |

*(5 skill coprono due ambiti, per un totale di **238 skill unici verificati**.)*

## Inoltre incluso

### Strumenti MCP per agenti

| Strumento | Cosa fa |
|---|---|
| `maze_find` | Trova localmente fino a 5 skill pertinenti (e opzionalmente cerca su `skills.sh` con `remote: true`). Non restituisce nulla se nessuno è adatto. |
| `maze_inspect` | Mostra in anteprima `SKILL.md`, lo SHA del commit fissato, l'elenco dei file e la licenza senza salvare in cache né attivare l'eliminazione. |
| `maze_use` | Scarica uno skill dal suo commit fissato in `~/.maze/cache`, lo analizza e ne restituisce le istruzioni. |
| `maze_box` | Elenca gli ambiti o i migliori skill di un ambito e opzionalmente salva la selezione in `maze.json`. |
| `maze_compare` | Genera un report cieco prima/dopo da due risultati di build e registra l'esito. |

### Interfaccia a riga di comando

```bash
maze find "<task>" [--field id] [--remote] [--explain]   # cerca nel catalogo (o su skills.sh con --remote)
maze inspect <id>                                        # anteprima di SKILL.md senza caching
maze use <id> [--unvetted]                               # scarica in ~/.maze/cache
maze box [field] [sub...]                                # sfoglia gli ambiti o i migliori skill
maze ls | keep <id> | rm <id> | cap <MB>                 # gestisci la cache locale
maze sync [--dir path]                                   # installa gli skill fissati in maze.json dentro .agents/ e .claude/
maze build "<topic>" --field id [--compare | --enhance]  # esegui una build dell'agente (con confronto cieco opzionale)
maze ui [--port n]                                       # apri la dashboard locale
maze serve [--port n] [--host 127.0.0.1]                 # avvia server HTTP /mcp Streamable in sola lettura
```

### Configurazione portatile per il team (`maze.json` + `maze sync`)

Effettua il commit di un piccolo `maze.json` in qualsiasi repository così tutti nel team ottengono esattamente gli stessi skill fissati tramite `maze sync` — proiettati in modo ordinato in `.agents/skills/` e `.claude/skills/` senza dover fare commit di megabyte di file di skill.

## Documentazione

- [Guida completa](../GUIDE.md): guida dettagliata alla dashboard a 4 schede, `maze sync`, skill personalizzati, Starter Pack e `maze serve`.
- [Guida ai contributi](../../CONTRIBUTING.md): configurazione locale, esecuzione dei test, aggiunta/revisione di skill e flusso delle pull request.
- [Criteri di revisione degli skill](../../scripts/SCOUT.md): come vengono valutati, classificati e controllati per sicurezza i candidati al catalogo.
- [Informativa sulla sicurezza](../../SECURITY.md): modello di sicurezza, regole dello scanner e segnalazione responsabile delle vulnerabilità.

## Contribuire

Questo repository è attualmente **privato** mentre lavoriamo con i collaboratori prima del rilascio pubblico. Una volta ottenuto l'accesso, consulta [CONTRIBUTING.md](../../CONTRIBUTING.md) per la configurazione locale, la manutenzione del catalogo (`node scripts/catalog.js build` / `verify`) e l'esecuzione della suite di test (`npm test`).

<a href="https://www.star-history.com/?repos=Thanujgthub%2Fmaze&amp;type=date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date&amp;theme=dark&amp;legend=top-left" />
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date" />
    <img alt="Cronologia delle stelle GitHub di Maze" src="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date" />
  </picture>
</a>

<a id="license"></a>
## Licenza

**Anteprima privata — Licenza in sospeso.**

Questo repository è attualmente privato per lo sviluppo interno e i collaboratori invitati. Nessuna licenza open source è ancora concessa; una licenza verrà scelta e aggiunta quando Maze sarà pronto per il rilascio pubblico.
