import { barabasi, cornell, math, opening, paper, practice } from './lessons.js';

export const mesoscale = [
  opening({
    id: 'mesoscale-structure-introduction', title: 'Look between single links and the whole network',
    summary: 'Distinguish groups, mixing patterns, small structures and the order of events.',
    prerequisites: ['model-fit-limits'],
    intuition: 'A diagram of who eats whom seems to show two groups of species. A season with sparse observations can make the same picture.',
    ideas: [
      ['Find candidate groups', 'A **community** is a set of vertices that a stated method groups together, often because they have more internal links than expected. **Mesoscale** describes this middle level between an individual link and the whole network. Competing methods can find different useful groups.'],
      ['Ask what repeats', 'A **mixing pattern** describes which kinds of vertices tend to connect. A small wiring pattern, such as a triangle, can appear many times in different parts of a graph. Testing whether it is unusually frequent requires a reference that keeps the appropriate background features.'],
      ['Retain timing and separate relations', 'A **temporal network** gives a time or an interval to each contact. A **layer** keeps one type of relation, such as feeding or competition. Collapsing times or layers can make a path appear feasible even when its links occurred in the wrong order or met different constraints.'],
    ],
    sources: [barabasi('chapters 7 and 9'), paper('Holme and Saramäki, Temporal networks, §2', '10.1016/j.physrep.2012.03.001')],
  }),
  practice({
    id: 'communities-modularity', title: 'Score a proposed division into groups',
    summary: 'Compute modularity, compare it with a null and explain what a community search can miss.',
    prerequisites: ['mesoscale-structure-introduction'],
    intuition: 'Two clusters in a food web seem dense. A score can compare their internal link counts with what the degrees would suggest.',
    ideas: [
      ['Compare within-group links with expected links', math`For a partition of a simple undirected unweighted graph with $m>0$ edges, **modularity** is $Q=\sum_g [m_g/m-\gamma_{\mathrm{res}}(d_g/(2m))^2]$. Here $g$ identifies a group, $m_g$ counts its internal edges and $d_g$ sums its vertex degrees. The dimensionless resolution setting $\gamma_{\mathrm{res}}$ defaults to 1. The squared term is the expected internal share under the degree-product baseline. At resolution 1 one group has modularity zero.`],
      ['Search for a partition', 'Louvain moves vertices to improve modularity, then condenses the resulting groups into weighted vertices and repeats. A local improvement can stop at different partitions under different move orders. Leiden adds refinement to improve within-group connectivity. A hierarchical grouping instead records nested merges or splits across scales. These methods propose partitions with different assumptions. Standard partitions put each vertex in one group. Overlapping membership needs a different model.'],
      ['Check group quality against the study question', 'The **resolution limit** is the tendency of modularity at a given scale to merge some small dense groups in a larger network. Try several resolutions and seeds and compare stability. A **z-score** subtracts the reference mean from a statistic and divides by the reference standard deviation. Build that reference by repeating the same search on null draws. Use the rank or raw spread if the standard deviation is zero or the distribution is skewed. Labels from an independent source can help, if they measure a comparable grouping.'],
    ],
    lab: 'community',
    labPrompt: 'Increase Between-block probability toward the Within-block value, then change Resolution. Compare the detected score and agreement with planted groups.',
    worked: ['Split a barbell into two cliques', 'Each side contains 6 of the 13 edges and has 13 of the 26 link ends. At resolution 1, each contribution is 6/13−(13/26)². Doubling gives 11/26 ≈ 0.4231. The score describes this partition. It does not certify that it maximises the score.'],
    transfer: ['Change the resolution in the same graph', 'At resolution 2 the same split scores 2×(6/13−2×(1/2)²) = −1/13. Putting every vertex in one group now gives 1−2 = −1. Compare candidate scores at the same resolution.'],
    exercises: [
      ['At resolution 1, what is modularity when every vertex is in one group?', 'The internal share is 1 and the group has all edge ends, so Q=1−1²=0.'],
      ['A detected score is 0.36 and the same search on null draws averages 0.24 with standard deviation 0.06. What is its z-score?', 'Subtract 0.24 from 0.36 and divide 0.12 by 0.06. The score is 2 reference standard deviations above the mean.'],
    ],
    check: ['Which observation is evidence that a partition is sensitive to the search?', ['The same graph changes its edge count', 'Different move orders produce different groups', 'The total degree remains twice the edge count'], 1, 'Different outputs for the same input and objective reveal dependence on the search choices.'],
    sources: [barabasi('chapter 9'), paper('Newman and Girvan, Finding and evaluating community structure in networks', '10.1103/PhysRevE.69.026113'), paper('Blondel et al., Fast unfolding of communities', '10.1088/1742-5468/2008/10/P10008'), paper('Traag et al., From Louvain to Leiden', '10.1038/s41598-019-41695-z'), paper('Fortunato and Barthélemy, Resolution limit', '10.1073/pnas.0605965104')],
  }),
  practice({
    id: 'assortativity-motifs', title: 'Test who connects and which patterns repeat',
    summary: 'Read degree assortativity and compare an observed motif count with randomised wiring.',
    prerequisites: ['communities-modularity'],
    intuition: 'An ecological interaction map contains many triangles. Before attaching meaning to them, ask whether the counts are already likely from how many links each species has.',
    ideas: [
      ['Compare degrees at each edge end', math`**Degree assortativity** $r$ is Pearson correlation between the degrees at the two ends of an edge. Pearson correlation compares the products of deviations from the mean with the spread of each variable. For an undirected graph, include both orientations of each edge. Positive values indicate similar degrees tend to meet, negative values indicate high-to-low mixing, and zero means no linear association. If all end degrees are the same, the denominator is zero and the score is undefined.`],
      ['Traits and selection tell different stories', 'Mixing by a categorical trait such as habitat can be reported as a table of endpoint types. **Homophily** is the tendency for similar individuals to be linked. A surplus of same-trait links can arise from shared exposure or a study boundary as well as preference. Use a baseline that reflects which connections were possible.'],
      ['Count a pattern and rerun the count on a null', 'A **network motif** is a small connection pattern found more frequently than expected under a stated null. A directed feed-forward pattern has arrows A→B, B→C and A→C. Decide whether the count allows extra edges among the same vertices. Randomise links while preserving relevant degrees or link types, then repeat exactly the same counting rule. The lab’s triangle display is a raw count and needs a null comparison before a motif claim.'],
    ],
    lab: 'community',
    labPrompt: 'Change Seed at fixed probabilities. Compare Triangle count and Degree assortativity. Use the output as raw statistics for a possible null comparison.',
    worked: ['Extreme degree mixing', 'In a four-leaf star every edge has degrees 4 and 1. Including both orientations gives equally many (4,1) and (1,4) pairs. The endpoint mean on each side is 2.5. Every pair has opposite deviations of magnitude 1.5, yielding correlation −1.'],
    transfer: ['Turn a triangle count into evidence', 'Suppose the observed triangle count is 17. Twenty degree-preserving draws have mean 11 and standard deviation 3. The observed excess is 6, giving a z-score of 2. Check the exact simulated distribution and repeat with more draws before interpreting tails.'],
    exercises: [
      ['What is degree assortativity for a regular ring in which every vertex has degree 4?', 'Undefined. Both endpoint sequences are constant and have zero variance.'],
      ['A food-web pattern occurs 14 times and 20 null draws have a mean of 12 and a standard deviation of 2. What is the z-score?', 'The increase is 2 counts and the reference standard deviation is 2 counts, so the z-score is 1.'],
    ],
    check: ['What is necessary before calling a common triangle pattern an overrepresented motif?', ['A reference count from a stated randomisation', 'A network drawing with visibly separated groups', 'A large degree for the most connected vertex'], 0, 'Frequency alone does not specify how many triangles would occur under the same background constraints.'],
    sources: [barabasi('chapter 7'), cornell('§4.1'), paper('Newman, Assortative mixing in networks', '10.1103/PhysRevLett.89.208701'), paper('Milo et al., Network motifs', '10.1126/science.298.5594.824')],
  }),
  practice({
    id: 'temporal-multilayer', title: 'Keep times and relationship types',
    summary: 'Decide whether a path is usable given contact order, layer switches and group-event rules.',
    prerequisites: ['assortativity-motifs'],
    intuition: 'Two relays each log one contact that day. Their static graph joins the endpoints through a middle relay, but the contacts may occur backwards.',
    ideas: [
      ['Use edges in time order', 'A **time-respecting path** uses contacts in chronological order. This lesson uses strictly increasing times and allows waiting at vertices. Other models may allow simultaneous forwarding or require a minimum transfer delay. State this choice. The union of all contacts is an **aggregate graph** and can report reach that the ordered events do not support.'],
      ['Specify when a layer switch is possible', 'A **multilayer network** associates vertices or links with layers such as road and rail. Connections across layers describe when a traveller can switch. A **multiplex network** relates corresponding entities across layers, often using different relationship types on the same actors. Even if the same entity occurs in both layers, an interlayer connection may carry a cost or be forbidden.'],
      ['Preserve joint events where they matter', 'A hyperedge can record participants in a single event. Expanding it into every pair creates a clique whose triangles may come from one event by construction. A bipartite vertex–event graph is another reversible way to store those memberships if it retains event identifiers. For a food web, a feeding link and a seasonal co-occurrence answer different questions.'],
    ],
    figure: 'Use edges in time order',
    worked: ['A relay receives too late', 'A sends to B at time 8 and B sends to C at time 5. The aggregate shows A→B→C. A message leaving A at time 0 reaches B at 8, after B’s only send, and does not reach C.'],
    transfer: ['A permitted layer transfer', 'Bus X reaches Hub at minute 12. Rail leaves Hub for Y at minute 18. If the interlayer switch costs 4 minutes, the traveller is ready at minute 16 and catches the train. With a 7-minute transfer they are ready at minute 19 and miss it.'],
    exercises: [
      ['A→B occurs at time 4 and B→C at time 4. Can the route carry a message under the strict time rule?', 'No. A second step must occur at a strictly greater time than 4.'],
      ['Why can projected triangle counts exaggerate recurring interactions in group-event data?', 'One three-person event alone adds all three pair edges. Those edges could also come from unrelated pair meetings, so the projection loses joint-event meaning.'],
    ],
    check: ['Which observation is enough to establish temporal reach from A to C under the lesson rule?', ['Both edges appear on the same day', 'B forwards before its incoming contact', 'A reaches B before B forwards to C'], 2, 'The steps must occur in increasing time, and the message can wait at B.'],
    sources: [paper('Holme and Saramäki, Temporal networks, §2', '10.1016/j.physrep.2012.03.001'), paper('Kivelä et al., Multilayer networks, §2', '10.1093/comnet/cnu016'), cornell('§21.6')],
  }),
];
