// What the docs page carries from the Lindblad repository: the docs in the
// order the tree lists them, the groups they sit in, and the changelog.

export const REPO = 'verycareful/lindblad';
export const REPO_URL = `https://github.com/${REPO}`;

export type DocSource = { group: string; path: string; slug: string; title: string };

export const GROUPS: { id: string; title: string }[] = [
  { id: 'start', title: 'Start here' },
  { id: 'guides', title: 'Guides' },
  { id: 'algorithms', title: 'Algorithms' },
  { id: 'api', title: 'API reference' },
];

const ALGORITHMS: [string, string][] = [
  ['vqe', 'VQE'],
  ['qaoa', 'QAOA'],
  ['maqaoa', 'MA-QAOA'],
  ['qpe', 'QPE'],
  ['grover', 'Grover'],
  ['deutsch-jozsa', 'Deutsch-Jozsa'],
  ['bernstein-vazirani', 'Bernstein-Vazirani'],
  ['simon', 'Simon'],
  ['qft', 'QFT'],
  ['ising', 'Ising and QUBO'],
  ['dispatch', 'Dispatch'],
  ['shor', 'Shor'],
];

const API: [string, string][] = [
  ['circuit', 'QuantumCircuit'],
  ['qasm', 'OpenQASM'],
  ['qudit', 'Qudit layer'],
  ['qudit-simulators', 'Qudit simulators'],
  ['gates', 'Gates'],
  ['operators', 'Operators'],
  ['gate-analysis', 'Gate analysis'],
  ['linalg', 'Matrix decompositions'],
  ['simulators', 'Simulators'],
  ['statevector', 'Statevector'],
  ['failures', 'Failures'],
  ['backends', 'Backends'],
  ['noise', 'Noise'],
  ['transpiler', 'Transpiler'],
  ['estimator', 'Estimator'],
  ['sampler', 'Sampler'],
  ['constants', 'Constants'],
  ['validation', 'Validation'],
  ['observation', 'Observation'],
  ['dag', 'Circuit DAG'],
  ['hw-info', 'Hardware info'],
  ['visualisation', 'Visualisation'],
  ...ALGORITHMS.map(([file, title]): [string, string] => [file, `${title} API`]),
];

export const DOCS: DocSource[] = [
  { group: 'start', path: 'README.md', slug: 'overview', title: 'Overview' },
  { group: 'start', path: 'walkthrough.md', slug: 'walkthrough', title: 'Walkthrough' },
  { group: 'guides', path: 'docs/Architecture.md', slug: 'architecture', title: 'Architecture' },
  { group: 'guides', path: 'docs/APIOverview.md', slug: 'api-overview', title: 'API overview' },
  { group: 'guides', path: 'docs/BuildAndTest.md', slug: 'build-and-test', title: 'Build and test' },
  { group: 'guides', path: 'docs/Benchmarks.md', slug: 'benchmarks', title: 'Benchmarks' },
  {
    group: 'guides',
    path: 'docs/DevelopmentGuide.md',
    slug: 'development-guide',
    title: 'Development guide',
  },
  { group: 'guides', path: 'CONTRIBUTING.md', slug: 'contributing', title: 'Contributing' },
  ...ALGORITHMS.map(([file, title]) => ({
    group: 'algorithms',
    path: `docs/algorithms/${file}.md`,
    slug: `algorithm-${file}`,
    title,
  })),
  ...API.map(([file, title]) => ({
    group: 'api',
    path: `docs/api/${file}.md`,
    slug: `api-${file}`,
    title,
  })),
];

export const CHANGELOG = { path: 'CHANGELOG.md', title: 'Changelog' };

// A Lindblad release tag: four numbers, as 1.1.31.3. Older tags with an R.
// or v prefix belong to earlier numbering schemes and are never picked.
export const RELEASE_TAG = /^(\d+)\.(\d+)\.(\d+)\.(\d+)$/;
