// Creates missing Dotnova pages and fixes the Iveli/Pxuv blocks.
import { readFileSync, writeFileSync } from 'node:fs';
const sec = 'src/components/sections/DotnovaSections.astro';
let s = readFileSync(sec, 'utf8');
let fixed = s;
fixed = fixed.replace('{show(\'iveli\') && <Fragment><section', '{show(\'iveli\') && <section');
fixed = fixed.replace('{show(\'iveli\') && <><section', '{show(\'iveli\') && <section');
fixed = fixed.replace('</ul>\n</section>\n<section class="dn-sec dn-split">', '</ul>\n</section>}\n{show(\'iveli\') && <section class="dn-sec dn-split">');
fixed = fixed.replace('subject=Pxuv">team@dotnova.cv</a>.</p></section></Fragment>}', 'subject=Pxuv">team@dotnova.cv</a>.</p></section>}');
fixed = fixed.replace('subject=Pxuv">team@dotnova.cv</a>.</p></section></>}', 'subject=Pxuv">team@dotnova.cv</a>.</p></section>}');
fixed = fixed.replace('subject=Pxuv">team@dotnova.cv</a>.</p></section>\n', 'subject=Pxuv">team@dotnova.cv</a>.</p></section>}\n');
if (fixed !== s) { writeFileSync(sec, fixed); console.log('fixed blocks'); }
for (const [slug, title, part] of [['about','About Dotnova','about'],['vision','Vision — Dotnova','vision'],['sectors','30 sectors — Dotnova','sectors'],['iveli','Iveli Beta — Dotnova flagship','iveli'],['roadmap','Roadmap — Dotnova','roadmap']]) {
  const file = 'src/pages/' + slug + '.astro';
  let exists = true; try { readFileSync(file, 'utf8'); } catch { exists = false; }
  if (!exists) {
    writeFileSync(file, "---\nimport Base from '../layouts/Base.astro';\nimport DotnovaSections from '../components/sections/DotnovaSections.astro';\nimport Faq from '../components/sections/Faq.astro';\nimport Integrations from '../components/sections/Integrations.astro';\n---\n<Base title=\"" + title + "\" description=\"Dotnova: free agentic AI for every sector. Iveli Beta is our flagship. Contact team@dotnova.cv.\" path=\"/" + slug + "\">\n  <DotnovaSections part=\"" + part + "\" />\n  <DotnovaSections part=\"contact\" />\n  <Faq />\n  <Integrations />\n</Base>\n");
    console.log('created page', file);
  }
}

import { copyFileSync } from 'node:fs';
for (const [from, to] of [['parley-logo.webp','dotnova-logo.webp'],['parleys-plan.webp','dotnovas-plan.webp'],['post-parley-2.webp','post-dotnova-2.webp']]) {
  try { copyFileSync('public/assets/' + from, 'public/assets/' + to); console.log('copied', to); } catch (e) { console.log('copy skipped', from, e.message); }
}
