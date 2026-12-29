import { readFileSync, writeFileSync } from 'node:fs';
import { publishedRiyaPolicy, riyaPolicy, riyaRoutes } from '../src/magikstudio/riya-policy.mjs';

// Only replace the four draft pages from the verified build.
for (const [lang, route] of Object.entries(riyaRoutes)) {
  const file = new URL(`../dist${route}index.html`, import.meta.url);
  if (readFileSync(file, 'utf8') !== riyaPolicy(lang)) {
    throw new Error(`Unexpected Maison Riya draft (${lang}). Rebuild the site before deployment.`);
  }
  const html = publishedRiyaPolicy(lang, process.env.RIYA_PUBLISHER_ADDRESS);
  writeFileSync(file, html);
}
