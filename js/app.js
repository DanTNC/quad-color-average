import { averageColorInPolygon } from './average.js';
import { boundingBox } from './geometry.js';
import { formatColor } from './format.js';
import { rgbToHex } from './color.js';
import { createQuadEditor } from './quad-editor.js';
import { TEXT } from './text.js';
import { renderGreen } from './green-view.js';
import { renderLightness } from './lightness-view.js';

/** Above this the pixel copy is downscaled; iOS Safari refuses larger canvases. */
const MAX_ANALYSIS_PIXELS = 16_000_000;
const STAGE_MAX_HEIGHT_RATIO = 0.7;
const COPIED_FEEDBACK_MS = 1200;

const $ = (id) => document.getElementById(id);
const els = {
  fileInput: $('file-input'),
  dropZone: $('drop-zone'),
  dropHint: $('drop-hint'),
  stage: $('stage'),
  image: $('image'),
  calcBtn: $('calc-btn'),
  resetBtn: $('reset-btn'),
  linearToggle: $('linear-toggle'),
  status: $('status'),
  results: $('results'),
  meta: $('result-meta'),
  formatList: $('format-list'),
  green: {
    card: $('green-card'),
    percent: $('green-percent'),
    level: $('green-level'),
    marker: $('green-marker'),
    steps: $('green-steps'),
  },
  lightness: {
    card: $('light-card'),
    percent: $('light-percent'),
    level: $('light-level'),
    grayChip: $('light-gray-chip'),
    grayValue: $('light-gray-value'),
    marker: $('light-marker'),
    steps: $('light-steps'),
  },
};

let current = null; // { url, width, height, source: { ctx, scale, width, height } }

const editor = createQuadEditor({
  stage: els.stage,
  overlay: $('overlay'),
  mask: $('mask'),
  quad: $('quad'),
  handles: [...document.querySelectorAll('.handle')],
  onChange: markStale,
});

function setStatus(message, isError = false) {
  els.status.textContent = message;
  els.status.classList.toggle('error', isError);
}

function markStale() {
  if (!els.results.hidden) {
    els.results.classList.add('stale');
    setStatus(TEXT.stale);
  }
}

/* ---------- loading ---------- */

function buildAnalysisSource(img) {
  const { naturalWidth: w, naturalHeight: h } = img;
  const scale = Math.min(1, Math.sqrt(MAX_ANALYSIS_PIXELS / (w * h)));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(w * scale));
  canvas.height = Math.max(1, Math.round(h * scale));
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('Canvas 2D unavailable');
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return { ctx, scale, width: canvas.width, height: canvas.height };
}

async function loadFile(file) {
  if (!file || !file.type.startsWith('image/')) {
    setStatus(TEXT.notImage, true);
    return;
  }
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.src = url;
  try {
    await img.decode();
    const source = buildAnalysisSource(img);
    if (current) URL.revokeObjectURL(current.url);
    current = { url, width: img.naturalWidth, height: img.naturalHeight, source };
  } catch (error) {
    URL.revokeObjectURL(url);
    console.error('Image load failed', error);
    setStatus(error.message === 'Canvas 2D unavailable' ? TEXT.noCanvas : TEXT.cannotOpen(file.name), true);
    return;
  }

  els.image.src = url;
  els.stage.hidden = false;
  els.dropHint.hidden = true;
  els.results.hidden = true;
  els.calcBtn.disabled = false;
  els.resetBtn.disabled = false;
  editor.load(current.width, current.height);
  fitStage();
  setStatus(TEXT.loaded(file.name, current.source.scale < 1));
}

/* ---------- layout ---------- */

function fitStage() {
  if (!current) return;
  const style = getComputedStyle(els.dropZone);
  const availableWidth = els.dropZone.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
  const availableHeight = window.innerHeight * STAGE_MAX_HEIGHT_RATIO;
  const scale = Math.min(availableWidth / current.width, availableHeight / current.height);
  els.stage.style.width = `${current.width * scale}px`;
  els.stage.style.height = `${current.height * scale}px`;
  els.stage.classList.toggle('upscaled', scale > 1);
}

