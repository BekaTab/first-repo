// Builds tagsge/index.html from template.html + catalog.json (+ images.json from images.py).
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const OUT = process.argv[2];
const tags = require('./tags.json').d, ge = require('./ge.json').d;
const { categories, families } = require('./catalog.json');
const imgs = fs.existsSync(__dirname + '/images.json') ? require('./images.json') : {};

const SITE = 'https://tags.ge/';
// Contacts. No e-mail yet: the request form sends its message to WhatsApp (WA) until an e-mail or form service is added.
const C = { PHONE: '+995\u00A0577\u00A055\u00A038\u00A017', PHONE_TEL: '+995577553817', WA: '995577553817', ADDRESS: 'თბილისი, საქართველო' };

const SHIELD = 'M20 2.2L35.2 7.4Q36 7.7 36 8.6V19.6C36 28.8 29.7 35.6 20.6 38.9Q20 39.1 19.4 38.9C10.3 35.6 4 28.8 4 19.6V8.6Q4 7.7 4.8 7.4Z';
const markInner = '<rect x="10.6" y="11" width="3.2" height="18" rx="1.6" fill="#fff"/><rect x="26.2" y="11" width="3.2" height="18" rx="1.6" fill="#fff"/><circle cx="20" cy="20" r="2.3" fill="#fff"/><path d="M17.1 16.6a4.6 4.6 0 0 0 0 6.8M22.9 16.6a4.6 4.6 0 0 1 0 6.8" stroke="#fff" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".75"/>';
const grad = id => `<linearGradient id="${id}" x1="6" y1="3" x2="34" y2="38" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#6FA6FF"/><stop offset=".55" stop-color="#2F6BFF"/><stop offset="1" stop-color="#1A3FD1"/></linearGradient>`;
const logo = id => `<svg class="logo" viewBox="0 0 160 44" width="132" height="36" role="img" aria-label="tags.ge"><defs>${grad(id)}</defs><path d="${SHIELD}" fill="url(#${id})"/>${markInner}<path d="${tags}" fill="currentColor"/><path class="logo-tld" d="${ge}"/></svg>`;

