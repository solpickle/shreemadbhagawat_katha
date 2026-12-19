const { test, expect } = require('@playwright/test');
const { diagrams } = require('../mermaid-diagram-registry.cjs');

const homePage = '/srimad_bhagavatam_bengali_explorer.html';
const homeDiagrams = diagrams.filter(diagram => diagram.article === 'srimad_bhagavatam_bengali_explorer.html');
const articleDiagrams = diagrams.filter(diagram => diagram.article !== 'srimad_bhagavatam_bengali_explorer.html');
const representativeIds = [
  'chotushloki-four-teachings',
  'uddhava-jnana-vairagya-bhakti',
  'ambarisha-durvasa-two-responses',
  'timeline-solar-lunar-dynasties',
  'conversations-spiritual-teachings-synthesis'
];

function relationPairs(relations) {
  return relations.flatMap(relation => {
    const nodes = relation.match(/[A-Z][A-Z0-9]*/g) || [];
    return nodes.slice(1).map((target, index) => [nodes[index], target]);
  });
}

async function verifyMultilineLabels(svg, context, expectedFinalLines = []) {
  const labels = await svg.evaluate(element => {
    const svgBounds = element.getBoundingClientRect();
    const svgScale = svgBounds.width / (element.viewBox?.baseVal?.width || svgBounds.width) || 1;
    return [...element.querySelectorAll('.node')].flatMap(node => {
    const label = node.querySelector('.nodeLabel');
    if (!label?.querySelector('br')) return [];
    const foreignObject = node.querySelector('foreignObject')?.getBoundingClientRect();
    const shape = node.querySelector('rect')?.getBoundingClientRect();
    const range = document.createRange();
    range.selectNodeContents(label);
    const lines = [...range.getClientRects()].filter(rect => rect.width > 0 && rect.height > 0);
    const paragraph = label.querySelector('p');
    const style = paragraph ? getComputedStyle(paragraph) : null;
    return [{
      text: label.textContent.replace(/\s+/g, ' ').trim(),
      lines: lines.map(rect => ({ top: rect.top, bottom: rect.bottom })),
      foreignObject: foreignObject && { top: foreignObject.top, bottom: foreignObject.bottom },
      shape: shape && { top: shape.top, bottom: shape.bottom },
      margins: paragraph ? [Number.parseFloat(style.marginTop), Number.parseFloat(style.marginBottom)] : [0, 0],
      lineHeight: style?.lineHeight,
      overflow: node.querySelector('foreignObject') ? getComputedStyle(node.querySelector('foreignObject')).overflow : null,
      svgScale
    }];
    });
  });
  for (const finalLine of expectedFinalLines) expect(labels.some(label => label.text.includes(finalLine)), `${context} includes final line “${finalLine}”`).toBe(true);
  for (const label of labels) {
    expect(label.lines.length, `${context} ${label.text} exposes all line boxes`).toBeGreaterThan(1);
    expect(label.foreignObject, `${context} ${label.text} has its label box`).toBeTruthy();
    expect(label.shape, `${context} ${label.text} has its node shape`).toBeTruthy();
    expect(label.margins, `${context} ${label.text} is isolated from article paragraph spacing`).toEqual([0, 0]);
    expect(label.lineHeight, `${context} ${label.text} matches Mermaid's native line measurement`).toBe('normal');
    expect(label.overflow, `${context} ${label.text} can render glyph bounds beyond the measured label box`).toBe('visible');
    for (const line of label.lines) {
      expect(line.top, `${context} ${label.text} has comfortable top node padding`).toBeGreaterThanOrEqual(label.shape.top + 7.5 * label.svgScale);
      expect(line.bottom, `${context} ${label.text} has comfortable bottom node padding`).toBeLessThanOrEqual(label.shape.bottom - 7.5 * label.svgScale);
    }
    expect(label.shape.bottom - label.lines.at(-1).bottom, `${context} ${label.text} retains bottom padding after its final line`).toBeGreaterThanOrEqual(7.5 * label.svgScale);
  }
}

