# tags.ge — store security systems (B2B)

A one-page Georgian website for tags.ge, an importer and supplier of store security equipment: RF, AM and RFID antennas, hard tags, labels, deactivators, detachers, safer boxes and RFID products.

Plain HTML, CSS and JavaScript with no dependencies. Open `index.html` in a browser to preview it. The live copy is at https://tags-ge.vercel.app.

```
tagsge/
├── index.html          the home page: HTML, CSS (in <style>), JS (at the end), Schema.org JSON-LD
├── p/<id>.html         one page per product family (42), served as tags.ge/p/<id>
├── assets/site.css     the home page's CSS, shared by the product pages
├── img/p/              product photos (WebP): 720×540, 480×360 card copies (-m) and 160×120 thumbnails (-s)
├── img/                hero image (hero-family.svg) and logo files
├── og-image.jpg        1200×630 social preview (Facebook, Messenger, LinkedIn, Telegram)
├── favicon.svg / favicon.ico / apple-touch-icon.png / icon-192.png / icon-512.png
├── site.webmanifest
├── sitemap.xml         home page and every product page, with their photos
├── robots.txt          open to search engines and AI assistants (GPTBot, PerplexityBot, ClaudeBot, Google-Extended…)
├── llms.txt            short plain-text summary of the business and catalogue for AI assistants
├── llms-full.txt       the same with every model and its specs
└── vercel.json         security headers and caching for a Vercel deployment
```

`index.html` is generated from the sources in `tools/tagsge/` at the repository root (see "Editing the catalogue" below). Small text fixes can still be made directly in `index.html`.

## Page

Light, minimal layout with a blue accent (`#1F5EFF`) and violet, teal and orange as secondary colours:

1. **Header:** the logo, a framed menu (კატალოგი, ტექნოლოგიები, ჩვენს შესახებ, კონტაქტი) whose highlight slides to the link under the pointer and to the section in view, the "ფასის მოთხოვნა" button, and a thin reading-progress line.
2. **Hero:** the headline, one line of text, a large blue "კატალოგი" button and the product image, followed by four service cards (measuring and selection, installation, service and warranty, restocking).
3. **კატალოგი:** a search box, a note that the catalogue shows the main models only and that anything else can be imported or made to order, category tabs, and product family cards. Each family (for example all sizes of one hard tag, or all 32 safer box sizes) is one card that opens a product window. See below.
4. **Technologies (RF, AM, RFID):** three cards comparing frequency, how the technology works, entrance width, strengths and best use.
5. **ჩვენს შესახებ:** experience, partnership with several of Georgia's largest retail companies, best prices, direct suppliers in **Turkey and China** (highlighted, with flags), fastest delivery, and a three-step "როგორ ვმუშაობთ" block (request → order from the factory in Turkey or China → delivery and installation).
6. **კონტაქტი:** phone (with a copy button) and address, the Google map in colour (on hover the card lifts and an "open in Google Maps" button appears), and the request form.

Animations are short and calm, and all of them switch off for visitors who ask for reduced motion.

## Catalogue

10 categories, 42 product families, 266 models, 213 product photos. The product data and photos come from the two supplier catalogues (EAS and RFID). Small catalogue photos were enlarged with Real-ESRGAN (4×) and all photos were cleaned to a white background.

- **Card:** photo, name, one-line description, number of models and the technology (RF, AM, RFID, NFC). A blue tick appears on the card once the family is in the request list.
- **Product window:** a large photo with thumbnails (each model with its own photo has one; clicking a table row also shows that model), the description, key facts, and a table with every model and its sizes, frequency and other specs. Visitors tick the models they need and press "ფასის მოთხოვნა".
- **Links:** every family and category has its own address, for example `tags.ge/#safer-boxes` opens the safer box window and `tags.ge/#detachers` shows the magnets category. The browser Back button closes the window.
- **Search** looks through names, descriptions, model numbers and specs (for example `T015`, `58 kHz`, `RFID`). When nothing matches, it invites the visitor to write, because anything can be ordered.
- On phones, each category is a swipeable row and the product window fills the screen.

### Editing the catalogue

The catalogue lives in `tools/tagsge/catalog.py` (categories, families, model tables, photo sources). After a change:

```bash
cd tools/tagsge
python3 catalog.py
node build.cjs ../../tagsge/index.html
```

`build.cjs` combines `template.html` (layout, CSS and JS), `catalog.json`, `images.json` (photo file names) into `tagsge/index.html` and writes `tagsge/sitemap.xml`. New photos go into `tagsge/img/p/` as 720×540 WebP plus a 160×120 `-s.webp` thumbnail; `images.py` is the script that produced the current set from the PDF catalogues.

## Contacts

Contacts live in `tools/tagsge/build.cjs` (the `C` object at the top); change them there and rebuild.

