import { lightness, lightnessLevel, LUMA_WEIGHTS } from './lightness.js';
import { span, term, formulaLine, placeMarker, roundingOp } from './formula-dom.js';
import { TEXT } from './text.js';

const weight = (thousandths) => String(thousandths / 1000);

/**
 * Fills the "有多亮？" card: percentage, level word, black-and-white chip,
 * meter marker and the formula with this colour's own numbers plugged in.
 * Each "weight × value" is one unbreakable term, so narrow screens wrap
 * between terms instead of inside them.
 */
export function renderLightness(view, color) {
  const { r, g, b, parts, luma, share, gray } = lightness(color);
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
      term(`(${weight(LUMA_WEIGHTS.r)} × `, span('c-r', String(r))),
      ' + ',
      term(`${weight(LUMA_WEIGHTS.g)} × `, span('c-g', String(g))),
      ' + ',
      term(`${weight(LUMA_WEIGHTS.b)} × `, span('c-b', String(b)), ')'),
      ' ',
      term('÷ 255'),
    ),
    formulaLine(
      '=',
      term('(', span('c-r', String(parts.r))),
      ' + ',
      span('c-g', String(parts.g)),
      ' + ',
      term(span('c-b', String(parts.b)), ')'),
      ' ',
      term('÷ 255'),
    ),
    formulaLine('=', term(`${luma} ÷ 255`)),
    formulaLine(roundingOp(share), `${share.toFixed(3)} = `, span('formula-result', TEXT.percent(share))),
  );
}
