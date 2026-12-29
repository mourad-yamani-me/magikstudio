import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { studio, games } from '../src/magikstudio/config.mjs';
import { layout, homePage, aboutPage, contactPage, gamePage, validStore } from '../src/magikstudio/site.mjs';
import { riyaPolicy, riyaRoutes } from '../src/magikstudio/riya-policy.mjs';
import { legalPage } from '../src/magikstudio/legal.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const out = path.join(root, 'dist');
for (const game of games) {
  if (!/^[a-z0-9-]+$/.test(game.slug)) throw new Error('Invalid game slug');
  if (game.appStoreUrl && !validStore(game)) throw new Error('App Store links must use https://apps.apple.com/');
  if (game.released !== validStore(game)) throw new Error(`${game.name}: released games need an App Store URL, upcoming games must not have one`);
  if (!/^#[0-9a-f]{6}$/i.test(game.accent)) throw new Error(`${game.name}: invalid accent color`);
  if (!fs.existsSync(path.join(root, 'public/assets/magikstudio/games', game.icon))) throw new Error(`${game.name}: missing icon`);
  (game.screenshots || []).forEach((alt, i) => {
    if (!alt?.trim()) throw new Error(`${game.name}: screenshot ${i + 1} needs alt text`);
    if (!fs.existsSync(path.join(root, 'public/assets/magikstudio/screens', game.slug, `${String(i + 1).padStart(2, '0')}.webp`))) throw new Error(`${game.name}: missing screenshot ${i + 1}`);
  });
}
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
const write = (name, content) => {
  const target = path.join(out, name);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, content);
};
for (const folder of ['fonts','magikstudio']) {
  fs.cpSync(path.join(root,'public/assets',folder),path.join(out,'assets',folder),{recursive:true});
}
const fonts = fs.readFileSync(path.join(root,'public/assets/fonts/fonts.css'),'utf8').replaceAll('font-display:optional','font-display:swap');
write('assets/magikstudio/site.css', fonts + '\n' + fs.readFileSync(path.join(root,'src/magikstudio/styles.css'),'utf8') + '\n' + fs.readFileSync(path.join(root,'src/magikstudio/casual.css'),'utf8') + '\n' + fs.readFileSync(path.join(root,'src/magikstudio/studio.css'),'utf8') + '\n' + fs.readFileSync(path.join(root,'src/magikstudio/games.css'),'utf8') + '\n' + games.map(g => `.accent-${g.slug}{--accent:${g.accent}}`).join(''));
write('assets/magikstudio/app.js', fs.readFileSync(path.join(root,'src/magikstudio/app.js')));
write('index.html',homePage());
write('about/index.html',aboutPage());
write('contact/index.html',contactPage());
write('assets/magikstudio/riya-policy.css', fs.readFileSync(path.join(root, 'src/magikstudio/riya-policy.css'), 'utf8'));
for (const [lang, route] of Object.entries(riyaRoutes)) write(route.slice(1) + 'index.html', riyaPolicy(lang));
for (const game of games) write(`games/${game.slug}/index.html`,gamePage(game));
for (const key of ['privacy','terms','legal']) write(`${key}/index.html`,legalPage(key));
write('404.html',layout({title:'This page is still a daydream',description:'Page not found. Head back to explore Magikstudio and its games.',route:'/404.html',noindex:true,body:'<section class="page-hero shell"><div class="eyebrow">ERROR 404</div><h1>Oops. This level<br><span class="purple">doesn’t exist.</span></h1><p class="page-lede">The path ends here. Let’s head back to the playground.</p><a class="btn btn-primary" href="/">Back to home</a></section>'}));
// Sand Mandala first lived at /games/prochain-jeu/ while in development.
write('_redirects','/games/prochain-jeu/ /games/sand-mandala/ 301\n/games/prochain-jeu /games/sand-mandala/ 301\n');
write('app-ads.txt', fs.readFileSync(path.join(root,'public/app-ads.txt'),'utf8'));
write('favicon.svg','<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" rx="11" fill="#7045d6"/><path d="M8 29V11h5l7 9 7-9h5v18h-6V20l-6 8-6-8v9z" fill="#fff"/></svg>');
write('_headers',`/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: DENY
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'; frame-ancestors 'none'
`);
const routes=['/','/about/','/contact/',...games.map(g=>`/games/${g.slug}/`)];
write('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${routes.map(route=>`<url><loc>${studio.url}${route}</loc></url>`).join('')}</urlset>`);
write('robots.txt',`User-agent: *\nAllow: /\nSitemap: ${studio.url}/sitemap.xml\n`);
write('version.json',JSON.stringify({name:studio.name,builtAt:new Date().toISOString()},null,2));
console.log(`Magikstudio built: ${games.length} games, ${routes.length} primary pages, 3 legal drafts, 4 Maison Riya privacy pages, 1 custom 404.`);