/* ---------- calculation ---------- */

function calculate() {
  if (!current) return;
  const { ctx, scale, width, height } = current.source;
  const polygon = editor.getPoints().map((p) => ({ x: p.x * scale, y: p.y * scale }));
  const box = boundingBox(polygon, width, height);
  if (box.width === 0 || box.height === 0) {
    setStatus(TEXT.noArea, true);
    return;
  }

  let result;
  try {
    const { data } = ctx.getImageData(box.x, box.y, box.width, box.height);
    result = averageColorInPolygon(
      { data, width: box.width, height: box.height, originX: box.x, originY: box.y },
      polygon,
      { linear: els.linearToggle.checked },
    );
  } catch (error) {
    console.error('Pixel read failed', error);
    setStatus(TEXT.readFailed, true);
    return;
  }

  if (result.pixels === 0) {
    setStatus(TEXT.tooSmall, true);
    return;
  }
  if (!result.color) {
    setStatus(TEXT.allClear, true);
    return;
  }
  renderResults(result);
  setStatus('');
}

function renderResults({ color, alpha, pixels }) {
  // --swatch is the exact (maybe translucent) average; --avg tints the card around it.
  els.results.style.setProperty('--swatch', rgbToHex(color, alpha));
  els.results.style.setProperty('--avg', rgbToHex(color));
  els.meta.textContent = TEXT.resultMeta(pixels, els.linearToggle.checked, alpha);
  els.formatList.replaceChildren(...formatColor(color).map(formatRow));
  renderGreen(els.green, color);
  renderLightness(els.lightness, color);
  els.results.hidden = false;
  els.results.classList.remove('stale');
}

function formatRow({ label, hint, value }) {
  const row = document.createElement('div');
  row.className = 'format-row';

  const term = document.createElement('dt');
  const name = document.createElement('span');
  name.className = 'format-name';
  name.textContent = label;
  const hintEl = document.createElement('span');
  hintEl.className = 'format-hint';
  hintEl.textContent = hint;
  term.append(name, hintEl);

  const detail = document.createElement('dd');
  const code = document.createElement('code');
  code.textContent = value;
  const copy = document.createElement('button');
  copy.type = 'button';
  copy.className = 'copy';
  copy.textContent = TEXT.copy;
  copy.setAttribute('aria-label', TEXT.copyLabel(label));
  copy.addEventListener('click', () => copyText(value, copy));
  detail.append(code, copy);

  row.append(term, detail);
  return row;
}

async function copyText(text, button) {
  try {
    await navigator.clipboard.writeText(text);
    button.textContent = TEXT.copied;
    setTimeout(() => {
      button.textContent = TEXT.copy;
    }, COPIED_FEEDBACK_MS);
  } catch (error) {
    console.error('Clipboard write failed', error);
    setStatus(TEXT.copyFailed, true);
  }
}

/* ---------- events ---------- */

els.fileInput.addEventListener('change', () => {
  loadFile(els.fileInput.files[0]);
  els.fileInput.value = '';
});

window.addEventListener('dragover', (event) => {
  event.preventDefault();
  els.dropZone.classList.add('dragging');
});
window.addEventListener('dragleave', (event) => {
  if (!event.relatedTarget) els.dropZone.classList.remove('dragging');
});
window.addEventListener('drop', (event) => {
  event.preventDefault();
  els.dropZone.classList.remove('dragging');
  loadFile(event.dataTransfer?.files[0]);
});
window.addEventListener('paste', (event) => {
  const item = [...(event.clipboardData?.items ?? [])].find((i) => i.type.startsWith('image/'));
  if (item) loadFile(item.getAsFile());
});

els.calcBtn.addEventListener('click', calculate);
els.resetBtn.addEventListener('click', () => editor.reset());
els.linearToggle.addEventListener('change', () => {
  if (!els.results.hidden) calculate();
});
new ResizeObserver(fitStage).observe(els.dropZone);
window.addEventListener('resize', fitStage);
