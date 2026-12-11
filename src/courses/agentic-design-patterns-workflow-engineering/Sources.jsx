import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/agentic-design-patterns-workflow-engineering-course-plan.md?raw';
import reviewExample from './examples/review.ts?raw';
import recoveryExample from './examples/recover.py?raw';
import reviewFile from './examples/review.ts?url&no-inline';
import recoveryFile from './examples/recover.py?url&no-inline';

const learnerPlan = plan.replace(/^# [^\n]*\n\n/, '')
  .replace(/\[([^\]]+)\]\((?:\.\.\/|batch-16\/)[^)]+\)/g, '$1');

export default function Sources() {
  return <>
    <SourceDocuments
      heading="Agentic Design Patterns & Workflow Engineering sources"
      description="Read the curriculum references and run the self-contained examples on a local machine."
      documents={[
        ['Curriculum and verification', learnerPlan],
        ['TypeScript · Review a candidate', '```ts\n' + reviewExample + '\n```'],
        ['Python · Recover a fixture write', '```python\n' + recoveryExample + '\n```'],
      ]}
      richMarkdown
    />
    <div className="markdown">
      <h2>Run the examples</h2>
      <p>Download each example. Run <code>node review.ts</code> with Node.js 24 or later and <code>python3 recover.py</code> with Python 3. Both examples use synthetic records in one process and require no accounts or network access.</p>
      <ul>
        <li><a href={reviewFile} download="review.ts">Download the TypeScript review example</a></li>
        <li><a href={recoveryFile} download="recover.py">Download the Python recovery example</a></li>
      </ul>
    </div>
  </>;
}
