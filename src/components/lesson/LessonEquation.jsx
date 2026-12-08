import React, { memo, useContext, useMemo } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import { EquationScopeContext, LessonText, useDefinitionTrigger } from './LessonText.jsx';
import { equationTerms } from './equation-notation.js';

function EquationLegend({ terms }) {
  if (!terms.length) return <span>This expression uses numbers and mathematical operators.</span>;
  return (
    <dl className="equation-legend">
      {terms.map(({ id, symbol, explanation }) => (
        <div key={id}>
          <dt><math dangerouslySetInnerHTML={{ __html: symbol }} /></dt>
          <dd>{explanation ? <LessonText definitions={false}>{explanation}</LessonText>
            : 'Definition unavailable.'}</dd>
        </div>
      ))}
    </dl>
  );
}

export default memo(function LessonEquation({ math, displayMode, source, offset, interactive = true }) {
  const scope = useContext(EquationScopeContext);
  const { available, glossary, expanded, descriptionId, toggle } = useDefinitionTrigger();
  const html = useMemo(() => katex.renderToString(math, { displayMode, throwOnError: false }),
    [math, displayMode]);
  const className = displayMode ? 'lesson-equation equation-display' : 'lesson-equation';

  if (!available || !interactive) {
    return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />;
  }

  function openLegend(event) {
    const expression = event.currentTarget.querySelector('math');
    const terms = expanded || !expression ? [] : equationTerms(expression, { ...scope, source, offset, glossary });
    toggle(event, { label: 'Equation terms', content: <EquationLegend terms={terms} /> });
  }

  return (
    <button type="button" className={className + ' equation-trigger'} aria-expanded={expanded}
      aria-describedby={descriptionId} onClick={openLegend}>
      <span className="visually-hidden">Show equation terms</span>
      <span dangerouslySetInnerHTML={{ __html: html }} />
    </button>
  );
});
