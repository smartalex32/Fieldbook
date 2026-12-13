// A page can fit its viewport even when an individual plot cuts off its labels.
// Account for the SVG transform, including the smaller drawing area inside a concept.
export function labelProblems(drawings) {
  const problems = [];
  for (const drawing of drawings) {
    const frame = drawing.getBoundingClientRect();
    const labels = [];
    for (const label of drawing.querySelectorAll('text')) {
      const bounds = label.getBoundingClientRect();
      if (!bounds.width || getComputedStyle(label).visibility === 'hidden') continue;
      const matrix = label.getScreenCTM();
      const size = parseFloat(getComputedStyle(label).fontSize) * Math.hypot(matrix.a, matrix.b);
      if (size < 8.5) problems.push([label.textContent, size.toFixed(2) + 'px']);
      if (bounds.left < frame.left - 1 || bounds.right > frame.right + 1 ||
        bounds.top < frame.top - 1 || bounds.bottom > frame.bottom + 1) {
        problems.push([label.textContent, 'clipped']);
      }
      // Allow for a couple of pixels of font padding between adjacent labels.
      for (const previous of labels) {
        const horizontal = Math.min(previous.bounds.right, bounds.right) - Math.max(previous.bounds.left, bounds.left);
        const vertical = Math.min(previous.bounds.bottom, bounds.bottom) - Math.max(previous.bounds.top, bounds.top);
        if (horizontal > 2 && vertical > 3) problems.push([label.textContent, 'overlaps', previous.text]);
      }
      labels.push({ text: label.textContent, bounds });
    }
  }
  return problems;
}
