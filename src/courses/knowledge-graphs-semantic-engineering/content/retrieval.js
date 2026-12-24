import { sources } from './sources.js';

export const retrieval = [
  {
    id: 'finding-evidence',
    title: 'Find evidence for a question',
    summary: 'Distinguish a promising search result from a passage that supports the exact answer.',
    minutes: 6,
    intro: true,
    prerequisites: ['sparql-queries', 'provenance-time'],
    markdown: true,
    figureAfter: 'Agree what would answer the question',
    conceptFigures: { 'Compare ways of finding the evidence': 'three-searches' },
    intuition: 'You ask a shop assistant for a part. They return quickly with something that looks right but fits another model. Fast and similar is not the same as useful.\n\nThe engineer asks whether Pump17 met the minimum flow. A search returns a run about a similar pump before the applicable test report.',
    concepts: [
      {
        title: 'Agree what would answer the question',
        text: 'Retrieval selects evidence candidates for a question. A relevant passage contributes to answering that question under stated conditions.\n\nTo decide whether this test met the requirement, a reviewer needs a passage stating the requirement and one giving the measured result for the same pump and test condition.\n\nThe simulation can help with a different question about what the model predicted.',
      },
      {
        title: 'Compare ways of finding the evidence',
        text: 'A lexical search looks for matching terms.\n\nA semantic search compares aspects of meaning, such as words denoting the same equipment or descriptions that are similar.\n\nA graph can also supply a path from the exact requirement identifier to its measured evidence.\n\nAll three methods depend on how their inputs were prepared. Inspect the found passage to decide whether it supports the claim.',
      },
    ],
    questions: [],
    sources: [sources.hpi, sources.graphRag],
  },
  {
    id: 'vector-bridge',
    title: 'Read a vector as coordinates',
    summary: 'Use short number lists to prepare for similarity and relation scores.',
    minutes: 7,
    intro: true,
    prerequisites: ['finding-evidence'],
    markdown: true,
    figureAfter: 'Treat each list as a point or arrow',
    conceptFigures: { 'Compare the direction of two arrows': 'directions' },
    intuition: '“Three streets east, four streets north” is a pair of numbers that also describes an arrow on a map.\n\nTwo passages receive short lists of numbers from a search tool. To compare the lists you need to know what it means for the vectors to point in similar directions.',
    concepts: [
      {
        title: 'Treat each list as a point or arrow',
        text: 'A search tool represents a query and each passage by a list of numbers. A vector is an ordered list of coordinates.\n\nThe dot product of two equal-length vectors multiplies each pair of coordinates and adds the products.\n\nThe length of a vector is the square root of its dot product with itself. The list (3, 4) has length 5 because the squared coordinates sum to 25. The coordinates have no unit in this course.',
      },
      {
        title: 'Compare the direction of two arrows',
        text: 'Cosine similarity divides the dot product by the product of the two vector lengths.\n\nTwo arrows pointing in the same direction have a cosine of 1. The vectors (3, 4) and (1, 0) have dot product 3 and lengths 5 and 1, so their similarity is 3 divided by 5, or 0.60.\n\nA zero vector has no direction, and its cosine similarity with another vector is undefined.',
      },
    ],
    questions: [],
    sources: [sources.hpi],
  },
  {
    id: 'graph-embeddings',
    title: 'Use graph embeddings and semantic search',
    summary: 'Compare a learned score for a possible graph link with a text similarity score and a recorded fact.',
    outcome: 'Work a small translation score and decide how to use it as a candidate signal.',
    minutes: 16,
    prerequisites: ['finding-evidence', 'vector-bridge', 'rdfs-inference'],
    markdown: true,
    lab: 'find-the-step',
    labPrompt: 'The step first points nearer to Test22, the wrong run. Change both sliders until the distance to Test17 is 0. Then go back slowly and watch when the margin of 1 is lost.',
    figureAfter: 'Work a distance before interpreting a rank',
    conceptFigures: { 'Learn coordinates from graph relationships': 'relation-as-step', 'See what a trainer learns from': 'training-step', 'Use text and graph scores for different purposes': 'same-words' },
    intuition: 'If every post office stands one street north of its town hall, you can guess where to look in a new town. You still have to go and see.\n\nThe graph contains several pump records. A tool proposes a missing link to a run based on patterns in known links. The evidence team must decide how to use the suggestion.',
    equationNotation: {
      x: 'Query or first vector of unitless coordinates.',
      y: 'Passage or second vector of unitless coordinates.',
      h: 'Starting entity vector of unitless coordinates.',
      r: 'Relation offset vector of unitless coordinates.',
      t: 'Destination entity vector of unitless coordinates.',
    },
    concepts: [
      {
        title: 'Learn coordinates from graph relationships',
        text: 'An embedding represents an item as a vector, often with coordinates learned from data. A knowledge graph embedding learns from entities and relations.\n\nIn TransE, a simple model of this kind, a relation acts as an offset, so adding it to the start vector should land near the destination vector for an observed link.\n\nThe remaining distance is a score. Smaller distance means the candidate fits this model better.',
      },
      {
        title: 'Work a distance before interpreting a rank',
        text: String.raw`Call the unitless start vector $h$, the unitless relation vector $r$ and the unitless candidate destination vector $t$. Use ordinary Euclidean distance, the length of the difference.

$$\lVert h+r-t\rVert_2$$

This score is unitless in the teaching coordinates. Suppose $h=(1,0)$ and $r=(0,2)$. The prediction is $(1,2)$. For $t=(1,2)$ the remaining difference is $(0,0)$ and the distance is 0. For $t=(4,2)$ the difference is $(-3,0)$ and the distance is 3. The first candidate ranks higher under this score. A station reviewer still needs an observed link or source evidence to accept it.`,
      },
      {
        title: 'See what a trainer learns from',
        text: 'A training loop can take a recorded test link as a positive example and replace its destination to make a comparison candidate. This replaced link is assumed to be wrong. It adjusts the vectors to place the observed destination closer than the comparison by a chosen margin.\n\nWith distances 2 and 2 and a margin of 1, the model falls one unit short. In the [offline learning example](#course/knowledge-graphs-semantic-engineering/sources), move one relation coordinate to get distances 1 and 3. The observed link is now two units closer and meets the margin.\n\nThis trains one offset on one observed link and one comparison. In larger graphs a replaced destination could be a true but unrecorded link. Keep that uncertainty in mind when sampling and setting aside evidence for evaluation.',
      },
      {
        title: 'Use text and graph scores for different purposes',
        text: String.raw`Text embeddings can place passages with similar language near one another, even if they describe different objects. Given unitless query vector $x$ and unitless passage vector $y$, both nonzero, their unitless cosine score is

$$\frac{x\cdot y}{\lVert x\rVert_2\lVert y\rVert_2}.$$

The dot is the dot product and each pair of bars gives a vector length. Combine text similarity with entity identifiers or graph constraints where exact identity matters. An embedding can surface candidate evidence. A typed link or a rule with traceable premises supports the graph’s own claims.`,
      },
    ],
    examples: [{
      title: 'Keep a proposed link out of the release graph',
      text: 'A passage about Pump22 uses the same wording as a Pump17 query. A text ranking can return both. Resolve the pump identity, then filter the candidate by the verified equipment key. If a learned graph score proposes a missing Pump17-to-run link, retain it as a proposal until a source confirms the association. This keeps predicted links from silently changing queries and validations.',
    }],
    questions: [
      { prompt: 'The start vector is (2, 1), the relation offset is (−1, 1), and the candidate is (1, 4). What is the Euclidean distance score?', answer: 'Add the first two vectors to get (1, 2). The difference from (1, 4) is (0, −2). Its length is 2 in these unitless coordinates.' },
      { prompt: 'Two passages use identical words but different pump identifiers. What should decide which one can support a Pump17 claim?', answer: 'Check the source and its verified equipment identifier. Shared wording can give a high score to evidence for Pump22.' },
    ],
    sources: [sources.embeddings, sources.hpi],
  },
  {
    id: 'graphrag-architectures',
    figureAfter: 'Retrieve and inspect evidence before drafting',
    conceptFigures: { 'Choose the route that fits the question': ['three-routes', 'group-summaries'], 'Carry uncertainty and enforce scope': 'missing-evidence' },
    lab: 'collect-the-evidence',
    labPrompt: 'The report is missing at first, although the search reaches it. Switch on both filters and see which passages make room. Then reduce Hops from R-17 to 2.',
    labModelNote: 'Nearer passages go first. Passages at the same distance keep the order of the drawing. A cross marks what a filter leaves out.',
    title: 'Build a graph-backed retrieval pipeline',
    summary: 'Choose how a station assistant can retrieve passages from graph records before drafting a cited answer.',
    outcome: 'Compare local graph traversal, text-plus-graph retrieval and community summaries.',
    minutes: 19,
    prerequisites: ['graph-embeddings', 'provenance-time', 'graph-indexes'],
    markdown: true,
    intuition: 'A good assistant does not answer from memory. They fetch the two pages that matter, put them on the desk and quote them.\n\nA station assistant must answer a question about one pump today. The same team also wants a summary of recurring evidence gaps across all stations.',
    concepts: [
      {
        title: 'Retrieve and inspect evidence before drafting',
        text: 'Retrieval-augmented generation (RAG) supplies selected external evidence to a model that drafts an answer. Graph-based retrieval-augmented generation (GraphRAG) uses graph structure in that retrieval.\n\nStart by identifying the question’s scope, then find an entity or a small set of passages to start from. Follow appropriate links under access, date and size limits.\n\nPass short, versioned passages and identifiers to the answer step. Keep the chosen paths with the run.',
      },
      {
        title: 'Choose the route that fits the question',
        text: 'A direct graph query can answer a precise structured question. Entity expansion starts at a resolved entity and traverses a bounded set of relations to collect evidence.\n\nA hybrid can take initial candidates from text search and rerank, filter or expand them using the graph.\n\nFor a broad question, another design groups related entities into communities and retrieves summaries of those groups. Community summaries can help cover themes. Trace an individual test claim back to the actual test source.',
      },
      {
        title: 'Carry uncertainty and enforce scope',
        text: 'Confirm the entity or ask for its identifier when several candidates remain. Treat inferred links and text-extracted proposals according to their evidence status.\n\nApply document access and version constraints before giving retrieved passages to a model. Keep a budget on path depth and context size so high-degree nodes do not crowd out needed evidence.\n\nTo abstain is to withhold the requested conclusion. If qualifying evidence is absent, identify the gap and state what remains unknown.',
      },
    ],
    examples: [{
      title: 'Follow Pump17 to two supporting sources',
      text: 'Resolve Pump17 and R-17. Start at R-17 and look up RequirementsV1. Follow the test link to Test17 and open the corrected Report17. Keep the relevant measured value and test condition from that version. For an answer about whether the measured flow passed, the simulation branch can stay out of the evidence selection. A summary across many requirements could first group related requirements, then inspect the underlying reports for any specific examples it cites.',
    }],
    questions: [
      { prompt: 'A broad station summary claims that every pump passed. What evidence should you ask for before accepting it?', answer: 'Ask for the population and version scope, each applicable threshold and measured run, and a count of missing or ineligible results. A community summary is a starting point for that evidence check.' },
      { prompt: 'A graph lookup supplies the requirement and a simulated result but has no linked qualifying test. What can a response say?', answer: 'It can report the stated requirement and the predicted result if both are supported. State that the retrieved evidence is insufficient for a measured pass decision.' },
    ],
    sources: [sources.graphRag, sources.sparql],
  },
  {
    id: 'retrieval-evaluation',
    lab: 'compare-ranked-evidence',
    labPrompt: 'Keep two passages and compare By words, By meaning and With links. When both needed passages are found, read the claims in the draft. Change the flow in the draft, then ask About R-99.',
    labModelNote: 'The word counts are real. The coordinates behind “By meaning” are made up for this example. “With links” starts at A, follows one recorded link to B and then continues by meaning.',
    figureAfter: 'Count what you found and what you missed',
    conceptFigures: { 'Use the same corpus, questions and relevance judgments': 'judged-pool', 'Count what you found and what you missed': ['returned-and-needed', 'first-hit'], 'Check whether the answer uses the evidence correctly': 'claim-by-claim' },
    title: 'Compare retrieval and answer quality',
    summary: 'Compare evidence rankings on the same judged question and audit whether a draft is supported.',
    outcome: 'Compute retrieval precision and recall at a cutoff and distinguish those scores from answer support.',
    minutes: 21,
    prerequisites: ['graphrag-architectures', 'compare-three-views'],
    markdown: true,
    relevance: 'Optional refresher · [Ranking and retrieval](#course/generative-ai-agentic-systems/ranking-and-retrieval).',
    intuition: 'You send someone to fetch two books. Did they bring both? Did they bring others too? And did they then quote the right page? These are three separate questions.\n\nTwo pipelines answer the same station question. One finds the required passages, but its draft swaps the predicted and measured flows. Which parts of the run worked?',
    equationNotation: {
      k: 'Requested evidence cutoff in ranked items.',
      r_k: 'Number of distinct retrieved passages at cutoff k.',
      g: 'Number of judged relevant passages in the fixed corpus.',
      h_k: 'Number of judged relevant passages among the retrieved passages.',
      P_k: 'Precision at cutoff k, a unitless fraction.',
      R_k: 'Recall at cutoff k, a unitless fraction.',
    },
    concepts: [
      {
        title: 'Use the same corpus, questions and relevance judgments',
        text: 'Before running a comparison, freeze the question set, graph and document versions, allowed sources and passage boundaries. Judge each passage against the question. A corpus is the collection being searched. The one used here has four passages. A and B are relevant and C and D are irrelevant.\n\nCompare the methods under an equal item budget. Include alias questions, questions with missing graph edges and questions that require several passages.\n\nSeparate examples used to tune retrieval from held-out questions used to judge it.',
      },
      {
        title: 'Count what you found and what you missed',
        text: String.raw`At cutoff $k$ in ranked items, count the distinct returned passages $r_k$, the judged relevant passages $g$ in the corpus, and the hits $h_k$ that belong to both sets. The counts are in passages. Precision $P_k$ and recall $R_k$ are unitless fractions.

$$P_k = \frac{h_k}{r_k},\qquad R_k = \frac{h_k}{g}.$$

Precision measures the relevant share of what came back. Recall measures the share recovered from all judged relevant passages. Use the actual number returned in the denominator here and report it with the requested cutoff. A zero denominator makes that fraction undefined.

Reciprocal rank is one divided by the rank of the first relevant result. For an answerable question with no hit in the returned list, it is zero.

For an incomplete judging pool, one policy is to give unjudged passages zero hit credit while keeping them in the returned count and at their original ranks. Report scores as provisional and give coverage for the pool and returned items. For example, suppose only A, B and D are judged.

With lexical results C, A at cutoff two, precision is 1/2 under this policy, recall is 1/2 of judged relevant items and reciprocal rank is 1/2. Pool coverage is 3/4 and returned coverage is 1/2. C’s relevance is unknown in this example. Score comparisons may change as judgments are added.`,
      },
      {
        title: 'Check whether the answer uses the evidence correctly',
        text: 'Break the draft into specific claims and mark whether each cited passage supports its claim in context. Check that the answer includes all required information.\n\nKeep retrieval metrics, claim support, exact-answer correctness, runtime and the number of items sent to the model in separate columns. A perfect retrieval score on one question gives narrow evidence about retrieval on that small collection.\n\nReview failures and uncertainty across representative questions before making broader decisions.',
      },
    ],
    examples: [{
      title: 'Compare two rankings at cutoff two',
      text: 'For “Did the pump reach the minimum flow required by R-17?” the judged passages are RequirementsV1 and Report17. The lexical search counts the words a passage shares with the question and leaves out small words such as “the”. Superseded RequirementsV0 shares three (R-17, required, minimum) and comes first. RequirementsV1 shares two (R-17, flow). Report17 shares none, because “Pump17” is not the word “pump”. It hits one of the two, giving precision 1/2, recall 1/2 and reciprocal rank 1/2.\n\nAn embedding ranker returns RequirementsV1 and then RequirementsV0. Its precision and recall remain 1/2 and its reciprocal rank is 1.\n\nThe graph method follows the current test-evidence link from RequirementsV1 to Report17. It hits two of two and all three fractions are 1.\n\nA draft that claims a measured 0.46 litres per second remains unsupported. That value is the simulated result. The test report records 0.43 litres per second against a minimum of 0.40.',
    }],
    questions: [
      { prompt: 'Three distinct passages come back at cutoff four. Two are relevant, and the corpus contains four judged relevant passages. What precision and recall follow under this course’s convention?', answer: 'Precision is 2/3, about 0.667, over the three passages actually returned. Recall is 2/4, or 0.50, over the four judged relevant passages.' },
      { prompt: 'The corpus has two judged relevant passages and the retriever returns none. How should you report precision and recall?', answer: 'Precision is undefined because there are no returned passages. Recall is 0/2, or zero. Include the returned count of zero.' },
      { prompt: 'A pipeline retrieves both supporting passages and cites the requirement for its claim about measured flow. Does this citation support that claim?', answer: 'Review the content of the cited requirement. It establishes the threshold, while the measured flow needs the test report. The retrieval scores remain unchanged.' },
    ],
    takeaways: 'Review the graph’s inputs, retrieval rankings and answer claims with separate evidence. Record the corpus, cutoff and judging set so someone else can repeat the comparison.',
    sources: [sources.graphRag, sources.hpi],
  },
];
