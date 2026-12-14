const fs = require('node:fs');

const articles = [
  { path: 'articles/chotushloki-bhagavat.html', id: 'chotushloki-four-teachings', preceding: '৫. চতুর্থ শ্লোক: পরমসত্যকে জানার সঠিক পদ্ধতি কী?', following: '৬. চারটি শ্লোককে একসঙ্গে দেখলে কী পাওয়া যায়?', labels: ['চতুঃশ্লোকী ভাগবত', 'পরমসত্য — ২.৯.৩৩', 'মায়াতত্ত্ব — ২.৯.৩৪', 'ভগবানের স্বরূপ — ২.৯.৩৫', 'তত্ত্বানুসন্ধান — ২.৯.৩৬', 'সৃষ্টির পূর্বে, বর্তমানে ও প্রলয়ের পরেও ভগবান', 'পরমসত্য থেকে বিচ্ছিন্নভাবে বস্তুর উপলব্ধি', 'সকলের মধ্যে থেকেও সকলের অতীত', 'অন্বয় ও ব্যতিরেকের মাধ্যমে সত্যের অনুসন্ধান'], relations: ['A --&gt; B', 'A --&gt; C', 'A --&gt; D', 'A --&gt; E', 'B --&gt; B1', 'C --&gt; C1', 'D --&gt; D1', 'E --&gt; E1'] },
  { path: 'articles/kapila-devohuti-mind-bhakti.html', id: 'kapila-mind-orientations', preceding: '২. মনই মানুষের বন্ধন, আবার মনই মুক্তির কারণ', following: '৩. মনকে শুদ্ধ করার উপায় কী?', labels: ['মানুষের মন', 'জড়বিষয়মুখী মন', 'ভগবন্মুখী মন', 'জড়গুণে আসক্তি', 'সংসারবন্ধন', 'পরমপুরুষে আসক্তি ও ভক্তি', 'মুক্তির পথ'], relations: ['A --&gt; B', 'A --&gt; C', 'B --&gt; D', 'D --&gt; E', 'C --&gt; F', 'F --&gt; G'] },
  { path: 'articles/shikha-porbo-5-bharata-maharaj.html', id: 'bharata-three-births', preceding: '১১. জড়ভরত — ভুল থেকে শিক্ষা নিয়ে নতুনভাবে পথচলা', following: '১২. অনাসক্তি মানে কি ভালোবাসাহীন হয়ে যাওয়া?', labels: ['প্রথম জন্ম — ভরত মহারাজ', 'রাজ্যত্যাগ ও ভগবদ্ভজন', 'অসহায় হরিণশিশুর প্রতি করুণা', 'অতিরিক্ত মমতা ও আসক্তি', 'মৃত্যুকালে হরিণচিন্তা', 'দ্বিতীয় জন্ম — হরিণ', 'পূর্বজন্মের স্মৃতি ও অনুশোচনা', 'তৃতীয় জন্ম — জড়ভরত', 'অনাসক্ত জীবন ও আত্মোপলব্ধি', 'রাজা রহূগণকে আত্মতত্ত্বের উপদেশ'], relations: ['A --&gt; B --&gt; C --&gt; D --&gt; E', 'E --&gt; F --&gt; G', 'G --&gt; H --&gt; I --&gt; J'] },
];
const assert = (condition, message) => { if (!condition) throw new Error(message); };
let allArticleHtml = '';
for (const article of articles) {
  const html = fs.readFileSync(article.path, 'utf8');
  allArticleHtml += html;
  const figures = [...html.matchAll(/<figure class="knowledge-diagram"[\s\S]*?<\/figure>/g)].map(match => match[0]);
  assert(figures.length === 1, `${article.path}: expected exactly one approved Mermaid diagram, found ${figures.length}`);
  const figure = figures[0];
  assert(figure.includes(`data-mermaid-id="${article.id}"`), `${article.path}: wrong Mermaid registry ID`);
  assert(figure.includes('<pre class="mermaid" hidden>'), `${article.path}: Mermaid source must stay hidden before rendering`);
  assert(figure.includes('data-node-tones="{&quot;'), `${article.path}: explicit semantic tones are missing`);
  for (const label of article.labels) assert(figure.includes(label), `${article.path}: approved label missing: ${label}`);
  for (const relation of article.relations) assert(figure.includes(relation), `${article.path}: approved connection missing: ${relation}`);
  assert(figure.includes('data-open-flowchart') && html.includes('id="flowchart-viewer"'), `${article.path}: full-screen viewer is missing`);
  assert(html.includes('../assets/mermaid.css') && html.includes('../assets/mermaid-diagrams.js'), `${article.path}: local Mermaid assets are missing`);
  assert(html.indexOf(article.preceding) >= 0 && html.indexOf(article.preceding) < html.indexOf(figure), `${article.path}: diagram is not at the approved section end`);
  assert(html.indexOf(figure) < html.indexOf(article.following), `${article.path}: diagram crossed its intended section boundary`);
}
assert((allArticleHtml.match(/class="knowledge-diagram"/g) || []).length === 3, 'Pilot must contain exactly three Mermaid diagrams');
const kapila = fs.readFileSync('articles/kapila-devohuti-mind-bhakti.html', 'utf8');
assert(kapila.includes('class="kapila-mind-map"'), 'The existing Kapila custom diagram must remain');
const renderer = fs.readFileSync('assets/mermaid-diagrams.js', 'utf8');
assert(renderer.includes('mermaid@12.4.1'), 'Mermaid runtime must stay pinned to the reference version');
assert(renderer.includes('data-node-tones') || renderer.includes('dataset.nodeTones'), 'Renderer must support explicit node tones');
console.log(JSON.stringify({ diagrams: 3, sourceLabels: 'preserved', placements: 'valid', kapilaCustomDiagram: 'retained', runtime: 'Mermaid 12.4.1' }, null, 2));
