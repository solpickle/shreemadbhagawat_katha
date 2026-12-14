const { test, expect } = require('@playwright/test');

const articles = [
  { path: '/articles/chotushloki-bhagavat.html', key: 'chotushloki-four-teachings', nodes: 9, edges: 8, labels: ['চতুঃশ্লোকী ভাগবত', 'পরমসত্য — ২.৯.৩৩', 'মায়াতত্ত্ব — ২.৯.৩৪', 'ভগবানের স্বরূপ — ২.৯.৩৫', 'তত্ত্বানুসন্ধান — ২.৯.৩৬', 'সৃষ্টির পূর্বে, বর্তমানে ও প্রলয়ের পরেও ভগবান', 'পরমসত্য থেকে বিচ্ছিন্নভাবে বস্তুর উপলব্ধি', 'সকলের মধ্যে থেকেও সকলের অতীত', 'অন্বয় ও ব্যতিরেকের মাধ্যমে সত্যের অনুসন্ধান'], tones: { 'চতুঃশ্লোকী ভাগবত': 'saffron', 'পরমসত্য — ২.৯.৩৩': 'saffron', 'সৃষ্টির পূর্বে, বর্তমানে ও প্রলয়ের পরেও ভগবান': 'saffron', 'মায়াতত্ত্ব — ২.৯.৩৪': 'blue', 'পরমসত্য থেকে বিচ্ছিন্নভাবে বস্তুর উপলব্ধি': 'blue', 'ভগবানের স্বরূপ — ২.৯.৩৫': 'blue', 'সকলের মধ্যে থেকেও সকলের অতীত': 'blue', 'তত্ত্বানুসন্ধান — ২.৯.৩৬': 'sage', 'অন্বয় ও ব্যতিরেকের মাধ্যমে সত্যের অনুসন্ধান': 'sage' } },
  { path: '/articles/kapila-devohuti-mind-bhakti.html', key: 'kapila-mind-orientations', nodes: 7, edges: 6, labels: ['মানুষের মন', 'জড়বিষয়মুখী মন', 'ভগবন্মুখী মন', 'জড়গুণে আসক্তি', 'সংসারবন্ধন', 'পরমপুরুষে আসক্তি ও ভক্তি', 'মুক্তির পথ'], tones: { 'মানুষের মন': 'blue', 'জড়বিষয়মুখী মন': 'stone', 'জড়গুণে আসক্তি': 'stone', 'সংসারবন্ধন': 'saffron', 'ভগবন্মুখী মন': 'sage', 'পরমপুরুষে আসক্তি ও ভক্তি': 'rose', 'মুক্তির পথ': 'sage' } },
  { path: '/articles/shikha-porbo-5-bharata-maharaj.html', key: 'bharata-three-births', nodes: 10, edges: 9, labels: ['প্রথম জন্ম — ভরত মহারাজ', 'রাজ্যত্যাগ ও ভগবদ্ভজন', 'অসহায় হরিণশিশুর প্রতি করুণা', 'অতিরিক্ত মমতা ও আসক্তি', 'মৃত্যুকালে হরিণচিন্তা', 'দ্বিতীয় জন্ম — হরিণ', 'পূর্বজন্মের স্মৃতি ও অনুশোচনা', 'তৃতীয় জন্ম — জড়ভরত', 'অনাসক্ত জীবন ও আত্মোপলব্ধি', 'রাজা রহূগণকে আত্মতত্ত্বের উপদেশ'], tones: { 'প্রথম জন্ম — ভরত মহারাজ': 'saffron', 'রাজ্যত্যাগ ও ভগবদ্ভজন': 'rose', 'অসহায় হরিণশিশুর প্রতি করুণা': 'stone', 'অতিরিক্ত মমতা ও আসক্তি': 'stone', 'মৃত্যুকালে হরিণচিন্তা': 'stone', 'দ্বিতীয় জন্ম — হরিণ': 'blue', 'পূর্বজন্মের স্মৃতি ও অনুশোচনা': 'blue', 'তৃতীয় জন্ম — জড়ভরত': 'sage', 'অনাসক্ত জীবন ও আত্মোপলব্ধি': 'sage', 'রাজা রহূগণকে আত্মতত্ত্বের উপদেশ': 'blue' } }
];
const widths = [320, 360, 390, 430, 768, 1280, 1440];

