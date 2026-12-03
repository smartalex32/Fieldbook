import React, { createContext, lazy, Suspense, useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

const LessonEquation = lazy(() => import('./LessonEquation.jsx'));
const GlossaryContext = createContext(null);
const mathPattern = /\\\(([\s\S]+?)\\\)|\\\[([\s\S]+?)\\\]/g;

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
  const { trigger, entry } = active;

  useLayoutEffect(() => {
    const popup = tooltip.current;
    const viewport = window.visualViewport;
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
      popup.style.visibility = anchor.bottom < viewportTop || anchor.top > viewportBottom ? 'hidden' : 'visible';
    }
    position();
    window.addEventListener('resize', position);
    window.addEventListener('scroll', position, true);
    viewport?.addEventListener('resize', position);
    viewport?.addEventListener('scroll', position);
    return () => {
      window.removeEventListener('resize', position);
      window.removeEventListener('scroll', position, true);
      viewport?.removeEventListener('resize', position);
      viewport?.removeEventListener('scroll', position);
    };
  }, [trigger]);

  useEffect(() => {
    function dismissOutside(event) {
      if (!trigger.contains(event.target) && !tooltip.current?.contains(event.target)) close();
    }
    function dismissWithKeyboard(event) {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      close();
      trigger.focus({ preventScroll: true });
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
      <span><LessonText definitions={false}>{entry.definition}</LessonText></span>
    </div>,
    document.body,
  );
}

export function LessonTextProvider({ glossary, children }) {
  const lookup = useMemo(() => makeGlossary(glossary ?? []), [glossary]);
  const [active, setActive] = useState(null);
  const tooltipId = useId();
  const value = { lookup, activeId: active?.id, tooltipId, setActive };
  return (
    <GlossaryContext.Provider value={value}>
      {children}
      {active && <DefinitionTooltip id={tooltipId} active={active} close={() => setActive(null)} />}
    </GlossaryContext.Provider>
  );
}

function DefinitionTerm({ entry, children }) {
  const id = useId();
  const { activeId, tooltipId, setActive } = useContext(GlossaryContext);
  const expanded = activeId === id;
  function toggle(event) {
    event.preventDefault();
    event.stopPropagation();
    const trigger = event.currentTarget;
    setActive(current => current?.id === id ? null : { id, trigger, entry });
  }
  return (
    <button type="button" className="definition-term" aria-expanded={expanded}
            aria-describedby={expanded ? tooltipId : undefined} onClick={toggle}>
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
    const result = [];
    let end = 0;
    for (const match of children.matchAll(mathPattern)) {
      addDefinitions(children.slice(end, match.index), lookup, result, end);
      const displayMode = match[2] !== undefined;
      result.push(
        <Suspense key={'math-' + match.index} fallback={null}>
          <LessonEquation math={match[1] ?? match[2]} displayMode={displayMode} />
        </Suspense>,
      );
      end = match.index + match[0].length;
    }
    addDefinitions(children.slice(end), lookup, result, end);
    return result;
  }, [children, lookup]);
}
