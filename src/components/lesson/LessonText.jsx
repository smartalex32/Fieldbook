import React, { createContext, lazy, Suspense, useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { lessonTextParts } from './lesson-text-parts.js';

const LessonEquation = lazy(() => import('./LessonEquation.jsx'));
const GlossaryContext = createContext(null);
export const EquationScopeContext = createContext(null);

function makeGlossary(entries) {
  const names = new Map();
  for (const [aliases, definition] of entries) {
    for (const alias of aliases) {
      const caseSensitive = /^[A-Z][A-Z0-9]{0,2}$/.test(alias);
      names.set(alias.toLowerCase(), { alias, label: aliases[0], definition, caseSensitive });
    }
  }
  const alternatives = [...names.keys()].sort((a, b) => b.length - a.length)
    .map(name => name.replace(/[.*+?^$(){}|[\]\\]/g, '\\$&')).join('|');
  const pattern = alternatives && new RegExp(
    '(?<![\\p{L}\\p{N}_])(?:' + alternatives + ')(?![\\p{L}\\p{N}_])', 'giu',
  );
  return { names, pattern };
}

const emptyGlossary = makeGlossary([]);

function DefinitionTooltip({ id, active, close }) {
  const tooltip = useRef(null);
  const { trigger, entry, keyboard } = active;

  useLayoutEffect(() => {
    const popup = tooltip.current;
    const viewport = window.visualViewport;
    const intentEvents = ['keydown', 'pointerdown', 'touchmove', 'wheel'];
    let keepTriggerVisible = keyboard;

    function stopTrackingFocus() {
      keepTriggerVisible = false;
    }

    function position() {
      const anchor = trigger.getBoundingClientRect();
      const width = viewport?.width ?? document.documentElement.clientWidth;
      const height = viewport?.height ?? window.innerHeight;
      const viewportLeft = viewport?.offsetLeft ?? 0;
      const viewportTop = viewport?.offsetTop ?? 0;
      const inset = 10;
      const gap = 8;
      popup.style.maxWidth = Math.min(320, width - 2 * inset) + 'px';
      popup.style.maxHeight = Math.floor(height * 0.6) + 'px';
      const left = Math.max(viewportLeft + inset,
        Math.min(anchor.left, viewportLeft + width - popup.offsetWidth - inset));
      const below = anchor.bottom + gap;
      const above = anchor.top - gap - popup.offsetHeight;
      const viewportBottom = viewportTop + height;
      const preferAbove = below + popup.offsetHeight + inset > viewportBottom
        && anchor.top - viewportTop > viewportBottom - anchor.bottom;
      const top = Math.max(viewportTop + inset,
        Math.min(preferAbove ? above : below, viewportBottom - popup.offsetHeight - inset));
      popup.style.left = left + 'px';
      popup.style.top = top + 'px';
      popup.style.visibility = !trigger.getClientRects().length
        || anchor.bottom < viewportTop || anchor.top > viewportBottom ? 'hidden' : 'visible';
    }
    function positionAfterLayout() {
      // Lazy lesson content can move the focused term as its definition opens.
      if (keepTriggerVisible && document.activeElement === trigger) {
        trigger.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
      }
      position();
    }

    const observer = new ResizeObserver(positionAfterLayout);
    observer.observe(trigger.closest('main') ?? trigger);
    positionAfterLayout();
    window.addEventListener('resize', position);
    window.addEventListener('scroll', position, true);
    viewport?.addEventListener('resize', position);
    viewport?.addEventListener('scroll', position);
    for (const event of intentEvents) window.addEventListener(event, stopTrackingFocus, { passive: true, capture: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', position);
      window.removeEventListener('scroll', position, true);
      viewport?.removeEventListener('resize', position);
      viewport?.removeEventListener('scroll', position);
      for (const event of intentEvents) window.removeEventListener(event, stopTrackingFocus, true);
    };
  }, [trigger, keyboard]);

  useEffect(() => {
    function dismissOutside(event) {
      if (!trigger.contains(event.target) && !tooltip.current?.contains(event.target)) close();
    }
    function dismissWithKeyboard(event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        close();
        trigger.focus({ preventScroll: true });
      }
      const popup = tooltip.current;
      if (event.target !== trigger || popup.scrollHeight <= popup.clientHeight) return;
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        popup.scrollTop += event.key === 'ArrowDown' ? 36 : -36;
      }
    }
    document.addEventListener('click', dismissOutside);
    document.addEventListener('keydown', dismissWithKeyboard);
    return () => {
      document.removeEventListener('click', dismissOutside);
      document.removeEventListener('keydown', dismissWithKeyboard);
    };
  }, [trigger, close]);

  return createPortal(
    <div ref={tooltip} id={id} role="tooltip" className="definition-tooltip">
      <strong>{entry.label}</strong>
      {entry.content ?? <span><LessonText definitions={false}>{entry.definition}</LessonText></span>}
    </div>,
    document.body,
  );
}