test('all approved Mermaid diagrams render cleanly at required viewports', async ({ page }) => {
  for (const article of articles) {
    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(article.path);
      const figure = page.locator(`.knowledge-diagram[data-mermaid-id="${article.key}"]`);
      await expect(figure.locator('svg')).toBeVisible();
      await expect(figure.locator('.diagram-error')).toHaveCount(0);
      const result = await page.evaluate(({ key }) => {
        const figure = document.querySelector(`.knowledge-diagram[data-mermaid-id="${key}"]`);
        const preview = figure.querySelector('.mermaid');
        const svg = figure.querySelector('svg');
        const rect = svg.getBoundingClientRect();
        const previewRect = preview.getBoundingClientRect();
        return {
          documentWidth: document.documentElement.scrollWidth,
          clientWidth: document.documentElement.clientWidth,
          nodeCount: figure.querySelectorAll('svg .node').length,
          edgeCount: figure.querySelectorAll('svg .edgePaths path').length,
          labels: [...figure.querySelectorAll('svg .node .nodeLabel')].map(node => node.textContent.replace(/\s+/g, ' ').trim()),
          tones: [...figure.querySelectorAll('svg .node')].map(node => ({ label: node.querySelector('.nodeLabel')?.textContent.replace(/\s+/g, ' ').trim(), tone: node.getAttribute('data-tone') })),
          fontSizes: [...figure.querySelectorAll('svg .node .nodeLabel')].map(node => Number.parseFloat(getComputedStyle(node).fontSize)),
          centered: rect.width <= preview.clientWidth + 2 ? Math.abs((rect.left + rect.right) / 2 - (previewRect.left + previewRect.right) / 2) < 3 : true,
          preview: { client: preview.clientWidth, scroll: preview.scrollWidth, svg: rect.width },
          svgLeft: rect.left,
          previewLeft: previewRect.left
        };
      }, { key: article.key });
      expect(result.documentWidth, `${article.path} overflows at ${width}px`).toBeLessThanOrEqual(result.clientWidth + 1);
      expect(result.nodeCount).toBe(article.nodes);
      expect(result.edgeCount).toBe(article.edges);
      expect(result.labels).toEqual(expect.arrayContaining(article.labels));
      expect(Object.fromEntries(result.tones.map(({ label, tone }) => [label, tone]))).toEqual(article.tones);
      expect(Math.min(...result.fontSizes)).toBeGreaterThanOrEqual(14);
      expect(result.centered).toBe(true);
      if (result.preview.svg > result.preview.client + 2) expect(Math.abs(result.svgLeft - result.previewLeft)).toBeLessThan(2);
      if (width === 390 || width === 1280) {
        await figure.locator('.mermaid').evaluate(element => { element.scrollLeft = 0; });
        await page.evaluate(() => { const figure = document.querySelector('.knowledge-diagram'); window.scrollTo(0, window.scrollY + figure.getBoundingClientRect().top - 90); });
        await page.screenshot({ path: `test-results/mermaid/${article.key}-${width}px.png` });
      }
      if (result.preview.scroll > result.preview.client + 2) {
        const scrollLeft = await figure.locator('.mermaid').evaluate(element => { element.scrollLeft = element.scrollWidth; return element.scrollLeft; });
        expect(scrollLeft).toBeGreaterThan(0);
        const rightEdge = await page.evaluate(({ key }) => {
          const figure = document.querySelector(`.knowledge-diagram[data-mermaid-id="${key}"]`);
          return { svg: figure.querySelector('svg').getBoundingClientRect().right, viewport: figure.querySelector('.mermaid').getBoundingClientRect().right };
        }, { key: article.key });
        expect(rightEdge.svg).toBeLessThanOrEqual(rightEdge.viewport + 2);
      }
    }
  }
});