async function verifyFigure(figure, diagram, width) {
  await expect(figure.locator('svg')).toBeVisible();
  await expect(figure.locator('svg')).toHaveCount(1);
  await expect(figure.locator('.diagram-error')).toHaveCount(0);
  await expect(figure.locator('pre.mermaid')).toBeHidden();

  const rendered = await figure.evaluate(element => {
    const svg = element.querySelector('svg');
    const preview = element.querySelector('.mermaid') || element.querySelector('.diagram-preview');
    const nodes = [...svg.querySelectorAll('.node')].map(node => ({
      label: node.querySelector('.nodeLabel')?.textContent.replace(/\s+/g, ' ').trim(),
      tone: node.getAttribute('data-tone'),
      fontSize: Number.parseFloat(getComputedStyle(node.querySelector('.nodeLabel')).fontSize)
    }));
    const paths = [...svg.querySelectorAll('.edgePaths path')];
    const edgePatterns = paths.map(path => {
      const dash = getComputedStyle(path).strokeDasharray;
      const values = (dash && dash !== 'none' ? dash : '').split(/[\s,]+/).map(Number.parseFloat).filter(value => Number.isFinite(value) && value > 0);
      const nonzeroDotted = values.length >= 5 && values.slice(0, -1).every((value, index, pattern) => Math.abs(value - pattern[index % 2]) < 0.01);
      return { dotted: path.classList.contains('edge-pattern-dotted'), nonzeroDotted };
    });
    const svgRect = svg.getBoundingClientRect();
    const previewRect = preview.getBoundingClientRect();
    const naturalWidth = svg.viewBox?.baseVal?.width || Number.parseFloat(svg.getAttribute('width'));
    const fits = naturalWidth <= preview.clientWidth + 1;
    const originalScrollLeft = preview.scrollLeft;
    preview.scrollLeft = 0;
    const left = svg.getBoundingClientRect();
    const startAligned = Math.abs(left.left - preview.getBoundingClientRect().left) < 3;
    preview.scrollLeft = Math.max(0, preview.scrollWidth - preview.clientWidth);
    const right = svg.getBoundingClientRect();
    const rightReachable = right.right <= preview.getBoundingClientRect().right + 2;
    preview.scrollLeft = originalScrollLeft;
    return {
      nodes,
      edgeIds: paths.map(path => path.id),
      edgeCount: paths.length,
      dottedCount: edgePatterns.filter(edge => edge.dotted).length,
      invalidDottedCount: edgePatterns.filter(edge => edge.dotted && !edge.nonzeroDotted).length,
      wronglyDottedSolidCount: edgePatterns.filter(edge => !edge.dotted && edge.nonzeroDotted).length,
      connectorsVisible: paths.every(path => path.getAttribute('d') && getComputedStyle(path).visibility !== 'hidden'),
      centerAligned: fits && Math.abs((svgRect.left + svgRect.right) / 2 - (previewRect.left + previewRect.right) / 2) < 4,
      startAligned,
      rightReachable,
      scrollerWidth: preview.scrollWidth,
      clientWidth: preview.clientWidth,
      documentWidth: document.documentElement.scrollWidth,
      viewportWidth: document.documentElement.clientWidth,
      visibleSource: [...element.querySelectorAll('pre.mermaid')].some(source => {
        const style = getComputedStyle(source);
        return style.display !== 'none' && style.visibility !== 'hidden' && source.getBoundingClientRect().width > 0;
      })
    };
  });

  const label = `${diagram.id} at ${width}px`;
  expect(rendered.nodes, `${label} node count`).toHaveLength(diagram.expected.nodes);
  expect(rendered.edgeCount, `${label} edge count`).toBe(diagram.expected.edges);
  expect(rendered.nodes.map(node => node.label), `${label} approved labels`).toEqual(expect.arrayContaining(diagram.expected.labels));
  expect(Object.fromEntries(rendered.nodes.map(node => [node.label, node.tone])), `${label} semantic tones`).toEqual(diagram.tones);
  expect(rendered.edgeIds, `${label} approved relationships`).toHaveLength(relationPairs(diagram.expected.relations).length);
  for (const [from, to] of relationPairs(diagram.expected.relations)) {
    expect(rendered.edgeIds.some(id => id.includes(`_${from}_${to}_`)), `${label} relationship ${from} → ${to}`).toBe(true);
  }
  expect(rendered.dottedCount, `${label} dotted connector count`).toBe(diagram.expected.dottedEdges || 0);
  expect(rendered.invalidDottedCount, `${label} dotted connectors have a visible nonzero dash`).toBe(0);
  expect(rendered.wronglyDottedSolidCount, `${label} solid connectors do not gain a dotted pattern`).toBe(0);
  expect(rendered.connectorsVisible, `${label} visible connectors`).toBe(true);
  expect(Math.min(...rendered.nodes.map(node => node.fontSize)), `${label} readable Bengali labels`).toBeGreaterThanOrEqual(14);
  expect(rendered.documentWidth, `${label} no page-level overflow`).toBeLessThanOrEqual(rendered.viewportWidth + 1);
  expect(rendered.visibleSource, `${label} raw Mermaid source remains hidden`).toBe(false);
  await verifyMultilineLabels(figure.locator('svg'), label);
  if (rendered.scrollerWidth > rendered.clientWidth + 2) {
    expect(rendered.startAligned, `${label} wide diagram starts at its scroller edge`).toBe(true);
    expect(rendered.rightReachable, `${label} wide diagram right edge is reachable`).toBe(true);
  } else {
    expect(rendered.centerAligned, `${label} fitting diagram is centered`).toBe(true);
  }
}

