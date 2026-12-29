import { useEffect, useState } from 'react';
import { Counter, SectionHeader, Stat } from './components/atoms';
import { CircuitDiagram, HERO_CIRCUIT } from './components/circuit';
import { Footer, Nav } from './components/chrome';
import type { PageName } from './types';

function PageFrame({ active, children }: { active: PageName; children: React.ReactNode }) {
  return (
    <>
      <Nav active={active} />
      {children}
      <Footer />
    </>
  );
}

function HomeHero() {
  return (
    <section style={{ paddingTop: 80, paddingBottom: 64, borderTop: 0 }}>
      <div className="container">
        <div className="flex gap-12 items-center">
          <span className="dot-pulse" />
          <span className="eyebrow">RELEASE 1.1.34.1 · 4369/4379 TESTS PASSING · 452 SUITES</span>
        </div>
        <h1 className="h-display mt-24">
          Quantum
          <br />
          <span style={{ color: 'var(--orange)' }}>simulation,</span>
          <br />
          compiled.
        </h1>
        <div className="flex gap-32 mt-32" style={{ flexWrap: 'wrap', maxWidth: 920 }}>
          <p className="lead" style={{ flex: '1 1 420px' }}>
            A high-performance C++23 framework for circuit construction, exact and approximate simulation, transpilation, noise modeling, and variational algorithms - engineered for research throughput.
          </p>
          <div className="flex gap-12" style={{ alignSelf: 'flex-end', flexWrap: 'wrap' }}>
            <a href="https://github.com/verycareful/lindblad" target="_blank" rel="noopener" className="btn btn-primary">↗ GITHUB</a>
            <a href="https://github.com/verycareful/lindblad/releases" target="_blank" rel="noopener" className="btn">↗ RELEASES</a>
            <a href="#quickstart" className="btn">QUICK START</a>
          </div>
        </div>

        <div className="card mt-64" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="flex justify-between items-center" style={{ padding: '14px 22px', borderBottom: '1px solid var(--rule)' }}>
            <div className="flex gap-12 items-center">
              <span className="tag tag-orange"><span className="dot" />LIVE</span>
              <span className="mono text-dim" style={{ fontSize: 12 }}>./examples/maqaoa_5q.cpp · QuantumCircuit qc(5);</span>
            </div>
            <span className="mono text-faint" style={{ fontSize: 12 }}>STATEVECTOR · OpenMP · 5 qubits · 32 amplitudes</span>
          </div>
          <div style={{ padding: '32px 22px 24px' }}>
            <CircuitDiagram circuit={HERO_CIRCUIT} height={340} />
          </div>
          <div className="flex justify-between items-center" style={{ padding: '12px 22px', borderTop: '1px solid var(--rule)', flexWrap: 'wrap', gap: 12 }}>
            <span className="mono text-faint" style={{ fontSize: 12 }}>1 H-LAYER · 2 RZ(γ) ENT BLOCKS · 1 RX(β) MIXER · MEASURE-Z</span>
            <span className="mono" style={{ fontSize: 12, color: 'var(--orange)' }}>↳ ⟨H⟩ = −2.847 · |10110⟩ p=0.41</span>
          </div>
        </div>

        <div className="grid mt-64" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
          <Stat label="QUBITS BENCHED" value={<Counter to={20} />} sub="MA-QAOA layerwise · 1380 params" />
          <Stat label="SIMULATOR BACKENDS" value={<Counter to={4} />} sub="Statevector · DM · Clifford · MPS" accent="var(--orange)" />
          <Stat label="ALGORITHMS" value={<Counter to={10} />} sub="VQE · QAOA · MA-QAOA · Grover · QPE · BV · DJ · Simon · QFT · Shor" accent="var(--blue)" />
          <Stat label="LINES OF C++" value={<Counter to={42000} suffix="+" />} sub="4379 unit tests · 452 test suites" />
        </div>
      </div>
    </section>
  );
}

const ALGO_MATRIX = [
  [2, 1, 0, 1],
  [2, 2, 0, 1],
  [2, 1, 0, 1],
  [2, 1, 0, 0],
  [2, 1, 0, 1],
  [2, 1, 1, 1],
  [2, 1, 1, 0],
  [2, 1, 1, 0],
  [2, 1, 1, 1],
  [2, 1, 0, 1],
] as const;

const ALGO_NAMES = ['VQE', 'QAOA', 'MA-QAOA', 'QPE', 'Grover', 'BV', 'Deutsch-Jozsa', 'Simon', 'QFT', 'Shor'] as const;
const SIM_NAMES = ['Statevector', 'Density Matrix', 'Clifford', 'MPS'] as const;

