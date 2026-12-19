const fs = require('node:fs');
const path = require('node:path');
const { diagrams, referenceCommit } = require('./mermaid-diagram-registry.cjs');

const assert = (condition, message) => { if (!condition) throw new Error(message); };
const decodeHtml = value => value.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
const normalize = value => value.replace(/\s+/g, ' ').trim();
const builder = fs.readFileSync(path.join(__dirname, 'build_exact_explorer.js'), 'utf8');
const assetVersion = builder.match(/const mermaidAssetVersion = "([^"]+)";/)?.[1];
assert(assetVersion, 'Builder Mermaid asset version is missing');
const stepOneIds = ['chotushloki-four-teachings', 'kapila-mind-orientations', 'bharata-three-births'];
const stepTwoIds = ['three-purusha-functions', 'shiva-tattva-milk-curd-analogy', 'jiva-bondage-and-bhakti'];
const stepThreeIds = ['puranjana-sense-attachment-bondage', 'dhruva-desire-to-devotion', 'ambarisha-durvasa-two-responses'];
const stepFourIds = ['uddhava-jnana-vairagya-bhakti', 'radha-prema-mahabhava', 'krishna-five-principal-rasas'];
const stepEightIds = ['timeline-puranic-time-hierarchy', 'timeline-manu-family-branches', 'timeline-manu-dhruva-lineage', 'timeline-dhruva-prithu-prachetas', 'timeline-rishabha-bharata-lineage', 'timeline-bharata-three-births', 'timeline-jaya-vijaya-three-births', 'timeline-jaya-vijaya-prahlada', 'timeline-narada-spiritual-relationships', 'timeline-solar-lunar-dynasties', 'timeline-krishna-contemporary-relationships', 'timeline-pandava-parikshit-lineage', 'timeline-narada-parikshit-teaching-lineage'];
const stepSevenIds = ['conversations-bhagavatam-narrative-overview', 'conversations-chatushloki-teachings', 'conversations-vidura-maitreya-kapila', 'conversations-ajamila-dharma-dialogues', 'conversations-uddhava-vraja-prema', 'conversations-eleventh-skandha-teachings', 'conversations-spiritual-teachings-synthesis'];
const stepElevenIds = ['intro-narrative-layers', 'intro-chatushloki-foundations'];
const stepThirteenIds = ['kailasa-guru-bhakti-dialogues', 'kailasa-shiva-compassion'];
assert(diagrams.length === 36, `Expected thirty-six approved diagrams after Step 13, found ${diagrams.length}`);
assert(JSON.stringify(diagrams.slice(0, 3).map(item => item.id)) === JSON.stringify(stepOneIds), 'Step 01 diagrams must remain unchanged and in their original order');
assert(JSON.stringify(diagrams.slice(3, 6).map(item => item.id)) === JSON.stringify(stepTwoIds), 'Step 02 must add exactly its three approved diagrams');
assert(JSON.stringify(diagrams.slice(6, 9).map(item => item.id)) === JSON.stringify(stepThreeIds), 'Step 03 diagrams must remain unchanged and in their original order');
assert(JSON.stringify(diagrams.slice(9, 12).map(item => item.id)) === JSON.stringify(stepFourIds), 'Step 04 must add exactly its three approved diagrams');
assert(JSON.stringify(diagrams.slice(12, 25).map(item => item.id)) === JSON.stringify(stepEightIds), 'Step 08 must replace the timeline registry with exactly thirteen approved figures');
assert(JSON.stringify(diagrams.slice(25, 32).map(item => item.id)) === JSON.stringify(stepSevenIds), 'Step 07 diagrams must remain unchanged and in their original order');
assert(JSON.stringify(diagrams.slice(32, 34).map(item => item.id)) === JSON.stringify(stepElevenIds), 'Step 11 must add exactly two approved introduction diagrams');
assert(JSON.stringify(diagrams.slice(34).map(item => item.id)) === JSON.stringify(stepThirteenIds), 'Step 13 must add exactly two approved Kailasa diagrams');
assert(new Set(diagrams.map(item => item.id)).size === diagrams.length, 'Mermaid registry IDs must be unique');
const destinationCounts = new Map();
for (const diagram of diagrams) destinationCounts.set(diagram.article, (destinationCounts.get(diagram.article) || 0) + 1);
const homepage = 'srimad_bhagavatam_bengali_explorer.html';
assert(destinationCounts.get(homepage) === 22, 'The homepage must contain exactly twenty-two Mermaid diagrams across introduction, timeline, and conversation sections');
assert(diagrams.filter(item => !item.destinationPage).length === 14, 'Exactly fourteen Mermaid diagrams must be registered on standalone article pages');
assert(destinationCounts.get('articles/kailaser-tattvasamvad.html') === 2, 'The Part 16 standalone article must contain exactly its two approved Mermaid diagrams');
assert([...destinationCounts].filter(([destination]) => destination !== homepage).every(([, count]) => count >= 1), 'Every registered standalone article must contain its approved Mermaid diagram count');

