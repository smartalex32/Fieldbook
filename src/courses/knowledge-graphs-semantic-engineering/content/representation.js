import { constructionCheck } from './assessments.js';
import { sources } from './sources.js';

export const representation = [
  {
    id: 'station-evidence',
    markdown: true,
    conceptFigures: { 'Give each thing its own record': 'three-records', 'Represent claims as a graph': 'table-and-graph' },
    figureAfter: 'Write what each link says',
    title: 'What evidence belongs together?',
    summary: 'Follow a station requirement to the equipment, runs and documents that address it.',
    minutes: 6,
    intro: true,
    intuition: 'Four people each hold one page of a story. To check the story, you need to know which page belongs to which. This course does that for the files of a small environmental station.\n\nThe station needs water flowing through its sampling loop. At review, one file states the minimum flow, a second lists the circulation pump and two more describe runs. How does a reviewer tell which file supports which decision?',
    concepts: [
      {
        title: 'Give each thing its own record',
        text: 'An entity is a thing we choose to describe. The physical pump, the flow requirement and the report are three entities. Give each a stable identifier, a name that stays the same, so a reader can tell a pump from a report about that pump.\n\nIn this invented case the pump is Pump17 and the flow requirement is R-17. The requirement calls for at least 0.40 litres per second at 12.0 volts with a clean filter.',
      },
      {
        title: 'Write what each link says',
        text: 'A relationship links two entities and states how they are connected. R-17 concerns Pump17. Pump17 has a test called Test17. Test17 has a report called Report17. This chain is an evidence path.\n\nA property supplies a value, such as a recorded flow or a report date. The same pump also has a simulated run, Sim17, in which a computer model predicted the flow. Keep the simulated and measured results on separate paths so a reviewer knows which kind of evidence each path supplies.',
      },
      {
        title: 'Represent claims as a graph',
        text: 'A graph describes entities as nodes, drawn as boxes, and relationships as edges, drawn as arrows. The edges in this course have a direction.\n\nIn a knowledge graph, identifiers and the meaning of each edge let a reader follow claims across records. The path to a report shows where to look. The report’s procedure, conditions and results determine what it supports.',
      },
    ],
    questions: [],
    sources: [sources.stanford],
  },
  {
    id: 'graph-data-models',
    lab: 'store-the-result',
    labPrompt: 'Three tests used the same pump and procedure. Choose where each result is stored, then find out how many results survive and how many a report can point to.',
    labModelNote: 'Flows are in litres per second. All three tests used Pump17 and Procedure1.',
    conceptFigures: { 'Attach values where they belong': 'labels-and-properties', 'Keep the picture and the data separate': 'two-layouts' },
    figureAfter: 'Use a node for a record others refer to',
    title: 'Choose a graph representation',
    summary: 'Decide which station details belong on nodes, edges or separate records.',
    outcome: 'Describe the same test trace as nodes, typed edges and values, and preserve repeated tests.',
    minutes: 13,
    prerequisites: ['station-evidence'],
    knowledgeCheck: constructionCheck,
    markdown: true,
    intuition: 'Pump17 has two test runs from the same procedure. A single line between the pump and procedure cannot show which result the reviewer should cite.',
    relevance: 'Optional refresher · [Graph kinds](#course/graph-theory-network-science/graph-kinds). Further study · [Requirements and traceability](#course/digital-engineering-mbse/requirements-and-traceability).',
    concepts: [
      {
        title: 'Attach values where they belong',
        text: 'A labelled property graph gives nodes labels, gives each directed relationship a type, and allows key–value properties on both. A key–value property is a name with its value, such as flow and 0.43.\n\nGive Pump17 the label `Component` and the property `id: "Pump17"`. A `HAS_TEST` edge leads to Test17, labelled `TestRun`. Store the result on Test17.\n\nWhen a property concerns the link itself, such as the date a reviewer accepted the association, the property can live on that edge.',
      },
      {
        title: 'Use a node for a record others refer to',
        text: 'Test17 and a repeat test can share the same pump and procedure. Use a distinct node for each occurrence because each run has a date, a result and its own evidence.\n\nThe same question comes up for a link. Suppose you want to remember which document says that R-17 concerns Pump17. You can write that source on the edge. Some graph formats have no room for values on a link. There you give the claim its own record, with links to both ends and to its source. The figure compares the two.\n\nA report revision also deserves its own identifier when reviews need to cite exactly what they read. Graph paths can then cross these records without relying on a copied name or a test result embedded in a filename.',
      },
      {
        title: 'Keep the picture and the data separate',
        text: 'Graph visualisation libraries such as Cytoscape.js take lists of nodes and edges and compute positions to place them on screen. Provide edge types in the graph and in an accompanying list. The distance between two drawn nodes depends on the layout. Use the recorded relationships to answer engineering questions.',
      },
    ],
    examples: [{
      title: 'Keep simulation and test evidence distinct',
      text: 'Add the path R-17 → Pump17 → Test17 → Report17. Attach the measured 0.43 litres per second to Test17. Add a second branch Pump17 → Sim17 → Model17 and attach the predicted 0.46 litres per second to Sim17. Both branches concern the same pump. To find the measured result, select the test link, then read the result on the run and the report that describes it.',
    }],
    questions: [
      { prompt: 'A repeat of Test17 reports 0.39 litres per second. Where should that result go?', answer: 'Create a second test-run node with its own identifier and a link from Pump17. Attach 0.39 litres per second to that run. The reviewer can now inspect both runs and their conditions.' },
      { prompt: 'Two test nodes appear next to each other in a visualisation. What establishes that both used Pump17?', answer: 'Find the edges that connect the two runs to Pump17. Visual proximity comes from the layout and carries meaning only when the visual specifies it.' },
    ],
    takeaways: 'Give a run its own node when later claims or documents need to refer to the occurrence. Give test and simulation links distinct meanings.',
    sources: [sources.stanford, sources.cypher, sources.cytoscape, sources.models],
  },
  {
    id: 'stable-identifiers',
    title: 'Give records stable names',
    summary: 'Keep station records identifiable across label changes, revisions and imports.',
    minutes: 5,
    intro: true,
    prerequisites: ['graph-data-models'],
    markdown: true,
    figureAfter: 'Separate names from identifiers',
    conceptFigures: { 'Make identifier scope explicit': 'prefix-expands' },
    intuition: 'People change their names, but their customer number at the bank still leads to the same person. Equipment needs the same kind of number.\n\nAt the station, the label “Main loop pump” changes to “Sampling loop pump”. The pump still has the same maintenance history and test records.',
    concepts: [
      {
        title: 'Separate names from identifiers',
        text: 'A display name is written for people and can change. An identifier is a value used to refer to the same thing over time.\n\nUse a distinct identifier for a new pump and preserve the old one when keeping historical records. A report can have a stable family identifier and separate identifiers for each revision.',
      },
      {
        title: 'Make identifier scope explicit',
        text: 'A namespace is a set of names that one owner controls, such as all names that begin with the station’s address. An Internationalized Resource Identifier (IRI) is a globally scoped identifier that can name a thing or a relationship. The example IRI `https://station.example/id/Pump17` names the pump in this course’s example files. It looks like a web address, but its job is to be a name. A second file can use the same IRI without copying the pump’s label.\n\nA compact prefix is a declared abbreviation. With `st:` bound to `https://station.example/id/`, `st:Pump17` expands to the same IRI. This example uses a reserved domain for teaching.',
      },
    ],
    questions: [],
    sources: [sources.rdf, sources.turtle],
  },
  {
    id: 'rdf-triples',
    lab: 'file-to-graph',
    labPrompt: 'Move Lines read one step at a time and watch each line become an arrow. The sixth line repeats the first. Then put Test17 in quotes and look for the path to Report17.',
    figureAfter: 'Read an ordered statement',
    conceptFigures: { 'Distinguish a literal from a resource': 'literal-or-resource', 'Read the file format': 'turtle-shorthand' },
    title: 'Write station facts as triples',
    summary: 'Read and write Resource Description Framework statements and preserve the meaning of identifiers and literals.',
    outcome: 'Express a small station evidence path as triples in Turtle.',
    minutes: 15,
    prerequisites: ['graph-data-models', 'stable-identifiers'],
    markdown: true,
    intuition: 'The test spreadsheet and the engineering archive need to refer to the same pump in the same way. A compact text file can carry the statements from either system.',
    concepts: [
      {
        title: 'Read an ordered statement',
        text: 'The Resource Description Framework (RDF) represents data as triples. The subject is the thing described, the predicate names the relationship, and the object is the thing or value linked by it. Read `st:Pump17 st:hasTest st:Test17` as “Pump17 has test Test17”.\n\nThe predicate is an Internationalized Resource Identifier (IRI). Named subjects and named objects also use IRIs. RDF also permits blank nodes, which stand for something that has no name outside the current file. In this case, keep the reusable pump and run identifiers explicit.',
      },
      {
        title: 'Distinguish a literal from a resource',
        text: 'A literal is a value such as the string `"Pump17"`, a date or a decimal. A datatype names the value’s kind. The value `0.43` without quotes is a decimal number, a type defined in the XML Schema standard. The predicate `st:flowLitresPerSecond` declares what this number measures. A bare `0.43` does not encode a unit by itself.\n\nAdd language tags to human labels if a vocabulary needs several languages. Ordinary untagged strings and language-tagged strings are distinct RDF terms.',
      },
      {
        title: 'Read the file format',
        text: 'Turtle is a text format for RDF. Expand the prefixes to recover the IRIs. A full stop ends a statement. A semicolon lets the next predicate reuse the same subject.\n\nThe shorthand `a` means `rdf:type`, a relationship from an individual to a class. A class is a category of things.\n\nAn RDF graph is a set of triples. Adding an identical triple a second time leaves that set unchanged.',
      },
    ],
    examples: [{
      title: 'Encode one station trace',
      text: `~~~turtle
@prefix st: <https://station.example/id/> .

st:R17 st:concerns st:Pump17 .
st:Pump17 st:hasTest st:Test17 .
st:Test17 a st:TestRun ;
    st:flowLitresPerSecond 0.43 ;
    st:hasReport st:Report17 .
~~~

The readable key R-17 is written as st:R17 in this namespace. The value 0.43 describes Test17. The report is a separate entity. This file states five distinct triples. The example domain is a teaching namespace and can be parsed without fetching it.`,
    }],
    questions: [
      { prompt: 'Write one Turtle triple for the predicted flow of 0.46 litres per second from Sim17, using the declared st: prefix.', answer: '`st:Sim17 st:flowLitresPerSecond 0.46 .` The run is the subject. The predicate defines the unit and the object is the decimal value.' },
      { prompt: 'Can the object "Test17" take the place of st:Test17 in the evidence path?', answer: '`"Test17"` is a literal string. Use `st:Test17` as the object when later triples need to describe that same run as a subject.' },
    ],
    sources: [sources.rdf, sources.turtle],
  },
];