test('viewer supports zoom, pan, fit, keyboard, Escape and focus restoration', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(articles[0].path);
  const figure = page.locator('.knowledge-diagram').first();
  const expand = figure.locator('[data-open-flowchart]');
  await expect(expand).toBeEnabled();
  await expand.click();
  const viewer = page.locator('#flowchart-viewer');
  await expect(viewer).toHaveJSProperty('open', true);
  const stage = viewer.locator('.flowchart-stage');
  const fitted = await stage.evaluate(element => element.style.transform);
  await viewer.getByRole('button', { name: 'চিত্র বড় করুন' }).click();
  const zoomed = await stage.evaluate(element => element.style.transform);
  expect(zoomed).not.toBe(fitted);
  const viewport = viewer.locator('.flowchart-viewport');
  const box = await viewport.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 70, box.y + box.height / 2 + 45);
  await page.mouse.up();
  const panned = await stage.evaluate(element => element.style.transform);
  expect(panned).not.toBe(zoomed);
  await viewport.focus();
  await page.keyboard.press('ArrowRight');
  const keyboardPanned = await stage.evaluate(element => element.style.transform);
  expect(keyboardPanned).not.toBe(panned);
  await viewer.getByRole('button', { name: 'পুরো চিত্র' }).click();
  const reset = await stage.evaluate(element => element.style.transform);
  expect(reset).not.toBe(keyboardPanned);
  await page.keyboard.press('Escape');
  await expect(viewer).not.toHaveJSProperty('open', true);
  await expect(expand).toBeFocused();
});

test('Kapila custom map remains alongside the new Mermaid diagram', async ({ page }) => {
  await page.goto(articles[1].path);
  await expect(page.locator('.kapila-mind-map')).toHaveCount(1);
  await expect(page.locator('.knowledge-diagram[data-mermaid-id="kapila-mind-orientations"] svg')).toBeVisible();
});

test('viewer can be panned with touch input', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(articles[1].path);
  const figure = page.locator('.knowledge-diagram').first();
  await figure.locator('[data-open-flowchart]').click();
  const stage = page.locator('#flowchart-viewer .flowchart-stage');
  await page.locator('#flowchart-viewer [data-zoom-in]').click();
  const before = await stage.evaluate(element => element.style.transform);
  const box = await page.locator('#flowchart-viewer .flowchart-viewport').boundingBox();
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ id: 1, x: box.x + box.width / 2, y: box.y + box.height / 2 }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ id: 1, x: box.x + box.width / 2 + 45, y: box.y + box.height / 2 + 30 }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  const after = await stage.evaluate(element => element.style.transform);
  expect(after).not.toBe(before);
  await cdp.detach();
  await page.locator('#flowchart-viewer [data-close-flowchart]').click();
});

test('Mermaid loading failure gives Bengali retry without exposing source', async ({ page }) => {
  await page.route('https://cdn.jsdelivr.net/npm/mermaid@**', route => route.abort());
  await page.goto(articles[0].path);
  const figure = page.locator('.knowledge-diagram').first();
  const error = figure.locator('.diagram-error');
  await expect(error).toContainText('তত্ত্বচিত্রটি লোড করা যায়নি');
  const retry = error.getByRole('button', { name: 'আবার চেষ্টা' });
  await expect(retry).toBeVisible();
  await expect(figure.locator('pre.mermaid')).toHaveCount(0);
  await retry.click();
  await expect(error).toContainText('তত্ত্বচিত্রটি লোড করা যায়নি');
});

test('article return links preserve browser back and forward navigation', async ({ page }) => {
  await page.goto(articles[0].path);
  await page.locator('.article-topbar a[href*="srimad_bhagavatam_bengali_explorer.html"]').first().click();
  await expect(page).toHaveURL(/srimad_bhagavatam_bengali_explorer\.html#detailed-lessons-title/);
  await page.goBack();
  await expect(page).toHaveURL(/articles\/chotushloki-bhagavat\.html/);
  await page.goForward();
  await expect(page).toHaveURL(/srimad_bhagavatam_bengali_explorer\.html#detailed-lessons-title/);
});
