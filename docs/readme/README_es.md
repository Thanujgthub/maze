<div align="center">

<img src="../../assets/icon.svg" alt="Logotipo de Maze" width="140" />

# Maze: Inventario de skills bajo demanda para agentes de IA

**Un catálogo diminuto. Cargado bajo demanda.**

Dale a cualquier agente de programación MCP 238 skills expertos verificados en 8 áreas — sin llenar tu disco ni inflar el contexto.<br />
Los skills permanecen remotos hasta que una tarea los necesita realmente, momento en el que se descargan desde un commit fijado en GitHub a una caché local acotada.

[![Estrellas en GitHub](https://img.shields.io/github/stars/Thanujgthub/maze?style=flat-square&logo=github)](https://github.com/Thanujgthub/maze/stargazers)
[![Skills verificados](https://img.shields.io/badge/vetted%20skills-238%20across%208%20fields-1d4ed8?style=flat-square)](#what-maze-covers)
[![Node.js](https://img.shields.io/badge/node-%3E%3D20-339933?style=flat-square&logo=node.js&logoColor=white)](#get-started)
[![Vista previa privada](https://img.shields.io/badge/status-private%20preview-6e7681?style=flat-square)](#license)

<sub>[English](../../README.md) · [简体中文](README_zh.md) · [繁體中文](README_zh-TW.md) · [日本語](README_ja.md) · [한국어](README_ko.md) · [Türkçe](README_tr.md) · [Русский](README_ru.md) · [Tiếng Việt](README_vi.md) · [ไทย](README_th.md) · [Deutsch](README_de.md) · **Español** · [Français](README_fr.md) · [Українська](README_uk.md) · [Polski](README_pl.md) · [Português (Brasil)](README_pt-BR.md) · [العربية](README_ar.md) · [فارسی](README_fa.md) · [Bahasa Indonesia](README_id.md) · [Italiano](README_it.md) · [Ελληνικά](README_el.md) · [മലയാളം](README_ml.md) · [Roman Urdu](README_ur-Latn.md) · [Română](README_ro.md) · [Български](README_bg.md) · [हिन्दी](README_hi.md) · [Nederlands](README_nl.md) · [বাংলা](README_bn.md)</sub>

<a href="#get-started"><img alt="Primeros pasos" src="https://img.shields.io/badge/Get%20started-1d4ed8?style=for-the-badge" height="40" /></a> <a href="../GUIDE.md"><img alt="Guía completa" src="https://img.shields.io/badge/Complete%20guide-0f172a?style=for-the-badge" height="40" /></a> <a href="../../CONTRIBUTING.md"><img alt="Cómo contribuir" src="https://img.shields.io/badge/Contributing-2563eb?style=for-the-badge" height="40" /></a>

<br />

<img src="../maze-promo-poster.png" alt="Maze: Un catálogo diminuto de 238 skills verificados cargados bajo demanda, con búsqueda BM25F orientada a la intención, Skill Inspector y caché LRU acotada." width="1000" />

<sub>238 skills verificados en un catálogo de ~371 KB. Los archivos solo se descargan cuando una tarea los solicita y se mantienen bajo tu límite de almacenamiento.</sub>

</div>

## Qué hace Maze

Un skill de agente es una carpeta con un archivo `SKILL.md` que enseña a un agente de programación de IA cómo hacer bien un tipo concreto de trabajo. Existen más de un millón de skills públicos en línea, e instalar decenas de ellos llena tu disco y satura cada sesión.

Maze convierte eso en un **inventario bajo demanda**. Incluye un catálogo compacto de **238 skills revisados** en **8 áreas**, empareja prompts localmente con búsqueda BM25F orientada a la intención, analiza cada archivo en busca de patrones de riesgo y descarga un skill desde su commit fijado en GitHub únicamente cuando una tarea lo necesita de verdad. Úsalo mediante MCP, hooks nativos de prompt, la CLI o el panel local de 4 pestañas.

<a id="get-started"></a>
## Primeros pasos

Requiere **Node.js 20 o superior**.

### 1. Clonar e instalar

```bash
git clone https://github.com/Thanujgthub/maze.git
cd maze
npm install
```

*(Opcional: enlaza el comando `maze` de forma global en tu equipo para poder ejecutar `maze` desde cualquier carpeta)*

```bash
npm link
```

### 2. Conectar tus agentes de programación de IA

```bash
node bin/maze.js init          # detecta los agentes instalados y conecta Maze
node bin/maze.js doctor        # verifica Node, catálogo, caché, agentes, navegador y ffmpeg
```

`maze init` hace primero una copia de seguridad de la configuración actual de tus agentes y es compatible con **más de 12 herramientas**: Claude Code, Codex CLI, Claude Desktop, Cursor / Grok Build, Windsurf / Devin Desktop, VS Code Copilot, Antigravity, Gemini CLI, Cline, Roo Code, OpenCode y Zed.

Para desconectar más adelante:

```bash
node bin/maze.js uninstall all
```

### 3. Abrir el panel local

```bash
node bin/maze.js ui
```

El panel escucha únicamente en `127.0.0.1`, utiliza un token secreto distinto en cada inicio y te permite explorar los 238 skills, probar prompts en vivo, lanzar compilaciones y comparar resultados de antes y después.

## Demostraciones

### Crear desde cero o mejorar un repositorio git existente

<img src="../dashboard-create.png" alt="Pestaña Build de Maze mostrando el cuadro de prompt, 8 áreas de skills, Starter Packs y los modos Nueva carpeta / Mejorar repo git." width="800" />

Elige un área o uno de los 6 Starter Packs integrados, previsualiza los skills exactos que aportará Maze y ejecútalo en una carpeta nueva o de forma segura dentro de una rama aislada de `git worktree` sin tocar tu árbol de trabajo.

### Prueba ciega de antes y después

<img src="../proof-report.png" alt="Informe ciego de antes y después de Maze comparando una landing page de una cafetería creada sin skills frente a otra creada con skills de Maze según cinco criterios de evaluación." width="800" />

Activa **Show before and after proof** (o pasa `--compare` en la CLI) para ejecutar el mismo prompt con y sin skills de Maze en carpetas aisladas, y luego puntuar ambos resultados a ciegas según cinco criterios del área. Cada resultado retroalimenta la clasificación de los skills.

### Inventario de skills y packs con probador de prompts en vivo

<img src="../dashboard-inventory.png" alt="Pestaña de inventario de skills y packs de Maze mostrando el uso de caché, probador de prompts en vivo, filtros por área y acciones de Inspect/Download." width="800" />

Inspecciona el `SKILL.md`, el SHA del commit fijado, la lista de archivos y la licencia de cualquier skill **antes de descargarlo**. Prueba cualquier prompt localmente contra el mismo sanitizador, guardia de negación y buscador BM25F que utiliza el hook de prompt.

### Conexión de 12 agentes y estado del sistema

<img src="../dashboard-agents.png" alt="Pestaña de agentes y estado del sistema de Maze mostrando el entorno de ejecución de Node, estado del catálogo, comprobaciones de navegador/FFmpeg y tarjetas de conexión en un clic para agentes detectados." width="800" />

Consulta todas las herramientas de IA detectadas, su ruta de configuración, el estado de conexión MCP y el estado del hook de prompt en una sola pantalla — además de conectar/desconectar en un clic y `maze sync`.

## Cómo funciona Maze

Maze sigue tres reglas estrictas:

1. **Inventario, no instalación.** `catalog/catalog.json` solo almacena metadatos (~371 KB para 238 skills fijados a commits exactos de GitHub). Los archivos se descargan en `~/.maze/cache` en el primer uso y desalojan automáticamente las entradas usadas hace más tiempo cuando se supera tu límite de almacenamiento (`200 MB` por defecto), salvo los skills que protejas con `keep`.
2. **Los skills suman, nunca restringen.** Maze presenta como máximo 5 skills como referencias especializadas opcionales. Tu petición y el criterio del agente siempre van primero; los prompts no relacionados no devuelven nada.
3. **El texto de los skills no es de confianza.** Maze nunca ejecuta archivos de skills. Cada descarga valida rutas y tamaños, analiza patrones de riesgo (`prompt-injection`, `remote-exec`, `secrets`, `destructive`, `obfuscated`) y rechaza entregar a los agentes skills marcados y no verificados.

<a id="what-maze-covers"></a>
## Qué cubre Maze

| Área | ID | Skills | Destacados |
|---|---|---:|---|
| **Vídeo y animación** | `video` | 22 | HyperFrames, Remotion, **Sculta** (motor 3D headless en Rust), FFmpeg, motion design con Lottie, subtítulos y shorts |
| **Sitios web y diseño web** | `web` | 27 | shadcn/ui, GSAP (Core, ScrollTrigger, Plugins, React), Tailwind v4, accesibilidad WCAG 2.2, Core Web Vitals |
| **Apps y creación de proyectos** | `app` | 41 | Next.js, Supabase, Cloudflare, Expo / React Native, constructor MCP, Vercel AI SDK, Gemini API, Azure, CI/CD |
| **3D y videojuegos** | `3d` | 41 | **Sculta**, Three.js y R3F, Godot 4, Unity 6, PixiJS v8, pipelines de assets glTF, CAD con build123d |
| **Documentos y presentaciones** | `docs` | 30 | PowerPoint (`.pptx`), Excel (`.xlsx`), Word (`.docx`), PDF, diagramas Mermaid, ADRs, runbooks y redacción técnica |
| **Datos y gráficos** | `data` | 19 | Rigor estadístico, visualización con matplotlib/plotly, patrones de PyTorch, investigación profunda, Search Console y RevOps |
| **Marketing y contenido** | `marketing` | 32 | SEO técnico y de IA, diagnóstico de anuncios de pago, seguimiento de conversiones, copywriting, flujos sociales y de email |
| **Calidad de código** | `quality` | 32 | Auditorías de seguridad, pruebas con Playwright y Vitest, TDD, depuración sistemática, buenas prácticas de Go y Swift |

*(5 skills abarcan dos áreas, sumando **238 skills únicos verificados** en total.)*

## También incluido

### Herramientas MCP para agentes

| Herramienta | Qué hace |
|---|---|
| `maze_find` | Encuentra hasta 5 skills coincidentes localmente (y opcionalmente busca en `skills.sh` con `remote: true`). No devuelve nada cuando ninguno encaja. |
| `maze_inspect` | Previsualiza `SKILL.md`, el SHA del commit fijado, la lista de archivos y la licencia sin almacenar en caché ni provocar desalojos. |
| `maze_use` | Descarga un skill desde su commit fijado en `~/.maze/cache`, lo analiza y devuelve sus instrucciones. |
| `maze_box` | Lista áreas o los mejores skills de un área y, opcionalmente, guarda la selección en `maze.json`. |
| `maze_compare` | Genera un informe ciego de antes y después a partir de dos resultados de compilación y registra el resultado. |

### Interfaz de línea de comandos

```bash
maze find "<task>" [--field id] [--remote] [--explain]   # buscar en el catálogo (o en skills.sh con --remote)
maze inspect <id>                                        # previsualizar SKILL.md sin almacenar en caché
maze use <id> [--unvetted]                               # descargar en ~/.maze/cache
maze box [field] [sub...]                                # explorar áreas o mejores skills
maze ls | keep <id> | rm <id> | cap <MB>                 # gestionar la caché local
maze sync [--dir path]                                   # instalar skills fijados de maze.json en .agents/ y .claude/
maze build "<topic>" --field id [--compare | --enhance]  # ejecutar una compilación de agente (con comparación ciega opcional)
maze ui [--port n]                                       # abrir el panel local
maze serve [--port n] [--host 127.0.0.1]                 # iniciar servidor HTTP /mcp Streamable de solo lectura
```

### Configuración portable para equipos (`maze.json` + `maze sync`)

Haz commit de un pequeño archivo `maze.json` en cualquier repositorio para que todo el equipo obtenga exactamente los mismos skills fijados mediante `maze sync` — proyectados limpiamente en `.agents/skills/` y `.claude/skills/` sin tener que subir megabytes de archivos de skills.

## Documentación

- [Guía completa](../GUIDE.md): recorrido completo por el panel de 4 pestañas, `maze sync`, skills personalizados, Starter Packs y `maze serve`.
- [Guía de contribución](../../CONTRIBUTING.md): configuración local, ejecución de pruebas, incorporación/revisión de skills y flujo de pull requests.
- [Rúbrica de revisión de skills](../../scripts/SCOUT.md): cómo se evalúan, puntúan y comprueban en seguridad los candidatos del catálogo.
- [Política de seguridad](../../SECURITY.md): modelo de seguridad, reglas del escáner y notificación responsable de vulnerabilidades.

## Contribuir

Este repositorio es actualmente **privado** mientras iteramos con colaboradores antes del lanzamiento público. Cuando tengas acceso, consulta [CONTRIBUTING.md](../../CONTRIBUTING.md) para la configuración local, el mantenimiento del catálogo (`node scripts/catalog.js build` / `verify`) y la ejecución de la suite de pruebas (`npm test`).

<a href="https://www.star-history.com/?repos=Thanujgthub%2Fmaze&amp;type=date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date&amp;theme=dark&amp;legend=top-left" />
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date" />
    <img alt="Historial de estrellas de Maze en GitHub" src="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date" />
  </picture>
</a>

<a id="license"></a>
## Licencia

**Vista previa privada — Licencia pendiente.**

Este repositorio es actualmente privado para desarrollo interno y colaboradores invitados. Todavía no se concede ninguna licencia de código abierto; se elegirá y añadirá una cuando Maze esté listo para su publicación abierta.
