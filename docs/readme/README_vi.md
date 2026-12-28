<div align="center">

<img src="../../assets/icon.svg" alt="Logo Maze" width="140" />

# Maze: Kho Kỹ Năng Theo Yêu Cầu cho AI Agent

**Một danh mục gọn nhẹ. Chỉ tải khi cần.**

Cung cấp cho mọi tác nhân lập trình MCP 238 kỹ năng chuyên sâu đã qua kiểm duyệt thuộc 8 lĩnh vực — mà không làm đầy ổ đĩa hay phình to ngữ cảnh.<br />
Các kỹ năng luôn ở từ xa cho đến khi tác vụ thực sự cần, sau đó mới được tải từ một commit GitHub đã ghim vào bộ nhớ đệm cục bộ có giới hạn dung lượng.

[![GitHub stars](https://img.shields.io/github/stars/Thanujgthub/maze?style=flat-square&logo=github)](https://github.com/Thanujgthub/maze/stargazers)
[![Kỹ năng đã kiểm duyệt](https://img.shields.io/badge/vetted%20skills-238%20across%208%20fields-1d4ed8?style=flat-square)](#what-maze-covers)
[![Node.js](https://img.shields.io/badge/node-%3E%3D20-339933?style=flat-square&logo=node.js&logoColor=white)](#get-started)
[![Bản xem trước riêng tư](https://img.shields.io/badge/status-private%20preview-6e7681?style=flat-square)](#license)

<sub>[English](../../README.md) · [简体中文](README_zh.md) · [繁體中文](README_zh-TW.md) · [日本語](README_ja.md) · [한국어](README_ko.md) · [Türkçe](README_tr.md) · [Русский](README_ru.md) · **Tiếng Việt** · [ไทย](README_th.md) · [Deutsch](README_de.md) · [Español](README_es.md) · [Français](README_fr.md) · [Українська](README_uk.md) · [Polski](README_pl.md) · [Português (Brasil)](README_pt-BR.md) · [العربية](README_ar.md) · [فارسی](README_fa.md) · [Bahasa Indonesia](README_id.md) · [Italiano](README_it.md) · [Ελληνικά](README_el.md) · [മലയാളം](README_ml.md) · [Roman Urdu](README_ur-Latn.md) · [Română](README_ro.md) · [Български](README_bg.md) · [हिन्दी](README_hi.md) · [Nederlands](README_nl.md) · [বাংলা](README_bn.md)</sub>

<a href="#get-started"><img alt="Bắt đầu" src="https://img.shields.io/badge/Get%20started-1d4ed8?style=for-the-badge" height="40" /></a> <a href="../GUIDE.md"><img alt="Hướng dẫn đầy đủ" src="https://img.shields.io/badge/Complete%20guide-0f172a?style=for-the-badge" height="40" /></a> <a href="../../CONTRIBUTING.md"><img alt="Đóng góp" src="https://img.shields.io/badge/Contributing-2563eb?style=for-the-badge" height="40" /></a>

<br />

<img src="../maze-promo-poster.png" alt="Maze: Danh mục gọn nhẹ gồm 238 kỹ năng đã kiểm duyệt được tải theo yêu cầu, với tìm kiếm BM25F nhận biết ý định, trình kiểm tra kỹ năng và bộ nhớ đệm LRU có giới hạn." width="1000" />

<sub>238 kỹ năng đã kiểm duyệt trong một danh mục ~371 KB. Tệp chỉ được tải xuống khi tác vụ cần đến và luôn nằm trong giới hạn lưu trữ của bạn.</sub>

</div>

## Maze làm gì

Kỹ năng cho tác nhân (agent skill) là một thư mục chứa tệp `SKILL.md` hướng dẫn tác nhân lập trình AI thực hiện tốt một loại công việc cụ thể. Có hơn một triệu kỹ năng công khai trên mạng, và việc cài đặt vài chục kỹ năng sẽ nhanh chóng làm đầy ổ đĩa cũng như gây rối mọi phiên làm việc.

Maze biến điều đó thành một **kho lưu trữ theo yêu cầu**. Công cụ đi kèm một danh mục gọn nhẹ gồm **238 kỹ năng đã được đánh giá** thuộc **8 lĩnh vực**, khớp prompt cục bộ bằng thuật toán tìm kiếm BM25F nhận biết ý định, quét mọi tệp để phát hiện mẫu rủi ro, và chỉ tải kỹ năng từ commit GitHub đã ghim khi tác vụ thực sự cần. Bạn có thể sử dụng qua MCP, prompt hook gốc, CLI hoặc bảng điều khiển cục bộ 4 tab.

<a id="get-started"></a>
## Bắt đầu

Yêu cầu **Node.js 20 trở lên**.

### 1. Clone và cài đặt

```bash
git clone https://github.com/Thanujgthub/maze.git
cd maze
npm install
```

*(Tùy chọn: liên kết lệnh `maze` toàn cục trên máy để bạn có thể chạy `maze` từ bất kỳ thư mục nào)*

```bash
npm link
```

### 2. Kết nối các tác nhân lập trình AI của bạn

```bash
node bin/maze.js init          # phát hiện các tác nhân đã cài đặt và kết nối Maze
node bin/maze.js doctor        # kiểm tra Node, danh mục, bộ nhớ đệm, tác nhân, trình duyệt & ffmpeg
```

`maze init` sẽ sao lưu cấu hình tác nhân hiện có của bạn trước và hỗ trợ **hơn 12 công cụ**: Claude Code, Codex CLI, Claude Desktop, Cursor / Grok Build, Windsurf / Devin Desktop, VS Code Copilot, Antigravity, Gemini CLI, Cline, Roo Code, OpenCode và Zed.

Để ngắt kết nối sau này:

```bash
node bin/maze.js uninstall all
```

### 3. Mở bảng điều khiển cục bộ

```bash
node bin/maze.js ui
```

Bảng điều khiển chỉ lắng nghe trên `127.0.0.1`, sử dụng mã token bí mật tạo mới mỗi lần khởi động, cho phép bạn duyệt toàn bộ 238 kỹ năng, thử nghiệm prompt trực tiếp, chạy các bản dựng và so sánh kết quả trước/sau.

## Trình diễn tính năng

### Xây dựng từ đầu hoặc nâng cấp repo git có sẵn

<img src="../dashboard-create.png" alt="Tab Xây dựng của Maze hiển thị ô nhập prompt, 8 lĩnh vực kỹ năng, các Gói Khởi Đầu và chế độ Thư mục mới / Nâng cấp repo git." width="800" />

Chọn một lĩnh vực hoặc một trong 6 Gói Khởi Đầu (Starter Packs) tích hợp sẵn, xem trước chính xác các kỹ năng mà Maze sẽ đưa vào, rồi chạy trong một thư mục mới hoặc chạy an toàn bên trong một nhánh `git worktree` tách biệt mà không chạm vào cây làm việc của bạn.

### Chứng minh so sánh mù trước và sau

<img src="../proof-report.png" alt="Báo cáo so sánh mù trước và sau của Maze đối chiếu trang đích quán cà phê được tạo khi không có kỹ năng và khi có kỹ năng Maze theo năm tiêu chí đánh giá." width="800" />

Bật **Hiển thị chứng minh trước và sau** (hoặc truyền `--compare` trong CLI) để chạy cùng một prompt có và không có kỹ năng Maze trong các thư mục tách biệt, sau đó chấm điểm mù cả hai kết quả theo năm tiêu chí của lĩnh vực. Mọi kết quả đều được phản hồi lại vào hệ thống xếp hạng kỹ năng.

### Kho kỹ năng & gói kèm trình thử prompt trực tiếp

<img src="../dashboard-inventory.png" alt="Tab Kho kỹ năng và gói của Maze hiển thị mức dùng bộ nhớ đệm, trình thử prompt trực tiếp, bộ lọc lĩnh vực và các thao tác Kiểm tra/Tải xuống." width="800" />

Kiểm tra `SKILL.md`, commit SHA đã ghim, danh sách tệp và giấy phép của bất kỳ kỹ năng nào **trước khi tải xuống**. Thử nghiệm cục bộ bất kỳ prompt nào với chính bộ làm sạch dữ liệu, bộ chặn phủ định và bộ khớp BM25F mà prompt hook sử dụng.

### Kết nối 12 tác nhân & tình trạng hệ thống

<img src="../dashboard-agents.png" alt="Tab Tác nhân và tình trạng hệ thống của Maze hiển thị runtime Node, trạng thái danh mục, kiểm tra trình duyệt/FFmpeg và các thẻ Kết nối một nhấp cho những tác nhân đã phát hiện." width="800" />

Xem mọi công cụ AI được phát hiện, đường dẫn cấu hình, trạng thái kết nối MCP và trạng thái prompt-hook trên một màn hình duy nhất — cùng nút kết nối/ngắt kết nối một nhấp và `maze sync`.

## Cách Maze hoạt động

Maze tuân thủ ba nguyên tắc nghiêm ngặt:

1. **Danh mục, không phải cài sẵn.** `catalog/catalog.json` chỉ lưu siêu dữ liệu (~371 KB cho 238 kỹ năng được ghim tới các commit GitHub chính xác). Tệp được tải vào `~/.maze/cache` ở lần sử dụng đầu tiên và tự động loại bỏ các mục ít được dùng gần đây nhất khi vượt quá giới hạn lưu trữ (mặc định `200 MB`), trừ những kỹ năng bạn bảo vệ bằng `keep`.
2. **Kỹ năng chỉ bổ trợ, không bao giờ gò bó.** Maze gợi ý tối đa 5 kỹ năng như tài liệu tham khảo chuyên môn tùy chọn. Yêu cầu của bạn và phán đoán của tác nhân luôn được đặt lên hàng đầu; các prompt không liên quan sẽ không trả về gì.
3. **Văn bản kỹ năng được xem là không đáng tin cậy.** Maze không bao giờ thực thi tệp kỹ năng. Mỗi lượt tải đều kiểm tra tính hợp lệ của đường dẫn và kích thước, quét các mẫu rủi ro (`prompt-injection`, `remote-exec`, `secrets`, `destructive`, `obfuscated`), và từ chối cung cấp cho tác nhân những kỹ năng chưa kiểm duyệt bị gắn cờ.

<a id="what-maze-covers"></a>
## Phạm vi lĩnh vực của Maze

| Lĩnh vực | ID | Số kỹ năng | Điểm nổi bật |
|---|---|---:|---|
| **Video & Hoạt hình** | `video` | 22 | HyperFrames, Remotion, **Sculta** (engine 3D Rust chạy ngầm), FFmpeg, thiết kế chuyển động Lottie, phụ đề & video ngắn |
| **Trang web & Thiết kế Web** | `web` | 27 | shadcn/ui, GSAP (Core, ScrollTrigger, Plugins, React), Tailwind v4, khả năng tiếp cận WCAG 2.2, Core Web Vitals |
| **Ứng dụng & Xây dựng Dự án** | `app` | 41 | Next.js, Supabase, Cloudflare, Expo / React Native, trình tạo MCP, Vercel AI SDK, Gemini API, Azure, CI/CD |
| **3D & Trò chơi** | `3d` | 41 | **Sculta**, Three.js & R3F, Godot 4, Unity 6, PixiJS v8, quy trình tài nguyên glTF, build123d CAD |
| **Tài liệu & Trang trình bày** | `docs` | 30 | PowerPoint (`.pptx`), Excel (`.xlsx`), Word (`.docx`), PDF, sơ đồ Mermaid, ADR, sổ tay vận hành & viết tài liệu kỹ thuật |
| **Dữ liệu & Biểu đồ** | `data` | 19 | Độ chặt chẽ thống kê, trực quan hóa dữ liệu matplotlib/plotly, mẫu PyTorch, nghiên cứu chuyên sâu, Search Console & RevOps |
| **Tiếp thị & Nội dung** | `marketing` | 32 | SEO kỹ thuật & AI SEO, chẩn đoán quảng cáo trả phí, theo dõi chuyển đổi, viết nội dung quảng cáo, luồng mạng xã hội & email |
| **Chất lượng mã nguồn** | `quality` | 32 | Kiểm toán bảo mật, kiểm thử Playwright & Vitest, TDD, gỡ lỗi có hệ thống, thực hành tốt nhất cho Go & Swift |

*(Có 5 kỹ năng thuộc cả hai lĩnh vực, tạo nên tổng cộng **238 kỹ năng duy nhất đã qua kiểm duyệt**.)*

## Các thành phần đi kèm khác

### Công cụ MCP cho tác nhân

| Công cụ | Chức năng |
|---|---|
| `maze_find` | Tìm tối đa 5 kỹ năng phù hợp tại máy cục bộ (và tùy chọn tìm trên `skills.sh` với `remote: true`). Không trả về gì nếu không có kỹ năng phù hợp. |
| `maze_inspect` | Xem trước `SKILL.md`, commit SHA đã ghim, danh sách tệp và giấy phép mà không lưu vào bộ nhớ đệm hay kích hoạt việc xóa mục cũ. |
| `maze_use` | Tải kỹ năng từ commit đã ghim vào `~/.maze/cache`, quét an toàn và trả về các hướng dẫn của kỹ năng đó. |
| `maze_box` | Liệt kê các lĩnh vực hoặc những kỹ năng hàng đầu của một lĩnh vực, và tùy chọn lưu lựa chọn vào `maze.json`. |
| `maze_compare` | Tạo báo cáo so sánh mù trước/sau từ hai đầu ra bản dựng và ghi lại kết quả. |

### Giao diện dòng lệnh (CLI)

```bash
maze find "<task>" [--field id] [--remote] [--explain]   # tìm kiếm danh mục (hoặc skills.sh với --remote)
maze inspect <id>                                        # xem trước SKILL.md mà không lưu cache
maze use <id> [--unvetted]                               # tải xuống vào ~/.maze/cache
maze box [field] [sub...]                                # duyệt các lĩnh vực hoặc kỹ năng hàng đầu
maze ls | keep <id> | rm <id> | cap <MB>                 # quản lý bộ nhớ đệm cục bộ
maze sync [--dir path]                                   # cài đặt các kỹ năng đã ghim từ maze.json vào .agents/ & .claude/
maze build "<topic>" --field id [--compare | --enhance]  # chạy bản dựng tác nhân (kèm tùy chọn so sánh mù)
maze ui [--port n]                                       # mở bảng điều khiển cục bộ
maze serve [--port n] [--host 127.0.0.1]                 # chạy máy chủ Streamable HTTP /mcp chỉ đọc
```

### Cấu hình nhóm di động (`maze.json` + `maze sync`)

Commit một tệp `maze.json` nhỏ gọn vào bất kỳ kho lưu trữ nào để mọi thành viên trong nhóm đều nhận được đúng các kỹ năng đã ghim phiên bản thông qua `maze sync` — được ánh xạ gọn gàng vào `.agents/skills/` và `.claude/skills/` mà không cần commit hàng megabyte tệp kỹ năng.

## Tài liệu

- [Hướng dẫn đầy đủ](../GUIDE.md): hướng dẫn chi tiết về bảng điều khiển 4 tab, `maze sync`, kỹ năng tùy chỉnh, Gói Khởi Đầu và `maze serve`.
- [Hướng dẫn đóng góp](../../CONTRIBUTING.md): thiết lập cục bộ, chạy kiểm thử, thêm/đánh giá kỹ năng và quy trình pull request.
- [Tiêu chí đánh giá kỹ năng](../../scripts/SCOUT.md): cách các kỹ năng ứng viên trong danh mục được thẩm định, chấm điểm và kiểm tra an toàn.
- [Chính sách bảo mật](../../SECURITY.md): mô hình an toàn, quy tắc bộ quét và quy trình báo cáo lỗ hổng có trách nhiệm.

## Đóng góp

Kho lưu trữ này hiện đang ở chế độ **riêng tư** trong thời gian chúng tôi hoàn thiện cùng các cộng tác viên trước khi ra mắt công khai. Khi bạn đã có quyền truy cập, hãy xem [CONTRIBUTING.md](../../CONTRIBUTING.md) để biết cách thiết lập cục bộ, bảo trì danh mục (`node scripts/catalog.js build` / `verify`) và chạy bộ kiểm thử (`npm test`).

<a href="https://www.star-history.com/?repos=Thanujgthub%2Fmaze&amp;type=date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date&amp;theme=dark&amp;legend=top-left" />
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date" />
    <img alt="Lịch sử sao GitHub của Maze" src="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date" />
  </picture>
</a>

<a id="license"></a>
## Giấy phép

**Bản xem trước riêng tư — Đang chờ cấp giấy phép.**

Kho lưu trữ này hiện được giữ ở trạng thái riêng tư phục vụ phát triển nội bộ và các cộng tác viên được mời. Chưa có giấy phép mã nguồn mở nào được cấp; một giấy phép phù hợp sẽ được lựa chọn và bổ sung khi Maze sẵn sàng phát hành công khai.
