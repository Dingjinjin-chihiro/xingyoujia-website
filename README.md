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
| Pages | **254** — 150 English + 104 Chinese |
| Products | **40** detail pages in 4 families (10 / 11 / 12 / 7) + 4 category landings |
| Articles | 84 English, 37 Chinese |
| Site search | client-side index: 141 English entries, 88 Chinese entries |
| Styling | `assets/css/site.css` (one file, tokens at the top) + `assets/css/zh.css` |
| Scripts | `site.js`, `news.js`, `search.js`, `search-index.js`, `zh-search.js`, `zh-search-index.js` |
| Backend | `contact.php` (PHP 7.4+), JSON responses |
| Repository | git, 3 branches, 616 tracked files, 24 MB — [GitHub (public)](https://github.com/Dingjinjin-chihiro/xingyoujia-website) |
| Verified | 254 pages · 16,175 internal links · 3,214 asset references · 0 broken |
| Weight | 20.2 MB of images (was 52.2 MB); mobile image payload 2.3 MB on the blog index, 0.6 MB on the home page |

---

## 2. Repository and branches

The repository holds two navigation variants of the same site; a third branch on top of `nav-capabilities`
carries the performance and structured-data work (section 11). Apart from navigation and that work, the
branches are identical.

| Branch | Header / drawer navigation |
|---|---|
| `main` | The reference site's navigation: Home / About Us / **Product** / **Application** / Blog / Contact Us (中文：首页 / 关于我们 / 产品中心 / 应用领域 / 新闻动态 / 联系我们) |
| `nav-capabilities` | The navigation originally requested: Home / About Us / **Services** / **Capabilities** / **Industries** / Contact (中文：首页 / 关于我们 / 服务 / 能力 / 产业 / 联系方式) |
| `nav-capabilities-upgrade` | Same navigation as `nav-capabilities`, plus the image, loading-hint and JSON-LD work described in section 11 |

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
| Contents | 616 tracked files, ~24 MB, largest file 346 KB |
| Description / homepage | bilingual site, 254 pages · https://www.dgxingyoujia.com/ |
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

### 3.1 Shared shell — on every one of the 254 pages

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
- **Cache-busted assets**: `site.css?v=21` (English) and `?v=23` (Chinese) — see 8.5.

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
- **Search** (`search.html`): client-side over a pre-built JSON index (141 English entries, 88 Chinese),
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
  click-to-load Google map (no third-party request until the visitor asks for it) and an FAQ.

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
- `sitemap.xml`: 252 URLs (149 English + 103 Chinese, 404 pages excluded) with alternates.
- `robots.txt` allowing everything and pointing at the sitemap.
- Human-readable URLs (`p-Pulley.html` rather than `products_detail/40.html`).
- Breadcrumb trail on every inner page; descriptive `alt` text from the reference where it existed.

### 3.11 Accessibility

- Skip link, landmarks, one `<h1>` per page, logical heading order.
- `aria-label` on icon-only controls, `aria-current` on the active nav item, `role="status"` +
  `aria-live` on form feedback, `aria-hidden` on decorative SVGs.
- Visible focus styles; the drawer is keyboard operable and closes on Esc.
- Every one of the 2,229 `<img>` elements carries an `alt` attribute (606 are `alt=""` for
  decorative repeats); no image is missing the attribute.
- `prefers-reduced-motion` disables transitions, animations and the hero autoplay.

### 3.12 Performance and privacy

- No third-party requests at page load: fonts are system fonts, icons are inline SVG, the map only loads
  when clicked.
- Responsive images: `srcset` with 800 px WebP variants and per-context `sizes`, `loading="lazy"` below
  the fold, `decoding="async"` everywhere, real dimensions on cards to avoid layout shift.
- The hero image is preloaded with `fetchpriority="high"`; phones get a 47 KB WebP instead of a 208 KB JPEG.
- One CSS file, one small JS file per concern, no framework payload.
- No cookies, no analytics, no tracking pixels.

### 3.13 Responsive behaviour

- Breakpoints at 1200 / 980 / 900 / 700 / 640 px.
- Below 980 px the navigation collapses into the drawer, the hero shortens, the WhatsApp float becomes
  an icon.
- Tables never force the page sideways: every table sits in a `.table-scroll` wrapper that scrolls
  inside itself on phones.
- Verified at 390 px on every page type: `scrollWidth` equals the viewport width (no horizontal
  overflow), including the 40 product pages and the 84 articles.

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
| Privacy + 404 | 2 | 2 | |
| **Total** | **150** | **104** | **254** |

`assets/images/` holds 229 image files (production photos, product shots, certificates, partner
logos, team photos, Chinese article images).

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
| `zh-search.mjs` | Rebuilds `assets/js/zh-search-index.js` (87 entries) |
| `stub-products.mjs` | Adds the four made-to-drawing parts: photos, data records, English pages, cards, tabs, search entries |
| `nav-variant.mjs` | Rewrites header + drawer navigation to the Services/Capabilities/Industries variant |
| `sitemap.mjs` | Rebuilds `sitemap.xml` with `hreflang` alternates (252 URLs) |
| `gallery-build.mjs` | Builds `gallery.html` / `zh/gallery.html` from the 59 crawled album photos: shell from the equipment page, WebP variants, inline filter + lightbox, JSON-LD |
| `add-gallery-links.mjs` | Adds the gallery link to every footer (and the five About side-navs), sitemap and both search indexes |
| `linkcheck.mjs` | Crawls every page, resolves every `href`/`src`, reports broken links, missing titles/descriptions/H1 |
| `altcheck.mjs` | Separates "missing alt attribute" from "empty alt", so decorative images are not false positives |
| `statcheck.mjs` | Per-language page / link / asset counts |

Order after a data change:

    node C:/PROJ/tools/zh-build.mjs
    node C:/PROJ/tools/zh-search.mjs
    node C:/PROJ/tools/sitemap.mjs
    node C:/PROJ/tools/linkcheck.mjs     # expect "broken 0"
    node C:/PROJ/tools/statcheck.mjs

The English tree has no generator — it is edited directly, and `stub-products.mjs` is the only script
that touches it.

---

## 7. Verification

Every number below is reproducible with the scripts in section 6.

| Check | Result |
|---|---|
| Pages crawled | 254 (150 EN + 104 zh) |
| Internal links | **16,175** — 0 broken |
| Asset references (CSS, JS, images, PHP) | **3,214** — 0 missing |
| `<img>` elements | 2,229 — 0 without an `alt` attribute (606 are `alt=""`, decorative) |
| `<title>` / meta description / `<h1>` | present on every page (0 empty) |
| Per language | EN 150 pages / 9,837 links / 1,862 assets — zh 104 / 6,338 / 1,352 |
| Sitemap | 252 URLs with `hreflang` alternates |
| Search index | 141 English entries, 88 Chinese entries |
| Product coverage | 40 / 40 pages carry a specification block (material, process, tolerance) |
| Structured data | JSON-LD on 224 pages; every block parses as valid JSON |
| Responsive images | 1,670 `srcset` references, 0 missing files |
| Mobile (390 px) | every page type: `scrollWidth` = viewport width, no horizontal overflow |
| Language switch | tested both directions; an English-only article lands on `zh/blog.html`, not a 404 |

Browser checks (Chromium, 1440 px and 390 px): home, about, products, product detail, family landing,
application, article, blog index, tags, search, contact, inquiry, 404, plus the four new product pages in
both languages — drawer opens, hero slider runs, tabs filter, "Load more" grows the list, search returns
ranked results and a proper empty state, the inquiry form validates inline and falls back to `mailto:`.

**Not verified**: `contact.php` was reviewed line by line but never executed — the build machine has no
PHP. Run `php -l contact.php` and send one test inquiry after deploying.

---

## 8. Run, configure, deploy

### 8.1 Static preview

    cd site
    python -m http.server 8790
    # http://127.0.0.1:8790/index.html

### 8.2 Preview with a working form

    cd site
    php -S 127.0.0.1:8790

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

### 8.5 Asset versioning

Every page links `assets/css/site.css?v=21` (English) and `?v=23` (Chinese, `const V` in
`tools/zh-lib.mjs`) plus the scripts with the same query. After editing `site.css` or `site.js`,
bump that number in every page — otherwise browsers keep serving the old file.

---

## 9. Known limits

- **URLs are not the reference's.** Pages are `p-Pulley.html`, not `products_detail/40.html`. A 1:1
  URL mirror with 301 redirects is possible but not implemented.
- **Visual identity is rebuilt, not pixel-copied.** Same layout, colours and photography; typography,
  spacing and radii are ours, and the mobile behaviour is deliberately better than the reference's
  300.cn template.
- **60 reference photo-album pages** (`Atlas_Detail/*.html`, one photo each) are represented by nine team
  photos on the company page.
- **6 reference tag pages** are replaced by `tags.html` plus site search.
- **JSON-LD lives on `nav-capabilities-upgrade`** (section 11), not on `main`.
- **English articles are AI-written source text** — they were published that way by the reference site and
  the pages keep its disclaimer. They are marketing copy, not technical documentation.
- **The PHP handler is untested in this environment** (see section 7).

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
| `globalSearch` site search | rebuilt as a standalone search page with its own index (140 EN / 87 zh entries) |
| `taglist` / `tagdetail` tags | `tags.html` + search (the 6 individual tag pages are not reproduced) |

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
| `Atlas_list`, `Atlas_Detail/*` (60 URLs) | photo albums, one photo per page | 9 of the photos are used on the company page |
| `Prototype` 1-5 | template pages | not copied - no content |
| `yunzixun`, `sunmeng` | template pages | not copied - no content |
| `successfully` | thank-you page after submit | replaced by the inline success message |
| `csprodetail`, `cscity`, `cstlist`, `En_citylist` | city / region landing pages (SEO matrix) | **not copied** - empty shells on the reference, but the only missing item with real SEO value |

### 10.3 Added here, not on the reference

- Standalone search page with a pre-built index, and a tag hub page.
- Four static product-family landing pages (the reference only has filtered lists).
- Real 404 page, privacy page, standalone inquiry page.
- Inquiry form fallback to `mailto:` when PHP is absent, and per-page translatable form messages.
- `hreflang` alternates on all 68 twin pages, and a 250-URL sitemap with alternates.
- Skip link, `aria-live` form status, `prefers-reduced-motion` handling, keyboard-operable drawer.
- In-table horizontal scrolling on phones, so wide specification tables never push the page sideways.
- Cache-busting asset versions.

### 10.4 Conclusion

- Against the functions the reference **actually uses**: all copied.
- Against the reference's **URL inventory**: 9 groups absent, 8 of them template shells with no content.
  The one real gap is the city landing-page matrix, which is a capability worth building rather than
  content that was missed (the reference's own city pages are empty).
- Optional next steps, in value order: city landing pages, video page (needs an asset), download centre
  (needs PDFs), a 60-photo album page.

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
| **Net** | **images 52.2 MB → 20.2 MB; 351 files** |

Responsive `srcset` with per-context `sizes` is now on 828 `<img>` elements (1,670 references, none missing):
cards ask for 46 vw on phones and 400 px on desktop, article heroes for 100 vw, product gallery images for 460 px.

Measured image payload per page (same markup, phone picks the 800 px file):

| Page | Desktop | Phone |
|---|---|---|
| `blog.html` (75 images) | 7.36 MB | **2.34 MB** |
| `index.html` (25 images) | 2.00 MB | **0.56 MB** |
| `news-109.html` (7 images) | 0.69 MB | **0.17 MB** |
| `products.html` (44 images) | 1.06 MB | **0.61 MB** |

### 11.2 Loading hints

- `decoding="async"` on all 2,229 images, so decode never blocks the main thread.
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
| Every page with a breadcrumb | `BreadcrumbList` matching the visible trail | 221 |

All 224 blocks parse as JSON; every URL inside points at `https://www.dgxingyoujia.com/`.

### 11.4 Tooling added

All scripts live in `C:/PROJ/tools` (outside the repository, like the rest of the build tooling):
`img-opt.py`, `img-800.py`, `img-dims.py`, `img-decoding.mjs`, `img-srcset.mjs`, `hero-srcset.py`, `hero-srcset.mjs`,
`jsonld.mjs`, `jsonld-check.mjs`, `srcset-check.mjs`, `page-weight.mjs`, `mobile-weight.mjs`, `unused-images.mjs`.

### 11.5 Re-checked after the change

254 pages · 16,175 internal links · 2,229 `<img>` · 1,670 `srcset` references · **0 broken, 0 missing**. Chromium
screenshots at 1440 px and 390 px: the home hero, the product grid, the blog index and an article all render
identically. The image re-encode was checked against the alpha channel first — the only image with real
transparency is the industry-page cutout, which keeps its alpha in WebP.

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
3. **中文站。** 用原站自己的中文页面生成 103 个内容页（相册页单独生成，中文站合计 104 页），文件名与英文站一一对应，语言切换就是换路径。中文文章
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
- **搜索与标签**：站内搜索（英文 141 条 / 中文 88 条索引，多词 AND，标题优先排序，空结果提示），11 个标签直达搜索。
- **询盘表单**：姓名/公司/邮箱/电话/国家/数量/工艺/材料/项目说明，前端校验与页内提示，fetch 提交 JSON，蜂蜜罐
  防垃圾、服务端长度限制与邮箱校验、防邮件头注入；没有 PHP 时自动降级成 mailto 链接，不会卡死。
- **中文站**：104 个页面、中文规格表头、中文表单提示、中文搜索、中文 404，语言切换不 404。
- **可访问性与性能**：全站 2,229 张图都有 alt（606 张装饰图为空 alt）、键盘可操作抽屉、表单状态 aria-live、
  系统字体、图片懒加载、地图点击后才加载、无第三方请求。

### 功能对照（原站 vs 现在）

**抄了并且能用**：首页轮播/产品推荐/数字/行业切换/优势/新闻/询盘；产品分类→详情→规格表→相关产品→询价
（还多了实时计数、关键词过滤、可分享链接）；新闻列表/分类/详情/相关阅读；6 个行业页与全部公司页；联系方式、
询盘表单、WhatsApp；语言切换、面包屑、页脚、sitemap（hreflang 比原站完整）；globalSearch 站内搜索；标签页。

**有意没抄**：AISearch（要平台后端）、DigitalCard 电子名片（正文 119 字符）、Video（672 字符空壳）、
download_list（无资料可下）、faq 4 个页面（用联系页 FAQ 代替）、
Prototype 1–5、yunzixun/sunmeng、successfully 成功页（改用页内提示）。这些在原站都是只有导航和页脚的模板页，
实测正文 119–672 字符。

**唯一真正缺的功能**：csprodetail / cscity / cstlist / En_citylist 那套**城市落地页（SEO 矩阵）**——原站自己
也是空壳，但这是值得做的一块。

**我们额外加的**：公司相册页 `gallery.html`（原站 Atlas 60 张照片去重后 59 张，分类筛选 + 灯箱）、独立搜索页、
标签聚合页、4 个静态分类落地页、404、隐私页、独立询盘页、mailto 降级、全部页面的 hreflang、252 条 sitemap、
跳过导航 / aria-live / 减少动效、手机端表格内滚动、资源版本号。

**结论**：按“原站真实在用的功能”算全部抄到；按“原站 URL 清单”算少 9 类，其中 8 类是内容空壳。
后续值得补的：城市落地页 → 视频页 → 资料下载（相册页已在此分支补上）。

### 验证结果

254 个页面、16,175 条内链、3,214 个资源引用，**0 失效**；每页都有 title、description、h1；390 px 下所有页面
类型无横向溢出；sitemap 252 条（含 hreflang）；产品 40/40 都有规格块；JSON-LD 224 页全部合法；
响应式图片 1,670 条 `srcset` 引用 0 缺失。`contact.php` 逐行审过但**没有在
本机执行**（这台机器没装 PHP），上线后先跑 `php -l` 再发一封测试询盘。

### 性能与结构化数据（`nav-capabilities-upgrade` 分支）

这一轮只减少下载量和补齐机器可读信息，不改视觉与交互。

**图片**

- 202 张图重压（最长边 1920、JPEG q82 渐进式、WebP q80，只有小于原图 92% 才替换）：52.2 MB → 24.8 MB
- 22 个行业页共用的透明抠图转 alpha WebP：489 KB → 65 KB
- 每张宽于 800 px 的图另出 800w WebP（204 张），首屏轮播再出 960/1280（8 张）
- 删除 146 个没有任何页面引用的文件：12.3 MB（含一个 469 KB 的 BMP 和重复的 hero 变体）
- 合计：图片 52.2 MB → **20.2 MB**；仓库 550 个文件 / 58 MB → **616 个文件 / 24 MB**

828 个 `<img>` 加了 `srcset` + `sizes`（1,670 条引用，0 缺失）。同一套页面实测手机端图片下载量：

| 页面 | 桌面 | 手机 |
|---|---|---|
| `blog.html`（75 张图）| 7.36 MB | **2.34 MB** |
| `index.html`（25 张图）| 2.00 MB | **0.56 MB** |
| `news-109.html`（7 张图）| 0.69 MB | **0.17 MB** |
| `products.html`（44 张图）| 1.06 MB | **0.61 MB** |

**加载提示**：2,229 张图全部 `decoding="async"`；首屏 hero 用 preload（`as="image"` + `imagesrcset` +
`fetchpriority="high"`）预载，第一张 `fetchpriority="high"`，其余仍 lazy。手机首屏拿到的是 47 KB 的 960w
WebP，而不是 208 KB 的 1920w JPEG。

**结构化数据（JSON-LD，共 224 页）**

| 页面 | Schema | 数量 |
|---|---|---|
| 首页（中英）| `Organization` + `WebSite`（含 `SearchAction` 站内搜索）| 2 |
| 产品页 | `Product`——名称、图片、描述、分类、材料、工艺、公差、品牌 | 80 |
| 新闻页 | `Article`——标题、描述、图片、发布时间（取自页面日期）、语言 | 121 |
| 有面包屑的页面 | `BreadcrumbList`——与可见路径一致 | 221 |

所有块都能被 JSON 解析，URL 统一指向 `https://www.dgxingyoujia.com/`。

### 仓库与推送

- 仓库：https://github.com/Dingjinjin-chihiro/xingyoujia-website （**公开**）
- 分支：`main`（原站导航）、`nav-capabilities`（服务/能力/产业 导航）、`nav-capabilities-upgrade`
  （性能与结构化数据优化）；克隆后默认在 `main`
- 体量：616 个文件、约 24 MB，最大单文件 346 KB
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

### 上线

1. 把 `site/` 里的文件上传到支持 PHP 7.4+ 的空间根目录。
2. 改 `contact.php` 顶部的 `RECIPIENT`（收件邮箱）；如主机要求 SMTP，把 `mail()` 换成 PHPMailer。
3. 把 `sitemap.xml`、`robots.txt` 里的域名换成正式域名，配置 SPF/DKIM。
4. 改了 CSS/JS 记得把 `?v=` 号加一（英文 21、中文 23）。

### 已知边界

URL 没有 1:1 照搬（原站是 `products_detail/40.html`，这里是 `p-Pulley.html`）；视觉是重绘而非像素级
复制；原站 60 个单图相册页用 9 张团队照代表；6 个标签页用 `tags.html` + 搜索代替。
以上每一项都可以按需补：URL 镜像 + 301、相册页、城市落地页、视频页、资料下载、像素级视觉。
