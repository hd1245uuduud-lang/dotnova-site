// Creates missing Dotnova pages and fixes the Iveli/Pxuv fragment.
import { readFileSync, writeFileSync } from 'node:fs';
const sec = 'src/components/sections/DotnovaSections.astro';
let s = readFileSync(sec, 'utf8');
let fixed = s.replace('subject=Pxuv">team@dotnova.cv</a>.</p></section>', 'subject=Pxuv">team@dotnova.cv</a>.</p></section></>}');
fixed = fixed.replace('{show(\'iveli\') && <><section', '{show(\'iveli\') && <Fragment><section');
fixed = fixed.replace('</section></>}', '</section></Fragment>}');
if (fixed !== s) { writeFileSync(sec, fixed); console.log('fixed fragment'); }
for (const [slug, title, part] of [['about','About Dotnova','about'],['vision','Vision — Dotnova','vision'],['sectors','30 sectors — Dotnova','sectors'],['iveli','Iveli Beta — Dotnova flagship','iveli'],['roadmap','Roadmap — Dotnova','roadmap']]) {
  const file = 'src/pages/' + slug + '.astro';
  let exists = true; try { readFileSync(file, 'utf8'); } catch { exists = false; }
  if (!exists) {
    writeFileSync(file, "---\nimport Base from '../layouts/Base.astro';\nimport DotnovaSections from '../components/sections/DotnovaSections.astro';\nimport Faq from '../components/sections/Faq.astro';\nimport Integrations from '../components/sections/Integrations.astro';\n---\n<Base title=\"" + title + "\" description=\"Dotnova: free agentic AI for every sector. Iveli Beta is our flagship. Contact team@dotnova.cv.\" path=\"/" + slug + "\">\n  <DotnovaSections part=\"" + part + "\" />\n  <DotnovaSections part=\"contact\" />\n  <Faq />\n  <Integrations />\n</Base>\n");
    console.log('created page', file);
  }
}
