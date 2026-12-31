// Rebrands the Parley (MIT) template structure to Dotnova content/branding.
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
    .replace(/The AI agent that works/g, 'Free agentic AI for every sector')
    .replace(/AI Agent Astro Template for SaaS Startups/g, 'Free agentic AI for every sector')
    .replace(/[A-Za-z0-9._%+-]+@(parley|startfrom)\.[A-Za-z.]+/g, 'team@dotnova.cv')
    .replaceAll('hello@dotnova.cv', 'team@dotnova.cv')
    .replaceAll('parley.startfrom.co', 'dotnova.cv')
    .replaceAll('hd1245uuduud-lang.github.io/dotnova-site', 'dotnova.cv')
    .replaceAll('Parley', 'Dotnova')
    .replaceAll('PARLEY', 'DOTNOVA')
    .replace(/\bparley\b/g, 'dotnova')
    // Site is served from the dotnova.cv root.
    .replaceAll('/dotnova-site/assets/', '/assets/')
    .replaceAll('href="/dotnova-site/', 'href="/')
    .replaceAll('src="/dotnova-site/', 'src="/')
    .replaceAll("'/dotnova-site/", "'/");
}
function walk(dir) {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) { walk(p); continue; }
    if (!TEXT.has(extname(p))) continue;
    const before = readFileSync(p, 'utf8');
    let after = swap(before);
    if (p.endsWith('sections/Footer.astro') && !after.includes('Bangladesh')) {
      after = after.replace('</footer>', '<div style="display:flex;gap:18px;justify-content:center;align-items:center;padding:14px;font-size:.9rem"><a href="mailto:team@dotnova.cv">team@dotnova.cv</a><small>Bangladesh</small></div></footer>');
    }
    if (after !== before) { writeFileSync(p, after); changed++; console.log('rebranded', p); }
  }
}
walk('src');
try {
  const file = 'src/content/content.json';
  const data = JSON.parse(readFileSync(file, 'utf8'));
  const want = [['About','/about'],['Vision','/vision'],['Sectors','/sectors'],['Iveli','/iveli'],['Roadmap','/roadmap'],['Pricing','/pricing'],['Blog','/blog'],['Contact','/contact']];
  const order = new Map(want.map(([l], i) => [l, i]));
  const visit = (node) => {
    if (Array.isArray(node)) {
      const labels = node.filter(x => x && typeof x === 'object').map(x => x.label || x.title || x.name);
      if (labels.includes('Pricing') && labels.includes('Contact') && node.length <= 12) {
        const sample = node.find(x => x && typeof x === 'object');
        const key = 'label' in sample ? 'label' : ('title' in sample ? 'title' : 'name');
        const hrefKey = 'href' in sample ? 'href' : ('url' in sample ? 'url' : 'path');
        const existing = new Set(labels);
        for (const [label, href] of want) if (!existing.has(label)) node.push({ [key]: label, [hrefKey]: href });
        node.sort((a, b) => (order.get(a[key]) ?? 99) - (order.get(b[key]) ?? 99));
      }
      node.forEach(visit);
    } else if (node && typeof node === 'object') Object.values(node).forEach(visit);
  };
  visit(data);
  const out = JSON.stringify(data, null, 2) + '\n';
  if (out !== readFileSync(file, 'utf8')) { writeFileSync(file, out); changed++; console.log('nav updated'); }
} catch (e) { console.log('nav update skipped:', e.message); }
console.log('rebrand complete, files changed:', changed);
