import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/knowledge-graphs-semantic-engineering-course-plan.md?raw';
import examples from './examples/run-examples.md?raw';
import station from './examples/station.ttl?raw';
import shape from './examples/release-shape.ttl?raw';
import repair from './examples/serial-repair.ttl?raw';
import components from './examples/components.rq?raw';
import evidence from './examples/test-evidence.rq?raw';
import superclasses from './examples/superclasses.rq?raw';
import cypher from './examples/station.cypher?raw';
import python from './examples/verify.py?raw';

const contents = [
  ['station.ttl', 'turtle', station],
  ['release-shape.ttl', 'turtle', shape],
  ['serial-repair.ttl', 'turtle', repair],
  ['components.rq', 'sparql', components],
  ['test-evidence.rq', 'sparql', evidence],
  ['superclasses.rq', 'sparql', superclasses],
  ['station.cypher', 'cypher', cypher],
  ['verify.py', 'python', python],
];

export default function Sources() {
  return <SourceDocuments heading="Knowledge graph sources"
    description="Find the sources behind the station case and repeat the query and validation checks with the supplied files."
    documents={[
      ['References and lesson coverage', plan.slice(plan.indexOf('| Source | Supports |'), plan.indexOf('## Outline'))],
      ['Run the station examples', examples + contents.map(([name, language, code]) =>
        '\n\n### ' + name + '\n\n~~~' + language + '\n' + code.trimEnd() + '\n~~~').join('')],
    ]} />;
}
