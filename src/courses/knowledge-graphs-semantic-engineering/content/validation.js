import { sources } from './sources.js';

export const validation = [
  {
    id: 'release-gate',
    title: 'Ask what the release record must contain',
    summary: 'Turn a station release requirement into a check on a named set of records.',
    minutes: 5,
    intro: true,
    prerequisites: ['open-world-assumptions', 'provenance-time'],
    markdown: true,
    figureAfter: 'Write the requirement as a check on a snapshot',
    conceptFigures: { 'Specify the records and the rule': 'nothing-selected' },
    intuition: 'Before a flight, a crew member ticks off a list. An empty box does not prove that something is broken. It means the plane does not leave yet.\n\nThe archive can accept a draft pump record with no serial number. A field release needs enough information for the technician to identify the installed equipment.',
    concepts: [
      {
        title: 'Write the requirement as a check on a snapshot',
        text: 'A snapshot is the graph as supplied for a particular check or stored version. Validation checks whether a snapshot meets stated conditions.\n\nIn this case the release asks for at least one serial value for Pump17. The check fails for an empty submitted list. It says what needs to be fixed for release and leaves the serial of the physical equipment unknown.',
      },
      {
        title: 'Specify the records and the rule',
        text: 'A focus node is the record being checked. A constraint is the condition it must satisfy. Specify how focus nodes are selected and which graph is checked.\n\nIf a file supplies no matching focus nodes, the rule passes because there was nothing to test. This is called passing vacuously. For a release, count the selected records and test that expected equipment is actually covered.',
      },
    ],
    questions: [],
    sources: [sources.shacl],
  },
  {
    id: 'shacl-validation',
    title: 'Validate a snapshot with SHACL',
    summary: 'Write a Shapes Constraint Language rule for Pump17 and identify the reason for a failure.',
    outcome: 'Read a validation report, correct an incomplete export from evidence and rerun the same rule.',
    minutes: 19,
    prerequisites: ['release-gate', 'rdf-triples'],
    markdown: true,
    lab: 'check-the-serial',
    labPrompt: 'Try the four entries for the serial and read which condition fails. For Two strings, switch on Allow at most one serial. Then choose By class Pump and take the subclass link out of the file.',
    figureAfter: 'Target a known node',
    conceptFigures: { 'Count distinct values and check their types': 'four-serials', 'Read and preserve the validation report': 'report-points-back' },
    intuition: 'A post office clerk holds a parcel form against a template: is there an address, and is it readable? The clerk names the box to fill in.\n\nThe release reviewer needs one concrete result that identifies the record and missing property. The graph file and release policy can be checked separately.',
    concepts: [
      {
        title: 'Target a known node',
        text: 'Shapes Constraint Language (SHACL) checks a Resource Description Framework (RDF) data graph against conditions in a shapes graph.\n\nA node shape describes checks for its focus nodes. `sh:targetNode` explicitly selects Pump17. A property shape follows a path from that focus node. Here the path is `st:serialNumber`.\n\nA class target has its own rules for selecting instances, including subclass relationships present in the data graph. An explicit target keeps this exercise independent of how a Component query is answered.',
      },
      {
        title: 'Count distinct values and check their types',
        text: '`sh:minCount 1` requires at least one value. `sh:datatype xsd:string` requires each present value to be a string in the XML Schema datatype vocabulary. These are separate checks.\n\nA missing value fails the count condition. An integer can meet the count and still fail the datatype condition.\n\nAdd a maximum count if one value is the policy. A closed shape using `sh:closed` can also reject undeclared predicates, with explicit exceptions if appropriate. Missing-value checks work with ordinary open shapes.',
      },
      {
        title: 'Read and preserve the validation report',
        text: 'A report records conformance and any results. Read the focus node, path and constraint component to find the cause.\n\nKeep the data and shapes versions with the report. Fill the missing value from an authoritative source and validate again. Conformance in this exercise covers the stated serial conditions. The result gives no independent evidence that a string correctly identifies the installed pump.',
      },
    ],
    examples: [{
      title: 'Run a minimum-count check',
      text: `~~~turtle
@prefix st: <https://station.example/id/> .
@prefix sh: <http://www.w3.org/ns/shacl#> .
@prefix xsd: <http://www.w3.org/2001/XMLSchema#> .
st:PumpReleaseShape a sh:NodeShape ;
    sh:targetNode st:Pump17 ;
    sh:property [
        sh:path st:serialNumber ;
        sh:minCount 1 ;
        sh:datatype xsd:string
    ] .
~~~

Apply the shape to a snapshot with no serial. The report has one result for Pump17 at the serialNumber path and identifies the minimum-count component. Add the triple \`st:Pump17 st:serialNumber "P-017" .\` from the synthetic inspection record. The new snapshot conforms. Apache Jena can run this example with \`shacl validate --shapes release-shape.ttl --data station.ttl\`. Open the [runnable examples](#course/knowledge-graphs-semantic-engineering/sources) for both input files and the repair.`,
    }],
    questions: [
      { prompt: 'Instead of a string, the only serial value is the integer 17. What does the given shape report?', answer: 'The minimum count passes because a value exists. The datatype check fails because 17 is an integer in this Turtle file. Correct the representation from the source.' },
      { prompt: 'Two different string serials occur. Do these two constraints raise a violation?', answer: 'They conform because the count is at least one and both values are strings. If the release requires exactly one string, also set the maximum count to one and verify which value is supported.' },
    ],
    sources: [sources.shacl, sources.targets, sources.jena],
  },
  {
    id: 'compare-three-views',
    figureAfter: 'Explain the effect of one changed premise',
    lab: 'three-results',
    conceptFigures: { 'Write each tool’s question down': 'three-questions', 'Keep an evidence ledger': 'claim-against-source' },
    labPrompt: 'Clear Pump is a subclass of Component and see which of the three results changes. Put it back, then add the serial and look again.',
    labModelNote: 'The query row stays at 0 in every state, because none of these facts says directly that Pump17 is a Component.',
    title: 'Read query, inference and validation results together',
    summary: 'Investigate three results about one equipment record without confusing their inputs or claims.',
    outcome: 'Distinguish a stored-only query result, a derived type and a release validation report.',
    minutes: 15,
    prerequisites: ['shacl-validation', 'rdfs-inference', 'sparql-queries'],
    markdown: true,
    intuition: 'Ask a librarian “Is this book on the shelf?”, “Does it count as non-fiction under our rules?” and “Is its card filled in?” You get three answers about one book, and all can be right.\n\nThe type query has no Component row, a classifier calls Pump17 a component, and the release report flags a missing serial. The three tools can all be behaving as designed.',
    concepts: [
      {
        title: 'Write each tool’s question down',
        text: 'SPARQL (SPARQL Protocol and RDF Query Language) can match the asserted statements in a Resource Description Framework (RDF) graph. An entailment check asks what follows from those facts under selected rules.\n\nShapes Constraint Language (SHACL) asks whether focus nodes satisfy the stated conditions on the supplied graph.\n\nWrite the snapshot, rules and focus policy alongside the results. To expose an inference in a query, supply a view with the inferred facts or express the required path.',
      },
      {
        title: 'Explain the effect of one changed premise',
        text: 'Remove Pump → Component and rerun the subclass rule from the earlier lesson. Pump17 still belongs to CirculationPump and Pump. The Component answer disappears because the only route to Component is gone.\n\nThe explicit SHACL target still checks Pump17. Add a conforming serial and the release rule passes, while the asserted type query still has zero Component rows.',
      },
      {
        title: 'Keep an evidence ledger',
        text: 'Store the matched row, inferred statement and validation result with the inputs that produced each one.\n\nCheck downstream uses separately. A report may be well linked and a graph may conform to the serial rule. A draft answer quoting the wrong amount would still fail a claim-support check. That check compares the answer with retrieved source evidence.',
      },
    ],
    examples: [{
      title: 'Predict the outputs for three snapshots',
      text: `The shape explicitly targets Pump17. The derived column uses only type propagation through the listed subclass links.

| Snapshot | Stored Component matches | Derived view matches | Serial violations |
| --- | ---: | ---: | ---: |
| Original | 0 | 1 | 1 |
| Remove Pump → Component | 0 | 0 | 1 |
| Restore link and add string serial | 0 | 1 | 0 |

The shape still sees the same target after removing the subclass link. In this case a change to a class path affects only the derived type query.`,
    }],
    questions: [
      { prompt: 'Can you conclude there are no physical components when the stored Component pattern returns zero rows?', answer: 'The query only shows that the asserted graph contains no matching type statements. Under the original subclass premises, Pump17 is an inferred Component.' },
      { prompt: 'If a release operator switches to an asserted graph, does the explicit serial target disappear?', answer: 'Pump17 is named in the shape, so it remains a focus node. The checker still reports the minimum-count failure when the supplied graph has no serial.' },
    ],
    sources: [sources.sparql, sources.entailment, sources.rdfs, sources.targets],
  },
];
