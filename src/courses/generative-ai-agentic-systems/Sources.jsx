import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/generative-ai-agentic-systems-course-plan.md?raw';
import run from './examples/run.md?raw';
import assistant from './examples/assistant.js?raw';
import mcp from './examples/mcp.py?raw';
import corpus from './examples/corpus.js?raw';

export default function Sources() {
  return <SourceDocuments
    heading="Generative AI & Agentic Systems sources"
    description="Follow the coverage map to the teaching references and reproduce the fictional bench examples."
    documents={[
      ['Curriculum, Coverage map and verification', plan.replace(/^# [^\n]*\n\n/, '')],
      ['Run the examples', run],
      ['JavaScript fixture corpus', '```js\n' + corpus + '\n```'],
      ['JavaScript inference adapters', '```js\n' + assistant + '\n```'],
      ['Python MCP message simulation', '```python\n' + mcp + '\n```'],
    ]}
    richMarkdown
  />;
}
