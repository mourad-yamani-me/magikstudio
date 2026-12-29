import { readFileSync } from 'node:fs';
import { esc, layout } from './site.mjs';

const doc = JSON.parse(readFileSync(new URL('./riya-policy.json', import.meta.url), 'utf8'));
const linkify = text => esc(text)
  .replace(/(developers\.openai\.com\/api\/docs\/guides\/your-data|policies\.google\.com\/privacy|firebase\.google\.com\/support\/privacy|unity\.com\/legal\/game-player-and-app-user-privacy-policy)/g, '<a href="https://$1">$1</a>')
  .replace(/hello@magikstudio\.me/g,'<a href="mailto:hello@magikstudio.me">hello@magikstudio.me</a>');

export function riyaPolicy() {
  const ready = Boolean(doc.publisher && doc.address);
  const publisher = ready
    ? `<p><strong>Publisher and data controller</strong><br>${esc(doc.publisher)}<br>${esc(doc.address)}</p>`
    : '<div class="legal-notice"><strong>Working draft</strong><p>The publisher’s business details are pending confirmation.</p></div>';
  const items = doc.sections.map((s,i) =>
    `<a href="#section-${i+1}">${String(i+1).padStart(2,'0')} / ${esc(s.title)}</a>`).join('');
  const sections = doc.sections.map((s,i) =>
    `<section id="section-${i+1}"><h2>${esc(s.title)}</h2>${s.text.map(p=>`<p>${linkify(p)}</p>`).join('')}</section>`).join('');
  return layout({
    title: 'Maison Riya privacy policy',
    description: 'How Maison Riya handles your outfit, photos, optional AI portraits, credits, ads and privacy choices on iPhone.',
    route: '/privacy/maison-riya/',
    noindex: !ready,
    body: `<article class="shell doc"><a class="back-link" href="/">← Back to the studio</a>
      <div class="eyebrow">MAISON RIYA / IPHONE</div><h1>Privacy policy</h1>
      <p class="doc-date">Updated ${esc(doc.updated)}</p>
      <div class="doc-layout"><nav class="toc" aria-label="Contents">${items}</nav>
      <div class="doc-content">${publisher}<p>Questions about Maison Riya? Email ${linkify('hello@magikstudio.me')}.</p>
      ${sections}</div></div></article>`
  });
}