test('Introduction multiline Bengali labels remain unclipped in previews and the expanded viewer', async ({ page }) => {
  const cases = [
    { id: 'intro-narrative-layers', finalLines: ['নৈমিষারণ্যের কথনসভা', 'গঙ্গাতীরের ভাগবত শ্রবণ'] },
    { id: 'intro-chatushloki-foundations', finalLines: ['২.৯.৩৩–৩৬', 'পরমসত্যের স্বরূপ', 'মায়ার স্বরূপ', 'জগতের সঙ্গে ভগবানের সম্পর্ক', 'পরমতত্ত্ব অনুসন্ধানের পদ্ধতি'] }
  ];
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await page.goto(homePage);
    await page.getByRole('tab', { name: 'পরিচয়' }).click();
    for (const item of cases) {
      const figure = page.locator(`#page-0 .knowledge-diagram[data-mermaid-id="${item.id}"]`);
      const inlineSvg = figure.locator('svg');
      await expect(inlineSvg).toBeVisible();
      await verifyMultilineLabels(inlineSvg, `${item.id} preview at ${width}px`, item.finalLines);

      const opener = figure.locator('[data-open-flowchart]');
      await opener.click();
      const viewer = page.locator('#flowchart-viewer');
      const viewerSvg = viewer.locator('.flowchart-stage svg');
      await expect(viewer).toHaveJSProperty('open', true);
      await expect(viewerSvg).toBeVisible();
      await verifyMultilineLabels(viewerSvg, `${item.id} viewer at ${width}px`, item.finalLines);
      await viewer.getByRole('button', { name: 'বন্ধ করুন' }).click();
      await expect(opener).toBeFocused();
    }
  }
});

test('Part 16 diagrams remain readable in their previews and shared viewer on mobile and desktop', async ({ page }) => {
  const selected = ['kailasa-guru-bhakti-dialogues', 'kailasa-shiva-compassion'].map(id => diagrams.find(diagram => diagram.id === id));
  expect(selected.every(Boolean)).toBe(true);
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await page.goto('/articles/kailaser-tattvasamvad.html');
    for (const diagram of selected) {
      const figure = page.locator(`.knowledge-diagram[data-mermaid-id="${diagram.id}"]`);
      await verifyFigure(figure, diagram, width);
      await exerciseViewer(page, figure, diagram);
    }
  }
});

async function exerciseViewer(page, figure, diagram) {
  const opener = figure.locator('[data-open-flowchart]');
  await expect(opener).toBeEnabled();
  await opener.click();
  const viewer = page.locator('#flowchart-viewer');
  const svg = viewer.locator('.flowchart-stage svg');
  await expect(viewer).toHaveJSProperty('open', true);
  await expect(svg).toBeVisible();
  await expect(svg.locator('.node')).toHaveCount(diagram.expected.nodes);
  const labels = await svg.locator('.node .nodeLabel').allTextContents();
  expect(labels.map(value => value.replace(/\s+/g, ' ').trim())).toEqual(expect.arrayContaining(diagram.expected.labels));

  const stage = viewer.locator('.flowchart-stage');
  const fit = await stage.evaluate(element => element.style.transform);
  await viewer.getByRole('button', { name: 'চিত্র বড় করুন' }).click();
  const zoom = await stage.evaluate(element => element.style.transform);
  expect(zoom).not.toBe(fit);

  const viewport = viewer.locator('.flowchart-viewport');
  const panNeeded = await svg.evaluate(element => {
    const chart = element.getBoundingClientRect();
    const view = element.closest('.flowchart-viewport').getBoundingClientRect();
    return chart.width > view.width + 2 || chart.height > view.height + 2;
  });
  let panned = zoom;
  if (panNeeded) {
    const box = await viewport.boundingBox();
    const pageSize = page.viewportSize();
    const startX = Math.max(10, Math.min(box.x + box.width / 2, pageSize.width - 60));
    const startY = Math.max(10, Math.min(box.y + box.height / 2, pageSize.height - 50));
    await page.mouse.move(startX, startY);
    await page.mouse.down();
    await page.mouse.move(startX + 36, startY + 24, { steps: 4 });
    await page.mouse.up();
    panned = await stage.evaluate(element => element.style.transform);
    expect(panned).not.toBe(zoom);
  }
  await viewer.getByRole('button', { name: 'পুরো চিত্র' }).click();
  expect(await stage.evaluate(element => element.style.transform)).not.toBe(panned);
  await viewer.getByRole('button', { name: 'বন্ধ করুন' }).click();
  await expect(viewer).not.toHaveJSProperty('open', true);
  await expect(opener).toBeFocused();
  return panNeeded;
}