export function EquationScope({ lesson, children }) {
  const scope = useMemo(() => lesson && {
    notation: lesson.equationNotation,
    sources: [
      lesson.summary, lesson.intuition, lesson.outcome,
      ...lesson.concepts.flatMap(({ title, text, derivation, details }) => [title, text, derivation, details]),
      ...(lesson.examples ?? []).map(example => example.text),
      lesson.applications, lesson.takeaways, lesson.labModelNote,
    ].filter(Boolean),
  }, [lesson]);
  return lesson ? <EquationScopeContext.Provider value={scope}>{children}</EquationScopeContext.Provider> : children;
}

export function LessonTextProvider({ glossary, notationGlossary = glossary, lesson, children }) {
  const lookup = useMemo(() => makeGlossary(glossary ?? []), [glossary]);
  const [active, setActive] = useState(null);
  const tooltipId = useId();
  const value = { lookup, notationGlossary, activeId: active?.id, tooltipId, setActive };
  return (
    <GlossaryContext.Provider value={value}>
      <EquationScope lesson={lesson}>{children}</EquationScope>
      {active && <DefinitionTooltip id={tooltipId} active={active} close={() => setActive(null)} />}
    </GlossaryContext.Provider>
  );
}

export function useDefinitionTrigger() {
  const id = useId();
  const context = useContext(GlossaryContext);
  const expanded = context?.activeId === id;
  function toggle(event, entry) {
    event.preventDefault();
    event.stopPropagation();
    context.setActive(expanded ? null : { id, trigger: event.currentTarget, entry, keyboard: event.detail === 0 });
  }
  return {
    available: Boolean(context),
    glossary: context?.notationGlossary,
    expanded,
    descriptionId: expanded ? context.tooltipId : undefined,
    toggle,
  };
}

function DefinitionTerm({ entry, children }) {
  const { expanded, descriptionId, toggle } = useDefinitionTrigger();
  return (
    <button type="button" className="definition-term" aria-expanded={expanded}
            aria-describedby={descriptionId} onClick={event => toggle(event, entry)}>
      {children}
    </button>
  );
}

function addDefinitions(value, { names, pattern }, result, offset) {
  let end = 0;
  if (pattern) {
    for (const match of value.matchAll(pattern)) {
      const entry = names.get(match[0].toLowerCase());
      if (!entry || (entry.caseSensitive && match[0] !== entry.alias)) continue;
      result.push(value.slice(end, match.index));
      result.push(<DefinitionTerm key={offset + match.index} entry={entry}>{match[0]}</DefinitionTerm>);
      end = match.index + match[0].length;
    }
  }
  result.push(value.slice(end));
}

export function LessonText({ children, definitions = true }) {
  const context = useContext(GlossaryContext);
  const lookup = (definitions && context?.lookup) || emptyGlossary;
  return useMemo(() => {
    function render(parts) {
      const result = [];
      for (const { type, value, parts: inner, displayMode, offset } of parts) {
        const key = type + '-' + offset;
        if (type === 'text') addDefinitions(value, lookup, result, offset);
        else if (type === 'code') result.push(<code key={key} className="lesson-code">{value}</code>);
        else if (type === 'strong') result.push(<strong key={key}>{render(inner)}</strong>);
        else result.push(
          <Suspense key={key} fallback={null}>
            <LessonEquation math={value} displayMode={displayMode}
              source={children} offset={offset} interactive={definitions} />
          </Suspense>,
        );
      }
      return result;
    }
    return render(lessonTextParts(children));
  }, [children, definitions, lookup]);
}
