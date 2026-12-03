import { greenShare, greenLevel } from './green.js';
import { span, formulaLine, placeMarker, roundingOp } from './formula-dom.js';
import { TEXT } from './text.js';

/**
 * Fills the "有多綠？" card: percentage, level word, meter marker and the
 * formula with this colour's own numbers plugged in.
 */
export function renderGreen(view, color) {
  const { r, g, b, total, share } = greenShare(color);
  const level = greenLevel(share);

  view.card.dataset.level = level;
  view.percent.textContent = TEXT.percent(share);
  view.level.textContent = TEXT.green.levels[level];
  placeMarker(view.marker, share);

  const green = () => span('c-g', String(g));
  view.steps.replaceChildren(
    formulaLine('=', green(), ' ÷ (', span('c-r', String(r)), ' + ', green(), ' + ', span('c-b', String(b)), ')'),
    formulaLine('=', green(), ` ÷ ${total}`),
    share === null
      ? formulaLine('→', TEXT.green.cannotDivide)
      : formulaLine(roundingOp(share), `${share.toFixed(3)} = `, span('formula-result', TEXT.percent(share))),
  );
}