| What | Value | Where it appears |
|---|---|---|
| Phone (shown) | `+995 577 55 38 17` (the spaces are non-breaking) | mobile menu, contact section, form error message, JSON-LD `telephone` |
| Phone (dial link) | `+995577553817` | every `tel:` link |
| WhatsApp | `995577553817` | the request form sends its message here (`data-whatsapp`) |
| E-mail | none yet | add `EMAIL` back to `C` and to the contact section when the address exists |
| Address | `თბილისი, საქართველო` (city only) | contact section, JSON-LD `address`; add the street address once it is public |
| Map | `q=Tbilisi%2C%20Georgia` | the Google Maps `<iframe>` and the "რუკაზე გახსნა" link: put the street address there |
| Coordinates | `41.7151`, `44.8271` | `geo.position` / `ICBM` meta tags and JSON-LD `geo` |

## Request form

In the product window, visitors tick models and press **ფასის მოთხოვნა**: the family and the ticked models (for example "დამცავი ყუთები — S101, S105") are added to the form's "არჩეული პროდუქცია" list and the page scrolls to the form. Without ticks, the whole family is requested. Items can be removed with ×, and the list is saved in the visitor's browser, so it survives a reload.

The form asks for name and phone (required), shop or company, email and a comment. Its hint invites visitors to describe products that are not in the catalogue.

- **As shipped** (`data-endpoint=""`), sending the form opens WhatsApp with the whole request written out (name, phone, shop, products with models, comment), addressed to `data-whatsapp`. The visitor presses "send" in WhatsApp.
- **To receive submissions by e-mail instead**, set `data-endpoint` to a form service once there is an address. For example, with FormSubmit (free, no account): `data-endpoint="https://formsubmit.co/ajax/<your address>"`. The first submission sends an activation e-mail to that address; confirm it once. Any service that accepts a JSON POST and returns `{ "success": true }` works.
- A hidden honeypot field (`_gotcha`) filters out simple spam bots.

## SEO and AI search (GEO)

- **A page for every product.** Each of the 42 families has its own address (`tags.ge/p/round-tags`, `tags.ge/p/safer-boxes`…) with its own title, description, canonical link, breadcrumbs, photos, model choice, the full model table, related products and a request button that puts the chosen model on the home page form. On the home page the card links point at these pages; a normal click still opens the quick product window, a middle click opens the page.
- One `<h1>` per page, semantic sections, Georgian `lang="ka"`, canonical URLs on `https://tags.ge/`.
- JSON-LD: the home page has `LocalBusiness` + `WholesaleStore` (phone, contact point, map, area served, offer catalogue), `WebSite`, `WebPage` and an `ItemList` of the 42 product pages. Each product page has `BreadcrumbList`, `WebPage` and a `ProductGroup` with every model as a `Product` variant and its specs as properties.
- `sitemap.xml` lists 43 pages and 214 photos; `robots.txt` allows everything and names the major search and AI crawlers explicitly.
- `llms.txt` and `llms-full.txt` give AI assistants (ChatGPT, Perplexity, Claude, Gemini) a clean summary in Georgian and English, with links to every product page. They also carry the search words people use but the site itself avoids, such as „ანტიქურდული“.
- Plain wording Georgian shops use (ჩიპი, მაგნიტი, სტიკერი, დეაქტივატორი, ანტენა). „ანტიქურდული“ is not shown on the pages; it is kept in the keywords meta, JSON-LD `knowsAbout` and `llms.txt`.
- **Still to do by the owner:** verify `tags.ge` in Google Search Console and submit `https://tags.ge/sitemap.xml`; do the same in Bing Webmaster Tools (ChatGPT search uses Bing); create a Google Business Profile with exactly the same name, phone and address; get links from suppliers, partners and Georgian business directories. To show prices in Google results, add an `Offer` with a GEL price to the products.

## Deploy

- **Vercel:** project `tags-ge` (https://tags-ge.vercel.app). `tags.ge` and `www.tags.ge` are attached to it; the site moves to tags.ge once the domain's DNS points to Vercel: an `A` record for `tags.ge` and for `www` with the value `216.198.79.1`.
- **GitHub Pages:** once merged to `main`, the existing Pages workflow publishes this folder at `https://bekatab.github.io/first-repo/tagsge/`. The canonical URL still points to `https://tags.ge/`, so that copy doesn't compete with the real domain in search results.
- **Any static host** (Netlify, Cloudflare Pages, cPanel): upload the contents of this folder to the site root.

## Quality checks run

- End-to-end test (`tools/tagsge/e2e.cjs`, Playwright): tabs, search, product window (thumbnails, row photos, model ticks, Back button, Escape, deep links), request list and its persistence, form sending, About link, mobile menu and full-screen product window.
- No horizontal scrolling at 320, 360, 375, 390, 414, 768, 820, 1024, 1280, 1440 and 1920 px; every product window was opened on desktop and phone (photos load, model tables fit on desktop).
- `html-validate` (recommended rules): no errors.
- axe-core (WCAG 2 A/AA + best practices): no violations on desktop or mobile, for the page and inside the open product window.
- Page weight: about 65 KB gzipped for `index.html`; product photos load lazily (about 2 MB for all 426 files; most photos are 5–30 KB).
