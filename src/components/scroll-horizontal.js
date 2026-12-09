export function scrollHorizontally(event) {
  const region = event.currentTarget;
  if (event.target !== region || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const limit = region.scrollWidth - region.clientWidth;
  if (limit <= 0) return;

  const step = region.clientWidth / 2;
  const positions = {
    ArrowLeft: region.scrollLeft - step,
    ArrowRight: region.scrollLeft + step,
    Home: 0,
    End: limit,
  };
  if (!Object.hasOwn(positions, event.key)) return;

  event.preventDefault();
  region.scrollLeft = positions[event.key];
}
