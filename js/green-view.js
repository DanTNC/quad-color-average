import { greenShare, greenLevel } from './green.js';
import { TEXT } from './text.js';

const span = (className, text) => {
  const el = document.createElement('span');
  el.className = className;
  el.textContent = text;
  return el;
};

/** One row of the worked formula: an operator column, then the expression. */
const formulaLine = (operator, ...expression) => {
  const row = document.createElement('div');
  row.className = 'formula-line';
  const body = document.createElement('span');
  body.append(...expression);
  row.append(span('formula-op', operator), body);
  return row;
};

/**
 * Fills the "有多綠？" card: percentage, level word, meter marker and the
 * formula with this colour's own numbers plugged in.
 */
export function renderGreen(view, color) {
  const { r, g, b, total, share } = greenShare(color);
  const level = greenLevel(share);

  view.card.dataset.level = level;
  view.percent.textContent = TEXT.green.percent(share);
  view.level.textContent = TEXT.green.levels[level];
  view.marker.hidden = share === null;
  view.marker.style.left = `${(share ?? 0) * 100}%`;

  const green = () => span('c-g', String(g));
  view.steps.replaceChildren(
    formulaLine('=', green(), ' ÷ (', span('c-r', String(r)), ' + ', green(), ' + ', span('c-b', String(b)), ')'),
    formulaLine('=', green(), ` ÷ ${total}`),
    share === null
      ? formulaLine('→', TEXT.green.cannotDivide)
      : formulaLine('≈', `${share.toFixed(3)} = `, span('formula-result', TEXT.green.percent(share))),
  );
}
