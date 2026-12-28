<div align="center">

<img src="../../assets/icon.svg" alt="Maze logosu" width="140" />

# Maze: Yapay Zeka Ajanları için İsteğe Bağlı Beceri Envanteri

**Tek bir küçük katalog. İhtiyaç anında yüklenir.**

Herhangi bir MCP kodlama ajanına diskinizi doldurmadan veya bağlamı şişirmeden 8 alanda doğrulanmış 238 uzman beceri kazandırın.<br />
Beceriler, bir görev gerçekten ihtiyaç duyana kadar uzakta kalır; ardından sabitlenmiş bir GitHub commit'inden sınırlı yerel önbelleğe indirilir.

[![GitHub yıldızları](https://img.shields.io/github/stars/Thanujgthub/maze?style=flat-square&logo=github)](https://github.com/Thanujgthub/maze/stargazers)
[![Doğrulanmış beceriler](https://img.shields.io/badge/vetted%20skills-238%20across%208%20fields-1d4ed8?style=flat-square)](#what-maze-covers)
[![Node.js](https://img.shields.io/badge/node-%3E%3D20-339933?style=flat-square&logo=node.js&logoColor=white)](#get-started)
[![Özel önizleme](https://img.shields.io/badge/status-private%20preview-6e7681?style=flat-square)](#license)

<sub>[English](../../README.md) · [简体中文](README_zh.md) · [繁體中文](README_zh-TW.md) · [日本語](README_ja.md) · [한국어](README_ko.md) · **Türkçe** · [Русский](README_ru.md) · [Tiếng Việt](README_vi.md) · [ไทย](README_th.md) · [Deutsch](README_de.md) · [Español](README_es.md) · [Français](README_fr.md) · [Українська](README_uk.md) · [Polski](README_pl.md) · [Português (Brasil)](README_pt-BR.md) · [العربية](README_ar.md) · [فارسی](README_fa.md) · [Bahasa Indonesia](README_id.md) · [Italiano](README_it.md) · [Ελληνικά](README_el.md) · [മലയാളം](README_ml.md) · [Roman Urdu](README_ur-Latn.md) · [Română](README_ro.md) · [Български](README_bg.md) · [हिन्दी](README_hi.md) · [Nederlands](README_nl.md) · [বাংলা](README_bn.md)</sub>

<a href="#get-started"><img alt="Başlangıç" src="https://img.shields.io/badge/Get%20started-1d4ed8?style=for-the-badge" height="40" /></a> <a href="../GUIDE.md"><img alt="Kapsamlı rehber" src="https://img.shields.io/badge/Complete%20guide-0f172a?style=for-the-badge" height="40" /></a> <a href="../../CONTRIBUTING.md"><img alt="Katkıda bulunma" src="https://img.shields.io/badge/Contributing-2563eb?style=for-the-badge" height="40" /></a>

<br />

<img src="../maze-promo-poster.png" alt="Maze: Niyet duyarlı BM25F arama, Beceri Denetçisi ve sınırlı LRU önbellek ile isteğe bağlı yüklenen 238 doğrulanmış beceriden oluşan tek küçük katalog." width="1000" />

<sub>~371 KB'lık bir katalogda 238 doğrulanmış beceri. Dosyalar yalnızca bir görev gerektirdiğinde indirilir ve depolama sınırınızın altında kalır.</sub>

</div>

## Maze ne yapar?

Bir ajan becerisi (skill), yapay zeka kodlama ajanına belirli bir işi iyi yapmayı öğreten bir `SKILL.md` dosyası içeren klasördür. İnternette bir milyondan fazla herkese açık beceri vardır ve bunlardan onlarcasını kurmak diskinizi doldurur ve her oturumu kalabalıklaştırır.

Maze bunu **isteğe bağlı bir envantere** dönüştürür. **8 alanda incelenmiş 238 becerilik** kompakt bir katalog sunar, istemleri niyet duyarlı BM25F aramasıyla yerel olarak eşleştirir, her dosyayı riskli kalıplara karşı tarar ve yalnızca bir görev gerçekten ihtiyaç duyduğunda beceriyi sabitlenmiş GitHub commit'inden indirir. MCP, yerel istem kancaları (hooks), CLI veya 4 sekmeli yerel kontrol paneli üzerinden kullanın.

<a id="get-started"></a>
## Başlangıç

**Node.js 20 veya üzeri** gerektirir.

### 1. Klonlama ve kurulum

```bash
git clone https://github.com/Thanujgthub/maze.git
cd maze
npm install
```

*(İsteğe bağlı: `maze` komutunu herhangi bir klasörden çalıştırabilmek için makinenizde global olarak bağlayın)*

```bash
npm link
```

### 2. Yapay zeka kodlama ajanlarınızı bağlayın

```bash
node bin/maze.js init          # kurulu ajanları algılar ve Maze'i bağlar
node bin/maze.js doctor        # Node, katalog, önbellek, ajanlar, tarayıcı ve ffmpeg'i doğrular
```

`maze init` önce mevcut ajan yapılandırmanızı yedekler ve **12+ aracı** destekler: Claude Code, Codex CLI, Claude Desktop, Cursor / Grok Build, Windsurf / Devin Desktop, VS Code Copilot, Antigravity, Gemini CLI, Cline, Roo Code, OpenCode ve Zed.

Daha sonra bağlantıyı kesmek için:

```bash
node bin/maze.js uninstall all
```

### 3. Yerel kontrol panelini açın

```bash
node bin/maze.js ui
```

Kontrol paneli yalnızca `127.0.0.1` üzerinde dinler, her başlatmada yenilenen gizli bir belirteç (token) kullanır ve 238 becerinin tamamına göz atmanıza, istemleri canlı test etmenize, derlemeler başlatmanıza ve öncesi/sonrası sonuçlarını karşılaştırmanıza olanak tanır.

## Öne çıkan özellikler

### Sıfırdan oluşturun veya mevcut bir git deposunu geliştirin

<img src="../dashboard-create.png" alt="İstem kutusu, 8 beceri alanı, Başlangıç Paketleri ve Yeni klasör / Git deposunu geliştir modlarını gösteren Maze Build sekmesi." width="800" />

Bir alan veya yerleşik 6 Başlangıç Paketinden (Starter Packs) birini seçin, Maze'in getireceği kesin becerileri önizleyin ve çalışma ağacınıza dokunmadan yeni bir klasörde ya da yalıtılmış bir `git worktree` dalında güvenle çalıştırın.

### Kör öncesi ve sonrası kanıtı

<img src="../proof-report.png" alt="Beceri olmadan ve Maze becerileriyle oluşturulan bir kafe açılış sayfasını beş değerlendirme ölçütüne göre karşılaştıran Maze kör öncesi-sonrası kanıt raporu." width="800" />

Aynı istemi yalıtılmış klasörlerde Maze becerileriyle ve beceriler olmadan çalıştırmak, ardından her iki sonucu beş alan ölçütüne göre kör olarak puanlamak için **Show before and after proof** seçeneğini açın (veya CLI'da `--compare` parametresini kullanın). Her sonuç beceri sıralamasına geri beslenir.

### Canlı istem test aracına sahip beceri ve paket envanteri

<img src="../dashboard-inventory.png" alt="Önbellek kullanımını, canlı istem test aracını, alan filtrelerini ve Inspect/Download eylemlerini gösteren Maze Beceriler ve paketler envanter sekmesi." width="800" />

Herhangi bir becerinin `SKILL.md` dosyasını, sabitlenmiş commit SHA'sını, dosya listesini ve lisansını **indirmeden önce** inceleyin. İstemi yerel olarak, istem kancasının kullandığı birebir aynı temizleyici, olumsuzlama koruması ve BM25F eşleştiricisiyle test edin.

### 12 ajan bağlantısı ve sistem sağlığı

<img src="../dashboard-agents.png" alt="Node çalışma zamanını, katalog durumunu, tarayıcı/FFmpeg kontrollerini ve algılanan ajanlar için tek tıkla Bağlan kartlarını gösteren Maze Ajanlar ve sistem sağlığı sekmesi." width="800" />

Algılanan her yapay zeka aracını, yapılandırma yolunu, MCP bağlantı durumunu ve istem kancası durumunu tek ekranda görün — ayrıca tek tıkla bağlanma/bağlantı kesme ve `maze sync` özelliklerinden yararlanın.

## Maze nasıl çalışır?

Maze üç katı kural izler:

1. **Kurulum değil, envanter.** `catalog/catalog.json` yalnızca üst verileri tutar (kesin GitHub commit'lerine sabitlenmiş 238 beceri için ~371 KB). Dosyalar ilk kullanımda `~/.maze/cache` konumuna indirilir ve `keep` ile koruduğunuz beceriler hariç, depolama sınırınızı (varsayılan `200 MB`) aştığında en az kullanılanlar otomatik olarak çıkarılır (LRU).
2. **Beceriler ekler, asla kısıtlamaz.** Maze en fazla 5 beceriyi isteğe bağlı uzman referansı olarak sunar. İsteğiniz ve ajanın muhakemesi her zaman önceliklidir; ilgisiz istemler hiçbir şey döndürmez.
3. **Beceri metnine güvenilmez.** Maze hiçbir zaman beceri dosyalarını çalıştırmaz. Her indirme yolları ve boyutları doğrular, riskli kalıpları (`prompt-injection`, `remote-exec`, `secrets`, `destructive`, `obfuscated`) tarar ve işaretlenen doğrulanmamış becerileri ajanlara vermeyi reddeder.

<a id="what-maze-covers"></a>
## Maze neleri kapsar?

| Alan | ID | Beceri | Öne çıkanlar |
|---|---|---:|---|
| **Video ve Animasyon** | `video` | 22 | HyperFrames, Remotion, **Sculta** (başsız Rust 3D motoru), FFmpeg, Lottie hareket tasarımı, altyazılar ve kısa videolar |
| **Web Siteleri ve Web Tasarımı** | `web` | 27 | shadcn/ui, GSAP (Core, ScrollTrigger, Plugins, React), Tailwind v4, WCAG 2.2 erişilebilirliği, Core Web Vitals |
| **Uygulamalar ve Proje Geliştirme** | `app` | 41 | Next.js, Supabase, Cloudflare, Expo / React Native, MCP oluşturucu, Vercel AI SDK, Gemini API, Azure, CI/CD |
| **3D ve Oyunlar** | `3d` | 41 | **Sculta**, Three.js ve R3F, Godot 4, Unity 6, PixiJS v8, glTF varlık hatları, build123d CAD |
| **Belgeler ve Slaytlar** | `docs` | 30 | PowerPoint (`.pptx`), Excel (`.xlsx`), Word (`.docx`), PDF, Mermaid diyagramları, ADR'ler, runbook'lar ve teknik yazarlık |
| **Veri ve Grafikler** | `data` | 19 | İstatistiksel titizlik, matplotlib/plotly veri görselleştirme, PyTorch kalıpları, derin araştırma, Search Console ve RevOps |
| **Pazarlama ve İçerik** | `marketing` | 32 | Teknik ve yapay zeka SEO'su, ücretli reklam tanılaması, dönüşüm takibi, metin yazarlığı, sosyal medya ve e-posta akışları |
| **Kod Kalitesi** | `quality` | 32 | Güvenlik denetimleri, Playwright ve Vitest testleri, TDD, sistematik hata ayıklama, Go ve Swift en iyi uygulamaları |

*(5 beceri iki alanı birden kapsar; toplamda **238 benzersiz doğrulanmış beceri** bulunur.)*

## Pakette başka neler var?

### Ajanlar için MCP araçları

| Araç | Ne yapar |
|---|---|
| `maze_find` | Yerel olarak en fazla 5 eşleşen beceri bulur (ve `remote: true` ile isteğe bağlı olarak `skills.sh` üzerinde arar). Hiçbir şey uymadığında boş döner. |
| `maze_inspect` | Önbelleğe almadan veya önbellek temizliğini tetiklemeden `SKILL.md`, sabitlenmiş commit SHA'sı, dosya listesi ve lisansı önizler. |
| `maze_use` | Bir beceriyi sabitlenmiş commit'inden `~/.maze/cache` konumuna indirir, tarar ve talimatlarını döndürür. |
| `maze_box` | Alanları veya bir alandaki en iyi becerileri listeler ve isteğe bağlı olarak seçimi `maze.json` dosyasına kaydeder. |
| `maze_compare` | İki derleme çıktısından kör öncesi/sonrası raporu oluşturur ve sonucu kaydeder. |

### Komut satırı arayüzü (CLI)

```bash
maze find "<task>" [--field id] [--remote] [--explain]   # kataloğu (veya --remote ile skills.sh'ı) ara
maze inspect <id>                                        # önbelleğe almadan SKILL.md önizle
maze use <id> [--unvetted]                               # ~/.maze/cache içine indir
maze box [field] [sub...]                                # alanlara veya en iyi becerilere göz at
maze ls | keep <id> | rm <id> | cap <MB>                 # yerel önbelleği yönet
maze sync [--dir path]                                   # sabitlenmiş maze.json becerilerini .agents/ ve .claude/ içine kur
maze build "<topic>" --field id [--compare | --enhance]  # ajan derlemesi çalıştır (isteğe bağlı kör karşılaştırma ile)
maze ui [--port n]                                       # yerel kontrol panelini aç
maze serve [--port n] [--host 127.0.0.1]                 # salt okunur Streamable HTTP /mcp sunucusunu çalıştır
```

### Taşınabilir ekip yapılandırması (`maze.json` + `maze sync`)

Ekibinizdeki herkesin `maze sync` aracılığıyla birebir aynı sabitlenmiş becerileri alması için herhangi bir depoya küçük bir `maze.json` dosyası ekleyin — megabaytlarca beceri dosyası eklemeden `.agents/skills/` ve `.claude/skills/` dizinlerine temiz biçimde yansıtılır.

## Belgeler

- [Kapsamlı Rehber](../GUIDE.md): 4 sekmeli kontrol paneli, `maze sync`, özel beceriler, Başlangıç Paketleri ve `maze serve` hakkında eksiksiz anlatım.
- [Katkıda Bulunma Rehberi](../../CONTRIBUTING.md): yerel kurulum, testleri çalıştırma, beceri ekleme/inceleme ve pull request iş akışı.
- [Beceri İnceleme Ölçütleri](../../scripts/SCOUT.md): katalog adaylarının nasıl değerlendirildiği, puanlandığı ve güvenlik kontrolünden geçirildiği.
- [Güvenlik Politikası](../../SECURITY.md): güvenlik modeli, tarayıcı kuralları ve sorumlu güvenlik açığı bildirimi.

## Katkıda bulunma

Bu depo, herkese açık lansman öncesinde iş birliği yaptığımız kişilerle yineleme yaparken şu anda **özeldir**. Erişiminiz olduğunda yerel kurulum, katalog bakımı (`node scripts/catalog.js build` / `verify`) ve test paketini çalıştırma (`npm test`) için [CONTRIBUTING.md](../../CONTRIBUTING.md) dosyasına bakın.

<a href="https://www.star-history.com/?repos=Thanujgthub%2Fmaze&amp;type=date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date&amp;theme=dark&amp;legend=top-left" />
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date" />
    <img alt="Maze GitHub yıldız geçmişi" src="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date" />
  </picture>
</a>

<a id="license"></a>
## Lisans

**Özel Önizleme — Lisans Beklemede.**

Bu depo şu anda şirket içi geliştirme ve davetli katılımcılar için özeldir. Henüz bir açık kaynak lisansı verilmemiştir; Maze genel sürüme hazır olduğunda bir lisans seçilip eklenecektir.
