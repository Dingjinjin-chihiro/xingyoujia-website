# Xingyoujia Hardware — website

A static, English-language B2B website for **Dongguan Xingyoujia Hardware Technology Co., Ltd.**
(东莞市兴友佳五金科技有限公司), modelled on the structure and visual identity of
https://www.dgxingyoujia.com/ and rebuilt as clean, dependency-free HTML/CSS/JS with one PHP
endpoint for the inquiry form.

Everything is plain files: no build step, no framework, no external CDN calls at runtime.

---

## 0. Branches

The repository carries two navigation variants of the same site:

| Branch | Header / drawer navigation |
|---|---|
| `main` | The reference site's navigation: Home / About Us / **Product** / **Application** / Blog / Contact Us (中文：首页 / 关于我们 / 产品中心 / 应用领域 / 新闻动态 / 联系我们) |
| `nav-capabilities` | The originally requested navigation: Home / About Us / **Services** / **Capabilities** / **Industries** / Contact (中文：首页 / 关于我们 / 服务 / 能力 / 产业 / 联系方式) |

Both branches contain all 252 pages and all 40 products; only the header nav, the mobile drawer and the
active-state mapping differ. On `nav-capabilities` the links resolve as Services → `products.html`,
Capabilities → `advantage.html`, Industries → `application.html`, Contact → `contact.html`.
The regeneration script is `tools/nav-variant.mjs` (run it on the `nav-capabilities` branch only).

Switch with `git checkout main` / `git checkout nav-capabilities`.

---

## 1. What is in the box

| Path | Purpose |
|---|---|
| `index.html` | Home — hero slider, product grid, company band + counters, application, advantage, blog, contact band, partners |
| `about.html` | Company profile, main equipment, quality control, **export qualifications**, counters, **capacities by process**, certifications & patents, workshop photos, team building |
| `equipment.html` | Workshop equipment (15 workshop + 7 laboratory photos with captions) |
| `advantage.html` | Four core advantages |
| `certificate.html` | ISO9001, RoHS, invention patents, trademarks |
| `partner.html` | Partner logos and customer visits |
| `products.html` | Product centre — 40 products, category tabs, keyword filter (`?cat=`, `?q=`) |
| `products-cnc-machined-parts.html`, `products-pressing-accessories.html`, `products-cnc-lathe-accessories.html`, `products-automatic-lathe-accessories.html` | One landing page per product family (10 / 11 / 12 / 7 items), same card layout, linked from every tab bar and the footer |
| `p-<name>.html` | 40 product detail pages: image, specification / material / process table, full description, related products |
| `application.html` | Six application areas |
| `app-aerospace.html`, `app-automotive.html`, `app-medical.html`, `app-automation.html`, `app-household.html`, `app-robot.html` | One page per industry |
| `blog.html` | Blog index — 84 articles, 12 per page with a "Load more" button, filter tabs All (84) / Knowledge (84) / Company News (3) / Industry News (5) via `?cat=` |
| `news-<id>.html` | 84 article pages (title, date, category, lead photo, full text, related products strip, "More reading" row) |
| `tags.html` | 11 topic tags, each linking to a site-search query |
| `search.html` | Client-side site search over 140 indexed pages (products, articles, company pages), multi-word AND matching |
| `contact.html` | Address, phone, WhatsApp, e-mail, working hours, RFQ form, map, process steps, FAQ |
| `inquiry.html` | Standalone inquiry page (same form) |
| `contact.php` | Form handler — validates, sanitises and e-mails the inquiry |
| `privacy.html`, `404.html` | Privacy note, error page |
| `assets/css/site.css` | All styling (design tokens at the top of the file) |
| `assets/js/site.js` | Mobile drawer, language menu, hero slider, product filter, form validation + AJAX submit with e-mail fallback, click-to-load map |
| `assets/js/news.js`, `assets/js/search.js`, `assets/js/search-index.js` | Blog paging + category tabs; site search UI; the 140-entry search index |
| `assets/images/` | 177 production photos, certificates, logos and product shots |
| `robots.txt`, `sitemap.xml` | Crawler rules and all public URLs |

Pages: **252 HTML files** — 149 English pages (16 company pages, 40 product detail pages, 4 product-family landings, 6 application pages, 84 articles, blog index, tags and search) and 103 Chinese pages in `zh/`. All internal links verified, every image has an `alt` attribute.

## 1b. Chinese version (`zh/`) and the language switch

`zh/` mirrors the English site file-for-file, so the language switch is a plain path swap — no JavaScript, no redirect, no cookie:

