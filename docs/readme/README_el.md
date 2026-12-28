<div align="center">

<img src="../../assets/icon.svg" alt="Λογότυπο Maze" width="140" />

# Maze: Κατάλογος δεξιοτήτων κατά απαίτηση για πράκτορες AI

**Ένας μικροσκοπικός κατάλογος. Φορτώνεται κατά απαίτηση.**

Δώστε σε οποιονδήποτε πράκτορα προγραμματισμού MCP 238 ελεγμένες εξειδικευμένες δεξιότητες σε 8 τομείς — χωρίς να γεμίζετε τον δίσκο σας ή να διογκώνετε το πλαίσιο.<br />
Οι δεξιότητες παραμένουν απομακρυσμένες έως ότου μια εργασία τις χρειαστεί πραγματικά, και τότε λαμβάνονται από ένα καρφιτσωμένο commit στο GitHub σε μια οριοθετημένη τοπική προσωρινή μνήμη.

[![Αστέρια GitHub](https://img.shields.io/github/stars/Thanujgthub/maze?style=flat-square&logo=github)](https://github.com/Thanujgthub/maze/stargazers)
[![Ελεγμένες δεξιότητες](https://img.shields.io/badge/vetted%20skills-238%20across%208%20fields-1d4ed8?style=flat-square)](#what-maze-covers)
[![Node.js](https://img.shields.io/badge/node-%3E%3D20-339933?style=flat-square&logo=node.js&logoColor=white)](#get-started)
[![Ιδιωτική προεπισκόπηση](https://img.shields.io/badge/status-private%20preview-6e7681?style=flat-square)](#license)

<sub>[English](../../README.md) · [简体中文](README_zh.md) · [繁體中文](README_zh-TW.md) · [日本語](README_ja.md) · [한국어](README_ko.md) · [Türkçe](README_tr.md) · [Русский](README_ru.md) · [Tiếng Việt](README_vi.md) · [ไทย](README_th.md) · [Deutsch](README_de.md) · [Español](README_es.md) · [Français](README_fr.md) · [Українська](README_uk.md) · [Polski](README_pl.md) · [Português (Brasil)](README_pt-BR.md) · [العربية](README_ar.md) · [فارسی](README_fa.md) · [Bahasa Indonesia](README_id.md) · [Italiano](README_it.md) · **Ελληνικά** · [മലയാളം](README_ml.md) · [Roman Urdu](README_ur-Latn.md) · [Română](README_ro.md) · [Български](README_bg.md) · [हिन्दी](README_hi.md) · [Nederlands](README_nl.md) · [বাংলা](README_bn.md)</sub>

<a href="#get-started"><img alt="Ξεκινήστε" src="https://img.shields.io/badge/Get%20started-1d4ed8?style=for-the-badge" height="40" /></a> <a href="../GUIDE.md"><img alt="Πλήρης οδηγός" src="https://img.shields.io/badge/Complete%20guide-0f172a?style=for-the-badge" height="40" /></a> <a href="../../CONTRIBUTING.md"><img alt="Συνεισφορά" src="https://img.shields.io/badge/Contributing-2563eb?style=for-the-badge" height="40" /></a>

<br />

<img src="../maze-promo-poster.png" alt="Maze: Ένας μικροσκοπικός κατάλογος 238 ελεγμένων δεξιοτήτων που φορτώνονται κατά απαίτηση, με αναζήτηση BM25F βάσει πρόθεσης, Skill Inspector και οριοθετημένη cache LRU." width="1000" />

<sub>238 ελεγμένες δεξιότητες σε κατάλογο ~371 KB. Τα αρχεία λαμβάνονται μόνο όταν τα απαιτεί μια εργασία και παραμένουν κάτω από το όριο αποθήκευσης.</sub>

</div>

## Τι κάνει το Maze

Μια δεξιότητα πράκτορα είναι ένας φάκελος με ένα αρχείο `SKILL.md` που διδάσκει σε έναν πράκτορα προγραμματισμού AI πώς να εκτελεί σωστά ένα συγκεκριμένο είδος εργασίας. Υπάρχουν πάνω από ένα εκατομμύριο δημόσιες δεξιότητες στο διαδίκτυο, και η εγκατάσταση δεκάδων από αυτές γεμίζει τον δίσκο σας και επιβαρύνει κάθε συνεδρία.

Το Maze το μετατρέπει αυτό σε ένα **απόθεμα κατά απαίτηση**. Περιλαμβάνει έναν συμπαγή κατάλογο με **238 ελεγμένες δεξιότητες** σε **8 τομείς**, αντιστοιχίζει prompts τοπικά με αναζήτηση BM25F βάσει πρόθεσης, σαρώνει κάθε αρχείο για επικίνδυνα μοτίβα και κατεβάζει μια δεξιότητα από το καρφιτσωμένο commit της στο GitHub μόνο όταν μια εργασία τη χρειάζεται πραγματικά. Χρησιμοποιήστε το μέσω MCP, εγγενών prompt hooks, του CLI ή του τοπικού πίνακα ελέγχου 4 καρτελών.

<a id="get-started"></a>
## Ξεκινήστε

Απαιτεί **Node.js 20 ή νεότερη έκδοση**.

### 1. Κλωνοποίηση και εγκατάσταση

```bash
git clone https://github.com/Thanujgthub/maze.git
cd maze
npm install
```

*(Προαιρετικά: συνδέστε την εντολή `maze` καθολικά στον υπολογιστή σας ώστε να μπορείτε να εκτελείτε `maze` από οποιονδήποτε φάκελο)*

```bash
npm link
```

### 2. Σύνδεση των πρακτόρων προγραμματισμού AI

```bash
node bin/maze.js init          # εντοπίζει εγκατεστημένους πράκτορες και συνδέει το Maze
node bin/maze.js doctor        # ελέγχει Node, κατάλογο, cache, πράκτορες, πρόγραμμα περιήγησης και ffmpeg
```

Το `maze init` δημιουργεί πρώτα αντίγραφο ασφαλείας της υπάρχουσας ρύθμισης του πράκτορά σας και υποστηρίζει **12+ εργαλεία**: Claude Code, Codex CLI, Claude Desktop, Cursor / Grok Build, Windsurf / Devin Desktop, VS Code Copilot, Antigravity, Gemini CLI, Cline, Roo Code, OpenCode και Zed.

Για αποσύνδεση αργότερα:

```bash
node bin/maze.js uninstall all
```

### 3. Άνοιγμα του τοπικού πίνακα ελέγχου

```bash
node bin/maze.js ui
```

Ο πίνακας ελέγχου ακούει μόνο στο `127.0.0.1`, χρησιμοποιεί ένα μυστικό διακριτικό ανά εκκίνηση και σας επιτρέπει να περιηγηθείτε και στις 238 δεξιότητες, να δοκιμάσετε prompts ζωντανά, να εκκινήσετε builds και να συγκρίνετε αποτελέσματα πριν και μετά.

## Παρουσιάσεις

### Δημιουργία από την αρχή ή βελτίωση υπάρχοντος αποθετηρίου git

<img src="../dashboard-create.png" alt="Καρτέλα Build του Maze που δείχνει το πλαίσιο prompt, 8 τομείς δεξιοτήτων, Starter Packs και τις λειτουργίες Νέος φάκελος / Βελτίωση git repo." width="800" />

Επιλέξτε έναν τομέα ή ένα από τα 6 ενσωματωμένα Starter Packs, δείτε εκ των προτέρων ακριβώς ποιες δεξιότητες θα φέρει το Maze και εκτελέστε είτε σε έναν νέο φάκελο είτε με ασφάλεια μέσα σε ένα απομονωμένο branch `git worktree` χωρίς να αγγίξετε το δέντρο εργασίας σας.

### Τυφλή απόδειξη πριν και μετά

<img src="../proof-report.png" alt="Τυφλή αναφορά απόδειξης πριν και μετά του Maze που συγκρίνει μια σελίδα καφετέριας που φτιάχτηκε χωρίς δεξιότητες με μία που φτιάχτηκε με δεξιότητες Maze βάσει πέντε κριτηρίων αξιολόγησης." width="800" />

Ενεργοποιήστε το **Show before and after proof** (ή περάστε `--compare` στο CLI) για να εκτελέσετε το ίδιο prompt με και χωρίς δεξιότητες Maze σε απομονωμένους φακέλους και, στη συνέχεια, να βαθμολογήσετε και τα δύο αποτελέσματα στα τυφλά με βάση πέντε κριτήρια του τομέα. Κάθε αποτέλεσμα τροφοδοτεί ξανά την κατάταξη των δεξιοτήτων.

### Απόθεμα δεξιοτήτων & πακέτων με ζωντανό δοκιμαστή prompt

<img src="../dashboard-inventory.png" alt="Καρτέλα αποθέματος δεξιοτήτων και πακέτων του Maze που δείχνει χρήση cache, ζωντανό δοκιμαστή prompt, φίλτρα τομέα και ενέργειες Inspect/Download." width="800" />

Επιθεωρήστε το `SKILL.md`, το καρφιτσωμένο SHA commit, τη λίστα αρχείων και την άδεια χρήσης οποιασδήποτε δεξιότητας **πριν από τη λήψη**. Δοκιμάστε οποιοδήποτε prompt τοπικά έναντι του ίδιου ακριβώς sanitizer, της προστασίας άρνησης και του μηχανισμού αντιστοίχισης BM25F που χρησιμοποιεί το prompt hook.

### Σύνδεση 12 πρακτόρων & υγεία συστήματος

<img src="../dashboard-agents.png" alt="Καρτέλα πρακτόρων και υγείας συστήματος του Maze που δείχνει το Node runtime, την κατάσταση καταλόγου, ελέγχους browser/FFmpeg και κάρτες σύνδεσης με ένα κλικ για εντοπισμένους πράκτορες." width="800" />

Δείτε κάθε εντοπισμένο εργαλείο AI, τη διαδρομή ρυθμίσεών του, την κατάσταση σύνδεσης MCP και την κατάσταση prompt-hook σε μία οθόνη — μαζί με σύνδεση/αποσύνδεση με ένα κλικ και `maze sync`.

## Πώς λειτουργεί το Maze

Το Maze τηρεί τρεις αυστηρούς κανόνες:

1. **Απόθεμα, όχι εγκατάσταση.** Το `catalog/catalog.json` διατηρεί μόνο μεταδεδομένα (~371 KB για 238 δεξιότητες καρφιτσωμένες σε ακριβή commits του GitHub). Τα αρχεία λαμβάνονται στο `~/.maze/cache` κατά την πρώτη χρήση και διαγράφονται αυτόματα οι λιγότερο πρόσφατα χρησιμοποιημένες καταχωρίσεις όταν ξεπεραστεί το όριο αποθήκευσης (προεπιλογή `200 MB`), εκτός από τις δεξιότητες που προστατεύετε με `keep`.
2. **Οι δεξιότητες προσθέτουν, δεν περιορίζουν ποτέ.** Το Maze παρουσιάζει το πολύ 5 δεξιότητες ως προαιρετικές εξειδικευμένες αναφορές. Το αίτημά σας και η κρίση του πράκτορα προηγούνται πάντα· τα άσχετα prompts δεν επιστρέφουν τίποτα.
3. **Το κείμενο των δεξιοτήτων δεν θεωρείται αξιόπιστο.** Το Maze δεν εκτελεί ποτέ αρχεία δεξιοτήτων. Κάθε λήψη επικυρώνει διαδρομές και μεγέθη, σαρώνει για επικίνδυνα μοτίβα (`prompt-injection`, `remote-exec`, `secrets`, `destructive`, `obfuscated`) και αρνείται να παραδώσει στους πράκτορες επισημασμένες μη ελεγμένες δεξιότητες.

<a id="what-maze-covers"></a>
## Τι καλύπτει το Maze

| Τομέας | ID | Δεξιότητες | Κύρια σημεία |
|---|---|---:|---|
| **Βίντεο & Κίνηση** | `video` | 22 | HyperFrames, Remotion, **Sculta** (headless 3D μηχανή σε Rust), FFmpeg, Lottie motion design, υπότιτλοι & shorts |
| **Ιστότοποι & Σχεδιασμός Web** | `web` | 27 | shadcn/ui, GSAP (Core, ScrollTrigger, Plugins, React), Tailwind v4, προσβασιμότητα WCAG 2.2, Core Web Vitals |
| **Εφαρμογές & Κατασκευή Έργων** | `app` | 41 | Next.js, Supabase, Cloudflare, Expo / React Native, MCP builder, Vercel AI SDK, Gemini API, Azure, CI/CD |
| **3D & Παιχνίδια** | `3d` | 41 | **Sculta**, Three.js & R3F, Godot 4, Unity 6, PixiJS v8, ροές εργασίας asset glTF, build123d CAD |
| **Έγγραφα & Διαφάνειες** | `docs` | 30 | PowerPoint (`.pptx`), Excel (`.xlsx`), Word (`.docx`), PDF, διαγράμματα Mermaid, ADRs, runbooks & τεχνική συγγραφή |
| **Δεδομένα & Γραφήματα** | `data` | 19 | Στατιστική αυστηρότητα, οπτικοποίηση με matplotlib/plotly, μοτίβα PyTorch, εις βάθος έρευνα, Search Console & RevOps |
| **Μάρκετινγκ & Περιεχόμενο** | `marketing` | 32 | Τεχνικό & AI SEO, διαγνωστικά πληρωμένων διαφημίσεων, παρακολούθηση μετατροπών, copywriting, ροές social & email |
| **Ποιότητα Κώδικα** | `quality` | 32 | Έλεγχοι ασφαλείας, δοκιμές Playwright & Vitest, TDD, συστηματικό debugging, βέλτιστες πρακτικές Go & Swift |

*(5 δεξιότητες καλύπτουν δύο τομείς, φτάνοντας συνολικά τις **238 μοναδικές ελεγμένες δεξιότητες**.)*

## Περιλαμβάνονται επίσης

### Εργαλεία MCP για πράκτορες

| Εργαλείο | Τι κάνει |
|---|---|
| `maze_find` | Εντοπίζει τοπικά έως 5 ταιριαστές δεξιότητες (και προαιρετικά αναζητά στο `skills.sh` με `remote: true`). Δεν επιστρέφει τίποτα όταν δεν ταιριάζει καμία. |
| `maze_inspect` | Προεπισκοπεί το `SKILL.md`, το καρφιτσωμένο SHA commit, τη λίστα αρχείων και την άδεια χρήσης χωρίς αποθήκευση στην cache ή πρόκληση εκκαθάρισης. |
| `maze_use` | Κατεβάζει μια δεξιότητα από το καρφιτσωμένο commit της στο `~/.maze/cache`, τη σαρώνει και επιστρέφει τις οδηγίες της. |
| `maze_box` | Παραθέτει τομείς ή τις κορυφαίες δεξιότητες ενός τομέα και προαιρετικά αποθηκεύει την επιλογή στο `maze.json`. |
| `maze_compare` | Δημιουργεί μια τυφλή αναφορά πριν/μετά από δύο εξόδους build και καταγράφει το αποτέλεσμα. |

### Διεπαφή γραμμής εντολών

```bash
maze find "<task>" [--field id] [--remote] [--explain]   # αναζήτηση στον κατάλογο (ή στο skills.sh με --remote)
maze inspect <id>                                        # προεπισκόπηση του SKILL.md χωρίς cache
maze use <id> [--unvetted]                               # λήψη στο ~/.maze/cache
maze box [field] [sub...]                                # περιήγηση σε τομείς ή κορυφαίες δεξιότητες
maze ls | keep <id> | rm <id> | cap <MB>                 # διαχείριση τοπικής cache
maze sync [--dir path]                                   # εγκατάσταση καρφιτσωμένων δεξιοτήτων του maze.json σε .agents/ & .claude/
maze build "<topic>" --field id [--compare | --enhance]  # εκτέλεση agent build (με προαιρετική τυφλή σύγκριση)
maze ui [--port n]                                       # άνοιγμα του τοπικού πίνακα ελέγχου
maze serve [--port n] [--host 127.0.0.1]                 # εκτέλεση διακομιστή Streamable HTTP /mcp μόνο για ανάγνωση
```

### Φορητή ρύθμιση ομάδας (`maze.json` + `maze sync`)

Κάντε commit ένα μικρό `maze.json` σε οποιοδήποτε αποθετήριο ώστε όλη η ομάδα να λαμβάνει ακριβώς τις ίδιες καρφιτσωμένες δεξιότητες μέσω `maze sync` — προβαλλόμενες καθαρά στους φακέλους `.agents/skills/` και `.claude/skills/` χωρίς να χρειάζεται commit για megabytes αρχείων δεξιοτήτων.

## Τεκμηρίωση

- [Πλήρης οδηγός](../GUIDE.md): αναλυτική παρουσίαση του πίνακα ελέγχου 4 καρτελών, του `maze sync`, των προσαρμοσμένων δεξιοτήτων, των Starter Packs και του `maze serve`.
- [Οδηγός συνεισφοράς](../../CONTRIBUTING.md): τοπική εγκατάσταση, εκτέλεση δοκιμών, προσθήκη/αξιολόγηση δεξιοτήτων και ροή pull-request.
- [Κριτήρια αξιολόγησης δεξιοτήτων](../../scripts/SCOUT.md): πώς αξιολογούνται, βαθμολογούνται και ελέγχονται για ασφάλεια οι υποψήφιες δεξιότητες του καταλόγου.
- [Πολιτική ασφαλείας](../../SECURITY.md): μοντέλο ασφαλείας, κανόνες σαρωτή και υπεύθυνη αναφορά ευπαθειών.

## Συνεισφορά

Αυτό το αποθετήριο είναι προς το παρόν **ιδιωτικό** όσο εργαζόμαστε με συνεργάτες πριν από τη δημόσια κυκλοφορία. Μόλις αποκτήσετε πρόσβαση, ανατρέξτε στο [CONTRIBUTING.md](../../CONTRIBUTING.md) για την τοπική ρύθμιση, τη συντήρηση καταλόγου (`node scripts/catalog.js build` / `verify`) και την εκτέλεση της σουίτας δοκιμών (`npm test`).

<a href="https://www.star-history.com/?repos=Thanujgthub%2Fmaze&amp;type=date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date&amp;theme=dark&amp;legend=top-left" />
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date" />
    <img alt="Ιστορικό αστεριών GitHub του Maze" src="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date" />
  </picture>
</a>

<a id="license"></a>
## Άδεια χρήσης

**Ιδιωτική προεπισκόπηση — Εκκρεμεί άδεια χρήσης.**

Αυτό το αποθετήριο είναι προς το παρόν ιδιωτικό για εσωτερική ανάπτυξη και προσκεκλημένους συνεργάτες. Δεν παρέχεται ακόμη καμία άδεια ανοιχτού κώδικα· θα επιλεγεί και θα προστεθεί άδεια όταν το Maze είναι έτοιμο για δημόσια κυκλοφορία.
