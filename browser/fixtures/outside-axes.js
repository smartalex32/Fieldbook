/** Runs inside the page. FigurePlot draws the grid and L-shaped axes before its data marks. */
export function outsideAxes(drawings, { nested = false, ignoreClipped = false, checkGuides = false } = {}) {
  function bounds(shape) {
    const box = shape.getBBox();
    if (shape.tagName === 'circle') {
      return { x: box.x + box.width / 2, y: box.y + box.height / 2, width: 0, height: 0 };
    }
    // Chromium 161 returns (0, 0, 0, 0) for a zero-height or zero-width bar.
    // Its SVG lengths still describe the baseline and the other dimension.
    if (shape.tagName === 'rect' && box.width === 0 && box.height === 0) {
      return {
        x: shape.x.animVal.value,
        y: shape.y.animVal.value,
        width: shape.width.animVal.value,
        height: shape.height.animVal.value,
      };
    }
    return box;
  }

  return drawings.flatMap(drawing => [...drawing.querySelectorAll('g > path')].flatMap(axes => {
    const corner = /^M([\d.-]+) ([\d.-]+)V([\d.-]+)H([\d.-]+)$/.exec(axes.getAttribute('d') ?? '')?.slice(1).map(Number);
    if (!corner || axes.getAttribute('stroke-width') !== '1.4' || !axes.previousElementSibling?.querySelector('line')) return [];
    const [left, top, bottom, right] = corner;
    const problems = [];
    for (let next = axes.nextElementSibling; next; next = next.nextElementSibling) {
      const shapes = nested && next.matches('g') ? next.querySelectorAll('circle, rect, path') : [next];
      for (const shape of shapes) {
        if (!shape.matches('circle, rect, path[stroke-linecap="round"], path[fill-opacity]')) continue;
        if (!checkGuides && shape.matches('[stroke-linecap]') && /[HV]/.test(shape.getAttribute('d'))) continue;
        if (ignoreClipped && shape.closest('[clip-path], clipPath')) continue;
        const { x, y, width, height } = bounds(shape);
        const over = Math.max(left - x, x + width - right, top - y, y + height - bottom);
        if (over > 1) {
          const name = drawing.getAttribute('aria-label') ?? drawing.querySelector('title')?.textContent;
          problems.push(`${shape.tagName} is ${over.toFixed(1)} units outside the axes: ${name}`);
        }
      }
    }
    return problems;
  }));
}
