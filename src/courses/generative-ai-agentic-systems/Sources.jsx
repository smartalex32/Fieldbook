import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/generative-ai-agentic-systems-course-plan.md?raw';
import run from './examples/run.md?raw';
import assistant from './examples/assistant.js?raw';
import mcp from './examples/mcp.py?raw';
import corpus from './examples/corpus.js?raw';
import assistantFile from './examples/assistant.js?url&no-inline';
import mcpFile from './examples/mcp.py?url&no-inline';
import corpusFile from './examples/corpus.js?url&no-inline';

export default function Sources() {
  return <>
    <SourceDocuments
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
    />
    <div className="markdown">
      <h2>Download the examples</h2>
      <p>Save the three files together. From that directory run <code>node assistant.js</code> and <code>python3 mcp.py</code>.</p>
      <ul>
        <li><a href={assistantFile} download="assistant.js">Download the JavaScript assistant</a></li>
        <li><a href={corpusFile} download="corpus.js">Download the fixture corpus</a></li>
        <li><a href={mcpFile} download="mcp.py">Download the Python MCP simulation</a></li>
      </ul>
    </div>
  </>;
}