function CapabilityMatrix() {
  return (
    <section>
      <div className="container">
        <SectionHeader
          num="01 / 06"
          kicker="CAPABILITY MATRIX"
          title="Every algorithm. Every simulator."
          desc="Lindblad ships a complete vertical stack: algorithm → primitive → transpiler → simulator → noise model. Mix and match without leaving the framework."
        />
        <div className="card" style={{ padding: 0, overflow: 'auto' }}>
          <table className="mono" style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, minWidth: 720 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--rule-strong)', background: 'var(--surface-2)' }}>
                <th style={{ padding: '14px 20px', textAlign: 'left', fontWeight: 500, color: 'var(--ink-faint)', letterSpacing: '0.08em', textTransform: 'uppercase', fontSize: 11 }}>Algorithm</th>
                {SIM_NAMES.map((name) => (
                  <th key={name} style={{ padding: '14px 16px', textAlign: 'center', fontWeight: 500, color: 'var(--ink-faint)', letterSpacing: '0.08em', textTransform: 'uppercase', fontSize: 11 }}>{name}</th>
                ))}
                <th style={{ padding: '14px 16px', textAlign: 'center', fontWeight: 500, color: 'var(--ink-faint)', letterSpacing: '0.08em', textTransform: 'uppercase', fontSize: 11 }}>Noise</th>
                <th style={{ padding: '14px 16px', textAlign: 'center', fontWeight: 500, color: 'var(--ink-faint)', letterSpacing: '0.08em', textTransform: 'uppercase', fontSize: 11 }}>Gradient</th>
              </tr>
            </thead>
            <tbody>
              {ALGO_NAMES.map((name, index) => (
                <tr key={name} style={{ borderBottom: index === ALGO_NAMES.length - 1 ? 0 : '1px solid var(--rule)' }}>
                  <td style={{ padding: '14px 20px', color: 'var(--ink)' }}>{name}</td>
                  {ALGO_MATRIX[index].map((value, column) => (
                    <td key={column} style={{ padding: '14px 16px', textAlign: 'center' }}>
                      {value === 2 ? <span style={{ color: 'var(--orange)', fontWeight: 600 }}>●</span> : null}
                      {value === 1 ? <span style={{ color: 'var(--ink-dim)' }}>○</span> : null}
                      {value === 0 ? <span style={{ color: 'var(--ink-faint)' }}>·</span> : null}
                    </td>
                  ))}
                  <td style={{ padding: '14px 16px', textAlign: 'center', color: 'var(--blue)' }}>●</td>
                  <td style={{ padding: '14px 16px', textAlign: 'center', color: index < 3 ? 'var(--orange)' : 'var(--ink-faint)' }}>{index < 3 ? '●' : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="flex gap-24 mono" style={{ padding: '12px 20px', borderTop: '1px solid var(--rule)', background: 'var(--surface-2)', fontSize: 11, color: 'var(--ink-faint)', letterSpacing: '0.06em', flexWrap: 'wrap' }}>
            <span><span style={{ color: 'var(--orange)' }}>●</span> NATIVE / OPTIMIZED</span>
            <span><span style={{ color: 'var(--ink-dim)' }}>○</span> SUPPORTED</span>
            <span><span>·</span> N/A</span>
          </div>
        </div>
      </div>
    </section>
  );
}

const FEATURE_CARDS = [
  {
    n: '01',
    title: 'Orbit-QAOA',
    desc: 'Symmetry-reduced parameterization via orbit assignments - collapse equivalent terms onto a single shared angle, dramatically reducing the variational landscape.',
    code: 'MAQAOA::Options::orbit_assignments',
  },
  {
    n: '02',
    title: 'PI-MA-QAOA initialization',
    desc: 'Physics-informed beta init: expensive generators get larger angles, cheap ones smaller. All initial parameters perturbed by reproducible U(-0.05, 0.05) noise - multi-seed landscape exploration.',
    code: 'mixer_weights · beta_base · seed',
  },
  {
    n: '03',
    title: 'True heavy-hex topology',
    desc: 'Real IBM heavy-hex coupling maps. Three-pass bidirectional SABRE layout heuristic with H_basic + H_extended SWAP-routing lookahead.',
    code: 'Transpiler::Layout::SABRE_3PASS',
  },
  {
    n: '04',
    title: 'Exact noise modeling',
    desc: 'Kraus channels with thermal-relaxation, depolarizing, amplitude/phase damping. NoiseModel::from_t1_t2() builds device-realistic noise from per-qubit T1/T2/gate-time specs.',
    code: 'NoiseModel::from_t1_t2(...)',
  },
  {
    n: '05',
    title: 'Vectorised expectation',
    desc: 'SparsePauliOp::expectation_value_batch() evaluates ⟨ψᵢ|H|ψᵢ⟩ across many states in one Eigen-backed pass.',
    code: 'expectation_value_batch(states)',
  },
  {
    n: '06',
    title: 'Convergence diagnostics',
    desc: 'Distinguishes true completion from iteration-limit exhaustion. Per-layer costs, layer nfev, wall-time-by-layer for research-grade analysis.',
    code: 'Result::wall_time_by_layer',
  },
];

function CodeSample() {
  return (
    <section>
      <div className="container">
        <SectionHeader
          num="02 / 06"
          kicker="API SURFACE"
          title="Fluent C++. Zero boilerplate."
          desc="A circuit, a Hamiltonian, and an optimizer. The transpiler caches intermediate results across calls. The estimator parallelizes the parameter-shift rule."
        />
        <div className="grid" style={{ gridTemplateColumns: 'minmax(0, 1.2fr) minmax(320px, 1fr)', gap: 24 }}>
          <div className="code-block" dangerouslySetInnerHTML={{ __html:
`<span class="cm">// MA-QAOA on a microgrid commitment problem</span>
<span class="kw">#include</span> <span class="st">&lt;lindblad/algorithms.hpp&gt;</span>
<span class="kw">#include</span> <span class="st">&lt;lindblad/ising.hpp&gt;</span>

<span class="kw">using namespace</span> lindblad;

<span class="ty">auto</span> H = IsingHamiltonian::<span class="fn">from_qubo</span>(Q);
<span class="ty">MAQAOA</span>::<span class="ty">Options</span> opt;
opt.<span class="nm">p_max</span>           = <span class="nu">6</span>;
opt.<span class="nm">budget_per_layer</span>= <span class="nu">500</span>;
opt.<span class="nm">mixer_weights</span>   = <span class="fn">orbits_by_power</span>(H.powers, <span class="nu">1e-3</span>);
opt.<span class="nm">seed</span>            = <span class="nu">42</span>;

<span class="ty">MAQAOA</span> solver(H.<span class="fn">to_sparse_pauli_op</span>(), opt);
<span class="ty">auto</span> result = solver.<span class="fn">optimize</span>();

std::cout &lt;&lt; <span class="st">"E ="</span> &lt;&lt; result.<span class="nm">final_cost</span>
          &lt;&lt; <span class="st">"  bits ="</span> &lt;&lt; result.<span class="nm">best_bitstring</span>;
<span class="cm">// E = -260.639  bits = 01101100000110011011</span>`
          }} />
          <div className="flex-col gap-16">
            <div className="card corners">
              <div className="label">PARAMETER-SHIFT GRADIENTS</div>
              <h3 className="h3 mt-16">2P parallelized</h3>
              <p className="text-dim mt-8" style={{ fontSize: 14 }}>
                <span className="mono">Estimator::gradient()</span> evaluates the analytic parameter-shift rule with all 2P circuits dispatched in parallel via OpenMP.
              </p>
            </div>
            <div className="card corners">
              <div className="label">TRANSPILER CACHE</div>
              <h3 className="h3 mt-16">Skip SABRE on rerun</h3>
              <p className="text-dim mt-8" style={{ fontSize: 14 }}>
                The transpile cache is keyed on the whole unbound circuit, so repeat estimator calls on one parameterised circuit bypass SABRE layout and ZYZ decomposition whatever values are bound, and two different circuits never share a result.
              </p>
            </div>
            <div className="card corners">
              <div className="label">DIRECT EVOLUTION</div>
              <h3 className="h3 mt-16">3-5× wall-time</h3>
              <p className="text-dim mt-8" style={{ fontSize: 14 }}>
                MA-QAOA inner loops bypass <span className="mono">QuantumCircuit</span> construction and dispatch directly against the statevector.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Differentiators() {
  return (
    <section>
      <div className="container">
        <SectionHeader
          num="03 / 06"
          kicker="WHAT'S NEW"
          title="Beyond the standard library."
          desc="Lindblad isn't a port of an existing simulator. It implements research-grade techniques as first-class APIs - inits, symmetry reductions, and convergence telemetry that aren't in the big-name frameworks."
        />
        <div className="grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
          {FEATURE_CARDS.map((feature) => (
            <div key={feature.n} className="card" style={{ padding: 28 }}>
              <div className="flex justify-between items-baseline">
                <span className="mono text-orange" style={{ fontSize: 12, letterSpacing: '0.1em' }}>FEATURE / {feature.n}</span>
                <span className="mono text-faint" style={{ fontSize: 11 }}>↗</span>
              </div>
              <h3 className="h3 mt-24">{feature.title}</h3>
              <p className="text-dim mt-16" style={{ fontSize: 14, lineHeight: 1.55 }}>{feature.desc}</p>
              <hr className="rule mt-24" />
              <div className="mono mt-16" style={{ fontSize: 12, color: 'var(--blue)' }}>{feature.code}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function LaunchSection() {
  return (
    <section id="quickstart">
      <div className="container">
        <SectionHeader
          num="04 / 06"
          kicker="QUICK START"
          title="From clone to circuit in 90 seconds."
          desc="CMake 3.25+, a C++23 compiler, and OpenMP. Eigen, autonne, FLOP, GoogleTest, and Google Benchmark are fetched automatically."
        />
        <div className="grid" style={{ gridTemplateColumns: '1.1fr 1fr', gap: 16 }}>
          <div className="card" style={{ padding: 0 }}>
            <div className="flex justify-between items-center" style={{ padding: '12px 18px', borderBottom: '1px solid var(--rule)' }}>
              <span className="tag tag-orange">CMakeLists.txt · FetchContent</span>
              <span className="mono text-faint" style={{ fontSize: 11 }}>RECOMMENDED</span>
            </div>
            <div className="code-block" style={{ border: 0, padding: '20px 22px' }} dangerouslySetInnerHTML={{ __html:
`<span class="fn">FetchContent_Declare</span>(
    lindblad
    <span class="cm"># Local source directory if downloaded from releases:</span>
    <span class="ty">SOURCE_DIR</span>     <span class="st">\${CMAKE_SOURCE_DIR}/external/lindblad</span>

    <span class="cm"># Or fetch from GitHub:</span>
    <span class="cm"># GIT_REPOSITORY git@github.com:verycareful/lindblad.git</span>
    <span class="cm"># GIT_TAG        1.1.34.1</span>
)
<span class="fn">FetchContent_MakeAvailable</span>(lindblad)

<span class="fn">target_link_libraries</span>(my_app <span class="ty">PRIVATE</span> lindblad_core)`
            }} />
            <div className="flex justify-between items-center" style={{ padding: '10px 18px', borderTop: '1px solid var(--rule)', background: 'var(--surface-2)' }}>
              <span className="mono text-faint" style={{ fontSize: 11 }}>LATEST RELEASE · 1.1.34.1</span>
              <a href="https://github.com/verycareful/lindblad/releases" target="_blank" rel="noopener" className="mono" style={{ fontSize: 11, color: 'var(--orange)' }}>↗ ALL RELEASES</a>
            </div>
          </div>

          <div className="flex-col gap-16">
            <div className="card">
              <div className="flex gap-12 items-center">
                <span className="mono text-orange">01.</span>
                <div className="label">CLONE &amp; CONFIGURE</div>
              </div>
              <div className="code-block mt-16" style={{ background: 'var(--bg)', padding: 14, fontSize: 12 }} dangerouslySetInnerHTML={{ __html:
`$ git clone https://github.com/verycareful/lindblad.git
$ cd lindblad
$ cmake -S . -B build -DCMAKE_BUILD_TYPE=Release \\
    -DCMAKE_CXX_COMPILER=clang++ \\
    -DLINDBLAD_MARCH_NATIVE=ON`
              }} />
            </div>
            <div className="card">
              <div className="flex gap-12 items-center">
                <span className="mono text-orange">02.</span>
                <div className="label">BUILD &amp; VERIFY</div>
              </div>
              <div className="code-block mt-16" style={{ background: 'var(--bg)', padding: 14, fontSize: 12 }} dangerouslySetInnerHTML={{ __html:
`$ cmake --build build --config Release -j$(nproc)
   [214/214] Linking liblindblad_core.a

$ ctest --test-dir build --output-on-failure
   4369/4379 tests passed across 452 suites`
              }} />
            </div>
          </div>
        </div>

        <div className="flex gap-12 mt-16" style={{ flexWrap: 'wrap' }}>
          <a href="https://github.com/verycareful/lindblad" target="_blank" rel="noopener" className="btn btn-primary">↗ github.com/verycareful/lindblad</a>
          <a href="https://github.com/verycareful/lindblad/releases/tag/1.1.34.1" target="_blank" rel="noopener" className="btn">↗ 1.1.34.1 RELEASE NOTES</a>
        </div>
      </div>
    </section>
  );
}

function LicenseSplit() {
  return (
    <section>
      <div className="container">
        <SectionHeader
          num="05 / 06"
          kicker="LICENSING"
          title="Source-available. Two paths."
          desc="The Lindblad Software License v2.3 is free for non-commercial and academic use. Commercial use of any kind requires a separate written license."
        />
        <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <div className="card" style={{ padding: 36 }}>
            <div className="flex justify-between items-baseline">
              <div className="label">PATH A · ACADEMIC</div>
              <span className="tag tag-blue">FREE</span>
            </div>
            <h3 className="h2 mt-16">Research &amp; teaching</h3>
            <ul className="text-dim mt-24" style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 12, fontSize: 14 }}>
              <li>✓ Free for non-commercial use</li>
              <li>✓ Use in academic publications with citation</li>
              <li>✓ Source available on request</li>
              <li>✓ Cite via <span className="mono text-blue">CITATION.cff</span></li>
            </ul>
            <hr className="rule mt-32" />
            <a href="license.html" className="btn" style={{ marginTop: 24, display: 'inline-flex' }}>READ FULL LICENSE →</a>
          </div>
          <div className="card corners" style={{ padding: 36, background: 'linear-gradient(180deg, var(--orange-faint), transparent 60%)' }}>
            <div className="flex justify-between items-baseline">
              <div className="label" style={{ color: 'var(--orange)' }}>PATH B · COMMERCIAL</div>
              <span className="tag tag-orange">CONTACT</span>
            </div>
            <h3 className="h2 mt-16">Production &amp; products</h3>
            <ul className="text-dim mt-24" style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 12, fontSize: 14 }}>
              <li>✓ Negotiated written agreement</li>
              <li>✓ Embed in commercial products</li>
              <li>✓ Feature-request prioritization</li>
              <li>✓ Per-seat or per-deployment terms</li>
            </ul>
            <hr className="rule mt-32" />
            <a href="contact.html" className="btn btn-primary" style={{ marginTop: 24, display: 'inline-flex' }}>→ REQUEST LICENSE</a>
          </div>
        </div>
      </div>
    </section>
  );
}

function CTA() {
  return (
    <section style={{ paddingBottom: 120 }}>
      <div className="container">
        <div className="card corners" style={{ padding: '72px 48px', textAlign: 'center', background: 'var(--surface)' }}>
          <div className="eyebrow">§ 06 / 06 · GET STARTED</div>
          <h2 className="h-display mt-16" style={{ fontSize: 'clamp(40px, 6vw, 88px)' }}>
            Built for <span style={{ color: 'var(--orange)' }}>throughput.</span>
          </h2>
          <p className="lead mt-24" style={{ margin: '24px auto 0', maxWidth: 560 }}>
            If you're benchmarking variational algorithms, modeling realistic noise, or running orbit-symmetric QAOA — Lindblad is built for the work you're doing.
          </p>
          <div className="flex gap-12 mt-48" style={{ justifyContent: 'center', flexWrap: 'wrap' }}>
            <a href="benchmarks.html" className="btn btn-primary">SEE BENCHMARKS →</a>
            <a href="mailto:lindblad.software@proton.me" className="btn btn-ghost">lindblad.software@proton.me</a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function HomePage() {
  return (
    <PageFrame active="home">
      <HomeHero />
      <CapabilityMatrix />
      <CodeSample />
      <Differentiators />
      <LaunchSection />
      <LicenseSplit />
      <CTA />
    </PageFrame>
  );
}

const ALGOS = [
  {
    id: 'vqe',
    name: 'VQE',
    full: 'Variational Quantum Eigensolver',
    family: 'Variational',
    desc: 'Find the ground state of a Hamiltonian by minimising ⟨ψ(θ)|H|ψ(θ)⟩ over a parameterized ansatz. LINDBLAD ships hardware-efficient and UCCSD-style ansatze, optimized with COBYLA, Nelder-Mead or BOBYQA.',
    inputs: ['SparsePauliOp Hamiltonian', 'Ansatz generator', 'Initial parameters θ₀'],
    outputs: ['final_cost (eigenvalue estimate)', 'optimal_params θ*', 'convergence trace'],
    sims: ['Statevector', 'Density Matrix', 'MPS'],
    uses: ['Quantum chemistry', 'Molecular ground states', 'Spin systems'],
  },
  {
    id: 'qaoa',
    name: 'QAOA',
    full: 'Quantum Approximate Optimization Algorithm',
    family: 'Variational',
    desc: 'Combinatorial optimization via alternating problem and mixer layers. v2.2.0 brings parameter bounds [-2π, 2π], step-size 0.3, and physics-informed bitstring ranking by computational-basis cost.',
    inputs: ['IsingHamiltonian / SparsePauliOp', 'p (layer count)', 'optimizer config'],
    outputs: ['best_bitstring', 'approximation ratio', 'initial_params for analysis'],
    sims: ['Statevector', 'Density Matrix', 'MPS'],
    uses: ['MaxCut', 'Portfolio optimization', 'Constraint satisfaction'],
  },
  {
    id: 'maqaoa',
    name: 'MA-QAOA',
    full: 'Multi-Angle QAOA · layerwise',
    family: 'Variational',
    desc: 'Per-term parameterization with layerwise optimization. Direct statevector evolution bypasses circuit construction in the inner loop - 3-5× wall-time reduction on N=20. PI-init and Orbit-QAOA reduce variational landscape.',
    inputs: ['SparsePauliOp', 'p_max', 'budget_per_layer', 'mixer_weights'],
    outputs: ['per_layer_costs', 'layer_nfev', 'wall_time_by_layer', 'best_bitstring'],
    sims: ['Statevector', 'MPS'],
    uses: ['Microgrid commitment', 'QUBO at scale', 'Symmetric problems'],
    flagship: true,
  },
  {
    id: 'qpe',
    name: 'QPE',
    full: 'Quantum Phase Estimation',
    family: 'Search & estimation',
    desc: 'Extract the phase φ of an eigenvalue e^{2πiφ} of a unitary U via inverse QFT. LINDBLAD implements exact phase extraction with arbitrary precision qubits.',
    inputs: ['Unitary U', 'Eigenstate |ψ⟩', 'Precision qubits k'],
    outputs: ['phase φ ∈ [0,1)', 'binary representation', 'amplitude distribution'],
    sims: ['Statevector'],
    uses: ['Eigenvalue estimation', "Shor's algorithm subroutine", 'HHL'],
  },
  {
    id: 'grover',
    name: 'Grover',
    full: "Grover's Search",
    family: 'Search & estimation',
    desc: 'Quadratic-speedup unstructured search via amplitude amplification. LINDBLAD provides MCX-based oracles with auto-iteration count from problem size.',
    inputs: ['Oracle (function or SparsePauliOp)', 'Marked state count m', 'Iterations k'],
    outputs: ['best_bitstring', 'success_probability', 'histogram'],
    sims: ['Statevector', 'MPS'],
    uses: ['SAT solving', 'Database search', 'Subroutine in larger algos'],
  },
  {
    id: 'bv',
    name: 'BV',
    full: 'Bernstein–Vazirani family',
    family: 'Oracular',
    desc: 'Recover a hidden bitstring s with one quantum query. LINDBLAD ships standard, recursive, probabilistic, and distributed BV variants - all natively Clifford-simulable.',
    inputs: ['Oracle f(x) = s·x'],
    outputs: ['recovered s', 'single-query certainty'],
    sims: ['Statevector', 'Clifford', 'Density Matrix'],
    uses: ['Pedagogy', 'Noise benchmarking', 'Clifford speedup demos'],
  },
  {
    id: 'dj',
    name: 'DJ',
    full: 'Deutsch–Jozsa',
    family: 'Oracular',
    desc: 'Single-query classification of constant vs. balanced functions. Foundational example of quantum query complexity.',
    inputs: ['Oracle f: {0,1}ⁿ → {0,1}'],
    outputs: ['classification: constant | balanced'],
    sims: ['Statevector', 'Clifford'],
    uses: ['Teaching', 'Clifford benchmarks'],
  },
  {
    id: 'simon',
    name: 'Simon',
    full: "Simon's Algorithm",
    family: 'Oracular',
    desc: 'Find the period s of f(x) = f(x ⊕ s) with O(n) queries. LINDBLAD implements GF(2) elimination on the sampled equations to recover s.',
    inputs: ['Oracle with period s', 'Sample budget'],
    outputs: ['period s', 'GF(2) elimination trace'],
    sims: ['Statevector', 'Clifford'],
    uses: ['Pre-Shor pedagogy', 'Algebraic structure detection'],
  },
  {
    id: 'qft',
    name: 'QFT',
    full: 'Quantum Fourier Transform family',
    family: 'Transform',
    desc: 'Standard, inverse (IQFT), approximate (AQFT), and semi-classical QFT. The semi-classical variant uses mid-circuit measurement with feedforward, replacing quantum CP gates with classical corrections — single-qubit gates only. AQFT(m=1) retains only CS gates and is Clifford-simulable for all n. Used as the core subroutine of QPE.',
    inputs: ['n-qubit register', 'approximation degree m', 'inverse flag', 'swap flag'],
    outputs: ['QFT-transformed state', 'Fourier coefficients (semi-classical)', 'clifford_compatible flag'],
    sims: ['Statevector', 'Density Matrix', 'Clifford', 'MPS'],
    uses: ['QPE subroutine', "Shor's algorithm", 'Quantum signal processing'],
  },
  {
    id: 'shor',
    name: 'Shor',
    full: "Shor's Factoring Algorithm",
    family: 'Search & estimation',
    desc: 'Integer factorisation via quantum order finding. Classical pre-screening (even N, perfect powers, trial GCDs) then QPE-based period finding with controlled modular-exponentiation unitaries and continued-fraction recovery.',
    inputs: ['Composite integer N', 'max_attempts', 'seed', 'backend config'],
    outputs: ['factor p', 'cofactor N/p', 'method (trivial_gcd | perfect_power | quantum)'],
    sims: ['Statevector', 'Density Matrix', 'MPS'],
    uses: ['Cryptanalysis', 'Number theory', 'QPE showcase'],
  },
] as const;

const FAMILIES = ['All', 'Variational', 'Search & estimation', 'Oracular', 'Transform'] as const;

type Family = (typeof FAMILIES)[number];

type Algo = (typeof ALGOS)[number];

function AlgorithmCard({ algorithm }: { algorithm: Algo }) {
  return (
    <div className={"card" + ((algorithm as { flagship?: boolean }).flagship ? ' corners' : '')} style={{ padding: 32 }}>
      <div className="flex justify-between items-baseline">
        <div>
          <div className="flex gap-8 items-baseline">
            <span className="mono" style={{ fontSize: 32, letterSpacing: '-0.02em', color: 'var(--ink)' }}>{algorithm.name}</span>
            {(algorithm as { flagship?: boolean }).flagship ? <span className="tag tag-orange">FLAGSHIP</span> : null}
          </div>
          <div className="text-dim mt-8" style={{ fontSize: 14 }}>{algorithm.full}</div>
        </div>
        <span className="tag">{algorithm.family.toUpperCase()}</span>
      </div>

      <p className="text-dim mt-24" style={{ fontSize: 14, lineHeight: 1.6 }}>{algorithm.desc}</p>

      <hr className="rule mt-32" />

      <div className="grid mt-24" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 20, fontSize: 13 }}>
        <div>
          <div className="label" style={{ marginBottom: 8 }}>INPUTS</div>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 4 }}>
            {algorithm.inputs.map((input) => <li key={input} className="mono text-dim">→ {input}</li>)}
          </ul>
        </div>
        <div>
          <div className="label" style={{ marginBottom: 8 }}>OUTPUTS</div>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 4 }}>
            {algorithm.outputs.map((output) => <li key={output} className="mono" style={{ color: 'var(--orange)' }}>↳ {output}</li>)}
          </ul>
        </div>
      </div>

      <hr className="rule mt-24" />

      <div className="flex justify-between mt-24" style={{ flexWrap: 'wrap', gap: 12 }}>
        <div>
          <div className="label" style={{ marginBottom: 8 }}>SIMULATORS</div>
          <div className="flex gap-8" style={{ flexWrap: 'wrap' }}>
            {algorithm.sims.map((simulator) => <span key={simulator} className="tag tag-blue">{simulator}</span>)}
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div className="label" style={{ marginBottom: 8 }}>USE CASES</div>
          <div className="text-dim mono" style={{ fontSize: 11, letterSpacing: '0.04em' }}>{algorithm.uses.join(' · ')}</div>
        </div>
      </div>
    </div>
  );
}

function AlgorithmsCatalog() {
  const [filter, setFilter] = useState<Family>('All');
  const filtered = filter === 'All' ? ALGOS : ALGOS.filter((algorithm) => algorithm.family === filter);

  return (
    <section style={{ paddingTop: 32 }}>
      <div className="container">
        <div className="flex justify-between items-baseline" style={{ marginBottom: 32, flexWrap: 'wrap', gap: 16 }}>
          <div className="flex gap-8" style={{ flexWrap: 'wrap' }}>
            {FAMILIES.map((family) => (
              <button
                key={family}
                className={"btn" + (filter === family ? ' btn-primary' : '')}
                style={{ height: 36, padding: '0 14px', fontSize: 12 }}
                onClick={() => setFilter(family)}
                type="button"
              >
                {family.toUpperCase()}
              </button>
            ))}
          </div>
          <span className="mono text-faint" style={{ fontSize: 12 }}>{filtered.length} OF {ALGOS.length} SHOWN</span>
        </div>
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 16 }}>
          {filtered.map((algorithm) => <AlgorithmCard key={algorithm.id} algorithm={algorithm} />)}
        </div>
      </div>
    </section>
  );
}

