import { translateWithin } from './geometry.js';
import { TEXT } from './text.js';

const KEY_STEP = 1;
const KEY_STEP_LARGE = 10;
const ARROWS = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

/** The default quad: the middle half of the image, corners clockwise from top-left. */
export function defaultQuad(width, height) {
  return [
    { x: width * 0.25, y: height * 0.25 },
    { x: width * 0.75, y: height * 0.25 },
    { x: width * 0.75, y: height * 0.75 },
    { x: width * 0.25, y: height * 0.75 },
  ];
}

/**
 * Wires the SVG overlay and the four corner handles. Points are kept in image
 * pixel coordinates; the overlay's viewBox maps them onto the displayed image.
 * Drag a handle to move one corner, drag inside the quad to move all four, or
 * focus a handle and use the arrow keys (Shift = 10 px).
 */
export function createQuadEditor({ stage, overlay, mask, quad, handles, onChange }) {
  let size = { width: 0, height: 0 };
  let points = [];
  let drag = null;

  const toImage = (event) => {
    const rect = stage.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * size.width,
      y: ((event.clientY - rect.top) / rect.height) * size.height,
    };
  };

  const clampPoint = (p) => ({ x: clamp(p.x, 0, size.width), y: clamp(p.y, 0, size.height) });

  function render() {
    const { width, height } = size;
    const pointList = points.map((p) => `${p.x},${p.y}`).join(' ');
    overlay.setAttribute('viewBox', `0 0 ${width} ${height}`);
    quad.setAttribute('points', pointList);
    mask.setAttribute('d', `M0 0H${width}V${height}H0Z M${pointList.replaceAll(' ', ' L')}Z`);
    handles.forEach((handle, i) => {
      const p = points[i];
      handle.style.left = `${(p.x / width) * 100}%`;
      handle.style.top = `${(p.y / height) * 100}%`;
      handle.title = TEXT.cornerTitle(i + 1, Math.round(p.x), Math.round(p.y));
    });
  }

  function update(nextPoints) {
    points = nextPoints;
    render();
    onChange(points);
  }

  const replacePoint = (index, point) => points.map((p, i) => (i === index ? clampPoint(point) : p));

  handles.forEach((handle, index) => {
    handle.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      handle.focus();
      handle.setPointerCapture(event.pointerId);
      drag = { kind: 'corner', index, pointerId: event.pointerId };
    });
    handle.addEventListener('keydown', (event) => {
      const direction = ARROWS[event.key];
      if (!direction) return;
      event.preventDefault();
      const step = event.shiftKey ? KEY_STEP_LARGE : KEY_STEP;
      const p = points[index];
      update(replacePoint(index, { x: p.x + direction[0] * step, y: p.y + direction[1] * step }));
    });
  });

  quad.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    quad.setPointerCapture(event.pointerId);
    drag = { kind: 'move', pointerId: event.pointerId, start: toImage(event), startPoints: points };
  });

  const onMove = (event) => {
    if (!drag || drag.pointerId !== event.pointerId) return;
    const at = toImage(event);
    if (drag.kind === 'corner') {
      update(replacePoint(drag.index, at));
    } else {
      const { start, startPoints } = drag;
      update(translateWithin(startPoints, at.x - start.x, at.y - start.y, size.width, size.height));
    }
  };
  const onEnd = (event) => {
    if (drag && drag.pointerId === event.pointerId) drag = null;
  };

  [quad, ...handles].forEach((el) => {
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onEnd);
    el.addEventListener('pointercancel', onEnd);
  });

  return {
    load(width, height) {
      size = { width, height };
      drag = null;
      points = defaultQuad(width, height);
      render();
    },
    reset() {
      update(defaultQuad(size.width, size.height));
    },
    getPoints: () => points,
  };
}
