<div align="center">

<img src="../../assets/icon.svg" alt="Logo do Maze" width="140" />

# Maze: Inventário de skills sob demanda para agentes de IA

**Um catálogo minúsculo. Carregado sob demanda.**

Dê a qualquer agente de programação MCP 238 skills especializados e verificados em 8 áreas — sem lotar seu disco nem inflar o contexto.<br />
Os skills permanecem remotos até que uma tarefa realmente precise deles, sendo então baixados de um commit fixado no GitHub para um cache local limitado.

[![Estrelas no GitHub](https://img.shields.io/github/stars/Thanujgthub/maze?style=flat-square&logo=github)](https://github.com/Thanujgthub/maze/stargazers)
[![Skills verificados](https://img.shields.io/badge/vetted%20skills-238%20across%208%20fields-1d4ed8?style=flat-square)](#what-maze-covers)
[![Node.js](https://img.shields.io/badge/node-%3E%3D20-339933?style=flat-square&logo=node.js&logoColor=white)](#get-started)
[![Prévia privada](https://img.shields.io/badge/status-private%20preview-6e7681?style=flat-square)](#license)

<sub>[English](../../README.md) · [简体中文](README_zh.md) · [繁體中文](README_zh-TW.md) · [日本語](README_ja.md) · [한국어](README_ko.md) · [Türkçe](README_tr.md) · [Русский](README_ru.md) · [Tiếng Việt](README_vi.md) · [ไทย](README_th.md) · [Deutsch](README_de.md) · [Español](README_es.md) · [Français](README_fr.md) · [Українська](README_uk.md) · [Polski](README_pl.md) · **Português (Brasil)** · [العربية](README_ar.md) · [فارسی](README_fa.md) · [Bahasa Indonesia](README_id.md) · [Italiano](README_it.md) · [Ελληνικά](README_el.md) · [മലയാളം](README_ml.md) · [Roman Urdu](README_ur-Latn.md) · [Română](README_ro.md) · [Български](README_bg.md) · [हिन्दी](README_hi.md) · [Nederlands](README_nl.md) · [বাংলা](README_bn.md)</sub>

<a href="#get-started"><img alt="Primeiros passos" src="https://img.shields.io/badge/Get%20started-1d4ed8?style=for-the-badge" height="40" /></a> <a href="../GUIDE.md"><img alt="Guia completo" src="https://img.shields.io/badge/Complete%20guide-0f172a?style=for-the-badge" height="40" /></a> <a href="../../CONTRIBUTING.md"><img alt="Contribuir" src="https://img.shields.io/badge/Contributing-2563eb?style=for-the-badge" height="40" /></a>

<br />

<img src="../maze-promo-poster.png" alt="Maze: Um catálogo minúsculo com 238 skills verificados carregados sob demanda, com busca BM25F sensível à intenção, Skill Inspector e cache LRU limitado." width="1000" />

<sub>238 skills verificados em um catálogo de ~371 KB. Os arquivos só são baixados quando uma tarefa exige e permanecem dentro do seu limite de armazenamento.</sub>

</div>

## O que o Maze faz

Um skill de agente é uma pasta com um arquivo `SKILL.md` que ensina a um agente de programação de IA como executar bem um tipo específico de trabalho. Existem mais de um milhão de skills públicos online, e instalar dezenas deles enche seu disco e polui cada sessão.

O Maze transforma isso em um **inventário sob demanda**. Ele traz um catálogo compacto de **238 skills revisados** em **8 áreas**, faz a correspondência dos prompts localmente com busca BM25F sensível à intenção, verifica cada arquivo em busca de padrões de risco e baixa um skill do seu commit fixado no GitHub apenas quando uma tarefa realmente precisa dele. Use via MCP, hooks nativos de prompt, CLI ou pelo painel local de 4 abas.

<a id="get-started"></a>
## Primeiros passos

Requer **Node.js 20 ou superior**.

### 1. Clonar e instalar

```bash
git clone https://github.com/Thanujgthub/maze.git
cd maze
npm install
```

*(Opcional: vincule o comando `maze` globalmente na sua máquina para poder executar `maze` de qualquer pasta)*

```bash
npm link
```

### 2. Conectar seus agentes de programação de IA

```bash
node bin/maze.js init          # detecta agentes instalados e conecta o Maze
node bin/maze.js doctor        # verifica Node, catálogo, cache, agentes, navegador e ffmpeg
```

O `maze init` faz backup da sua configuração atual de agente antes de alterar qualquer coisa e oferece suporte a **mais de 12 ferramentas**: Claude Code, Codex CLI, Claude Desktop, Cursor / Grok Build, Windsurf / Devin Desktop, VS Code Copilot, Antigravity, Gemini CLI, Cline, Roo Code, OpenCode e Zed.

Para desconectar depois:

```bash
node bin/maze.js uninstall all
```

### 3. Abrir o painel local

```bash
node bin/maze.js ui
```

O painel escuta apenas em `127.0.0.1`, usa um token secreto por inicialização e permite navegar por todos os 238 skills, testar prompts ao vivo, iniciar builds e comparar resultados de antes e depois.

## Demonstrações

### Criar do zero ou aprimorar um repositório git existente

<img src="../dashboard-create.png" alt="Aba Build do Maze mostrando a caixa de prompt, 8 áreas de skills, Starter Packs e os modos Nova pasta / Aprimorar repo git." width="800" />

Escolha uma área ou um dos 6 Starter Packs integrados, visualize exatamente quais skills o Maze trará e execute em uma pasta nova ou com segurança dentro de uma branch isolada de `git worktree` sem tocar na sua árvore de trabalho.

### Prova cega de antes e depois

<img src="../proof-report.png" alt="Relatório cego de antes e depois do Maze comparando uma landing page de cafeteria criada sem skills versus com skills do Maze em cinco critérios de avaliação." width="800" />

Ative **Show before and after proof** (ou passe `--compare` na CLI) para executar o mesmo prompt com e sem skills do Maze em pastas isoladas e, em seguida, avaliar ambos os resultados às cegas segundo cinco critérios da área. Cada resultado retroalimenta o ranqueamento dos skills.

### Inventário de skills e packs com testador de prompt ao vivo

<img src="../dashboard-inventory.png" alt="Aba de inventário de skills e packs do Maze mostrando uso de cache, testador de prompt ao vivo, filtros de área e ações Inspect/Download." width="800" />

Inspecione o `SKILL.md`, o SHA do commit fixado, a lista de arquivos e a licença de qualquer skill **antes de baixar**. Teste qualquer prompt localmente com o mesmo sanitizador, proteção contra negação e motor BM25F usados pelo hook de prompt.

### Conexão de 12 agentes e saúde do sistema

<img src="../dashboard-agents.png" alt="Aba de agentes e saúde do sistema do Maze mostrando runtime do Node, status do catálogo, verificações de navegador/FFmpeg e cartões de conexão em um clique para agentes detectados." width="800" />

Veja todas as ferramentas de IA detectadas, seus caminhos de configuração, o status da conexão MCP e o status do hook de prompt em uma única tela — além de conectar/desconectar em um clique e `maze sync`.

## Como o Maze funciona

O Maze segue três regras rígidas:

1. **Inventário, não instalação.** `catalog/catalog.json` armazena apenas metadados (~371 KB para 238 skills fixados em commits exatos do GitHub). Os arquivos são baixados para `~/.maze/cache` no primeiro uso e removidos automaticamente pela ordem de menos usados recentemente quando ultrapassam seu limite de armazenamento (`200 MB` por padrão), exceto os skills protegidos com `keep`.
2. **Skills adicionam, nunca restringem.** O Maze apresenta no máximo 5 skills como referências especializadas opcionais. Sua solicitação e o julgamento do agente vêm sempre em primeiro lugar; prompts sem relação não retornam nada.
3. **Texto de skill não é confiável.** O Maze nunca executa arquivos de skills. Cada download valida caminhos e tamanhos, verifica padrões de risco (`prompt-injection`, `remote-exec`, `secrets`, `destructive`, `obfuscated`) e recusa entregar aos agentes skills sinalizados não verificados.

<a id="what-maze-covers"></a>
## O que o Maze cobre

| Área | ID | Skills | Destaques |
|---|---|---:|---|
| **Vídeo e Animação** | `video` | 22 | HyperFrames, Remotion, **Sculta** (motor 3D headless em Rust), FFmpeg, motion design em Lottie, legendas e shorts |
| **Sites e Web Design** | `web` | 27 | shadcn/ui, GSAP (Core, ScrollTrigger, Plugins, React), Tailwind v4, acessibilidade WCAG 2.2, Core Web Vitals |
| **Apps e Construção de Projetos** | `app` | 41 | Next.js, Supabase, Cloudflare, Expo / React Native, construtor MCP, Vercel AI SDK, Gemini API, Azure, CI/CD |
| **3D e Jogos** | `3d` | 41 | **Sculta**, Three.js e R3F, Godot 4, Unity 6, PixiJS v8, pipelines de assets glTF, CAD com build123d |
| **Documentos e Slides** | `docs` | 30 | PowerPoint (`.pptx`), Excel (`.xlsx`), Word (`.docx`), PDF, diagramas Mermaid, ADRs, runbooks e escrita técnica |
| **Dados e Gráficos** | `data` | 19 | Rigor estatístico, visualização com matplotlib/plotly, padrões PyTorch, pesquisa aprofundada, Search Console e RevOps |
| **Marketing e Conteúdo** | `marketing` | 32 | SEO técnico e de IA, diagnóstico de anúncios pagos, rastreamento de conversões, copywriting, fluxos sociais e de e-mail |
| **Qualidade de Código** | `quality` | 32 | Auditorias de segurança, testes com Playwright e Vitest, TDD, depuração sistemática, boas práticas de Go e Swift |

*(5 skills abrangem duas áreas, totalizando **238 skills únicos verificados**.)*

## Também incluído

### Ferramentas MCP para agentes

| Ferramenta | O que faz |
|---|---|
| `maze_find` | Encontra até 5 skills correspondentes localmente (e opcionalmente busca em `skills.sh` com `remote: true`). Não retorna nada quando nada se encaixa. |
| `maze_inspect` | Visualiza `SKILL.md`, o SHA do commit fixado, a lista de arquivos e a licença sem armazenar em cache nem acionar remoção. |
| `maze_use` | Baixa um skill de seu commit fixado para `~/.maze/cache`, faz a varredura e retorna suas instruções. |
| `maze_box` | Lista áreas ou os melhores skills de uma área e, opcionalmente, salva a seleção em `maze.json`. |
| `maze_compare` | Gera um relatório cego de antes e depois a partir de dois resultados de build e registra o resultado. |

### Interface de linha de comando

```bash
maze find "<task>" [--field id] [--remote] [--explain]   # pesquisar no catálogo (ou em skills.sh com --remote)
maze inspect <id>                                        # visualizar SKILL.md sem colocar em cache
maze use <id> [--unvetted]                               # baixar para ~/.maze/cache
maze box [field] [sub...]                                # navegar pelas áreas ou melhores skills
maze ls | keep <id> | rm <id> | cap <MB>                 # gerenciar o cache local
maze sync [--dir path]                                   # instalar skills fixados de maze.json em .agents/ e .claude/
maze build "<topic>" --field id [--compare | --enhance]  # executar um build de agente (com comparação cega opcional)
maze ui [--port n]                                       # abrir o painel local
maze serve [--port n] [--host 127.0.0.1]                 # iniciar servidor HTTP /mcp Streamable somente leitura
```

### Configuração portátil para equipes (`maze.json` + `maze sync`)

Faça commit de um pequeno `maze.json` em qualquer repositório para que toda a equipe receba exatamente os mesmos skills fixados via `maze sync` — projetados de forma limpa em `.agents/skills/` e `.claude/skills/` sem precisar commitar megabytes de arquivos de skills.

## Documentação

- [Guia completo](../GUIDE.md): passo a passo completo do painel de 4 abas, `maze sync`, skills personalizados, Starter Packs e `maze serve`.
- [Guia de contribuição](../../CONTRIBUTING.md): configuração local, execução de testes, adição/revisão de skills e fluxo de pull requests.
- [Critérios de avaliação de skills](../../scripts/SCOUT.md): como candidatos do catálogo são avaliados, pontuados e verificados quanto à segurança.
- [Política de segurança](../../SECURITY.md): modelo de segurança, regras do scanner e divulgação responsável de vulnerabilidades.

## Contribuir

Este repositório está atualmente **privado** enquanto iteramos com colaboradores antes do lançamento público. Quando tiver acesso, consulte [CONTRIBUTING.md](../../CONTRIBUTING.md) para configuração local, manutenção do catálogo (`node scripts/catalog.js build` / `verify`) e execução da suíte de testes (`npm test`).

<a href="https://www.star-history.com/?repos=Thanujgthub%2Fmaze&amp;type=date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date&amp;theme=dark&amp;legend=top-left" />
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date" />
    <img alt="Histórico de estrelas do Maze no GitHub" src="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date" />
  </picture>
</a>

<a id="license"></a>
## Licença

**Prévia privada — Licença pendente.**

Este repositório é atualmente privado para desenvolvimento interno e colaboradores convidados. Nenhuma licença de código aberto foi concedida ainda; uma licença será escolhida e adicionada quando o Maze estiver pronto para lançamento público.