function extractDestination(html, destinationPage) {
  const idPosition = html.indexOf(`id="${destinationPage}"`);
  assert(idPosition >= 0, `Homepage destination is missing: ${destinationPage}`);
  const start = html.lastIndexOf('<section class="page', idPosition);
  const next = html.indexOf('<section class="page', idPosition + 1);
  return html.slice(start, next < 0 ? html.length : next);
}

const homepageHtml = fs.readFileSync(path.join(__dirname, homepage), 'utf8');
const kailasa = fs.readFileSync(path.join(__dirname, 'articles/kailaser-tattvasamvad.html'), 'utf8');
assert((kailasa.match(/class="knowledge-diagram"/g) || []).length === 2, 'Part 16 must contain exactly two registered diagrams');
assert((kailasa.match(/id="flowchart-viewer"/g) || []).length === 1, 'Part 16 must reuse one shared Mermaid viewer');
for (const diagram of diagrams.filter(item => item.prefix === 'porbo16')) {
  assert(kailasa.includes(`data-mermaid-id="${diagram.id}"`), `${diagram.id}: Part 16 figure is missing`);
  const figurePosition = kailasa.indexOf(`data-mermaid-id="${diagram.id}"`);
  const preStart = kailasa.indexOf('<pre class="mermaid" hidden>', figurePosition) + '<pre class="mermaid" hidden>'.length;
  const preEnd = kailasa.indexOf('</pre>', preStart);
  assert(preStart >= '<pre class="mermaid" hidden>'.length && preEnd > preStart, `${diagram.id}: generated Mermaid source block is missing`);
  const generatedSource = decodeHtml(kailasa.slice(preStart, preEnd));
  assert(normalize(generatedSource) === normalize(diagram.source), `${diagram.id}: generated Mermaid source must match the approved registry specification`);
}
const timelineSection = extractDestination(homepageHtml, 'page-3');
const conversationsSection = extractDestination(homepageHtml, 'page-2');
assert((timelineSection.match(/class="knowledge-diagram"/g) || []).length === 13, 'The Character and Timeline section must contain exactly thirteen approved diagrams');
assert((conversationsSection.match(/class="knowledge-diagram"/g) || []).length === 7, 'The Conversation section must contain exactly seven approved diagrams');
assert((homepageHtml.match(/id="flowchart-viewer"/g) || []).length === 1, 'Homepage must retain exactly one shared Mermaid viewer');
assert((homepageHtml.match(/id="diagram-viewer"/g) || []).length === 1, 'Homepage must retain the separate legacy custom viewer shell');
assert(!conversationsSection.includes('class="editorial-map narration-map"'), 'The previous custom master conversation figure must be replaced');
assert(!conversationsSection.includes('data-open-diagram-viewer'), 'No published homepage figure still opens the legacy custom viewer');
assert((conversationsSection.match(/class="conversation-entry-heading"/g) || []).length === 26, 'The approved conversation section must have twenty-six numbered headings');
assert((conversationsSection.match(/class="skandha-stop conversation-skandha-heading"/g) || []).length === 12, 'The approved conversation section must have twelve Skandha headings');
assert((conversationsSection.match(/class="skandha-links skandha-step"/g) || []).length === 12, 'Every Skandha must have its generated previous/next navigation');
for (const diagram of diagrams.filter(item => item.prefix === 'conversations')) {
  const fence = new RegExp(`^\\x60\\x60\\x60mermaid\\s+id="${diagram.sourceFenceId}"`, 'gm');
  assert((fs.readFileSync(path.join(__dirname, 'content/skandha-conversations.md'), 'utf8').match(fence) || []).length === 1, `${diagram.id}: source Markdown fence must be unique`);
  assert(conversationsSection.includes(`data-source-anchor="${diagram.sourceAnchor}"`), `${diagram.id}: supplied Markdown source fence must be the stable placement anchor`);
}

function extractConnections(source) {
  const withoutQuotedLabels = source.replace(/"(?:[^"\\]|\\.)*"/g, '""');
  const tokens = [...withoutQuotedLabels.matchAll(/-->|-\.->|\|[^|]*\||\b[A-Z][A-Z0-9]*\b/g)].map(match => match[0]);
  const connections = [];
  for (let index = 0; index < tokens.length; index += 1) {
    const connector = tokens[index];
    if (connector !== '-->' && connector !== '-.->') continue;
    const from = tokens.slice(0, index).reverse().find(token => /^[A-Z][A-Z0-9]*$/.test(token));
    let next = index + 1;
    while (tokens[next]?.startsWith('|')) next += 1;
    const to = tokens[next];
    assert(from && /^[A-Z][A-Z0-9]*$/.test(to || ''), `Malformed Mermaid connection near ${connector}`);
    connections.push({ from, to, type: connector });
  }
  return connections;
}

