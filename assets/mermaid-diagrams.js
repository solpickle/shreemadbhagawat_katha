const figures = [...document.querySelectorAll('.knowledge-diagram')];
const dialog = document.getElementById('flowchart-viewer');
const viewport = dialog?.querySelector('.flowchart-viewport');
const stage = dialog?.querySelector('.flowchart-stage');
const pan = { x: 0, y: 0, scale: 1, minScale: .5, width: 0, height: 0, pointerId: null, lastX: 0, lastY: 0 };
const rendered = new WeakSet();
let renderSequence = 0;
let mermaidLoadAttempt = 0;
const rendering = new WeakMap();

function clampPan() {
  if (!viewport) return;
  const visible = Math.min(56, Math.max(24, Math.min(viewport.clientWidth, viewport.clientHeight) * .08));
  const maxX = Math.max(0, (pan.width * pan.scale - viewport.clientWidth) / 2 + visible);
  const maxY = Math.max(0, (pan.height * pan.scale - viewport.clientHeight) / 2 + visible);
  pan.x = Math.max(-maxX, Math.min(maxX, pan.x));
  pan.y = Math.max(-maxY, Math.min(maxY, pan.y));
}
function applyTransform() {
  if (!stage) return;
  clampPan();
  const x = (viewport.clientWidth - pan.width * pan.scale) / 2 + pan.x;
  const y = (viewport.clientHeight - pan.height * pan.scale) / 2 + pan.y;
  stage.style.transform = `translate(${x}px, ${y}px) scale(${pan.scale})`;
}
function fitDiagram() {
  if (!viewport || !pan.width || !pan.height) return;
  pan.scale = Math.min((viewport.clientWidth - 48) / pan.width, (viewport.clientHeight - 48) / pan.height, 1);
  pan.minScale = Math.min(.5, pan.scale);
  pan.x = 0; pan.y = 0; applyTransform();
}
function zoomBy(amount) {
  if (!pan.width) return;
  pan.scale = Math.max(pan.minScale, Math.min(3, pan.scale + amount));
  applyTransform();
}
function getSvgSize(svg) {
  const box = svg.viewBox?.baseVal;
  return { width: box?.width || Number.parseFloat(svg.getAttribute('width')), height: box?.height || Number.parseFloat(svg.getAttribute('height')) };
}
function uniqueSvgIds(svg) {
  const ids = new Map();
  const nodes = [svg, ...svg.querySelectorAll('*')];
  nodes.filter(node => node.id).forEach((node, index) => ids.set(node.id, `viewer-${renderSequence}-${index}-${node.id}`));
  const escapeRegExp = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  for (const node of nodes) {
    if (node.id && ids.has(node.id)) node.id = ids.get(node.id);
    if (node.localName === 'style') {
      let css = node.textContent;
      for (const [oldId, newId] of ids) css = css.replace(new RegExp(`(?<![\\w-])#${escapeRegExp(oldId)}(?![\\w-])`, 'g'), `#${newId}`);
      if (css !== node.textContent) node.textContent = css;
    }
    for (const attribute of [...node.attributes]) {
      const { name, value } = attribute;
      let next = value;
      for (const [oldId, newId] of ids) {
        const escaped = escapeRegExp(oldId);
        next = next.replace(new RegExp(`url\\(\\s*(['"]?)#${escaped}\\1\\s*\\)`, 'g'), `url(#${newId})`);
        if (name === 'href' || name === 'xlink:href') next = next === `#${oldId}` ? `#${newId}` : next;
        if (name === 'aria-labelledby' || name === 'aria-describedby') next = next.split(/\s+/).map(id => id === oldId ? newId : id).join(' ');
        if (name === 'style' || node.localName === 'style') next = next.replace(new RegExp(`(?<![\\w-])#${escaped}(?![\\w-])`, 'g'), `#${newId}`);
      }
      if (next !== value) node.setAttribute(name, next);
    }
  }
}
let opener = null;
function enableViewer() {
  if (!dialog || !viewport || !stage) return;
  document.querySelectorAll('[data-open-flowchart]').forEach(button => button.addEventListener('click', () => {
    const source = button.closest('.knowledge-diagram')?.querySelector('svg');
    if (!source) return;
    const copy = source.cloneNode(true); const size = getSvgSize(source);
    if (!size.width || !size.height) return;
    uniqueSvgIds(copy);
    copy.setAttribute('width', String(size.width)); copy.setAttribute('height', String(size.height));
    copy.style.width = `${size.width}px`; copy.style.height = `${size.height}px`; copy.style.maxWidth = 'none';
    stage.replaceChildren(copy); stage.style.width = `${size.width}px`; stage.style.height = `${size.height}px`;
    pan.width = size.width; pan.height = size.height; pan.scale = 1; opener = button;
    dialog.showModal(); requestAnimationFrame(fitDiagram); requestAnimationFrame(() => viewport.focus({ preventScroll: true }));
  }));
  dialog.querySelector('[data-zoom-in]')?.addEventListener('click', () => zoomBy(.2));
  dialog.querySelector('[data-zoom-out]')?.addEventListener('click', () => zoomBy(-.2));
  dialog.querySelector('[data-fit]')?.addEventListener('click', fitDiagram);
  dialog.querySelector('[data-close-flowchart]')?.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => { stage.replaceChildren(); opener?.focus({ preventScroll: true }); opener = null; });
  viewport.addEventListener('pointerdown', event => {
    if (!stage.querySelector('svg') || (event.pointerType === 'mouse' && event.button !== 0)) return;
    pan.pointerId = event.pointerId; pan.lastX = event.clientX; pan.lastY = event.clientY;
    viewport.classList.add('is-panning'); stage.classList.add('is-panning'); viewport.setPointerCapture(event.pointerId); event.preventDefault();
  });
  viewport.addEventListener('pointermove', event => {
    if (event.pointerId !== pan.pointerId) return;
    pan.x += event.clientX - pan.lastX; pan.y += event.clientY - pan.lastY; pan.lastX = event.clientX; pan.lastY = event.clientY; applyTransform();
  });
  const endPan = event => { if (event.pointerId !== pan.pointerId) return; pan.pointerId = null; viewport.classList.remove('is-panning'); stage.classList.remove('is-panning'); };
  viewport.addEventListener('pointerup', endPan); viewport.addEventListener('pointercancel', endPan); viewport.addEventListener('lostpointercapture', endPan);
  viewport.addEventListener('keydown', event => {
    const step = event.shiftKey ? 96 : 48;
    const moves = { ArrowLeft: [step, 0], ArrowRight: [-step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] };
    if (moves[event.key]) { event.preventDefault(); pan.x += moves[event.key][0]; pan.y += moves[event.key][1]; applyTransform(); }
    else if (event.key === '+' || event.key === '=') { event.preventDefault(); zoomBy(.2); }
    else if (event.key === '-') { event.preventDefault(); zoomBy(-.2); }
    else if (event.key === 'Home' || event.key === '0') { event.preventDefault(); fitDiagram(); }
  });
  let resizeTimer;
  const refit = () => { if (dialog.open) { clearTimeout(resizeTimer); resizeTimer = setTimeout(fitDiagram, 100); } };
  window.addEventListener('resize', refit); window.addEventListener('orientationchange', refit);
}
function normalizeNodeLabel(value) {
  return String(value || '').replace(/\s+/g, ' ').trim();
}
function setTone(svg, figure) {
  let explicit = {};
  try { explicit = JSON.parse(figure?.dataset.nodeTones || '{}'); } catch (error) { console.error('Invalid Mermaid tone map:', error); }
  const explicitByLabel = new Map(Object.entries(explicit).map(([label, tone]) => [normalizeNodeLabel(label), tone]));
  svg.querySelectorAll('.node').forEach(node => {
    const label = normalizeNodeLabel(node.querySelector('.nodeLabel')?.textContent || node.textContent || ''); let tone = explicitByLabel.get(label) || 'stone';
    if (explicitByLabel.has(label)) { node.setAttribute('data-tone', tone); return; }
    if (/মহাপ্রভু|পঞ্চতত্ত্ব|রাধাকৃষ্ণ/.test(label)) tone = 'saffron';
    else if (/গোস্বামী|আচার্য|পুরী|প্রভু|দেবী|ঠাকুর/.test(label)) tone = 'sage';
    else if (/ভক্তি|প্রেম|সংকীর্তন|কীর্তন/.test(label)) tone = 'rose';
    else if (/দর্শন|তত্ত্ব|শক্তি|পরমসত্য|সৃষ্টি/.test(label)) tone = 'blue';
    else if (/সময়|ঘটনা|যুগ|সাল|শতাব্দী/.test(label)) tone = 'stone';
    node.setAttribute('data-tone', tone);
  });
}
function showFailure(figure, source, retryDiagram) {
  figure.querySelector('pre.mermaid')?.remove(); figure.querySelector('svg')?.remove();
  const expand = figure.querySelector('[data-open-flowchart]'); if (expand) expand.disabled = true;
  let notice = figure.querySelector('.diagram-error');
  if (!notice) {
    notice = document.createElement('div'); notice.className = 'diagram-error'; notice.setAttribute('role', 'status');
    const message = document.createElement('span'); message.textContent = 'তত্ত্বচিত্রটি লোড করা যায়নি। সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।';
    const button = document.createElement('button'); button.type = 'button'; button.textContent = 'আবার চেষ্টা'; button.addEventListener('click', () => retryDiagram(figure, source));
    notice.append(message, button); figure.append(notice);
  }
  notice.hidden = false;
}
function setSvgDimensions(svg, figure) {
  const size = getSvgSize(svg); if (!size.width || !size.height) throw new Error('Mermaid output did not include a usable viewBox.');
  svg.setAttribute('width', String(size.width)); svg.setAttribute('height', String(size.height));
  svg.style.width = `${size.width}px`; svg.style.height = `${size.height}px`; svg.style.maxWidth = 'none';
  figure.querySelector('.diagram-error')?.remove(); const expand = figure.querySelector('[data-open-flowchart]'); if (expand) expand.disabled = false;
  setTone(svg, figure); alignInlineSvg(figure, svg); rendered.add(figure);
}
function alignInlineSvg(figure, svg = figure.querySelector('.diagram-preview .mermaid svg')) {
  const viewport = figure.querySelector('.mermaid');
  if (!svg || !viewport) return;
  const { width } = getSvgSize(svg);
  const oversized = width > viewport.clientWidth + 1;
  svg.style.marginInlineStart = oversized ? '0' : 'auto';
  svg.style.marginInlineEnd = oversized ? '0' : 'auto';
}
function addLabelVerticalClearance(svg) {
  const clearance = 3;
  svg.querySelectorAll('.node foreignObject').forEach(label => {
    const y = Number.parseFloat(label.getAttribute('y'));
    const height = Number.parseFloat(label.getAttribute('height'));
    if (!Number.isFinite(y) || !Number.isFinite(height)) return;
    label.setAttribute('y', String(y - clearance));
    label.setAttribute('height', String(height + clearance * 2));
  });
}
function renderOne(figure, source, mermaid) {
  if (rendered.has(figure)) return Promise.resolve();
  if (rendering.has(figure)) return rendering.get(figure);
  const operation = (async () => {
    figure.querySelector('.diagram-error')?.remove();
    const pre = figure.querySelector('pre.mermaid') || document.createElement('pre'); pre.className = 'mermaid'; pre.hidden = true; pre.textContent = source; if (!pre.isConnected) figure.querySelector('.diagram-preview')?.append(pre);
    const expand = figure.querySelector('[data-open-flowchart]'); if (expand) expand.disabled = true;
    try {
      const result = await mermaid.render(`gbd-diagram-${++renderSequence}`, source);
      const holder = document.createElement('div'); holder.innerHTML = result.svg;
      const svg = holder.querySelector('svg'); if (!svg) throw new Error('Mermaid produced no SVG.'); addLabelVerticalClearance(svg);
      const preview = document.createElement('div'); preview.className = 'mermaid'; preview.append(svg);
      pre.replaceWith(preview); result.bindFunctions?.(svg); setSvgDimensions(svg, figure);
    } catch (error) { console.error('Could not render one Mermaid diagram:', error); showFailure(figure, source, retry); }
  })();
  rendering.set(figure, operation);
  return operation.finally(() => { if (rendering.get(figure) === operation) rendering.delete(figure); });
}
let mermaidPromise;
function loadMermaid(forceFreshImport = false) {
  if (!mermaidPromise) {
    const versionedUrl = 'https://cdn.jsdelivr.net/npm/mermaid@12.4.1/dist/mermaid.esm.min.mjs';
    const moduleUrl = forceFreshImport ? `${versionedUrl}?retry=${++mermaidLoadAttempt}` : versionedUrl;
    mermaidPromise = import(moduleUrl).then(async module => {
      await document.fonts.load('16px "Noto Serif Bengali"', 'গৌড়ীয় বৈষ্ণব দর্শন'); await document.fonts.ready;
      module.default.initialize({ startOnLoad: false, securityLevel: 'strict', theme: 'base', themeVariables: {
        fontFamily: 'Noto Serif Bengali, Nirmala UI, serif', fontSize: '16px', primaryColor: '#fbf2e8', primaryTextColor: '#282828', primaryBorderColor: '#bd6b40', lineColor: '#8b7662', edgeLabelBackground: '#fcfaf6', clusterBkg: '#fcfaf6', clusterBorder: '#dedbd4'
      }, flowchart: { htmlLabels: true, curve: 'basis', nodeSpacing: 34, rankSpacing: 44, padding: 16, wrappingWidth: 170, useMaxWidth: false } });
      return module.default;
    });
    mermaidPromise = mermaidPromise.catch(error => { mermaidPromise = null; throw error; });
  }
  return mermaidPromise;
}
async function retry(figure, source) {
  const notice = figure.querySelector('.diagram-error'); const button = notice?.querySelector('button');
  if (button?.disabled || rendering.has(figure)) return;
  if (button) { button.disabled = true; button.setAttribute('aria-busy', 'true'); }
  try { const mermaid = await loadMermaid(true); await renderOne(figure, source, mermaid); }
  catch (error) { console.error('Mermaid could not be loaded:', error); showFailure(figure, source, retry); }
  finally {
    const retryButton = figure.querySelector('.diagram-error button');
    if (retryButton) { retryButton.disabled = false; retryButton.removeAttribute('aria-busy'); }
  }
}
let visibleRenderPromise;
let visibleRenderRequested = false;
async function renderVisible() {
  if (visibleRenderPromise) {
    visibleRenderRequested = true;
    return visibleRenderPromise;
  }
  if (!diagramSources.some(({ figure }) => figure.getClientRects().length)) return;
  visibleRenderPromise = (async () => {
    try {
      const mermaid = await loadMermaid();
      for (const { figure, text } of diagramSources) if (figure.getClientRects().length) await renderOne(figure, text, mermaid);
    } catch (error) {
      console.error('Mermaid CDN or initialization failed:', error);
      diagramSources.filter(({ figure }) => figure.getClientRects().length).forEach(({ figure, text }) => showFailure(figure, text, retry));
    }
  })().finally(() => {
    const rerun = visibleRenderRequested;
    visibleRenderRequested = false;
    visibleRenderPromise = null;
    if (rerun) requestAnimationFrame(() => { void renderVisible(); });
  });
  return visibleRenderPromise;
}
enableViewer();
const diagramSources = figures.map(figure => ({ figure, text: figure.querySelector('pre.mermaid')?.textContent || '' }));
for (const { figure, text } of diagramSources) figure.querySelectorAll('pre.mermaid').forEach(pre => { pre.dataset.sourceDiagram = text; });
if ('ResizeObserver' in window) {
  const diagramResizeObserver = new ResizeObserver(entries => entries.forEach(({ target }) => alignInlineSvg(target.closest('.knowledge-diagram'))));
  figures.forEach(figure => { const preview = figure.querySelector('.diagram-preview'); if (preview) diagramResizeObserver.observe(preview); });
}
document.querySelectorAll('[data-tab]').forEach(tab => tab.addEventListener('click', () => requestAnimationFrame(renderVisible)));
window.addEventListener('hashchange', () => requestAnimationFrame(renderVisible));
renderVisible();

