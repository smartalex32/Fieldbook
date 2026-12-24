import { sources } from './sources.js';

export const semantics = [
  {
    id: 'meaning-before-rules',
    title: 'What can the records tell us?',
    summary: 'Separate a recorded classification from a conclusion based on the station vocabulary.',
    minutes: 5,
    intro: true,
    markdown: true,
    figureAfter: 'State what the categories mean',
    conceptFigures: { 'Keep the premises available': 'premises-and-conclusion' },
    prerequisites: ['rdf-triples'],
    intuition: 'If a shop sells oranges, you expect to find them under fruit, even if the label only says “orange”. You know that every orange is a fruit. A computer has to be told.\n\nThe equipment file calls Pump17 a circulation pump. A reviewer asks to see all components. Should the pump appear even if no one entered the word “component” on its record?',
    concepts: [
      {
        title: 'State what the categories mean',
        text: 'The station can say that every circulation pump is a pump and every pump is a component. A taxonomy arranges categories from narrower to broader.\n\nAn ontology gives a shared account of the things in a domain and what their relationships imply. The team chooses the meanings by asking which records it wants to connect and which conclusions it is willing to draw.',
      },
      {
        title: 'Keep the premises available',
        text: 'An assertion is a statement entered into the graph. An inference is a conclusion supported by statements and a specified rule. A premise is a statement that a conclusion rests on.\n\nWhen the asserted pump classification and the two category links are available, the graph can support the conclusion that Pump17 is a component. Record the assertions and the rules behind a derived statement so someone can explain or recompute it later.',
      },
    ],
    questions: [],
    sources: [sources.rdfs, sources.owl],
  },
  {
    id: 'rdfs-inference',
    lab: 'construct-and-check',
    labPrompt: 'Move Passes of the rule from 0 to 2 and watch two dashed types appear. Then clear Pump is a subclass of Component and check which one remains.',
    figureAfter: 'Follow each subclass step',
    conceptFigures: { 'Follow the vocabulary for relationships': ['narrow-link', 'range-mistake'], 'Repeat until the graph stops growing': 'stale-copy' },
    title: 'Follow class membership into a wider group',
    summary: 'Work out the extra types and relationships implied by selected Resource Description Framework Schema rules.',
    outcome: 'Trace premises for a derived type and explain how domain and range affect classification.',
    minutes: 17,
    prerequisites: ['meaning-before-rules'],
    markdown: true,
    intuition: 'A new library member is entered under “student”. The rules say that every student is a member, and every member may borrow books. Nobody has to write “may borrow” on the card. Rules like these also work on a graph.\n\nA lookup of stored component types returns zero rows. The equipment vocabulary still places every circulation pump in the component category.',
    concepts: [
      {
        title: 'Follow each subclass step',
        text: 'Resource Description Framework Schema (RDFS) describes classes and properties. Every member of a subclass also belongs to its superclass, the wider class.\n\nGiven `Pump17 a CirculationPump` and `CirculationPump rdfs:subClassOf Pump`, infer that Pump17 is a Pump. If Pump is a subclass of Component, infer Component as well.\n\nEntailment means a statement must hold whenever the premises hold under the chosen semantics.',
      },
      {
        title: 'Follow the vocabulary for relationships',
        text: 'A subproperty is a narrower relationship. If `hasTest` is a subproperty of `hasEvidence`, a `hasTest` link also implies a `hasEvidence` link with the same ends.\n\nA domain describes the class a subject belongs to when it uses a property. A range describes the class its object belongs to. If the range of `hasTest` is `TestRun`, the statement `Pump17 hasTest Test17` entails `Test17 a TestRun`.\n\nA mistaken link to a report would infer a TestRun type for the report under this rule. Use a separate validation condition to catch an inappropriate object.',
      },
      {
        title: 'Repeat until the graph stops growing',
        text: 'A closure is the set of facts obtained by repeatedly applying a declared set of rules until another pass adds nothing. Keep asserted and derived facts distinguishable.\n\nIf you save derived facts in advance, a process called materialisation, rebuild them or track their supports when premises change. A reasoner is a program that applies the rules. It may also derive facts while answering a request.\n\nThe exercise implements only type propagation through subclass links. Standard RDFS semantics cover additional consequences.',
      },
    ],
    examples: [{
      title: 'Count matches before and after inference',
      text: 'Start with the only asserted type for Pump17, CirculationPump. The three-level chain places it in CirculationPump, Pump and Component. The stored-only Component lookup finds 0 matches. A lookup over the closure built with this one rule finds 1 match, Pump17. Remove Pump → Component and the closure still includes Pump. It has 0 Component matches through the remaining premises.',
    }],
    questions: [
      { prompt: 'Two chains imply that Pump17 is a Component. How many distinct type triples do they add for that classification?', answer: 'One. The subject, predicate and object are the same in both conclusions. Save both supports separately if either chain needs to be audited.' },
      { prompt: 'A file uses hasTest to link a pump to Report17. What follows if the only relevant rule says hasTest has range TestRun?', answer: 'The rule derives that Report17 belongs to TestRun. To reject the bad link, use a validation policy or additional modelling that exposes the conflict.' },
    ],
    takeaways: 'A query depends on the graph it sees and on its entailment regime, the set of rules the query engine applies. The closure in this lesson uses one kind of rule.',
    sources: [sources.rdfs, sources.rdf],
  },
  {
    id: 'logic-bridge',
    title: 'Read some, every and only',
    summary: 'Translate class descriptions into ordinary statements about people, equipment or records.',
    minutes: 7,
    intro: true,
    prerequisites: ['rdfs-inference'],
    markdown: true,
    figureAfter: 'Read membership as a statement about an individual',
    conceptFigures: { 'Check whether the condition requires an example': 'some-and-only', 'Reason about possible situations': 'possible-situations' },
    intuition: '“At least one of my keys works” and “every key I have works” sound alike and promise different things. The first needs a working key. The second is still true if you have no keys at all.\n\nOne reviewer says a monitored loop has “some test report”. Another says its evidence links go “only to approved reports”. These sentences give different guarantees.',
    concepts: [
      {
        title: 'Read membership as a statement about an individual',
        text: 'A class groups individuals. To say Pump17 belongs to Pump is to say this individual is a member of that group.\n\nAn intersection keeps only the things that belong to both classes. The intersection of Component and MaintainedEquipment contains individuals that satisfy both descriptions.',
      },
      {
        title: 'Check whether the condition requires an example',
        text: 'An existential condition says at least one related thing exists. “Some report is approved” needs an example of an approved report in any situation that satisfies the description.\n\nA universal condition says every related thing belongs to a given class. “Every linked report is approved” permits zero linked reports.\n\nA single approved report establishes the first condition. It leaves the second open if other reports may exist.',
      },
      {
        title: 'Reason about possible situations',
        text: 'Description logic is a family of formal languages for describing classes, individuals and relationships and drawing conclusions from them.\n\nAsk what has to be true in every situation compatible with the stated conditions. This lets a reasoner distinguish a required conclusion from one that merely fits the known examples.',
      },
    ],
    questions: [],
    sources: [sources.owl],
  },
  {
    id: 'owl-restrictions',
    title: 'Describe equipment with OWL',
    summary: 'Read Web Ontology Language class descriptions and predict a few consequences of their definitions.',
    outcome: 'Distinguish a sufficient class definition, a required relationship and a constraint on every relationship.',
    minutes: 19,
    prerequisites: ['logic-bridge', 'rdfs-inference'],
    markdown: true,
    lab: 'some-or-only',
    labPrompt: 'The lab opens with one recorded pump. Record the filter as well and watch Only pumps. Then clear both parts and compare an open list with a complete one.',
    labModelNote: 'An OWL ontology starts from “may have more”. To declare a list complete, someone has to add statements that limit the parts.',
    figureAfter: 'Define a class using a relationship',
    conceptFigures: { 'Read a restriction in both directions': 'both-directions', 'Use strong relationships deliberately': ['inverse-and-chain', 'same-as-spreads'] },
    intuition: 'A sorting machine at the post office needs an exact rule: something goes into the airmail bag exactly when it is a letter and has a foreign address. A class definition gives a reasoner a rule of that kind.\n\nA reviewer wants to classify sampling loops that contain a pump. Some loop records have named components. Others only assert that a pump exists.',
    concepts: [
      {
        title: 'Define a class using a relationship',
        text: 'The Web Ontology Language (OWL) supplies a formal vocabulary for ontologies. An axiom is a statement the ontology supplies as a premise.\n\nThe axiom `PumpedLoop EquivalentTo SamplingLoop and (hasPart some Pump)` says the class PumpedLoop is exactly the intersection of SamplingLoop and individuals with at least one Pump as a part. EquivalentTo makes this work both ways. The parentheses use Manchester syntax, a human-readable notation for OWL class expressions.',
      },
      {
        title: 'Read a restriction in both directions',
        text: 'A restriction describes membership by a relationship.\n\nIf Loop1 is a SamplingLoop and hasPart Pump17, and Pump17 belongs to Pump, the definition is sufficient to classify Loop1 as a PumpedLoop.\n\nIf the ontology only asserts that Loop2 belongs to PumpedLoop, the same definition requires a pump part for Loop2. The premises leave the pump’s identifier unspecified.\n\nConsider a separate Loop3 with only the restriction `hasPart only Pump`. Every part of Loop3 must be a Pump, and Loop3 may have zero parts.',
      },
      {
        title: 'Use strong relationships deliberately',
        text: 'An inverse property reads a link in the other direction, such as `hasPart` and `partOf` when they have matching meanings. A transitive property allows two consecutive links to imply a third. Review how such rules affect all queries before declaring them.\n\nIn OWL, `owl:sameAs` identifies two names as the same individual and makes facts about either name apply to the other. Different names alone do not establish different individuals. A `DifferentIndividuals` axiom can state that distinction.',
      },
    ],
    examples: [{
      title: 'Classify with the available links',
      text: 'Take three premises, Loop1 belongs to SamplingLoop, Loop1 hasPart Pump17 and Pump17 belongs to Pump. The last two give the required pump part. Since the first establishes SamplingLoop, the equivalence entails PumpedLoop. If the class definition had only said “PumpedLoop is a subclass of SamplingLoop”, that one-way statement would be insufficient to take a SamplingLoop and infer PumpedLoop.',
    }],
    questions: [
      { prompt: 'Loop2 is asserted to be a PumpedLoop. With the equivalent-class axiom above, which pump identifier can you infer?', answer: 'The ontology entails that at least one pump part exists. It supplies no particular identifier. A query over named facts need not find a named part.' },
      { prompt: 'One recorded part is a pump. Does that establish that every part is a pump?', answer: 'A single pump establishes existence. The universal statement still needs premises that constrain all parts, including any unrecorded parts.' },
    ],
    applications: 'Check the inference profile a tool actually supports. The browser exercise on subclass links has no support for arbitrary class expressions or identity rules. To reproduce a class-expression inference, run a reasoner that supports the constructs in the example and keep the ontology version with the result.',
    sources: [sources.owl],
  },
  {
    id: 'open-world-assumptions',
    lab: 'read-a-blank',
    labPrompt: 'Start with the blank. Count the pumps that still fit the file, then compare the two answers. Next choose Serial P-017 and Has no serial number.',
    labModelNote: 'The three pumps stand for all the cases a blank leaves open. A real pump could have any other serial too.',
    conceptFigures: { 'Choose what a blank permits you to conclude': 'blank-two-readers', 'Start design with questions people ask': 'question-to-model' },
    figureAfter: 'Give searchers a controlled vocabulary',
    title: 'Decide what a missing statement means',
    summary: 'Distinguish an unknown fact, a local closed-world decision and a vocabulary search link.',
    outcome: 'Choose a suitable completeness assumption and identify when a vocabulary link supports classification.',
    minutes: 14,
    prerequisites: ['owl-restrictions'],
    markdown: true,
    intuition: 'A guest list without your name can mean two things. At a private party you are not invited. On a half-written draft, nobody has decided yet. A blank in a file has the same problem.\n\nPump17’s export omits a serial number. The station still needs to decide whether its release file is ready and whether a search for sampling equipment should find the pump.',
    concepts: [
      {
        title: 'Choose what a blank permits you to conclude',
        text: 'Under an open-world assumption, a missing statement may still be true. The absence of a serial number in a graph leaves the number unknown.\n\nUnder a closed-world assumption for a defined task, the input is treated as complete enough to decide certain questions. A release checker can treat the serial values in a specified snapshot as the complete list submitted for validation. It flags an empty list even though the physical pump might have a serial number.',
      },
      {
        title: 'Give searchers a controlled vocabulary',
        text: 'A controlled vocabulary is a maintained list of approved concepts and terms. The Simple Knowledge Organization System (SKOS) represents concepts with preferred labels, alternative labels and broader links.\n\nA station can prefer “circulation pump” and keep “recirculation pump” as an alternate search label. A broader link from a circulation-pump concept to an equipment concept helps people browse. It does not say that any single pump belongs to a class. A subclass axiom says that every member of one class also belongs to the other class.',
      },
      {
        title: 'Start design with questions people ask',
        text: 'A competency question is a specific question the ontology should support. “Which reports address this version of R-17?” calls for requirement, run and report identifiers and their links. “Which equipment words are acceptable in search?” calls for concept labels and vocabulary mappings. Write examples and expected answers, then test whether the vocabulary and assertions support each intended conclusion.',
      },
    ],
    examples: [{
      title: 'Make two decisions from one blank',
      text: 'A technician inspecting Pump17’s graph finds no serial statement. In the ontology there is insufficient evidence to name a serial or claim the pump has none. In the submitted release snapshot the serial count is 0. A release policy requiring at least 1 value fails for Pump17. Document both conclusions against their own inputs and assumptions.',
    }],
    questions: [
      { prompt: 'An archive uses a broader vocabulary link from “test report” to “technical reference”. Can you infer that each individual report has type TechnicalReference from that link alone?', answer: 'The label hierarchy helps browsing. To derive class membership, supply a subclass axiom or another appropriate rule about individual reports.' },
      { prompt: 'A pump gains a serial value in tomorrow’s export. What happened to today’s incomplete-release decision?', answer: 'The earlier decision still describes today’s snapshot. Run the check again on tomorrow’s graph and record the new result with its snapshot.' },
    ],
    sources: [sources.owl, sources.skos, sources.shacl],
  },
];
