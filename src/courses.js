import { createCatalog } from './catalog.js';
import aiMl from './courses/ai-ml/course.js';
import appliedCryptography from './courses/applied-cryptography/course.js';
import appliedEngineeringMathematics from './courses/applied-engineering-mathematics/course.js';
import computerNetworking from './courses/computer-networking/course.js';
import concurrencyParallelProgramming from './courses/concurrency-parallel-programming/course.js';
import containerization from './courses/containerization/course.js';
import coordinateSystemsTransformations from './courses/coordinate-systems-transformations/course.js';
import dataEngineering from './courses/data-engineering/course.js';
import databaseEngineering from './courses/database-engineering/course.js';
import devsecopsCiCd from './courses/devsecops-ci-cd/course.js';
import digitalEngineeringMbse from './courses/digital-engineering-mbse/course.js';
import digitalSignalProcessing from './courses/digital-signal-processing/course.js';
import distributedSimulation from './courses/distributed-simulation/course.js';
import distributedSystems from './courses/distributed-systems/course.js';
import electricalEngineering from './courses/electrical-engineering-fundamentals/course.js';
import electroOpticalInfrared from './courses/electro-optical-infrared-engineering/course.js';
import generativeAI from './courses/generative-ai-agentic-systems/course.js';
import guidanceNavigationControl from './courses/guidance-navigation-control/course.js';
import humanComputerInteraction from './courses/human-computer-interaction/course.js';
import modelingSimulation from './courses/modeling-simulation/course.js';
import numericalMethods from './courses/numerical-methods/course.js';
import observabilityReliability from './courses/observability-reliability-engineering/course.js';
import optimizationOperationsResearch from './courses/optimization-operations-research/course.js';
import orbitalMechanics from './courses/orbital-mechanics-space-systems/course.js';
import gfx from './courses/gfx/course.js';
import gis from './courses/gis/course.js';
import emb from './courses/emb/course.js';
import hpc from './courses/hpc/course.js';
import operatingSystems from './courses/os/course.js';
import powerSystems from './courses/power-systems-engineering/course.js';
import probabilityStatistics from './courses/probability-statistics-data-analysis/course.js';
import radar from './courses/radar/course.js';
import renewableEnergy from './courses/renewable-energy-engineering/course.js';
import requirementsEngineering from './courses/requirements-engineering/course.js';
import rfElectromagnetic from './courses/rf-electromagnetic-engineering/course.js';
import roboticsAutonomousSystems from './courses/robotics-autonomous-systems/course.js';
import securityPlus from './courses/security-plus/course.js';
import sensorFusion from './courses/sensor-fusion-state-estimation/course.js';
import softwareArchitecture from './courses/software-architecture-system-design/course.js';
import softwareDesignPatterns from './courses/software-design-patterns/course.js';
import softwarePerformance from './courses/software-performance-engineering/course.js';
import softwareTesting from './courses/software-testing-quality-engineering/course.js';
import systemsEngineering from './courses/systems-engineering/course.js';
import verificationValidationAccreditation from './courses/verification-validation-accreditation/course.js';

