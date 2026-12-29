<div align="center">

<img src="../../assets/icon.svg" alt="โลโก้ Maze" width="140" />

# Maze: คลังสกิลแบบโหลดตามต้องการสำหรับ AI Agent

**แค็ตตาล็อกขนาดจิ๋วเพียงหนึ่งเดียว โหลดเมื่อจำเป็นต้องใช้เท่านั้น**

มอบสกิลผู้เชี่ยวชาญที่ผ่านการคัดกรองแล้ว 257 รายการ ครอบคลุม 8 สาขา ให้กับ MCP coding agent ตัวใดก็ได้ — โดยไม่เปลืองพื้นที่ดิสก์และไม่ทำให้บริบทบวม<br />
สกิลจะอยู่บนรีโมตจนกว่างานจะจำเป็นต้องใช้จริง จากนั้นจึงดึงจาก GitHub commit ที่ปักหมุดไว้ลงในแคชบนเครื่องที่มีการจำกัดขนาด

[![GitHub stars](https://img.shields.io/github/stars/Thanujgthub/maze?style=flat-square&logo=github)](https://github.com/Thanujgthub/maze/stargazers)
[![สกิลที่คัดกรองแล้ว](https://img.shields.io/badge/vetted%20skills-257%20across%208%20fields-1d4ed8?style=flat-square)](#what-maze-covers)
[![Node.js](https://img.shields.io/badge/node-%3E%3D20-339933?style=flat-square&logo=node.js&logoColor=white)](#get-started)
[![MIT](https://img.shields.io/badge/license-MIT-f4c430?style=flat-square)](../../LICENSE)

<sub>[English](../../README.md) · [简体中文](README_zh.md) · [繁體中文](README_zh-TW.md) · [日本語](README_ja.md) · [한국어](README_ko.md) · [Türkçe](README_tr.md) · [Русский](README_ru.md) · [Tiếng Việt](README_vi.md) · **ไทย** · [Deutsch](README_de.md) · [Español](README_es.md) · [Français](README_fr.md) · [Українська](README_uk.md) · [Polski](README_pl.md) · [Português (Brasil)](README_pt-BR.md) · [العربية](README_ar.md) · [فارسی](README_fa.md) · [Bahasa Indonesia](README_id.md) · [Italiano](README_it.md) · [Ελληνικά](README_el.md) · [മലയാളം](README_ml.md) · [Roman Urdu](README_ur-Latn.md) · [Română](README_ro.md) · [Български](README_bg.md) · [हिन्दी](README_hi.md) · [Nederlands](README_nl.md) · [বাংলা](README_bn.md)</sub>

<a href="#get-started"><img alt="เริ่มต้นใช้งาน" src="https://img.shields.io/badge/Get%20started-1d4ed8?style=for-the-badge" height="40" /></a> <a href="../GUIDE.md"><img alt="คู่มือฉบับสมบูรณ์" src="https://img.shields.io/badge/Complete%20guide-0f172a?style=for-the-badge" height="40" /></a> <a href="../../CONTRIBUTING.md"><img alt="ร่วมพัฒนา" src="https://img.shields.io/badge/Contributing-2563eb?style=for-the-badge" height="40" /></a>

<br />

<img src="../maze-promo-poster.png" alt="Maze: แค็ตตาล็อกขนาดกะทัดรัดของสกิลที่ผ่านการคัดกรอง 257 รายการ โหลดตามต้องการ พร้อมระบบค้นหา BM25F ที่เข้าใจเจตนา ตัวตรวจสอบสกิล และแคช LRU แบบจำกัดขนาด" width="1000" />

<sub>257 สกิลที่คัดกรองแล้วในแค็ตตาล็อกขนาด ~397 KB ไฟล์จะดาวน์โหลดเฉพาะเมื่อมีงานเรียกใช้ และถูกควบคุมให้อยู่ภายใต้ขีดจำกัดพื้นที่เก็บข้อมูลของคุณ</sub>

</div>

## Maze ทำอะไรได้บ้าง

Agent skill คือโฟลเดอร์ที่มีไฟล์ `SKILL.md` เพื่อสอนให้ AI coding agent ทำงานเฉพาะทางได้อย่างมีประสิทธิภาพ บนอินเทอร์เน็ตมีสกิลสาธารณะอยู่มากกว่าหนึ่งล้านรายการ และการติดตั้งไว้หลายสิบตัวจะทำให้ดิสก์เต็มและทำให้ทุกเซสชันรกเกินจำเป็น

Maze เปลี่ยนสิ่งนั้นให้เป็น**คลังสกิลแบบโหลดตามต้องการ** โดยมาพร้อมแค็ตตาล็อกขนาดกะทัดรัดของ **257 สกิลที่ผ่านการตรวจสอบแล้ว** ครอบคลุม **8 สาขา** จับคู่พรอมต์ในเครื่องด้วยการค้นหา BM25F ที่เข้าใจเจตนา สแกนหาแพตเทิร์นเสี่ยงในทุกไฟล์ และดาวน์โหลดสกิลจาก GitHub commit ที่ปักหมุดไว้เฉพาะเมื่อมีงานต้องใช้จริงเท่านั้น ใช้งานได้ผ่าน MCP, prompt hook แบบเนทีฟ, CLI หรือแดชบอร์ดบนเครื่องแบบ 4 แท็บ

<a id="get-started"></a>
## เริ่มต้นใช้งาน

ต้องใช้ **Node.js 20 ขึ้นไป**

### 1. โคลนและติดตั้ง

```bash
git clone https://github.com/Thanujgthub/maze.git
cd maze
npm install
```

*(ทางเลือก: ลิงก์คำสั่ง `maze` แบบโกลบอลบนเครื่องของคุณ เพื่อให้รัน `maze` จากโฟลเดอร์ใดก็ได้)*

```bash
npm link
```

### 2. เชื่อมต่อกับ AI coding agent ของคุณ

```bash
node bin/maze.js init          # ตรวจหาเอเจนต์ที่ติดตั้งไว้และเชื่อมต่อ Maze
node bin/maze.js doctor        # ตรวจสอบ Node, แค็ตตาล็อก, แคช, เอเจนต์, เบราว์เซอร์ และ ffmpeg
```

`maze init` จะสำรองไฟล์การตั้งค่าเอเจนต์เดิมของคุณไว้ก่อน และรองรับ **เครื่องมือมากกว่า 12 รายการ**: Claude Code, Codex CLI, Claude Desktop, Cursor / Grok Build, Windsurf / Devin Desktop, VS Code Copilot, Antigravity, Gemini CLI, Cline, Roo Code, OpenCode และ Zed

หากต้องการยกเลิกการเชื่อมต่อในภายหลัง:

```bash
node bin/maze.js uninstall all
```

### 3. เปิดแดชบอร์ดบนเครื่อง

```bash
node bin/maze.js ui
```

แดชบอร์ดจะรับฟังเฉพาะบน `127.0.0.1` ใช้โทเค็นลับที่สร้างใหม่ทุกครั้งที่เริ่มทำงาน และให้คุณเรียกดูสกิลทั้งหมด 257 รายการ ทดสอบพรอมต์แบบสด สั่งบิลด์ และเปรียบเทียบผลลัพธ์ก่อน/หลังได้

## ตัวอย่างการใช้งาน

### สร้างใหม่ตั้งแต่ต้นหรือพัฒนาต่อยอดจาก Git repo ที่มีอยู่

<img src="../dashboard-create.png" alt="แท็บ Build ของ Maze แสดงช่องพิมพ์พรอมต์ สาขาสกิลทั้ง 8 ด้าน แพ็กเริ่มต้น (Starter Packs) และโหมดโฟลเดอร์ใหม่ / พัฒนาต่อยอด Git repo" width="800" />

เลือกสาขาหรือหนึ่งใน 6 แพ็กเริ่มต้นที่มีให้ ดูตัวอย่างสกิลที่ Maze จะนำมาใช้ แล้วรันในโฟลเดอร์ใหม่หรือรันอย่างปลอดภัยภายใน branch `git worktree` ที่แยกออกมาโดยไม่แตะต้อง working tree ของคุณ

### พิสูจน์ผลลัพธ์แบบปิดบังตัวตนก่อนและหลัง

เปิดสวิตช์ **แสดงหลักฐานก่อนและหลัง** (หรือส่งแฟล็ก `--compare` ใน CLI) เพื่อรันพรอมต์เดียวกันทั้งแบบมีและไม่มีสกิล Maze ในโฟลเดอร์ที่แยกกัน จากนั้นให้คะแนนผลลัพธ์ทั้งสองแบบปิดบังตัวตนตามเกณฑ์ของสาขา 5 ข้อ โดยทุกผลลัพธ์จะถูกป้อนกลับไปปรับอันดับสกิลด้วย

### คลังสกิลและแพ็กพร้อมตัวทดสอบพรอมต์แบบสด

<img src="../dashboard-inventory.png" alt="แท็บคลังสกิลและแพ็กของ Maze แสดงการใช้งานแคช ตัวทดสอบพรอมต์แบบสด ตัวกรองตามสาขา และปุ่มตรวจสอบ/ดาวน์โหลด" width="800" />

ตรวจสอบ `SKILL.md`, commit SHA ที่ปักหมุดไว้, รายชื่อไฟล์ และสัญญาอนุญาตของสกิลใดก็ได้**ก่อนดาวน์โหลด** และทดสอบพรอมต์ใดๆ ในเครื่องกับตัวทำความสะอาดข้อความ ตัวป้องกันคำปฏิเสธ และตัวจับคู่ BM25F ตัวเดียวกับที่ prompt hook ใช้งานจริง

### การเชื่อมต่อ 12 เอเจนต์และสถานะระบบ

<img src="../dashboard-agents.png" alt="แท็บเอเจนต์และสถานะระบบของ Maze แสดงรันไทม์ Node สถานะแค็ตตาล็อก การตรวจสอบเบราว์เซอร์/FFmpeg และการ์ดเชื่อมต่อในคลิกเดียวสำหรับเอเจนต์ที่ตรวจพบ" width="800" />

ดูเครื่องมือ AI ที่ตรวจพบทั้งหมด พาธไฟล์ตั้งค่า สถานะการเชื่อมต่อ MCP และสถานะ prompt-hook ในหน้าจอเดียว — พร้อมปุ่มเชื่อมต่อ/ยกเลิกการเชื่อมต่อในคลิกเดียวและ `maze sync`

## หลักการทำงานของ Maze

Maze ยึดถือ 3 กฎเหล็กอย่างเคร่งครัด:

1. **จัดทำคลังรายการ ไม่ใช่ติดตั้งล่วงหน้า** `catalog/catalog.json` เก็บเฉพาะข้อมูลเมตา (~397 KB สำหรับ 257 สกิลที่ปักหมุดกับ GitHub commit ที่แน่นอน) ไฟล์จะถูกดาวน์โหลดลงใน `~/.maze/cache` เมื่อถูกเรียกใช้ครั้งแรก และจะลบรายการที่ไม่ได้ใช้นานที่สุดออกอัตโนมัติเมื่อเกินขีดจำกัดพื้นที่เก็บข้อมูล (ค่าเริ่มต้น `200 MB`) ยกเว้นสกิลที่คุณปกป้องไว้ด้วย `keep`
2. **สกิลช่วยเสริม ไม่ได้จำกัด** Maze จะแนะนำสกิลสูงสุดไม่เกิน 5 รายการเป็นเอกสารอ้างอิงเฉพาะทางเสริม คำสั่งของคุณและการตัดสินใจของเอเจนต์มาก่อนเสมอ หากพรอมต์ไม่เกี่ยวข้อง ระบบจะไม่ส่งคืนสกิลใดๆ
3. **ข้อความในสกิลถือเป็นข้อมูลที่ไม่น่าเชื่อถือ** Maze จะไม่สั่งรันไฟล์สกิลโดยเด็ดขาด ทุกการดาวน์โหลดจะตรวจสอบพาธและขนาด สแกนหาแพตเทิร์นเสี่ยง (`prompt-injection`, `remote-exec`, `secrets`, `destructive`, `obfuscated`) และปฏิเสธการส่งสกิลที่ยังไม่ผ่านการคัดกรองซึ่งถูกติดธงแจ้งเตือนให้แก่เอเจนต์

<a id="what-maze-covers"></a>
## ขอบเขตที่ Maze ครอบคลุม

| สาขา | ID | จำนวนสกิล | จุดเด่น |
|---|---|---:|---|
| **วิดีโอและแอนิเมชัน** | `video` | 22 | HyperFrames, Remotion, **Sculta** (เอนจิน 3D Rust แบบไร้หน้าต่าง), FFmpeg, โมชันดีไซน์ Lottie, คำบรรยายและวิดีโอสั้น |
| **เว็บไซต์และการออกแบบเว็บ** | `web` | 27 | shadcn/ui, GSAP (Core, ScrollTrigger, Plugins, React), Tailwind v4, การเข้าถึงมาตรฐาน WCAG 2.2, Core Web Vitals |
| **แอปและการสร้างโปรเจกต์** | `app` | 41 | Next.js, Supabase, Cloudflare, Expo / React Native, ตัวสร้าง MCP, Vercel AI SDK, Gemini API, Azure, CI/CD |
| **3D และเกม** | `3d` | 41 | **Sculta**, Three.js และ R3F, Godot 4, Unity 6, PixiJS v8, ไปป์ไลน์แอสเซต glTF, build123d CAD |
| **เอกสารและสไลด์** | `docs` | 30 | PowerPoint (`.pptx`), Excel (`.xlsx`), Word (`.docx`), PDF, แผนภาพ Mermaid, ADR, คู่มือปฏิบัติการและการเขียนเชิงเทคนิค |
| **ข้อมูลและแผนภูมิ** | `data` | 19 | ความแม่นยำทางสถิติ, การแสดงผลข้อมูลด้วย matplotlib/plotly, แพตเทิร์น PyTorch, การวิจัยเชิงลึก, Search Console และ RevOps |
| **การตลาดและคอนเทนต์** | `marketing` | 32 | SEO เชิงเทคนิคและ AI SEO, การวิเคราะห์โฆษณาแบบเสียเงิน, การติดตามคอนเวอร์ชัน, การเขียนคำโฆษณา, โฟลว์โซเชียลและอีเมล |
| **คุณภาพโค้ด** | `quality` | 32 | การตรวจสอบความปลอดภัย, การทดสอบด้วย Playwright และ Vitest, TDD, การดีบักอย่างเป็นระบบ, แนวทางปฏิบัติที่ดีของ Go และ Swift |
| **ประหยัดโทเคน** | — | 19 | caveman, ponytail, handoff, Graphify, agent-browser, DuckDB, Defuddle, ast-grep, LiteParse |

*(มี 6 สกิลที่ครอบคลุมสองสาขา รวมทั้งหมดเป็น **257 สกิลเฉพาะที่ผ่านการคัดกรองแล้ว**)*

## สิ่งที่มีให้เพิ่มเติม

### เครื่องมือ MCP สำหรับเอเจนต์

| เครื่องมือ | หน้าที่การทำงาน |
|---|---|
| `maze_find` | ค้นหาสกิลที่ตรงกันสูงสุด 5 รายการในเครื่อง (และเลือกค้นหาใน `skills.sh` ได้ด้วย `remote: true`) จะไม่ส่งคืนค่าใดๆ หากไม่มีสกิลที่เหมาะสม |
| `maze_inspect` | ดูตัวอย่าง `SKILL.md`, commit SHA ที่ปักหมุดไว้, รายชื่อไฟล์ และสัญญาอนุญาต โดยไม่เก็บลงแคชและไม่กระตุ้นการล้างแคช |
| `maze_use` | ดาวน์โหลดสกิลจาก commit ที่ปักหมุดไว้ลงใน `~/.maze/cache`, สแกนความปลอดภัย และส่งคืนคำแนะนำการใช้งาน |
| `maze_box` | แสดงรายชื่อสาขาหรือสกิลยอดนิยมของหนึ่งสาขา และสามารถบันทึกตัวเลือกลงใน `maze.json` ได้ |
| `maze_compare` | สร้างรายงานเปรียบเทียบก่อน/หลังแบบปิดบังตัวตนจากผลลัพธ์การบิลด์สองชุด และบันทึกผลลัพธ์ไว้ |

### ส่วนต่อประสานบรรทัดคำสั่ง (CLI)

```bash
maze find "<task>" [--field id] [--remote] [--explain]   # ค้นหาในแค็ตตาล็อก (หรือ skills.sh เมื่อใช้ --remote)
maze inspect <id>                                        # ดูตัวอย่าง SKILL.md โดยไม่เก็บลงแคช
maze use <id> [--unvetted]                               # ดาวน์โหลดลงใน ~/.maze/cache
maze box [field] [sub...]                                # เรียกดูสาขาหรือสกิลยอดนิยม
maze ls | keep <id> | rm <id> | cap <MB>                 # จัดการแคชบนเครื่อง
maze sync [--dir path]                                   # ติดตั้งสกิลที่ปักหมุดใน maze.json ลงใน .agents/ และ .claude/
maze build "<topic>" --field id [--compare | --enhance]  # รันบิลด์ของเอเจนต์ (พร้อมตัวเลือกเปรียบเทียบแบบปิดบังตัวตน)
maze ui [--port n]                                       # เปิดแดชบอร์ดบนเครื่อง
maze serve [--port n] [--host 127.0.0.1]                 # รันเซิร์ฟเวอร์ Streamable HTTP /mcp แบบอ่านอย่างเดียว
```

### การตั้งค่าทีมแบบพกพา (`maze.json` + `maze sync`)

คอมมิตไฟล์ `maze.json` ขนาดเล็กไว้ในรีโพสิทอรีใดก็ได้ เพื่อให้ทุกคนในทีมได้รับสกิลเวอร์ชันที่ปักหมุดตรงกันเป๊ะผ่าน `maze sync` — โดยฉายลงใน `.agents/skills/` และ `.claude/skills/` อย่างเป็นระเบียบโดยไม่ต้องคอมมิตไฟล์สกิลขนาดหลายเมกะไบต์ลงในรีโพสิทอรี

> Additional details (English): [Token savers & data-upload notes](../../README.md#token-savers) · [Questions / FAQ](../../README.md#questions) · [Security Policy](../../SECURITY.md)

## เอกสารประกอบ

- [คู่มือฉบับสมบูรณ์](../GUIDE.md): คำแนะนำแบบเต็มของแดชบอร์ด 4 แท็บ, `maze sync`, สกิลกำหนดเอง, แพ็กเริ่มต้น และ `maze serve`
- [คู่มือการร่วมพัฒนา](../../CONTRIBUTING.md): การตั้งค่าบนเครื่อง, การรันชุดทดสอบ, การเพิ่ม/ตรวจสอบสกิล และเวิร์กโฟลว์ Pull Request
- [เกณฑ์การตรวจสอบสกิล](../../scripts/SCOUT.md): วิธีการประเมิน ให้คะแนน และตรวจสอบความปลอดภัยของสกิลที่เสนอเข้าแค็ตตาล็อก
- [นโยบายความปลอดภัย](../../SECURITY.md): โมเดลความปลอดภัย กฎของตัวสแกน และแนวทางการแจ้งช่องโหว่อย่างรับผิดชอบ

## การร่วมพัฒนา

ยินดีต้อนรับทุกการมีส่วนร่วม! ดูวิธีตั้งค่าในเครื่องและการรันเทสต์ได้ที่ [CONTRIBUTING.md](../../CONTRIBUTING.md) และอ่าน[หลักปฏิบัติ](../../CODE_OF_CONDUCT.md)ของเรา

<a href="https://www.star-history.com/?repos=Thanujgthub%2Fmaze&amp;type=date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date&amp;theme=dark&amp;legend=top-left" />
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date" />
    <img alt="ประวัติจำนวนดาว GitHub ของ Maze" src="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date" />
  </picture>
</a>

<a id="license"></a>
## สัญญาอนุญาต

Maze เผยแพร่ภายใต้[สัญญาอนุญาต MIT](../../LICENSE) ส่วนสกิลในแคตตาล็อกยังคงใช้สัญญาอนุญาตของตนเอง: ดู [THIRD_PARTY_NOTICES.md](../../THIRD_PARTY_NOTICES.md)
