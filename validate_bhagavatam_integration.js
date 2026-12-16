const fs = require("fs");
const path = require("path");

const specification = fs.readFileSync(path.join(__dirname, "..", "BHAGAVATAM_CODEX_INTEGRATION.md"), "utf8").replace(/\r\n/g, "\n");
const html = fs.readFileSync(path.join(__dirname, "srimad_bhagavatam_bengali_explorer.html"), "utf8");

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function section(start, end) {
  const from = specification.indexOf(start);
  const to = specification.indexOf(end, from + start.length);
  assert(from >= 0 && to >= 0, `Section boundary missing: ${start}`);
  return specification.slice(from, to);
}

const embeddedMatch = html.match(/const storyData=([\s\S]*?);\r?\nconst tabs=/);
assert(embeddedMatch, "Embedded structured story data not found");
const embedded = JSON.parse(embeddedMatch[1]);

assert(embedded.skandhas.length === 12, `Expected 12 skandhas, found ${embedded.skandhas.length}`);
assert(embedded.storyCount === 110, `Expected 110 stories, found ${embedded.storyCount}`);
assert(embedded.details.length === 23, `Expected 23 expanded cards, found ${embedded.details.length}`);

const sourceRows = [];
let currentSkandha = 0;
for (const line of section("# 5. LOCKED CONTENT", "# 6. LOCKED EXTRA STORY-CARD CONTENT").split("\n")) {
  const heading = line.match(/^##\s+([০-৯]+)(?:ম|য়|র্থ|ষ্ঠ|তম)\s+স্কন্ধ/);
  if (heading) currentSkandha += 1;
  if (!currentSkandha || !line.startsWith("|") || /^\|[-|]+\|$/.test(line) || line.includes("ঘটনা ও অধ্যায়") || line.includes("| আলোচনা |") || line.includes("| মূল শিক্ষা |")) continue;
  const cells = line.replace(/^\||\|$/g, "").split("|").map(cell => cell.trim());
  if (cells.length === 2 || cells.length === 3) sourceRows.push({ skandha: currentSkandha, cells });
}

const embeddedRows = embedded.skandhas.flatMap(skandha => skandha.stories.map(story => ({ skandha: skandha.number, cells: story.sourceCells, story })));
assert(sourceRows.length === 110, `Specification row scan found ${sourceRows.length}, expected 110`);
assert(embeddedRows.length === sourceRows.length, "Embedded and source row totals differ");
sourceRows.forEach((row, index) => {
  const actual = embeddedRows[index];
  assert(actual.skandha === row.skandha, `Skandha/order mismatch at source row ${index + 1}`);
  assert(JSON.stringify(actual.cells) === JSON.stringify(row.cells), `Locked text mismatch at source row ${index + 1}`);
  assert(html.includes(`id="${actual.story.id}"`), `Clickable story row missing from HTML: ${actual.story.id}`);
});

const detailSection = section("# 6. LOCKED EXTRA STORY-CARD CONTENT", "# 7. ১২ স্কন্ধের এক-বাক্যের স্মরণসূত্র");
embedded.details.forEach(detail => {
  const heading = `## বিস্তারিত কার্ড: ${detail.title}`;
  assert(detailSection.includes(heading), `Expanded-card heading missing in source: ${detail.title}`);
  [detail.background, detail.narrative, detail.takeaway, detail.memoryHook].forEach(value => {
    assert(detailSection.includes(value), `Expanded-card text mismatch: ${detail.title}`);
  });
});

function decodeHtml(value) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function normalizeText(value) {
  return value.replace(/\s+/g, " ").replace(/\s+([।,;:!?])/g, "$1").trim();
}

function visibleText(articleHtml) {
  return normalizeText(decodeHtml(articleHtml.replace(/<[^>]+>/g, " ")));
}
const detailedFiles = fs.readdirSync(path.join(__dirname, ".."))
  .filter(filename => /^bhagavat_.*\.md$/i.test(filename));
assert(detailedFiles.length >= 1, "No detailed-lesson Markdown sources found outside the repository");

detailedFiles.forEach(filename => {
  const markdown = fs.readFileSync(path.join(__dirname, "..", filename), "utf8").replace(/\r\n/g, "\n");
  const title = markdown.match(/^title:\s*"([^"]+)"$/m)?.[1];
  assert(title, `Detailed-lesson title missing from source: ${filename}`);
  const skandha = markdown.match(/^skandha:\s*(.+)$/m)?.[1]?.trim().replace(/^"|"$/g, "");
  const chapter = markdown.match(/^chapter:\s*(.+)$/m)?.[1]?.trim().replace(/^"|"$/g, "");
  assert(skandha && chapter, `Detailed-lesson article mapping metadata missing: ${filename}`);
  let hash = 2166136261;
  for (const char of title) { hash ^= char.codePointAt(0); hash = Math.imul(hash, 16777619); }
  const prefix = `lesson-s${String(skandha).padStart(2, "0")}-c${String(chapter).padStart(2, "0")}`;
  const targetPath = path.join(__dirname, "articles", `${prefix}-section-${(hash >>> 0).toString(36)}.html`);
  assert(fs.existsSync(targetPath), `Generated article for ${filename} is missing: ${path.basename(targetPath)}`);
  const targetText = visibleText(fs.readFileSync(targetPath, "utf8"));
  assert(targetText.includes(title), `Detailed-lesson title missing from its own article: ${filename}`);
  const body = markdown.replace(/^---\n[\s\S]*?\n---\n/, "");
  const marker = "\n---\n\n## ওয়েবসাইটে সংযোজনের নির্দেশ";
  const content = (body.includes(marker) ? body.slice(0, body.indexOf(marker)) : body);
  const meaningfulLines = content.split("\n").map(line => line.trim()).filter(line => {
    return line && line !== "---" && !/^\|?\s*:?-{3,}/.test(line);
  }).map(line => normalizeText(line
    .replace(/^#{1,6}\s+/, "")
    .replace(/^>\s*/, "")
    .replace(/^[-*]\s+/, "")
    .replace(/^\d+\.\s+/, "")
    .replace(/\*\*/g, "")
    .replace(/^\*|\*$/g, "")
    .replace(/^\||\|$/g, "")
    .replace(/\s*\|\s*/g, " ")));
  meaningfulLines.forEach((line, index) => {
    assert(targetText.includes(line), `Locked detailed text mismatch in its article ${path.basename(targetPath)} from ${filename}, content line ${index + 1}: ${line.slice(0, 60)}`);
  });
});

const conversationSourcePath = path.join(__dirname, 'content', 'skandha-conversations.md');
const conversationSource = fs.readFileSync(conversationSourcePath, 'utf8').replace(/\r\n/g, '\n');
const conversationPanelStart = html.indexOf('id="page-2"');
assert(conversationPanelStart >= 0, 'Skandha-wise conversation tab is missing');
const conversationSectionStart = html.lastIndexOf('<section class="page', conversationPanelStart);
const nextConversationSection = html.indexOf('<section class="page', conversationPanelStart + 1);
const conversationPanel = html.slice(conversationSectionStart, nextConversationSection < 0 ? html.length : nextConversationSection);
assert((conversationSource.match(/^### [০-৯]+\./gm) || []).length === 26, 'Approved conversation Markdown must contain all twenty-six numbered entries');
assert((conversationSource.match(/^## (?:প্রথম|দ্বিতীয়|তৃতীয়|চতুর্থ|পঞ্চম|ষষ্ঠ|সপ্তম|অষ্টম|নবম|দশম|একাদশ|দ্বাদশ) স্কন্ধ/gm) || []).length === 12, 'Approved conversation Markdown must contain all twelve Skandhas');
assert((conversationSource.match(/^```mermaid id="[^"]+"/gm) || []).length === 7, 'Approved conversation Markdown must contain exactly seven diagram source fences');
assert(fs.existsSync(path.join(__dirname, 'assets', 'conversations.css')), 'Conversation-specific editorial stylesheet is missing');
const conversationArticleMatch = conversationPanel.match(/<article\b[^>]*class="[^"]*\bconversation-content\b[^"]*"[^>]*>([\s\S]*?)<\/article>/);
assert(conversationArticleMatch, 'Conversation article body is missing');
const conversationArticleHtml = conversationArticleMatch[1];
const conversationBodyHtml = conversationArticleHtml
  .replace(/<nav\b[^>]*class="[^"]*\bskandha-links\b[^"]*"[^>]*>[\s\S]*?<\/nav>/g, ' ')
  .replace(/<button\b[^>]*class="[^"]*\bdiagram-expand\b[^"]*"[^>]*>[\s\S]*?<\/button>/g, ' ')
  .replace(/<pre\b[^>]*class="[^"]*\bmermaid\b[^"]*"[^>]*>[\s\S]*?<\/pre>/g, ' ')
  .replace(/<svg\b[\s\S]*?<\/svg>/g, ' ')
  .replace(/<span\b[^>]*class="[^"]*\blegacy-anchor\b[^"]*"[^>]*>[\s\S]*?<\/span>/g, ' ');
const conversationVisibleText = visibleText(conversationBodyHtml);
let inMermaidFence = false;
const sourceDisplayLines = [];
const sourceHeadings = [];
const sourceScriptureLines = [];
let activeScriptureLines = null;
const sourceTableRows = [];
for (const rawLine of conversationSource.split('\n')) {
  if (/^```mermaid\b/.test(rawLine)) { inMermaidFence = true; continue; }
  if (inMermaidFence && /^```/.test(rawLine)) { inMermaidFence = false; continue; }
  if (inMermaidFence) continue;
  const trimmed = rawLine.trim();
  if (trimmed.startsWith('>')) {
    const verseLine = trimmed.replace(/^>\s?/, '').trim();
    if (verseLine) {
      if (!activeScriptureLines) activeScriptureLines = [];
      activeScriptureLines.push(normalizeText(verseLine));
    }
  } else if (activeScriptureLines) {
    sourceScriptureLines.push(activeScriptureLines);
    activeScriptureLines = null;
  }
  if (!trimmed || /^---+$/.test(trimmed)) continue;
  const heading = trimmed.match(/^(#{1,6})\s+(.+)$/);
  if (heading) sourceHeadings.push(normalizeText(heading[2].replace(/\*\*|__|[*_`]/g, '')));
  let displayLine = rawLine.trim();
  if (displayLine.startsWith('|')) {
    if (/^\|?\s*:?-{3,}/.test(displayLine)) continue;
    const cells = displayLine.replace(/^\||\|$/g, '').split('|').map(cell => normalizeText(cell.trim().replace(/\*\*|__|[*_`]/g, '')));
    sourceTableRows.push(cells);
    displayLine = cells.join(' ');
  }
  const isHeading = /^#{1,6}\s+/.test(displayLine);
  displayLine = displayLine
    .replace(/^#{1,6}\s+/, '')
    .replace(/^>\s*/, '')
    .replace(/^[-*]\s+/, '')
    .replace(/^[০-৯]+\.\s+/, isHeading ? '$&' : '')
    .replace(/\*\*|__|[*_`]/g, '');
  const normalizedLine = normalizeText(displayLine);
  if (normalizedLine) sourceDisplayLines.push(normalizedLine);
}
if (activeScriptureLines) sourceScriptureLines.push(activeScriptureLines);
const approvedConversationText = normalizeText(sourceDisplayLines.join(' '));
if (conversationVisibleText !== approvedConversationText) {
  let mismatchAt = 0;
  while (mismatchAt < conversationVisibleText.length && conversationVisibleText[mismatchAt] === approvedConversationText[mismatchAt]) mismatchAt += 1;
  assert(false, `Conversation article body does not reproduce the approved source in order at character ${mismatchAt}. Expected “${approvedConversationText.slice(Math.max(0, mismatchAt - 45), mismatchAt + 90)}”, found “${conversationVisibleText.slice(Math.max(0, mismatchAt - 45), mismatchAt + 90)}”`);
}
const articleHeadings = [...conversationArticleHtml.matchAll(/<h[1-6]\b[^>]*>([\s\S]*?)<\/h[1-6]>/g)].map(match => normalizeText(visibleText(match[1])));
assert(JSON.stringify(articleHeadings) === JSON.stringify(sourceHeadings), 'Conversation headings must appear in the article body, in the same order as the approved source');
const articleScriptureLines = [...conversationArticleHtml.matchAll(/<blockquote\b[^>]*class="[^"]*\bconversation-scripture\b[^"]*"[^>]*>([\s\S]*?)<\/blockquote>/g)].map(match => match[1]
  .replace(/<br\s*\/?>/gi, '\n')
  .replace(/<[^>]+>/g, '')
  .split('\n')
  .map(line => normalizeText(decodeHtml(line)))
  .filter(Boolean));
assert(JSON.stringify(articleScriptureLines) === JSON.stringify(sourceScriptureLines), 'Conversation scripture wording, verse grouping, and line breaks must match the approved source');
const articleTableRows = [...conversationArticleHtml.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/g)].map(row => [...row[1].matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/g)].map(cell => normalizeText(visibleText(cell[1]))));
assert(JSON.stringify(articleTableRows) === JSON.stringify(sourceTableRows), 'Conversation summary-table rows and cells must match the approved source in order');
assert((conversationArticleHtml.match(/class="conversation-scripture-reference"/g) || []).length === sourceScriptureLines.length, 'Every approved scripture excerpt must retain its associated reference');
const requiredLegacyAnchors = ['conversations-section-evoio1', 'conversations-section-1w06e4p', 'conversations-section-136tyba', 'conversations-section-edvlzd', 'conversations-section-oerwyt', 'conversations-section-xt322p', 'conversations-section-96tn25', 'conversations-section-ytf62n', 'conversations-section-1i3hxlj', 'conversations-section-mccaf2', 'conversations-section-3546z9', 'conversations-section-1uwzogz', 'conversations-section-2nll40', 'conversations-section-vrpygn', 'conversations-section-vknwpx', 'conversations-section-1mowgnv', 'conversations-section-187u502', 'conversations-section-rig0ew', 'conversations-section-1rj5az0', 'conversations-section-1dbd8w8', 'conversations-section-14f04m6', 'conversations-section-249to8', 'conversations-section-1n5jadz', 'conversations-section-hyq4a1', 'conversations-section-8t50ca', 'conversations-section-g95oi6', 'conversations-section-1p12zbk', 'conversations-section-xe4xwa', 'conversations-section-95pxc4', 'conversations-section-gbtegm', 'conversations-section-m7oexv', 'conversations-section-16seu15', 'conversations-section-aopi3t', 'conversations-section-1a8qmd2'];
requiredLegacyAnchors.forEach(id => assert(conversationPanel.includes(`id="${id}"`), `Previously published conversation anchor was not preserved: ${id}`));
assert(!conversationPanel.includes('id="undefined"'), 'Conversation navigation must not emit missing legacy anchor IDs');
assert(!conversationPanel.includes('প্রথমে Master Architecture'), 'Old conversation prose must not leak into the approved replacement');

const timelineSourcePath = path.join(__dirname, 'content', 'character-genealogy-chronology.md');
const timelineSource = fs.readFileSync(timelineSourcePath, 'utf8').replace(/\r\n/g, '\n');
const timelinePanelStart = html.indexOf('id="page-3"');
assert(timelinePanelStart >= 0, 'Character and Timeline tab is missing');
const timelineSectionStart = html.lastIndexOf('<section class="page', timelinePanelStart);
const nextTimelineSection = html.indexOf('<section class="page', timelinePanelStart + 1);
const timelinePanel = html.slice(timelineSectionStart, nextTimelineSection < 0 ? html.length : nextTimelineSection);
const timelineArticleMatch = timelinePanel.match(/<article\b[^>]*class="[^`"]*\btimeline-content\b[^`"]*"[^>]*>([\s\S]*?)<\/article>/);
assert(timelineArticleMatch, 'Approved timeline article body is missing');
const timelineArticleHtml = timelineArticleMatch[1];
assert(fs.existsSync(path.join(__dirname, 'assets', 'timeline.css')), 'Timeline editorial stylesheet is missing');
assert((timelineSource.match(/^## [০-৯]+\./gm) || []).length === 12, 'Timeline source must retain all twelve numbered major sections');
assert((timelineSource.match(/^```mermaid id="[^\"]+"/gm) || []).length === 13, 'Timeline source must contain exactly thirteen approved Mermaid fences');
assert((timelineSource.match(/^\|/gm) || []).filter((_, index, rows) => index >= 0).length > 0, 'Timeline source tables are missing');
const timelineBodyHtml = timelineArticleHtml
  .replace(/<button\b[^>]*class="[^\"]*\bdiagram-expand\b[^\"]*"[^>]*>[\s\S]*?<\/button>/g, ' ')
  .replace(/<pre\b[^>]*class="[^\"]*\bmermaid\b[^\"]*"[^>]*>[\s\S]*?<\/pre>/g, ' ')
  .replace(/<svg\b[\s\S]*?<\/svg>/g, ' ')
  .replace(/<span\b[^>]*class="[^\"]*\blegacy-anchor\b[^\"]*"[^>]*>[\s\S]*?<\/span>/g, ' ');
const timelineVisibleText = visibleText(timelineBodyHtml);
let timelineInMermaid = false;
const timelineDisplayLines = [];
const timelineHeadingsInSource = [];
const timelineQuoteLines = [];
let activeTimelineQuote = null;
const timelineTableRows = [];
for (const rawLine of timelineSource.split('\n')) {
  if (/^```mermaid\b/.test(rawLine)) { timelineInMermaid = true; continue; }
  if (timelineInMermaid && /^```/.test(rawLine)) { timelineInMermaid = false; continue; }
  if (timelineInMermaid) continue;
  const trimmed = rawLine.trim();
  if (trimmed.startsWith('>')) {
    const quoteLine = normalizeText(trimmed.replace(/^>\s?/, ''));
    if (quoteLine) { if (!activeTimelineQuote) activeTimelineQuote = []; activeTimelineQuote.push(quoteLine); }
  } else if (activeTimelineQuote) { timelineQuoteLines.push(activeTimelineQuote); activeTimelineQuote = null; }
  if (!trimmed || /^---+$/.test(trimmed)) continue;
  const heading = trimmed.match(/^(#{1,6})\s+(.+)$/);
  if (heading) timelineHeadingsInSource.push(normalizeText(heading[2].replace(/\*\*|__|[*_`]/g, '')));
  let displayLine = rawLine.trim();
  if (displayLine.startsWith('|')) {
    if (/^\|?\s*:?-{3,}/.test(displayLine)) continue;
    const cells = displayLine.replace(/^\||\|$/g, '').split('|').map(cell => normalizeText(cell.trim().replace(/\*\*|__|[*_`]/g, '')));
    timelineTableRows.push(cells);
    displayLine = cells.join(' ');
  }
  const isHeading = /^#{1,6}\s+/.test(displayLine);
  displayLine = displayLine
    .replace(/^#{1,6}\s+/, '')
    .replace(/^>\s*/, '')
    .replace(/^[-*]\s+/, '')
    .replace(/^\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, '$1')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, '$1')
    .replace(/\*\*|__|[*_`]/g, '');
  const normalizedLine = normalizeText(displayLine);
  if (normalizedLine) timelineDisplayLines.push(normalizedLine);
}
if (activeTimelineQuote) timelineQuoteLines.push(activeTimelineQuote);
const approvedTimelineText = normalizeText(timelineDisplayLines.join(' '));
if (timelineVisibleText !== approvedTimelineText) {
  let mismatchAt = 0;
  while (mismatchAt < timelineVisibleText.length && timelineVisibleText[mismatchAt] === approvedTimelineText[mismatchAt]) mismatchAt += 1;
  assert(false, `Timeline article differs from approved source in order at character ${mismatchAt}. Expected “${approvedTimelineText.slice(Math.max(0, mismatchAt - 45), mismatchAt + 90)}”, found “${timelineVisibleText.slice(Math.max(0, mismatchAt - 45), mismatchAt + 90)}”`);
}
const timelineArticleHeadings = [...timelineArticleHtml.matchAll(/<h[1-6]\b[^>]*>([\s\S]*?)<\/h[1-6]>/g)].map(match => normalizeText(visibleText(match[1])));
assert(JSON.stringify(timelineArticleHeadings) === JSON.stringify(timelineHeadingsInSource), 'Timeline headings must preserve source wording, hierarchy order, and count');
const timelineArticleQuotes = [...timelineArticleHtml.matchAll(/<blockquote\b[^>]*class="[^\"]*\btimeline-scripture-quote\b[^\"]*"[^>]*>([\s\S]*?)<\/blockquote>/g)].map(match => match[1]
  .replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '').split('\n').map(line => normalizeText(decodeHtml(line))).filter(Boolean));
assert(JSON.stringify(timelineArticleQuotes) === JSON.stringify(timelineQuoteLines), 'Timeline scripture wording and line grouping must match the approved source');
const timelineArticleRows = [...timelineArticleHtml.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/g)].map(row => [...row[1].matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/g)].map(cell => normalizeText(visibleText(cell[1]))));
assert(JSON.stringify(timelineArticleRows) === JSON.stringify(timelineTableRows), 'Timeline reference-table rows and cells must exactly match the approved source');
const timelineRegistry = require('./mermaid-diagram-registry.cjs').diagrams.filter(diagram => diagram.prefix === 'timeline');
assert(timelineRegistry.length === 13, `Timeline Mermaid registry must contain thirteen approved figures, found ${timelineRegistry.length}`);
timelineRegistry.forEach(diagram => {
  const sourceFence = timelineSource.match(new RegExp('^```mermaid id="' + diagram.sourceFenceId + '"\\r?\\n([\\s\\S]*?)^```', 'm'));
  assert(sourceFence && normalizeText(sourceFence[1]) === normalizeText(diagram.source), `Timeline Mermaid source mismatch for ${diagram.id}`);
  assert((timelineArticleHtml.match(new RegExp(`data-mermaid-id="${diagram.id}"`, 'g')) || []).length === 1, `Timeline figure must render exactly once: ${diagram.id}`);
  assert(timelineArticleHtml.includes(`id="${diagram.sourceAnchor}"`) || timelineArticleHtml.includes(`data-source-anchor="${diagram.sourceAnchor}"`), `Timeline figure placement anchor missing: ${diagram.id}`);
});
const timelineLegacyAnchors = ['timeline-section-onobvp','timeline-section-vywdnl','timeline-section-vhncak','timeline-section-1n6td2k','timeline-section-1wlqac4','timeline-section-137dfjh','timeline-section-1lscpa1','timeline-section-nrzgrb','timeline-section-1yipz21','timeline-section-1yu8lsm','timeline-section-1kcwp4q','timeline-section-vyyb32','timeline-section-1hpaaj6','timeline-section-1gqz8ci','timeline-section-h8orag','timeline-section-1xrtquf','timeline-section-a6iv9a','timeline-section-otmwrz','timeline-section-b65o8n','timeline-section-1pd14n0','timeline-section-1c03aeh','timeline-section-vngklr','timeline-section-qrxvgs','timeline-section-1f5ql7b','timeline-section-llw2mi','timeline-section-1ek14ye','timeline-section-js00fy','timeline-section-zyf7f4','timeline-section-15wpira','timeline-section-roj6rk','timeline-section-qkq25h'];
timelineLegacyAnchors.forEach(id => assert(timelinePanel.includes(`id="${id}"`), `Previously published timeline deep link was not preserved: ${id}`));
for (const [label, target] of Object.entries({ 'স্কন্ধভিত্তিক কথোপকথন': 'conversations-title', 'তত্ত্বদর্শন': 'detailed-lessons-title', 'জীবনদর্শন': 'shikha-title', 'গল্প ও শিক্ষা': 'stories-title' })) {
  assert(new RegExp(`href="#${target}">${label}[।.!?]?</a>`).test(timelineArticleHtml), `Timeline cross-navigation link missing for ${label}`);
}

assert(!html.includes("ওয়েবসাইটে সংযোজনের নির্দেশ"), "Implementation instructions leaked into generated homepage HTML");

assert((html.match(/<button class="tab [^"]*" id="tab-/g) || []).length === 7, "Expected seven primary tabs including জীবনদর্শন");
assert(html.includes(">গল্প ও শিক্ষা</button>"), "New tab label missing");
assert(html.includes('data-tab="5">তত্ত্বদর্শন</button>'), "তত্ত্বদর্শন primary tab missing");
assert(html.includes('data-tab="6">জীবনদর্শন</button>'), "জীবনদর্শন primary tab missing");
assert(!html.includes("data-story-mode"), "বিশদ পাঠ is still nested inside গল্প ও শিক্ষা");
assert(html.includes("গল্পের সারাংশ ও শিক্ষামূলক ব্যাখ্যা; মূল শ্লোকের বিকল্প নয়।"), "Required story-card note missing");

const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
assert(scriptMatch, "Generated browser script missing");
new Function(scriptMatch[1]);

console.log(JSON.stringify({
  skandhas: embedded.skandhas.length,
  stories: embedded.storyCount,
  expandedCards: embedded.details.length,
  detailedLessons: detailedFiles.length,
  exactSourceRowsChecked: sourceRows.length,
  conversationSource: 'content/skandha-conversations.md',
  conversationSourceLinesChecked: sourceDisplayLines.length,
  conversationArticleText: 'ordered exact match after removing documented UI controls',
  conversationHeadings: articleHeadings.length,
  conversationVerseLines: articleScriptureLines.length,
  conversationTableRows: articleTableRows.length,
  conversations: 26,
  conversationSkandhas: 12,
  conversationFigures: 7,
  timelineSource: 'content/character-genealogy-chronology.md',
  timelineSourceLinesChecked: timelineDisplayLines.length,
  timelineArticleText: 'ordered exact match after removing documented UI controls',
  timelineHeadings: timelineArticleHeadings.length,
  timelineScriptureQuotes: timelineArticleQuotes.length,
  timelineTableRows: timelineArticleRows.length,
  timelineFigures: timelineRegistry.length,
  browserScriptSyntax: "valid",
  tabs: 7,
}, null, 2));
