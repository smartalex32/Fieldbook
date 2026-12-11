import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/knowledge-graphs-semantic-engineering-course-plan.md?raw';
import examples from './examples/run-examples.md?raw';
import packet from './examples/capstone-packet.md?raw';
import station from './examples/station.ttl?raw';
import shape from './examples/release-shape.ttl?raw';
import repair from './examples/serial-repair.ttl?raw';
import components from './examples/components.rq?raw';
import evidence from './examples/test-evidence.rq?raw';
import superclasses from './examples/superclasses.rq?raw';
import cypher from './examples/station.cypher?raw';
import python from './examples/verify.py?raw';
import learning from './examples/learn-offset.py?raw';
import { documents, relevantPassages } from './labs/retrieval-model.js';

const contents = [
  ['station.ttl', 'turtle', station],
  ['release-shape.ttl', 'turtle', shape],
  ['serial-repair.ttl', 'turtle', repair],
  ['components.rq', 'sparql', components],
  ['test-evidence.rq', 'sparql', evidence],
  ['superclasses.rq', 'sparql', superclasses],
  ['station.cypher', 'cypher', cypher],
  ['verify.py', 'python', python],
  ['learn-offset.py', 'python', learning],
];

const retrievalPool = [
  '| ID | Passage key | Text | Judgment | Lexical count | Vector |',
  '| --- | --- | --- | --- | ---: | --- |',
  ...documents.map(doc => '| ' + [
    doc.id, doc.passageKey, doc.passage, relevantPassages.includes(doc.id) ? 'Relevant' : 'Irrelevant',
    doc.lexical, '(' + doc.vector.join(', ') + ')',
  ].join(' | ') + ' |'),
].join('\n');

export default function Sources() {
  return <SourceDocuments heading="Knowledge graph sources"
    description="Find the sources behind the station case and repeat the query and validation checks with the supplied files."
    documents={[
      ['References and lesson coverage', plan.slice(plan.indexOf('| Source | Supports |'), plan.indexOf('## Outline'))],
      ['Capstone evidence packet', packet + '\n' + retrievalPool],
      ['Run the station examples', examples + contents.map(([name, language, code]) =>
        '\n\n### ' + name + '\n\n~~~' + language + '\n' + code.trimEnd() + '\n~~~').join('')],
    ]} />;
}