const svg = (d, cls = '', sw = 1.8) => `<svg${cls ? ` class="${cls}"` : ''} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = {
  I_ARROW: svg('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  I_ARROW_BTN: svg('<path d="M5 12h14M13 6l6 6-6 6"/>', 'arrow', 2),
  I_PHONE: svg('<path d="M5.5 3.5h3l1.8 4.6-2.2 1.4a11.5 11.5 0 0 0 6.4 6.4l1.4-2.2 4.6 1.8v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 3.5 5.7a2 2 0 0 1 2-2.2z"/>'),
  I_MAIL: svg('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3.5 7.5l8.5 6 8.5-6"/>'),
  I_PIN: svg('<path d="M12 21s7-6.1 7-11.5a7 7 0 0 0-14 0C5 14.9 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'),
  I_CHECK: svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>', '', 2.2),
  I_TRUCK: svg('<path d="M2.5 6.5h11v10h-11z"/><path d="M13.5 9.5h4l3.5 3.5v3.5h-7.5"/><circle cx="6.5" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>'),
  I_TOOL: svg('<path d="M14.6 6.4a4.2 4.2 0 0 0-5.5 5.5L3.8 17.2a1.9 1.9 0 0 0 2.7 2.7l5.3-5.3a4.2 4.2 0 0 0 5.5-5.5l-2.6 2.6-2.5-.6-.6-2.5z"/>'),
  I_RULER: svg('<path d="M3.5 16.5 16.5 3.5l4 4-13 13z"/><path d="M7.5 12.5l2 2M10.5 9.5l2 2M13.5 6.5l2 2"/>'),
  I_TAG: svg('<path d="M3.5 12.2V4.5a1 1 0 0 1 1-1h7.7a1 1 0 0 1 .7.3l7.6 7.6a1 1 0 0 1 0 1.4l-7.7 7.7a1 1 0 0 1-1.4 0l-7.6-7.6a1 1 0 0 1-.3-.7z"/><circle cx="8" cy="8" r="1.5"/>'),
  I_SHIELD: svg('<path d="M12 3l7 3v5.5c0 4.2-2.9 7.9-7 9.5-4.1-1.6-7-5.3-7-9.5V6z"/><path d="M9 12l2 2 4-4"/>'),
  I_SEARCH: svg('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>'),
  I_BOX: svg('<path d="M3.5 7.5 12 3l8.5 4.5v9L12 21l-8.5-4.5z"/><path d="M3.5 7.5 12 12l8.5-4.5M12 12v9"/>'),
  I_CLOSE: svg('<path d="M6 6l12 12M18 6L6 18"/>', '', 2),
  I_COIN: svg('<circle cx="12" cy="12" r="8.5"/><path d="M14.8 9.2c-.6-.9-1.6-1.4-2.8-1.4-1.6 0-2.8.9-2.8 2.1 0 2.9 5.8 1.4 5.8 4.3 0 1.2-1.3 2.1-3 2.1-1.3 0-2.4-.6-3-1.5M12 6.2v1.6M12 16.3v1.5"/>'),
  I_STAR: svg('<path d="M12 3.8l2.5 5.1 5.6.8-4.1 4 1 5.6-5-2.7-5 2.7 1-5.6-4.1-4 5.6-.8z"/>'),
  I_BUILDING: svg('<path d="M4 20.5V6.5L12 3.5l8 3v14"/><path d="M2.5 20.5h19M9 20.5v-4h6v4M8 9.5h1M11.5 9.5h1M15 9.5h1M8 13h1M11.5 13h1M15 13h1"/>'),
  I_BOLT: svg('<path d="M13 3 5 13.5h6L10 21l8-10.5h-6z"/>'),
};
// Round flags (drawn from the official proportions), used in the About section
const f2 = v => Math.round(v * 100) / 100;
function star(cx, cy, R, rot) {
  const r = R * 0.382, pts = [];
  for (let i = 0; i < 10; i++) {
    const a = (rot + i * 36) * Math.PI / 180, k = i % 2 ? r : R;
    pts.push(f2(cx + k * Math.cos(a)) + ' ' + f2(cy + k * Math.sin(a)));
  }
  return 'M' + pts.join('L') + 'Z';
}
const flagSvg = (size, body) => `<svg class="flag" viewBox="0 0 36 36" width="${size}" height="${size}" aria-hidden="true" focusable="false">${body}</svg>`;
function flagTR(size) {
  const G = 37.2, ox = 18 - 0.0859 * G;
  return flagSvg(size, `<circle cx="18" cy="18" r="18" fill="#E30A17"/><circle cx="${f2(ox)}" cy="18" r="${f2(G / 4)}" fill="#fff"/><circle cx="${f2(ox + G / 16)}" cy="18" r="${f2(G / 5)}" fill="#E30A17"/><path fill="#fff" d="${star(ox + 0.3208 * G, 18, G / 8, 180)}"/>`);
}
function flagCN(size) {
  const k = 2.3, X = x => 18 + (x - 7.5) * k, Y = y => 18 + (y - 5.5) * k;
  const big = [X(5), Y(5)];
  const small = [[10, 2], [12, 4], [12, 7], [10, 9]].map(([x, y]) => {
    const sx = X(x), sy = Y(y), rot = Math.atan2(big[1] - sy, big[0] - sx) * 180 / Math.PI;
    return star(sx, sy, k, rot);
  });
  return flagSvg(size, `<circle cx="18" cy="18" r="18" fill="#EE1C25"/><path fill="#FFDE00" d="${star(big[0], big[1], 3 * k, -90)}${small.join('')}"/>`);
}

const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const TECH = { rf: 'RF', am: 'AM', rfid: 'RFID', nfc: 'NFC' };
const catById = Object.fromEntries(categories.map(c => [c.id, c]));

// Photo URLs end in ?v=<hash of the file>. vercel.json lets browsers keep photos for 30 days, so when a
// file changes under the same name (as when T015 and T002 swapped photos) the URL must change too,
// or returning visitors keep seeing the old photo.
const IMG_DIR = path.join(path.dirname(OUT), 'img', 'p');
const photoVer = {};
function photo(spec, suffix = '') {
  const name = `${imgs[spec] || 'missing'}${suffix}.webp`;
  if (!(name in photoVer)) {
    const file = path.join(IMG_DIR, name);
    photoVer[name] = fs.existsSync(file) ? '?v=' + crypto.createHash('sha1').update(fs.readFileSync(file)).digest('hex').slice(0, 8) : '';
  }
  return `img/p/${name}${photoVer[name]}`;
}
const src = spec => photo(spec);
const thumb = spec => photo(spec, '-s');
const numModels = f => f.cols[0] === '№' || f.cols[0] === 'ანტენა, მმ' ? f.rows.length : f.rows.length;
const unitFrom = f => (f.id === 'uhf-labels' || f.id === 'hf-labels') ? 'ტიპიდან' : 'მოდელიდან';
// Like the "+6 more" swatches on big shops: small photos of the models inside, then a plain sentence
function options(f) {
  const n = f.rows.length;
  if (n < 2) return '';
  const pics = [...new Set(f.rows.map(r => r.img).filter(Boolean))].slice(0, n > 3 ? 3 : n);
  const sw = pics.length >= 2 ? `<span class="fam-swatches" aria-hidden="true">${pics.map(s => `<img src="${thumb(s)}" alt="" width="160" height="120" loading="lazy" decoding="async">`).join('')}${n > pics.length ? `<span class="more">+${n - pics.length}</span>` : ''}</span>` : '';
  return `
          <div class="fam-opts">${sw}<span class="fam-count">აირჩიეთ ${n} ${unitFrom(f)}</span></div>`;
}
const hasModelCol = f => f.cols[0] === 'მოდელი' || f.cols[0] === 'ჩიპი';

function gallery(f) {
  // card image first, then extra photos, then each model's own photo
  const out = [], seen = new Set();
  const push = (spec, label) => { if (spec && !seen.has(spec)) { seen.add(spec); out.push({ spec, label }); } };
  push(f.hero, '');
  f.gallery.forEach(g => push(g, ''));
  f.rows.forEach(r => push(r.img, r.m));
  return out;
}

// Product window like a shop's product page: photos on the left; on the right the description,
// "choose a model" tiles (photo + name), the chosen model's specs, and the request button.
const keep = v => esc(v).replace(/ × /g, ' × ').replace(/(\d) (მმ|სმ|მ|კგ|გ|ც\.|გაუსი|MHz|kHz)(?![\p{L}])/gu, '$1 $2');
const mm = (v, head) => /, მმ$/.test(head || '') && /\d$/.test(v) ? v + ' მმ' : v;
function variants(f) {
  const numbered = f.cols[0] === '№';            // UHF labels: rows are numbered, the dry inlay code names them
  const bySize = f.cols[0] === 'ანტენა, მმ';     // HF labels: rows are antenna sizes
  const short = chip => chip.replace(/^(NXP|Impinj|QMars|Kaluway)\s+/, '');
  const vs = f.rows.map(r => {
    const cells = [r.m, ...r.v];
    let title = r.m, sub = mm(r.v[0] || '', f.cols[1]), name = r.m;
    if (numbered) { title = name = r.v[1]; sub = `${mm(r.v[2], 'x, მმ')} · ${r.v[0]}`; }
    if (bySize) { title = mm(r.m, f.cols[0]); sub = r.v[0]; name = `${title}, ${r.v[0].split(' / ')[0]}`; }
    const specs = f.cols.map((h, i) => [h, cells[i]]).filter(([h, v], i) => (bySize ? true : i > 0) && !(numbered && (i === 0 || i === 2)) && v && v !== '—');
    return { title, name, sub, img: r.img, specs, wet: numbered ? r.v[3] : '', chip: numbered ? r.v[0] : '' };
  });
  if (numbered) {                                 // the same dry inlay code can appear twice
    const count = {}; vs.forEach(v => { count[v.name] = (count[v.name] || 0) + 1; });
    vs.forEach(v => { if (count[v.name] > 1) v.name = vs.filter(x => x.name === v.name && x.chip !== v.chip).length ? `${v.name} (${short(v.chip)})` : `${v.name} / ${v.wet}`; });
    vs.forEach(v => { v.title = v.name; });
  }
  return vs;
}
function detail(f) {
  const c = catById[f.cat];
  const photos = [...new Set([f.hero, ...f.gallery])];
  const thumbs = photos.length > 1 ? `
          <div class="pdp-thumbs">${photos.map((p, i) => `
            <button type="button" class="pdp-thumb" data-src="${src(p)}"${i === 0 ? ' aria-current="true"' : ''} aria-label="ფოტო ${i + 1}"><img src="${thumb(p)}" alt="" width="160" height="120" loading="lazy" decoding="async"></button>`).join('')}
          </div>` : '';
  const vs = variants(f), many = vs.length > 1, withPics = vs.some(v => v.img);
  const facts = f.facts.length ? `
            <ul class="pdp-facts">${f.facts.map(([k, v]) => `<li><span>${k}</span><b>${esc(v)}</b></li>`).join('')}</ul>` : '';
  const tiles = many ? `
            <div class="vpick">
              <p class="vsel">${f.cols[0] === 'ანტენა, მმ' ? 'ზომა' : 'მოდელი'}: <b class="vsel-name">${esc(vs[0].name)}</b> <span class="vsel-count">(${vs.length} ვარიანტი)</span></p>
              <div class="vopts${withPics ? '' : ' vopts-text'}" role="radiogroup" aria-label="აირჩიეთ მოდელი">${vs.map((v, i) => `
                <button type="button" class="vopt" role="radio" aria-checked="${i === 0}" data-i="${i}" data-name="${esc(v.name)}"${v.img ? ` data-src="${src(v.img)}"` : ''}>${withPics ? (v.img ? `<img src="${thumb(v.img)}" alt="" width="160" height="120" loading="lazy" decoding="async">` : '<span class="vopt-noimg" aria-hidden="true"></span>') : ''}<span class="vopt-name">${esc(v.title)}</span>${v.sub ? `<span class="vopt-sub">${keep(v.sub)}</span>` : ''}</button>`).join('')}
              </div>
            </div>` : '';
  const specs = vs.map((v, i) => v.specs.length ? `
            <dl class="vspec" data-i="${i}"${i ? ' hidden' : ''}>${v.specs.map(([h, x]) => `<div><dt>${h}</dt><dd>${keep(x)}</dd></div>`).join('')}</dl>` : '').join('');
  const table = vs.length > 3 ? `
            <details class="vall">
              <summary>ყველა მოდელის შედარება (${vs.length})</summary>
              <div class="vt-wrap" tabindex="0" role="region" aria-label="${esc(f.name)} — ყველა მოდელი">
                <table class="vt"><thead><tr>${f.cols.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${f.rows.map(r => `<tr>${[r.m, ...r.v].map((v, i) => i ? `<td>${keep(v)}</td>` : `<th scope="row">${esc(v)}</th>`).join('')}</tr>`).join('')}</tbody></table>
              </div>
            </details>` : '';
  return `
        <template class="fam-tpl"><div class="fam-detail">
          <div class="pdp-media">
            <figure class="pdp-main"><img src="${src(f.hero)}" data-hero="${src(f.hero)}" alt="${esc(f.name)}" width="720" height="540" loading="lazy" decoding="async"></figure>${thumbs}
          </div>
          <div class="pdp-info">
            <p class="pdp-cat">${c.name}</p>
            <h4 class="pdp-title">${f.name}</h4>
            <p class="pdp-desc">${f.desc}</p>${facts}${tiles}${specs}
            <div class="pdp-actions">
              <button type="button" class="btn btn-primary btn-lg js-request">ფასის მოთხოვნა ${I.I_ARROW_BTN}</button>
              <p class="pdp-picked" aria-live="polite"></p>
            </div>${table}
            <p class="pdp-note">${I.I_BOX}<span>სხვა მოდელი, ზომა ან ფერი გჭირდებათ? მოგვწერეთ — შეკვეთით ჩამოვიტანთ ან დავამზადებთ.</span></p>
          </div>
        </div></template>`;
}

function card(f) {
  const search = [f.name, f.short, catById[f.cat].name, ...f.rows.map(r => r.m), ...f.rows.flatMap(r => r.v)].join(' ').toLowerCase();
  return `
      <article class="fam" id="${f.id}" data-fam="${f.id}" data-search="${esc(search)}">
        <div class="fam-media"><img src="${photo(f.hero, '-m')}" srcset="${photo(f.hero, '-m')} 480w, ${src(f.hero)} 720w" sizes="(max-width: 600px) 78vw, (max-width: 1100px) 33vw, 290px" alt="${esc(f.name)}" width="720" height="540" loading="lazy" decoding="async"><span class="fam-picked" aria-hidden="true">${I.I_CHECK}</span></div>
        <div class="fam-body">
          <h4 class="fam-name"><a href="p/${f.id}" class="fam-link">${f.name}</a></h4>
          <p class="fam-short">${f.short}</p>
${options(f)}
          <div class="fam-foot">
            <span class="fam-meta">${f.tech.map(t => `<span class="fam-tech">${TECH[t]}</span>`).join('')}</span>
            <span class="fam-go" aria-hidden="true">${f.rows.length > 1 ? 'ყველა მოდელი' : 'დეტალები'} ${I.I_ARROW}</span>
          </div>
        </div>${detail(f)}
      </article>`;
}

const catalog = categories.map(c => {
  const fs_ = families.filter(f => f.cat === c.id);
  return `
    <section class="cat" id="${c.id}" aria-labelledby="${c.id}-title">
      <div class="cat-head">
        <h3 id="${c.id}-title">${c.name}</h3>
        <p>${c.desc}</p>
      </div>
      <div class="grid">${fs_.map(card).join('')}
      </div>
    </section>`;
}).join('\n');

const strip = s => String(s).replace(/ /g, ' ');
const keywords = ['ანტიქურდული სისტემები', 'ტანსაცმლის ჩიპები', 'დამცავი სტიკერები', 'მაგნიტური ჩიპები', 'ჩიპის მოსახსნელი მაგნიტი', 'ანტიქურდული ანტენები', 'მაღაზიის სიგნალიზაცია', 'პლასტმასის ჩიპები', 'სენსორული სტიკერები', 'მოპარვის საწინააღმდეგო სისტემები', 'პროდუქციის დაცვა ქურდობისგან', 'დეტაჩერი', 'სტიკერის დეაქტივატორი', 'RF ანტენა', 'AM ანტენა', 'მრავალჯერადი ჩიპები', 'RFID', 'NFC'];
const ld = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': ['LocalBusiness', 'WholesaleStore'],
      '@id': SITE + '#business',
      name: 'tags.ge',
      description: 'მაღაზიის დაცვის სისტემები: ანტენები, ჩიპები, სტიკერები, მაგნიტები, დეაქტივატორები და RFID. პირდაპირი მომწოდებლები თურქეთსა და ჩინეთში; საბითუმოდ, მონტაჟით მთელ საქართველოში.',
      url: SITE,
      logo: SITE + 'icon-512.png',
      image: [SITE + 'og-image.jpg'],
      telephone: strip(C.PHONE),
      contactPoint: { '@type': 'ContactPoint', telephone: strip(C.PHONE), contactType: 'sales', areaServed: 'GE', availableLanguage: 'ka' },
      hasMap: 'https://www.google.com/maps?q=Tbilisi%2C%20Georgia',
      slogan: 'პირდაპირი მომწოდებლები თურქეთსა და ჩინეთში',
      priceRange: '₾',
      currenciesAccepted: 'GEL',
      address: { '@type': 'PostalAddress', addressLocality: 'თბილისი', addressRegion: 'თბილისი', addressCountry: 'GE' },
      geo: { '@type': 'GeoCoordinates', latitude: 41.7151, longitude: 44.8271 },
      areaServed: { '@type': 'Country', name: 'საქართველო' },
      knowsAbout: keywords,
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: 'tags.ge — კატალოგი',
        itemListElement: categories.map(c => ({
          '@type': 'OfferCatalog',
          name: c.name,
          url: SITE + '#' + c.id,
          itemListElement: families.filter(f => f.cat === c.id).map(f => ({ '@type': 'Offer', availability: 'https://schema.org/InStock', itemOffered: { '@type': 'Product', name: strip(f.name), url: SITE + 'p/' + f.id, '@id': SITE + 'p/' + f.id + '#product' } })),
        })),
      },
    },
    { '@type': 'WebSite', '@id': SITE + '#website', url: SITE, name: 'tags.ge', inLanguage: 'ka', publisher: { '@id': SITE + '#business' } },
    {
      '@type': 'WebPage', '@id': SITE + '#webpage', url: SITE, inLanguage: 'ka',
      name: 'მაღაზიის დაცვის სისტემები და ტანსაცმლის ჩიპები საქართველოში | tags.ge',
      isPartOf: { '@id': SITE + '#website' }, about: { '@id': SITE + '#business' },
      primaryImageOfPage: { '@type': 'ImageObject', url: SITE + 'og-image.jpg', width: 1200, height: 630 },
    },
    {
      '@type': 'ItemList', '@id': SITE + '#catalog', name: 'tags.ge — კატალოგი', numberOfItems: families.length,
      itemListElement: families.map((f, i) => ({ '@type': 'ListItem', position: i + 1, name: strip(f.name), url: SITE + 'p/' + f.id })),
    },
  ],
};

const rep = {
  ...C, ...I,
  JSONLD: JSON.stringify(ld).replace(/</g, '\\u003c'),
  LOGO_HEADER: logo('lg-h'), LOGO_FOOTER: logo('lg-f'),
  FILTER_BUTTONS: categories.map(c => `<button type="button" data-filter="${c.id}" aria-pressed="false">${c.tab}</button>`).join('\n      '),
  CATALOG: catalog,
  FLAG_TR: flagTR(36), FLAG_CN: flagCN(36), FLAG_TR_S: flagTR(24), FLAG_CN_S: flagCN(24),
  FAM_COUNT: String(families.length),
  MODEL_COUNT: String(families.reduce((a, f) => a + f.rows.length, 0)),
};
let html = fs.readFileSync(__dirname + '/template.html', 'utf8');
html = html.replace(/\{\{([A-Z_]+)\}\}/g, (m, k) => { if (!(k in rep)) throw new Error('missing ' + k); return rep[k]; });
fs.writeFileSync(OUT, html);
const seo = require('./seo.cjs')({
  families, categories, catById, imgs, photo, C, I, logo, keep, variants, esc, strip, SITE,
  outDir: path.dirname(OUT), templateHtml: fs.readFileSync(__dirname + '/template.html', 'utf8'),
});
console.log('wrote', OUT, (html.length / 1024).toFixed(1) + ' KB,', families.length, 'families,', rep.MODEL_COUNT, 'variants,', Object.keys(imgs).length, 'images mapped;', seo.pages, 'product pages,', seo.sitemapUrls, 'sitemap URLs');
