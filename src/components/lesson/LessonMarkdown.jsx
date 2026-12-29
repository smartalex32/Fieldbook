import React, { lazy, Suspense } from 'react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import { LessonText } from './LessonText.jsx';
import { revealFocusedTable } from '../lab/reveal-focused-table.js';
import { scrollHorizontally } from '../scroll-horizontal.js';

const LessonEquation = lazy(() => import('./LessonEquation.jsx'));
const literalTextElements = new Set(['a', 'code', 'pre']);

// Mark prose text after Markdown has parsed its structure. Code snippets and link
// labels retain their literal text and never contain interactive glossary buttons.
function markLessonText() {
  return (root, file) => {
    const source = String(file);
    function visit(node) {
      if (node.tagName === 'code' && node.properties.className?.includes('math-inline')) {
        // Standalone double-dollar equations are common in course manuscripts.
        const offset = node.position?.start.offset;
        if (offset !== undefined && source.startsWith('$$', offset)) {
          node.properties.className = ['language-math', 'math-display'];
        }
      }
      if (node.tagName === 'code' && node.properties.className?.includes('language-math')) {
        node.properties.equationSource = source;
      }
      if (node.tagName === 'pre' && node.children[0]?.properties?.className?.includes('language-math')) {
        visit(node.children[0]);
      }
      if (!node.children || literalTextElements.has(node.tagName)) return;

      node.children = node.children.map(child => {
        if (child.type === 'text' && child.value.trim()) {
          return {
            type: 'element', tagName: 'span', properties: { dataLessonText: true }, children: [child],
          };
        }
        visit(child);
        return child;
      });
    }
    visit(root);
  };
}

const components = {
  span({ node, children, ...props }) {
    if (node.properties.dataLessonText) return <LessonText>{children}</LessonText>;
    return <span {...props}>{children}</span>;
  },
  code({ node, className, children, ...props }) {
    if (node.properties.className?.includes('language-math')) {
      const displayMode = !node.properties.className.includes('math-inline');
      return (
        <Suspense fallback={<span hidden data-loading />}>
          <LessonEquation math={children.trim()} displayMode={displayMode}
            source={node.properties.equationSource} offset={node.position?.start.offset}
            interactive={node.properties.equationSource !== undefined} />
        </Suspense>
      );
    }
    return <code className={className} {...props}>{children}</code>;
  },
  pre({ node, children, ...props }) {
    if (node.children[0]?.properties?.className?.includes('language-math')) return children;
    return <pre tabIndex={0} {...props}>{children}</pre>;
  },
  table({ node, children, ...props }) {
    return (
      <div className="lesson-table" role="group" aria-label="Scrollable lesson table" tabIndex={0}
        onFocus={revealFocusedTable} onKeyDown={scrollHorizontally}>
        <table {...props}>{children}</table>
      </div>
    );
  },
};

export default function LessonMarkdown({ text }) {
  return (
    <div className="lesson-markdown">
      <Markdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[markLessonText]} components={components} skipHtml>
        {text}
      </Markdown>
    </div>
  );
}
