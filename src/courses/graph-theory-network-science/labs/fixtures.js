// Synthetic course fixtures. Coordinates are in a 560 × 260 drawing box and carry no meaning.
// Every number quoted in the lessons about these graphs is checked in the course test.

export const twoClusterMesh = {
  id: 'mesh',
  name: 'Two-cluster service mesh (8 vertices)',
  directed: false,
  nodes: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'],
  edges: [['A', 'B'], ['A', 'C'], ['B', 'C'], ['B', 'D'], ['C', 'D'], ['D', 'E'], ['E', 'F'], ['E', 'G'], ['F', 'G'], ['G', 'H'], ['F', 'H']],
  optional: [['A', 'H'], ['C', 'F'], ['A', 'D']],
  positions: { A: [50, 130], B: [130, 60], C: [130, 200], D: [215, 130], E: [345, 130], F: [430, 60], G: [430, 200], H: [510, 130] },
};

export const dependencyGraph = {
  id: 'dependencies',
  name: 'Package dependencies (7 packages)',
  directed: true,
  nodes: ['app', 'web', 'db', 'http', 'json', 'tls', 'crypto'],
  edges: [['app', 'web'], ['app', 'db'], ['web', 'http'], ['web', 'json'], ['db', 'json'], ['http', 'tls'], ['tls', 'crypto']],
  optional: [['tls', 'web'], ['crypto', 'app'], ['json', 'db']],
  positions: { app: [50, 130], web: [160, 60], db: [160, 200], http: [280, 60], json: [280, 200], tls: [400, 60], crypto: [510, 130] },
};

export const workerJobs = {
  id: 'workers',
  name: 'Technicians and jobs (bipartite)',
  directed: false,
  nodes: ['W1', 'W2', 'W3', 'W4', 'J1', 'J2', 'J3', 'J4'],
  edges: [['W1', 'J1'], ['W1', 'J2'], ['W2', 'J1'], ['W3', 'J1'], ['W3', 'J2'], ['W4', 'J3'], ['W4', 'J4']],
  optional: [['W2', 'J3'], ['W1', 'W2'], ['J1', 'J4']],
  positions: { W1: [120, 40], W2: [120, 100], W3: [120, 160], W4: [120, 220], J1: [440, 40], J2: [440, 100], J3: [440, 160], J4: [440, 220] },
};

export const bridgesOfKonigsberg = {
  id: 'konigsberg',
  name: 'Königsberg land masses (multigraph)',
  directed: false,
  nodes: ['North', 'Island', 'East', 'South'],
  edges: [['North', 'Island'], ['North', 'Island'], ['South', 'Island'], ['South', 'Island'], ['North', 'East'], ['Island', 'East'], ['South', 'East']],
  optional: [['North', 'South'], ['Island', 'East']],
  positions: { North: [200, 40], Island: [200, 130], East: [440, 130], South: [200, 220] },
};

export const exams = {
  id: 'exams',
  name: 'Exams sharing a student',
  directed: false,
  nodes: ['Art', 'Biology', 'Chemistry', 'Drama'],
  edges: [['Art', 'Biology'], ['Biology', 'Chemistry'], ['Chemistry', 'Drama']],
  optional: [['Art', 'Chemistry']],
  positions: { Art: [65, 210], Biology: [200, 42], Chemistry: [325, 210], Drama: [485, 95] },
};

export const explorerFixtures = [twoClusterMesh, dependencyGraph, workerJobs, bridgesOfKonigsberg];

// A small directed web for PageRank, with one dangling page (E has no outgoing links).
export const smallWeb = {
  id: 'web',
  name: 'Five-page web (directed, one dangling page)',
  directed: true,
  nodes: ['A', 'B', 'C', 'D', 'E'],
  edges: [['A', 'B'], ['A', 'C'], ['B', 'C'], ['C', 'A'], ['D', 'C'], ['D', 'E']],
  positions: { A: [120, 60], B: [300, 40], C: [260, 170], D: [440, 200], E: [500, 80] },
};

// Hub, broker and centre: the degree, betweenness and closeness winners are three different vertices.
export const hubBrokerCentre = {
  id: 'hub',
  name: 'Hub, broker and centre (9 vertices)',
  directed: false,
  nodes: ['H', 'p', 'q', 'r', 's', 'C', 'B', 'S', 'T'],
  edges: [['H', 'p'], ['H', 'q'], ['H', 'r'], ['H', 's'], ['H', 'C'], ['p', 'C'], ['C', 's'], ['C', 'B'], ['r', 'B'], ['B', 'S'], ['S', 'T']],
  positions: { H: [130, 130], p: [80, 40], q: [40, 150], r: [170, 235], s: [210, 40], C: [270, 120], B: [360, 170], S: [445, 120], T: [525, 70] },
};

export const centralityFixtures = [twoClusterMesh, hubBrokerCentre, smallWeb];
