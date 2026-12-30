import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { publishedRiyaPolicy, riyaPolicy, riyaRoutes } from '../src/magikstudio/riya-policy.mjs';
import { studio } from '../src/magikstudio/config.mjs';

const doc = JSON.parse(readFileSync(new URL('../src/magikstudio/riya-policy.json', import.meta.url), 'utf8'));

test('All Maison Riya languages are accessible without client-side scripts', () => {
  assert.deepEqual(Object.keys(riyaRoutes).sort(), ['ar', 'en', 'es', 'fr']);
  for (const [lang, route] of Object.entries(riyaRoutes)) {
    const html = riyaPolicy(lang);
    assert.ok(html.includes(`<html lang="${lang}"${lang === 'ar' ? ' dir="rtl"' : ''}>`));
    assert.ok(html.includes(`rel="canonical" href="${studio.url}${route}"`));
    assert.equal(html.match(/aria-current="page"/g)?.length, 1);
    for (const [language, path] of Object.entries(riyaRoutes)) {
      assert.ok(html.includes(`hreflang="${language}" href="${path}"`));
    }
    for (const id of ['album', 'share', 'analytics', 'ads', 'contact']) {
      assert.ok(html.includes(`<section id="${id}">`));
      assert.ok(html.includes(`href="#${id}"`));
    }
    for (const expected of [`mailto:${studio.email}`, 'Firebase Analytics', 'Crashlytics', 'Google AdMob', 'Unity Ads']) {
      assert.ok(html.includes(expected), `${lang}: missing ${expected}`);
    }
    assert.doesNotMatch(html, /<script|<form|OpenAI|undefined/);
  }
});

test('Each notice explains video unlocks and their optional analytics', () => {
  const disclosures = {
    en: ['thirteen items', 'three collections', 'five rewarded videos', 'two bags', 'your consent', 'outcome'],
    fr: ['treize articles', 'trois collections', 'cinq vidéos récompensées', 'deux sacs', 'acceptez', 'résultat'],
    ar: ['ثلاث عشرة قطعة', 'ثلاث مجموعات', 'خمسة فيديوهات', 'حقيبتين', 'وافقت', 'نتيجة'],
    es: ['trece artículos', 'tres colecciones', 'cinco vídeos con recompensa', 'dos bolsos', 'aceptas', 'resultado'],
  };
  for (const lang of Object.keys(riyaRoutes)) {
    const [items, collections, limit, bags, consent, result] = disclosures[lang];
    const html = riyaPolicy(lang);
    const ads = html.match(/<section id="ads">(.*?)<\/section>/s)[1];
    const analytics = html.match(/<section id="analytics">(.*?)<\/section>/s)[1];
    assert.ok(ads.includes(collections) && ads.includes(limit) && ads.includes('100'), lang);
    assert.ok(ads.includes(items) && ads.includes(bags) && ads.includes(lang === 'ar' ? 'الآيفون' : 'iPhone'), lang);
    assert.ok(analytics.includes(consent) && analytics.includes(result) && analytics.includes('Firebase Analytics'), lang);
  }
});

test('All locales retain draft status until the studio confirms both publisher fields', () => {
  for (const lang of Object.keys(riyaRoutes)) {
    for (const [publisher, address] of [['', ''], ['Example', ' '], ['', 'Sample address']]) {
      const draft = riyaPolicy(lang, {...doc, publisher, address});
      assert.match(draft, /name="robots" content="noindex"/);
      assert.ok(draft.includes(doc.locales[lang].draft));
    }
    const final = riyaPolicy(lang, {...doc, publisher: 'Sample & Co', address: 'Example <street>'});
    assert.match(final, /Sample &amp; Co/);
    assert.match(final, /Example &lt;street&gt;/);
    assert.doesNotMatch(final, /noindex|riya-draft/);
  }
});

test('Only production renders the confirmed publisher, and an absent address stops publication', () => {
  for (const lang of Object.keys(riyaRoutes)) {
    const draft = riyaPolicy(lang);
    assert.ok(draft.includes(doc.locales[lang].draft));
    assert.ok(!draft.includes(doc.publisher));
    for (const address of [undefined, '', '  ']) {
      assert.throws(() => publishedRiyaPolicy(lang, address), /Missing Maison Riya publisher/);
    }
    const published = publishedRiyaPolicy(lang, '  Example <address>  ');
    assert.ok(published.includes('<bdi>Mourad Yamani</bdi><br><bdi>Example &lt;address&gt;</bdi>'));
    assert.ok(published.includes('mailto:hello@magikstudio.me'));
    assert.ok(!published.includes(doc.locales[lang].draft));
    assert.doesNotMatch(published, /noindex|riya-draft/);
  }
});
