import React, { useLayoutEffect, useRef } from 'react';

// Draw on invalidation at rest. Only animate while this chart is visible.
export default function LabCanvas({ active, draw, animate, animateWithReducedMotion = false, label }) {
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
    let width = 0;
    let height = 0;
    let visible = false;
    let frame = null;
    let previousTime = null;
    let elapsed = 0;
    let dirty = true;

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
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        ctx.clearRect(0, 0, width, height);
        options.draw(ctx, width, height, elapsed, motion.matches);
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

    invalidate.current = schedule;
    const resize = new ResizeObserver(([{ contentRect }]) => {
      ({ width, height } = contentRect);
      schedule();
    });
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    });
    resize.observe(element);
    intersection.observe(element);
    document.addEventListener('visibilitychange', schedule);
    motion.addEventListener('change', schedule);
    return () => {
      if (frame !== null) cancelAnimationFrame(frame);
      resize.disconnect();
      intersection.disconnect();
      document.removeEventListener('visibilitychange', schedule);
      motion.removeEventListener('change', schedule);
      invalidate.current = null;
    };
  }, []);

  return <canvas ref={canvas} className="landing-lab-canvas" role="img" aria-label={label} />;
}