// The full catalog resolves these links. Course manifests can also run in isolation.
const preparation = {
  'power-systems-engineering': [
    { label: 'Refresh sinusoidal phasors and RMS values', courseId: 'electrical-engineering-fundamentals', lessonId: 'ac-phasors' },
    { label: 'Review Newton iteration and its convergence limits', courseId: 'numerical-methods', lessonId: 'open-root-solvers' },
    { label: 'Formulate decision variables and constraints', courseId: 'optimization-operations-research', lessonId: 'formulation' },
    { label: 'Define a simulation model’s intended use', courseId: 'modeling-simulation', lessonId: 'intended-use' },
    { label: 'Follow simulation time grants in HELICS', courseId: 'distributed-simulation', lessonId: 'helics-time-grants' },
    { label: 'Distinguish strong and weak scaling', courseId: 'hpc', lessonId: 'hpc-strong-weak-scaling' },
  ],
  'renewable-energy-engineering': [
    { label: 'Refresh electrical energy conversion', courseId: 'electrical-engineering-fundamentals', lessonId: 'power-conversion' },
    { label: 'Optional study in grid and feeder behaviour', courseId: 'power-systems-engineering', lessonId: 'grid-architecture' },
    { label: 'Check forecast residuals and model assumptions', courseId: 'probability-statistics-data-analysis', lessonId: 'regression-diagnostics' },
    { label: 'Turn a resource schedule into a decision model', courseId: 'optimization-operations-research', lessonId: 'formulation' },
    { label: 'Review validation evidence and model limitations', courseId: 'modeling-simulation', lessonId: 'verification-and-validation' },
  ],
  'applied-cryptography': [
    { label: 'Review cryptography’s place in defensive controls', courseId: 'security-plus', lessonId: 'objective-1-3' },
    { label: 'Follow an encrypted HTTP connection', courseId: 'computer-networking', lessonId: 'http-and-tls' },
    { label: 'Refresh units and orders of magnitude for security estimates', courseId: 'applied-engineering-mathematics', lessonId: 'units-and-scaling' },
    { label: 'Review state and concurrency across services', courseId: 'distributed-systems', lessonId: 'distributed-state' },
    { label: 'Connect signatures to artifact provenance', courseId: 'devsecops-ci-cd', lessonId: 'signing-and-provenance' },
  ],
  'observability-reliability-engineering': [
    { label: 'Review Linux tracing tools', courseId: 'os', lessonId: 'os-tracing-perf-ebpf' },
    { label: 'Distinguish latency, throughput and utilisation', courseId: 'software-performance-engineering', lessonId: 'latency-throughput-utilisation' },
    { label: 'Review how traces cross service boundaries', courseId: 'distributed-systems', lessonId: 'distributed-tracing' },
    { label: 'Trace the evidence for a network-path failure', courseId: 'computer-networking', lessonId: 'diagnosing-a-path' },
    { label: 'Review data freshness and pipeline recovery', courseId: 'data-engineering', lessonId: 'de-reliability' },
    { label: 'Distinguish readiness and liveness probes', courseId: 'containerization', lessonId: 'pods-and-probes' },
    { label: 'Review workload evidence from query plans', courseId: 'database-engineering', lessonId: 'db-query-planning-explain' },
    { label: 'Review what release telemetry should measure', courseId: 'devsecops-ci-cd', lessonId: 'release-observability' },
  ],
  'generative-ai-agentic-systems': [
    { label: 'Review transformer architecture and attention', courseId: 'ai-ml', lessonId: 'genai-tf-arch' },
    { label: 'Practise rank fusion and retrieval ablation', courseId: 'ai-ml', lessonId: 'genai-aa-rag' },
    { label: 'Review uncertainty when comparing evaluation results', courseId: 'probability-statistics-data-analysis', lessonId: 'confidence-intervals' },
    { label: 'Trace the lineage of retrieval data', courseId: 'data-engineering', lessonId: 'de-lineage' },
    { label: 'Review vector indexing and search', courseId: 'database-engineering', lessonId: 'db-vector-search-hnsw' },
    { label: 'Specify contracts at module boundaries', courseId: 'software-architecture-system-design', lessonId: 'software-contracts' },
    { label: 'Review memory locality in high-performance computing', courseId: 'hpc', lessonId: 'hpc-openmp-shared-memory' },
    { label: 'Review defensive identity and access decisions', courseId: 'security-plus', lessonId: 'objective-4-5' },
  ],
  'electrical-engineering-fundamentals': [
    { label: 'Refresh complex numbers and sinusoidal phase', courseId: 'applied-engineering-mathematics', lessonId: 'phasors-and-phase' },
    { label: 'Refresh derivatives and exponential response in first-order models', courseId: 'applied-engineering-mathematics', lessonId: 'first-order-balances' },
    { label: 'Review what changes when a signal is sampled', courseId: 'digital-signal-processing', lessonId: 'sampling-and-aliasing' },
    { label: 'Follow circuits into distributed transmission lines', courseId: 'rf-electromagnetic-engineering', lessonId: 'transmission-lines' },
    { label: 'See how firmware configures analogue interfaces', courseId: 'emb', lessonId: 'emb-gpio-adc-dac' },
    { label: 'Follow electrical signals through a radar receiver', courseId: 'radar', lessonId: 'pulse-echo' },
    { label: 'Connect sensor signals to calibrated imagery', courseId: 'electro-optical-infrared-engineering', lessonId: 'calibrated-imagery' },
  ],
  'robotics-autonomous-systems': [
    { label: 'Compose coordinate transforms', courseId: 'coordinate-systems-transformations', lessonId: 'homogeneous-transforms' },
    { label: 'Review feedback and feedforward', courseId: 'guidance-navigation-control', lessonId: 'feedback-and-feedforward' },
    { label: 'Interpret localisation uncertainty', courseId: 'sensor-fusion-state-estimation', lessonId: 'covariance-and-ellipses' },
    { label: 'Review embedded sensing and actuation interfaces', courseId: 'emb', lessonId: 'emb-can-bus-sensors-actuators' },
    { label: 'Define the intended use of a simulation', courseId: 'modeling-simulation', lessonId: 'intended-use' },
    { label: 'Review scene hierarchies and spatial bounds', courseId: 'gfx', lessonId: 'gfx-scene-graphs-bvh' },
  ],
  'software-performance-engineering': [
    { label: 'Optional refresher: Review Linux profiling and tracing', courseId: 'os', lessonId: 'os-tracing-perf-ebpf' },
    { label: 'Optional refresher: Review thread pools and work stealing', courseId: 'concurrency-parallel-programming', lessonId: 'conc-work-stealing-thread-pools' },
    { label: 'Optional refresher: Review backpressure in distributed services', courseId: 'distributed-systems', lessonId: 'backpressure-and-capacity' },
    { label: 'Optional refresher: Learn to read a database query plan', courseId: 'database-engineering', lessonId: 'db-query-planning-explain' },
    { label: 'Further study: Compare scientific strong and weak scaling', courseId: 'hpc', lessonId: 'hpc-strong-weak-scaling' },
    { label: 'Optional refresher: Refresh load-test design and evidence', courseId: 'software-testing-quality-engineering', lessonId: 'performance-and-load' },
  ],
  'optimization-operations-research': [
    { label: 'Refresh sensitivity and stationary points', courseId: 'applied-engineering-mathematics', lessonId: 'sensitivity-and-optima' },
    { label: 'Review sampling uncertainty', courseId: 'probability-statistics-data-analysis', lessonId: 'variation-and-uncertainty' },
    { label: 'Review numerical optimisation and stopping tests', courseId: 'numerical-methods', lessonId: 'numerical-optimization' },
    { label: 'Compare optimisation in model training', courseId: 'ai-ml', lessonId: 'foundations-sup-opt' },
    { label: 'Review robustness in simulation experiments', courseId: 'modeling-simulation', lessonId: 'sensitivity-and-robustness' },
  ],
  'data-engineering': [
    { label: 'Refresh SQL joins and aggregation', courseId: 'database-engineering', lessonId: 'db-sql-joins-aggregates' },
    { label: 'Review delivery semantics and idempotency', courseId: 'distributed-systems', lessonId: 'delivery-and-idempotency' },
    { label: 'Review latency and capacity on network paths', courseId: 'computer-networking', lessonId: 'latency-and-capacity' },
    { label: 'Review delivery in a restricted network', courseId: 'devsecops-ci-cd', lessonId: 'restricted-delivery' },
    { label: 'Review how evaluation evidence is constructed', courseId: 'ai-ml', lessonId: 'foundations-sup-eval' },
    { label: 'Review parallel scientific I/O', courseId: 'hpc', lessonId: 'hpc-parallel-io-formats' },
  ],
  'ai-ml': [
    { label: 'Refresh vectors and projections', courseId: 'applied-engineering-mathematics', lessonId: 'vectors-and-projections' },
    { label: 'Refresh conditional probability', courseId: 'probability-statistics-data-analysis', lessonId: 'conditional-probability' },
  ],
  'computer-networking': [
    { label: 'Refresh network and system vocabulary', courseId: 'security-plus', lessonId: 'network-and-system-primer' },
    { label: 'Review defensive network architecture', courseId: 'security-plus', lessonId: 'objective-3-2' },
    { label: 'See how container traffic is scoped', courseId: 'containerization', lessonId: 'network-traffic' },
    { label: 'See service discovery in a cluster', courseId: 'containerization', lessonId: 'service-discovery' },
    { label: 'Connect network paths to software deployment boundaries', courseId: 'software-architecture-system-design', lessonId: 'deployment-boundaries' },
  ],
  'concurrency-parallel-programming': [
    { label: 'Compare causal ordering across services', courseId: 'distributed-systems', lessonId: 'happens-before' },
    { label: 'Review shared state and invariants', courseId: 'software-architecture-system-design', lessonId: 'state-and-invariants' },
    { label: 'Recall rounding in floating-point reductions', courseId: 'numerical-methods', lessonId: 'binary-floating-point' },
    { label: 'Review event ordering in simulation', courseId: 'modeling-simulation', lessonId: 'discrete-events' },
  ],
  'coordinate-systems-transformations': [
    { label: 'Optional refresher: vectors and projections', courseId: 'applied-engineering-mathematics', lessonId: 'vectors-and-projections' },
    { label: 'Optional refresher: matrix models', courseId: 'applied-engineering-mathematics', lessonId: 'matrix-models' },
    { label: 'Further study: viewing geometry in radar', courseId: 'radar', lessonId: 'architecture-viewing-geometry' },
    { label: 'Further study: position and sampling in calibrated imagery', courseId: 'electro-optical-infrared-engineering', lessonId: 'calibrated-imagery' },
    { label: 'Further study: frame transforms in a sensor-fusion workflow', courseId: 'sensor-fusion-state-estimation', lessonId: 'frames-and-transforms' },
    { label: 'Further study: interpreting a covariance ellipse', courseId: 'sensor-fusion-state-estimation', lessonId: 'covariance-and-ellipses' },
    { label: 'Further study: how physical states evolve in a model', courseId: 'modeling-simulation', lessonId: 'continuous-time' },
  ],
  'database-engineering': [
    { label: 'Further study: Review state and invariants', courseId: 'software-architecture-system-design', lessonId: 'state-and-invariants' },
    { label: 'Further study: Review replication and sharding', courseId: 'distributed-systems', lessonId: 'replication-and-sharding' },
    { label: 'Further study: Review latency and capacity', courseId: 'computer-networking', lessonId: 'latency-and-capacity' },
    { label: 'Optional refresher: Connect transaction conflicts to local synchronization', courseId: 'concurrency-parallel-programming', lessonId: 'conc-races-deadlocks-liveness' },
  ],
  'devsecops-ci-cd': [
    { label: 'Review identity and access decisions', courseId: 'security-plus', lessonId: 'objective-4-5' },
    { label: 'Review how a container image is built', courseId: 'containerization', lessonId: 'build-an-image' },
    { label: 'Review image identity and artifact trust', courseId: 'containerization', lessonId: 'artifact-trust' },
    { label: 'Review deployment and rollback behaviour', courseId: 'containerization', lessonId: 'deployments-and-rollouts' },
    { label: 'Review application configuration and secrets', courseId: 'containerization', lessonId: 'config-and-secrets' },
    { label: 'Review HTTP and encrypted service connections', courseId: 'computer-networking', lessonId: 'http-and-tls' },
    { label: 'Follow evidence across a failed network path', courseId: 'computer-networking', lessonId: 'diagnosing-a-path' },
    { label: 'Review how modules depend on each other', courseId: 'software-architecture-system-design', lessonId: 'modules-and-dependencies' },
  ],
  'digital-engineering-mbse': [
    { label: 'Refresh measurable requirements', courseId: 'systems-engineering', lessonId: 'measurable-requirements' },
    { label: 'Review architecture views', courseId: 'systems-engineering', lessonId: 'architecture-views' },
    { label: 'Review system interface contracts', courseId: 'systems-engineering', lessonId: 'interface-contracts' },
    { label: 'Review configuration and change control', courseId: 'systems-engineering', lessonId: 'configuration-change' },
    { label: 'Define the intended use of a simulation', courseId: 'modeling-simulation', lessonId: 'intended-use' },
    { label: 'Record a software architecture decision', courseId: 'software-architecture-system-design', lessonId: 'architecture-decisions' },
    { label: 'Trace verification evidence to acceptance criteria', courseId: 'verification-validation-accreditation', lessonId: 'acceptance-and-traceability' },
  ],
  'digital-signal-processing': [
    { label: 'Optional refresher before transforms: complex numbers', courseId: 'applied-engineering-mathematics', lessonId: 'complex-numbers' },
    { label: 'Optional refresher before transforms: phasors and phase', courseId: 'applied-engineering-mathematics', lessonId: 'phasors-and-phase' },
  ],
  'distributed-simulation': [
    { label: 'Review discrete-event execution', courseId: 'modeling-simulation', lessonId: 'discrete-events' },
    { label: 'Review latency and capacity', courseId: 'computer-networking', lessonId: 'latency-and-capacity' },
    { label: 'Review happens-before and causality', courseId: 'distributed-systems', lessonId: 'happens-before' },
    { label: 'Refresh coordinate and frame conventions', courseId: 'coordinate-systems-transformations', lessonId: 'coordinates-and-frames' },
    { label: 'Prepare reproducible simulation evidence', courseId: 'verification-validation-accreditation', lessonId: 'reproducible-baselines' },
  ],
  'distributed-systems': [
    { label: 'Review transport choices', courseId: 'computer-networking', lessonId: 'transport-choices' },
    { label: 'Review latency, throughput and capacity', courseId: 'computer-networking', lessonId: 'latency-and-capacity' },
    { label: 'Review state and invariants', courseId: 'software-architecture-system-design', lessonId: 'state-and-invariants' },
    { label: 'See service discovery in a cluster', courseId: 'containerization', lessonId: 'service-discovery' },
    { label: 'Plan evidence for a failed deployment', courseId: 'devsecops-ci-cd', lessonId: 'deployment-recovery' },
  ],
  'electro-optical-infrared-engineering': [
    { label: 'Refresh units and scaling', courseId: 'applied-engineering-mathematics', lessonId: 'units-and-scaling' },
    { label: 'Review wave speed, wavelength and phase', courseId: 'rf-electromagnetic-engineering', lessonId: 'waves-and-phase' },
    { label: 'Review how a wave is polarised', courseId: 'rf-electromagnetic-engineering', lessonId: 'polarisation' },
    { label: 'Review sampling and aliasing', courseId: 'digital-signal-processing', lessonId: 'sampling-and-aliasing' },
    { label: 'Compare another sensor measurement chain', courseId: 'radar', lessonId: 'what-is-radar' },
  ],
  'guidance-navigation-control': [
    { label: 'Refresh second-order models', courseId: 'applied-engineering-mathematics', lessonId: 'second-order-response' },
    { label: 'Review sampled-system stability', courseId: 'digital-signal-processing', lessonId: 'z-transform-and-stability' },
    { label: 'Refresh measurement timing', courseId: 'sensor-fusion-state-estimation', lessonId: 'measurement-timing' },
    { label: 'Review body-to-world transforms', courseId: 'coordinate-systems-transformations', lessonId: 'sensor-body-world-chains' },
    { label: 'Review time integration', courseId: 'numerical-methods', lessonId: 'euler-and-runge-kutta' },
  ],
  'human-computer-interaction': [
    { label: 'Further study: Prepare for stakeholder research and elicitation', courseId: 'requirements-engineering', lessonId: 'req-stakeholder-analysis-elicitation' },
    { label: 'Further study: Review software contracts at interface boundaries', courseId: 'software-architecture-system-design', lessonId: 'software-contracts' },
    { label: 'Further study: Review UI and accessibility testing', courseId: 'software-testing-quality-engineering', lessonId: 'ui-and-accessibility' },
    { label: 'Optional refresher: Review random assignment in experiments', courseId: 'probability-statistics-data-analysis', lessonId: 'randomised-experiments' },
  ],
  'modeling-simulation': [
    { label: 'Optional refresher: Refresh first-order balance models', courseId: 'applied-engineering-mathematics', lessonId: 'first-order-balances' },
    { label: 'Optional refresher: Review sampling variability before comparing replications', courseId: 'probability-statistics-data-analysis', lessonId: 'sampling-distributions' },
  ],
  'numerical-methods': [
    { label: 'Refresh matrix models', courseId: 'applied-engineering-mathematics', lessonId: 'matrix-models' },
    { label: 'Refresh rates and derivatives', courseId: 'applied-engineering-mathematics', lessonId: 'rates-and-derivatives' },
    { label: 'Review least-squares fitting', courseId: 'probability-statistics-data-analysis', lessonId: 'least-squares' },
    { label: 'Review sampling and aliasing', courseId: 'digital-signal-processing', lessonId: 'sampling-and-aliasing' },
    { label: 'Explore step-size error in a simulation', courseId: 'modeling-simulation', lessonId: 'step-size' },
    { label: 'Place convergence evidence in a verification plan', courseId: 'verification-validation-accreditation', lessonId: 'numerical-verification' },
  ],
  'orbital-mechanics-space-systems': [
    { label: 'Refresh vectors and projections', courseId: 'applied-engineering-mathematics', lessonId: 'vectors-and-projections' },
    { label: 'Refresh Newtonian mechanics and gravitation' },
    { label: 'Review Earth rotation and epochs', courseId: 'coordinate-systems-transformations', lessonId: 'earth-rotation-and-epochs' },
    { label: 'Compare numerical integration methods', courseId: 'numerical-methods', lessonId: 'euler-and-runge-kutta' },
    { label: 'Review continuous-time simulation', courseId: 'modeling-simulation', lessonId: 'continuous-time' },
  ],
  'probability-statistics-data-analysis': [
    { label: 'Refresh exponentials and natural logarithms', courseId: 'applied-engineering-mathematics', lessonId: 'exponentials-and-logarithms' },
  ],
  'requirements-engineering': [
    { label: 'Optional refresher: Refresh measurable requirements', courseId: 'systems-engineering', lessonId: 'measurable-requirements' },
    { label: 'Optional refresher: Review requirements traceability in MBSE', courseId: 'digital-engineering-mbse', lessonId: 'requirements-and-traceability' },
    { label: 'Further study: Review criteria and intended-use evidence', courseId: 'verification-validation-accreditation', lessonId: 'acceptance-and-traceability' },
    { label: 'Further study: Review traceability from a claim to test results', courseId: 'software-testing-quality-engineering', lessonId: 'traceability' },
  ],
  'rf-electromagnetic-engineering': [
    { label: 'Refresh phasors and phase', courseId: 'applied-engineering-mathematics', lessonId: 'phasors-and-phase' },
    { label: 'Review sampled signals', courseId: 'digital-signal-processing', lessonId: 'sampled-signals' },
    { label: 'See how a radar bench measurement is set up', courseId: 'radar', lessonId: 'radar-bench-measurement' },
    { label: 'See receiver noise in a radar measurement', courseId: 'radar', lessonId: 'receiver-noise-calibration' },
    { label: 'Compare power flux and irradiance terminology', courseId: 'electro-optical-infrared-engineering', lessonId: 'radiometric-quantities' },
  ],
  'sensor-fusion-state-estimation': [
    { label: 'Refresh matrix models', courseId: 'applied-engineering-mathematics', lessonId: 'matrix-models' },
    { label: 'Refresh least-squares fitting', courseId: 'applied-engineering-mathematics', lessonId: 'least-squares-fit' },
    { label: 'Review conditional probability', courseId: 'probability-statistics-data-analysis', lessonId: 'conditional-probability' },
    { label: 'Review correlation and lag', courseId: 'digital-signal-processing', lessonId: 'correlation-and-lag' },
    { label: 'See Kalman filtering in a radar application', courseId: 'radar', lessonId: 'tracking-models-kalman' },
    { label: 'Review independent holdout evidence', courseId: 'verification-validation-accreditation', lessonId: 'calibration-and-holdout' },
  ],
  'software-architecture-system-design': [
    { label: 'Optional refresher: Review architecture views', courseId: 'systems-engineering', lessonId: 'architecture-views' },
    { label: 'Optional refresher: Interfaces between owners', courseId: 'systems-engineering', lessonId: 'interface-contracts' },
    { label: 'Optional refresher: Review engineering trade studies', courseId: 'systems-engineering', lessonId: 'trade-studies' },
    { label: 'Further study: See release trade-offs in a rolling deployment', courseId: 'containerization', lessonId: 'deployments-and-rollouts' },
    { label: 'Further study: Refresh identity and access decisions', courseId: 'security-plus', lessonId: 'objective-4-5' },
  ],
  'software-design-patterns': [
    { label: 'Optional refresher: Review modules and dependency direction', courseId: 'software-architecture-system-design', lessonId: 'modules-and-dependencies' },
    { label: 'Optional refresher: Review test doubles at a seam', courseId: 'software-testing-quality-engineering', lessonId: 'doubles-and-isolation' },
    { label: 'Optional refresher: Review synchronization primitives for shared objects', courseId: 'concurrency-parallel-programming', lessonId: 'conc-mutual-exclusion-primitives' },
  ],
  'software-testing-quality-engineering': [
    { label: 'Optional refresher: Review software contracts', courseId: 'software-architecture-system-design', lessonId: 'software-contracts' },
    { label: 'Optional refresher: Review test evidence in a delivery pipeline', courseId: 'devsecops-ci-cd', lessonId: 'test-evidence' },
    { label: 'Optional refresher: Refresh measurable requirements', courseId: 'systems-engineering', lessonId: 'measurable-requirements' },
    { label: 'Optional refresher: Review evidence traceability', courseId: 'verification-validation-accreditation', lessonId: 'acceptance-and-traceability' },
  ],
  'systems-engineering': [
    { label: 'Further study: evidence for a simulation model', courseId: 'modeling-simulation', lessonId: 'verification-and-validation' },
  ],
  'verification-validation-accreditation': [
    { label: 'Optional refresher: Review intended use in simulation', courseId: 'modeling-simulation', lessonId: 'intended-use' },
    { label: 'Optional refresher: Review step-size error against an exact solution', courseId: 'modeling-simulation', lessonId: 'step-size' },
    { label: 'Optional refresher: Review simulation replication and uncertainty', courseId: 'modeling-simulation', lessonId: 'replication-and-uncertainty' },
    { label: 'Optional refresher: Review confidence intervals', courseId: 'probability-statistics-data-analysis', lessonId: 'confidence-intervals' },
    { label: 'Optional refresher: Review experimental design', courseId: 'probability-statistics-data-analysis', lessonId: 'randomised-experiments' },
    { label: 'Optional refresher: Review configuration and change control', courseId: 'systems-engineering', lessonId: 'configuration-change' },
    { label: 'Further study: See discrepancy and hardware-in-the-loop evidence in radar', courseId: 'radar', lessonId: 'uncertainty-discrepancy-hil' },
    { label: 'Further study: See uncertainty checks for a state estimator', courseId: 'sensor-fusion-state-estimation', lessonId: 'estimator-consistency' },
  ],
  os: [
    { label: 'See how containers use kernel isolation', courseId: 'containerization', lessonId: 'kernel-isolation' },
    { label: 'Review defensive identity and access decisions', courseId: 'security-plus', lessonId: 'objective-4-5' },
    { label: 'Review networking through a socket interface', courseId: 'computer-networking', lessonId: 'socket-programming' },
    { label: 'Review threads and their execution contexts', courseId: 'concurrency-parallel-programming', lessonId: 'conc-threads-virtual-coroutines' },
    { label: 'Review artifact delivery in restricted networks', courseId: 'devsecops-ci-cd', lessonId: 'restricted-delivery' },
  ],
  gfx: [
    { label: 'Review vectors and projections', courseId: 'applied-engineering-mathematics', lessonId: 'vectors-and-projections' },
    { label: 'Compose homogeneous transformations', courseId: 'coordinate-systems-transformations', lessonId: 'homogeneous-transforms' },
    { label: 'Review interpolation assumptions', courseId: 'numerical-methods', lessonId: 'interpolation-and-splines' },
    { label: 'Choose perceptually useful colour maps', courseId: 'human-computer-interaction', lessonId: 'ux-colormaps-perceptual-uniformity' },
  ],
  gis: [
    { label: 'Review geodetic and Earth-centred coordinates', courseId: 'coordinate-systems-transformations', lessonId: 'geodetic-and-ecef' },
    { label: 'Review coherent radar image formation', courseId: 'radar', lessonId: 'sar-coherent-imaging' },
    { label: 'Review atmospheric transmission and passive sensing', courseId: 'electro-optical-infrared-engineering', lessonId: 'atmospheric-paths' },
    { label: 'Relate satellite ground tracks to observation opportunities', courseId: 'orbital-mechanics-space-systems', lessonId: 'ground-tracks-and-visibility' },
    { label: 'Review sampling designs before validating a map', courseId: 'probability-statistics-data-analysis', lessonId: 'sampling-designs' },
    { label: 'Review index selectivity and exact refinement', courseId: 'database-engineering', lessonId: 'db-indexing-strategies-selectivity' },
  ],
  emb: [
    { label: 'Review why a controller samples on a schedule', courseId: 'guidance-navigation-control', lessonId: 'sampled-control' },
    { label: 'Review locks and ownership', courseId: 'concurrency-parallel-programming', lessonId: 'conc-mutual-exclusion-primitives' },
    { label: 'Distinguish latency from capacity', courseId: 'computer-networking', lessonId: 'latency-and-capacity' },
    { label: 'Specify a hardware and firmware interface', courseId: 'systems-engineering', lessonId: 'interface-contracts' },
    { label: 'Review sampling and aliasing before configuring acquisition', courseId: 'digital-signal-processing', lessonId: 'sampling-and-aliasing' },
  ],
  hpc: [
    { label: 'Review floating-point representation and rounding', courseId: 'numerical-methods', lessonId: 'binary-floating-point' },
    { label: 'Review matrix models', courseId: 'applied-engineering-mathematics', lessonId: 'matrix-models' },
    { label: 'Review the intended use of a scientific model', courseId: 'modeling-simulation', lessonId: 'intended-use' },
    { label: 'Distinguish model time from elapsed time', courseId: 'distributed-simulation', lessonId: 'simulation-clocks' },
    { label: 'Review how parallel work is decomposed', courseId: 'concurrency-parallel-programming', lessonId: 'conc-parallel-decomposition-patterns' },
  ],
};

