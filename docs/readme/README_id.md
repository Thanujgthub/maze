<div align="center">

<img src="../../assets/icon.svg" alt="Logo Maze" width="140" />

# Maze: Inventaris Skill Sesuai Permintaan untuk Agen AI

**Satu katalog mungil. Dimuat saat dibutuhkan.**

Berikan 238 skill ahli terverifikasi di 8 bidang kepada agen coding MCP mana pun — tanpa memenuhi disk atau membengkakkan konteks.<br />
Skill tetap berada di remote hingga suatu tugas benar-benar membutuhkannya, lalu diunduh dari commit GitHub yang dipin ke dalam cache lokal dengan batas kapasitas.

[![GitHub stars](https://img.shields.io/github/stars/Thanujgthub/maze?style=flat-square&logo=github)](https://github.com/Thanujgthub/maze/stargazers)
[![Skill terverifikasi](https://img.shields.io/badge/vetted%20skills-238%20across%208%20fields-1d4ed8?style=flat-square)](#what-maze-covers)
[![Node.js](https://img.shields.io/badge/node-%3E%3D20-339933?style=flat-square&logo=node.js&logoColor=white)](#get-started)
[![Pratinjau privat](https://img.shields.io/badge/status-private%20preview-6e7681?style=flat-square)](#license)

<sub>[English](../../README.md) · [简体中文](README_zh.md) · [繁體中文](README_zh-TW.md) · [日本語](README_ja.md) · [한국어](README_ko.md) · [Türkçe](README_tr.md) · [Русский](README_ru.md) · [Tiếng Việt](README_vi.md) · [ไทย](README_th.md) · [Deutsch](README_de.md) · [Español](README_es.md) · [Français](README_fr.md) · [Українська](README_uk.md) · [Polski](README_pl.md) · [Português (Brasil)](README_pt-BR.md) · [العربية](README_ar.md) · [فارسی](README_fa.md) · **Bahasa Indonesia** · [Italiano](README_it.md) · [Ελληνικά](README_el.md) · [മലയാളം](README_ml.md) · [Roman Urdu](README_ur-Latn.md) · [Română](README_ro.md) · [Български](README_bg.md) · [हिन्दी](README_hi.md) · [Nederlands](README_nl.md) · [বাংলা](README_bn.md)</sub>

<a href="#get-started"><img alt="Mulai" src="https://img.shields.io/badge/Get%20started-1d4ed8?style=for-the-badge" height="40" /></a> <a href="../GUIDE.md"><img alt="Panduan lengkap" src="https://img.shields.io/badge/Complete%20guide-0f172a?style=for-the-badge" height="40" /></a> <a href="../../CONTRIBUTING.md"><img alt="Berkontribusi" src="https://img.shields.io/badge/Contributing-2563eb?style=for-the-badge" height="40" /></a>

<br />

<img src="../maze-promo-poster.png" alt="Maze: Satu katalog mungil berisi 238 skill terverifikasi yang dimuat sesuai permintaan, dengan pencarian BM25F yang sadar maksud, Pemeriksa Skill, dan cache LRU terbatas." width="1000" />

<sub>238 skill terverifikasi dalam katalog ~371 KB. File hanya diunduh saat tugas memanggilnya, lalu tetap berada di bawah batas penyimpanan Anda.</sub>

</div>

## Apa yang dilakukan Maze

Skill agen adalah folder berisi `SKILL.md` yang mengajarkan agen coding AI cara mengerjakan satu jenis tugas dengan baik. Ada lebih dari satu juta skill publik di internet, dan memasang puluhan di antaranya memenuhi disk Anda serta mengacaukan setiap sesi.

Maze mengubahnya menjadi **inventaris sesuai permintaan**. Alat ini menyertakan katalog ringkas berisi **238 skill yang telah ditinjau** di **8 bidang**, mencocokkan prompt secara lokal dengan pencarian BM25F yang sadar maksud, memindai setiap file untuk pola berisiko, dan mengunduh skill dari commit GitHub yang dipin hanya ketika tugas benar-benar membutuhkannya. Gunakan melalui MCP, prompt hook bawaan, CLI, atau dasbor lokal 4 tab.

<a id="get-started"></a>
## Mulai

Membutuhkan **Node.js 20 atau lebih baru**.

### 1. Klon dan pasang

```bash
git clone https://github.com/Thanujgthub/maze.git
cd maze
npm install
```

*(Opsional: tautkan perintah `maze` secara global di mesin Anda agar dapat menjalankan `maze` dari folder mana pun)*

```bash
npm link
```

### 2. Hubungkan agen coding AI Anda

```bash
node bin/maze.js init          # mendeteksi agen terpasang dan menghubungkan Maze
node bin/maze.js doctor        # memverifikasi Node, katalog, cache, agen, browser & ffmpeg
```

`maze init` mencadangkan konfigurasi agen Anda yang ada terlebih dahulu dan mendukung **12+ alat**: Claude Code, Codex CLI, Claude Desktop, Cursor / Grok Build, Windsurf / Devin Desktop, VS Code Copilot, Antigravity, Gemini CLI, Cline, Roo Code, OpenCode, dan Zed.

Untuk memutuskan sambungan nanti:

```bash
node bin/maze.js uninstall all
```

### 3. Buka dasbor lokal

```bash
node bin/maze.js ui
```

Dasbor hanya mendengarkan di `127.0.0.1`, menggunakan token rahasia per-sesi mulai, dan memungkinkan Anda menelusuri semua 238 skill, menguji prompt secara langsung, meluncurkan build, serta membandingkan hasil sebelum dan sesudah.

## Tampilan Fitur

### Bangun dari awal atau tingkatkan repo git yang ada

<img src="../dashboard-create.png" alt="Tab Build Maze yang menampilkan kotak prompt, 8 bidang skill, Paket Pemula (Starter Packs), serta mode Folder baru / Tingkatkan repo git." width="800" />

Pilih sebuah bidang atau salah satu dari 6 Paket Pemula bawaan, pratinjau skill persis yang akan dibawa Maze, lalu jalankan di folder baru atau dengan aman di dalam cabang `git worktree` terisolasi tanpa menyentuh working tree Anda.

### Bukti perbandingan buta sebelum dan sesudah

<img src="../proof-report.png" alt="Laporan bukti buta sebelum-dan-sesudah Maze yang membandingkan halaman arahan kedai kopi yang dibangun tanpa skill versus dengan skill Maze di lima kriteria rubrik." width="800" />

Aktifkan **Tampilkan bukti sebelum dan sesudah** (atau teruskan `--compare` di CLI) untuk menjalankan prompt yang sama dengan dan tanpa skill Maze di folder terisolasi, lalu nilai kedua hasilnya secara buta di lima kriteria bidang. Setiap hasil menjadi umpan balik bagi pemeringkatan skill.

### Inventaris skill & paket dengan penguji prompt langsung

<img src="../dashboard-inventory.png" alt="Tab Inventaris skill dan paket Maze yang menampilkan penggunaan cache, penguji prompt langsung, filter bidang, serta tindakan Periksa/Unduh." width="800" />

Periksa `SKILL.md`, SHA commit yang dipin, daftar file, dan lisensi skill mana pun **sebelum mengunduh**. Uji prompt apa pun secara lokal terhadap pembersih input, penjaga negasi, dan pencocok BM25F persis yang digunakan oleh prompt hook.

### Koneksi 12 agen & kesehatan sistem

<img src="../dashboard-agents.png" alt="Tab Agen dan kesehatan sistem Maze yang menampilkan runtime Node, status katalog, pemeriksaan browser/FFmpeg, serta kartu Hubungkan sekali klik untuk agen yang terdeteksi." width="800" />

Lihat setiap alat AI yang terdeteksi, jalur konfigurasinya, status koneksi MCP, dan status prompt-hook dalam satu layar — ditambah sambung/putus sekali klik dan `maze sync`.

## Cara kerja Maze

Maze menjaga tiga aturan ketat:

1. **Inventaris, bukan instalasi.** `catalog/catalog.json` hanya menyimpan metadata (~371 KB untuk 238 skill yang dipin ke commit GitHub persis). File diunduh ke `~/.maze/cache` saat pertama kali digunakan dan otomatis mengeluarkan entri yang paling jarang digunakan jika melewati batas penyimpanan Anda (bawaan `200 MB`), kecuali skill yang Anda lindungi dengan `keep`.
2. **Skill menambah kemampuan, tidak pernah membatasi.** Maze menyajikan paling banyak 5 skill sebagai referensi spesialis opsional. Permintaan Anda dan pertimbangan agen selalu diutamakan; prompt yang tidak relevan tidak mengembalikan apa pun.
3. **Teks skill dianggap tidak tepercaya.** Maze tidak pernah mengeksekusi file skill. Setiap unduhan memvalidasi jalur dan ukuran, memindai pola berisiko (`prompt-injection`, `remote-exec`, `secrets`, `destructive`, `obfuscated`), dan menolak memberikan skill belum terverifikasi yang ditandai kepada agen.

<a id="what-maze-covers"></a>
## Apa yang dicakup Maze

| Bidang | ID | Skill | Sorotan |
|---|---|---:|---|
| **Video & Animasi** | `video` | 22 | HyperFrames, Remotion, **Sculta** (mesin 3D Rust headless), FFmpeg, desain gerak Lottie, takarir & video pendek |
| **Situs Web & Desain Web** | `web` | 27 | shadcn/ui, GSAP (Core, ScrollTrigger, Plugins, React), Tailwind v4, aksesibilitas WCAG 2.2, Core Web Vitals |
| **Aplikasi & Pembuatan Proyek** | `app` | 41 | Next.js, Supabase, Cloudflare, Expo / React Native, pembuat MCP, Vercel AI SDK, Gemini API, Azure, CI/CD |
| **3D & Game** | `3d` | 41 | **Sculta**, Three.js & R3F, Godot 4, Unity 6, PixiJS v8, alur aset glTF, build123d CAD |
| **Dokumen & Slide** | `docs` | 30 | PowerPoint (`.pptx`), Excel (`.xlsx`), Word (`.docx`), PDF, diagram Mermaid, ADR, runbook & penulisan teknis |
| **Data & Grafik** | `data` | 19 | Ketelitian statistik, visualisasi data matplotlib/plotly, pola PyTorch, riset mendalam, Search Console & RevOps |
| **Pemasaran & Konten** | `marketing` | 32 | SEO teknis & AI, diagnostik iklan berbayar, pelacakan konversi, copywriting, alur media sosial & email |
| **Kualitas kode** | `quality` | 32 | Audit keamanan, pengujian Playwright & Vitest, TDD, debugging sistematis, praktik terbaik Go & Swift |

*(5 skill mencakup dua bidang, sehingga total terdapat **238 skill unik yang telah diverifikasi**.)*

## Fitur lain di dalamnya

### Alat MCP untuk agen

| Alat | Fungsinya |
|---|---|
| `maze_find` | Menemukan hingga 5 skill yang cocok secara lokal (dan opsional mencari di `skills.sh` dengan `remote: true`). Tidak mengembalikan apa pun jika tidak ada yang cocok. |
| `maze_inspect` | Mempratinjau `SKILL.md`, SHA commit yang dipin, daftar file, dan lisensi tanpa menyimpan ke cache atau memicu penghapusan cache. |
| `maze_use` | Mengunduh skill dari commit yang dipin ke `~/.maze/cache`, memindainya, dan mengembalikan instruksinya. |
| `maze_box` | Mencantumkan daftar bidang atau skill teratas dari satu bidang, serta opsional menyimpan pilihan ke `maze.json`. |
| `maze_compare` | Membuat laporan buta sebelum/sesudah dari dua keluaran build dan mencatat hasilnya. |

### Antarmuka baris perintah (CLI)

```bash
maze find "<task>" [--field id] [--remote] [--explain]   # cari katalog (atau skills.sh dengan --remote)
maze inspect <id>                                        # pratinjau SKILL.md tanpa masuk ke cache
maze use <id> [--unvetted]                               # unduh ke ~/.maze/cache
maze box [field] [sub...]                                # jelajahi bidang atau skill teratas
maze ls | keep <id> | rm <id> | cap <MB>                 # kelola cache lokal
maze sync [--dir path]                                   # pasang skill maze.json yang dipin ke .agents/ & .claude/
maze build "<topic>" --field id [--compare | --enhance]  # jalankan build agen (dengan perbandingan buta opsional)
maze ui [--port n]                                       # buka dasbor lokal
maze serve [--port n] [--host 127.0.0.1]                 # jalankan server Streamable HTTP /mcp baca-saja
```

### Konfigurasi tim portabel (`maze.json` + `maze sync`)

Commit file `maze.json` berukuran kecil di repositori mana pun agar semua anggota tim mendapatkan skill versi terpin yang persis sama melalui `maze sync` — diproyeksikan dengan rapi ke `.agents/skills/` dan `.claude/skills/` tanpa perlu meng-commit file skill berukuran megabita.

## Dokumentasi

- [Panduan Lengkap](../GUIDE.md): panduan menyeluruh dasbor 4 tab, `maze sync`, skill kustom, Paket Pemula, dan `maze serve`.
- [Panduan Kontribusi](../../CONTRIBUTING.md): penyiapan lokal, menjalankan pengujian, menambah/meninjau skill, dan alur kerja pull request.
- [Rubrik Tinjauan Skill](../../scripts/SCOUT.md): cara kandidat katalog dinilai, diberi skor, dan diperiksa keamanannya.
- [Kebijakan Keamanan](../../SECURITY.md): model keamanan, aturan pemindai, dan pelaporan kerentanan yang bertanggung jawab.

## Berkontribusi

Repositori ini saat ini bersifat **privat** sementara kami beriterasi bersama para kolaborator sebelum peluncuran publik. Setelah Anda memiliki akses, lihat [CONTRIBUTING.md](../../CONTRIBUTING.md) untuk penyiapan lokal, pemeliharaan katalog (`node scripts/catalog.js build` / `verify`), serta menjalankan rangkaian pengujian (`npm test`).

<a href="https://www.star-history.com/?repos=Thanujgthub%2Fmaze&amp;type=date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date&amp;theme=dark&amp;legend=top-left" />
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date" />
    <img alt="Riwayat bintang GitHub Maze" src="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date" />
  </picture>
</a>

<a id="license"></a>
## Lisensi

**Pratinjau Privat — Lisensi Menyusul.**

Repositori ini saat ini bersifat privat untuk pengembangan internal dan kolaborator yang diundang. Belum ada lisensi sumber terbuka yang diberikan; sebuah lisensi akan dipilih dan ditambahkan saat Maze siap untuk rilis publik.
