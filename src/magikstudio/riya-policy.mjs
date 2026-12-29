import { readFileSync } from 'node:fs';
import { studio } from './config.mjs';
import { esc, star } from './site.mjs';

const doc = JSON.parse(readFileSync(new URL('./riya-policy.json', import.meta.url), 'utf8'));
const urls = new Map([
  ['policies.google.com/privacy', 'Google'],
  ['firebase.google.com/support/privacy', 'Firebase'],
  ['unity.com/legal/game-player-and-app-user-privacy-policy', 'Unity Ads'],
]);
const linkify = text => esc(text)
  .replace(/policies\.google\.com\/privacy|firebase\.google\.com\/support\/privacy|unity\.com\/legal\/game-player-and-app-user-privacy-policy/g,
    url => `<a href="https://${url}"><bdi>${urls.get(url)}</bdi></a>`)
  .replaceAll(studio.email, `<a href="mailto:${esc(studio.email)}"><bdi>${esc(studio.email)}</bdi></a>`);

export const riyaRoutes = {
  en: '/privacy/maison-riya/',
  fr: '/privacy/maison-riya/fr/',
  ar: '/privacy/maison-riya/ar/',
  es: '/privacy/maison-riya/es/',
};
const locales = Object.keys(riyaRoutes);
const links = locales.map(lang =>
  `<link rel="alternate" hreflang="${lang}" href="${studio.url}${riyaRoutes[lang]}">`).join('\n');
const ids = ['album', 'share', 'analytics', 'ads', 'contact'];

// Ordinary builds stay in draft, even if a developer has a production variable set.
export function publishedRiyaPolicy(lang, address) {
  if (!doc.publisher.trim() || !address?.trim()) {
    throw new Error('Missing Maison Riya publisher details. Deployment stopped.');
  }
  return riyaPolicy(lang, { ...doc, address: address.trim() });
}

// Keep the four documents static so even a restricted in-app browser can display them.
export function riyaPolicy(lang = 'en', policy = doc) {
  const page = policy.locales[lang];
  const ready = Boolean(policy.publisher.trim() && policy.address?.trim());
  const title = `Maison Riya · ${esc(page.title)}`;
  const publisher = ready
    ? `<p><strong>${esc(page.publisher)}</strong><br><bdi>${esc(policy.publisher)}</bdi><br><bdi>${esc(policy.address)}</bdi></p>`
    : `<aside class="riya-draft">${esc(page.draft)}</aside>`;
  const date = new Intl.DateTimeFormat(lang, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(policy.updated));
  const select = locales.map(code => `<a lang="${code}" hreflang="${code}" href="${riyaRoutes[code]}"${lang === code ? ' aria-current="page"' : ''}>${esc(policy.locales[code].name)}</a>`).join('');
  const items = page.sections.map((s, i) =>
    `<li><a href="#${ids[i]}">${esc(s.title)}</a></li>`).join('');
  const sections = page.sections.map((s, i) =>
    `<section id="${ids[i]}"><h2>${esc(s.title)}</h2>${s.text.map(p => `<p>${linkify(p)}</p>`).join('')}</section>`).join('\n');
  return `<!doctype html>
<html lang="${lang}"${lang === 'ar' ? ' dir="rtl"' : ''}>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title} — Magikstudio</title>
  <meta name="description" content="${esc(page.description)}">
  <link rel="canonical" href="${studio.url}${riyaRoutes[lang]}">
  ${links}
  <link rel="alternate" hreflang="x-default" href="${studio.url}${riyaRoutes.en}">
  ${ready ? '' : '<meta name="robots" content="noindex">'}
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/assets/magikstudio/site.css?v=games-lineup-1">
  <link rel="stylesheet" href="/assets/magikstudio/riya-policy.css?v=48">
</head>
<body class="riya-policy">
<header class="shell riya-bar" id="top">
  <a class="brand" dir="ltr" href="/">${star}<span>magikstudio<span class="brand-dot">.</span></span></a>
  <nav class="riya-languages" aria-label="${esc(page.language)}" dir="ltr">${select}</nav>
</header>
<main class="shell doc">
  <div class="eyebrow"><bdi>MAISON RIYA · iPhone</bdi></div>
  <h1>${esc(page.title)}</h1>
  <p class="doc-date">${esc(page.updated)} <time datetime="${esc(policy.updated)}">${esc(date)}</time></p>
  <p class="riya-intro">${esc(page.intro)}</p>
  ${ready ? '' : publisher}
  <div class="doc-layout">
    <nav class="toc" aria-label="${esc(page.contents)}"><ol>${items}</ol></nav>
    <div class="doc-content">
      ${sections}
      ${ready ? publisher : ''}
      <a class="riya-top" href="#top">↑ ${esc(page.top)}</a>
    </div>
  </div>
</main>
</body>
</html>`;
}