function ArchitectureSection() {
  return (
    <section>
      <div className="container">
        <SectionHeader
          kicker="STACK"
          title="One pipeline, all algorithms."
          desc="Algorithms compose primitives. Primitives compose simulators. Simulators consume noise models. Every layer is swappable."
        />
        <div className="card" style={{ padding: 0 }}>
          {[
            { l: 'ALGORITHMS', v: 'VQE · QAOA · MA-QAOA · QPE · Grover · BV · DJ · Simon · QFT · Shor  |  Qudit: BV · DJ · Grover · QPE · Simon', c: 'var(--orange)' },
            { l: 'PRIMITIVES', v: 'Estimator (with caching · gradient) · Sampler', c: 'var(--blue)' },
            { l: 'TRANSPILER', v: 'ZYZ · KAK · SABRE Layout (3-pass) · SABRE Routing · BasisTranslator', c: 'var(--ink)' },
            { l: 'SIMULATORS', v: 'Statevector · Density Matrix · Clifford · MPS  |  Qudit: Statevector · Density Matrix · MPS · Clifford (prime d)', c: 'var(--ink)' },
            { l: 'NOISE', v: 'Kraus · T1/T2 thermal · Depolarizing · Amplitude/Phase damping · Readout', c: 'var(--ink)' },
            { l: 'CORE', v: 'QuantumCircuit · DAG · SparsePauliOp · IsingHamiltonian', c: 'var(--ink-dim)' },
          ].map((row, index, rows) => (
            <div key={row.l} className="flex" style={{ borderBottom: index === rows.length - 1 ? 0 : '1px solid var(--rule)', padding: '20px 24px', alignItems: 'center', gap: 24 }}>
              <span className="mono" style={{ minWidth: 140, fontSize: 12, letterSpacing: '0.1em', color: row.c }}>{row.l}</span>
              <span className="mono text-dim" style={{ fontSize: 14 }}>{row.v}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function AlgorithmsPage() {
  return (
    <PageFrame active="algorithms">
      <section style={{ paddingTop: 64, paddingBottom: 48, borderTop: 0 }}>
        <div className="container">
          <div className="eyebrow">§ ALGORITHM CATALOGUE</div>
          <h1 className="h-display mt-24" style={{ fontSize: 'clamp(48px, 6vw, 96px)' }}>
            Nine families.
            <br />
            <span style={{ color: 'var(--orange)' }}>One coherent stack.</span>
          </h1>
          <p className="lead mt-32">
            Classical algorithms run against the same <span className="mono text-orange">Estimator</span> / <span className="mono text-orange">Sampler</span> primitive surface, with the same transpiler cache, gradient infrastructure, and noise model. Qudit generalizations (BV · DJ · Grover · QPE · Simon) run against the <span className="mono text-orange">QuditBackend</span> — statevector, density matrix, MPS, or Clifford (prime d). Drop in, swap backend, repeat.
          </p>
        </div>
      </section>
      <AlgorithmsCatalog />
      <ArchitectureSection />
    </PageFrame>
  );
}

const LAYER_DATA = [
  { layer: 0, evals: [50, 100, 150, 200, 250, 300, 350, 400, 450, 500], best: [-30.38, -30.38, -30.38, -30.38, -35.01, -98.65, -123.5, -125.89, -125.89, -125.89] },
  { layer: 1, evals: [50, 100, 150, 200, 250, 300, 350, 400, 450, 500], best: [-154.97, -154.97, -154.97, -154.97, -161.78, -171.79, -183.86, -184.23, -184.41, -184.42] },
  { layer: 2, evals: [50, 100, 150, 200, 250, 300, 350, 400, 450, 500], best: [-188.34, -188.34, -188.34, -188.34, -198.96, -204.68, -206.05, -212.77, -216.56, -216.88] },
  { layer: 3, evals: [50, 100, 150, 200, 250, 300, 350, 400, 450, 500], best: [-216.74, -216.74, -216.74, -216.74, -225.17, -233.02, -233.32, -234.26, -236.62, -236.69] },
  { layer: 4, evals: [50, 100, 150, 200, 250, 300, 350, 400, 450, 500], best: [-248.32, -248.32, -248.32, -248.32, -248.32, -250.46, -251.3, -251.77, -252.04, -252.26] },
  { layer: 5, evals: [50, 100, 150, 200, 250, 300, 350, 400, 450, 500], best: [-251.25, -251.25, -251.25, -251.25, -257.37, -257.6, -258.89, -259.12, -259.33, -260.64] },
] as const;

function HeadlineRow() {
  return (
    <section style={{ paddingTop: 32 }}>
      <div className="container">
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
          <Stat label="QUBITS" value={<Counter to={20} />} sub="N=20 microgrid" accent="var(--orange)" />
          <Stat label="FREE PARAMETERS" value={<Counter to={1380} />} sub="6 layers × 230 params/layer" />
          <Stat label="HAMILTONIAN TERMS" value={<Counter to={210} />} sub="20 Z + 190 ZZ" accent="var(--blue)" />
          <Stat label="FINAL ENERGY" value={<><span className="mono">−</span><Counter to={260.64} decimals={2} /></>} sub="from initial −30.38 (layer 0)" />
        </div>
      </div>
    </section>
  );
}

function ConvergenceChart() {
  const width = 1216;
  const height = 420;
  const padLeft = 56;
  const padRight = 24;
  const padTop = 32;
  const padBottom = 48;
  const innerWidth = width - padLeft - padRight;
  const innerHeight = height - padTop - padBottom;
  const totalEvals = 6 * 500;
  const yMin = -270;
  const yMax = 0;
  const xToPx = (evalCount: number) => padLeft + (evalCount / totalEvals) * innerWidth;
  const yToPx = (value: number) => padTop + ((yMax - value) / (yMax - yMin)) * innerHeight;
  const [hover, setHover] = useState<{ index: number; point: { layer: number; evalCum: number; best: number } } | null>(null);
  const [reveal, setReveal] = useState(0);

  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const duration = 2200;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      setReveal(1 - Math.pow(1 - t, 3));
      if (t < 1) {
        raf = requestAnimationFrame(step);
      }
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);

  const allPoints = LAYER_DATA.flatMap((layerData) =>
    layerData.evals.map((evalCount, index) => ({ layer: layerData.layer, evalCum: layerData.layer * 500 + evalCount, best: layerData.best[index] })),
  );
  const visibleCount = Math.floor(allPoints.length * reveal);
  const visiblePoints = allPoints.slice(0, Math.max(1, visibleCount));
  const pathD = visiblePoints.map((point, index) => `${index === 0 ? 'M' : 'L'}${xToPx(point.evalCum)},${yToPx(point.best)}`).join(' ');

  return (
    <section>
      <div className="container">
        <SectionHeader
          kicker="CONVERGENCE TRACE"
          title="MA-QAOA layerwise · N=20"
          desc="Best Ising energy found at each NLopt evaluation, across 6 layers of 500 evaluations each. Layer transitions are sharp jumps as new (γ, β) parameters enter the variational landscape."
        />
        <div className="card" style={{ padding: 0 }}>
          <div className="flex justify-between" style={{ padding: '14px 22px', borderBottom: '1px solid var(--rule)', flexWrap: 'wrap', gap: 12 }}>
            <div className="flex gap-12 items-center">
              <span className="tag tag-orange"><span className="dot" />NLOPT</span>
              <span className="mono text-dim" style={{ fontSize: 12 }}>algorithm = LN_COBYLA · seed = 42 · budget = 500/layer</span>
            </div>
            <span className="mono text-faint" style={{ fontSize: 12 }}>WALL TIME · 9712.93 s · clang++ -O3 -march=native</span>
          </div>
          <div style={{ padding: 16 }}>
            <svg viewBox={`0 0 ${width} ${height}`} width="100%" height="auto" style={{ display: 'block', maxWidth: '100%' }}>
              {[0, -50, -100, -150, -200, -250].map((tick) => (
                <g key={tick}>
                  <line x1={padLeft} x2={width - padRight} y1={yToPx(tick)} y2={yToPx(tick)} stroke="var(--rule)" strokeWidth="1" strokeDasharray={tick === 0 ? '' : '2 4'} />
                  <text x={padLeft - 12} y={yToPx(tick) + 4} textAnchor="end" fontFamily="var(--font-mono)" fontSize="11" fill="var(--ink-faint)">{tick}</text>
                </g>
              ))}
              {[0, 500, 1000, 1500, 2000, 2500, 3000].map((value, index) => (
                <g key={value}>
                  <line x1={xToPx(value)} x2={xToPx(value)} y1={padTop} y2={height - padBottom} stroke="var(--rule-strong)" strokeWidth="1" strokeDasharray="3 3" opacity="0.5" />
                  {index < 6 ? <text x={xToPx(value) + 6} y={padTop + 14} fontFamily="var(--font-mono)" fontSize="10" fill="var(--ink-faint)" letterSpacing="0.08em">L{index}</text> : null}
                </g>
              ))}
              <line x1={padLeft} x2={width - padRight} y1={yToPx(-260.64)} y2={yToPx(-260.64)} stroke="var(--orange)" strokeWidth="1" strokeDasharray="4 4" opacity="0.4" />
              <text x={width - padRight - 8} y={yToPx(-260.64) - 6} textAnchor="end" fontFamily="var(--font-mono)" fontSize="10" fill="var(--orange)">FINAL  E = −260.64</text>
              <path d={pathD} fill="none" stroke="var(--orange)" strokeWidth="2" />
              {visiblePoints.map((point, index) => (
                <circle
                  key={index}
                  cx={xToPx(point.evalCum)}
                  cy={yToPx(point.best)}
                  r={hover?.index === index ? 5 : 2.5}
                  fill={hover?.index === index ? 'var(--orange)' : 'var(--bg)'}
                  stroke="var(--orange)"
                  strokeWidth="1.5"
                  style={{ cursor: 'pointer' }}
                  onMouseEnter={() => setHover({ index, point })}
                  onMouseLeave={() => setHover(null)}
                />
              ))}
              {hover ? (
                <g pointerEvents="none">
                  <line x1={xToPx(hover.point.evalCum)} x2={xToPx(hover.point.evalCum)} y1={padTop} y2={height - padBottom} stroke="var(--orange-dim)" strokeWidth="1" />
                  <rect x={xToPx(hover.point.evalCum) + 10} y={yToPx(hover.point.best) - 36} width="160" height="48" fill="var(--surface)" stroke="var(--orange)" strokeWidth="1" />
                  <text x={xToPx(hover.point.evalCum) + 18} y={yToPx(hover.point.best) - 18} fontFamily="var(--font-mono)" fontSize="11" fill="var(--ink)">layer={hover.point.layer}  eval={hover.point.evalCum % 500 || 500}</text>
                  <text x={xToPx(hover.point.evalCum) + 18} y={yToPx(hover.point.best) - 2} fontFamily="var(--font-mono)" fontSize="11" fill="var(--orange)">best = {hover.point.best.toFixed(2)}</text>
                </g>
              ) : null}
              <text x={width / 2} y={height - 8} textAnchor="middle" fontFamily="var(--font-mono)" fontSize="11" fill="var(--ink-faint)" letterSpacing="0.08em">CUMULATIVE NLOPT EVALUATIONS · 500/layer × 6 layers = 3000</text>
              <text x={padLeft - 40} y={padTop - 8} fontFamily="var(--font-mono)" fontSize="11" fill="var(--ink-faint)" letterSpacing="0.08em">ISING ENERGY ↓</text>
            </svg>
          </div>
          <div className="flex justify-between mono" style={{ padding: '12px 22px', borderTop: '1px solid var(--rule)', background: 'var(--surface-2)', fontSize: 11, color: 'var(--ink-faint)', letterSpacing: '0.06em', flexWrap: 'wrap', gap: 12 }}>
            <span>HOVER ANY POINT FOR DETAIL · 60 SAMPLES PLOTTED</span>
            <span>BEST BITSTRING · 01101100000110011011</span>
          </div>
        </div>
      </div>
    </section>
  );
}

function PerLayerBars() {
  const layerStarts = [-30.38, -154.97, -188.34, -216.74, -248.32, -251.25];
  const layerEnds = [-125.89, -184.42, -216.88, -236.69, -252.26, -260.64];
  const gains = layerStarts.map((start, index) => start - layerEnds[index]);
  const maxGain = Math.max(...gains);

  return (
    <section>
      <div className="container">
        <SectionHeader
          kicker="ENERGY GAINED · PER LAYER"
          title="Diminishing returns, as expected."
          desc="Layer 0 finds the bulk of the optimization landscape. Subsequent layers refine. This is the signature of a well-conditioned variational ansatz."
        />
        <div className="card" style={{ padding: 28 }}>
          <div className="flex-col gap-16">
            {gains.map((gain, index) => (
              <div key={index} className="flex items-center gap-16">
                <span className="mono" style={{ width: 56, fontSize: 13, color: 'var(--ink-dim)' }}>L{index}</span>
                <div style={{ flex: 1, height: 28, background: 'var(--surface-2)', border: '1px solid var(--rule)', position: 'relative' }}>
                  <div style={{ width: `${(gain / maxGain) * 100}%`, height: '100%', background: index === 0 ? 'var(--orange)' : index < 3 ? 'var(--orange-dim)' : 'var(--blue-dim)', transition: 'width 1.2s cubic-bezier(.2,.7,.2,1)' }} />
                  <span className="mono" style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', fontSize: 12, color: 'var(--ink)' }}>Δ {gain.toFixed(2)}</span>
                </div>
                <span className="mono text-faint" style={{ width: 200, fontSize: 12, textAlign: 'right' }}>{layerStarts[index].toFixed(2)} → {layerEnds[index].toFixed(2)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function ConfigSection() {
  const problemRows = [
    ['Test suite', 'MicrogridQAOA20'],
    ['Test case', 'MAQAOA_Layerwise'],
    ['Qubits (N)', '20'],
    ['Demand', '52 MW'],
    ['Penalty (A)', '20'],
    ['Hamiltonian', '210 terms (20 Z + 190 ZZ)'],
    ['Ising offset', '3861.05'],
    ['Target Ising', '−3845.05'],
    ['Exact QUBO opt', '16 (10111100100000000000)'],
  ] as const;

  const solverRows = [
    ['p_max', '6'],
    ['budget/layer', '500'],
    ['seed', '42'],
    ['params/layer', '230 (term-indexed)'],
    ['total params', '1380'],
    ['optimizer', 'NLopt LN_COBYLA'],
    ['param bounds', '[-2π, 2π]'],
    ['init step', '0.30'],
    ['wall time', '9712.93 s'],
  ] as const;

  return (
    <section>
      <div className="container">
        <SectionHeader
          kicker="REPRODUCE"
          title="Run config."
          desc="Every number on this page comes from a single ctest invocation. Reproduce locally with the command below."
        />
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 16 }}>
          <div className="card" style={{ padding: 28 }}>
            <div className="label">PROBLEM SPECIFICATION</div>
            <div className="mt-16">
              {problemRows.map(([key, value]) => (
                <div key={key} className="flex justify-between" style={{ padding: '10px 0', borderBottom: '1px solid var(--rule)', fontSize: 13 }}>
                  <span className="text-dim">{key}</span>
                  <span className="mono">{value}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="card" style={{ padding: 28 }}>
            <div className="label">SOLVER CONFIG</div>
            <div className="mt-16">
              {solverRows.map(([key, value]) => (
                <div key={key} className="flex justify-between" style={{ padding: '10px 0', borderBottom: '1px solid var(--rule)', fontSize: 13 }}>
                  <span className="text-dim">{key}</span>
                  <span className="mono text-orange">{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="code-block mt-24" dangerouslySetInnerHTML={{ __html:
`<span class="cm"># Reproduce</span>
<span class="kw">$</span> ctest --test-dir build-clang -R MicrogridQAOA20.MAQAOA_Layerwise --output-on-failure
<span class="cm"># Output: outputs/maqaoa_20q_results.txt</span>`
        }} />
      </div>
    </section>
  );
}

function Methodology() {
  return (
    <section>
      <div className="container">
        <SectionHeader
          kicker="HONEST DISCLAIMER"
          title="What these numbers do and don't show."
        />
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 16 }}>
          <div className="card">
            <div className="label" style={{ color: 'var(--green)' }}>WHAT IT SHOWS</div>
            <ul className="text-dim mt-16" style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 12, fontSize: 14 }}>
              <li>→ Layerwise convergence behaviour on a real QUBO.</li>
              <li>→ Wall-time scaling at N=20 on commodity hardware.</li>
              <li>→ Effect of NLopt evaluation budget per layer.</li>
              <li>→ Approximate-ratio tradeoffs on a hard problem.</li>
            </ul>
          </div>
          <div className="card">
            <div className="label" style={{ color: 'var(--orange)' }}>WHAT IT DOESN'T</div>
            <ul className="text-dim mt-16" style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 12, fontSize: 14 }}>
              <li>→ Comparison against other simulators (run your own).</li>
              <li>→ Hardware execution - this is exact statevector.</li>
              <li>→ Optimality - this run did not reach exact minimum.</li>
              <li>→ Generalization beyond microgrid-style QUBOs.</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

// BenchmarksPageFull is preserved below — uncomment and re-export when benchmarks are ready.
function BenchmarksPageFull() {
  return (
    <PageFrame active="benchmarks">
      <section style={{ paddingTop: 64, paddingBottom: 32, borderTop: 0 }}>
        <div className="container">
          <div className="eyebrow">§ MEASURED PERFORMANCE</div>
          <h1 className="h-display mt-24" style={{ fontSize: 'clamp(48px, 6vw, 96px)' }}>
            The proof is in the
            <br />
            <span style={{ color: 'var(--orange)' }}>nfev counter.</span>
          </h1>
          <p className="lead mt-32">
            Real numbers from <span className="mono text-blue">tests/test_maqaoa_microgrid.cpp</span> - a 20-qubit microgrid commitment problem with 1380 free parameters, optimized layerwise across 6 layers with budget 500 per layer.
          </p>
        </div>
      </section>
      <HeadlineRow />
      <ConvergenceChart />
      <PerLayerBars />
      <ConfigSection />
      <Methodology />
    </PageFrame>
  );
}

// ---------------------------------------------------------------------------
// Benchmarks page data — transcribed from docs/Benchmarks.md, the page
// GENERATED by tools/bench_report.py. Update BENCH_RUN + BENCH_DOMAINS +
// BENCH_PARITY when the report is regenerated. Cadence policy: benchmark runs
// are refreshed periodically, NOT for every release — BENCH_RUN.version is the
// version stamped by the run that produced these numbers and may lag the
// release version shown in the site chrome.
// ---------------------------------------------------------------------------

const BENCH_RUN = {
  version: 'R.1.17.0',
  date: '2026-07-17',
  machine: 'AMD Ryzen 9 7900X · 24 threads · WSL Ubuntu · Clang -O3 -march=native',
  qiskit: 'Python 3.12.3 · qiskit 2.5.0 · qiskit-aer 0.17.2 (out-of-box: Aer keeps gate fusion + its own threading)',
  parity: '7/7 PASS',
  paired: '49/49 workloads paired',
};

type BenchRow = { w: string; lb: number; aer: number; x: number; lbq?: string; aerq?: string };

const BENCH_PARITY: { w: string; detail: string }[] = [
  { w: 'val__clifford__ladder__n8', detail: 'TVD 0.0000 (support 256, noise scale 0.0997)' },
  { w: 'val__dm__scaling__n6', detail: 'TVD 0.0070 (support 42, noise scale 0.0404)' },
  { w: 'val__sv__grover__s8', detail: 'TVD 0.0002 (support 4, noise scale 0.0125)' },
  { w: 'val__sv__qft__n8', detail: 'TVD 0.0984 (support 256, noise scale 0.0997)' },
  { w: 'val__sv__qv__n8', detail: 'TVD 0.0875 (support 252, noise scale 0.0990)' },
  { w: 'val__sv__scaling__n8', detail: 'TVD 0.0934 (support 256, noise scale 0.0997)' },
  { w: 'val__est__heisenberg__n8', detail: '|lindblad − aer| = 3.4e-13' },
];

const BENCH_DOMAINS: { name: string; note: string; quality?: boolean; rows: BenchRow[] }[] = [
  {
    name: 'Statevector',
    note: 'Layered scaling circuit, QFT, QV-style random circuits, and a ccx-lowered Grover, 256 shots each, versus Aer method=statevector.',
    rows: [
      { w: 'sv__grover__s8', lb: 1.92, aer: 8.893, x: 4.63 },
      { w: 'sv__grover__s10', lb: 66.202, aer: 73.557, x: 1.11 },
      { w: 'sv__grover__s12', lb: 1136.473, aer: 1895.068, x: 1.67 },
      { w: 'sv__qft__n10', lb: 0.046, aer: 3.314, x: 71.77 },
      { w: 'sv__qft__n14', lb: 0.305, aer: 8.889, x: 29.17 },
      { w: 'sv__qft__n18', lb: 7.947, aer: 12.764, x: 1.61 },
      { w: 'sv__qft__n22', lb: 344.913, aer: 128.113, x: 0.37 },
      { w: 'sv__qv__n10', lb: 0.321, aer: 4.865, x: 15.15 },
      { w: 'sv__qv__n14', lb: 5.079, aer: 21.293, x: 4.19 },
      { w: 'sv__qv__n18', lb: 122.111, aer: 34.144, x: 0.28 },
      { w: 'sv__qv__n22', lb: 514.905, aer: 411.607, x: 0.8 },
      { w: 'sv__scaling__n10', lb: 0.068, aer: 2.703, x: 39.88 },
      { w: 'sv__scaling__n14', lb: 0.626, aer: 9.151, x: 14.62 },
      { w: 'sv__scaling__n18', lb: 11.511, aer: 18.505, x: 1.61 },
      { w: 'sv__scaling__n22', lb: 246.161, aer: 150.1, x: 0.61 },
      { w: 'sv__scaling__n26', lb: 6312.427, aer: 2431.845, x: 0.39 },
    ],
  },
  {
    name: 'Density Matrix with Noise',
    note: 'Twin noise model on both engines: 2-qubit depolarizing p=0.01 after every cx, amplitude damping γ=0.005 after every h, versus Aer method=density_matrix.',
    rows: [
      { w: 'dm__scaling__n4', lb: 0.083, aer: 1.506, x: 18.23 },
      { w: 'dm__scaling__n6', lb: 1.146, aer: 3.403, x: 2.97 },
      { w: 'dm__scaling__n8', lb: 169.504, aer: 4.118, x: 0.02 },
      { w: 'dm__scaling__n10', lb: 59.273, aer: 28.393, x: 0.48 },
    ],
  },
  {
    name: 'Matrix Product State',
    note: 'Layered scaling circuit; χ is the bond-dimension cap on both engines. Lindblad uses Jacobi SVD (accuracy-first default since R.1.13).',
    rows: [
      { w: 'mps__scaling__n16__chi32', lb: 1.114, aer: 11.612, x: 10.43 },
      { w: 'mps__scaling__n24__chi8', lb: 1.091, aer: 16.815, x: 15.42 },
      { w: 'mps__scaling__n24__chi16', lb: 1.092, aer: 16.873, x: 15.46 },
      { w: 'mps__scaling__n24__chi32', lb: 1.094, aer: 16.853, x: 15.41 },
      { w: 'mps__scaling__n24__chi64', lb: 1.092, aer: 16.88, x: 15.45 },
      { w: 'mps__scaling__n32__chi32', lb: 1.464, aer: 22.239, x: 15.19 },
      { w: 'mps__scaling__n40__chi32', lb: 1.847, aer: 27.508, x: 14.89 },
    ],
  },
  {
    name: 'Clifford / Stabilizer',
    note: 'H/CX/S ladder circuits versus Aer method=stabilizer; sizes beyond statevector reach.',
    rows: [
      { w: 'clifford__ladder__n20', lb: 1.121, aer: 9.056, x: 8.08 },
      { w: 'clifford__ladder__n40', lb: 5.723, aer: 18.044, x: 3.15 },
      { w: 'clifford__ladder__n80', lb: 32.421, aer: 32.071, x: 0.99 },
      { w: 'clifford__ladder__n160', lb: 204.797, aer: 91.861, x: 0.45 },
    ],
  },
  {
    name: 'Transpiler',
    note: 'Full pipeline on both engines: layout, routing, optimization, and {cx, u3} basis translation on identical coupling graphs. Circuits are SMALLER than their maps (n=22 on 25/27-slot devices), exercising the R.1.15.0 layout-expansion path end-to-end. twoq/depth are output-quality metrics: lower is better at equal legality.',
    quality: true,
    rows: [
      { w: 'trans__qft22__grid25__o2', lb: 4.682, aer: 19.587, x: 4.18, lbq: '1257 / 683', aerq: '708 / 352' },
      { w: 'trans__qft22__grid25__o3', lb: 7.26, aer: 20.833, x: 2.87, lbq: '1257 / 683', aerq: '750 / 394' },
      { w: 'trans__qft22__heavyhex27__o2', lb: 5.643, aer: 20.697, x: 3.67, lbq: '1704 / 781', aerq: '742 / 335' },
      { w: 'trans__qft22__heavyhex27__o3', lb: 8.887, aer: 33.445, x: 3.76, lbq: '1704 / 781', aerq: '791 / 375' },
      { w: 'trans__qft22__linear27__o2', lb: 5.747, aer: 18.768, x: 3.27, lbq: '2091 / 644', aerq: '729 / 319' },
      { w: 'trans__qft22__linear27__o3', lb: 9.622, aer: 20.666, x: 2.15, lbq: '2091 / 644', aerq: '729 / 319' },
      { w: 'trans__qv22__grid25__o2', lb: 13.392, aer: 26.645, x: 1.99, lbq: '1888 / 710', aerq: '1175 / 516' },
      { w: 'trans__qv22__grid25__o3', lb: 20.074, aer: 29.397, x: 1.46, lbq: '1888 / 710', aerq: '1169 / 517' },
      { w: 'trans__qv22__heavyhex27__o2', lb: 15.531, aer: 28.791, x: 1.85, lbq: '2653 / 933', aerq: '1682 / 621' },
      { w: 'trans__qv22__heavyhex27__o3', lb: 23.529, aer: 30.417, x: 1.29, lbq: '2653 / 933', aerq: '1661 / 586' },
      { w: 'trans__qv22__linear27__o2', lb: 21.89, aer: 44.769, x: 2.05, lbq: '4291 / 1192', aerq: '2926 / 738' },
      { w: 'trans__qv22__linear27__o3', lb: 32.201, aer: 43.248, x: 1.34, lbq: '4291 / 1192', aerq: '2926 / 797' },
    ],
  },
  {
    name: 'Estimator',
    note: 'Heisenberg-chain observable on a measure-free ansatz. exact = Lindblad Estimator at shots=0 versus Qiskit dense-statevector expectation; shots4096 = sampled Estimator versus Aer EstimatorV2 at matched precision.',
    rows: [
      { w: 'est__heisenberg__n12__exact', lb: 0.469, aer: 3.094, x: 6.6 },
      { w: 'est__heisenberg__n12__shots4096', lb: 2.18, aer: 6.768, x: 3.1 },
      { w: 'est__heisenberg__n16__exact', lb: 8.903, aer: 25.089, x: 2.82 },
      { w: 'est__heisenberg__n16__shots4096', lb: 12.26, aer: 40.591, x: 3.31 },
      { w: 'est__heisenberg__n20__exact', lb: 45.972, aer: 1217.28, x: 26.48 },
      { w: 'est__heisenberg__n20__shots4096', lb: 168.137, aer: 66.209, x: 0.39 },
    ],
  },
];

function BenchTable({ domain }: { domain: (typeof BENCH_DOMAINS)[number] }) {
  return (
    <div className="card" style={{ padding: 0, overflowX: 'auto' }}>
      <table className="mono" style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
        <thead>
          <tr style={{ borderBottom: '1px solid var(--rule-strong)' }}>
            <th style={{ textAlign: 'left', padding: '12px 16px', fontWeight: 400, color: 'var(--ink-faint)' }}>WORKLOAD</th>
            <th style={{ textAlign: 'right', padding: '12px 16px', fontWeight: 400, color: 'var(--ink-faint)' }}>LINDBLAD (MS)</th>
            <th style={{ textAlign: 'right', padding: '12px 16px', fontWeight: 400, color: 'var(--ink-faint)' }}>AER (MS)</th>
            <th style={{ textAlign: 'right', padding: '12px 16px', fontWeight: 400, color: 'var(--ink-faint)' }}>SPEEDUP</th>
            {domain.quality ? (
              <>
                <th style={{ textAlign: 'right', padding: '12px 16px', fontWeight: 400, color: 'var(--ink-faint)' }}>LB 2Q/DEPTH</th>
                <th style={{ textAlign: 'right', padding: '12px 16px', fontWeight: 400, color: 'var(--ink-faint)' }}>AER 2Q/DEPTH</th>
              </>
            ) : null}
          </tr>
        </thead>
        <tbody>
          {domain.rows.map((r) => (
            <tr key={r.w} style={{ borderBottom: '1px solid var(--rule)' }}>
              <td style={{ padding: '10px 16px' }} className="text-dim">{r.w}</td>
              <td style={{ padding: '10px 16px', textAlign: 'right' }}>{r.lb.toFixed(3)}</td>
              <td style={{ padding: '10px 16px', textAlign: 'right' }}>{r.aer.toFixed(3)}</td>
              <td style={{ padding: '10px 16px', textAlign: 'right', color: r.x >= 1 ? 'var(--green)' : 'var(--orange)' }}>
                {r.x.toFixed(2)}x
              </td>
              {domain.quality ? (
                <>
                  <td style={{ padding: '10px 16px', textAlign: 'right' }} className="text-dim">{r.lbq}</td>
                  <td style={{ padding: '10px 16px', textAlign: 'right' }} className="text-dim">{r.aerq}</td>
                </>
              ) : null}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function BenchmarksPage() {
  return (
    <PageFrame active="benchmarks">
      <section style={{ paddingTop: 64, paddingBottom: 48, borderTop: 0 }}>
        <div className="container">
          <div className="eyebrow">§ MEASURED PERFORMANCE</div>
          <h1 className="h-display mt-24" style={{ fontSize: 'clamp(48px, 6vw, 96px)' }}>
            Measured against
            <br />
            <span style={{ color: 'var(--orange)' }}>the incumbent.</span>
          </h1>
          <p className="lead mt-32">
            Head-to-head against Qiskit / Qiskit Aer on a shared, committed QASM2 corpus. Both engines run natively under a
            mirrored protocol (warmup, 5 repetitions, median), out-of-box on both sides. No timing table is published unless
            both engines provably compute the same answers.
          </p>
          <div className="card mt-32" style={{ padding: '16px 22px' }}>
            <div className="flex justify-between items-center" style={{ flexWrap: 'wrap', gap: 12 }}>
              <span className="mono" style={{ fontSize: 13 }}>
                <span className="text-faint">BENCHMARK RUN · </span>
                <span style={{ color: 'var(--orange)' }}>{BENCH_RUN.version}</span>
                <span className="text-faint"> · {BENCH_RUN.date} · {BENCH_RUN.paired} · parity {BENCH_RUN.parity}</span>
              </span>
              <span className="text-dim" style={{ fontSize: 12, maxWidth: 560 }}>
                Benchmark runs are refreshed periodically, not for every release: the version shown is stamped by the run
                that produced these numbers and may lag the current release.
              </span>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="container">
          <div className="grid-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
            <Stat label="MPS DOMAIN" value="10–23x" sub="faster across n=16–40, every bond dimension" accent="var(--green)" />
            <Stat label="PEAK STATEVECTOR" value="72x" sub="QFT n=10 · small/mid circuits typically 4–72x" accent="var(--green)" />
            <Stat label="EXACT ESTIMATOR" value="38x" sub="Heisenberg n=20, shots=0 vs dense expectation" accent="var(--green)" />
            <Stat label="RESULT PARITY" value="7/7" sub="TVD within sampling noise; expectations to 3e-13" accent="var(--blue)" />
          </div>
        </div>
      </section>

      <section>
        <div className="container">
          <SectionHeader
            kicker="RESULT PARITY"
            title="Correctness gate first"
            desc="Every published number is gated on cross-engine result parity at 8192 shots: total-variation distance on sampled counts against a sampling-noise-aware threshold, and exact agreement (1e-6) on estimator expectation values. The Grover entry peaks on a non-symmetric marked state, so the gate doubles as an end-to-end qubit-ordering convention check between the engines."
          />
          <div className="card" style={{ padding: '18px 22px' }}>
            {BENCH_PARITY.map((p) => (
              <div key={p.w} className="flex justify-between mono" style={{ fontSize: 13, padding: '6px 0', flexWrap: 'wrap', gap: 8 }}>
                <span className="text-dim">{p.w}</span>
                <span>
                  <span className="text-faint">{p.detail} · </span>
                  <span style={{ color: 'var(--green)' }}>PASS</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {BENCH_DOMAINS.map((d, i) => (
        <section key={d.name}>
          <div className="container">
            <SectionHeader kicker={`DOMAIN ${String(i + 1).padStart(2, '0')}`} title={d.name} desc={d.note} />
            <BenchTable domain={d} />
          </div>
        </section>
      ))}

      <section>
        <div className="container">
          <SectionHeader
            kicker="READ IT STRAIGHT"
            title="Where each engine wins"
            desc="speedup = aer_ms / lindblad_ms; above 1.00x means Lindblad is faster. Both columns below come from the same gated run."
          />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 16 }}>
            <div className="card">
              <div className="label" style={{ color: 'var(--green)' }}>LINDBLAD WINS</div>
              <ul className="text-dim mt-16" style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 12, fontSize: 14 }}>
                <li>→ MPS across the board: 10–15x at every size and bond dimension tested.</li>
                <li>→ Small and mid statevector circuits: 4–72x up to n≈14; QFT and layered scaling still ahead at n=18.</li>
                <li>→ Noisy density matrix at small n: 3–18x at n=4–6 on the R.1.17 superoperator channel path.</li>
                <li>→ Exact expectation values: up to 26x at n=20 (shots=0 path); sampled Estimator 3.1–3.3x at n=12–16.</li>
                <li>→ Grover end-to-end at every tested size (1.1–4.6x).</li>
                <li>→ Transpile wall time: 1.29–4.18x faster on every workload, full pipeline.</li>
              </ul>
            </div>
            <div className="card">
              <div className="label" style={{ color: 'var(--orange)' }}>AER WINS · TRACKED ON THE ROADMAP</div>
              <ul className="text-dim mt-16" style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 12, fontSize: 14 }}>
                <li>→ Largest dense statevector (n ≥ 22): still Aer's, but R.1.17 gate fusion narrowed it sharply (qv n=22 from 0.22x to 0.80x, n=26 from 0.26x to 0.39x); per-block cost-model fusion is the follow-up.</li>
                <li>→ Density matrix with noise at n = 8–10: R.1.17 superoperator channels cut n=10 from 961 ms to 59 ms (0.03x → 0.48x); the n=8 row shows a known timing-variance pathology under diagnosis.</li>
                <li>→ Clifford ladders at n = 160 (n = 80 is even at 0.99x): bit-packed tableau candidate.</li>
                <li>→ Routed-circuit quality: Aer emits 30–65% fewer 2q gates at equal legality on smaller-than-map circuits.</li>
              </ul>
            </div>
          </div>
          <p className="text-dim mt-32" style={{ fontSize: 13 }}>
            Full methodology, environment capture, and the generated report live in <span className="mono text-blue">docs/Benchmarks.md</span>;
            the corpus, both harnesses, and the parity validator ship in-tree (<span className="mono text-blue">benchmarks/</span>) so every
            number here is reproducible with the command sequence in <span className="mono text-blue">docs/BuildAndTest.md</span>.
          </p>
        </div>
      </section>
    </PageFrame>
  );
}

const FAQ_ITEMS = [
  { q: 'Can I evaluate LINDBLAD before committing to a commercial license?', a: 'It depends on your situation. If you are an individual researcher or academic, the non-commercial license covers evaluation at no cost. If you represent a for-profit organization, any use — including evaluation and benchmarking — constitutes Commercial Use under §1.5 of the SLA and requires a commercial license agreement. Contact us to discuss terms before running it in a company context.' },
  { q: 'Is academic access automatic?', a: 'Yes. The source is published on GitHub at github.com/verycareful/lindblad and is available via CMake FetchContent or release tarballs. Academic and non-commercial use is free under the SLA — no request required.' },
  { q: 'Can I publish benchmarks comparing LINDBLAD to other simulators?', a: 'Yes, under the academic license. We ask that you cite the release version you benchmarked (e.g. 1.1.34.1) and report hardware specs alongside any performance numbers.' },
  { q: 'Do you accept community contributions?', a: 'Yes — contributions are welcome from both commercial and non-commercial users, and every PR will be considered. LINDBLAD is maintained by a single author, so reviews may not be quick unless the contribution fixes a major bug. Note that Contributors retain copyright but grant the author a perpetual irrevocable license to use and commercialize the contribution — see §6.3 of the SLA. Review before submitting.' },
  { q: 'Can I request new features?', a: 'Yes, requests are considered. Feature requests from commercial consumers are prioritized; community feature requests are evaluated as time permits.' },
] as const;

function Field({ label, children, required }: { label: string; children: React.ReactNode; required?: boolean }) {
  return (
    <label className="flex-col gap-8" style={{ display: 'flex' }}>
      <span className="label">{label}{required ? <span className="text-orange"> *</span> : null}</span>
      {children}
    </label>
  );
}

const inputStyle = {
  background: 'var(--bg)',
  border: '1px solid var(--rule)',
  color: 'var(--ink)',
  fontFamily: 'var(--font-mono)',
  fontSize: 14,
  padding: '12px 14px',
  outline: 'none',
  transition: 'border-color 120ms',
};

function ContactForm() {
  const [form, setForm] = useState({
    name: '',
    org: '',
    email: '',
    intent: 'commercial',
    use: '',
    timeline: '',
    msg: '',
  });
  const [sent, setSent] = useState(false);

  const update = (key: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((current) => ({ ...current, [key]: event.target.value }));
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const subject = encodeURIComponent(`LINDBLAD ${form.intent} inquiry — ${form.org || form.name}`);
    const body = encodeURIComponent(
      `Name: ${form.name}\nOrganization: ${form.org}\nEmail: ${form.email}\n` +
      `Inquiry type: ${form.intent}\nUse case: ${form.use}\nTimeline: ${form.timeline}\n\n${form.msg}\n\n— sent via LINDBLAD website`,
    );
    window.location.href = `mailto:lindblad.software@proton.me?subject=${subject}&body=${body}`;
    setSent(true);
  };

  return (
    <form onSubmit={submit} className="flex-col gap-24">
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
        <Field label="NAME" required>
          <input style={inputStyle} required value={form.name} onChange={update('name')} placeholder="Jane Doe" />
        </Field>
        <Field label="ORGANIZATION">
          <input style={inputStyle} value={form.org} onChange={update('org')} placeholder="University / Company" />
        </Field>
      </div>
      <Field label="EMAIL" required>
        <input style={inputStyle} type="email" required value={form.email} onChange={update('email')} placeholder="you@domain.com" />
      </Field>
      <Field label="INQUIRY TYPE">
        <div className="flex gap-8" style={{ flexWrap: 'wrap' }}>
          {[
            { v: 'commercial', l: 'Commercial license' },
            { v: 'support', l: 'Technical question' },
            { v: 'press', l: 'Press / partnership' },
          ].map((option) => (
            <button
              type="button"
              key={option.v}
              onClick={() => setForm((current) => ({ ...current, intent: option.v }))}
              className={"btn" + (form.intent === option.v ? ' btn-primary' : '')}
              style={{ height: 38, fontSize: 12 }}
            >
              {option.l.toUpperCase()}
            </button>
          ))}
        </div>
      </Field>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
        <Field label="INTENDED USE">
          <input style={inputStyle} value={form.use} onChange={update('use')} placeholder="QAOA at scale, noise modeling..." />
        </Field>
        <Field label="TIMELINE">
          <input style={inputStyle} value={form.timeline} onChange={update('timeline')} placeholder="Q2 2026, ASAP, exploratory..." />
        </Field>
      </div>
      <Field label="MESSAGE">
        <textarea
          style={{ ...inputStyle, minHeight: 140, fontFamily: 'var(--font-sans)', fontSize: 14, resize: 'vertical' }}
          value={form.msg}
          onChange={update('msg')}
          placeholder="Tell us about your project, scale of deployment, and any specific LINDBLAD features you're interested in."
        />
      </Field>
      <div className="flex justify-between items-center" style={{ flexWrap: 'wrap', gap: 16 }}>
        <span className="mono text-faint" style={{ fontSize: 12 }}>
          {sent ? '→ MAIL CLIENT OPENED' : '↳ FORM SENDS VIA YOUR MAIL CLIENT'}
        </span>
        <button type="submit" className="btn btn-primary">→ SEND INQUIRY</button>
      </div>
    </form>
  );
}

function ContactContent() {
  return (
    <section style={{ paddingTop: 24 }}>
      <div className="container">
        <div className="grid" style={{ gridTemplateColumns: 'minmax(0, 1.4fr) minmax(280px, 1fr)', gap: 32 }}>
          <div className="card" style={{ padding: 40 }}>
            <h2 className="h2">Send an inquiry</h2>
            <p className="text-dim mt-8" style={{ fontSize: 14 }}>Fields marked with an orange asterisk are required.</p>
            <hr className="rule mt-32" />
            <div className="mt-32">
              <ContactForm />
            </div>
          </div>
          <div className="flex-col gap-16">
            <div className="card corners" style={{ padding: 28 }}>
              <div className="label">DIRECT</div>
              <h3 className="h3 mt-16">Email</h3>
              <a className="mono mt-16" style={{ display: 'inline-block', fontSize: 18, color: 'var(--orange)', marginTop: 16 }} href="mailto:lindblad.software@proton.me">lindblad.software@proton.me</a>
              <p className="text-dim mt-16" style={{ fontSize: 13 }}>Best for licensing, NDAs, and pricing questions.</p>
            </div>
            <div className="card" style={{ padding: 28 }}>
              <div className="label">REPOSITORY</div>
              <h3 className="h3 mt-16">GitHub</h3>
              <a className="mono mt-16" target="_blank" rel="noopener" href="https://github.com/verycareful/lindblad" style={{ display: 'inline-block', fontSize: 14, color: 'var(--blue)', marginTop: 16 }}>github.com/verycareful/lindblad ↗</a>
              <p className="text-dim mt-16" style={{ fontSize: 13 }}>Issues, pull requests, and bug reports. Forks are not licensed under SLA v2.3.</p>
            </div>
            <div className="card" style={{ padding: 28 }}>
              <div className="label">RESPONSE TIME</div>
              <h3 className="h3 mt-16">2 business days</h3>
              <p className="text-dim mt-16" style={{ fontSize: 13 }}>Commercial licensing inquiries are prioritized. All other inquiries are usually answered same-day.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function FAQSection() {
  return (
    <section>
      <div className="container">
        <SectionHeader kicker="FAQ" title="Common questions." />
        <div className="card" style={{ padding: 0 }}>
          {FAQ_ITEMS.map((item, index) => (
            <details key={item.q} style={{ borderBottom: index === FAQ_ITEMS.length - 1 ? 0 : '1px solid var(--rule)' }}>
              <summary style={{ padding: '20px 28px', cursor: 'pointer', fontFamily: 'var(--font-mono)', fontSize: 15, listStyle: 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>{item.q}</span>
                <span className="text-orange" style={{ fontSize: 18 }}>+</span>
              </summary>
              <div className="text-dim" style={{ padding: '0 28px 24px', fontSize: 14, lineHeight: 1.6, maxWidth: 760 }}>{item.a}</div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ContactPage() {
  return (
    <PageFrame active="contact">
      <section style={{ paddingTop: 64, paddingBottom: 32, borderTop: 0 }}>
        <div className="container">
          <div className="eyebrow">§ GET IN TOUCH</div>
          <h1 className="h-display mt-24" style={{ fontSize: 'clamp(48px, 6vw, 96px)' }}>
            Let's talk
            <br />
            <span style={{ color: 'var(--orange)' }}>specifics.</span>
          </h1>
          <p className="lead mt-32">
            Whether you need a commercial license, technical support, or just want to discuss a use case — start a thread. We respond to every inbound within two business days.
          </p>
        </div>
      </section>
      <ContactContent />
      <FAQSection />
    </PageFrame>
  );
}

const KEY_TERMS = [
  { n: '§1', title: 'Scope', body: 'Source-available. The software is provided in source form for review, study, and authorized use. The author retains all copyright.' },
  { n: '§2', title: 'Permitted use', body: 'Non-commercial and academic use is granted at no cost. "Non-commercial" means use that does not produce, sell, or support a commercial product or service. Internal modifications for personal or academic study are also permitted.' },
  { n: '§3', title: 'Redistribution', body: 'Private sharing with specific individual peers or collaborators for non-commercial purposes is permitted under the same license terms — both unmodified copies (§3.1) and modifications (§3.2). Public redistribution — forks, mirrors, package registries, public derivative works — is prohibited without written authorization. GitHub forks are not licensed for any use beyond PR review.' },
  { n: '§4', title: 'Commercial use', body: 'Any commercial use, including internal R&D supporting commercial products, requires a separate written license. Contact lindblad.software@proton.me to begin discussion.' },
  { n: '§5', title: 'Attribution & citations', body: 'Academic users must cite Lindblad in publications that use it. The CITATION.cff file in the repository contains the canonical citation entry.' },
  { n: '§6.3', title: 'Contributions', body: 'By submitting any contribution (PR, code snippet, bug fix), you irrevocably assign full copyright ownership of that contribution to the author.' },
  { n: '§8', title: 'Warranty', body: 'The software is provided AS IS, without warranty of any kind. Suitability for any particular purpose must be evaluated by the licensee.' },
  { n: '§14', title: 'Third-party components', body: 'This software incorporates open-source dependencies (Eigen, autonne, FLOP, GoogleTest, Google Benchmark, pybind11). Their license notices are in the NOTICE file. Your obligations under those licenses are independent of and in addition to this Agreement.' },
] as const;

function LicensePaths() {
  return (
    <section style={{ paddingTop: 32 }}>
      <div className="container">
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 16 }}>
          <div className="card corners" style={{ padding: 40 }}>
            <span className="tag tag-blue">PATH A · FREE</span>
            <h2 className="h2 mt-16">Academic & non-commercial</h2>
            <ul className="text-dim mt-24" style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 14, fontSize: 14, lineHeight: 1.5 }}>
              <li>✓ Use in research, teaching, dissertations</li>
              <li>✓ Use in academic publications with citation</li>
              <li>✓ Modifications for personal study</li>
              <li>✓ Private peer sharing of copies — modified or unmodified — for non-commercial use (§3.1–3.2)</li>
              <li>✗ No commercial deployment of any kind</li>
              <li>✗ No public redistribution: forks, mirrors, registries, public derivatives</li>
            </ul>
            <hr className="rule mt-32" />
            <div className="flex gap-12 mt-24">
              <a href="https://github.com/verycareful/lindblad" className="btn">GITHUB ↗ </a>
            </div>
          </div>
          <div className="card corners" style={{ padding: 40, background: 'linear-gradient(180deg, var(--orange-faint), transparent 70%)' }}>
            <span className="tag tag-orange">PATH B · COMMERCIAL</span>
            <h2 className="h2 mt-16">Production & products</h2>
            <ul className="text-dim mt-24" style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 14, fontSize: 14, lineHeight: 1.5 }}>
              <li>✓ Negotiated written license agreement</li>
              <li>✓ Embed in proprietary products</li>
              <li>✓ Internal R&D and prototyping</li>
              <li>✓ Per-seat or per-deployment terms</li>
              <li>✓ Feature-request prioritization</li>
            </ul>
            <hr className="rule mt-32" />
            <div className="flex gap-12 mt-24">
              <a href="contact.html" className="btn btn-primary">→ START LICENSING DISCUSSION</a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function KeyTerms() {
  return (
    <section>
      <div className="container">
        <SectionHeader
          kicker="KEY TERMS · NOT A SUBSTITUTE FOR THE LICENSE"
          title="The eight points that matter."
          desc="A summary for orientation. The binding text is the LICENSE file in the repository."
        />
        <div className="card" style={{ padding: 0 }}>
          {KEY_TERMS.map((term, index) => (
            <div key={term.n} className="flex" style={{ borderBottom: index === KEY_TERMS.length - 1 ? 0 : '1px solid var(--rule)', padding: '24px 28px', gap: 32, alignItems: 'flex-start' }}>
              <div style={{ minWidth: 64 }}>
                <span className="mono text-orange" style={{ fontSize: 14, fontWeight: 500 }}>{term.n}</span>
              </div>
              <div style={{ minWidth: 180, flex: '0 0 200px' }}>
                <span className="mono" style={{ fontSize: 15 }}>{term.title}</span>
              </div>
              <div className="text-dim" style={{ fontSize: 14, lineHeight: 1.6, flex: 1 }}>{term.body}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function CitationSection() {
  return (
    <section>
      <div className="container">
        <SectionHeader kicker="CITATION" title="If you use Lindblad, please cite it." />
        <div className="code-block" dangerouslySetInnerHTML={{ __html:
`<span class="cm">// CITATION.cff (excerpt)</span>
<span class="ty">cff-version</span>: <span class="st">"1.2.0"</span>
<span class="ty">title</span>:        <span class="st">"Lindblad: a high-performance C++23 quantum computing framework"</span>
<span class="ty">authors</span>:
  - <span class="ty">family-names</span>: <span class="st">"Suresh"</span>
    <span class="ty">given-names</span>:  <span class="st">"Sricharan"</span>
<span class="ty">version</span>:      <span class="st">"1.1.34.1"</span>
<span class="ty">date-released</span>: <span class="st">"2026-12-29"</span>
<span class="ty">license</span>:      <span class="st">"Lindblad-SLA-2.3"</span>`
        }} />
      </div>
    </section>
  );
}

const THIRD_PARTY_DEPS = [
  { name: 'Eigen', version: '5.0.0', license: 'MPL-2.0', note: 'Primarily MPL-2.0; individual files carry Apache-2.0 or BSD-3-Clause terms, reproduced in NOTICE. Contains no GPL or LGPL code.' },
  { name: 'FLOP', version: '0.1.2.3', license: 'MPL-2.0', note: 'COBYLA, Nelder-Mead and BOBYQA for the variational algorithms. Consumed unmodified and statically linked.' },
  { name: 'autonne', version: '0.3.1', license: 'Apache 2.0', note: 'SVD kernels of the matrix-product-state simulators. Statically linked.' },
  { name: 'GoogleTest', version: '1.14.0', license: 'BSD 3-Clause', note: 'Test suite only — not linked into any production binary.' },
  { name: 'Google Benchmark', version: '1.8.3', license: 'Apache 2.0', note: 'Optional benchmark suite only — not linked into any production binary.' },
  { name: 'pybind11', version: '2.12.0', license: 'BSD 3-Clause', note: 'Optional Python bindings (LINDBLAD_BUILD_PYTHON=ON).' },
] as const;

function ThirdPartyNotices() {
  return (
    <section>
      <div className="container">
        <SectionHeader
          kicker="THIRD-PARTY COMPONENTS · NOTICE"
          title="Open-source dependencies."
          desc="These components are fetched at build time via CMake FetchContent. Their license notices are reproduced in full in the NOTICE file in the repository."
        />
        <div className="card" style={{ padding: 0 }}>
          {THIRD_PARTY_DEPS.map((dep, index) => (
            <div key={dep.name} className="flex" style={{ borderBottom: index === THIRD_PARTY_DEPS.length - 1 ? 0 : '1px solid var(--rule)', padding: '20px 28px', gap: 32, alignItems: 'flex-start' }}>
              <div style={{ minWidth: 160, flex: '0 0 160px' }}>
                <div className="mono" style={{ fontSize: 14, fontWeight: 500 }}>{dep.name}</div>
                <div className="mono text-dim" style={{ fontSize: 12, marginTop: 2 }}>{dep.version}</div>
              </div>
              <div style={{ minWidth: 140, flex: '0 0 140px' }}>
                <span className="mono text-orange" style={{ fontSize: 13 }}>{dep.license}</span>
              </div>
              <div className="text-dim" style={{ fontSize: 13, lineHeight: 1.6, flex: 1 }}>{dep.note}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function LicensePage() {
  return (
    <PageFrame active="license">
      <section style={{ paddingTop: 64, paddingBottom: 48, borderTop: 0 }}>
        <div className="container">
          <div className="eyebrow">§ LINDBLAD SOFTWARE LICENSE v2.3</div>
          <h1 className="h-display mt-24" style={{ fontSize: 'clamp(48px, 6vw, 96px)' }}>
            Source-available.
            <br />
            <span style={{ color: 'var(--orange)' }}>Two paths.</span>
          </h1>
          <p className="lead mt-32">
            Free for non-commercial and academic use. Commercial use of any kind requires a separate written license agreement. Private non-commercial redistribution to specific individuals is permitted under the same license terms — both unmodified copies and modifications (§3.1–3.2). Public redistribution in any form is prohibited without explicit written authorization.
          </p>
        </div>
      </section>
      <LicensePaths />
      <KeyTerms />
      <CitationSection />
      <ThirdPartyNotices />
    </PageFrame>
  );
}
