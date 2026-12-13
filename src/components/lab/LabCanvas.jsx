import React, { useLayoutEffect, useRef } from 'react';

// Plot colors come from CSS tokens so Field Paper and Blueprint Dark stay in one stylesheet.
const colorTokens = [
  ['grid', '--lab-grid', '--chart-grid'],
  ['axis', '--lab-axis', '--chart-axis'],
  ['surface', '--lab-plot', '--plot'],
  ['ink', '--lab-ink', '--text'],
  ['muted', '--lab-muted', '--muted'],
  ['wave', '--lab-wave', '--chart-blue'],
  ['contour', '--lab-contour', '--line'],
  ['signal', '--lab-signal', '--chart-warning'],
  ['signalInk', '--lab-signal-ink', '--warm'],
  ['success', '--lab-success', '--green'],
  ['accent', '--lab-accent', '--chart-primary'],
  ['secondary', '--lab-secondary', '--chart-secondary'],
  ['danger', '--lab-danger', '--chart-rose'],
  ['violet', '--lab-violet', '--chart-violet'],
  ['cyan', '--lab-cyan', '--chart-cyan'],
  ['line', '--line', '--line'],
  ['card', '--lab-card', '--surface-muted'],
  ['surfaceMuted', '--surface-muted', '--surface-muted'],
];

function readColors(element) {
  const style = getComputedStyle(element);
  return Object.fromEntries(colorTokens.map(([name, primary, fallback]) => [
    name,
    style.getPropertyValue(primary).trim() || style.getPropertyValue(fallback).trim() || '#808080',
  ]));
}

// Draw on invalidation at rest. Only animate while this chart is visible.
// `draw` receives { ctx, width, height, elapsed, reducedMotion, colors } in CSS pixels.
export default function LabCanvas({
  active = true,
  draw,
  animate = false,
  animateWithReducedMotion = false,
  label,
  className = 'landing-lab-canvas',
  style,
}) {
  const canvas = useRef(null);
  const callbacks = useRef(null);
  const invalidate = useRef(null);

  useLayoutEffect(() => {
    callbacks.current = { active, draw, animate, animateWithReducedMotion };
    invalidate.current?.();
  }, [active, draw, animate, animateWithReducedMotion]);

  useLayoutEffect(() => {
    const element = canvas.current;
    const ctx = element.getContext('2d');
    if (!ctx) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const scheme = window.matchMedia('(prefers-color-scheme: dark)');
    let width = 0;
    let height = 0;
    let visible = false;
    let frame = null;
    let previousTime = null;
    let elapsed = 0;
    let dirty = true;
    let colors = null;
    let mounted = true;

    function paint(time) {
      frame = null;
      const options = callbacks.current;
      if (!options.active || !visible || document.hidden || !width || !height) return;
      const moving = options.animate && (!motion.matches || options.animateWithReducedMotion);
      if (moving) elapsed += previousTime === null ? 0 : time - previousTime;
      previousTime = moving ? time : null;
      if (moving || dirty) {
        const ratio = Math.min(window.devicePixelRatio || 1, 2);
        const pixelWidth = Math.round(width * ratio);
        const pixelHeight = Math.round(height * ratio);
        if (element.width !== pixelWidth || element.height !== pixelHeight) {
          element.width = pixelWidth;
          element.height = pixelHeight;
        }
        colors ??= readColors(element);
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        ctx.clearRect(0, 0, width, height);
        options.draw({ ctx, width, height, elapsed, reducedMotion: motion.matches, colors });
        dirty = false;
      }
      if (moving) frame = requestAnimationFrame(paint);
    }

    function schedule() {
      dirty = true;
      if (visible && !document.hidden && callbacks.current.active) {
        if (frame === null) frame = requestAnimationFrame(paint);
      } else {
        if (frame !== null) cancelAnimationFrame(frame);
        frame = null;
        previousTime = null;
      }
    }

    function restyle() {
      colors = null;
      schedule();
    }

    invalidate.current = schedule;
    const resize = new ResizeObserver(([{ contentRect }]) => {
      ({ width, height } = contentRect);
      schedule();
    });
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    });
    // The theme switch writes data-theme on <html>; repaint with the new tokens.
    const theme = new MutationObserver(restyle);
    resize.observe(element);
    intersection.observe(element);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class', 'style'] });
    document.addEventListener('visibilitychange', schedule);
    motion.addEventListener('change', schedule);
    scheme.addEventListener('change', restyle);
    document.fonts?.ready.then(() => { if (mounted) schedule(); });
    return () => {
      mounted = false;
      if (frame !== null) cancelAnimationFrame(frame);
      resize.disconnect();
      intersection.disconnect();
      theme.disconnect();
      document.removeEventListener('visibilitychange', schedule);
      motion.removeEventListener('change', schedule);
      scheme.removeEventListener('change', restyle);
      invalidate.current = null;
    };
  }, []);

  return <canvas ref={canvas} className={className} style={style} role="img" aria-label={label} />;
}
