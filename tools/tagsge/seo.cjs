// Search and AI-search extras for tags.ge, called from build.cjs:
//  - one indexable page per product family: p/<id>.html (served as /p/<id>)
//  - assets/site.css (the page's CSS, shared by the product pages)
//  - sitemap.xml with every page and photo, robots.txt that welcomes search and AI crawlers
//  - llms.txt and llms-full.txt: plain-text summaries for AI assistants
const fs = require('fs');
const path = require('path');

module.exports = function writeSeo(o) {
  const { families, categories, catById, imgs, photo, C, I, logo, keep, variants, esc, strip, SITE, outDir, templateHtml } = o;
  const P = '../';                                   // product pages live one folder down
  const img = photo;                                 // img/p/<name><suffix>.webp?v=<hash>, see build.cjs
  const abs = u => SITE + u;
  const today = new Date().toISOString().slice(0, 10);
  const trimDot = s => String(s).replace(/[.\s]+$/, '');
  const clip = (s, n) => { s = String(s); if (s.length <= n) return s; const cut = s.slice(0, n); return cut.slice(0, cut.lastIndexOf(' ')).replace(/[,:;—–\-\s]+$/, '') + '…'; };
  const pageUrl = f => SITE + 'p/' + f.id;

  // ---------------------------------------------------------------- shared CSS
  const css = templateHtml.match(/<style>([\s\S]*?)<\/style>/)[1];
  fs.mkdirSync(path.join(outDir, 'assets'), { recursive: true });
  fs.writeFileSync(path.join(outDir, 'assets', 'site.css'), css.trim() + '\n');

  const ppCss = `
.pp-header .header-inner{grid-template-columns:auto 1fr auto}
.pp-header .nav{justify-self:center}
.nav-pill a:hover{background:var(--accent-tint)}
@media (max-width:860px){.pp-header .header-inner{grid-template-columns:1fr auto}.pp-header .header-cta{display:inline-flex}}
.crumbs{display:flex;flex-wrap:wrap;align-items:center;gap:6px 8px;padding:24px 0 4px;font-size:13.5px;color:var(--muted)}
.crumbs a{color:var(--text-2);text-decoration:underline;text-decoration-color:var(--line-strong);text-underline-offset:3px}
.crumbs a:hover{color:var(--accent-hover)}
.pp-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);gap:clamp(24px,4vw,56px);align-items:start;padding:14px 0 48px}
.pp .pdp-media{position:sticky;top:calc(var(--header-h) + 18px);padding:0;border:0}
.pp .pdp-main{flex:none;aspect-ratio:4/3;border:1px solid var(--line)}
.pp .pdp-main img{transition:none}
.pp .pdp-info{overflow:visible;padding:0;gap:16px}
.pp .pdp-cat a{color:var(--accent-hover)}
.pp-title{font-size:clamp(28px,3.4vw,40px);line-height:1.2;letter-spacing:-.02em;font-weight:650;text-wrap:balance}
.pp .pdp-actions{position:static;background:none;padding:6px 0 0;margin-top:0}
.pp .vt-wrap{max-height:none}
.pp-section{padding:clamp(32px,5vw,56px) 0;border-top:1px solid var(--line)}
.pp-section h2{font-size:clamp(22px,2.4vw,28px);font-weight:650;letter-spacing:-.015em;margin-bottom:18px}
.pp-section .lead{margin:-8px 0 18px;font-size:15px}
.pp .catalog-note{margin:8px 0 0}
@media (max-width:860px){.pp-grid{grid-template-columns:minmax(0,1fr)}.pp .pdp-media{position:static}}
`;

  const head = (f, title, desc) => `<!DOCTYPE html>
<html lang="ka" dir="ltr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
<link rel="canonical" href="${pageUrl(f)}">
<meta property="og:type" content="product">
<meta property="og:site_name" content="tags.ge">
<meta property="og:locale" content="ka_GE">
<meta property="og:url" content="${pageUrl(f)}">
<meta property="og:title" content="${esc(f.name)} — tags.ge">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${abs(img(f.hero))}">
<meta property="og:image:width" content="720">
<meta property="og:image:height" content="540">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#FFFFFF">
<meta name="color-scheme" content="light">
<meta name="format-detection" content="telephone=no">
<link rel="icon" href="${P}favicon.ico" sizes="32x32">
<link rel="icon" href="${P}favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${P}apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400..700&amp;family=Noto+Sans+Georgian:wght@400..700&amp;display=swap">
<link rel="stylesheet" href="${P}assets/site.css">
<style>${ppCss}</style>`;

  const header = f => `
<a class="skip-link" href="#main">გადასვლა შინაარსზე</a>
<header class="site-header is-scrolled pp-header">
  <div class="container header-inner">
    <a class="brand" href="${P}" aria-label="tags.ge — მთავარი">${logo('lg-h')}</a>
    <nav class="nav" aria-label="მთავარი ნავიგაცია">
      <div class="nav-pill">
        <a href="${P}#catalog">კატალოგი</a>
        <a href="${P}#technology">ტექნოლოგიები</a>
        <a href="${P}#about">ჩვენს შესახებ</a>
        <a href="${P}#contact">კონტაქტი</a>
      </div>
    </nav>
    <a class="btn btn-primary btn-sm header-cta" href="${P}?add=${f.id}#contact">ფასის მოთხოვნა</a>
  </div>
</header>`;

  const footer = `
<footer class="site-footer">
  <div class="container footer-inner">
    <a class="brand" href="${P}" aria-label="tags.ge — მთავარი">${logo('lg-f')}</a>
    <nav class="footer-nav" aria-label="ქვედა ნავიგაცია">
      <ul>
        <li><a href="${P}#catalog">კატალოგი</a></li>
        <li><a href="${P}#technology">ტექნოლოგიები</a></li>
        <li><a href="${P}#about">ჩვენს შესახებ</a></li>
        <li><a href="${P}#contact">კონტაქტი</a></li>
      </ul>
    </nav>
    <p>© ${new Date().getFullYear()} tags.ge — დაცვის სისტემები მაღაზიებისთვის</p>
  </div>
</footer>`;

  const script = `
<script>
(function () {
  var main = document.querySelector('.pdp-main img'), hero = main.getAttribute('data-hero'), req = document.getElementById('pp-request');
  function show(src) {
    if (src && main.getAttribute('src') !== src) main.src = src;
    [].forEach.call(document.querySelectorAll('.pdp-thumb'), function (t) { t.setAttribute('aria-current', String(t.getAttribute('data-src') === src)); });
  }
  [].forEach.call(document.querySelectorAll('.pdp-thumb'), function (t) { t.addEventListener('click', function () { show(t.getAttribute('data-src')); }); });
  var opts = [].slice.call(document.querySelectorAll('.vopt'));
  function pick(b, photo) {
    opts.forEach(function (o) { o.setAttribute('aria-checked', String(o === b)); o.tabIndex = o === b ? 0 : -1; });
    var i = b.getAttribute('data-i');
    [].forEach.call(document.querySelectorAll('.vspec'), function (d) { d.hidden = d.getAttribute('data-i') !== i; });
    var n = document.querySelector('.vsel-name'); if (n) n.textContent = b.getAttribute('data-name');
    if (photo) show(b.getAttribute('data-src') || hero);
    if (req) req.href = req.getAttribute('data-base') + '&m=' + encodeURIComponent(b.getAttribute('data-name')) + '#contact';
  }
  opts.forEach(function (o) {
    o.addEventListener('click', function () { pick(o, true); });
    o.addEventListener('keydown', function (e) {
      var k = opts.indexOf(o), n = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = opts[(k + 1) % opts.length];
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = opts[(k - 1 + opts.length) % opts.length];
      if (n) { e.preventDefault(); n.focus(); pick(n, true); }
    });
  });
  if (opts[0]) pick(opts[0], false);
})();
</script>`;

  const relatedCard = g => `
        <article class="fam">
          <div class="fam-media"><img src="${P}${img(g.hero, '-m')}" alt="${esc(g.name)}" width="480" height="360" loading="lazy" decoding="async"></div>
          <div class="fam-body">
            <h3 class="fam-name"><a href="${g.id}" class="fam-link">${g.name}</a></h3>
            <p class="fam-short">${g.short}</p>
            <div class="fam-foot">
              <span class="fam-meta">${g.tech.map(t => `<span class="fam-tech">${({ rf: 'RF', am: 'AM', rfid: 'RFID', nfc: 'NFC' })[t]}</span>`).join('')}</span>
              <span class="fam-go" aria-hidden="true">${g.rows.length > 1 ? `${g.rows.length} მოდელი` : 'დეტალები'} ${I.I_ARROW}</span>
            </div>
          </div>
        </article>`;

  function productPage(f) {
    const c = catById[f.cat];
    const vs = variants(f);
    const title = f.name === c.name ? `${f.name} — ${trimDot(f.short)} | tags.ge` : `${f.name} — ${c.name} | tags.ge`;
    const desc = clip(`${f.desc} ფასი მოთხოვნით, მიწოდება და მონტაჟი მთელ საქართველოში.`, 158);
    const photos = [...new Set([f.hero, ...f.gallery])];
    const thumbs = photos.length > 1 ? `
          <div class="pdp-thumbs">${photos.map((p, i) => `
            <button type="button" class="pdp-thumb" data-src="${P}${img(p)}"${i === 0 ? ' aria-current="true"' : ''} aria-label="ფოტო ${i + 1}"><img src="${P}${img(p, '-s')}" alt="" width="160" height="120" loading="lazy" decoding="async"></button>`).join('')}
          </div>` : '';
    const withPics = vs.some(v => v.img), many = vs.length > 1;
    const facts = f.facts.length ? `
          <ul class="pdp-facts">${f.facts.map(([k, v]) => `<li><span>${k}</span><b>${esc(v)}</b></li>`).join('')}</ul>` : '';
    const tiles = many ? `
          <div class="vpick">
            <p class="vsel">${f.cols[0] === 'ანტენა, მმ' ? 'ზომა' : 'მოდელი'}: <b class="vsel-name">${esc(vs[0].name)}</b> <span class="vsel-count">(${vs.length} ვარიანტი)</span></p>
            <div class="vopts${withPics ? '' : ' vopts-text'}" role="radiogroup" aria-label="აირჩიეთ მოდელი">${vs.map((v, i) => `
              <button type="button" class="vopt" role="radio" aria-checked="${i === 0}" data-i="${i}" data-name="${esc(v.name)}"${v.img ? ` data-src="${P}${img(v.img)}"` : ''}>${withPics ? (v.img ? `<img src="${P}${img(v.img, '-s')}" alt="" width="160" height="120" loading="lazy" decoding="async">` : '<span class="vopt-noimg" aria-hidden="true"></span>') : ''}<span class="vopt-name">${esc(v.title)}</span>${v.sub ? `<span class="vopt-sub">${keep(v.sub)}</span>` : ''}</button>`).join('')}
            </div>
          </div>` : '';
    const specs = vs.map((v, i) => v.specs.length ? `
          <dl class="vspec" data-i="${i}"${i ? ' hidden' : ''}>${v.specs.map(([h, x]) => `<div><dt>${h}</dt><dd>${keep(x)}</dd></div>`).join('')}</dl>` : '').join('');
    const base = `${P}?add=${f.id}`;
    const table = `
      <section class="pp-section" aria-labelledby="all-title">
        <h2 id="all-title">${many ? 'ყველა მოდელი და ზომა' : 'მახასიათებლები'}</h2>
        <div class="vt-wrap" tabindex="0" role="region" aria-label="${esc(f.name)} — მოდელების ცხრილი">
          <table class="vt"><thead><tr>${f.cols.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${f.rows.map(r => `<tr>${[r.m, ...r.v].map((v, i) => i ? `<td>${keep(v)}</td>` : `<th scope="row">${esc(v)}</th>`).join('')}</tr>`).join('')}</tbody></table>
        </div>
        <aside class="catalog-note">
          <span class="note-icon">${I.I_BOX}</span>
          <div class="note-text">
            <p class="note-title">სხვა მოდელი, ზომა ან ფერი გჭირდებათ?</p>
            <p class="note-sub">აქ ძირითადი მოდელებია. ნებისმიერ სხვა პროდუქტს ჩამოვიტანთ ან დავამზადებთ შეკვეთით — სასურველი ზომითა და ფერით.</p>
          </div>
          <a class="btn btn-primary btn-sm" href="${P}#contact">დაგვიკავშირდით ${I.I_ARROW_BTN}</a>
        </aside>
      </section>`;
    const sameCat = families.filter(g => g.cat === f.cat && g.id !== f.id);
    const related = sameCat.length ? `
      <section class="pp-section" aria-labelledby="rel-title">
        <h2 id="rel-title">${c.name}: სხვა პროდუქტები</h2>
        <div class="grid">${sameCat.map(relatedCard).join('')}
        </div>
      </section>` : '';
    const ld = {
      '@context': 'https://schema.org',
      '@graph': [
        { '@type': 'BreadcrumbList', itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'მთავარი', item: SITE },
          { '@type': 'ListItem', position: 2, name: c.name, item: SITE + '#' + c.id },
          { '@type': 'ListItem', position: 3, name: strip(f.name), item: pageUrl(f) },
        ] },
        { '@type': 'WebPage', '@id': pageUrl(f) + '#webpage', url: pageUrl(f), name: title, description: desc, inLanguage: 'ka',
          isPartOf: { '@id': SITE + '#website' }, about: { '@id': pageUrl(f) + '#product' }, primaryImageOfPage: abs(img(f.hero)) },
        { '@type': 'ProductGroup', '@id': pageUrl(f) + '#product', name: strip(f.name), description: f.desc, url: pageUrl(f),
          image: photos.map(p => abs(img(p))), category: c.name, productGroupID: f.id,
          seller: { '@id': SITE + '#business' },
          ...(f.facts.length ? { additionalProperty: f.facts.map(([k, v]) => ({ '@type': 'PropertyValue', name: k, value: strip(v) })) } : {}),
          ...(many ? { variesBy: f.cols.slice(1).filter(h => !/^№$/.test(h)).slice(0, 3), hasVariant: vs.map((v, i) => ({
            '@type': 'Product', name: strip(`${f.name} ${v.name}`), sku: strip(v.name),
            ...(v.img ? { image: abs(img(v.img)) } : {}),
            additionalProperty: v.specs.map(([h, x]) => ({ '@type': 'PropertyValue', name: h, value: strip(x) })),
          })) } : {}),
        },
      ],
    };
    return `${head(f, title, desc)}
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
</head>
<body>${header(f)}

<main id="main" class="pp">
  <div class="container">
    <nav class="crumbs" aria-label="სად ხართ">
      <a href="${P}">მთავარი</a><span aria-hidden="true">›</span><a href="${P}#${c.id}">${c.name}</a><span aria-hidden="true">›</span><span aria-current="page">${f.name}</span>
    </nav>
    <div class="pp-grid">
      <div class="pdp-media">
        <figure class="pdp-main"><img src="${P}${img(f.hero)}" data-hero="${P}${img(f.hero)}" alt="${esc(f.name)}" width="720" height="540" fetchpriority="high" decoding="async"></figure>${thumbs}
      </div>
      <div class="pdp-info">
        <p class="pdp-cat"><a href="${P}#${c.id}">${c.name}</a></p>
        <h1 class="pp-title">${f.name}</h1>
        <p class="pdp-desc">${f.desc}</p>${facts}${tiles}${specs}
        <div class="pdp-actions">
          <a class="btn btn-primary btn-lg" id="pp-request" href="${base}#contact" data-base="${base}">ფასის მოთხოვნა ${I.I_ARROW_BTN}</a>
          <a class="btn btn-secondary btn-lg" href="tel:${C.PHONE_TEL}">${I.I_PHONE} ${C.PHONE}</a>
        </div>
      </div>
    </div>${table}${related}
  </div>
</main>
${footer}${script}
</body>
</html>
`;
  }

  fs.mkdirSync(path.join(outDir, 'p'), { recursive: true });
  for (const x of fs.readdirSync(path.join(outDir, 'p'))) if (x.endsWith('.html')) fs.unlinkSync(path.join(outDir, 'p', x));
  families.forEach(f => fs.writeFileSync(path.join(outDir, 'p', f.id + '.html'), productPage(f)));

  // ---------------------------------------------------------------- sitemap
  const imageTags = specs => [...new Set(specs.filter(Boolean))].map(s => `    <image:image><image:loc>${abs(img(s))}</image:loc></image:image>`).join('\n');
  fs.writeFileSync(path.join(outDir, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url>
    <loc>${SITE}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
    <image:image><image:loc>${SITE}og-image.jpg</image:loc></image:image>
  </url>
${families.map(f => `  <url>
    <loc>${pageUrl(f)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
${imageTags([f.hero, ...f.gallery, ...f.rows.map(r => r.img)])}
  </url>`).join('\n')}
</urlset>
`);

  // ---------------------------------------------------------------- robots.txt
  const bots = ['Googlebot', 'Bingbot', 'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'PerplexityBot', 'Perplexity-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'Google-Extended', 'Applebot', 'Applebot-Extended', 'YandexBot'];
  fs.writeFileSync(path.join(outDir, 'robots.txt'), `# tags.ge — search engines and AI assistants are welcome
User-agent: *
Allow: /

${bots.map(b => `User-agent: ${b}\nAllow: /`).join('\n\n')}

Sitemap: ${SITE}sitemap.xml
`);

  // ---------------------------------------------------------------- llms.txt (short) and llms-full.txt (every model)
  const plain = s => strip(String(s)).replace(/\s+/g, ' ').trim();
  const intro = `# tags.ge

> tags.ge — მაღაზიების დაცვის (ანტიქურდული, EAS) სისტემების მომწოდებელი საქართველოში, თბილისი. ვაწვდით, ვამონტაჟებთ და ვემსახურებით RF, AM და RFID ანტენებს, ტანსაცმლის ჩიპებს (hard tags), დამცავ სტიკერებს (security labels), დეაქტივატორებს, ჩიპის მოსახსნელ მაგნიტებს (detachers), ბოთლის დაცვას, დამცავ ყუთებს (safers), RFID ეტიკეტებს, მკითხველებსა და პრინტერებს. საბითუმოდ, მონტაჟითა და სერვისით მთელ საქართველოში.

tags.ge is a supplier of retail anti-theft (EAS) and RFID equipment in Tbilisi, Georgia: RF (8.2 MHz) and AM (58 kHz) security gates, hard tags, security labels, deactivators, detachers, bottle tags, safer boxes and UHF/HF RFID tags, readers and printers. Wholesale supply, installation and service across Georgia. Direct suppliers in Turkey and China, so prices are low and delivery is fast; any product that is not in the catalogue can be imported or made to order.

- ტელეფონი / Phone, WhatsApp: ${plain(C.PHONE)}
- ვებგვერდი / Website: ${SITE}
- მომსახურება: უფასო აზომვა და შერჩევა, მონტაჟი, სერვისი და გარანტია, მარაგის საბითუმო მიწოდება
- პირდაპირი მომწოდებლები თურქეთსა და ჩინეთში; ვთანამშრომლობთ საქართველოს რამდენიმე უმსხვილეს საცალო კომპანიასთან
`;
  const short = intro + '\n' + categories.map(c => `## ${c.name}\n\n${families.filter(f => f.cat === c.id).map(f => `- [${plain(f.name)}](${pageUrl(f)}): ${plain(f.short)} (${f.rows.length > 1 ? f.rows.length + ' მოდელი' : '1 მოდელი'})`).join('\n')}`).join('\n\n') + `\n\n## Optional\n\n- [სრული კატალოგი ყველა მოდელით](${SITE}llms-full.txt)\n`;
  fs.writeFileSync(path.join(outDir, 'llms.txt'), short);
  const full = intro + '\n' + categories.map(c => `## ${c.name}\n\n${plain(c.desc)}\n\n${families.filter(f => f.cat === c.id).map(f => {
    const vs = variants(f);
    return `### ${plain(f.name)}\n\n${SITE}p/${f.id}\n\n${plain(f.desc)}\n${f.facts.length ? '\n' + f.facts.map(([k, v]) => `- ${k}: ${plain(v)}`).join('\n') + '\n' : ''}\n${vs.map(v => `- ${plain(v.name)}: ${v.specs.map(([h, x]) => `${h} ${plain(x)}`).join('; ')}`).join('\n')}`;
  }).join('\n\n')}`).join('\n\n') + '\n';
  fs.writeFileSync(path.join(outDir, 'llms-full.txt'), full);

  return { pages: families.length, sitemapUrls: families.length + 1 };
};