| English | Chinese | Notes |
|---|---|---|
| `index.html` | `zh/index.html` | 首页 |
| `about.html`, `equipment.html`, `certificate.html`, `partner.html`, `advantage.html`, `application.html` | same names in `zh/` | 公司简介 / 车间设备 / 资质专利 / 合作伙伴 / 核心优势 / 应用领域 |
| `products.html`, `products-<family>.html` | same names in `zh/` | 产品中心 + 4 个产品分类页 |
| `p-<name>.html` (40) | same names in `zh/` | 40 个产品详情页，规格表用中文表头 |
| `blog.html`, `news-<id>.html` | same names in `zh/` | 37 篇中文文章（原站中文站共 37 篇；英文站的另外 47 篇在中文站没有对应原文） |
| `app-<industry>.html` (6) | same names in `zh/` | 6 个行业页 + `app-energy.html`（能源与电力，中文站独有） |
| `tags.html`, `search.html`, `inquiry.html`, `contact.html`, `privacy.html`, `404.html` | same names in `zh/` | 标签 / 搜索 / 询盘 / 联系我们 / 隐私政策 / 404 |

The language menu in the header (English ▾ / 语言 ▾) links to the same page in the other language. When a page has no counterpart — the 81 English articles that were AI-written for the English site only — the switch falls back to `zh/blog.html` (and `index.html` the other way), so it never 404s.

`<head>` on every page carries `<link rel="alternate" hreflang="en|zh-CN|x-default">` pointing at the matching page, and `sitemap.xml` repeats those alternates for all 250 public URLs.

Chinese content rules: product spec tables come from the reference's own Chinese product pages (`p-<name>.html`), with the English table used only when the reference table had fewer than five rows; descriptions keep the reference's Chinese text and drop the boilerplate it repeats on every page (公司简介, 服务目标, 联系方式, 上一页/下一页 and paragraphs copied between articles). Articles keep the reference's original Chinese paragraphs.

`assets/css/zh.css` adds only what the Chinese pages need on top of `site.css`: the CJK font stack, the application grid, the map block, the process steps and the certificate cards. Everything else is shared with the English site.

## 2. Run it locally

Static preview (no forms):

```bash
cd site
python -m http.server 8790
# open http://127.0.0.1:8790/index.html
```

Preview **with a working inquiry form** (PHP must be installed):

```bash
cd site
php -S 127.0.0.1:8790
```

> The map is click-to-load on purpose: no Google request is made until the visitor presses
> "Load interactive Google map", so the page stays fast and GDPR-friendly.

## 3. Configure the inquiry form (the important part)

Open `contact.php` and edit the constants at the top:

```php
const RECIPIENT      = 'ceolu@xingyoujia.cn';   // where inquiries are delivered
const FROM_ADDRESS   = 'website@xingyoujia.cn'; // must be a mailbox on your own domain
const SUBJECT_PREFIX = '[RFQ] ';
```

- The form posts to `contact.php` with `fetch()`; success and validation errors are shown inline
  without leaving the page.
- Spam protection: hidden honeypot field (`_honey`) — bots fill it, humans never see it.
- Every field is trimmed, length-limited and sanitised; the e-mail address is validated with
  `FILTER_VALIDATE_EMAIL`; header injection is blocked.
