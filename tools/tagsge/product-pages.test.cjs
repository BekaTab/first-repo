// Product pages: render, links, structured data, request hand-off to the home page, accessibility
const { chromium } = require('playwright');
const axe = require('axe-core');
const fs = require('fs');
const BASE = 'http://127.0.0.1:8765/tagsge/';
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  // Vercel serves /p/<id> from p/<id>.html (cleanUrls); do the same locally
  await ctx.route(/\/tagsge\/p\/[a-z0-9-]+$/, async r => {
    const id = r.request().url().split('/').pop();
    r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: fs.readFileSync(require('path').join(__dirname, '../../tagsge/p', id + '.html')) });
  });
  const ids = JSON.parse(fs.readFileSync(__dirname + '/catalog.json')).families.map(f => f.id);
  const p = await ctx.newPage();
  const errs = [], bad = [];
  p.on('pageerror', e => errs.push(e.message));
  p.on('response', r => { if (r.status() >= 400) bad.push(r.status() + ' ' + r.url()); });
  for (const id of ids) {
    await p.goto(BASE + 'p/' + id, { waitUntil: 'load' });
    const r = await p.evaluate(() => {
      const ld = JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent);
      const img = document.querySelector('.pdp-main img');
      return { h1: document.querySelectorAll('h1').length, title: document.title, desc: document.querySelector('meta[name="description"]').content,
        canonical: document.querySelector('link[rel="canonical"]').href, ld: ld['@graph'].map(g => g['@type']).join(','),
        imgOk: img.complete && img.naturalWidth > 0, css: getComputedStyle(document.body).fontFamily.includes('Inter'),
        overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1 };
    });
    ok(r.h1 === 1, id + ' one h1');
    ok(r.title.endsWith('| tags.ge') && r.title.length < 110, id + ' title ' + r.title);
    ok(r.desc.length > 60 && r.desc.length <= 160, id + ' description length ' + r.desc.length);
    ok(r.canonical === 'https://tags.ge/p/' + id, id + ' canonical ' + r.canonical);
    ok(r.ld === 'BreadcrumbList,WebPage,ProductGroup', id + ' json-ld ' + r.ld);
    ok(r.imgOk, id + ' main photo loads');
    ok(r.css, id + ' shared stylesheet applied');
    ok(!r.overflow, id + ' no sideways scroll');
  }
  // variant choice updates the request link, which hands the model to the home page form
  await p.goto(BASE + 'p/round-tags', { waitUntil: 'load' });
  await p.click('.vopt[data-name="T026"]');
  const href = await p.getAttribute('#pp-request', 'href');
  ok(href === '../?add=round-tags&m=T026#contact', 'request link ' + href);
  const ms = await p.evaluate(() => document.querySelector('.vsel-name').textContent);
  ok(ms === 'T026', 'selected model label');
  await p.click('#pp-request');
  await p.waitForLoadState('load'); await p.waitForTimeout(400);
  const chips = await p.$$eval('#quote-items li span', l => l.map(x => x.textContent));
  ok(chips.includes('მრგვალი და კვადრატული ჩიპები — T026'), 'home form got the model: ' + chips);
  ok(p.url().endsWith('/tagsge/#contact'), 'clean URL after hand-off: ' + p.url());
  // related links and breadcrumbs work
  await p.goto(BASE + 'p/round-tags', { waitUntil: 'load' });
  await p.click('.pp-section .fam-link >> nth=0');
  await p.waitForLoadState('load');
  ok(/\/p\/[a-z-]+$/.test(p.url()) && !p.url().endsWith('round-tags'), 'related link opens another product: ' + p.url());
  await p.click('.crumbs a >> nth=0');
  await p.waitForLoadState('load');
  ok(p.url() === BASE, 'breadcrumb back home: ' + p.url());
  // home: card links point at product pages, a normal click still opens the window
  const cardHref = await p.getAttribute('#safer-boxes .fam-link', 'href');
  ok(cardHref === 'p/safer-boxes', 'card href ' + cardHref);
  // accessibility on a product page, desktop and phone
  for (const vp of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    const q = await ctx.newPage(); await q.setViewportSize(vp);
    await q.goto(BASE + 'p/safer-boxes', { waitUntil: 'load' });
    await q.addScriptTag({ content: axe.source });
    const v = await q.evaluate(async () => (await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'best-practice'] })).violations.map(x => `${x.id} (${x.nodes.length}) ${x.nodes[0].target}`));
    ok(v.length === 0, 'axe ' + vp.width + ': ' + v.join(' | '));
    const sw = await q.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    ok(sw <= 1, 'phone/desktop overflow ' + vp.width + ': ' + sw);
    await q.screenshot({ path: __dirname + `/../shots/pp-${vp.width}.png`, fullPage: vp.width < 500 ? false : false });
    await q.close();
  }
  ok(errs.length === 0, 'page errors: ' + errs.join(' | '));
  ok(bad.filter(x => !/google/.test(x)).length === 0, 'bad responses: ' + bad.slice(0, 5).join(' | '));
  console.log(`${pass} passed, ${fail} failed`);
  await b.close();
})();
