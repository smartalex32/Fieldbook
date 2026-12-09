export function revealFocusedTable(event) {
  const region = event.currentTarget;
  if (event.target !== region) return;
  requestAnimationFrame(() => {
    if (document.activeElement !== region || !region.matches(':focus-visible')) return;
    const style = getComputedStyle(region);
    const siteHeight = parseFloat(style.getPropertyValue('--site-header-height')) || 0;
    const tabsHeight = parseFloat(style.getPropertyValue('--lesson-tabs-height')) || 0;
    if (region.getBoundingClientRect().top < siteHeight + tabsHeight + 8) {
      region.scrollIntoView({ block: 'start', inline: 'nearest', behavior: 'instant' });
    }
  });
}
