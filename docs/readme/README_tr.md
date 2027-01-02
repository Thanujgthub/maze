<div align="center">

<img src="../../assets/icon.svg" alt="Maze logosu" width="140" />

# Maze: Yapay Zeka Ajanları için İsteğe Bağlı Beceri Envanteri

**Tek bir küçük katalog. İhtiyaç anında yüklenir.**

Herhangi bir MCP kodlama ajanına diskinizi doldurmadan veya bağlamı şişirmeden çeşitli alanlarda isteğe bağlı uzman beceri kataloğu kazandırın.<br />
Beceriler, bir görev gerçekten ihtiyaç duyana kadar uzakta kalır; ardından sabitlenmiş bir GitHub commit'inden sınırlı yerel önbelleğe indirilir.

[![GitHub yıldızları](https://img.shields.io/github/stars/Thanujgthub/maze?style=flat-square&logo=github)](https://github.com/Thanujgthub/maze/stargazers)
[![İsteğe bağlı katalog](https://img.shields.io/badge/catalog-on--demand-1d4ed8?style=flat-square)](../../README.md#what-maze-covers)
[![Node.js](https://img.shields.io/badge/node-%3E%3D22.12.0-339933?style=flat-square&logo=node.js&logoColor=white)](#get-started)
[![MIT](https://img.shields.io/badge/license-MIT-f4c430?style=flat-square)](../../LICENSE)

<sub>[English](../../README.md) · [简体中文](README_zh.md) · [繁體中文](README_zh-TW.md) · [日本語](README_ja.md) · [한국어](README_ko.md) · **Türkçe** · [Русский](README_ru.md) · [Tiếng Việt](README_vi.md) · [ไทย](README_th.md) · [Deutsch](README_de.md) · [Español](README_es.md) · [Français](README_fr.md) · [Українська](README_uk.md) · [Polski](README_pl.md) · [Português (Brasil)](README_pt-BR.md) · [العربية](README_ar.md) · [فارسی](README_fa.md) · [Bahasa Indonesia](README_id.md) · [Italiano](README_it.md) · [Ελληνικά](README_el.md) · [മലയാളം](README_ml.md) · [Roman Urdu](README_ur-Latn.md) · [Română](README_ro.md) · [Български](README_bg.md) · [हिन्दी](README_hi.md) · [Nederlands](README_nl.md) · [বাংলা](README_bn.md)</sub>

<a href="#get-started"><img alt="Başlangıç" src="https://img.shields.io/badge/Get%20started-1d4ed8?style=for-the-badge" height="40" /></a> <a href="../GUIDE.md"><img alt="Kapsamlı rehber" src="https://img.shields.io/badge/Complete%20guide-0f172a?style=for-the-badge" height="40" /></a> <a href="../../CONTRIBUTING.md"><img alt="Katkıda bulunma" src="https://img.shields.io/badge/Contributing-2563eb?style=for-the-badge" height="40" /></a>

<br />

<img src="../maze-promo-poster.png" alt="Maze: Niyet duyarlı BM25F arama, Beceri Denetçisi ve sınırlı LRU önbellek ile isteğe bağlı yüklenen kompakt beceri kataloğu." width="1000" />

<sub>Kompakt bir üst veri kataloğu. Dosyalar yalnızca bir görev gerektirdiğinde indirilir ve depolama sınırınızın altında kalır.</sub>

</div>

## Maze ne yapar?

Bir ajan becerisi (skill), yapay zeka kodlama ajanına belirli bir işi iyi yapmayı öğreten bir `SKILL.md` dosyası içeren klasördür. İnternette bir milyondan fazla herkese açık beceri vardır ve bunlardan onlarcasını kurmak diskinizi doldurur ve her oturumu kalabalıklaştırır.

Maze bunu **isteğe bağlı bir envantere** dönüştürür. **Farklı alanlarda incelenmiş becerilerden** oluşan kompakt bir katalog sunar, istemleri niyet duyarlı BM25F aramasıyla yerel olarak eşleştirir, her dosyayı riskli kalıplara karşı tarar ve yalnızca bir görev gerçekten ihtiyaç duyduğunda beceriyi sabitlenmiş GitHub commit'inden indirir. MCP, yerel istem kancaları (hooks), CLI veya 4 sekmeli yerel kontrol paneli üzerinden kullanın.

<a id="get-started"></a>
## Başlangıç

**Node.js 22.12.0 veya üzeri** gerektirir.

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

Kontrol paneli yalnızca `127.0.0.1` üzerinde dinler, her başlatmada yenilenen gizli bir belirteç (token) kullanır ve tüm kataloğa göz atmanıza, istemleri canlı test etmenize, derlemeler başlatmanıza ve öncesi/sonrası sonuçlarını karşılaştırmanıza olanak tanır.

## Öne çıkan özellikler

### Sıfırdan oluşturun veya mevcut bir git deposunu geliştirin

<img src="../dashboard-create.png" alt="İstem kutusu, beceri alanları, Başlangıç Paketleri ve Yeni klasör / Git deposunu geliştir modlarını gösteren Maze Build sekmesi." width="800" />

Bir alan veya yerleşik Başlangıç Paketlerinden (Starter Packs) birini seçin, Maze'in getireceği kesin becerileri önizleyin ve çalışma ağacınıza dokunmadan yeni bir klasörde ya da yalıtılmış bir `git worktree` dalında güvenle çalıştırın.

### Kör öncesi ve sonrası kanıtı

Aynı istemi yalıtılmış klasörlerde Maze becerileriyle ve beceriler olmadan çalıştırmak, ardından her iki sonucu beş alan ölçütüne göre kör olarak puanlamak için **Show before and after proof** seçeneğini açın (veya CLI'da `--compare` parametresini kullanın). Her sonuç beceri sıralamasına geri beslenir.

### Canlı istem test aracına sahip beceri ve paket envanteri

<img src="../dashboard-inventory.png" alt="Önbellek kullanımını, canlı istem test aracını, alan filtrelerini ve Inspect/Download eylemlerini gösteren Maze Beceriler ve paketler envanter sekmesi." width="800" />

Herhangi bir becerinin `SKILL.md` dosyasını, sabitlenmiş commit SHA'sını, dosya listesini ve lisansını **indirmeden önce** inceleyin. İstemi yerel olarak, istem kancasının kullandığı birebir aynı temizleyici, olumsuzlama koruması ve BM25F eşleştiricisiyle test edin.

### 12 ajan bağlantısı ve sistem sağlığı

<img src="../dashboard-agents.png" alt="Node çalışma zamanını, katalog durumunu, tarayıcı/FFmpeg kontrollerini ve algılanan ajanlar için tek tıkla Bağlan kartlarını gösteren Maze Ajanlar ve sistem sağlığı sekmesi." width="800" />

Algılanan her yapay zeka aracını, yapılandırma yolunu, MCP bağlantı durumunu ve istem kancası durumunu tek ekranda görün — ayrıca tek tıkla bağlanma/bağlantı kesme ve `maze sync` özelliklerinden yararlanın.

## Maze nasıl çalışır?

Maze üç katı kural izler:

1. **Kurulum değil, envanter.** `catalog/catalog.json` yalnızca kesin GitHub commit'lerine sabitlenmiş kayıtların üst verilerini tutar. Dosyalar ilk kullanımda `~/.maze/cache` konumuna indirilir ve `keep` ile koruduğunuz beceriler hariç, depolama sınırınızı (varsayılan `200 MB`) aştığında en az kullanılanlar otomatik olarak çıkarılır (LRU).
2. **Beceriler ekler, asla kısıtlamaz.** Maze en fazla 5 beceriyi isteğe bağlı uzman referansı olarak sunar. İsteğiniz ve ajanın muhakemesi her zaman önceliklidir; ilgisiz istemler hiçbir şey döndürmez.
3. **Beceri metnine güvenilmez.** Maze hiçbir zaman beceri dosyalarını çalıştırmaz. Her indirme yolları ve boyutları doğrular, riskli kalıpları (`prompt-injection`, `remote-exec`, `secrets`, `destructive`, `obfuscated`, `review-required`) tarar ve işaretlenen doğrulanmamış becerileri ajanlara vermeyi reddeder.

<a id="what-maze-covers"></a>
## Maze neleri kapsar?

Güncel alan listesi, katalog sayıları, inceleme için bekletilen kayıtlar ve token tasarruf araçları için [README.md](../../README.md#what-maze-covers) dosyasına bakın.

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

> Additional details (English): [Token savers & data-upload notes](../../README.md#token-savers) · [Questions / FAQ](../../README.md#questions) · [Security Policy](../../SECURITY.md)

## Belgeler

- [Kapsamlı Rehber](../GUIDE.md): 4 sekmeli kontrol paneli, `maze sync`, özel beceriler, Başlangıç Paketleri ve `maze serve` hakkında eksiksiz anlatım.
- [Katkıda Bulunma Rehberi](../../CONTRIBUTING.md): yerel kurulum, testleri çalıştırma, beceri ekleme/inceleme ve pull request iş akışı.
- [Beceri İnceleme Ölçütleri](../../scripts/SCOUT.md): katalog adaylarının nasıl değerlendirildiği, puanlandığı ve güvenlik kontrolünden geçirildiği.
- [Güvenlik Politikası](../../SECURITY.md): güvenlik modeli, tarayıcı kuralları ve sorumlu güvenlik açığı bildirimi.

## Katkıda bulunma

Katkılarınızı bekliyoruz! Yerel kurulum ve testler için [CONTRIBUTING.md](../../CONTRIBUTING.md) dosyasına ve [Davranış Kurallarımıza](../../CODE_OF_CONDUCT.md) göz atın.

<a href="https://www.star-history.com/?repos=Thanujgthub%2Fmaze&amp;type=date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date&amp;theme=dark&amp;legend=top-left" />
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date" />
    <img alt="Maze GitHub yıldız geçmişi" src="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date" />
  </picture>
</a>

<a id="license"></a>
## Lisans

Maze, [MIT Lisansı](../../LICENSE) ile yayımlanır. Katalogdaki skill’ler kendi lisanslarını korur: bkz. [THIRD_PARTY_NOTICES.md](../../THIRD_PARTY_NOTICES.md).