test('all 36 approved figures render and remain readable on mobile and desktop', async ({ page }) => {
  test.setTimeout(180_000);
  expect(diagrams).toHaveLength(36);
  const pageErrors = [];
  const consoleErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));
  page.on('console', message => {
    const url = message.location().url;
    if (message.type() === 'error' && !url.endsWith('/favicon.ico')) {
      consoleErrors.push({ text: message.text(), url });
    }
  });

  const articleGroups = articleDiagrams.reduce((groups, diagram) => {
    if (!groups.has(diagram.article)) groups.set(diagram.article, []);
    groups.get(diagram.article).push(diagram);
    return groups;
  }, new Map());
  for (const [article, figures] of articleGroups) {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/${article}`);
    for (const diagram of figures) {
      const figure = page.locator(`.knowledge-diagram[data-mermaid-id="${diagram.id}"]`);
      await verifyFigure(figure, diagram, 390);
    }
    await page.setViewportSize({ width: 1280, height: 900 });
    for (const diagram of figures) {
      await verifyFigure(page.locator(`.knowledge-diagram[data-mermaid-id="${diagram.id}"]`), diagram, 1280);
    }
  }

  await page.setViewportSize({ width: 390, height: 844 });
  const mermaidRequests = [];
  page.on('request', request => {
    if (request.url().includes('/mermaid@12.4.1/dist/mermaid.esm.min.mjs')) mermaidRequests.push(request.url());
  });
  await page.goto(homePage);
  const introTab = page.getByRole('tab', { name: 'পরিচয়' });
  const timelineTab = page.getByRole('tab', { name: 'চরিত্র ও সময়রেখা' });
  const conversationTab = page.getByRole('tab', { name: 'স্কন্ধভিত্তিক কথোপকথন' });
  const introDiagrams = homeDiagrams.filter(item => item.destinationPage === 'page-0');
  for (const diagram of homeDiagrams.filter(item => item.destinationPage !== 'page-0')) {
    await expect(page.locator(`#${diagram.destinationPage} .knowledge-diagram[data-mermaid-id="${diagram.id}"] svg`)).toHaveCount(0);
  }
  for (const diagram of introDiagrams) {
    await verifyFigure(page.locator(`#page-0 .knowledge-diagram[data-mermaid-id="${diagram.id}"]`), diagram, 390);
  }
  expect(introDiagrams).toHaveLength(2);
  expect(mermaidRequests).toHaveLength(1);

  await page.getByRole('link', { name: 'বিস্তারিত দেখুন — স্কন্ধভিত্তিক কথোপকথন' }).click();
  await expect(page).toHaveURL(/#conversations-title$/);
  await expect(page.locator('#page-2')).toBeVisible();
  expect(mermaidRequests).toHaveLength(1);

  for (const [tab, section] of [[timelineTab, 'page-3'], [conversationTab, 'page-2']]) {
    await tab.click();
    expect(mermaidRequests.length).toBeGreaterThan(0);
    for (const diagram of homeDiagrams.filter(item => item.destinationPage === section)) {
      await verifyFigure(page.locator(`#${section} .knowledge-diagram[data-mermaid-id="${diagram.id}"]`), diagram, 390);
    }
    if (section === 'page-3') {
      const table = page.locator('#page-3 .timeline-table--character-reference').last();
      if (await table.count()) {
        const result = await table.evaluate(element => {
          const wrapper = element.parentElement;
          wrapper.scrollLeft = wrapper.scrollWidth;
          const cell = element.rows[1].cells[element.rows[1].cells.length - 1].getBoundingClientRect();
          const viewport = wrapper.getBoundingClientRect();
          return {
            reachable: cell.left >= viewport.left - 1 && cell.right <= viewport.right + 1,
            pageWidth: document.documentElement.scrollWidth,
            clientWidth: document.documentElement.clientWidth,
            maxScroll: wrapper.scrollWidth - wrapper.clientWidth
          };
        });
        expect(result.reachable).toBe(true);
        expect(result.maxScroll).toBeGreaterThan(0);
        expect(result.pageWidth).toBeLessThanOrEqual(result.clientWidth + 1);
      }
      await exerciseViewer(page, page.locator('#page-3 .knowledge-diagram[data-mermaid-id="timeline-solar-lunar-dynasties"]'), homeDiagrams.find(item => item.id === 'timeline-solar-lunar-dynasties'));
    } else {
      await exerciseViewer(page, page.locator('#page-2 .knowledge-diagram[data-mermaid-id="conversations-spiritual-teachings-synthesis"]'), homeDiagrams.find(item => item.id === 'conversations-spiritual-teachings-synthesis'));
    }
  }
  expect(mermaidRequests, 'The shared Mermaid module loads only once per homepage document').toHaveLength(1);

  const scripture = page.locator('#page-2 .conversation-scripture').first();
  if (await scripture.count()) {
    const reading = await scripture.evaluate(element => ({
      width: element.scrollWidth,
      clientWidth: element.clientWidth,
      fontSize: Number.parseFloat(getComputedStyle(element).fontSize),
      quoteDecoration: getComputedStyle(element, '::before').content
    }));
    expect(reading.width).toBeLessThanOrEqual(reading.clientWidth + 1);
    expect(reading.fontSize).toBeGreaterThanOrEqual(14);
    expect(reading.quoteDecoration).not.toContain('“');
  }

  await page.setViewportSize({ width: 1280, height: 900 });
  await introTab.click();
  for (const diagram of introDiagrams) {
    await verifyFigure(page.locator(`#page-0 .knowledge-diagram[data-mermaid-id="${diagram.id}"]`), diagram, 1280);
  }
  for (const [tab, section] of [[timelineTab, 'page-3'], [conversationTab, 'page-2']]) {
    await tab.click();
    for (const diagram of homeDiagrams.filter(item => item.destinationPage === section)) {
      await verifyFigure(page.locator(`#${section} .knowledge-diagram[data-mermaid-id="${diagram.id}"]`), diagram, 1280);
    }
    const viewerId = section === 'page-3' ? 'timeline-solar-lunar-dynasties' : 'conversations-spiritual-teachings-synthesis';
    const diagram = homeDiagrams.find(item => item.id === viewerId);
    await exerciseViewer(page, page.locator(`#${section} .knowledge-diagram[data-mermaid-id="${viewerId}"]`), diagram);
  }

  const duplicateIds = await page.locator('#page-0 svg, #page-2 svg, #page-3 svg').evaluateAll(svgs => {
    const ids = svgs.flatMap(svg => [svg, ...svg.querySelectorAll('[id]')].map(element => element.id).filter(Boolean));
    return new Set(ids).size === ids.length;
  });
  expect(duplicateIds).toBe(true);

  await page.goto(`${homePage}#timeline-section-onobvp`, { waitUntil: 'domcontentloaded' });
  await expect(timelineTab).toHaveAttribute('aria-selected', 'true');
  expect(await page.evaluate(() => location.hash)).toBe('#timeline-section-onobvp');
  const target = page.locator('#timeline-section-onobvp + h3');
  await expect(target).toBeVisible();
  await expect.poll(async () => {
    const targetTop = await target.evaluate(element => element.getBoundingClientRect().top);
    const navBottom = await page.locator('.tabs').evaluate(element => element.getBoundingClientRect().bottom);
    return targetTop - navBottom;
  }).toBeGreaterThanOrEqual(-2);

  await introTab.click();
  await page.getByRole('link', { name: /বিস্তারিত পাঠ — চতুঃশ্লোকী ভাগবত:/ }).click();
  await expect(page).toHaveURL(/\/articles\/chotushloki-bhagavat\.html$/);
  await expect(page.locator('#article')).toBeVisible();

  expect(pageErrors).toEqual([]);
  expect(consoleErrors, JSON.stringify(consoleErrors)).toEqual([]);
});

test('representative diagrams retain the shared viewer interactions at phone and desktop widths', async ({ page }) => {
  test.setTimeout(120_000);
  const chosen = representativeIds.map(id => diagrams.find(diagram => diagram.id === id));
  expect(chosen.every(Boolean)).toBe(true);
  expect(chosen).toHaveLength(5);
  let panChecks = 0;
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    for (const diagram of chosen.filter(item => item.article !== 'srimad_bhagavatam_bengali_explorer.html')) {
      await page.goto(`/${diagram.article}`);
      if (await exerciseViewer(page, page.locator(`.knowledge-diagram[data-mermaid-id="${diagram.id}"]`), diagram)) panChecks += 1;
    }
  }
  expect(panChecks).toBeGreaterThan(0);
});
