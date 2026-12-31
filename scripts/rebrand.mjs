// Rebrands the Parley (MIT) template structure to Dotnova content/branding.
// Idempotent: safe to run on every build; commits back once, then no-ops.
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';

const TEXT = new Set(['.astro','.ts','.js','.mjs','.json','.md','.mdx','.css','.html','.txt','.xml','.svg']);
const SKIP = new Set(['node_modules','dist','.git']);
let changed = 0;

function swap(s) {
  return s
    .replaceAll('Hire Parley', 'Try Iveli Beta')
    .replaceAll('Hire Dotnova', 'Try Iveli Beta')
    .replace(/The AI agent for support teams/g, 'Free agentic AI for every sector')
    .replace(/AI Agent Astro Template for SaaS Startups/g, 'Free agentic AI for every sector')
    .replace(/AI agent template/g, 'free agentic AI')
    .replace(/[A-Za-z0-9._%+-]+@(parley|startfrom)\.[A-Za-z.]+/g, 'team@dotnova.cv')
    .replaceAll('hello@dotnova.cv', 'team@dotnova.cv')
    .replaceAll('parley.startfrom.co', 'hd1245uuduud-lang.github.io/dotnova-site')
    .replaceAll('Parley', 'Dotnova')
    .replaceAll('PARLEY', 'DOTNOVA')
    .replace(/\bparley\b/g, 'dotnova')
    // Absolute asset/link paths must respect the GitHub Pages base.
    .replaceAll('"/assets/', '"/dotnova-site/assets/')
    .replaceAll("'/assets/", "'/dotnova-site/assets/")
    .replaceAll('url(/assets/', 'url(/dotnova-site/assets/')
    .replace(/href="\/(?!dotnova-site\/|#|mailto:)/g, 'href="/dotnova-site/')
    .replace(/src="\/(?!dotnova-site\/)/g, 'src="/dotnova-site/');
}

function walk(dir) {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) { walk(p); continue; }
    if (!TEXT.has(extname(p))) continue;
    if (p.endsWith('scripts/rebrand.mjs')) continue;
    const before = readFileSync(p, 'utf8');
    let after = swap(before);
    // Fix the Iveli/Pxuv fragment in DotnovaSections.
    if (p.endsWith('DotnovaSections.astro')) {
      after = after.replace("{show('iveli') && <section", "{show('iveli') && <><section");
      after = after.replace(/(Pxuv is part of the Dotnova family[\s\S]*?<\/section>)(\s*\{show\('roadmap'\))/, '$1}</>$2');
    }
    // Small Bangladesh footer + contact, once.
    if (p.endsWith('sections/Footer.astro') && !after.includes('Bangladesh')) {
      after = after.replace('</footer>', '<div style="display:flex;gap:18px;justify-content:center;align-items:center;padding:14px;font-size:.9rem"><a href="mailto:team@dotnova.cv">team@dotnova.cv</a><small>Bangladesh</small></div></footer>');
    }
    if (after !== before) { writeFileSync(p, after); changed++; console.log('rebranded', p); }
  }
}
walk('src');

// Navigation + footer links live in the content collection JSON.
try {
  const file = 'src/content/content.json';
  const data = JSON.parse(readFileSync(file, 'utf8'));
  const want = [
    ['About','/about'],['Vision','/vision'],['Sectors','/sectors'],
    ['Iveli','/iveli'],['Roadmap','/roadmap'],['Pricing','/pricing'],
    ['Blog','/blog'],['Contact','/contact'],
  ];
  const visit = (node) => {
    if (Array.isArray(node)) {
      const labels = node.filter(x => x && typeof x === 'object').map(x => x.label || x.title || x.name);
      if (labels.includes('Pricing') && labels.includes('Contact') && node.length <= 8) {
        const sample = node.find(x => x && typeof x === 'object');
        const key = 'label' in sample ? 'label' : ('title' in sample ? 'title' : 'name');
        const hrefKey = 'href' in sample ? 'href' : ('url' in sample ? 'url' : 'path');
        const existing = new Set(labels);
        for (const [label, href] of want) {
          if (!existing.has(label)) node.splice(Math.max(0, node.length - 2), 0, { [key]: label, [hrefKey]: href });
        }
      }
      node.forEach(visit);
    } else if (node && typeof node === 'object') Object.values(node).forEach(visit);
  };
  visit(data);
  const out = JSON.stringify(data, null, 2) + '\n';
  if (out !== readFileSync(file, 'utf8')) { writeFileSync(file, out); changed++; console.log('nav updated'); }
} catch (e) { console.log('nav update skipped:', e.message); }
console.log('rebrand complete, files changed:', changed);
