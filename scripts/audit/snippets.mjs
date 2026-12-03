// Prints, per preset, a compact page snippet: same CSS as buildFilterCss (all groups on)
// plus the preset's marker function, then match counts per group.
import { createDefaultSettings } from '../../src/extension/presets.js'
import fs from 'node:fs'
const s = createDefaultSettings()
const sm = fs.readFileSync('src/extension/site-markers.js','utf8').replace(/export /g,'')
const markers = {
  facebook: `${sm};const annotate=()=>annotateFacebookHome();`,
  x: `${sm};const annotate=()=>annotateXComposer();`,
  netflix: `${fs.readFileSync('src/extension/netflix.js','utf8').replace(/export /g,'')};const annotate=()=>annotateNetflixRows();`,
}
fs.mkdirSync('release/audit', { recursive: true })
for (const [, d] of Object.entries(s.domains)) {
  const sets = Object.fromEntries(Object.entries(d.sets).map(([k, v]) => [k, v.selectors]))
  const code = `(()=>{${markers[d.presetId] ?? 'const annotate=()=>{};'}
const sets=${JSON.stringify(sets)};
const ok=(x)=>{try{document.querySelector(x);return true}catch{return false}};
const all=[...new Set(Object.values(sets).flat())].filter(ok);
const css=all.flatMap(x=>[x+'{display:none!important;}',':is('+x+'):not(#eclipser-specificity-boost):not(#eclipser-specificity-boost-2){display:none!important;}']).join('\\n');
window.__eclipserAudit?.remove?.();annotate();let q=false;
const ob=new MutationObserver(()=>{if(q)return;q=true;setTimeout(()=>{q=false;annotate()},100)});ob.observe(document.documentElement,{childList:true,subtree:true});
const sh=new CSSStyleSheet();sh.replaceSync(css);document.adoptedStyleSheets=[...document.adoptedStyleSheets,sh];
window.__eclipserAudit={remove:()=>{ob.disconnect();document.adoptedStyleSheets=document.adoptedStyleSheets.filter(x=>x!==sh)}};
const out={};for(const[k,v]of Object.entries(sets))out[k]=v.map(x=>{let n=-1;try{n=document.querySelectorAll(x).length}catch{};return n}).join(',');
return JSON.stringify(out)})()`
  fs.writeFileSync(`release/audit/${d.presetId}.js`, code)
}
console.log(fs.readdirSync('release/audit'))
