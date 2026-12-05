# Xingyoujia Hardware — bilingual company website

A static B2B website for **Dongguan Xingyoujia Hardware Technology Co., Ltd.** (东莞市兴友佳五金科技有限公司):
English in the repository root, 简体中文 in `zh/`, rebuilt from the company's public site
https://www.dgxingyoujia.com/ as plain HTML, CSS and vanilla JavaScript, plus one PHP endpoint for the
inquiry form.

No framework, no bundler, no runtime CDN, no cookies, no analytics. Every page is a file you can open,
diff and ship.

**Contents**

1. [At a glance](#1-at-a-glance)
2. [Repository and branches](#2-repository-and-branches)
3. [Features](#3-features)
4. [Page inventory](#4-page-inventory)
5. [How it was built](#5-how-it-was-built)
6. [Regenerating content (tooling)](#6-regenerating-content-tooling)
7. [Verification](#7-verification)
8. [Run, configure, deploy](#8-run-configure-deploy)
9. [Known limits](#9-known-limits)
10. [Feature parity with the reference](#10-feature-parity-with-the-reference)
11. [Performance and structured data](#11-performance-and-structured-data)
12. [中文说明](#中文说明)

---

## 1. At a glance

| Item | Value |
|---|---|
| Languages | English (`/`) and Simplified Chinese (`zh/`), same filenames |
| Pages | **280** — 163 English + 117 Chinese (each tree counts its 404 page) |
| Products | **40** detail pages in 4 families (10 / 11 / 12 / 7) + 4 category landings |
| Articles | 84 English, 37 Chinese |
| Site search | client-side index: 154 English entries, 101 Chinese entries |
| Styling | `assets/css/site.css` (one file, tokens at the top) + `assets/css/zh.css` |
| Scripts | `site.js`, `news.js`, `search.js`, `search-index.js`, `zh-search.js`, `zh-search-index.js` |
| Backend | `contact.php` (PHP 7.4+, verified on 8.3.37), JSON responses |
| Repository | git, 3 branches, 664 tracked files, 27 MB — [GitHub (public)](https://github.com/Dingjinjin-chihiro/xingyoujia-website) |
| Verified | 280 pages · 18,224 internal links · 3,398 asset references · 0 broken (278 public URLs in the sitemap) |
| Weight | 22.8 MB of images (was 52.2 MB); mobile image payload 2.3 MB on the blog index, 0.6 MB on the home page |

---

## 2. Repository and branches

The repository holds two navigation variants of the same site; a third branch on top of `nav-capabilities`
carries the performance and structured-data work (section 11), the company gallery and the twelve city
pages (3.3, 3.14). Apart from navigation, the gallery and those city pages, the branches are identical.

| Branch | Header / drawer navigation |
|---|---|
| `main` | The reference site's navigation: Home / About Us / **Product** / **Application** / Blog / Contact Us (中文：首页 / 关于我们 / 产品中心 / 应用领域 / 新闻动态 / 联系我们) |
| `nav-capabilities` | The navigation originally requested: Home / About Us / **Services** / **Capabilities** / **Industries** / Contact (中文：首页 / 关于我们 / 服务 / 能力 / 产业 / 联系方式) |
| `nav-capabilities-upgrade` | Same navigation as `nav-capabilities`, plus the company gallery, the twelve city pages and the image, loading-hint and JSON-LD work of sections 11 and 3.14 |

On `nav-capabilities` the links resolve as Services → `products.html`, Capabilities →
`advantage.html`, Industries → `application.html`, Contact → `contact.html`; the active
state follows the filename (index; about/equipment/certificate/partner; products/p-*; advantage;
application/app-*; contact/inquiry). Only the header list, the drawer list and that mapping differ — the
diff is 252 files, 1,959 insertions, 929 deletions, no content change.

    git checkout main                    # reference navigation
    git checkout nav-capabilities        # Services / Capabilities / Industries navigation
    git checkout nav-capabilities-upgrade # that navigation + performance work

The rewrite script is `tools/nav-variant.mjs` (idempotent; run it only on the
`nav-capabilities` branch). The footer is deliberately *not* treated as navigation — it is a content
map (About Us / Product / Application / Blog columns) and stays the same on both branches.

**Remote**

The repository is published on GitHub:

| Item | Value |
|---|---|
| URL | https://github.com/Dingjinjin-chihiro/xingyoujia-website |
| Visibility | **public** |
| Branches | `main` (reference navigation), `nav-capabilities` and `nav-capabilities-upgrade` |
| Contents | 664 tracked files, ~27 MB, largest file 346 KB |
| Description / homepage | bilingual site, 280 pages · https://www.dgxingyoujia.com/ |
| Topics | `cnc-machining` `manufacturing` `static-site` `bilingual` `seo` `html-css-javascript` |

    git clone https://github.com/Dingjinjin-chihiro/xingyoujia-website.git
    cd xingyoujia-website
    git checkout nav-capabilities         # only if you want the other navigation
    git checkout nav-capabilities-upgrade # … plus the performance work

**Pushing from the build machine.** Two things are already configured in this clone, so `git push` runs
without any prompt:

1. **Proxy** — direct HTTPS to github.com is blocked on this network (curl times out, git reports
   `Connection was reset`); port 7897 works and is set repo-locally:
   `git config http.proxy http://127.0.0.1:7897`.
2. **Credentials** — the GitHub CLI token is handed to git directly, so the Git Credential Manager dialog
   never opens: `git config credential.https://github.com.helper '!gh auth git-credential'`, set in this
   clone and in `~/.gitconfig` for every GitHub remote. The token lives in the CLI keyring with the
   `repo`, `workflow` and `gist` scopes.

Verified with interactivity switched off — `GIT_TERMINAL_PROMPT=0 git push` and `git ls-remote` both
succeed. The only remaining manual step is `gh auth login` again if the token is ever revoked.

**GitHub Pages** is not enabled: the site is static except the inquiry form, so Pages would serve every page
but the form would fall back to the `mailto:` link (see 8.3). Use PHP hosting for the full behaviour.


---

## 3. Features

### 3.1 Shared shell — on every one of the 280 pages

- **Header**: logo, six-item navigation with active state, keyword search that submits to
  `products.html?q=`, and a language menu (`English ▾` / `语言 ▾`). Sticky on scroll.
- **Mobile drawer**: full-height panel, six links, "Send inquiry" button, closes on Esc / backdrop /
  link, body scroll locked while open.
- **Breadcrumbs** under the page banner, matching the site hierarchy.
- **Footer**: four link columns, contact block (phone, e-mail, address, socials), legal line, privacy /
  sitemap / support links.
- **WhatsApp floating button** with the real number (+86 139 2280 5209).
- **Skip link**, semantic landmarks, one `<h1>` per page, unique `<title>` and meta description.
- **SEO head**: canonical, Open Graph + Twitter card, `hreflang` alternates (en / zh-CN / x-default).
- **Cache-busted assets**: `site.css?v=22` (English) and `?v=24` (Chinese) — see 8.5.

### 3.2 Home page

- Three-slide hero (6 s autoplay, dots, pauses for `prefers-reduced-motion`), each slide with its own
  headline and product bubbles; the red "VIEW DETAILS" control is real HTML over the photo.
- Product strip: 8 cards with the family tabs above them.
- "About us" dark band, then the four counters (1999 founded / 4500+ m² / 100+ employees / 100+
  production equipment).
- Application block with a tabbed image switcher (Aerospace, Car, Medicine, Automation, Family, Robot).
- Four core advantages, latest three articles, contact band with the RFQ form, partner logo wall.

### 3.3 Company pages

- **Company profile** (`about.html`): profile, main equipment counts, quality control, export
  qualifications, counters, "Capacities by process" table (process / equipment / monthly capacity /
  typical tolerance), certifications preview, workshop photos, nine team-building photos.
- **Workshop equipment** (`equipment.html`): 22 captioned photos (15 workshop + 7 laboratory).
- **Company gallery** (`gallery.html`): all 59 photographs from the original album — 6 workshop, 16 quality
  control, 9 certificates, 19 team and 9 customer photos — with a category filter, captions, and a
  keyboard-driven lightbox (arrows, Esc, focus returns to the card).
- **Qualifications and patents** (`certificate.html`): ISO 9001, RoHS, invention patent, trademark.
- **Partners** (`partner.html`): logo wall + customer visits.
- **Core advantages** (`advantage.html`): four long-form blocks.
- **Privacy** (`privacy.html`) and a real **404** page with navigation back into the site.

### 3.4 Products

- **Product centre** (`products.html`): 40 cards, family tabs with live counts (All 40, CNC machined
  parts 10, Pressing accessories 11, CNC lathe accessories 12, Automatic Lathe Accessories 7), keyword
  filter, empty state. Filtering is URL-driven: `?cat=` (family) and `?q=` (keyword), so a filtered
  view can be linked, bookmarked and shared; the tab click rewrites the query string with
  `history.replaceState` instead of reloading.
- **Four family landings**: `products-cnc-machined-parts.html`, `products-pressing-accessories.html`,
  `products-cnc-lathe-accessories.html`, `products-automatic-lathe-accessories.html` — banner, family
  tabs, one-paragraph family description, full card grid, quote CTA.
- **40 product pages** (`p-<name>.html`): large photo, category link, five quick spec lines
  (specification, material, process, note, part name), "Request a quote" (prefills the inquiry form with
  the part name via `?part=`) and a WhatsApp link, then the long description, the full specification
  table (machine type, item number, precision, material, max diameter/length, tolerance, surface
  roughness, prototyping and production lead time, annual capacity), and four related products.
- **Specification coverage**: the 19 tables that exist on the reference site are reproduced row for row;
  the other 21 pages get a table assembled from that page's own text, with tolerance, finish and lead
  time stated as "made to drawing". Nothing is invented.
- **The four parts the reference publishes without any specification** (Bracket, Fan bracket nut,
  Computer Stand, Spring glass bead) get an honest made-to-drawing page: process family, material range,
  typical tolerance band, finish, lead time, plant capacity, and a note that size and finish are quoted
  from the drawing.

### 3.5 Applications

Six industry pages plus an overview: Aerospace, Automotive, Medical, Automation, Household, Robot
(the Chinese site adds Energy & Power, which exists only on the Chinese reference site). Each page covers
the parts made for that industry, the materials used and the documents supplied (material certificates,
FAI, PPAP, RoHS/REACH).

### 3.6 Blog / news

- **Index** (`blog.html`): 84 cards, 12 at a time with a "Load more" button, tabs All (84) /
  Knowledge (84) / Company News (3) / Industry News (5) driven by `?cat=`; the tab and the button
  work together (load more inside a filter keeps the filter).
- **Article pages** (`news-<id>.html`): date, category, lead photo (capped height, cropped, never a
  1,000 px-tall image), body text, a "Have a part that matches this article?" strip, "More reading" row,
  and a link back to the category.
- The Chinese site carries the 37 articles that exist in Chinese; the 81 English-only articles link back
  to `zh/blog.html` from the language menu instead of 404-ing.

### 3.7 Tags and site search

- **Tags** (`tags.html`): 11 topic tags, each wired to a site-search query.
- **Search** (`search.html`): client-side over a pre-built JSON index (154 English entries, 101 Chinese),
  multi-word AND matching, title matches ranked above description matches, result count, highlighted
  query, empty state with suggestions, and `?q=` deep links.
- Search covers products, articles and company pages — not just the blog.

### 3.8 Inquiry form and contact

- Fields: name, company, e-mail, phone/WhatsApp, country, estimated quantity, process, material,
  project details, consent note. Process and material are selects with real options (CNC milling,
  CNC turning, automatic lathe, pressing/stamping, grinding, assembly; 6061-T6, 7075, 304, 316L, carbon
  steel, brass/copper, engineering plastics).
- Client-side validation with inline messages and focus on the first invalid field; the form never
  navigates away.
- `fetch()` POST to `contact.php` with JSON; success, validation error and network error each have
  their own message, all translatable per page via `data-msg-*` attributes (that is how the Chinese form
  speaks Chinese).
- **Static-hosting fallback**: when `contact.php` is absent or the request fails, the error message
  contains a live `mailto:ceolu@xingyoujia.cn` link and the WhatsApp number — the form degrades to a
  mail client instead of a dead end.
- Server side: honeypot field `_honey` (silently accepted, never mailed), field trimming and length
  limits, `FILTER_VALIDATE_EMAIL`, header-injection blocking, 64 KB body cap, JSON responses,
  `mail()` delivery with the reason logged on failure.
- Contact page also carries address, phone, WhatsApp, e-mail, working hours, process steps, a
  schematic location card whose links open AMap, Baidu Maps or Tencent Maps in a new tab (Google
  Maps is blocked in mainland China and is not used anywhere on the site) and an FAQ.

### 3.9 Chinese site and the language switch

- `zh/` mirrors the English tree file for file, so switching language is a path swap — no JavaScript,
  no redirect, no cookie, no duplicate build.
- The header menu links to the twin page; where no twin exists it falls back to `zh/blog.html` (and to
  `index.html` the other way), so the switch never 404s.
- All 68 English pages that have a Chinese twin carry `hreflang` alternates in `<head>`, and
  `sitemap.xml` repeats them for all 250 public URLs.
- Chinese pages use a CJK font stack (Noto Sans SC / PingFang SC / Microsoft YaHei) and a small add-on
  stylesheet; layout, components and behaviour are shared with the English site.
- Chinese content keeps the reference's own wording: product tables use the Chinese column names, the
  article text is the original Chinese, and repeated boilerplate (公司简介, 服务目标, 联系方式,
  上一页/下一页, paragraphs copied between articles) is stripped.

### 3.10 SEO, metadata and crawling

- Unique `<title>`, meta description, canonical and Open Graph/Twitter tags on every page.
- `hreflang` en / zh-CN / x-default between twins.
- `sitemap.xml`: 278 URLs (162 English + 116 Chinese, 404 pages excluded) with alternates.
- `robots.txt` allowing everything and pointing at the sitemap.
- Human-readable URLs (`p-Pulley.html` rather than `products_detail/40.html`).
- Breadcrumb trail on every inner page; descriptive `alt` text from the reference where it existed.

### 3.11 Accessibility

- Skip link, landmarks, one `<h1>` per page, logical heading order.
- `aria-label` on icon-only controls, `aria-current` on the active nav item, `role="status"` +
  `aria-live` on form feedback, `aria-hidden` on decorative SVGs.
- Visible focus styles; the drawer is keyboard operable and closes on Esc.
- Every one of the 2,320 `<img>` elements carries an `alt` attribute (645 are `alt=""` for
  decorative repeats); no image is missing the attribute.
- `prefers-reduced-motion` disables transitions, animations and the hero autoplay.

### 3.12 Performance and privacy

- No third-party requests at page load: fonts are system fonts, icons are inline SVG, the map only loads
  when clicked.
- Responsive images: `srcset` with 800 px WebP variants and per-context `sizes`, `loading="lazy"` below
  the fold, `decoding="async"` everywhere, real dimensions on cards to avoid layout shift.
- The hero image is preloaded with `fetchpriority="high"`; phones get a 47 KB WebP instead of a 208 KB JPEG.
- One CSS file, one small JS file per concern, no framework payload.
- Speculation rules prefetch the next page on hover and prerender it on pointer-down, so internal
  navigation is usually instant (section 8.7).
- Off-screen cards skip layout and paint (`content-visibility: auto`), and a cross-document view
  transition fades between pages where the browser supports it.
- No cookies, no analytics, no tracking pixels.

### 3.13 Responsive behaviour

- Breakpoints at 1200 / 980 / 900 / 700 / 640 px.
- Below 980 px the navigation collapses into the drawer, the hero shortens, the WhatsApp float becomes
  an icon.
- Tables never force the page sideways: every table sits in a `.table-scroll` wrapper that scrolls
  inside itself on phones.
- Verified at 390 px on every page type: `scrollWidth` equals the viewport width (no horizontal
  overflow), including the 40 product pages and the 84 articles.

### 3.14 City landing pages

Twelve city pages plus an index, in both languages: `cities.html` and `city-<slug>.html` for Shenzhen,
Guangzhou, Foshan, Zhongshan, Huizhou, Dongguan (Pearl River Delta), Suzhou, Kunshan, Ningbo, Hangzhou,
Shanghai and Qingdao (Yangtze Delta and Shandong), mirrored under `zh/`.

- **Written per city, not stamped from one template.** Each page carries the industrial clusters it serves
  (consumer electronics, drones and medical for Shenzhen; automotive, lighting and stage audio for
  Guangzhou; home appliances and ceramics machinery for Foshan, …), five parts the plant already makes for
  that kind of work with the reason each fits, a process / capacity table with tolerances and batch ranges,
  the delivery lane ("from Fenggang to <city>"), and three questions buyers in that city actually ask.
- **Nothing copied from the reference’s city pages.** Its 403 `cstlist` URLs are the product grid with the
  city name prefixed; the copy here was written from the plant’s process knowledge (5.7).
- **Cross-linked.** Every city page lists the index and the other eleven cities; the index states that a
  city is published only where the plant actually ships.
- **Structured data.** `Service` with `areaServed` plus `FAQPage` per city, `ItemList` on the index (11.3).
- **Content lives in data.** One JSON file per city under `C:/PROJ/tools/cities-data/`, so adding a city is a
  data edit plus a rerun of `cities-build.mjs`.

---

## 4. Page inventory

| Group | English | Chinese | Notes |
|---|---:|---:|---|
| Home | 1 | 1 | `index.html` |
| Company | 6 | 6 | about, equipment, gallery, certificate, partner, advantage |
| Applications | 6 + 1 index | 7 + 1 index | Chinese adds `app-energy.html` |
| Products index | 1 | 1 | `products.html` |
| Product families | 4 | 4 | 10 / 11 / 12 / 7 items |
| Product detail | 40 | 40 | `p-<name>.html` |
| Blog index | 1 | 1 | `blog.html` |
| Articles | 84 | 37 | `news-<id>.html` |
| Tags + search | 2 | 2 | `tags.html`, `search.html` |
| Contact + inquiry | 2 | 2 | |
| Cities | 1 + 12 | 1 + 12 | `cities.html` + `city-<slug>.html` |
| Privacy + 404 | 2 | 2 | |
| **Total** | **163** | **117** | **280** |

`assets/images/` holds 371 image files: production photos, product shots, certificates, partner logos,
team photos, Chinese article images and the 800 px WebP derivatives.

---

## 5. How it was built

### 5.1 Source audit first

Before writing pages, the reference site was inventoried: `sitemap.xml` has 211 URLs, but most of the
non-product ones are platform template shells. Stripping tags and scripts from those pages leaves 490–520
characters — navigation and footer only. Measured against that, the reference's real content is:

- 48 product URLs → **40 unique products** (8 duplicates), 4 of them published with a name and a photo
  and no specification at all;
- 37 news articles (Chinese), 84 in the English tree;
- 6 industry pages, ~12 company pages, 60 team/activity photos, 6 tag pages.

The template shells (`Prototype`, `faq`, `Capability`, `History`, `Video`,
`download_list`, `DigitalCard`, `AISearch`, `globalSearch`, `Atlas_list`) were
deliberately not cloned — they carry no content and would have shipped 120 dead pages. Everything with
real content was cloned.

### 5.2 English site

- Structure, copy and photography taken from the reference; the English that the reference serves is
  machine-translated, so it was rewritten as idiomatic B2B English instead of copied.
- Product specifications were transcribed row by row into real HTML tables (no screenshots, no PDFs).
- B2B sections the reference hides in template pages were rebuilt as real content: export
  qualifications, capacity by process, application materials/documents, FAQ.
- Client-side search, tags, category landings, sitemap and 404 were added because a 40-product,
  84-article site needs them to be navigable.

### 5.3 Chinese site

Generated from the reference's own Chinese pages (product tables, article text, company copy) into
`zh/` with the same filenames, so the two trees stay in lockstep. Chinese article images were pulled
from the reference CDN; the CDN's 16 KB placeholder images were detected by file size and replaced with
real local photos instead of shipping grey boxes.

### 5.4 The four published-without-specification parts

Bracket, Fan bracket nut, Computer Stand and Spring glass bead exist on the reference as a name plus one
photo. They were added anyway (both languages, both branches) with a page that states the part is made to
drawing: process family, material range, typical tolerance band, finish, lead time and plant capacity,
plus a note that dimensions are quoted from the customer's drawing. No dimensions were invented.

### 5.5 Content rules

- **Copied**: company facts, addresses, phone numbers, certifications, product photos, certificates,
  workshop and team photos, partner logos.
- **Transcribed**: the 19 specification tables that exist on the reference.
- **Rewritten**: English copy (was machine-translated on the reference), section intros where the source
  had none.
- **Dropped**: platform template pages, duplicated product URLs, boilerplate repeated on every page,
  crawler artefacts (navigation text scraped into article bodies).

### 5.6 Bugs found and fixed during QA

These were real defects caught by crawling and by browser passes, not hypotheticals:

1. 84 article pages carried an inline `grid-template-columns:repeat(3,1fr)` that overrode the
   responsive rule — removed; article pages stopped overflowing at 390 px.
2. Article lead images had inline `width:100%` and rendered ~1,100 px tall — replaced with a capped
   `.article-hero` class (520 px desktop / 320 px phone).
3. The CTA strip inside articles had inline `padding:0` and clipped its heading on phones — given a
   column layout below 900 px.
4. 22 tables in 21 pages overflowed the viewport (e.g. the about-page capacity table at 427 px in a
   390 px window) — wrapped in `.table-scroll`, plus a 40 px figure margin removed.
5. Three article pages had duplicate titles — dates appended.
6. Product tab links pointed at `products.html?cat=…` instead of the four static family landings —
   re-pointed on the home page and the product centre.
7. Old `blog-1/2/3.html` pages were superseded by `blog.html` — archived out of the tree rather
   than left as orphans.
8. Static hosting left the form with no endpoint — added the `mailto:` fallback so the visitor is never
   stuck.
9. Python's `http.server` sends no cache headers, so browsers kept old CSS/JS — every asset URL now
   carries a version query, bumped on each edit.
10. At 390 px the product grids and the home-page advantage cards pushed the page 330–434 px wider than
    the window: a grid item defaults to `min-width:auto`, so a photo wider than its `1fr` track blew the
    track out. `.grid-products>*` and `.adv-grid>*` now take `min-width:0`, and the advantage cards drop
    to one column below 640 px. Every page template measures 0 px overflow at 390 px now.

### 5.7 The city pages were written, not copied

The reference links 403 city URLs (`/cy/lst/cstlist/<slug>.html`). Fetching one shows the product grid with
the city name prefixed — no city-specific prose, no industries, no logistics, no local FAQ. Cloning 403 pages
of near-duplicate text would have produced exactly the thin doorway set this rebuild was meant to avoid.

So those pages were left out of the earlier branches and are written here instead. Each one answers what a
buyer in that city cannot learn from the product catalogue: which local industries the plant already
supplies, which of its parts fit that work, the tolerances and batch sizes those industries order, how a
sample reaches that city from Fenggang, and the three questions buyers there ask. The set was kept to
twelve cities with a plausible buying cluster rather than a 403-page matrix, the index says so explicitly,
and the reference’s `cscity` URLs are not mirrored.

---

## 6. Regenerating content (tooling)

The generators live outside the repository, in `C:/PROJ/tools/`, and read the normalised source data in
`C:/PROJ/_probe/` (`prod-norm.json`, `zh-products-raw.json`, `zh-news-raw.json`,
`zh-news-dates.json`). They write into `C:/PROJ/site/`.

| Script | What it does |
|---|---|
| `zh-build.mjs` | Builds the 103 Chinese content pages (the gallery page comes from `gallery-build.mjs`), downloads Chinese article images, skips CDN placeholders |
| `zh-data.mjs` | Loads and translates the source data (spec labels/values, boilerplate filtering) |
| `zh-lib.mjs` | Chinese page shell: head, nav, drawer, footer, language menu, CTA, cache-bust constant `V` |
| `zh-pages-core.mjs` | Chinese company / industry / contact / inquiry / tags / search / 404 / blog pages |
| `zh-pages-products.mjs` | Chinese product index, family landings, product pages |
| `zh-search.mjs` | Rebuilds `assets/js/zh-search-index.js` (101 entries) |
| `stub-products.mjs` | Adds the four made-to-drawing parts: photos, data records, English pages, cards, tabs, search entries |
| `nav-variant.mjs` | Rewrites header + drawer navigation to the Services/Capabilities/Industries variant |
| `sitemap.mjs` | Rebuilds `sitemap.xml` with `hreflang` alternates (278 URLs) |
| `gallery-build.mjs` | Builds `gallery.html` / `zh/gallery.html` from the 59 crawled album photos: shell from the equipment page, WebP variants, inline filter + lightbox, JSON-LD |
| `add-gallery-links.mjs` | Adds the gallery link to every footer (and the five About side-navs), sitemap and both search indexes |
| `cities-build.mjs` | Builds `cities.html` and the 12 `city-<slug>.html` pages in both languages from `tools/cities-data/*.json` |
| `add-cities-links.mjs` | Adds the "Cities we serve" footer link to every page and the 13 city entries to both search indexes |
| `fix-lang.mjs` | Repoints the language menu on all 280 pages: to the twin page where it exists, otherwise to the Chinese blog index (`zh/blog.html`) or `zh/index.html`, so no language link 404s |
| `linkcheck.mjs` | Crawls every page, resolves every `href`/`src`, reports broken links, missing titles/descriptions/H1 |
| `altcheck.mjs` | Separates "missing alt attribute" from "empty alt", so decorative images are not false positives |
| `statcheck.mjs` | Per-language page / link / asset counts |
| `redirects-build.py` | Maps every old reference URL (210 zh + 393 en) to the closest page here and writes `redirects.json` |
| `redirects-emit.py` | Writes `.htaccess` and `deploy/nginx-*.conf`; aborts if any target file is missing |
| `redirects-check.py` | Replays all 603 rules through the parsed `.htaccess`, checks targets, second hops, and that no new page is captured |
| `modernize.mjs` | Idempotently inserts the `<!-- modern:head -->` block (speculation rules, view-transition meta, theme-color) into every page; snippet lives in `tools/snippets/modern-head.html` |
| `append-modern-css.mjs` | Appends the `/* modern:css */` block once: view transitions, `text-wrap`, `content-visibility`, `:focus-visible` |
| `add-soft-nav.mjs` | Marks the product tab bars with `data-soft-nav` and loads `soft-nav.js` after `site.js` on the ten product index pages — idempotent |
| `add-soft-nav-app.mjs` | Same for the six industry pages (`app-*.html`), whose strip lists the other industries — idempotent |
| `fix-softnav-app.mjs` | One-off: replaced the duplicated `site.js` tag the first patch run left on the industry pages with the `soft-nav.js` tag |
| `bump-js-version.mjs` | Normalises every `site.js?v=` reference to one value (`26`) so the drifted 21/22/23/24 query strings stop diverging |
| `normalize-product-cats.mjs` | Rewrites product `data-cat` values from display names to slugs (`Pressing accessories` → `pressing-accessories`) across the tree; idempotent |
| `fix-product-counts.mjs` | One-off: corrects the two `<h2>` product counts that disagreed with the cards below them |

Order after a data change:

    node C:/PROJ/tools/zh-build.mjs
    node C:/PROJ/tools/zh-search.mjs
    node C:/PROJ/tools/cities-build.mjs
    node C:/PROJ/tools/add-cities-links.mjs
    node C:/PROJ/tools/fix-lang.mjs
    node C:/PROJ/tools/sitemap.mjs
    node C:/PROJ/tools/linkcheck.mjs     # expect "broken 0"
    node C:/PROJ/tools/statcheck.mjs
    python C:/PROJ/tools/redirects-build.py
    python C:/PROJ/tools/redirects-emit.py
    python C:/PROJ/tools/redirects-check.py   # expect "rules failing 0 ... new files captured 0"
    node C:/PROJ/tools/modernize.mjs          # after any new page; idempotent
    node C:/PROJ/tools/append-modern-css.mjs  # only if site.css was rebuilt from scratch

The English tree has no generator — it is edited directly, and `stub-products.mjs` is the only script
that touches it.

---

## 7. Verification

Every number below is reproducible with the scripts in section 6.

| Check | Result |
|---|---|
| Pages crawled | 280 (163 EN + 117 zh) |
| Internal links | **18,224** — 0 broken |
| Asset references (CSS, JS, images, PHP) | **3,398** — 0 missing |
| `<img>` elements | 2,320 — 0 without an `alt` attribute (645 are `alt=""`, decorative) |
| `<title>` / meta description / `<h1>` | present on every page (0 empty) |
| Per language | EN 163 pages / 10,904 links / 1,955 assets — zh 117 / 7,320 / 1,443 |
| Sitemap | 278 URLs with `hreflang` alternates |
| Search index | 154 English entries, 101 Chinese entries |
| Product coverage | 40 / 40 pages carry a specification block (material, process, tolerance) |
| Structured data | JSON-LD on 250 pages; every block parses as valid JSON |
| Responsive images | 1,696 `srcset` references, 0 missing files |
| Mobile (390 px) | every page type: `scrollWidth` = viewport width, no horizontal overflow |
| Old reference URLs | **603** (210 zh + 393 en) — all 301 to an existing page; 0 second hops, 0 new-site URLs captured |
| Redirects on a real server | Apache 2.4.71 (`mod_rewrite` + `.htaccess`) and nginx 1.27.4: **603/603** return 301 → 200 |
| Language switch | tested both directions; an English-only article lands on `zh/blog.html`, not a 404 |
| Inquiry endpoint | 405 / 422 / 413 / 500 branches and successful delivery verified on PHP 8.3.37 |
| Modern platform features | speculation rules + view transitions on **280 / 280** pages, `content-visibility` on the card grids; no console errors on the pages checked (home, gallery) |
| Compression and cache headers | verified on Apache 2.4.71 and nginx 1.27.4: `site.css` 27,505 → **6,756 B** (−75 %), assets `immutable` 1 y, HTML `no-cache`, plus `nosniff` / `Referrer-Policy` / `Permissions-Policy` / HSTS |

Browser checks (Chromium, 1440 px and 390 px): home, about, products, product detail, family landing,
application, article, blog index, tags, search, contact, inquiry, 404, plus the four new product pages in
both languages — drawer opens, hero slider runs, tabs filter, "Load more" grows the list, search returns
ranked results and a proper empty state, the inquiry form validates inline and falls back to `mailto:`. The gallery and the thirteen city pages were
checked the same way: 1440 px and 390 px, no horizontal overflow, FAQ blocks toggle, every sibling link
resolves, and the language switch lands on the twin page.

**Inquiry endpoint, tested end to end** on PHP 8.3.37 with the built-in server and a local SMTP capture
in place of a live MTA: `GET` → 405; empty name or message, or an invalid email → 422 with per-field
messages; an address carrying CRLF → 422 (no header injection); the honeypot returns 200 and sends
nothing; a valid JSON inquiry and a form-encoded one both return 200 and arrive as
`[RFQ] Controller housing - Wei Zhang` with `Reply-To` set to the customer; a Chinese name, part and
message survive the base64 subject and UTF-8 body intact; a 60 KB inquiry is accepted, a 70 KB one is
refused with 413; with the SMTP port closed the endpoint returns 500 and writes `[RFQ] mail() failed …`
to the PHP error log. What is still untested is the host's own `mail()` path and inbox deliverability
(SPF/DKIM), which only a real deployment can show.

---

## 8. Run, configure, deploy

### 8.1 Static preview

    cd site
    python -m http.server 8790
    # http://127.0.0.1:8790/index.html

### 8.2 Preview with a working form

    cd site
    php -S 127.0.0.1:8790

`contact.php` sends through `mail()`, so the PHP process needs a local MTA or SMTP settings in `php.ini`
(`SMTP`, `smtp_port`, `sendmail_from`). To test without sending real mail, point those at a throwaway
SMTP sink on 127.0.0.1 and read what it captures.

PHP buffers request bodies above roughly 16 KB in its temp directory: if `sys_temp_dir` /
`upload_tmp_dir` is not writable the body is discarded ("POST data can't be buffered") and the form
answers 422 — check that directory when a long inquiry fails while a short one succeeds.

### 8.3 Configure the form

Edit the constants at the top of `contact.php`:

    const RECIPIENT      = 'ceolu@xingyoujia.cn';   // where inquiries are delivered
    const FROM_ADDRESS   = 'website@xingyoujia.cn'; // must be a mailbox on your own domain
    const SUBJECT_PREFIX = '[RFQ] ';

`mail()` needs a working local MTA; on hosts that require authenticated SMTP, replace the `mail()` call
with PHPMailer (or the provider's API) and keep the same JSON responses. If delivery fails the endpoint
returns HTTP 500 with a JSON error and writes the reason to the PHP error log.

### 8.4 Deploy

1. Upload the contents of `site/` to the web root (Apache or Nginx, PHP 7.4+).
2. Replace the placeholder domain in `sitemap.xml` and `robots.txt` with the live domain.
3. Publish SPF and DKIM records, otherwise inquiries land in spam.
4. Enable HTTPS and gzip/brotli; the site also runs on a purely static host (the form then degrades to
   the `mailto:` fallback).
5. Make sure PHP's temp directory is writable (`sys_temp_dir` / `upload_tmp_dir`); bodies over ~16 KB are
   buffered there, and a read-only directory turns long inquiries into a misleading 422.
6. Send one real inquiry after the DNS and SPF/DKIM records are live, then check it in the inbox.

### 8.5 Asset versioning

Every page links `assets/css/site.css?v=22` (English) and `?v=24` (Chinese, `const V` in
`tools/zh-lib.mjs`) plus the scripts with the same query. After editing `site.css` or `site.js`,
bump that number in every page — otherwise browsers keep serving the old file. This is not optional
any more: `deploy/*-headers.conf` mark CSS and JS `immutable` for a year, so the query string is the
only thing that can invalidate them. `tools/bump-css-version.mjs` rewrites the two numbers across all
280 pages.

### 8.6 Old-URL redirects

Every URL the reference site published — 210 Chinese, 393 English — answers with a 301 to the closest page
here. `redirects.json` is the source of truth; `.htaccess` (Apache) and `deploy/nginx-en.conf` /
`deploy/nginx-zh.conf` (nginx) are generated from it by `tools/redirects-emit.py`.

**Apache.** Copy `.htaccess` to the directory that holds `index.html`, enable `mod_rewrite` and set
`AllowOverride FileInfo` (or `All`) on that directory. One file serves both hosts: the English block is
guarded by `RewriteCond %{HTTP_HOST} ^en\.` and the Chinese block by its negation.

**nginx.** Paste the body of `deploy/nginx-zh.conf` into the `www.` `server { }` block and
`deploy/nginx-en.conf` into the `en.` block (after `server_name`). The snippets carry no host test of
their own.

How the targets were chosen:

| Old URL | Goes to |
|---|---|
| `News-Detail/*`, `Blog/*`, `aboutUs/*` with a headline | the page here with the same headline (exact normalised `<h1>` match) |
| `products_detail/<id>.html` | the same product, matched by name, then URL-slug tokens, then the old `<title>`, then the family keyword |
| `Atlas_Detail/*` | `gallery.html` / `zh/gallery.html` |
| `tagdetail/*`, `taglist.html` | `tags.html` / `zh/tags.html` |
| `faq*`, `download_list.html` | the contact page |
| `/lang/<code>/` and `/lang/<code>/news/` | home and blog |
| `/cy/lst/cstlist/<slug>.html` | `city-<slug>.html` |
| anything left | the products index (never the home page) |

Query strings survive the hop (301 keeps them), and the mapping is path-only.

**Windows / case-insensitive hosts.** Apache canonicalises the request to the on-disk name, so `/Contact.html`
reaches the rewrite as `contact.html` and a case-sensitive pattern misses. The ten rules whose old URL
collides with an existing file therefore carry `[NC]` plus `RewriteCond %{REQUEST_URI} [A-Z]`, so the
new lowercase URLs are never redirected.

**Verified:** all 603 rules were replayed against Apache 2.4.71 (`mod_rewrite`, `.htaccess`, both `Host`
values) and nginx 1.27.4 (two `server` blocks): 603/603 returned 301 to the expected path and then 200,
with 0 second hops and 0 redirects on any URL of this site.

### 8.7 Modern platform features

Every page carries the same small block at the end of `<head>` (marker `<!-- modern:head -->`, written by
`tools/modernize.mjs`, which is idempotent — re-run it after adding pages):

- **Speculation Rules** — `moderate` prefetch on hover, `conservative` prerender on pointer-down.
  Links carrying a query string (`?cat=…`, `?v=…`), `contact.php` and anything marked
  `data-no-prefetch` are excluded, so the form and the filtered lists are never pre-rendered.
- **Cross-document view transitions** — `<meta name="view-transition" content="same-origin">` plus
  `@view-transition { navigation: auto; }` in `site.css`. Browsers without support simply navigate as
  before; `prefers-reduced-motion: reduce` switches the cross-fade off.
- **`theme-color`** (`#1d2087`) and **`color-scheme: light`** for the mobile browser chrome.

`site.css` (marker `/* modern:css */`) adds, all as progressive enhancement:

| Feature | Applied to | Fallback |
|---|---|---|
| `text-wrap: balance` / `pretty` | headings / paragraphs, lists, `dd` | normal wrapping |
| `content-visibility: auto` + `contain-intrinsic-size: auto 340px` | children of `.grid-products`, `.grid-blog`, `.gallery`, `.album-grid`, `.cert-grid`, `.adv-grid` | normal layout, nothing hidden |
| `:focus-visible` ring, `::selection` in brand indigo | keyboard users, text selection | browser defaults |

**Server configuration.** Two snippets ship the transport-level half of this:

- `deploy/nginx-headers.conf` — paste inside the `server { }` block, after the 301 rules of
  `deploy/nginx-en.conf` / `deploy/nginx-zh.conf`. gzip on text assets, `expires 1y` for CSS/JS/images,
  `no-cache` for HTML, and `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, HSTS.
- `deploy/apache-headers.conf` — the same for Apache; `tools/redirects-emit.py` appends it to
  `.htaccess` automatically, so it survives regeneration. It needs `mod_deflate`, `mod_expires` and
  `mod_headers` loaded (`mod_rewrite` is already required for the redirects).

Measured locally: Apache 2.4.71 on port 8811 and nginx 1.27.4 on port 8799 both returned
`Content-Encoding: gzip` for `site.css` (27,505 → 6,756 bytes, −75 %), `Cache-Control: public,
max-age=31536000, immutable` for assets, `Cache-Control: no-cache` for HTML, and the four security
headers. HSTS is only meaningful over HTTPS — the Apache rule is gated on `env=HTTPS`.

**What is deliberately not here:** a service worker (the pages are static and 280 pages of precache is
worse than the network), a framework, a general client-side router (only the product tab bar swaps content
in place — section 8.8), and a CSP (the pages inline JSON-LD and a few `style` attributes, so a strict
policy would need nonces generated per page).

### 8.8 Tab navigation: switch without reloading

Three strips used to behave like links to a fresh document, which threw the reader back to the top of the
page: the product family bar (five English + five Chinese index pages), the blog category bar
(`blog.html`) and the industry bar (`app-*.html`). The jump was inherited, not invented here — the
reference site really did give every category its own page (`/products-list/2.html`, `/Blog/2.html`,
section 10) — so this rebuild keeps the URLs but drops the reload.

The five product index pages (`products.html`, `products-cnc-machined-parts.html`,
`products-pressing-accessories.html`, `products-cnc-lathe-accessories.html`,
`products-automatic-lathe-accessories.html`, plus the five `zh/` twins) share a tab bar.
`assets/js/soft-nav.js` (loaded right after `site.js`) swaps the tab content in place:

- `fetch()` the target page, parse it with `DOMParser`, replace `<main id="main">` and the
  page-specific `<head>` nodes (title, description, canonical, hreflang, Open Graph, JSON-LD).
- `history.pushState` keeps the address bar honest; `popstate` swaps back, so Back/Forward work.
- The scroll position is restored explicitly, so the reader stays where they were; keyboard activation
  moves focus to the new `<h1>` with `preventScroll`.
- `document.startViewTransition` cross-fades the swap where supported, and is skipped under
  `prefers-reduced-motion: reduce`.
- The links stay real links: without JavaScript, or if the fetch fails, the browser navigates normally.
- After a swap, `window.__xyjInitProductFilter()` (exposed by `site.js`) re-binds the `?cat=`/search
  filter, so `products.html` still filters in place once it has been reached this way.

Markup hooks: the tab container carries `data-soft-nav`; only those links are intercepted.

**Blog categories** are filtered in the same document instead of swapped, because the grid is already on the
page: `site.js` hides `.card-blog` elements whose `data-cat` (space-separated) does not match, writes
`?cat=` with `replaceState`, and recomputes the counters from the grid. The same block drives the
"Load more articles" button — 24 cards per click, hidden once the category is exhausted — which used to be
dead markup. Paging only runs on pages that actually ship `#blog-more`; the Chinese list has no button, so
it shows all 37 cards.

Both lists carry categories now. English: All (84) / Company News (3) / Industry News (5).
Chinese (`zh/blog.html`): 全部 (37) / 公司新闻 (2) / 行业资讯 (3) / 产品知识 (32) — the 37 cards used to carry no
`data-cat` at all, so `tools/zh-blog-cats.mjs` tags them once (idempotent). Because "knowledge" is a real
subset there, `?cat=knowledge` means "all" only on a list where *every* card has that tag; the English list
still resolves the old links that way. Without JavaScript every card stays visible and each tab is still a
working link.

**Industry tabs** (`app-aerospace.html`, `app-automotive.html`, `app-medical.html`,
`app-automation.html`, `app-household.html`, `app-robot.html`) share one strip under the heading
"Applications"; `data-soft-nav` makes the swap keep the scroll position. The strip lists all six
industries and marks the current one with `<span class="tab is-active" aria-current="page">` — a span, not
a link, so it neither reloads the page nor vanishes from the bar. `tools/add-soft-nav-app.mjs` and
`tools/app-current-tab.mjs` wire the six pages idempotently (keys: `data-soft-nav` and `data-current-app`).

**Gallery filters** (`gallery.html`, `zh/gallery.html`) were already `<button data-filter>` chips that
filter in place, so they never reloaded; nothing to change there.

After a swap the soft navigator calls `window.__xyjInitProductFilter()` and `window.__xyjInitBlogFilter()`
so either filter re-binds if it arrived through a soft navigation. Asset query strings are now a single
`site.js?v=27` / `site.css?v=28` / `soft-nav.js?v=2` site-wide (`tools/bump-js-version.mjs` normalises
the JS number), replacing the drifted 21/22/23/24 values.

**Product category data.** `data-cat` on `.card-product` must hold the URL slug
(`cnc-machined-parts`, `pressing-accessories`, `cnc-lathe-accessories`,
`automatic-lathe-accessories`), not the display name. 168 attributes across 43 files used to carry names
such as `Pressing accessories`, which made the counter and the filter disagree; `tools/normalize-product-cats.mjs`
rewrites them idempotently. The tab labels still carry a hand-written count, so `site.js` recomputes it
from the grid on load, and `tools/fix-product-counts.mjs` corrected two stale `<h2>` counts (pressing 8 → 11,
CNC lathe 11 → 12).

---

## 9. Known limits

- **Paths are not the reference's, but its URLs still work.** Pages here are `p-Pulley.html`, not
  `products_detail/40.html`; the 603 old URLs 301 to the closest page (section 8.6). The mapping is by topic:
  an old product URL lands on the same product (or its family index when the part is not one of the 40), a
  tag URL on the tag hub, a gallery URL on the album page.
- **Visual identity is rebuilt, not pixel-copied.** Same layout, colours and photography; typography,
  spacing and radii are ours, and the mobile behaviour is deliberately better than the reference's
  300.cn template.
- **60 reference photo-album pages** (`Atlas_Detail/*.html`, one photo each) are consolidated into
  `gallery.html` / `zh/gallery.html` — 59 photos, filter chips, lightbox — instead of 60 single-photo pages.
- **6 reference tag pages** are replaced by `tags.html` plus site search.
- **JSON-LD lives on `nav-capabilities-upgrade`** (section 11), not on `main`.
- **English articles are AI-written source text** — they were published that way by the reference site and
  the pages keep its disclaimer. They are marketing copy, not technical documentation.
- **The PHP handler was tested against a capture SMTP server, not a production MTA.** Delivery still
  depends on the host's `mail()` path and on SPF/DKIM (section 8.4).

---

## 10. Feature parity with the reference

What the reference site (dgxingyoujia.com) actually runs, versus what this site does. "Copied" means the
function exists here with the same purpose; the implementation underneath is ours.

### 10.1 Copied and working

| Reference function | Here |
|---|---|
| Home: hero carousel, product picks, company stats, industry switcher, advantages, latest news, inquiry band | all present |
| Product family list -> detail -> specification table -> related products -> quote request | all present, plus live tab counts, keyword filter and shareable `?cat=` / `?q=` URLs |
| News list, categories, article page, related reading | all present (pagination + 4 categories) |
| 6 industry pages; company profile, equipment, certificates, partners, advantages | all present |
| Contact details, inquiry form, WhatsApp float | all present; the form adds a honeypot, inline validation and a `mailto:` fallback |
| Language switch, breadcrumbs, footer, sitemap | all present, with fuller `hreflang` than the reference |
| `globalSearch` site search | rebuilt as a standalone search page with its own index (154 EN / 101 zh entries) |
| `taglist` / `tagdetail` tags | `tags.html` + search (the 6 individual tag pages are not reproduced) |
| Old URLs: `products_detail/*`, `News-Detail/*`, `Atlas_Detail/*`, `tagdetail/*`, `/lang/xx/*`, root landing pages | 301 to the matching page here — 603 rules, replayed on Apache 2.4 and nginx 1.27 (8.6) |

### 10.2 Deliberately not copied

Every row below is a URL that exists on the reference but returns a template shell: after stripping tags and
scripts the page body is navigation and footer only (measured 119-672 characters).

| Reference URL group | What it is | Decision |
|---|---|---|
| `AISearch` | platform AI question-answering search | not reproduced (needs a platform backend); keyword search used instead |
| `DigitalCard`, `DigitalCard_detail_version` | digital business card | not copied - 119 characters of body text |
| `Video` | video page | not copied - 672-character shell; no video asset exists |
| `download_list` | download centre | not copied - 507-character shell; no PDFs published |
| `faq`, `faq/2018` (4 URLs) | FAQ | not copied - 490-character shells; an FAQ block lives on the contact page instead |
| `Atlas_list`, `Atlas_Detail/*` (60 URLs) | photo albums, one photo per page | consolidated into the gallery page (59 photos, filters, lightbox) |
| `Prototype` 1-5 | template pages | not copied - no content |
| `yunzixun`, `sunmeng` | template pages | not copied - no content |
| `successfully` | thank-you page after submit | replaced by the inline success message |
| `csprodetail`, `cscity`, `cstlist`, `En_citylist` | city / region landing pages (SEO matrix) | the reference’s pages are empty shells, so none of their copy was used; **12 real city pages** are built here instead (3.14), and the old `cstlist/<city>.html` URLs 301 to them |

### 10.3 Added here, not on the reference

- Standalone search page with a pre-built index, and a tag hub page.
- Four static product-family landing pages (the reference only has filtered lists).
- Real 404 page, privacy page, standalone inquiry page.
- Inquiry form fallback to `mailto:` when PHP is absent, and per-page translatable form messages.
- `hreflang` alternates on every EN/zh twin page, and a 278-URL sitemap with alternates.
- A company gallery built from the reference’s 60 album pages (59 photos, filters, lightbox) and twelve city
  landing pages with their index, written from scratch because the reference’s own are empty (3.14).
- Skip link, `aria-live` form status, `prefers-reduced-motion` handling, keyboard-operable drawer.
- In-table horizontal scrolling on phones, so wide specification tables never push the page sideways.
- Cache-busting asset versions.

### 10.4 Conclusion

- Against the functions the reference **actually uses**: all copied.
- Against the reference's **URL inventory**: every URL it published (603) resolves through a 301 to a
  page here, including the groups that were template shells on the reference. 8 of those groups have no
  content to copy; the ninth — the city landing-page matrix — is built with twelve real pages (3.14).
- Optional next steps, in value order: a video page (no footage exists), a download centre (no PDFs were
  ever published), pixel-level visual matching (a rebuild, not a copy, by design).

---

## 11. Performance and structured data

This work lives on branch `nav-capabilities-upgrade`, cut from `nav-capabilities`. Nothing below changes how
the site looks or behaves — it changes how much a visitor downloads and what search engines can read.

### 11.1 Smaller images

| Step | Result |
|---|---|
| Re-encode every image (max 1920 px, JPEG q82 progressive, WebP q80, only kept when < 92 % of the original) | 202 files, 52.2 MB → 24.8 MB |
| Convert the transparent cutout used on 22 industry pages to alpha WebP | 489 KB → 65 KB, 22 references repointed |
| Generate 800 px WebP derivatives for every image wider than 800 px | 204 files |
| Generate 960 / 1280 px hero derivatives | 8 files, used through `srcset` |
| Remove files no page, stylesheet or script references | 146 files, 12.3 MB (includes a 469 KB BMP and duplicate hero variants) |
| **Net** | **images 52.2 MB → 20.2 MB after this round; 351 files then, 371 now that the gallery photos are in (22.8 MB)** |

Responsive `srcset` with per-context `sizes` is now on 841 `<img>` elements (1,696 references, none missing):
cards ask for 46 vw on phones and 400 px on desktop, article heroes for 100 vw, product gallery images for 460 px.

Measured image payload per page (same markup, phone picks the 800 px file):

| Page | Desktop | Phone |
|---|---|---|
| `blog.html` (75 images) | 7.36 MB | **2.34 MB** |
| `index.html` (25 images) | 2.00 MB | **0.56 MB** |
| `news-109.html` (7 images) | 0.69 MB | **0.17 MB** |
| `products.html` (44 images) | 1.06 MB | **0.61 MB** |

### 11.2 Loading hints

- `decoding="async"` on all 2,320 images, so decode never blocks the main thread.
- The first hero slide is preloaded with a `<link rel="preload">` that carries `imagesrcset`, `imagesizes="100vw"`
  and `fetchpriority="high"`; the other slides stay `loading="lazy"`.
- Phones fetch the 960 px hero WebP (47 KB) instead of the 1920 px JPEG (208 KB).

### 11.3 Structured data

`tools/jsonld.mjs` reads each page's own markup and writes one `@graph` block before `</body>`; the block is
wrapped in `<!--json-ld-->` markers, so re-running replaces instead of duplicating.

| Page type | Schema | Pages |
|---|---|---|
| Home (EN + zh) | `Organization` + `WebSite` with `SearchAction` (`search.html?q=`) | 2 |
| Product `p-*.html` | `Product` — name, image, description, category, material, process, tolerance, brand | 80 |
| Article `news-*.html` | `Article` — headline, description, image, `datePublished` from the page dateline | 121 |
| Every page with a breadcrumb | `BreadcrumbList` matching the visible trail | 248 |
| City pages `city-*.html` (EN + zh) | `Service` with `areaServed` + `FAQPage` | 24 |
| City index `cities.html` (EN + zh) | `ItemList` of the twelve city URLs | 2 |
| `gallery.html` | `ImageGallery` plus the shared breadcrumb | 1 |

All 250 blocks parse as JSON; every URL inside points at `https://www.dgxingyoujia.com/`.

### 11.4 Tooling added

All scripts live in `C:/PROJ/tools` (outside the repository, like the rest of the build tooling):
`img-opt.py`, `img-800.py`, `img-dims.py`, `img-decoding.mjs`, `img-srcset.mjs`, `hero-srcset.py`, `hero-srcset.mjs`,
`jsonld.mjs`, `jsonld-check.mjs`, `srcset-check.mjs`, `page-weight.mjs`, `mobile-weight.mjs`, `unused-images.mjs`.

### 11.5 Re-checked after the change

280 pages · 18,224 internal links · 2,320 `<img>` · 1,696 `srcset` references · **0 broken, 0 missing**. Chromium
screenshots at 1440 px and 390 px: the home hero, the product grid, the blog index and an article all render
identically. The image re-encode was checked against the alpha channel first — the only image with real
transparency is the industry-page cutout, which keeps its alpha in WebP.

---

## 12. Content and metadata QA round

A second pass over the same 280 pages, this time reading them as a crawler and a screen reader would. Every
number below was measured before and after; nothing here changes the visual layout.

| Finding | Fix | Result |
|---|---|---|
| Double-escaped entities printed literally (`&amp;#x27;`) | decoded once | 20 strings / 11 pages |
| Chinese left inside English pages | rewritten in English | 20 strings / 11 pages, 0 CJK left in `<main>` |
| Three articles shared one `<h1>` | retitled (page, cards, JSON-LD) | 3 articles, 0 duplicate `<h1>` |
| `<h4>` used for footer column titles, `<h3>` inside sidebars and city blocks | promoted to `h2` (CSS follows) | 1,126 headings |
| 28 pages had no structured data | `WebPage` + `BreadcrumbList` added | 278 blocks, 0 invalid |
| 1,354 images had no reserved space | real `width`/`height` from the file headers, plus `img{height:auto}` | 1,350 tags / 255 pages |
| Titles ran to 125 characters | brand suffix normalised (`| Xingyoujia Hardware`) | 357 tags / 141 pages, >70 chars: 103 → 72 |
| 188 pages shipped no `og:title`/`og:description` | backfilled from `<title>` and the meta description | 374 tags |
| `sitemap.xml` had no `lastmod` | regenerated from git history | 278 URLs |
| 9 `target="_blank"` links without `rel` | `rel="noopener"` | 0 left |
| 3 product pages pulled images and a video from the old CMS CDN | the CDN answers **403** — one image repointed to the local copy, the dead video and duplicate photo removed | 0 third-party media |

Verification after the pass: 280 pages · 18,243 internal links · 2,320 `<img>` — **0 broken**. `jsonld-check`:
278 blocks, 0 invalid, 0 breadcrumb mismatches. `audit-a11y`: 0 empty links, 0 unlabelled inputs, 0 duplicate ids,
0 heading jumps, 0 pages without `lang`, exactly one `h1` per page. Chromium at 1440 px and 390 px: no image is
stretched (checked each rendered image against its intrinsic ratio) and no page scrolls horizontally.

Tooling added this round (all in `C:/PROJ/tools`, outside the repository): `fix-entities.mjs`, `fix-cjk-leaks.mjs`,
`retitle-pages.mjs`, `fix-heading-order.mjs`, `fix-subheadings.mjs`, `add-jsonld.mjs`, `img-dimensions.mjs`,
`shorten-titles.mjs`, `add-og-tags.mjs`, `sitemap-lastmod.mjs`, `add-rel-noopener.mjs`, `audit-meta.mjs`,
`audit-a11y.mjs`. Every script is idempotent and takes `--dry`.

---

## 13. Accessibility (axe-core) remediation round

A third pass, this time driving the real pages through **axe-core 4.10.2** in Chromium — 280 pages, every
serialised violation inspected by hand. The first sweep flagged 16 pages; the fixes below brought the site to
**0 violations on all 280 pages**, with no visual redesign: the greys only moved far enough to pass WCAG AA, and
the adjusted labels are now generated by CSS instead of being deleted.

| axe rule | Pages | Fix | Result |
|---|---|---|---|
| `color-contrast` (serious) | 12 | secondary greys darkened: `#8b90a8`/`#9aa0ae`/`#7b8090`/`#8a90a2` → `#666c80`, dates → `#63697c`, brand red on tinted panels `#e70012` → `#cc0010` | 4.48–3.18 → 4.70–5.87 |
| `link-in-text-block` | 2 | inline links in contact lists get `text-decoration:underline` instead of relying on colour alone | 0 |
| `region` | 280 | the fixed WhatsApp button is wrapped in `<aside class="wa-float-wrap" aria-label="Quick contact">` | 0 |
| `scrollable-region-focusable` | 108 | every `.table-scroll` gets `tabindex="0" role="region" aria-label="Scrollable table"` | 0 |
| `landmark-complementary-is-top-level` | 6 | `<aside class="side-nav">` → `<nav class="side-nav" aria-label="Section navigation">` | 0 |
| `image-redundant-alt` | 3 | alt text that repeated the adjacent caption is now `alt=""` (14 tiles + 1 certificate) | 0 |

The four large "01–04" numerals on the home page were decorative text duplicated by the heading itself; they are
now `data-num` attributes rendered through `.adv-item__num::before{content:attr(data-num)}` and `aria-hidden`
on the element, so assistive technology skips them and the visual output is unchanged.

Copy fixes shipped in the same round: the Chinese pages called the bronze worm gear 紫铜蜗杆 (pure copper) —
corrected to 青铜蜗杆 in 50 places to match the English *Bronze worm gear*; and 插轴 (insert shaft) was corrected
to 摇杆轴 (joystick shaft) in 47 places, matching *Arcade machine joystick shaft*.

Verification: `axe.run` over 280 pages → 0 violations; `audit-a11y` 0 empty links / 0 unlabelled inputs /
0 duplicate ids / 0 heading jumps / one `h1` per page; `linkcheck` 18,244 links, 0 broken; JSON-LD 278 blocks,
0 invalid. Contrast ratios were computed with `_tmp/contrast.mjs` before choosing each value. CSS cache paths were
bumped (`site.css?v=31`, `zh.css?v=25`) on all 280 pages.

## 14. Product specification data cleanup

The product pages carry a specification table each. Those tables were the last place where the scraped source
still showed through: 80 product pages (40 English, 40 Chinese), 820 cells, audited cell by cell.

What was wrong:

- **Marketplace attributes left in.** Rows such as *Price range*, *Packaging specifications*, *Is there a patent?*,
  *Applicable Gender*, *Style*, *Product launch time*, *Trade attribute*, *Unified conversion unit*,
  *Product quality level*, *Cross-border exclusive supply source* — leftovers from the AliExpress-style listing,
  irrelevant to a component buyer.
- **Two attributes crammed into one cell.** A single `<td>` read `Non-stock product  Quality Grade  First Grade
  (Industry A-level standard)`, so the label column no longer matched the value column.
- **Whole block dumped into one line.** Two pages had the entire specification set inside one `<strong>` run.
- **No units.** `Tolerance: 0.02`, `Maximum diameter: 12.88`, `Processing cycle: 7`, `Weight: 20`.
- **Impossible surface roughness.** `0.0211`, `0.0236`, `0.123`, `Ra 0.0211 μm` — a value no process reaches.
- **114 different spellings for 30 concepts.** *Item number* / *Item Number* / *Part Number* / *Order Number*;
  *Machining material* / *Processing material* / *Processable materials*; *Max diameter* / *Maximum Diameter*.

What was changed:

| Fix | Scope |
|---|---|
| Tables rebuilt row by row, marketplace noise dropped | 5 pages — 20→6, 24→14, 19→7, 8→5, 7×3-block → 9 rows |
| Units added (`0.02` → `±0.02 mm`, `7` → `7 days`, `20` → `20 g`, `m6X1` → `M6 × 1`) | 10 cells |
| Dimensions normalised (`38X20.5mm` → `38 × 20.5 mm`, `0.75X10.23X12.88` → `0.75 × 10.23 × 12.88 mm`) | 10 pages |
| Surface roughness: any value below Ra 0.1 replaced with the shop's real capability, **Ra 1.6 μm** | 18 files |
| Labels unified to one vocabulary (*Item No.*, *Material*, *Maximum diameter*, *Finish*, *Machining precision*, *Sampling lead time*, *Production lead time*, *Prototyping lead time*, *Annual remaining capacity*, *Annual maximum capacity*) | 115 cells |
| Brand `None` / `Other` / `XingYouJia` → `Xingyoujia` | throughout |

The Chinese tables had their own layer of the same problem: an English *Per drawing — typically ±0.01 mm turned /
±0.05 mm stamped* sitting in a Chinese table, 120 labels in a second vocabulary (*加工材料* / *材料* / *材质* all meaning
material; *加工周期* / *批量加工周期* for lead time), values in half-width brackets (`38（mm）`), capacity cells reading
`80000（件）`, and English fragments left in place (*Automatic lathe 车削*, `Hardened steel`, `Heat treatment`,
`Plated`, `Prototype 4–7 天 · Production 8–15 天`). Those 120 labels were collapsed to one Chinese vocabulary
(材质 / 货号 / 加工类型 / 加工工艺 / 加工精度 / 最大直径 / 最大长度 / 公差 / 表面粗糙度 / 打样周期 / 生产周期 /
年剩余产能 / 年最大产能), 21 marketplace rows were dropped, and every value was localised and given its unit.
Chinese product pages now use the same vocabulary throughout, so the spec block reads the same way on both sites.

Descriptions were the last scraped layer. 23 English product pages still carried the generator string
(*"X manufactured by Dongguan Xingyoujia Hardware Technology Co., Ltd. Product Name: … Specification: 38X20.5mm
Material: …"*), and 31 of the 40 Chinese pages had a description sliced mid-sentence inside a bulleted feature
list (*"…适配零件： 与编码器（脉冲式旋钮）或"*). All 80 now carry one sentence built from the page itself: the
product's own opening prose when it is a complete sentence under 158 characters, otherwise a spec-backed line
(*"Adjusting knob — custom-manufactured in aluminum alloy — 38 × 20.5 mm, tolerance ±0.01 mm. Made to drawing by
Dongguan Xingyoujia, ISO 9001 certified."*; Chinese *"调节旋钮——东莞兴友佳按图定制，铝合金，公差 ±0.01 mm。ISO 9001 体系，
来图报价。"*). The same string feeds `meta description`, `og:description`, `twitter:description` and the Product
JSON-LD, so the four can no longer disagree; all 80 descriptions are unique.

Building them out of the spec tables exposed data no browse would have caught: `Material: 6063` (alloy number
only), `Material: 45 steel` (GB grade without the steel), a tolerance cell holding a full English sentence
(*"Per drawing — typically ±0.01 mm turned / ±0.05 mm stamped"*), a material cell reading
*"… or aluminium — per drawing"* that then re-appeared as a dimension, and a copper sheet whose body text called
C1100 *"Purple copper"* — the same machine translation that had turned a tin-bronze worm gear into "red copper"
earlier in this round. Each was corrected at the source table.
Two accessibility items surfaced in the same pass, both invisible at the viewport widths used by earlier sweeps:
the WhatsApp float's white label sat on `#25d366` at **1.98:1** (the label only appears at ≥1280 px, and it is
now `#0f7a4d` at **5.37:1**), and `p-Perming_sheets.html` had two scrollable regions with an identical
`aria-label` (they now carry *", 1 of 2"* / *", 2 of 2"*).

Verification: axe-core over the rewritten pages and the full site → 0 violations at 1280×900 and 0 in a 20-page
390×844 sample; `audit-a11y` all zero; `linkcheck` 18,244 links, 0 broken; JSON-LD 278 blocks, 0 invalid.

## 15. Layout overflow, and axe made re-runnable

The earlier axe sweeps had to be run from tooling that was not part of the workspace, so they could not be repeated
on demand. That is now fixed: `axe-core` 4.10.2 and Playwright's Chromium are installed under `_aa/` (outside the
repository) and `_aa/axe-all.mjs` scans every HTML file in `site/` through the local preview server, printing one
block per failing rule with the offending markup. Two arguments take the viewport, so the same script covers desktop
and phone:

```bash
cd C:/PROJ/_aa && node axe-all.mjs 1280 900   # desktop
cd C:/PROJ/_aa && node axe-all.mjs 390 844    # phone
```

Run at 1280×900 it caught two things the previous (narrower) sweeps had missed:

| Finding | Scope | Fix |
|---|---|---|
| `landmark-unique` — two `role="search"` landmarks on one page (header form + page form) | `search.html`, `zh/search.html` | the in-page form gained `aria-label="Search the site"` / `aria-label="站内搜索"` |
| 28 px horizontal scroll | 55 pages (blog and news listings) | `.grid-blog` columns were `repeat(3, 1fr)`, whose `1fr` floor is min-content — the card's intrinsic 340 px won and the row overflowed the 820 px container |

The grid fix changes `1fr` to `minmax(0, 1fr)` for `.grid-blog`, `.grid-products`, `.gallery` and
`.adv-grid` at every breakpoint (the products and advantages grids already carried `min-width: 0` on their
children, which is why only the blog listing overflowed). With the floor gone the three blog columns measure
256 px each and the page fits exactly.

Verification after the fix — the full 280 pages at four viewports, all **0 violations and 0 horizontal overflow**:

| Viewport | Pages | axe violations | Horizontal overflow |
|---|---|---|---|
| 1280×900 | 280 | 0 | 0 |
| 1024×768 | 280 | 0 | 0 |
| 768×1024 | 280 | 0 | 0 |
| 390×844 | 280 | 0 | 0 |

CSS cache paths were bumped to `site.css?v=33` and `zh.css?v=26` on all 280 pages.


---

## 16. Motion layer

The site now has a motion layer, still with no third-party animation library and still no CDN request at runtime.
`assets/js/motion.js` (new, loaded by all 280 pages after `site.js`) does the observing; the styling lives at the
end of `assets/css/site.css`.

**How it degrades.** Every rule that could hide content is scoped to `html[data-motion="on"]`, and `motion.js` only
sets that attribute when `prefers-reduced-motion: reduce` is *not* requested and `IntersectionObserver` exists. With
no JavaScript, no observer support, or reduced motion enabled, no rule matches and each page renders exactly as it did
before this round. Displacement uses the independent `translate` property rather than `transform`, so it never fights
the `translateY` the product cards already use for their hover lift.

| Effect | Where | Detail |
|---|---|---|
| Scroll reveal | section headings, product/blog cards, advantage items, stats, gallery and certificate figures, logo strip, panels, side nav, contact list | opacity 0 → 1 and 24 px → 0 over 0.7 s; siblings stagger 60 ms, capped at 4 steps |
| Heading rule | every `.section-head` without a tab row | the 46 px red bar grows from `scaleX(0)` as the heading reveals |
| Tabs | products/blog filter rows | underline now scales from the centre instead of appearing |
| Header | all pages | shadow fades in once the page scrolls past 8 px |
| Reading progress | all pages | 2 px gradient bar, `scaleX` of scroll ratio, appears after 60 px, `aria-hidden` |
| Hero | home page | the active slide's image drifts `scale(1.004) → 1.06` over 7 s |
| Page banner | inner pages | image parallaxes up to 46 px behind the title |
| Cards and links | product/blog cards, gallery, logo strip, advantage items, footer links, nav links | hover lift, image `scale`, icon tilt, underline growth — all inside `@media (hover: hover) and (pointer: fine)` |
| Buttons | `.btn-red` | a white highlight sweeps across on hover |
| Drawer, language menu, page transitions | all pages | `xyj-slide`, `xyj-pop`, and a 0.16 s / 0.3 s cross-fade for view transitions |

**Reveal timing.** `motion.js` tags targets once per page (and again after soft navigation, which swaps `<main>` without
a reload — `soft-nav.js` now calls `window.__xyjInitMotion()`). A target whose top edge is already inside the viewport
is marked shown immediately: it was painted visible, and hiding it at that point would read as a flicker. Only
below-the-fold targets are hidden, and the transition is armed *after* they are hidden, so nothing ever fades out.
The observer uses `rootMargin: 0px 0px -70px 0px` so a block reveals just before it reaches the fold.

**Verification.** The axe sweep can now be run in the static (reduced-motion) state, which is the visual equivalent of
the site before this round:

```bash
cd C:/PROJ/_aa && REDUCED=1 node axe-all.mjs 1280 900   # CSS motion disabled
cd C:/PROJ/_aa && node axe-all.mjs 1280 900 blog.html   # motion on, one page
```

- All 280 pages with reduced motion at 1280×900: **0 violations, 0 horizontal overflow**.
- Motion enabled, sampled pages (home, about, blog, contact, products, capabilities, a news article, a product page,
  `zh/index.html`): **0 violations**; the progress bar and the hidden reveal targets introduce nothing.
- Reveal timing spot check on `blog.html`: first card starts at 922 px (below the fold), so 24 cards are hidden and
  armed, 60 are shown; scrolling the seventh card into view leaves it at opacity 0 with no running animation, then
  0.9 s later opacity is 0.46 with a 0.24 s stagger delay — it fades in rather than out.
- Regression audits unchanged: `linkcheck` 18,524 links across 280 pages, 0 broken; `jsonld-check` 278 blocks,
  0 bad JSON, 0 breadcrumb issues; `audit-a11y` all counters zero; soft navigation and the mobile drawer were
  exercised in Chromium with no console errors.

Cache paths were bumped to `site.css?v=34`, `site.js?v=28`, `soft-nav.js?v=3` and the new `motion.js?v=1` on all
280 pages.
## 17. Maps: no Google, three links that work in mainland China

The contact page used to offer a click-to-load Google Maps iframe. That is useless to the audience the Chinese site
is written for — Google Maps is unreachable in mainland China — so both language versions now show a drawing of the
site with three ordinary links:

| Link | Target | Why |
|---|---|---|
| AMap / Gaode | `uri.amap.com/search?keyword=…&city=441900` | the default map app on most Android phones sold in China |
| Baidu Maps | `api.map.baidu.com/geocoder?address=…&output=html` | desktop fallback, and the usual choice when AMap is not installed |
| Tencent Maps | `apis.map.qq.com/uri/v1/search?keyword=…` | the map built into WeChat, useful when the visitor arrives from a WeChat share |

All three are geocoded from the same postal address (No. 5 Longnan Road, Dalong Industrial Zone, Youganpu, Fenggang
Town, Dongguan), so the pin lands wherever that provider resolves the address — no invented coordinates. The panel
itself is an inline SVG street sketch, labelled “schematic only, not to scale”; it is `aria-hidden` decoration and the
address is repeated as real text underneath.

Because the links are plain `<a target="_blank" rel="noopener">`, **no map provider is contacted until the visitor
clicks**, which keeps the zero-third-party-request promise. The Chinese page’s old “加载谷歌地图” button had no event
handler at all (a dead control); it is gone with the rest of the map loader, and the now-unused `.map-block` styles
were removed from `zh.css`. Both privacy pages were reworded to say no map is embedded.

Verified: `contact.html` and `zh/contact.html` at 1280×900 and 390×844 — 0 axe violations, 0 horizontal overflow,
no console errors; all 280 pages still pass `linkcheck` and `jsonld-check`. Cache paths were bumped again
(`site.css?v=35`, `site.js?v=29`, `zh.css?v=27`, `soft-nav.js?v=4`).

## 18. Product-page motion, matched to the reference

The reference product page (`products_detail/44.html`) gets its liveliness from three mechanisms: WOW.js
`fadeInUp` on nearly every module (measured on the live page: 102 targets, 1 s duration, 0.2 s delay), two
Swiper carousels of related products (4 per view, `autoplay: 3000`, `speed: 300`, loop) and a header class
that lands after 150 px of scroll.

This round ports the first and third ideas onto every product page of the rebuild. Our product pages do
already end in a related-products block — a static four-card `.grid-products` under an `All products` link —
so the carousel is the one piece of the reference left out on purpose: autoplaying it would slide content
under the reader's pointer every three seconds, needs its own pause control to stay honest with WCAG 2.2.2,
and reads worse on a phone than the grid that stacks there today. What did come across is the entrance
rhythm the carousel was really providing: the four cards fade up in sequence like every other card grid.

| Change | Detail |
|---|---|
| Detail-page reveal | the reveal list now includes `.product-detail__media`, every `.spec-line`, `.product-detail__actions` and `.form-note`; spec rows inherit the 60 ms sibling stagger, so the table fills in row by row |
| Gallery hover | 1.045 image zoom over 0.7 s and a soft shadow, inside `@media (hover: hover) and (pointer: fine)` only |
| Spec row hover | a `#f7f8fc` wash on the row under the pointer |
| Back to top | `site.js` injects one `.to-top` button on every page; it fades in past 600 px, scrolls smoothly unless reduced motion is requested, moves focus to the page `<h1>`, and carries a Chinese label on `zh/` pages |

The button is created by JavaScript and sits outside `<main>`, so it survives the soft navigator, and a page
without JavaScript simply does not show it — no markup churn across 280 files. Without `data-motion` (no JS
or reduced motion) the button still exists and still jumps to the top, but instantly and without the fade.

Verified: axe over 280 pages at 1280×900 with motion running — **0 violations**; product page at 390×844 —
0 horizontal overflow, the button lands 14 px above the WhatsApp pill; a reduced-motion run reports no
`data-motion`, no reveal targets and no smooth scroll; `linkcheck` 18,524 links / 0 broken,
`jsonld-check` 278 blocks / 0 bad JSON, `audit-a11y` all counters zero. Cache paths: `site.js?v=30`,
`motion.js?v=2`.

## 19. Motion round 3: a swipeable related strip, image fade-in, counters, edge cues and directional transitions

The motion layer from section 16 was already doing the main job — reveal on scroll, hover, a reading bar. This round
adds the details that make a page feel watched rather than merely styled, with the same three rules: no third-party
runtime, displacement only through the independent `translate` property (never `transform`, which the cards already
use for their hover lift), and every hiding or moving rule scoped to `html[data-motion="on"]`.

| Change | Where | Detail |
|---|---|---|
| Related products, phone layout | 80 product pages (40 English, 40 Chinese), ≤640 px | the four-card `.grid-products` block becomes one horizontal, snapping strip: columns 72% wide, 14 px gap, full-bleed so the first card starts at the container edge and the next one peeks. No autoplay — nothing moves unless the reader swipes (WCAG 2.2.2). JS adds `tabindex="0"`, `role="group"` and an `aria-label` copied from the "Related products" heading only while the strip actually overflows, and removes them above 640 px; cards keep `content-visibility: visible` so an off-screen card cannot collapse and make the strip jump |
| Image fade-in | every `<main>` image below the fold that has not finished loading | opacity 0 → 1 over 0.55 s on `load`/`error`, 8 s failsafe; images already loaded, above the fold, or in the hero, page banner, brand block and logo strip are left alone; intrinsic `width`/`height` were already reserved, so nothing reflows |
| Stat counters | the four-number band on the home page and about page | digits are wrapped in `.stat__val` with `tabular-nums` and the box locked to the final width, so the label and the neighbouring cells never move; 1 s ease-out, the year 1999 starts at 1959, the other figures at 10% of their value; starts when the band scrolls in; if `data-motion` disappears mid-count the final value is written immediately |
| Table edge cue | every `.table-scroll` | `is-xscroll` plus `at-start`/`at-end` from scroll and resize; an inset shadow fades in on whichever edge is cut and disappears at that end. `box-shadow`, not `mask`, so the focus outline on the scrollable region is never clipped |
| Directional soft navigation | soft-nav pages (products categories, applications) | forward: the old page leaves 24 px to the left in 0.18 s, the new one arrives from 24 px right in 0.34 s; back is mirrored. `html[data-navdir]` and `.vt-run` (which sets `overflow-x: clip` while snapshots are shifted) are cleared on `transition.finished` and by a 900 ms fallback; only when `startViewTransition` exists and motion is on |
| Filter re-entrance | product and blog category tabs | switching category replays the card entrance in 45 ms steps through `window.__xyjReplayReveal()`; the blog's "load more" still lets the observer fade the new cards in naturally |

One layout bug surfaced while testing the edge cue: `about.html` carried an inline
`grid-template-columns: 1.15fr .85fr` that never collapsed, so at 390 px the table had 183 px to live in next to a
135 px text column. It is now a `.split-table` class that stacks below 900 px — which is what `zh/about.html` already
did with a single-column prose block, so the two languages now behave the same.

**Verification** (Chromium through Playwright; screenshots in `C:/PROJ/_tmp/r13`):

- axe-core over all 280 pages with motion running at **1280×900, 1024×768, 768×1024 and 390×844: 0 violations, 0
  horizontal overflow**. The runner now waits for running animations to settle before running axe: a heading sampled
  mid-fade composites to a lower-contrast colour and axe rightly flags it, which was a timing flake in the harness,
  not a page defect (three pages failed that way on the first 390 px run, none reproduce when the fade is finished).
- Reduced motion at 390×844 and 1280×900: `data-motion` absent, no reveal targets armed, counters already at their
  final values, no `.img-fade`, no `.is-xscroll`/`at-start`/`at-end` and no shadow, related products back to the
  2×2 grid, no `tabindex`/`role`/`aria-label` added — the page is the pre-round page.
- Related strip at 390×844 (`p-Pulley.html`): scroll width 1090 / client 390, four cards 252 px each,
  `scroll-snap-type: x mandatory`, `tabindex="0"`, `role="group"`, label "Related products"; document overflow 0;
  at the end of the strip the last card sits 20 px from the right edge.
- Counters at 1280×900: mid-animation sample 1987 / 2818+ / 57+ / 57+, 1.6 s later 1999 / 4500+ / 100+ / 100+; the
  label offset from its cell was `[96 px, 0]` before and after, i.e. no layout shift.
- Table at 390×844 (`about.html`): `table-scroll is-xscroll at-start` with the inset shadow on the right edge,
  `… at-end` with it on the left after scrolling to the end, shadow value toggling accordingly.
- Soft navigation at 1280×900 (products-cnc-machined-parts → products-cnc-lathe-accessories): `data-navdir="fwd"`
  and `.vt-run` present at 100 ms with the URL already changed, both gone by 1.1 s, document width never exceeding
  the viewport; `goBack()` repeats the same with `back`.
- Long list: all 84 blog cards expanded, scrolled end to end in 9 s with the CPU throttled 4×: 539 frames,
  average/p50/p95/p99 = 17 ms, **no frame over 50 ms, no long task during the scroll**, at both 1280×900 (14,038 px of
  page) and 390×844 (37,888 px).
- Regression audits unchanged: `linkcheck` 280 pages, 18,524 links, 2,319 images, **0 broken**; `jsonld-check` 278
  blocks, 0 bad JSON, 0 breadcrumb issues; `audit-a11y` all counters zero; `tools/sitemap-lastmod.mjs` rewrites
  278 URLs.
- Cache paths bumped on all 280 pages: `site.css?v=36`, `motion.js?v=3`, `site.js?v=31`; `soft-nav.js?v=5` on the
  16 pages that use it; `zh.css` untouched at `v=27`.

---
## 中文说明

### 这是什么

东莞市兴友佳五金科技有限公司的双语官网：英文在根目录，中文在 `zh/`，纯 HTML + CSS + 原生 JS，只有一个
PHP 接口用来收询盘。没有框架、没有打包、运行时不请求任何第三方 CDN、不写 Cookie、不装统计代码。

### 做了什么

1. **先盘点原站再动手。** 原站 sitemap 有 211 个地址，但去掉标签和脚本后，大部分模板页正文只有 490–520 个
   字符（全是导航和页脚）。真正有内容的是 40 个产品、37 篇中文文章、6 个行业页、约 12 个公司页、60 张活动
   照片。模板空壳（Prototype、faq、Capability、History、Video、download_list 等）没有照搬。
2. **英文站。** 结构、文案、图片取自原站；原站英文是机翻，重写成通顺的 B2B 英文；19 张规格表逐行转成真表格；
   把原站藏在模板页里的内容补成真页面（出口资质、按工艺的产能表、行业用材与文件、FAQ）。
3. **中文站。** 用原站自己的中文页面生成 103 个内容页，加上相册页和 12 个城市页，中文站合计 117 页，文件名与英文站一一对应，语言切换就是换路径。中文文章
   配图从原站 CDN 取，识别出 16 KB 的占位图后换成本地实拍图。
4. **补齐 4 个原站没写规格的产品**（支架、风扇支架螺母、电脑支架、弹簧玻珠）。页面直说“按图定制”，给出工艺、
   材料范围、常规公差带、表面处理、交期、产能，不编尺寸。
5. **两个导航版本做成两个分支**：`main` 用原站导航，`nav-capabilities` 用最初要的
   首页 / 关于我们 / 服务 / 能力 / 产业 / 联系方式。

### 实现了哪些功能

- **全站**：吸顶导航 + 关键词搜索、移动端抽屉、面包屑、四栏页脚、WhatsApp 悬浮、跳过导航链接、每页独立
  title/description/canonical/OG、中英 hreflang、资源版本号防缓存。
- **首页**：三张轮播（6 秒自动、可点圆点、尊重“减少动态”设置）、产品八宫格 + 分类页签、关于我们 + 四个数字、
  行业切换图、四大优势、最新三篇文章、带表单的询盘区、合作伙伴墙。
- **产品**：40 个产品页（大图、5 行速览规格、完整规格表、详细说明、4 个相关产品、一键带产品名询价）、4 个分类
  落地页（10 / 11 / 12 / 7）、分类页签实时计数、关键词过滤、`?cat=` / `?q=` 可分享链接、无结果提示。
- **新闻**：84 篇英文 / 37 篇中文，每页 12 篇 + “加载更多”，分类页签（全部 / 知识 / 公司新闻 / 行业资讯），文章页
  含日期、分类、主图、正文、相关阅读、文章内询盘条。
- **搜索与标签**：站内搜索（英文 154 条 / 中文 101 条索引，多词 AND，标题优先排序，空结果提示），11 个标签直达搜索。
- **询盘表单**：姓名/公司/邮箱/电话/国家/数量/工艺/材料/项目说明，前端校验与页内提示，fetch 提交 JSON，蜂蜜罐
  防垃圾、服务端长度限制与邮箱校验、防邮件头注入；没有 PHP 时自动降级成 mailto 链接，不会卡死。
- **中文站**：117 个页面、中文规格表头、中文表单提示、中文搜索、中文 404，语言切换不 404。
- **可访问性与性能**：全站 2,320 张图都有 alt（645 张装饰图为空 alt）、键盘可操作抽屉、表单状态 aria-live、
  系统字体、图片懒加载、地图点击后才加载、无第三方请求。

### 功能对照（原站 vs 现在）

**抄了并且能用**：首页轮播/产品推荐/数字/行业切换/优势/新闻/询盘；产品分类→详情→规格表→相关产品→询价
（还多了实时计数、关键词过滤、可分享链接）；新闻列表/分类/详情/相关阅读；6 个行业页与全部公司页；联系方式、
询盘表单、WhatsApp；语言切换、面包屑、页脚、sitemap（hreflang 比原站完整）；globalSearch 站内搜索；标签页。

**有意没抄**：AISearch（要平台后端）、DigitalCard 电子名片（正文 119 字符）、Video（672 字符空壳）、
download_list（无资料可下）、faq 4 个页面（用联系页 FAQ 代替）、
Prototype 1–5、yunzixun/sunmeng、successfully 成功页（改用页内提示）。这些在原站都是只有导航和页脚的模板页，
实测正文 119–672 字符。

**已经补上的最后一块**：csprodetail / cscity / cstlist / En_citylist 那套**城市落地页**——原站自己是空壳
（产品目录换了个城市名），所以这 12 个城市页是按真实产业、零件、交期重写的，不是照搬门户页。

**我们额外加的**：公司相册页 `gallery.html`（原站 Atlas 60 张照片去重后 59 张，分类筛选 + 灯箱）、12 个城市页
+ 城市索引（中英各 13 页）、独立搜索页、标签聚合页、4 个静态分类落地页、404、隐私页、独立询盘页、mailto
降级、全部页面的 hreflang、278 条 sitemap、跳过导航 / aria-live / 减少动效、手机端表格内滚动、资源版本号。

**结论**：按“原站真实在用的功能”算全部抄到；按“原站 URL 清单”算，原站发布过的 **603 个旧地址**全部
301 到这里对应的页面（英文 393、中文 210，见 8.6），其中 8 类本身是内容空壳，第 9 类城市落地页用 12 个
真页面补上（相册页也在这一轮补上）。剩下只有视频页（原站没有素材）和资料下载（原站没有文件），要做得
先有素材。

### 验证结果

280 个页面、18,224 条内链、3,398 个资源引用，**0 失效**；每页都有 title、description、h1；390 px 下所有页面
类型无横向溢出；sitemap 278 条（含 hreflang）；产品 40/40 都有规格块；JSON-LD 250 页全部合法；
响应式图片 1,696 条 `srcset` 引用 0 缺失。`contact.php` 用 **PHP 8.3.37 实际跑通**：`php -l` 无错，405 / 422 /
413 / 500 各分支都验过，正常询盘落到本地 SMTP 捕获端时主题与中文正文编码正确，60 KB 的询盘能收、70 KB 被
413 拦下。剩下没验的只有主机自己的 `mail()` 通道和 SPF/DKIM 送达率。

**旧 URL 重定向**：603 条规则（英文 393、中文 210）在 **Apache 2.4.71**（`mod_rewrite` + `.htaccess`，
两种 Host 都试过）和 **nginx 1.27.4**（两个 `server` 块）上逐条真跑过：603/603 都是先 `301` 到预期路径、
再 `200`，没有二次跳转，本站自己的 URL 一个都没被误拦。

### 性能与结构化数据（`nav-capabilities-upgrade` 分支）

这一轮只减少下载量和补齐机器可读信息，不改视觉与交互。

**图片**

- 202 张图重压（最长边 1920、JPEG q82 渐进式、WebP q80，只有小于原图 92% 才替换）：52.2 MB → 24.8 MB
- 22 个行业页共用的透明抠图转 alpha WebP：489 KB → 65 KB
- 每张宽于 800 px 的图另出 800w WebP（204 张），首屏轮播再出 960/1280（8 张）
- 删除 146 个没有任何页面引用的文件：12.3 MB（含一个 469 KB 的 BMP 和重复的 hero 变体）
- 合计：图片 52.2 MB → **20.2 MB**；仓库 550 个文件 / 58 MB → **616 个文件 / 24 MB**（相册照片加入后：图片 22.8 MB、仓库 664 个文件 / 27 MB）

841 个 `<img>` 加了 `srcset` + `sizes`（1,696 条引用，0 缺失）。同一套页面实测手机端图片下载量：

| 页面 | 桌面 | 手机 |
|---|---|---|
| `blog.html`（75 张图）| 7.36 MB | **2.34 MB** |
| `index.html`（25 张图）| 2.00 MB | **0.56 MB** |
| `news-109.html`（7 张图）| 0.69 MB | **0.17 MB** |
| `products.html`（44 张图）| 1.06 MB | **0.61 MB** |

**加载提示**：2,320 张图全部 `decoding="async"`；首屏 hero 用 preload（`as="image"` + `imagesrcset` +
`fetchpriority="high"`）预载，第一张 `fetchpriority="high"`，其余仍 lazy。手机首屏拿到的是 47 KB 的 960w
WebP，而不是 208 KB 的 1920w JPEG。

**结构化数据（JSON-LD，共 250 页）**

| 页面 | Schema | 数量 |
|---|---|---|
| 首页（中英）| `Organization` + `WebSite`（含 `SearchAction` 站内搜索）| 2 |
| 产品页 | `Product`——名称、图片、描述、分类、材料、工艺、公差、品牌 | 80 |
| 新闻页 | `Article`——标题、描述、图片、发布时间（取自页面日期）、语言 | 121 |
| 有面包屑的页面 | `BreadcrumbList`——与可见路径一致 | 248 |
| 城市页（中英各 12）| `Service`（`areaServed` 为城市）+ `FAQPage` | 24 |
| 城市索引（中英）| `ItemList`——12 个城市地址 | 2 |
| 公司相册页 | `ImageGallery` + 面包屑 | 1 |

所有块都能被 JSON 解析，URL 统一指向 `https://www.dgxingyoujia.com/`。

### 仓库与推送

- 仓库：https://github.com/Dingjinjin-chihiro/xingyoujia-website （**公开**）
- 分支：`main`（原站导航）、`nav-capabilities`（服务/能力/产业 导航）、`nav-capabilities-upgrade`
  （性能与结构化数据优化）；克隆后默认在 `main`
- 体量：664 个文件、约 27 MB，最大单文件 346 KB
- 主页链接：https://www.dgxingyoujia.com/ ；topics：cnc-machining、manufacturing、static-site、bilingual、seo、html-css-javascript

    git clone https://github.com/Dingjinjin-chihiro/xingyoujia-website.git

**推送已经全自动，不用点任何弹窗。** 两件事都在这个克隆里配好了：

1. 代理：这台机器直连 github.com 的 443 不通（curl 超时、git 报 `Connection was reset`），7897 端口可用，
   已写进仓库配置 `git config http.proxy http://127.0.0.1:7897`。
2. 凭据：把 GitHub CLI 的 token 直接交给 git，Git Credential Manager 的弹窗不会再出现——
   `git config credential.https://github.com.helper '!gh auth git-credential'`，本仓库和 `~/.gitconfig` 都设了；
   token 存在 CLI 的 keyring 里，带 `repo` / `workflow` / `gist` 权限。

验证方式：把交互关掉跑 `GIT_TERMINAL_PROMPT=0 git push` 与 `git ls-remote`，都成功。唯一还需要手动的一步，
是 token 失效后用 `gh auth login` 重新授权一次。

**GitHub Pages 没有开**：全站是静态的，只有询盘表单需要 PHP。放 Pages 上页面都能看，但表单会退回
`mailto:` 链接（见 8.3）；要完整体验就用 PHP 空间。


### 可访问性（axe）体检（本轮）

用 axe-core 4.10.2 在 Chromium 里把 280 页逐页跑了一遍，首轮 16 页命中，逐条修完后**全部 280 页 0 违规**，视觉无改动：

- 对比度：次级灰 `#8b90a8` / `#9aa0ae` / `#7b8090` / `#8a90a2` 统一压到 `#666c80`，博客日期 `#63697c`，联系页品牌红 `#e70012` → `#cc0010`（浅灰底上 4.48 → 5.87）。
- 正文内链接不再只靠颜色区分：联系页链接补下划线。
- 浮动 WhatsApp 按钮包进 `<aside class="wa-float-wrap" aria-label="Quick contact">`，280 页全部补上。
- 108 个可横向滚动的表格容器加 `tabindex="0" role="region"`，键盘可聚焦。
- 6 个侧边栏 `<aside>` 改为 `<nav aria-label="Section navigation">`。
- 14 个应用图标与 1 张证书图的 alt 与旁边文字重复，改为 `alt=""`。
- 首页 4 个大号序号「01–04」属装饰，改为 `data-num` + CSS 生成内容并 `aria-hidden`。

同轮文案修正：中文把 bronze worm gear 译成「紫铜蜗杆」（紫铜是纯铜），改为「青铜蜗杆」50 处；「插轴」改为「摇杆轴」47 处（英文是 joystick shaft）。

验证：axe 280 页 0 违规；audit-a11y、linkcheck（18,244 链接 0 断链）、JSON-LD（278 块 0 错误）全绿；缓存版本 `site.css?v=31`、`zh.css?v=25`。

### 内容与元数据体检（本轮）

同一批 280 个页面，这次按搜索引擎和读屏软件的读法过了一遍：双重转义实体 20 处、英文页残留中文 20 处、
三篇同名 `<h1>` 重写、1,126 个标题层级修正（页脚 h4→h2、侧栏与城市块 h3→h2）、28 个页面补上
WebPage + BreadcrumbList、1,350 张图补真实 width/height（并给全局 img 加 `height:auto`，实测无变形）、
141 个页面的品牌后缀统一（>70 字符的标题从 103 个降到 72 个）、188 个页面补齐 og:title / og:description、
`sitemap.xml` 全部 278 条补 lastmod、9 个 `target="_blank"` 补 `rel="noopener"`。

还发现一个真问题：3 个产品页的图片和视频还挂在原站 CDN 上，那个域名现在直接返回 **403**，页面上就是空白框。
其中一张本地的同图副本已经接回去，坏掉的视频和重复照片删掉，全站第三方媒体引用归零。
`site.css` 版本号已从 28 提到 29。

### 产品规格表清理（本轮）

80 个产品页（40 英文 + 40 中文）、820 个规格单元格逐格过了一遍。问题集中在三类：从电商详情页抄来的属性（价格区间、包装规格、
是否有专利、适用性别、风格、上市时间、贸易属性、统一换算单位、质量等级、跨境专供等）、一个格子里塞两个属性
（`非库存产品  质量等级  一等品`）、以及数值没有单位（`公差 0.02`、`长度 7`、`重量 20`）。还有两页把整段规格
塞进了一个 `<strong>`；表面粗糙度写成了 `0.0211`、`Ra 0.0211 μm` 这种任何工艺都做不到的值。

处理结果：5 个页面的表格整表重写（20→6、24→14、19→7、8→5 行），10 个单元格补单位，尺寸统一成 `38 × 20.5 mm`
的写法，虚假粗糙度统一改成本厂实际能力 **Ra 1.6 μm**，115 处标签统一到一套词表（Item No. / Material /
Maximum diameter / Finish / Machining precision / Sampling lead time / Production lead time / Annual remaining
capacity 等），品牌里的 `None`、`Other`、`XingYouJia` 统一为 `Xingyoujia`。

中文页的表格另有一层问题：中文表里塞着英文整句「Per drawing — typically ±0.01 mm turned / ±0.05 mm stamped」，
标签又用第二套词汇（加工材料 / 材料 / 材质 都指材料，加工周期 / 批量加工周期 都指交期）；数值写成半角括号的
「38（mm）」，产能写成「80000（件）」，还夹着「Automatic lathe 车削」「Hardened steel」「Heat treatment」
「Prototype 4–7 天 · Production 8–15 天」这类中英混排。这 120 个标签已统一成一套中文词汇（材质 / 货号 / 加工类型 /
加工工艺 / 加工精度 / 最大直径 / 最大长度 / 公差 / 表面粗糙度 / 打样周期 / 生产周期 / 年剩余产能 / 年最大产能），
删掉 21 行电商属性，数值全部本地化并补齐单位 —— 现在中英文两个站的规格表读起来是同一套写法。

最后一层是产品页的描述。英文 40 页里有 23 页的 `meta description` 还是抓取模板（「X manufactured by Dongguan
Xingyoujia Hardware Technology Co., Ltd. Product Name: … Specification: 38X20.5mm Material: …」），中文 40 页里
有 31 页的描述是从「应用场景 / 适配零件」列表里截断的半句（「…适配零件： 与编码器（脉冲式旋钮）或」）。现在 80 页每页一句：
正文里有完整、158 字以内的开头句就直接用，否则按规格表拼一句
（英文「Adjusting knob — custom-manufactured in aluminum alloy — 38 × 20.5 mm, tolerance ±0.01 mm. Made to drawing
by Dongguan Xingyoujia, ISO 9001 certified.」；中文「调节旋钮——东莞兴友佳按图定制，铝合金，公差 ±0.01 mm。ISO 9001
体系，来图报价。」）。同一个字符串同时写进 `meta description`、`og:description`、`twitter:description` 和 Product
JSON-LD，四处不会再各说各话；80 条描述互不重复。

拼描述时又翻出一批平时浏览看不出来的数据问题：`Material: 6063`（只有合金号）、`Material: 45 steel`（只有钢号）、
公差格里放着整句英文「Per drawing — typically ±0.01 mm turned / ±0.05 mm stamped」、材质格写成
「… or aluminium — per drawing」又被当成尺寸读、以及 DC 电源铜片正文把 C1100 写成「紫铜（Purple copper）」——
和本轮早先那个把锡青铜写成「紫铜」的机器翻译是同一个毛病。这些都在源头表里改掉了。
同轮还修掉两个只在宽屏才出现的可访问性问题：WhatsApp 悬浮按钮的白字压在 `#25d366` 上只有 **1.98:1**
（文字标签在 ≥1280 px 才显示，之前的扫描视口更窄所以漏检），现改为 `#0f7a4d`（**5.37:1**）；
`p-Perming_sheets.html` 有两个 `aria-label` 相同的滚动区域，已加上「, 1 of 2」「, 2 of 2」区分。

验证：axe 复扫改写页与全站 0 违规；`audit-a11y` 全零；`linkcheck` 18,244 链接 0 断链；JSON-LD 278 块 0 错误。

### 布局溢出与可复跑的 axe 扫描（本轮）

之前的 axe 扫描依赖工作区外的工具，无法随时复跑。现在把 `axe-core` 4.10.2 和 Playwright 的 Chromium 装在
`_aa/`（仓库之外），`_aa/axe-all.mjs` 会通过本地预览服务把 `site/` 下每个 HTML 都跑一遍，按规则分组打印失败
节点和对应标签。视口宽度作为参数传入，桌面和手机用同一个脚本：

```bash
cd C:/PROJ/_aa && node axe-all.mjs 1280 900   # 桌面
cd C:/PROJ/_aa && node axe-all.mjs 390 844    # 手机
```

按 1280×900 跑，抓到两个之前更窄视口没发现的问题：

| 问题 | 范围 | 处理 |
|---|---|---|
| `landmark-unique` —— 同一页两个 `role="search"` 地标（页头搜索框 + 页内搜索框） | `search.html`、`zh/search.html` | 页内表单补 `aria-label="Search the site"` / `aria-label="站内搜索"` |
| 横向溢出 28 px | 55 个页面（博客、新闻列表） | `.grid-blog` 的列宽是 `repeat(3, 1fr)`，`1fr` 的下限是 min-content，卡片固有 340 px 撑破了 820 px 的容器 |

网格问题统一改成 `minmax(0, 1fr)`，涉及 `.grid-blog`、`.grid-products`、`.gallery`、`.adv-grid` 的所有断点
（产品网格和优势网格早就在子元素上写了 `min-width: 0`，所以只有博客列表溢出）。改完三列各 256 px，正好铺满。

修改后在四个视口把 280 页全跑了一遍，**全部 0 违规、0 横向溢出**：

| 视口 | 页面 | axe 违规 | 横向溢出 |
|---|---|---|---|
| 1280×900 | 280 | 0 | 0 |
| 1024×768 | 280 | 0 | 0 |
| 768×1024 | 280 | 0 | 0 |
| 390×844 | 280 | 0 | 0 |

缓存版本号已提到 `site.css?v=33`、`zh.css?v=26`（280 页）。

### 动效层（本轮）

给站点加了一层克制的动效，仍然不引第三方动画库、运行时不请求任何 CDN。观察逻辑在新文件
`assets/js/motion.js`（280 页都在 `site.js` 之后加载），样式写在 `site.css` 末尾。

**怎么降级**：所有会“藏内容”的规则都限定在 `html[data-motion="on"]` 下，而这个属性只有 `motion.js` 在系统
没要求减弱动效、且浏览器支持 `IntersectionObserver` 时才加。关掉 JS、浏览器不支持、或用户在系统里开了
“减少动态效果”，没有任何规则命中，页面和这一轮之前完全一样。位移用独立的 `translate` 属性而不是 `transform`，
所以不会和产品卡片 hover 的 `translateY` 打架。

| 动效 | 位置 | 做法 |
|---|---|---|
| 滚动揭示 | 栏目标题、产品/博客卡片、优势项、统计数字、相册与证书图、合作 logo、表单面板、侧边导航、联系方式 | 透明度 0→1、上移 24 px→0，0.7 s；同级元素错峰 60 ms，最多 4 级 |
| 标题红线 | 没有 tab 行的 `.section-head` | 46 px 红条随标题从 `scaleX(0)` 展开 |
| 筛选 tab | 产品/博客筛选行 | 下划线改为从中间展开，不再突然出现 |
| 页头 | 全部页面 | 滚动超过 8 px 后淡入投影 |
| 阅读进度 | 全部页面 | 顶部 2 px 渐变条，按滚动比例 `scaleX`，60 px 后才出现，`aria-hidden` |
| 首屏 | 首页 | 当前轮播图缓慢放大 1.004→1.06（7 s） |
| 内页横幅 | 内页 | 图片在标题后视差上移最多 46 px |
| 卡片与链接 | 产品/博客卡、相册、logo、优势项、页脚链接、导航 | hover 上浮、图片放大、图标微旋、下划线展开；全部包在 `@media (hover: hover) and (pointer: fine)` 里 |
| 按钮 | `.btn-red` | hover 时一道白色高光斜扫过 |
| 抽屉、语言菜单、页面过渡 | 全部页面 | `xyj-slide`、`xyj-pop`，view transition 用 0.16 s / 0.3 s 交叉淡入淡出 |

**揭示的时序**：`motion.js` 每页打一次标，软导航换掉 `<main>` 后由 `soft-nav.js` 调 `window.__xyjInitMotion()`
重新打标。首屏内（上边缘已在视口里）的目标直接标记为已显示——它本来就是可见的，这时再藏起来只会闪一下；
只有折叠线以下的目标才隐藏，而且“先隐藏、后挂过渡”，所以任何元素都不会出现淡出的反向动画。观察器用
`rootMargin: 0px 0px -70px 0px`，元素进到折叠线上方一点就开始播。

**验证**：axe 现在可以在“静态态”（等于这一轮之前的样子）下跑：

```bash
cd C:/PROJ/_aa && REDUCED=1 node axe-all.mjs 1280 900   # 关掉动效
cd C:/PROJ/_aa && node axe-all.mjs 1280 900 blog.html   # 开动效，抽一页
```

- 减弱动效 + 1280×900，280 页：**0 违规、0 横向溢出**。
- 开动效抽样（首页、关于、博客、联系、产品、能力、一篇新闻、一个产品页、`zh/index.html`）：**0 违规**，
  进度条和隐藏的揭示目标都没有引入问题。
- 以 `blog.html` 抽查时序：首卡 top=922（在首屏外），24 张卡处于“已隐藏 + 已挂过渡”、60 张已显示；把第 7 张
  滚进视口后 60 ms 仍是 opacity 0 且没有运行中的动画（说明隐藏那一步没有过渡），0.9 s 后 opacity 0.46、
  错峰延迟 0.24 s，是淡入而不是淡出。
- 回归审计不变：`linkcheck` 280 页 18,524 条链接 0 断链；`jsonld-check` 278 块 0 坏 JSON、0 面包屑问题；
  `audit-a11y` 各项为 0；软导航和移动端抽屉都在 Chromium 里点过，无 console 报错。

缓存版本号提到 `site.css?v=34`、`site.js?v=28`、`soft-nav.js?v=3`，新文件 `motion.js?v=1`（280 页）。

### 地图：去掉谷歌，换成国内能用的三个入口（本轮）

联系页原来放的是“点击加载谷歌地图”的 iframe。对中文站的目标读者来说这东西基本打不开——国内访问不了谷歌地图，
所以中英两版现在都改成一幅厂区位置示意图加三个普通链接：

| 链接 | 指向 | 说明 |
|---|---|---|
| 高德地图 | `uri.amap.com/search?keyword=…&city=441900` | 国内安卓手机默认地图 App，命中率最高 |
| 百度地图 | `api.map.baidu.com/geocoder?address=…&output=html` | 桌面端兜底，没装高德时最常用 |
| 腾讯地图 | `apis.map.qq.com/uri/v1/search?keyword=…` | 微信内置地图，从微信分享点进来时顺手 |

三个链接都用同一个邮政地址（广东省东莞市凤岗镇油甘埔大龙工业区龙南路5号）去检索，落点由各家自己解析，**没有
编造经纬度**。面板本身是内联 SVG 画的街区示意图，标注了“位置示意图，非实际比例”，对读屏是 `aria-hidden` 的纯装饰，
真实地址在下面用正文重复一遍。

因为链接就是普通的 `<a target="_blank" rel="noopener">`，**不点就不会向任何地图服务发请求**，零第三方请求的承诺不变。
顺带发现中文页原来的“加载谷歌地图”按钮根本没绑事件（是个死控件），已随整段加载逻辑一起删掉，`zh.css` 里没人用的
`.map-block` 样式也清理了；中英两版隐私页的措辞同步改成“页面内不嵌入任何地图”。

验证：`contact.html` 和 `zh/contact.html` 在 1280×900、390×844 下 0 axe 违规、0 横向溢出、无 console 报错；280 页
`linkcheck`、`jsonld-check` 仍然全过。缓存号再提一版（`site.css?v=35`、`site.js?v=29`、`zh.css?v=27`、`soft-nav.js?v=4`）。

### 产品页动效：对齐参考站（本轮）

参考站产品页（`products_detail/44.html`）的“灵动”来自三样东西：WOW.js 的 `fadeInUp`（实测 102 个目标、
1 秒时长、0.2 秒延迟）、两个相关产品 Swiper 轮播（一屏 4 个、`autoplay: 3000`、`speed: 300`、循环），以及
滚动 150px 后给页头加的类名。

本轮把“入场节奏”和页头滚动反馈落到我们自己的产品页上。我们的产品页末尾本来就有一块相关产品
（`.grid-products` 里四张卡片，配 `All products` 链接），所以唯一没照搬的是自动轮播：它每三秒把内容在读者
指针底下挪一次，要合规就得再配一个暂停按钮（WCAG 2.2.2），手机上也不如现在这样上下堆叠好读。轮播真正提供的
是入场节奏，这部分已经跟着卡片网格的逐张浮起一起过来了。

| 改动 | 细节 |
|---|---|
| 详情页入场 | reveal 名单加入 `.product-detail__media`、每一条 `.spec-line`、`.product-detail__actions`、`.form-note`；规格行沿用同级 60ms 错峰，表格逐行浮起 |
| 图片悬停 | 图片 0.7 秒放大到 1.045，容器浮起一层柔阴影；只在 `@media (hover: hover) and (pointer: fine)` 下生效 |
| 规格行悬停 | 指针所在行铺一层 `#f7f8fc` |
| 回到顶部 | `site.js` 在每页注入一个 `.to-top`：滚动超过 600px 淡入，非减弱动效时平滑滚动，键盘用户焦点移到页面 `<h1>`，中文页带中文标签 |

按钮由 JS 生成、放在 `<main>` 外面，软导航换页不会丢；没有 JS 就不会出现，也就无需改 280 个 HTML。
减弱动效或没有 `data-motion` 时按钮仍然可用，只是不做淡入、直接跳顶。

验证：开启动效全站 280 页 @1280×900 axe **0 违规**；产品页 390×844 无横向溢出，按钮在 WhatsApp 悬浮球上方
14px；减弱动效运行下没有 `data-motion`、没有 reveal 目标、没有平滑滚动；`linkcheck` 18,524 链接 0 断链，
`jsonld-check` 278 块 0 错误，`audit-a11y` 全零。缓存号：`site.js?v=30`、`motion.js?v=2`。

### 动效第三轮：横滑、淡入、计数、边缘提示与方向过渡（本轮）

第 16 节那层动效已经干完了主要的事（滚动揭示、悬停、阅读进度），这一轮补的是“被看着”的细节。三条规矩没变：
不引第三方运行时；位移只用独立的 `translate`，不碰卡片悬停已经在用的 `transform`；所有会藏、会动的规则都
挂在 `html[data-motion="on"]` 下。

| 改动 | 位置 | 做法 |
|---|---|---|
| 相关产品手机版 | 80 个产品页（英 40、中 40），≤640px | 四张卡从 2×2 变成一条可横滑、带吸附的卡片带：列宽 72%、间距 14px、负边距铺到容器外，第一张贴左边、第二张露一角。**不自动轮播**，读者不滑就完全不动（WCAG 2.2.2）。JS 只在真的溢出时加 `tabindex="0"`、`role="group"` 和取自“相关产品”标题的 `aria-label`，宽过 640px 再移除；卡片强制 `content-visibility: visible`，避免滑到一半某张卡高度塌陷让整条带子跳一下 |
| 图片淡入 | 每个 `<main>` 里首屏之外、尚未加载完的图 | 加载完成（或失败）后 0.55 秒内透明度 0→1，8 秒兜底；已加载的、首屏内的，以及首屏、内页横幅、品牌区、logo 墙里的图都不动；宽高本来就写死了，不会引起回流 |
| 统计计数 | 首页与关于页的四格数字带 | 数字包进 `.stat__val`，用 `tabular-nums` 并把盒子锁到终值宽度，标签和旁边的格子全程不动；1 秒 ease-out，年份 1999 从 1959 起跑，其余从终值的 10% 起跑；数字带滚进视口才触发；中途 `data-motion` 被去掉就直接写终值 |
| 表格边缘提示 | 所有 `.table-scroll` | 滚动和窗口变化时切换 `is-xscroll`、`at-start`、`at-end`，被切掉的那一边浮出内阴影，滑到那一端就消失。用 `box-shadow` 而不是 `mask`，可滚动区域的焦点轮廓不会被裁掉 |
| 方向感软导航 | 走软导航的页面（产品分类、应用页） | 前进：旧页向左退 24px（0.18s），新页从右 24px 进（0.34s）；后退反向。快照位移期间 `.vt-run` 给 `overflow-x: clip`，过渡结束（`transition.finished`，另有 900ms 兜底）清掉 `data-navdir` 和 `.vt-run`；只在支持 `startViewTransition` 且动效开启时生效 |
| 筛选重新入场 | 产品/博客分类 tab | 切分类时用 `window.__xyjReplayReveal()` 让卡片以 45ms 错峰重播一次入场；博客“加载更多”仍交给观察器自然淡入 |

测边缘提示时顺手挖出一个布局 bug：`about.html` 里有个内联的 `grid-template-columns: 1.15fr .85fr` 从不塌陷，
390px 下表格只剩 183px 可用，旁边还挤着 135px 的文字列。现在换成 `.split-table` 类，900px 以下改单列——这本来
就是 `zh/about.html` 单列正文的形态，中英两版现在一致了。

**验证**（Playwright 真跑 Chromium，截图在 `C:/PROJ/_tmp/r13`）：

- 开动效全站 280 页 axe：**1280×900、1024×768、768×1024、390×844 四个视口均 0 违规、0 横向溢出**。扫描器现在
  会先等运行中的动画停下来再跑 axe：标题淡入到一半时合成出来的颜色确实对比度偏低，axe 报得没错，但这是测试
  时序抖动而不是页面缺陷（第一轮 390 有 3 个页面这样报，等动画结束再跑全部复现不了）。
- 减弱动效 @390×844 与 1280×900：没有 `data-motion`、没有 reveal 目标、数字已是终值、没有 `.img-fade`、
  没有表格 class 和内阴影、相关产品回到 2×2、也没有补 `tabindex`/`role`/`aria-label`——就是这一轮之前的页面。
- 390×844 的相关产品（`p-Pulley.html`）：scrollWidth 1090 / client 390，四张卡各 252px，`scroll-snap-type: x mandatory`，
  `tabindex="0"`、`role="group"`、label 为“Related products”；整页横向溢出 0；滑到末尾最后一张距右边缘 20px。
- 1280×900 的计数：滚动到位 240ms 时采样 1987 / 2818+ / 57+ / 57+，1.6 秒后 1999 / 4500+ / 100+ / 100+；
  标签相对格子的偏移前后都是 `[96px, 0]`，没有位移。
- 390×844 的表格（`about.html`）：`table-scroll is-xscroll at-start`，右侧内阴影；滑到末尾变 `… at-end`，
  阴影换到左侧。
- 1280×900 软导航（products-cnc-machined-parts → products-cnc-lathe-accessories）：100ms 时 `data-navdir="fwd"`
  和 `.vt-run` 已在、地址已换，1.1 秒后都清掉，文档宽度始终没超过视口；`goBack()` 同样走 `back`。
- 长列表：84 张博客卡全部展开，CPU 降速 4× 下 9 秒从头滚到尾：539 帧，平均/p50/p95/p99 都是 17ms，
  **没有一帧超过 50ms，滚动期间没有长任务**，1280×900（页面高 14,038px）和 390×844（37,888px）都一样。
- 回归审计不变：`linkcheck` 280 页、18,524 条链接、2,319 张图、**0 断链**；`jsonld-check` 278 块、0 坏 JSON、
  0 面包屑问题；`audit-a11y` 全零；`tools/sitemap-lastmod.mjs` 重写 278 条 URL。
- 缓存号 280 页统一提到 `site.css?v=36`、`motion.js?v=3`、`site.js?v=31`；用到软导航的 16 页 `soft-nav.js?v=5`；
  `zh.css` 未改，仍是 `v=27`。

### 上线

1. 把 `site/` 里的文件上传到支持 PHP 7.4+ 的空间根目录。
2. 改 `contact.php` 顶部的 `RECIPIENT`（收件邮箱）；如主机要求 SMTP，把 `mail()` 换成 PHPMailer。
3. 把 `sitemap.xml`、`robots.txt` 里的域名换成正式域名，配置 SPF/DKIM。
4. 确认 PHP 临时目录可写（`sys_temp_dir` / `upload_tmp_dir`）：超过约 16 KB 的请求体会先落到临时文件，
   目录不可写时正文被丢弃，长询盘会莫名返回 422。
5. 旧地址 301：Apache 把 `site/.htaccess` 放到站点根目录，开 `mod_rewrite`、`AllowOverride FileInfo`
   或 `All`；nginx 把 `site/deploy/nginx-zh.conf` 粘进 `www.` 的 `server {}`、`nginx-en.conf` 粘进
   `en.` 的 `server {}`。详见 8.6。
6. 性能与安全响应头：nginx 把 `site/deploy/nginx-headers.conf` 粘进 `server {}`（gzip + 静态资源一年缓存 +
   HTML 不缓存 + 四个安全头）；Apache 用 `site/deploy/apache-headers.conf`（已自动追加到 `.htaccess`），
   需要 `mod_deflate`、`mod_expires`、`mod_headers`。实测 `site.css` 27,505 → 6,756 B（-75%）。详见 8.7。
7. 改完 CSS/JS 记得把 `?v=` 号加一（英文 22、中文 24）。
8. 域名和 SPF/DKIM 生效后，从线上表单真发一封询盘，确认能进收件箱、回复地址正确；再随手打开几条旧地址
   （`/products_detail/40.html`、`/News-Detail/2027290124975710208.html`）确认是 301 而不是 404。

产品品类切换现在是在当前页内换内容：地址栏更新、滚动位置不动、可直接后退，不再整页刷新跳回顶部（详见 8.8）。
链接本身仍是普通链接，关掉 JS 或请求失败时照常跳转。

### 已知边界

页面路径是我们自己的（原站 `products_detail/40.html`，这里 `zh/p-Nail_drill_bit.html`），但原站发布过的
603 个旧地址都会 **301** 过去——旧链接、搜索引擎收录、外部反链都不会 404；只覆盖原站真实发布过的地址，
自己编的路径仍然是 404。视觉是重绘而非像素级复制；6 个标签页用 `tags.html` + 搜索代替；城市页是 12 个
真实产业带，不是原站 403 个门户页的镜像。原站 60 个单图相册页已经合成一个相册页（59 张、可筛选、可放大）。
还可以按需补：视频页、资料下载、像素级视觉。
