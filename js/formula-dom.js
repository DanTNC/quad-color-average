/** Small DOM builders shared by the "有多綠？" and "有多亮？" cards. */

export function span(className, text) {
  const el = document.createElement('span');
  el.className = className;
  el.textContent = text;
  return el;
}

/** A piece of a formula that must not be split across lines, e.g. "0.299 × 76". */
export function term(...children) {
  const el = document.createElement('span');
  el.className = 'term';
  el.append(...children);
  return el;
}

/** "=" when `share` is exactly its 3-decimal display, otherwise "≈". */
export const roundingOp = (share) => (Number(share.toFixed(3)) === share ? '=' : '≈');

/** One row of a worked formula: an operator column, then the expression. */
export function formulaLine(operator, ...expression) {
  const row = document.createElement('div');
  row.className = 'formula-line';
  const body = document.createElement('span');
  body.append(...expression);
  row.append(span('formula-op', operator), body);
  return row;
}

/** Places the meter marker at `share` (0–1), or hides it when there is none. */
export function placeMarker(marker, share) {
  marker.hidden = share === null;
  marker.style.left = `${(share ?? 0) * 100}%`;
}
