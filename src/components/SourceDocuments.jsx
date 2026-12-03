import React, { lazy, Suspense } from 'react';
import { ChevronDown, Compass } from 'lucide-react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const LessonMarkdown = lazy(() => import('./lesson/LessonMarkdown.jsx'));

export default function SourceDocuments({ heading, description, documents, richMarkdown = false }) {
  return (
    <>
      <div className="lesson-breadcrumb"><Compass size={15} /> Sources</div>
      <header className="page-heading">
        <h1>{heading}</h1>
        {description && <p>{description}</p>}
      </header>
      {documents.map(([title, document]) => (
        <details className="source-document" key={title}>
          <summary>{title}<ChevronDown size={18} /></summary>
          <div className="markdown">
            {richMarkdown ? (
              <Suspense fallback={null}><LessonMarkdown text={document} /></Suspense>
            ) : (
              <Markdown remarkPlugins={[remarkGfm]} components={{ h1: 'h2' }}>{document}</Markdown>
            )}
          </div>
        </details>
      ))}
    </>
  );
}
