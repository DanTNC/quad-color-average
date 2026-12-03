import { lightness, lightnessLevel, MAX_TOTAL } from './lightness.js';
import { span, term, formulaLine, placeMarker, roundingOp } from './formula-dom.js';
import { TEXT } from './text.js';

/**
 * Fills the "有多亮？" card: percentage, level word, average-grey chip,
 * meter marker and the formula with this colour's own numbers plugged in.
 */
export function renderLightness(view, color) {
  const { r, g, b, total, share, gray } = lightness(color);
  const level = lightnessLevel(share);

  view.card.dataset.level = level;
  view.percent.textContent = TEXT.percent(share);
  view.level.textContent = TEXT.lightness.levels[level];
  view.grayChip.style.backgroundColor = `rgb(${gray}, ${gray}, ${gray})`;
  view.grayValue.textContent = `rgb(${gray}, ${gray}, ${gray})`;
  placeMarker(view.marker, share);

  view.steps.replaceChildren(
    formulaLine(
      '=',
      term('(', span('c-r', String(r))),
      ' + ',
      span('c-g', String(g)),
      ' + ',
      term(span('c-b', String(b)), ')'),
      ' ',
      term('÷ 3 ÷ 255'),
    ),
    formulaLine('=', term(`${total} ÷ 3 ÷ 255`)),
    formulaLine('=', term(`${total} ÷ ${MAX_TOTAL}`), span('formula-aside', TEXT.lightness.combinedDivisor)),
    formulaLine(roundingOp(share), `${share.toFixed(3)} = `, span('formula-result', TEXT.percent(share))),
  );
}
