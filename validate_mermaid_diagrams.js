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
assert(diagrams.length === 12, `Expected twelve approved diagrams after Step 04, found ${diagrams.length}`);
assert(JSON.stringify(diagrams.slice(0, 3).map(item => item.id)) === JSON.stringify(stepOneIds), 'Step 01 diagrams must remain unchanged and in their original order');
assert(JSON.stringify(diagrams.slice(3, 6).map(item => item.id)) === JSON.stringify(stepTwoIds), 'Step 02 must add exactly its three approved diagrams');
assert(JSON.stringify(diagrams.slice(6, 9).map(item => item.id)) === JSON.stringify(stepThreeIds), 'Step 03 diagrams must remain unchanged and in their original order');
assert(JSON.stringify(diagrams.slice(9).map(item => item.id)) === JSON.stringify(stepFourIds), 'Step 04 must add exactly its three approved diagrams');
assert(new Set(diagrams.map(item => item.id)).size === diagrams.length, 'Mermaid registry IDs must be unique');
assert(new Set(diagrams.map(item => item.article)).size === diagrams.length, 'Each diagram must target its own article');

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
  const figures = [...html.matchAll(/<figure class="knowledge-diagram"[\s\S]*?<\/figure>/g)].map(match => match[0]);
  assert(figures.length === 1, `${diagram.article}: expected one approved Mermaid diagram, found ${figures.length}`);
  const figure = figures[0];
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
  assert(figure.includes(`<strong>${diagram.title}</strong>`) && figure.includes(`<span>${diagram.scriptureCaption}</span>`), `${diagram.article}: title or scripture caption differs from registry`);
  if (diagram.supplementaryNote) assert(figure.includes(`<p class="diagram-note">${diagram.supplementaryNote}</p>`), `${diagram.article}: supplementary note missing`);
  const toneData = decodeHtml(figure.match(/data-node-tones="([^"]+)"/)?.[1] || '');
  assert(JSON.stringify(JSON.parse(toneData)) === JSON.stringify(diagram.tones), `${diagram.article}: semantic tones differ from registry`);
  const before = html.indexOf(diagram.precedingHeading);
  const insertion = html.indexOf(figure);
  const after = html.indexOf(diagram.followingHeading, insertion);
  assert(before >= 0 && before < insertion && after > insertion, `${diagram.article}: diagram is outside its intended section boundary`);
  assert(html.includes(`../assets/mermaid.css${assetVersion}`) && html.includes(`../assets/mermaid-diagrams.js${assetVersion}`), `${diagram.article}: versioned shared assets are missing`);
  assert((html.match(/href="\.\.\/assets\/mermaid\.css/g) || []).length === 1, `${diagram.article}: expected exactly one shared Mermaid stylesheet`);
  assert((html.match(/src="\.\.\/assets\/mermaid-diagrams\.js/g) || []).length === 1, `${diagram.article}: expected exactly one shared Mermaid renderer`);
  assert((html.match(/id="flowchart-viewer"/g) || []).length === 1, `${diagram.article}: expected exactly one shared Mermaid viewer`);
  for (const label of diagram.expected.labels) assert(source.includes(label), `${diagram.article}: approved label missing: ${label}`);
  for (const relation of diagram.expected.relations) assert(source.replace(/\s+/g, ' ').includes(relation), `${diagram.article}: approved relationship missing: ${relation}`);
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
console.log(JSON.stringify({ diagrams: diagrams.length, stepOne: stepOneIds.length, stepTwo: stepTwoIds.length, stepThree: stepThreeIds.length, stepFour: stepFourIds.length, sourceLabels: 'preserved', placements: 'valid', kapilaCustomDiagram: 'retained', runtime: 'Mermaid 12.4.1', referenceCommit }, null, 2));