const parserFixture = `flowchart TD
    A["A label with --> and -.-> characters"]
    B["B"]
    C["C"]
    D["D"]
    A --> B --> C
    C -->|"a --> label"| D
    D -.->|"a -.-> label"| A`;
assert(JSON.stringify(extractConnections(parserFixture)) === JSON.stringify([
  { from: 'A', to: 'B', type: '-->' }, { from: 'B', to: 'C', type: '-->' },
  { from: 'C', to: 'D', type: '-->' }, { from: 'D', to: 'A', type: '-.->' },
]), 'Mermaid connection parser must handle solid, chained, labeled, and dotted edges without reading arrows inside labels');

for (const diagram of diagrams) {
  const html = fs.readFileSync(path.join(__dirname, diagram.article), 'utf8');
  const destination = diagram.destinationPage ? extractDestination(html, diagram.destinationPage) : html;
  const figures = [...destination.matchAll(/<figure class="knowledge-diagram"[\s\S]*?<\/figure>/g)].map(match => match[0]);
  const sectionCount = diagrams.filter(item => item.article === diagram.article && (item.destinationPage || '') === (diagram.destinationPage || '')).length;
  assert(figures.length === sectionCount, `${diagram.article}: expected ${sectionCount} approved Mermaid diagrams in ${diagram.destinationPage || 'the article'}, found ${figures.length}`);
  const matches = figures.filter(item => item.includes(`data-mermaid-id="${diagram.id}"`));
  assert(matches.length === 1, `${diagram.article}: expected exactly one figure for ${diagram.id}, found ${matches.length}`);
  const figure = matches[0];
  assert(figure.includes(`data-mermaid-id="${diagram.id}"`), `${diagram.article}: diagram ID mismatch`);
  const source = decodeHtml(figure.match(/<pre class="mermaid" hidden>([\s\S]*?)<\/pre>/)?.[1] || '');
  assert(normalize(source) === normalize(diagram.source), `${diagram.article}: generated Mermaid source differs from registry`);
  const declaredNodes = new Set([...source.matchAll(/\b([A-Z][A-Z0-9]*)\s*\["/g)].map(match => match[1]));
  assert(declaredNodes.size === diagram.expected.nodes, `${diagram.article}: expected ${diagram.expected.nodes} Mermaid nodes`);
  const connections = extractConnections(source);
  assert(connections.length === diagram.expected.edges, `${diagram.article}: expected ${diagram.expected.edges} Mermaid edges`);
  const expectedConnections = diagram.expected.relations.flatMap(relation => extractConnections(relation));
  assert(JSON.stringify(connections) === JSON.stringify(expectedConnections), `${diagram.article}: exact Mermaid connection topology differs from the approved registry`);
  if (diagram.expected.direction) assert(source.match(/^flowchart\s+(\w+)/)?.[1] === diagram.expected.direction, `${diagram.article}: Mermaid direction differs from approval`);
  if (diagram.expected.solidEdges !== undefined) {
    assert(connections.filter(connection => connection.type === '-->').length === diagram.expected.solidEdges, `${diagram.article}: solid edge count differs from approval`);
    assert(connections.filter(connection => connection.type === '-.->').length === diagram.expected.dottedEdges, `${diagram.article}: dotted edge count differs from approval`);
    for (const label of diagram.expected.edgeLabels || []) assert(source.includes(`|"${label}"|`), `${diagram.article}: approved edge label missing: ${label}`);
  }
  assert(figure.includes(`<strong>${diagram.title}</strong>`), `${diagram.article}: title differs from registry`);
  if (['conversations', 'timeline', 'porbo16'].includes(diagram.prefix)) {
    assert(!figure.includes(`<span>${diagram.scriptureCaption}</span>`), `${diagram.id}: source-authored scripture caption must remain in article flow without a duplicate figure copy`);
    if (diagram.prefix === 'porbo16') {
      const figureEnd = destination.indexOf('</figure>', destination.indexOf(`data-mermaid-id="${diagram.id}"`));
      assert(destination.slice(figureEnd, figureEnd + 800).includes(diagram.scriptureCaption), `${diagram.id}: supplied source caption must remain immediately after the figure`);
    }
  } else {
    assert(figure.includes(`<span>${diagram.scriptureCaption}</span>`), `${diagram.article}: scripture caption differs from registry`);
  }
  if (diagram.supplementaryNote && ['conversations', 'timeline'].includes(diagram.prefix)) {
    assert(!figure.includes(`<p class="diagram-note">${diagram.supplementaryNote}</p>`), `${diagram.id}: source-authored note must remain in article flow without a duplicate figure copy`);
  } else if (diagram.supplementaryNote) {
    assert(figure.includes(`<p class="diagram-note">${diagram.supplementaryNote}</p>`), `${diagram.article}: supplementary note missing`);
  }
  const toneData = decodeHtml(figure.match(/data-node-tones="([^"]+)"/)?.[1] || '');
  assert(JSON.stringify(JSON.parse(toneData)) === JSON.stringify(diagram.tones), `${diagram.article}: semantic tones differ from registry`);
  if (diagram.destinationPage) {
    assert(figure.includes(`data-source-anchor="${diagram.sourceAnchor}"`), `${diagram.id}: stable homepage replacement anchor is missing`);
    const legacyFigures = [...destination.matchAll(/<figure class="editorial-map[\s\S]*?<\/figure>/g)].map(match => match[0]);
    assert(!legacyFigures.some(item => item.includes(`<strong>${diagram.title}</strong>`)), `${diagram.id}: replaced legacy figure remains in the timeline page`);
  } else {
    const before = html.indexOf(diagram.precedingHeading);
    const insertion = html.indexOf(figure);
    const after = html.indexOf(diagram.followingHeading, insertion);
    assert(before >= 0 && before < insertion && after > insertion, `${diagram.article}: diagram is outside its intended section boundary`);
  }
  const mermaidCssPath = diagram.destinationPage ? 'assets/mermaid.css' : '../assets/mermaid.css';
  const mermaidJsPath = diagram.destinationPage ? 'assets/mermaid-diagrams.js' : '../assets/mermaid-diagrams.js';
  assert(html.includes(`${mermaidCssPath}${assetVersion}`) && html.includes(`${mermaidJsPath}${assetVersion}`), `${diagram.article}: versioned shared assets are missing`);
  assert((html.match(new RegExp(`href="${mermaidCssPath.replaceAll('.', '\\.')}\\?v=`, 'g')) || []).length === 1, `${diagram.article}: expected exactly one shared Mermaid stylesheet`);
  assert((html.match(new RegExp(`src="${mermaidJsPath.replaceAll('.', '\\.')}\\?v=`, 'g')) || []).length === 1, `${diagram.article}: expected exactly one shared Mermaid renderer`);
  assert((html.match(/id="flowchart-viewer"/g) || []).length === 1, `${diagram.article}: expected exactly one shared Mermaid viewer`);
  if (diagram.destinationPage) assert((html.match(/id="diagram-viewer"/g) || []).length === 1, 'The homepage legacy viewer must remain separate from the shared Mermaid viewer');
  const normalizedSourceLabels = normalize(source.replace(/<br\s*\/?>/gi, ' '));
  for (const label of diagram.expected.labels) assert(normalizedSourceLabels.includes(normalize(label)), `${diagram.article}: approved label missing: ${label}`);
}

const kapila = fs.readFileSync(path.join(__dirname, 'articles/kapila-devohuti-mind-bhakti.html'), 'utf8');
assert(kapila.includes('class="kapila-mind-map"'), 'The existing Kapila custom diagram must remain');
const renderer = fs.readFileSync(path.join(__dirname, 'assets/mermaid-diagrams.js'), 'utf8');
assert(renderer.includes('mermaid@12.4.1'), 'Mermaid runtime must stay pinned to the reference version');
assert(renderer.includes('dataset.nodeTones'), 'Renderer must support explicit node tones');
assert(renderer.includes("querySelector('.diagram-preview')"), 'Resize observation must use the stable diagram preview container');
assert(renderer.includes('pre.hidden = true'), 'Raw Mermaid source must remain hidden while a retry is pending');
const mermaidCss = fs.readFileSync(path.join(__dirname, 'assets/mermaid.css'), 'utf8');
assert(mermaidCss.includes('pre.mermaid[hidden] { display: none !important; }'), 'Hidden Mermaid source must not be exposed by author styles');
const standaloneArticles = [...destinationCounts].filter(([destination]) => destination !== homepage);
console.log(JSON.stringify({ diagrams: diagrams.length, stepOne: stepOneIds.length, stepTwo: stepTwoIds.length, stepThree: stepThreeIds.length, stepFour: stepFourIds.length, stepSeven: stepSevenIds.length, stepEight: stepEightIds.length, standaloneDiagrams: diagrams.filter(item => !item.destinationPage).length, standaloneArticlePages: standaloneArticles.length, homepageIntroduction: 2, homepageTimeline: 13, homepageConversations: 7, homepageTotal: destinationCounts.get(homepage), sourceLabels: 'preserved', placements: 'valid', kapilaCustomDiagram: 'retained', conversationLegacyViewer: 'no current homepage consumers; compatibility shell retained', runtime: 'Mermaid 12.4.1', referenceCommit }, null, 2));

