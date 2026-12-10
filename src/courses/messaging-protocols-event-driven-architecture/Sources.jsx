import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/messaging-protocols-event-driven-architecture-course-plan.md?raw';

const catalogue = plan.slice(plan.indexOf('## Sources\n'), plan.indexOf('## Outline\n'));

const exercise = `### Reproduce two failure cases

From the repository root, run the course’s deterministic Node exercise:

\`\`\`sh
node src/courses/messaging-protocols-event-driven-architecture/replay.mjs
\`\`\`

The first pair shows one lost acknowledgement, five total delivery attempts across four messages and the committed effect counts with and without an inbox. The second pair applies the same six-hour outage at 1,000 kbit/s and 150 kbit/s. Compare spare rate and drain time. The model assumes constant load and payload-only service. No broker installation or external network connection is required.

### Models and media

The figures and interactive models are original course illustrations. Observations and failure scenarios use synthetic data from Saltmarsh Bay. The [lesson reference](#course/messaging-protocols-event-driven-architecture/reference) lists notation and the assumptions for the capacity formulas.`;

export default function Sources() {
  return <SourceDocuments heading="Course sources"
    description="Find the specifications behind the lessons, the coverage map and a repeatable failure exercise."
    richMarkdown
    documents={[[ 'Specifications and coverage', catalogue ], ['Repeat the failure checks', exercise]]} />;
}