export const definitions = [
  aiMl, appliedCryptography, appliedEngineeringMathematics, computerNetworking, concurrencyParallelProgramming, containerization,
  coordinateSystemsTransformations, dataEngineering, databaseEngineering, devsecopsCiCd,
  digitalEngineeringMbse, digitalSignalProcessing, distributedSimulation, distributedSystems,
  electricalEngineering, electroOpticalInfrared, generativeAI, guidanceNavigationControl, humanComputerInteraction, modelingSimulation,
  numericalMethods, gfx, gis, emb, hpc, observabilityReliability, operatingSystems, optimizationOperationsResearch, orbitalMechanics,
  powerSystems, probabilityStatistics, radar, renewableEnergy, requirementsEngineering, rfElectromagnetic, roboticsAutonomousSystems, securityPlus, sensorFusion,
  softwareArchitecture, softwareDesignPatterns, softwarePerformance, softwareTesting, systemsEngineering, verificationValidationAccreditation,
].map(course => {
  const links = preparation[course.id];
  if (!links) return course;
  return {
    ...course,
    overview: {
      ...course.overview,
      prerequisites: [...(course.overview.prerequisites ?? []), ...links],
    },
  };
});
export const catalog = createCatalog(definitions, { legacyCourseId: 'radar' });

export const { courses, resolveRoute, readProgress } = catalog;
export { courseHref, normalizeSearch, progressKey } from './catalog.js';
