<div align="center">

<img src="../../assets/icon.svg" alt="Maze लोगो" width="140" />

# Maze: AI एजेंटों के लिए ऑन-डिमांड स्किल इन्वेंटरी

**एक छोटा कैटलॉग। आवश्यकता पड़ने पर लोड।**

किसी भी MCP कोडिंग एजेंट को 8 क्षेत्रों में 238 जाँची-परखी विशेषज्ञ स्किल्स दें — बिना डिस्क भरे या कॉन्टेक्स्ट बढ़ाए।<br />
स्किल्स तब तक रिमोट रहती हैं जब तक किसी कार्य को वास्तव में उनकी ज़रूरत न हो, फिर वे पिन किए गए GitHub commit से एक सीमित लोकल कैश में डाउनलोड होती हैं।

[![GitHub स्टार्स](https://img.shields.io/github/stars/Thanujgthub/maze?style=flat-square&logo=github)](https://github.com/Thanujgthub/maze/stargazers)
[![जाँची गई स्किल्स](https://img.shields.io/badge/vetted%20skills-238%20across%208%20fields-1d4ed8?style=flat-square)](#what-maze-covers)
[![Node.js](https://img.shields.io/badge/node-%3E%3D20-339933?style=flat-square&logo=node.js&logoColor=white)](#get-started)
[![प्राइवेट प्रीव्यू](https://img.shields.io/badge/status-private%20preview-6e7681?style=flat-square)](#license)

<sub>[English](../../README.md) · [简体中文](README_zh.md) · [繁體中文](README_zh-TW.md) · [日本語](README_ja.md) · [한국어](README_ko.md) · [Türkçe](README_tr.md) · [Русский](README_ru.md) · [Tiếng Việt](README_vi.md) · [ไทย](README_th.md) · [Deutsch](README_de.md) · [Español](README_es.md) · [Français](README_fr.md) · [Українська](README_uk.md) · [Polski](README_pl.md) · [Português (Brasil)](README_pt-BR.md) · [العربية](README_ar.md) · [فارسی](README_fa.md) · [Bahasa Indonesia](README_id.md) · [Italiano](README_it.md) · [Ελληνικά](README_el.md) · [മലയാളം](README_ml.md) · [Roman Urdu](README_ur-Latn.md) · [Română](README_ro.md) · [Български](README_bg.md) · **हिन्दी** · [Nederlands](README_nl.md) · [বাংলা](README_bn.md)</sub>

<a href="#get-started"><img alt="शुरू करें" src="https://img.shields.io/badge/Get%20started-1d4ed8?style=for-the-badge" height="40" /></a> <a href="../GUIDE.md"><img alt="पूर्ण मार्गदर्शिका" src="https://img.shields.io/badge/Complete%20guide-0f172a?style=for-the-badge" height="40" /></a> <a href="../../CONTRIBUTING.md"><img alt="योगदान" src="https://img.shields.io/badge/Contributing-2563eb?style=for-the-badge" height="40" /></a>

<br />

<img src="../maze-promo-poster.png" alt="Maze: ऑन-डिमांड लोड होने वाली 238 जाँची गई स्किल्स का एक छोटा कैटलॉग, जिसमें इंटेंट-अवेयर BM25F खोज, Skill Inspector और सीमित LRU कैश शामिल हैं।" width="1000" />

<sub>~371 KB कैटलॉग में 238 जाँची-परखी स्किल्स। फ़ाइलें केवल तभी डाउनलोड होती हैं जब किसी कार्य को उनकी ज़रूरत हो, और फिर आपकी स्टोरेज सीमा के भीतर रहती हैं।</sub>

</div>

## Maze क्या करता है

एजेंट स्किल एक ऐसा फ़ोल्डर है जिसमें `SKILL.md` फ़ाइल होती है, जो AI कोडिंग एजेंट को सिखाती है कि किसी एक तरह के काम को अच्छी तरह कैसे किया जाए। ऑनलाइन दस लाख से ज़्यादा पब्लिक स्किल्स मौजूद हैं, और दर्जनों को इंस्टॉल करने से डिस्क भर जाती है और हर सेशन में अनावश्यक बोझ बढ़ता है।

Maze इसे एक **ऑन-डिमांड इन्वेंटरी** में बदल देता है। यह **8 क्षेत्रों** में **238 समीक्षा की गई स्किल्स** का एक कॉम्पैक्ट कैटलॉग प्रदान करता है, इंटेंट-अवेयर BM25F खोज से प्रॉम्प्ट का मिलान स्थानीय रूप से करता है, जोखिम भरे पैटर्न के लिए हर फ़ाइल को स्कैन करता है, और स्किल को उसके पिन किए गए GitHub commit से केवल तभी डाउनलोड करता है जब किसी कार्य को वास्तव में उसकी आवश्यकता हो। इसे MCP, नेटिव प्रॉम्प्ट हुक्स, CLI या 4-टैब वाले लोकल डैशबोर्ड के ज़रिए उपयोग करें।

<a id="get-started"></a>
## शुरू करें

इसके लिए **Node.js 20 या उससे नया संस्करण** आवश्यक है।

### 1. क्लोन और इंस्टॉल करें

```bash
git clone https://github.com/Thanujgthub/maze.git
cd maze
npm install
```

*(वैकल्पिक: अपनी मशीन पर `maze` कमांड को ग्लोबली लिंक करें ताकि आप किसी भी फ़ोल्डर से `maze` चला सकें)*

```bash
npm link
```

### 2. अपने AI कोडिंग एजेंट्स कनेक्ट करें

```bash
node bin/maze.js init          # इंस्टॉल किए गए एजेंट्स का पता लगाता है और Maze को कनेक्ट करता है
node bin/maze.js doctor        # Node, कैटलॉग, कैश, एजेंट्स, ब्राउज़र और ffmpeg की जाँच करता है
```

`maze init` पहले आपके मौजूदा एजेंट कॉन्फ़िग का बैकअप लेता है और **12+ टूल्स** को सपोर्ट करता है: Claude Code, Codex CLI, Claude Desktop, Cursor / Grok Build, Windsurf / Devin Desktop, VS Code Copilot, Antigravity, Gemini CLI, Cline, Roo Code, OpenCode और Zed।

बाद में डिस्कनेक्ट करने के लिए:

```bash
node bin/maze.js uninstall all
```

### 3. लोकल डैशबोर्ड खोलें

```bash
node bin/maze.js ui
```

डैशबोर्ड केवल `127.0.0.1` पर चलता है, हर स्टार्ट पर एक अलग सीक्रेट टोकन उपयोग करता है, और आपको सभी 238 स्किल्स ब्राउज़ करने, लाइव प्रॉम्प्ट टेस्ट करने, बिल्ड चलाने और पहले/बाद के परिणामों की तुलना करने की सुविधा देता है।

## प्रमुख झलकियाँ

### बिल्कुल नए सिरे से बनाएँ या मौजूदा git रेपो को बेहतर बनाएँ

<img src="../dashboard-create.png" alt="Maze Build टैब जिसमें प्रॉम्प्ट बॉक्स, 8 स्किल क्षेत्र, Starter Packs और नया फ़ोल्डर / git रेपो बेहतर बनाएँ मोड दिख रहे हैं।" width="800" />

कोई क्षेत्र या 6 बिल्ट-इन Starter Packs में से एक चुनें, पूर्वावलोकन करें कि Maze ठीक कौन-सी स्किल्स लाएगा, और अपनी वर्किंग ट्री को छुए बिना या तो एक नए फ़ोल्डर में या अलग-थलग `git worktree` ब्रांच के अंदर सुरक्षित रूप से चलाएँ।

### ब्लाइंड पहले-और-बाद का प्रमाण

<img src="../proof-report.png" alt="Maze ब्लाइंड पहले-और-बाद प्रमाण रिपोर्ट जो पाँच रूब्रिक मानदंडों पर बिना स्किल्स के बनाम Maze स्किल्स के साथ बनाए गए कॉफ़ी शॉप लैंडिंग पेज की तुलना करती है।" width="800" />

**Show before and after proof** टॉगल चालू करें (या CLI में `--compare` पास करें) ताकि वही प्रॉम्प्ट अलग-अलग फ़ोल्डरों में Maze स्किल्स के साथ और उनके बिना चलाया जा सके, फिर दोनों परिणामों को पाँच क्षेत्रीय मानदंडों पर ब्लाइंड तरीके से स्कोर किया जाए। हर परिणाम वापस स्किल रैंकिंग को बेहतर बनाने में जुड़ता है।

### लाइव प्रॉम्प्ट टेस्टर के साथ स्किल्स और पैक्स इन्वेंटरी

<img src="../dashboard-inventory.png" alt="Maze स्किल्स और पैक्स इन्वेंटरी टैब जिसमें कैश उपयोग, लाइव प्रॉम्प्ट टेस्टर, क्षेत्र फ़िल्टर और Inspect/Download क्रियाएँ दिख रही हैं।" width="800" />

डाउनलोड करने **से पहले** किसी भी स्किल की `SKILL.md`, पिन किए गए commit SHA, फ़ाइल सूची और लाइसेंस का निरीक्षण करें। किसी भी प्रॉम्प्ट को स्थानीय रूप से उसी सैनिटाइज़र, नेगेशन गार्ड और BM25F मैचर के विरुद्ध टेस्ट करें जिसका उपयोग प्रॉम्प्ट हुक करता है।

### 12-एजेंट कनेक्शन और सिस्टम हेल्थ

<img src="../dashboard-agents.png" alt="Maze एजेंट्स और सिस्टम हेल्थ टैब जिसमें Node रनटाइम, कैटलॉग स्थिति, ब्राउज़र/FFmpeg जाँच और पहचाने गए एजेंट्स के लिए वन-क्लिक Connect कार्ड दिख रहे हैं।" width="800" />

एक ही स्क्रीन पर हर पहचाने गए AI टूल, उसके कॉन्फ़िग पाथ, MCP कनेक्शन स्थिति और प्रॉम्प्ट-हुक स्थिति को देखें — साथ ही वन-क्लिक कनेक्ट/डिस्कनेक्ट और `maze sync` भी पाएँ।

## Maze कैसे काम करता है

Maze तीन सख्त नियमों का पालन करता है:

1. **इन्वेंटरी, इंस्टॉल नहीं।** `catalog/catalog.json` में केवल मेटाडेटा होता है (सटीक GitHub commits से पिन की गई 238 स्किल्स के लिए ~371 KB)। फ़ाइलें पहली बार उपयोग होने पर `~/.maze/cache` में डाउनलोड होती हैं और आपकी स्टोरेज सीमा (डिफ़ॉल्ट `200 MB`) से अधिक होने पर सबसे कम हाल ही में उपयोग की गई प्रविष्टियाँ अपने-आप हट जाती हैं, सिवाय उन स्किल्स के जिन्हें आप `keep` से सुरक्षित रखते हैं।
2. **स्किल्स जोड़ती हैं, कभी सीमित नहीं करतीं।** Maze वैकल्पिक विशेषज्ञ संदर्भों के रूप में अधिकतम 5 स्किल्स प्रस्तुत करता है। आपका अनुरोध और एजेंट का निर्णय हमेशा सर्वोपरि रहता है; असंबंधित प्रॉम्प्ट कुछ भी वापस नहीं करते।
3. **स्किल टेक्स्ट अविश्वसनीय माना जाता है।** Maze कभी भी स्किल फ़ाइलों को निष्पादित (execute) नहीं करता। हर डाउनलोड पाथ और आकार को सत्यापित करता है, जोखिम भरे पैटर्न (`prompt-injection`, `remote-exec`, `secrets`, `destructive`, `obfuscated`) के लिए स्कैन करता है, और चिह्नित व बिना जाँची गई स्किल्स को एजेंट्स तक जाने से रोकता है।

<a id="what-maze-covers"></a>
## Maze क्या कवर करता है

| क्षेत्र | ID | स्किल्स | मुख्य आकर्षण |
|---|---|---:|---|
| **वीडियो और एनीमेशन** | `video` | 22 | HyperFrames, Remotion, **Sculta** (हेडलेस Rust 3D इंजन), FFmpeg, Lottie मोशन डिज़ाइन, कैप्शन और शॉर्ट्स |
| **वेबसाइट्स और वेब डिज़ाइन** | `web` | 27 | shadcn/ui, GSAP (Core, ScrollTrigger, Plugins, React), Tailwind v4, WCAG 2.2 एक्सेसिबिलिटी, Core Web Vitals |
| **ऐप्स और प्रोजेक्ट निर्माण** | `app` | 41 | Next.js, Supabase, Cloudflare, Expo / React Native, MCP बिल्डर, Vercel AI SDK, Gemini API, Azure, CI/CD |
| **3D और गेम्स** | `3d` | 41 | **Sculta**, Three.js और R3F, Godot 4, Unity 6, PixiJS v8, glTF एसेट पाइपलाइन्स, build123d CAD |
| **दस्तावेज़ और स्लाइड्स** | `docs` | 30 | PowerPoint (`.pptx`), Excel (`.xlsx`), Word (`.docx`), PDF, Mermaid डायग्राम, ADRs, रनबुक्स और तकनीकी लेखन |
| **डेटा और चार्ट्स** | `data` | 19 | सांख्यिकीय सटीकता, matplotlib/plotly डेटाविज़, PyTorch पैटर्न, गहन शोध, Search Console और RevOps |
| **मार्केटिंग और कंटेंट** | `marketing` | 32 | तकनीकी और AI SEO, पेड विज्ञापन डायग्नोस्टिक्स, कन्वर्ज़न ट्रैकिंग, कॉपीराइटिंग, सोशल और ईमेल फ़्लो |
| **कोड गुणवत्ता** | `quality` | 32 | सुरक्षा ऑडिट, Playwright और Vitest टेस्टिंग, TDD, व्यवस्थित डिबगिंग, Go और Swift की सर्वोत्तम प्रथाएँ |

*(5 स्किल्स दो क्षेत्रों में शामिल हैं, जिससे कुल **238 अद्वितीय जाँची-परखी स्किल्स** बनती हैं।)*

## बॉक्स में और क्या शामिल है

### एजेंट्स के लिए MCP टूल्स

| टूल | यह क्या करता है |
|---|---|
| `maze_find` | स्थानीय स्तर पर अधिकतम 5 मेल खाने वाली स्किल्स खोजता है (और वैकल्पिक रूप से `remote: true` के साथ `skills.sh` खोजता है)। कुछ भी उपयुक्त न होने पर कुछ वापस नहीं करता। |
| `maze_inspect` | कैश किए बिना या इविक्शन ट्रिगर किए बिना `SKILL.md`, पिन किए गए commit SHA, फ़ाइल सूची और लाइसेंस का पूर्वावलोकन दिखाता है। |
| `maze_use` | किसी स्किल को उसके पिन किए गए commit से `~/.maze/cache` में डाउनलोड करता है, उसे स्कैन करता है और उसके निर्देश लौटाता है। |
| `maze_box` | क्षेत्रों या किसी एक क्षेत्र की शीर्ष स्किल्स की सूची दिखाता है, और वैकल्पिक रूप से चयन को `maze.json` में सहेजता है। |
| `maze_compare` | दो बिल्ड आउटपुट से एक ब्लाइंड पहले/बाद की रिपोर्ट तैयार करता है और परिणाम दर्ज करता है। |

### कमांड-लाइन इंटरफ़ेस (CLI)

```bash
maze find "<task>" [--field id] [--remote] [--explain]   # कैटलॉग खोजें (या --remote के साथ skills.sh)
maze inspect <id>                                        # कैश किए बिना SKILL.md का पूर्वावलोकन करें
maze use <id> [--unvetted]                               # ~/.maze/cache में डाउनलोड करें
maze box [field] [sub...]                                # क्षेत्र या शीर्ष स्किल्स ब्राउज़ करें
maze ls | keep <id> | rm <id> | cap <MB>                 # लोकल कैश प्रबंधित करें
maze sync [--dir path]                                   # पिन की गई maze.json स्किल्स को .agents/ और .claude/ में इंस्टॉल करें
maze build "<topic>" --field id [--compare | --enhance]  # एजेंट बिल्ड चलाएँ (वैकल्पिक ब्लाइंड तुलना के साथ)
maze ui [--port n]                                       # लोकल डैशबोर्ड खोलें
maze serve [--port n] [--host 127.0.0.1]                 # रीड-ओनली Streamable HTTP /mcp सर्वर चलाएँ
```

### पोर्टेबल टीम कॉन्फ़िग (`maze.json` + `maze sync`)

किसी भी रिपॉज़िटरी में एक छोटा `maze.json` commit करें ताकि टीम के हर सदस्य को `maze sync` के ज़रिए ठीक वही पिन की गई स्किल्स मिलें — जो बिना मेगाबाइट्स की स्किल फ़ाइलें commit किए साफ़-सुथरे ढंग से `.agents/skills/` और `.claude/skills/` में प्रोजेक्ट हो जाती हैं।

## दस्तावेज़

- [पूर्ण मार्गदर्शिका](../GUIDE.md): 4-टैब डैशबोर्ड, `maze sync`, कस्टम स्किल्स, Starter Packs और `maze serve` की पूरी मार्गदर्शिका।
- [योगदान मार्गदर्शिका](../../CONTRIBUTING.md): लोकल सेटअप, टेस्ट चलाना, स्किल्स जोड़ना/समीक्षा करना और pull-request वर्कफ़्लो।
- [स्किल समीक्षा रूब्रिक](../../scripts/SCOUT.md): कैटलॉग उम्मीदवारों का आकलन, स्कोरिंग और सुरक्षा जाँच कैसे की जाती है।
- [सुरक्षा नीति](../../SECURITY.md): सुरक्षा मॉडल, स्कैनर नियम और ज़िम्मेदार भेद्यता रिपोर्टिंग।

## योगदान

सार्वजनिक लॉन्च से पहले सहयोगियों के साथ काम करते हुए यह रिपॉज़िटरी वर्तमान में **प्राइवेट** है। एक्सेस मिलने के बाद, लोकल सेटअप, कैटलॉग रखरखाव (`node scripts/catalog.js build` / `verify`) और टेस्ट सूट चलाने (`npm test`) के लिए [CONTRIBUTING.md](../../CONTRIBUTING.md) देखें।

<a href="https://www.star-history.com/?repos=Thanujgthub%2Fmaze&amp;type=date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date&amp;theme=dark&amp;legend=top-left" />
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date" />
    <img alt="Maze GitHub स्टार इतिहास" src="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date" />
  </picture>
</a>

<a id="license"></a>
## लाइसेंस

**प्राइवेट प्रीव्यू — लाइसेंस लंबित।**

यह रिपॉज़िटरी वर्तमान में आंतरिक विकास और आमंत्रित सहयोगियों के लिए प्राइवेट है। अभी कोई ओपन-सोर्स लाइसेंस प्रदान नहीं किया गया है; जब Maze सार्वजनिक रिलीज़ के लिए तैयार होगा, तब लाइसेंस चुनकर जोड़ा जाएगा।
