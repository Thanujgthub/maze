<div align="center">

<img src="../../assets/icon.svg" alt="Logo de Maze" width="140" />

# Maze : Inventaire de skills à la demande pour agents IA

**Un minuscule catalogue. Chargé à la demande.**

Offrez à n'importe quel agent de code MCP 238 skills experts vérifiés dans 8 domaines — sans saturer votre disque ni alourdir le contexte.<br />
Les skills restent distants jusqu'à ce qu'une tâche en ait réellement besoin, puis sont récupérés depuis un commit GitHub épinglé dans un cache local borné.

[![Étoiles GitHub](https://img.shields.io/github/stars/Thanujgthub/maze?style=flat-square&logo=github)](https://github.com/Thanujgthub/maze/stargazers)
[![Skills vérifiés](https://img.shields.io/badge/vetted%20skills-238%20across%208%20fields-1d4ed8?style=flat-square)](#what-maze-covers)
[![Node.js](https://img.shields.io/badge/node-%3E%3D20-339933?style=flat-square&logo=node.js&logoColor=white)](#get-started)
[![Aperçu privé](https://img.shields.io/badge/status-private%20preview-6e7681?style=flat-square)](#license)

<sub>[English](../../README.md) · [简体中文](README_zh.md) · [繁體中文](README_zh-TW.md) · [日本語](README_ja.md) · [한국어](README_ko.md) · [Türkçe](README_tr.md) · [Русский](README_ru.md) · [Tiếng Việt](README_vi.md) · [ไทย](README_th.md) · [Deutsch](README_de.md) · [Español](README_es.md) · **Français** · [Українська](README_uk.md) · [Polski](README_pl.md) · [Português (Brasil)](README_pt-BR.md) · [العربية](README_ar.md) · [فارسی](README_fa.md) · [Bahasa Indonesia](README_id.md) · [Italiano](README_it.md) · [Ελληνικά](README_el.md) · [മലയാളം](README_ml.md) · [Roman Urdu](README_ur-Latn.md) · [Română](README_ro.md) · [Български](README_bg.md) · [हिन्दी](README_hi.md) · [Nederlands](README_nl.md) · [বাংলা](README_bn.md)</sub>

<a href="#get-started"><img alt="Démarrer" src="https://img.shields.io/badge/Get%20started-1d4ed8?style=for-the-badge" height="40" /></a> <a href="../GUIDE.md"><img alt="Guide complet" src="https://img.shields.io/badge/Complete%20guide-0f172a?style=for-the-badge" height="40" /></a> <a href="../../CONTRIBUTING.md"><img alt="Contribuer" src="https://img.shields.io/badge/Contributing-2563eb?style=for-the-badge" height="40" /></a>

<br />

<img src="../maze-promo-poster.png" alt="Maze : Un minuscule catalogue de 238 skills vérifiés chargés à la demande, avec recherche BM25F sensible à l'intention, Skill Inspector et cache LRU borné." width="1000" />

<sub>238 skills vérifiés dans un catalogue d'environ 371 Ko. Les fichiers ne sont téléchargés que lorsqu'une tâche l'exige, puis restent sous votre plafond de stockage.</sub>

</div>

## Ce que fait Maze

Un skill d'agent est un dossier contenant un fichier `SKILL.md` qui apprend à un agent de code IA comment bien exécuter un type de tâche précis. Il existe plus d'un million de skills publics en ligne, et en installer des dizaines remplit votre disque tout en encombrant chaque session.

Maze transforme cela en un **inventaire à la demande**. Il embarque un catalogue compact de **238 skills examinés** couvrant **8 domaines**, associe les prompts localement grâce à une recherche BM25F sensible à l'intention, analyse chaque fichier à la recherche de motifs à risque et ne télécharge un skill depuis son commit GitHub épinglé que lorsqu'une tâche en a réellement besoin. Utilisez-le via MCP, les hooks de prompt natifs, la CLI ou le tableau de bord local à 4 onglets.

<a id="get-started"></a>
## Démarrer

Nécessite **Node.js 20 ou version ultérieure**.

### 1. Cloner et installer

```bash
git clone https://github.com/Thanujgthub/maze.git
cd maze
npm install
```

*(Optionnel : liez la commande `maze` globalement sur votre machine afin de pouvoir exécuter `maze` depuis n'importe quel dossier)*

```bash
npm link
```

### 2. Connecter vos agents de code IA

```bash
node bin/maze.js init          # détecte les agents installés et connecte Maze
node bin/maze.js doctor        # vérifie Node, le catalogue, le cache, les agents, le navigateur et ffmpeg
```

`maze init` sauvegarde d'abord la configuration existante de vos agents et prend en charge **plus de 12 outils** : Claude Code, Codex CLI, Claude Desktop, Cursor / Grok Build, Windsurf / Devin Desktop, VS Code Copilot, Antigravity, Gemini CLI, Cline, Roo Code, OpenCode et Zed.

Pour déconnecter plus tard :

```bash
node bin/maze.js uninstall all
```

### 3. Ouvrir le tableau de bord local

```bash
node bin/maze.js ui
```

Le tableau de bord écoute uniquement sur `127.0.0.1`, utilise un jeton secret généré à chaque démarrage et vous permet de parcourir les 238 skills, tester des prompts en direct, lancer des builds et comparer les résultats avant/après.

## Aperçus

### Créer de zéro ou améliorer un dépôt git existant

<img src="../dashboard-create.png" alt="Onglet Build de Maze affichant la zone de prompt, 8 domaines de skills, les Starter Packs et les modes Nouveau dossier / Améliorer un dépôt git." width="800" />

Choisissez un domaine ou l'un des 6 Starter Packs intégrés, prévisualisez exactement les skills que Maze apportera et lancez l'exécution soit dans un nouveau dossier, soit en toute sécurité dans une branche isolée `git worktree` sans toucher à votre copie de travail.

### Preuve à l'aveugle avant/après

<img src="../proof-report.png" alt="Rapport de preuve à l'aveugle avant/après de Maze comparant une page d'atterrissage de café construite sans skills et avec les skills Maze selon cinq critères d'évaluation." width="800" />

Activez **Show before and after proof** (ou passez `--compare` en CLI) pour exécuter le même prompt avec et sans les skills Maze dans des dossiers isolés, puis évaluer les deux résultats à l'aveugle selon cinq critères du domaine. Chaque résultat alimente ensuite le classement des skills.

### Inventaire des skills et packs avec testeur de prompt en direct

<img src="../dashboard-inventory.png" alt="Onglet d'inventaire des skills et packs de Maze affichant l'utilisation du cache, le testeur de prompt en direct, les filtres par domaine et les actions Inspect/Download." width="800" />

Inspectez le `SKILL.md`, le SHA du commit épinglé, la liste des fichiers et la licence de n'importe quel skill **avant de le télécharger**. Testez n'importe quel prompt localement avec exactement le même outil de nettoyage, la même protection contre les négations et le même moteur BM25F que ceux utilisés par le hook de prompt.

### Connexion de 12 agents et santé du système

<img src="../dashboard-agents.png" alt="Onglet Agents et santé du système de Maze affichant le runtime Node, l'état du catalogue, les vérifications navigateur/FFmpeg et les cartes de connexion en un clic pour les agents détectés." width="800" />

Visualisez chaque outil IA détecté, son chemin de configuration, l'état de la connexion MCP et l'état du hook de prompt sur un seul écran — avec connexion/déconnexion en un clic et `maze sync`.

## Comment fonctionne Maze

Maze respecte trois règles strictes :

1. **Inventaire, pas installation.** `catalog/catalog.json` ne contient que des métadonnées (~371 Ko pour 238 skills épinglés sur des commits GitHub exacts). Les fichiers sont téléchargés dans `~/.maze/cache` lors de la première utilisation et évincés automatiquement selon l'ordre du moins récemment utilisé au-delà de votre plafond de stockage (`200 MB` par défaut), à l'exception des skills protégés par `keep`.
2. **Les skills complètent, ils ne restreignent jamais.** Maze présente au maximum 5 skills comme références spécialisées optionnelles. Votre demande et le jugement de l'agent passent toujours en premier ; les prompts sans rapport ne renvoient rien.
3. **Le texte des skills n'est pas fiable par défaut.** Maze n'exécute jamais les fichiers de skills. Chaque téléchargement valide les chemins et les tailles, recherche les motifs à risque (`prompt-injection`, `remote-exec`, `secrets`, `destructive`, `obfuscated`) et refuse de transmettre aux agents les skills signalés non vérifiés.

<a id="what-maze-covers"></a>
## Ce que couvre Maze

| Domaine | ID | Skills | Points forts |
|---|---|---:|---|
| **Vidéo & Animation** | `video` | 22 | HyperFrames, Remotion, **Sculta** (moteur 3D headless en Rust), FFmpeg, motion design Lottie, sous-titres & shorts |
| **Sites web & Webdesign** | `web` | 27 | shadcn/ui, GSAP (Core, ScrollTrigger, Plugins, React), Tailwind v4, accessibilité WCAG 2.2, Core Web Vitals |
| **Apps & Création de projets** | `app` | 41 | Next.js, Supabase, Cloudflare, Expo / React Native, constructeur MCP, Vercel AI SDK, Gemini API, Azure, CI/CD |
| **3D & Jeux** | `3d` | 41 | **Sculta**, Three.js & R3F, Godot 4, Unity 6, PixiJS v8, pipelines d'assets glTF, CAO build123d |
| **Documents & Diapositives** | `docs` | 30 | PowerPoint (`.pptx`), Excel (`.xlsx`), Word (`.docx`), PDF, diagrammes Mermaid, ADR, runbooks & rédaction technique |
| **Données & Graphiques** | `data` | 19 | Rigueur statistique, dataviz matplotlib/plotly, patterns PyTorch, recherche approfondie, Search Console & RevOps |
| **Marketing & Contenu** | `marketing` | 32 | SEO technique & IA, diagnostic publicités payantes, suivi des conversions, copywriting, flux sociaux & e-mail |
| **Qualité du code** | `quality` | 32 | Audits de sécurité, tests Playwright & Vitest, TDD, débogage systématique, bonnes pratiques Go & Swift |

*(5 skills couvrent deux domaines, soit **238 skills uniques vérifiés** au total.)*

## Également inclus

### Outils MCP pour les agents

| Outil | Rôle |
|---|---|
| `maze_find` | Trouve jusqu'à 5 skills pertinents localement (et interroge éventuellement `skills.sh` avec `remote: true`). Ne renvoie rien si rien ne correspond. |
| `maze_inspect` | Prévisualise `SKILL.md`, le SHA du commit épinglé, la liste des fichiers et la licence sans mise en cache ni éviction. |
| `maze_use` | Télécharge un skill depuis son commit épinglé dans `~/.maze/cache`, l'analyse et renvoie ses instructions. |
| `maze_box` | Liste les domaines ou les meilleurs skills d'un domaine, et enregistre éventuellement la sélection dans `maze.json`. |
| `maze_compare` | Génère un rapport à l'aveugle avant/après à partir de deux résultats de build et enregistre le verdict. |

### Interface en ligne de commande

```bash
maze find "<task>" [--field id] [--remote] [--explain]   # rechercher dans le catalogue (ou skills.sh avec --remote)
maze inspect <id>                                        # prévisualiser SKILL.md sans mise en cache
maze use <id> [--unvetted]                               # télécharger dans ~/.maze/cache
maze box [field] [sub...]                                # parcourir les domaines ou les meilleurs skills
maze ls | keep <id> | rm <id> | cap <MB>                 # gérer le cache local
maze sync [--dir path]                                   # installer les skills épinglés de maze.json dans .agents/ & .claude/
maze build "<topic>" --field id [--compare | --enhance]  # lancer un build d'agent (avec comparaison à l'aveugle optionnelle)
maze ui [--port n]                                       # ouvrir le tableau de bord local
maze serve [--port n] [--host 127.0.0.1]                 # lancer le serveur HTTP /mcp Streamable en lecture seule
```

### Configuration d'équipe portable (`maze.json` + `maze sync`)

Versionnez un minuscule fichier `maze.json` dans n'importe quel dépôt afin que toute l'équipe obtienne exactement les mêmes skills épinglés via `maze sync` — projetés proprement dans `.agents/skills/` et `.claude/skills/` sans avoir à commiter des mégaoctets de fichiers de skills.

## Documentation

- [Guide complet](../GUIDE.md) : présentation détaillée du tableau de bord à 4 onglets, de `maze sync`, des skills personnalisés, des Starter Packs et de `maze serve`.
- [Guide de contribution](../../CONTRIBUTING.md) : configuration locale, exécution des tests, ajout/revue de skills et workflow de pull request.
- [Grille d'évaluation des skills](../../scripts/SCOUT.md) : comment les candidats au catalogue sont jugés, notés et vérifiés sur le plan de la sécurité.
- [Politique de sécurité](../../SECURITY.md) : modèle de sécurité, règles du scanner et signalement responsable des vulnérabilités.

## Contribuer

Ce dépôt est actuellement **privé** pendant que nous itérons avec nos collaborateurs avant le lancement public. Une fois que vous y avez accès, consultez [CONTRIBUTING.md](../../CONTRIBUTING.md) pour la configuration locale, la maintenance du catalogue (`node scripts/catalog.js build` / `verify`) et l'exécution de la suite de tests (`npm test`).

<a href="https://www.star-history.com/?repos=Thanujgthub%2Fmaze&amp;type=date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date&amp;theme=dark&amp;legend=top-left" />
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date" />
    <img alt="Historique des étoiles GitHub de Maze" src="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date" />
  </picture>
</a>

<a id="license"></a>
## Licence

**Aperçu privé — Licence en attente.**

Ce dépôt est actuellement privé pour le développement interne et les collaborateurs invités. Aucune licence open source n'est encore accordée ; une licence sera choisie et ajoutée lorsque Maze sera prêt pour une publication publique.
