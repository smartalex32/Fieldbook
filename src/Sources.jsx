import React from 'react';
import { ChevronDown, Compass } from 'lucide-react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import sourceAudit from '../docs/source-audit.md?raw';
import crosscheck from '../docs/curriculum-crosscheck.md?raw';

export default function Sources() {
  return (
    <>
      <div className="lesson-breadcrumb"><Compass size={15} /> Sources</div>
      <header className="page-heading"><h1>Course sources</h1><p>Trace the lessons to the coursebooks, answer keys, and public radar references.</p></header>
      {[['Source inventory', sourceAudit], ['Curriculum cross-check', crosscheck]].map(([title, document]) => (
        <details className="source-document" key={title}>
          <summary>{title}<ChevronDown size={18} /></summary>
          <div className="markdown"><Markdown remarkPlugins={[remarkGfm]} components={{ h1: "h2" }}>{document}</Markdown></div>
        </details>
      ))}
    </>
  );
}