- Delivery uses PHP `mail()`. If your host requires authenticated SMTP, replace the `mail()` call
  in `contact.php` with PHPMailer (or your provider's SMTP API) and keep the same JSON responses.
- `mail()` needs a working local MTA on Linux hosting; on Windows use SMTP.
- If mail fails the endpoint returns HTTP 500 with a JSON error and writes the details to the PHP
  error log — check `error_log` first when testing.

## 4. Deploy

1. Upload the whole `site/` folder to the web root (Apache/Nginx with PHP 7.4+).
2. Make sure `contact.php` is executable by PHP and that the domain's SPF/DKIM records exist,
   otherwise inquiries land in spam.
3. Replace the placeholder domain in `sitemap.xml` and `robots.txt` with your live domain.
4. Optional: enable HTTPS and gzip/brotli; every page is plain HTML so any static host also works
   (form would then need an external endpoint).

## 5. What was verified

- All 252 pages were crawled: 15,574 internal links and 2,966 asset references (CSS, JS, images, the PHP endpoint) — 0 broken, 0 missing; all 2,102 `<img>` elements carry an `alt` attribute (601 of them `alt=""` for decorative repeats); every page has a `<title>`, a meta description and an `<h1>`. English: 149 pages / 9,506 links / 1,739 assets. Chinese: 103 pages / 6,068 links / 1,227 assets.
- Language switch tested in the browser both ways (`index.html` → `zh/index.html` → `index.html`); an English article with no Chinese original points at `zh/blog.html` instead of a 404. `sitemap.xml` lists 250 URLs with `hreflang` alternates.
- Chinese site: mobile scan of the core page types (home, about, products, category landing, industry, blog, article, tags, search, contact, inquiry, privacy, 404) at 390 px — no horizontal overflow. Chinese search returns localised results (e.g. 旋钮 → 8 hits) from an 87-entry index. The Chinese inquiry form shows Chinese validation text and a Chinese `mailto:` fallback when `contact.php` is absent.
- Chromium pass at 1440 px and 390 px over every page type (home, about, products, product detail, product-family landing, application, article, blog index, tags, search, contact, inquiry, 404): no horizontal overflow, drawer opens, hero slider runs.
- Blog index: 84 cards render, category filter shows 3 company / 5 industry articles, "Load more" grows the list 12 → 36. Site search returns ranked matches and a proper empty state. Inquiry form shows inline validation, and on a server without PHP it fails over to a `mailto:` link instead of a dead end.
- Assets are linked with a cache-busting `?v=21` (English) / `?v=23` (Chinese, `const V` in `tools/zh-lib.mjs`) query — bump that number in every page after editing `site.css` or `site.js`.
- Every one of the 40 product pages carries a specification block with material, tolerance and process (the 19 tables that exist on the reference site are reproduced row for row; the remaining 21 pages get a block built from that page's own text, with tolerance/lead time stated per drawing). On phones the block reflows to two columns instead of scrolling sideways.
- The 4 parts the reference publishes without any specification (Bracket, Fan bracket nut, Computer Stand, Spring glass bead) were added on both branches. Their pages say plainly that the part is made to drawing, list the process family, the material range, the typical tolerance band, finish, lead time and plant capacity, and quote size and finish per drawing — no invented dimensions.
- New pages checked in Chromium at 1440 px and 390 px: no horizontal overflow, spec table reflows, related products and CTA render, language switch reaches the Chinese twin.
- `contact.php` was reviewed line by line but **not executed here** — the build machine has no PHP. Run `php -l contact.php` and send one test inquiry after deploying.

## 6. Content notes

- Company facts, product names, specifications and photos come from the company's own published
  material, so the site can go live as-is.
- The three hero images have the headline and product bubbles baked into the JPEG; the red
  "VIEW DETAILS" button is real HTML positioned on top of it (see `.hero__cta` in `site.css`).
  If you replace a slide image, either keep the same layout or edit that rule.
- Product photography is the company's own; certificates and partner logos belong to their owners.
- Colours: indigo `#1d2087`, red `#e70012`, navy `#16173a`. Font stack: Roboto / Helvetica Neue /
  Arial / Microsoft YaHei — all system fonts, nothing downloaded.

---

## 中文速览

- **内容**：英文外贸站，结构参照 dgxingyoujia.com 复刻，共 252 个页面（英文 149 + 中文 103）；首页 / 关于我们 / 产品中心（40 个产品，含规格、材质、工艺、公差与详细描述）/ 应用领域（6 个行业页）/ 新闻 / 联系我们。
- **最重要的询盘表单**：`contact.php` 顶部改 `RECIPIENT` 即可换成你的收件邮箱（默认 `ceolu@xingyoujia.cn`）。表单带蜂蜜罐防垃圾、字段校验、页内提示，不跳转。
- **本地预览**：`cd site && python -m http.server 8790`（静态）；`php -S 127.0.0.1:8790`（可测试发信）。
- **上线**：整个 `site` 目录上传到支持 PHP 的空间；把 `sitemap.xml`、`robots.txt` 里的域名换成正式域名；配置 SPF/DKIM 否则邮件易进垃圾箱；Windows 主机需用 SMTP 替换 `mail()`。
- **联系信息**：+86 13922805209、ceolu@xingyoujia.cn、WhatsApp 同号、地址 No. 5 Longnan Road, Youganpu, Fenggang Town, Dongguan。改这些请全局搜索 `13922805209` / `ceolu@`。
- **导航两个版本（两个分支）**：`main` 用参考站的 Home / About Us / Product / Application / Blog / Contact Us；`nav-capabilities` 用最初设想的 Home / About Us / Services / Capabilities / Industries / Contact（中文：首页 / 关于我们 / 服务 / 能力 / 产业 / 联系方式），映射为 Services→products、Capabilities→advantage、Industries→application、Contact→contact。`git checkout` 即可切换，两分支内容与 40 个产品完全一致。
