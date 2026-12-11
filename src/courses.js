import { createCatalog } from './catalog.js';
import { plannedCourses } from './catalog/planned.js';
import advancedMaterials from './courses/advanced-materials-nanotechnology/course.js';
import agenticWorkflow from './courses/agentic-design-patterns-workflow-engineering/course.js';
import aiEvaluation from './courses/ai-evaluation-assurance-reliability/course.js';
import aiMl from './courses/ai-ml/course.js';
import algorithmsDataStructures from './courses/algorithms-data-structures/course.js';
import antennaMicrowaveEngineering from './courses/antenna-microwave-engineering/course.js';
import appliedCryptography from './courses/applied-cryptography/course.js';
import appliedEngineeringMathematics from './courses/applied-engineering-mathematics/course.js';
import communicationsEngineering from './courses/communications-engineering/course.js';
import computerArchitecture from './courses/computer-architecture/course.js';
import computerNetworking from './courses/computer-networking/course.js';
import computerVisionImageProcessing from './courses/computer-vision-image-processing/course.js';
import computationalGeometry from './courses/computational-geometry/course.js';
import concurrencyParallelProgramming from './courses/concurrency-parallel-programming/course.js';
import containerization from './courses/containerization/course.js';
import coordinateSystemsTransformations from './courses/coordinate-systems-transformations/course.js';
import dataEngineering from './courses/data-engineering/course.js';
import dataVisualizationAnalysis from './courses/data-visualization-analysis/course.js';
import databaseEngineering from './courses/database-engineering/course.js';
import devsecopsCiCd from './courses/devsecops-ci-cd/course.js';
import digitalEngineeringMbse from './courses/digital-engineering-mbse/course.js';
import digitalImageSignalCompression from './courses/digital-image-signal-compression/course.js';
import digitalSignalProcessing from './courses/digital-signal-processing/course.js';
import distributedSimulation from './courses/distributed-simulation/course.js';
import distributedSystems from './courses/distributed-systems/course.js';
import edgeComputing from './courses/edge-computing-iot-architecture/course.js';
import electricalEngineering from './courses/electrical-engineering-fundamentals/course.js';
import electroOpticalInfrared from './courses/electro-optical-infrared-engineering/course.js';
import engineeringEconomics from './courses/engineering-economics/course.js';
import engineeringEthics from './courses/engineering-ethics/course.js';
import engineeringProcessCmmi from './courses/engineering-process-cmmi/course.js';
import environmentalModeling from './courses/environmental-modeling/course.js';
import fluidDynamics from './courses/fluid-dynamics-computational-fluid-dynamics/course.js';
import gameSimulationEngineArchitecture from './courses/game-simulation-engine-architecture/course.js';
import generativeAI from './courses/generative-ai-agentic-systems/course.js';
import graphTheory from './courses/graph-theory-network-science/course.js';
import guidanceNavigationControl from './courses/guidance-navigation-control/course.js';
import humanComputerInteraction from './courses/human-computer-interaction/course.js';
import hydrostatics from './courses/hydrostatics-buoyancy-floating-structures/course.js';
import infrastructureCloudArchitecture from './courses/infrastructure-cloud-architecture/course.js';
import instrumentation from './courses/instrumentation-measurement-science/course.js';
import knowledgeGraphs from './courses/knowledge-graphs-semantic-engineering/course.js';
import kubernetesOrchestration from './courses/kubernetes-orchestration/course.js';
import lidarEngineering from './courses/lidar-engineering-point-cloud-processing/course.js';
import materialsCharacterization from './courses/materials-characterization-failure-analysis/course.js';
import mechanicalEngineeringMaterialsScience from './courses/mechanical-engineering-materials-science/course.js';
import messagingProtocols from './courses/messaging-protocols-event-driven-architecture/course.js';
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
import peopleManagementForEngineers from './courses/people-management-for-engineers/course.js';
import photonics from './courses/photonics-laser-engineering/course.js';
import physicsForEngineers from './courses/physics-for-engineers/course.js';
import powerSystems from './courses/power-systems-engineering/course.js';
import probabilityStatistics from './courses/probability-statistics-data-analysis/course.js';
import compilerEngineering from './courses/programming-languages-compiler-engineering/course.js';
import radar from './courses/radar/course.js';
import renewableEnergy from './courses/renewable-energy-engineering/course.js';
import requirementsEngineering from './courses/requirements-engineering/course.js';
import rfElectromagnetic from './courses/rf-electromagnetic-engineering/course.js';
import riskManagementDecisionAnalysis from './courses/risk-management-decision-analysis/course.js';
import roboticsAutonomousSystems from './courses/robotics-autonomous-systems/course.js';
import rootCauseAnalysis from './courses/root-cause-analysis/course.js';
import satelliteNavigation from './courses/satellite-navigation-precision-timing/course.js';
import scientificMachineLearning from './courses/scientific-machine-learning-physics-informed-modeling/course.js';
import secureSoftwareEngineering from './courses/secure-software-engineering/course.js';
import securityPlus from './courses/security-plus/course.js';
import sensorFusion from './courses/sensor-fusion-state-estimation/course.js';
import softwareArchitecture from './courses/software-architecture-system-design/course.js';
import softwareDesignPatterns from './courses/software-design-patterns/course.js';
import softwareModernization from './courses/software-modernization/course.js';
import softwarePerformance from './courses/software-performance-engineering/course.js';
import softwareTesting from './courses/software-testing-quality-engineering/course.js';
import sonarUnderwaterAcoustics from './courses/sonar-underwater-acoustics/course.js';
import spaceEnvironment from './courses/space-environment-space-weather/course.js';
import spaceMissionOperations from './courses/space-mission-operations-ground-systems/course.js';
import spacecraftSystems from './courses/spacecraft-systems-engineering/course.js';
import syntheticApertureRadar from './courses/synthetic-aperture-radar-imaging/course.js';
import systemsEngineering from './courses/systems-engineering/course.js';
import technicalLeadership from './courses/technical-leadership/course.js';
import technicalProjectManagement from './courses/technical-project-management/course.js';
import technicalWritingCommunication from './courses/technical-writing-communication/course.js';
import verificationValidationAccreditation from './courses/verification-validation-accreditation/course.js';

// The full catalog resolves these links. Course manifests can also run in isolation.
const preparation = {
  'edge-computing-iot-architecture': [
    { label: 'Optional refresher · Distinguish RAM and persistent storage', courseId: 'emb', lessonId: 'emb-memory-flash-ram-nvm', note: 'Review which state survives a field device reset.' },
    { label: 'Optional refresher · Identify shared failure domains', courseId: 'infrastructure-cloud-architecture', lessonId: 'ha-and-failure-domains', note: 'Use failure domains to decide where a service can keep running.' },
    { label: 'Optional refresher · Review consistency contracts', courseId: 'distributed-systems', lessonId: 'consistency-contracts', note: 'Refresh how devices can see different values before reconciling updates.' },
    { label: 'Optional refresher · Review MQTT delivery', courseId: 'messaging-protocols-event-driven-architecture', lessonId: 'mqtt-5', note: 'Recall broker delivery semantics before designing store-and-forward storage.' },
  ],
  'space-environment-space-weather': [
    { label: 'Optional refresher · Review the orbital environment', courseId: 'orbital-mechanics-space-systems', lessonId: 'space-environment', note: 'Find the environmental drivers as a function of orbital location.' },
    { label: 'Optional refresher · Review angular momentum and gravity', courseId: 'physics-for-engineers', lessonId: 'angular-momentum-and-gravity', note: 'Refresh the reason spacecraft follow orbital paths before studying drag.' },
    { label: 'Optional refresher · Review electric and magnetic fields', courseId: 'rf-electromagnetic-engineering', lessonId: 'electric-and-magnetic-fields', note: 'Use fields and forces to reason about charged particles.' },
    { label: 'Optional refresher · Review structural loads and design limits', courseId: 'mechanical-engineering-materials-science', lessonId: 'structural-loads-and-safety', note: 'Relate environmental exposure to a material or component requirement.' },
  ],
  'agentic-design-patterns-workflow-engineering': [
    { label: 'Optional refresher · Review tool inputs and results', courseId: 'generative-ai-agentic-systems', lessonId: 'tool-contracts', note: 'Refresh the contract before tracing a bounded loop.' },
    { label: 'Optional refresher · Trace a state invariant', courseId: 'software-architecture-system-design', lessonId: 'state-and-invariants', note: 'Review state rules before writing a transition table.' },
    { label: 'Optional refresher · Review ranking and retrieval', courseId: 'generative-ai-agentic-systems', lessonId: 'ranking-and-retrieval', note: 'Review how ranking selects the evidence a worker can use.' },
    { label: 'Optional refresher · Review delivery and duplicate handling', courseId: 'distributed-systems', lessonId: 'delivery-and-idempotency', note: 'Refresh what can happen when a request commits before it is acknowledged.' },
    { label: 'Optional refresher · Follow a trace across tasks', courseId: 'observability-reliability-engineering', lessonId: 'traces-and-dependencies', note: 'Read parent and child operations before comparing workflow evidence.' },
  ],
  'lidar-engineering-point-cloud-processing': [
    { label: 'Optional refresher · Radiometric quantities', courseId: 'electro-optical-infrared-engineering', lessonId: 'radiometric-quantities', note: 'Distinguish optical power from power per unit area before comparing return strength.' },
    { label: 'Optional refresher · Coordinates, origins and frames', courseId: 'coordinate-systems-transformations', lessonId: 'coordinates-and-frames', note: 'Name a frame and its origin before placing a return on a map.' },
    { label: 'Optional refresher · LiDAR and point clouds', courseId: 'gis', lessonId: 'gis-lidar-point-clouds', note: 'Read point attributes and recognize a terrain product before classifying terrain.' },
    { label: 'Optional refresher · Nearest and range queries', courseId: 'computational-geometry', lessonId: 'nearest-and-range-queries', note: 'Refresh the difference between nearest and radius searches before filtering and aligning point clouds.' },
    { label: 'Further study · Sampling and quantization', courseId: 'computer-vision-image-processing', lessonId: 'sampling-and-quantization', note: 'Compare spatial sampling in a regular image grid with sampling in a point cloud.' },
    { label: 'Further study · Robot frames and transforms', courseId: 'robotics-autonomous-systems', lessonId: 'frames-and-transforms', note: 'Place a moving sensor within the robot frame hierarchy.' },
    { label: 'Further study · Photonics & Laser Engineering', comingSoon: true, note: 'Study how the light source and optical hardware shape a ranging instrument.' },
  ],
  'synthetic-aperture-radar-imaging': [
    { label: 'Optional refresher · Radar echo timing', courseId: 'radar', lessonId: 'how-an-echo-measures-distance', note: 'Calculate a slant range from an echo delay before reading imaging geometry.' },
    { label: 'Optional refresher · In-phase and quadrature signals', courseId: 'radar', lessonId: 'iq-phasors-spectra', note: 'Read a complex sample as a length and angle before summing coherent returns.' },
    { label: 'Optional refresher · A spectrum from a short record', courseId: 'digital-signal-processing', lessonId: 'a-spectrum-from-a-short-record', note: 'Review discrete frequency bins before studying aperture processing and image resolution.' },
    { label: 'Optional refresher · Wavelength, frequency and phase', courseId: 'rf-electromagnetic-engineering', lessonId: 'waves-and-phase', note: 'Connect a path length to phase before deriving a repeat-pass relationship.' },
    { label: 'Optional refresher · Coordinates, origins and frames', courseId: 'coordinate-systems-transformations', lessonId: 'coordinates-and-frames', note: 'Label local axes before projecting a slant-range sample onto a map.' },
    { label: 'Optional refresher · Globe and coordinate grids', courseId: 'gis', lessonId: 'gis-from-globe-to-coordinate-grid', note: 'Review map projection before checking geocoded products.' },
    { label: 'Further study · Antenna ranges and pattern tests', courseId: 'antenna-microwave-engineering', lessonId: 'antenna-ranges-and-pattern-tests', note: 'Review calibration evidence for an aperture measurement.' },
    { label: 'Further study · Sampling and quantization', courseId: 'computer-vision-image-processing', lessonId: 'sampling-and-quantization', note: 'Compare pixel spacing and measurable detail when looking at optical and microwave products.' },
  ],
  'sonar-underwater-acoustics': [
    { label: 'Optional refresher · Put measurements in the same frame', courseId: 'sensor-fusion-state-estimation', lessonId: 'frames-and-transforms', note: 'Check frame conventions before combining vessel motion and beam positions.' },
    { label: 'Further study · Telemetry and connected sensors', courseId: 'communications-engineering', lessonId: 'telemetry-and-iot', note: 'Compare link and reporting constraints when a sensor cannot send its full record.' },
    { label: 'Further study · Globe and coordinate grids', courseId: 'gis', lessonId: 'gis-from-globe-to-coordinate-grid', note: 'Check horizontal coordinates and projection when publishing survey observations.' },
    { label: 'Further study · Hydrostatics, Buoyancy & Floating Structures', comingSoon: true, note: 'Connect vessel loading and attitude to the survey platform.' },
    { label: 'Further study · Fluid Dynamics & Computational Fluid Dynamics', comingSoon: true, note: 'Study the water motion that acoustic measurements sample.' },
  ],
  'graph-theory-network-science': [
    { label: 'Optional refresher · Represent a directed graph', courseId: 'algorithms-data-structures', lessonId: 'graph-representations', note: 'Read an adjacency list before proving a property of the graph it represents.' },
    { label: 'Optional refresher · Eigenvectors and modes', courseId: 'applied-engineering-mathematics', lessonId: 'eigenvectors-and-modes', note: 'Check a candidate eigenvector before studying Laplacian modes.' },
    { label: 'Optional refresher · Conditional probability', courseId: 'probability-statistics-data-analysis', lessonId: 'conditional-probability', note: 'Distinguish independence from conditioning before building a random network.' },
    { label: 'Further study · Network flow', courseId: 'optimization-operations-research', lessonId: 'network-flow', note: 'Connect flow conservation and capacity to an optimization model.' },
    { label: 'Further study · Queues, streams and publish-subscribe', courseId: 'distributed-systems', lessonId: 'queues-streams-pubsub', note: 'Inspect what a service dependency represents before drawing a distributed architecture as a graph.' },
    { label: 'Further study · Knowledge Graphs & Semantic Engineering', comingSoon: true, note: 'Represent named relationships and their meanings after studying graphs as mathematical objects.' },
  ],
  'messaging-protocols-event-driven-architecture': [
    { label: 'Optional refresher · Layers and encapsulation', courseId: 'computer-networking', lessonId: 'layering', note: 'Separate transport delivery from the application contract before choosing a protocol.' },
    { label: 'Optional refresher · Queues, streams and publish-subscribe', courseId: 'distributed-systems', lessonId: 'queues-streams-pubsub', note: 'Review what a receiver can recover after an interruption.' },
    { label: 'Optional refresher · Simulation time, wall time and causal order', courseId: 'distributed-simulation', lessonId: 'simulation-clocks', note: 'Separate logical simulation order from message arrival in the environmental case.' },
    { label: 'Optional refresher · Event time, windows and watermarks', courseId: 'data-engineering', lessonId: 'de-event-time', note: 'Place a delayed measurement in a time window before designing replay.' },
    { label: 'Further study · Real-time requirements and RTOS primitives', courseId: 'emb', lessonId: 'emb-rtos-real-time-taxonomy', note: 'Use the sensor’s timing and memory constraints to bound local buffering.' },
    { label: 'Further study · Structured logs and context', courseId: 'observability-reliability-engineering', lessonId: 'structured-logs-and-context', note: 'Trace a correlation identifier across asynchronous handoffs.' },
    { label: 'Further study · Edge Computing & IoT Architecture', comingSoon: true, note: 'Place filtering, buffering and device recovery at gateways and intermittently connected sites.' },
  ],
  'technical-leadership': [
    { label: 'Systems Engineering · Interface contracts', courseId: 'systems-engineering', lessonId: 'interface-contracts', note: 'Optional. Read a versioned exchange before evaluating results.' },
    { label: 'Technical Writing & Communication · Write a comment the author can act on', courseId: 'technical-writing-communication', lessonId: 'constructive-review', note: 'Optional. Practise explaining a finding and a proposed repair.' },
    { label: 'Software Architecture & System Design · Architecture decisions', courseId: 'software-architecture-system-design', lessonId: 'architecture-decisions', note: 'Optional. Review how to preserve a decision and its rationale.' },
    { label: 'Technical Project Management · Build a release gate', courseId: 'technical-project-management', lessonId: 'build-a-release-gate', note: 'Optional. Read the evidence and approval at a cross-team handoff.' },
    { label: 'Engineering Process & CMMI · Assign process ownership', courseId: 'engineering-process-cmmi', lessonId: 'assign-process-ownership', note: 'Optional. Review how a recurring rule gets an owner.' },
  ],
  'people-management-for-engineers': [
    { label: 'Technical Writing & Communication · Write a comment the author can act on', courseId: 'technical-writing-communication', lessonId: 'constructive-review', note: 'Optional before feedback. Practise anchoring a comment in observable work and making the request actionable.' },
    { label: 'Engineering Process & CMMI · Assign process ownership', courseId: 'engineering-process-cmmi', lessonId: 'assign-process-ownership', note: 'Optional before mapping authority. Review who owns a recurring process and who decides a specific case.' },
  ],
  'engineering-ethics': [
    { label: 'Risk Management & Decision Analysis · Identify and record risks', courseId: 'risk-management-decision-analysis', lessonId: 'identify-and-record-risks', note: 'Optional. Refresh how to describe the conditions and consequences of a risk.' },
    { label: 'Software Testing & Quality Engineering · Quality claims', courseId: 'software-testing-quality-engineering', lessonId: 'quality-claims', note: 'Optional. Review how observations support a bounded engineering claim.' },
    { label: 'Root Cause Analysis · Write a reviewable causal account', courseId: 'root-cause-analysis', lessonId: 'write-the-investigation-record', note: 'Optional. Review how to preserve the evidence and revisit a decision.' },
  ],
  'engineering-process-cmmi': [
    { label: 'Systems Engineering · Configuration and change control', courseId: 'systems-engineering', lessonId: 'configuration-change', note: 'Optional. Review the evidence that ties a decision to a controlled version.' },
    { label: 'Software Testing & Quality Engineering · Quality claims', courseId: 'software-testing-quality-engineering', lessonId: 'quality-claims', note: 'Optional. Connect a bounded claim to observations and decision criteria.' },
    { label: 'DevSecOps & CI/CD · Release evidence', courseId: 'devsecops-ci-cd', lessonId: 'release-evidence', note: 'Optional. Follow the evidence trail from approval to the deployed version.' },
  ],
  'technical-writing-communication': [
    { label: 'Requirements Engineering · Write measurable, verifiable requirements', courseId: 'requirements-engineering', lessonId: 'req-iso29148-gtwr-quality', note: 'Review how wording ties a handoff to a test.' },
    { label: 'Probability, Statistics & Data Analysis · Repeatability and measurement uncertainty', courseId: 'probability-statistics-data-analysis', lessonId: 'variation-and-uncertainty', note: 'Refresh the distinction before writing a qualification report.' },
  ],
  'technical-project-management': [
    { label: 'Requirements Engineering · Verification, validation and acceptance', courseId: 'requirements-engineering', lessonId: 'req-verification-validation-acceptance', note: 'Connect deliverables to observable acceptance evidence.' },
    { label: 'Risk Management & Decision Analysis · Identify and record risks', courseId: 'risk-management-decision-analysis', lessonId: 'identify-and-record-risks', note: 'Review triggers and uncertainty before setting recovery decisions.' },
  ],
  'kubernetes-orchestration': [
    { label: 'Containerization · What a container is', courseId: 'containerization', lessonId: 'what-is-a-container', note: 'Review the image and runtime boundary before entering the control plane.' },
    { label: 'Containerization · Registries and platforms', courseId: 'containerization', lessonId: 'registry-and-platforms', note: 'Prepare to reason about image availability in restricted networks.' },
    { label: 'Infrastructure & Cloud Architecture · Network topology', courseId: 'infrastructure-cloud-architecture', lessonId: 'cloud-network-topology', note: 'Refresh addressing and topology before tracing cluster traffic.' },
    { label: 'Infrastructure & Cloud Architecture · Availability and failure domains', courseId: 'infrastructure-cloud-architecture', lessonId: 'ha-and-failure-domains', note: 'Review correlated failure when placing replicas.' },
    { label: 'Infrastructure & Cloud Architecture · Infrastructure as code', courseId: 'infrastructure-cloud-architecture', lessonId: 'infrastructure-as-code', note: 'Connect declared configuration to a reviewed delivery process.' },
    { label: 'Infrastructure & Cloud Architecture · Recovery objectives', courseId: 'infrastructure-cloud-architecture', lessonId: 'recovery-objectives', note: 'Use explicit recovery targets when evaluating stateful service restoration.' },
  ],
  'software-modernization': [
    { label: 'Software Architecture & System Design · Modules and dependencies', courseId: 'software-architecture-system-design', lessonId: 'modules-and-dependencies', note: 'Review dependency direction before recovering an existing architecture.' },
    { label: 'Software Testing & Quality Engineering · Partitions and boundaries', courseId: 'software-testing-quality-engineering', lessonId: 'partitions-boundaries', note: 'Choose cases that characterize behavior at an interface.' },
    { label: 'DevSecOps & CI/CD · Deployment recovery', courseId: 'devsecops-ci-cd', lessonId: 'deployment-recovery', note: 'Review recovery evidence before evaluating a cutover.' },
  ],
  'risk-management-decision-analysis': [
    { label: 'Probability, Statistics & Data Analysis · Describing data', courseId: 'probability-statistics-data-analysis', lessonId: 'describing-data', note: 'Review fractions, measured values and variation before classifying risks.' },
    { label: 'Probability, Statistics & Data Analysis · Conditional probability', courseId: 'probability-statistics-data-analysis', lessonId: 'conditional-probability', note: 'Refresh what depends on a known event before comparing decision-tree paths.' },
    { label: 'Systems Engineering · Trade studies', courseId: 'systems-engineering', lessonId: 'trade-studies', note: 'Place objectives, eligibility and preferences in the engineering decision.' },
    { label: 'Engineering Economics · Sensitivity and switching values', courseId: 'engineering-economics', lessonId: 'sensitivity-and-switching', note: 'Review a switching comparison before testing a preferred mitigation.' },
  ],
  'root-cause-analysis': [
    { label: 'Observability & Reliability Engineering · Structured logs and context', courseId: 'observability-reliability-engineering', lessonId: 'structured-logs-and-context', note: 'Refresh event identity and context before assembling evidence.' },
    { label: 'Software Testing & Quality Engineering · Test doubles and isolation', courseId: 'software-testing-quality-engineering', lessonId: 'doubles-and-isolation', note: 'Review how to isolate a dependency in a repeatable comparison.' },
    { label: 'Verification, Validation & Accreditation · Numerical verification', courseId: 'verification-validation-accreditation', lessonId: 'numerical-verification', note: 'Place a numerical witness and refinement study in the larger evidence plan.' },
    { label: 'Probability, Statistics & Data Analysis · Variation and uncertainty', courseId: 'probability-statistics-data-analysis', lessonId: 'variation-and-uncertainty', note: 'Review variation and the limits of before-and-after comparisons.' },
  ],
  'engineering-economics': [
    { label: 'Applied Engineering Mathematics · Exponentials and logarithmic ratios', courseId: 'applied-engineering-mathematics', lessonId: 'exponentials-and-logarithms', note: 'Refresh repeated growth and powers before moving money across years.' },
    { label: 'Systems Engineering · Trade studies and sensitivity', courseId: 'systems-engineering', lessonId: 'trade-studies', note: 'Place cost alongside service and other feasibility criteria.' },
    { label: 'Probability, Statistics & Data Analysis · Variation and uncertainty', courseId: 'probability-statistics-data-analysis', lessonId: 'variation-and-uncertainty', note: 'Review the distinction between assumptions, measurement uncertainty and variation before evaluating scenarios.' },
    { label: 'Infrastructure & Cloud Architecture · Cost and utilisation', courseId: 'infrastructure-cloud-architecture', lessonId: 'cost-and-utilisation', note: 'Connect software capacity and service demands to the operating-cost ledger.' },
  ],
  'antenna-microwave-engineering': [
    { label: 'RF & Electromagnetic Engineering · Wavelength, frequency and phase', courseId: 'rf-electromagnetic-engineering', lessonId: 'waves-and-phase', note: 'Refresh phase and free-space wavelength before reading radiation patterns.' },
    { label: 'RF & Electromagnetic Engineering · Polarisation and alignment', courseId: 'rf-electromagnetic-engineering', lessonId: 'polarisation', note: 'Resolve the field into transverse components before reading a polarisation ellipse.' },
    { label: 'RF & Electromagnetic Engineering · Read a Smith chart', courseId: 'rf-electromagnetic-engineering', lessonId: 'smith-chart', note: 'Review reflection and impedance before matching a microwave load.' },
    { label: 'Communications Engineering · Read a decibel ledger', courseId: 'communications-engineering', lessonId: 'decibel-ledger', note: 'Refresh power ratios before accounting for gain and loss.' },
  ],
  'computer-architecture': [
    { label: 'Electrical Engineering Fundamentals · Logic levels, gates and state', courseId: 'electrical-engineering-fundamentals', lessonId: 'digital-logic', note: 'Refresh gates and stored state before following a datapath.' },
    { label: 'Applied Engineering Mathematics · Exponentials and logarithms', courseId: 'applied-engineering-mathematics', lessonId: 'exponentials-and-logarithms', note: 'Review powers of two before computing cache geometry.' },
  ],
  'mechanical-engineering-materials-science': [
    { label: 'Physics for Engineers · Forces and friction', courseId: 'physics-for-engineers', lessonId: 'forces-and-friction', note: 'Refresh free-body diagrams and Newton’s second law before statics and inertial loads.' },
    { label: 'Applied Engineering Mathematics · Vectors and projections', courseId: 'applied-engineering-mathematics', lessonId: 'vectors-and-projections', note: 'Resolve forces into signed components before the truss exercise.' },
    { label: 'Numerical Methods · Error and convergence', courseId: 'numerical-methods', lessonId: 'error-and-convergence', note: 'Optional preparation for the final unit’s mesh-refinement exercise.' },
    { label: 'Verification, Validation & Accreditation · Numerical verification', courseId: 'verification-validation-accreditation', lessonId: 'numerical-verification', note: 'Optional preparation for deciding what a numerical comparison can establish.' },
  ],
  'programming-languages-compiler-engineering': [
    { label: 'Algorithms & Data Structures · Represent a directed graph', courseId: 'algorithms-data-structures', lessonId: 'graph-representations', note: 'Review nodes and edges before tracing compiler control flow.' },
  ],
  'digital-image-signal-compression': [
    { label: 'Applied Engineering Mathematics · Exponentials and logarithms', courseId: 'applied-engineering-mathematics', lessonId: 'exponentials-and-logarithms', note: 'Read base-two logarithms before comparing symbol information and stored rate.' },
    { label: 'Communications Engineering · Measure uncertainty and information', courseId: 'communications-engineering', lessonId: 'entropy-and-information', note: 'Refresh entropy and probability before constructing a symbol code.' },
    { label: 'Digital Signal Processing · A spectrum from a short record', courseId: 'digital-signal-processing', lessonId: 'a-spectrum-from-a-short-record', note: 'Review frequency patterns before changing from samples to coefficients.' },
    { label: 'Computer Vision & Image Processing · Spatial sampling and quantisation', courseId: 'computer-vision-image-processing', lessonId: 'sampling-and-quantization', note: 'Refresh the difference between the pixel grid and its discrete values.' },
    { label: 'GIS · LiDAR and point clouds', courseId: 'gis', lessonId: 'gis-lidar-point-clouds', note: 'Review positions and attributes before choosing a point cloud representation.' },
    { label: 'Scientific & High-Performance Computing · Parallel I/O and scientific array formats', courseId: 'hpc', lessonId: 'hpc-parallel-io-formats', note: 'Consider chunking, partial access and scientific array metadata.' },
    { label: 'Software Performance Engineering · Reproducible benchmarks', courseId: 'software-performance-engineering', lessonId: 'reproducible-benchmarks', note: 'Select a representative workload before comparing encode and decode costs.' },
  ],
  'algorithms-data-structures': [
    { label: 'Applied Engineering Mathematics · Exponentials and logarithms', courseId: 'applied-engineering-mathematics', lessonId: 'exponentials-and-logarithms', note: 'Refresh powers of two before comparing growth and recursive work.' },
    { label: 'Probability, Statistics & Data Analysis · Conditional probability', courseId: 'probability-statistics-data-analysis', lessonId: 'conditional-probability', note: 'Review how assumptions about an input distribution affect an expected result.' },
    { label: 'Software Performance Engineering · Reproducible benchmarks', courseId: 'software-performance-engineering', lessonId: 'reproducible-benchmarks', note: 'Use the same workload and measurement boundary when comparing implementations.' },
  ],
  'communications-engineering': [
    { label: 'Electrical Engineering Fundamentals · Sinusoids and phasors', courseId: 'electrical-engineering-fundamentals', lessonId: 'ac-phasors', note: 'Refresh amplitude, RMS and phase before learning carrier modulation.' },
    { label: 'Probability, Statistics & Data Analysis · Conditional probability', courseId: 'probability-statistics-data-analysis', lessonId: 'conditional-probability', note: 'Refresh joint and conditional events before interpreting mutual information and error rates.' },
    { label: 'Digital Signal Processing · Impulse response and convolution', courseId: 'digital-signal-processing', lessonId: 'impulse-response-and-convolution', note: 'Follow the response to shifted samples before studying pulse overlap and equalisation.' },
    { label: 'RF & Electromagnetic Engineering · Link budgets', courseId: 'rf-electromagnetic-engineering', lessonId: 'link-budgets', note: 'Compare the gains and losses in a received-power ledger.' },
    { label: 'Computer Networking · Layers and responsibilities', courseId: 'computer-networking', lessonId: 'layering', note: 'Locate modulation and coding below the packet services that use the link.' },
    { label: 'Applied Cryptography · TLS and forward secrecy', courseId: 'applied-cryptography', lessonId: 'tls-and-forward-secrecy', note: 'Follow secure delivery into the protocol layer after studying physical-layer bit errors.' },
  ],
  'computational-geometry': [
    { label: 'Applied Engineering Mathematics · Vectors and projections', courseId: 'applied-engineering-mathematics', lessonId: 'vectors-and-projections', note: 'Refresh dot products and projections before using them to classify or locate points.' },
    { label: 'Coordinate Systems & Transformations · Coordinates and frames', courseId: 'coordinate-systems-transformations', lessonId: 'coordinates-and-frames', note: 'Check units, origin and axis direction before comparing positions.' },
    { label: 'Numerical Methods · Binary floating-point', courseId: 'numerical-methods', lessonId: 'binary-floating-point', note: 'Review rounding and cancellation before reading orientation predicates.' },
    { label: 'Algorithms & Data Structures · Balanced search trees', courseId: 'algorithms-data-structures', lessonId: 'balanced-search-trees', note: 'Refresh the role of a tree invariant in pruning a search.' },
    { label: 'GIS, Remote Sensing & Geospatial Engineering · Spatial indexing', courseId: 'gis', lessonId: 'gis-spatial-indexing-queries', note: 'Follow an index lookup through candidate filtering and exact refinement.' },
    { label: 'Robotics & Autonomous Systems · Configuration space', courseId: 'robotics-autonomous-systems', lessonId: 'configuration-space', note: 'Relate obstacle geometry to the set of permitted robot configurations.' },
  ],
  'environmental-modeling': [
    { label: 'Applied Engineering Mathematics · Accumulation and balance', courseId: 'applied-engineering-mathematics', lessonId: 'accumulation-and-balance', note: 'Refresh how a flux produces a change in stored volume or mass.' },
    { label: 'Physics for Engineers · Continuity and Bernoulli', courseId: 'physics-for-engineers', lessonId: 'continuity-and-bernoulli', note: 'Refresh cross-section discharge and the assumptions for a fluid balance.' },
    { label: 'GIS, Remote Sensing & Geospatial Engineering · Terrain analysis', courseId: 'gis', lessonId: 'gis-dems-terrain-analysis', note: 'Interpret the scale and limitations of elevation grids before using a drainage map.' },
    { label: 'Numerical Methods · Euler and Runge–Kutta', courseId: 'numerical-methods', lessonId: 'euler-and-runge-kutta', note: 'Review how a timestep affects integration error before selecting a model resolution.' },
    { label: 'Probability, Statistics & Data Analysis · Variation and uncertainty', courseId: 'probability-statistics-data-analysis', lessonId: 'variation-and-uncertainty', note: 'Distinguish variation in observations from uncertainty about a predicted quantity.' },
    { label: 'Verification, Validation & Accreditation · Conceptual validation', courseId: 'verification-validation-accreditation', lessonId: 'conceptual-validation', note: 'Decide what evidence applies to a specific forecast or conservation decision.' },
    { label: 'Optimization & Operations Research · Formulation', courseId: 'optimization-operations-research', lessonId: 'formulation', note: 'Refresh the difference between a decision variable, a constraint and an objective.' },
  ],
  'game-simulation-engine-architecture': [
    { label: 'Software Architecture & System Design · State and invariants', courseId: 'software-architecture-system-design', lessonId: 'state-and-invariants', note: 'Define what the simulation owns and what each command must preserve.' },
    { label: 'Modeling & Simulation · Discrete events', courseId: 'modeling-simulation', lessonId: 'discrete-events', note: 'Refresh event order and simultaneous events before scheduling commands.' },
    { label: 'Distributed Simulation · Simulation clocks', courseId: 'distributed-simulation', lessonId: 'simulation-clocks', note: 'Separate local elapsed time from model time before synchronising replicas.' },
    { label: 'Physics for Engineers · Rigid-body rotation', courseId: 'physics-for-engineers', lessonId: 'rigid-body-rotation', note: 'Review torque and inertia before reasoning about off-centre contact.' },
    { label: 'Computer Graphics & Visualization · Scene graphs and bounding hierarchies', courseId: 'gfx', lessonId: 'gfx-scene-graphs-bvh', note: 'Refresh transform hierarchy and visibility before connecting the engine to rendering.' },
    { label: 'Computational Geometry · Collision stages', courseId: 'computational-geometry', lessonId: 'collision-stages', note: 'Review candidate bounds and exact contact queries before integrating a physics subsystem.' },
    { label: 'Algorithms & Data Structures · Shortest paths', courseId: 'algorithms-data-structures', lessonId: 'shortest-paths', note: 'Review the path cost and heuristic contract before routing agents.' },
    { label: 'Concurrency & Parallel Programming · Work stealing and thread pools', courseId: 'concurrency-parallel-programming', lessonId: 'conc-work-stealing-thread-pools', note: 'Compare dispatch overhead and dependency order when sizing jobs.' },
  ],
  'computer-vision-image-processing': [
    { label: 'Digital Signal Processing · Sampling and aliasing', courseId: 'digital-signal-processing', lessonId: 'sampling-and-aliasing' },
    { label: 'Electro-Optical & Infrared Engineering · Image detail', courseId: 'electro-optical-infrared-engineering', lessonId: 'contrast-and-sampling' },
    { label: 'Coordinate Systems & Transformations · Homogeneous transforms', courseId: 'coordinate-systems-transformations', lessonId: 'homogeneous-transforms' },
    { label: 'AI & Machine Learning · Supervised evaluation', courseId: 'ai-ml', lessonId: 'foundations-sup-eval' },
    { label: 'Robotics & Autonomous Systems · Vision and perception', courseId: 'robotics-autonomous-systems', lessonId: 'vision-and-perception' },
    { label: 'Computer Graphics & Visualization · Cameras and projection', courseId: 'gfx', lessonId: 'gfx-cameras-projections-frustums' },
  ],
  'secure-software-engineering': [
    { label: 'Security+ · Protection goals and controls', courseId: 'security-plus', lessonId: 'objective-1-1' },
    { label: 'Applied Cryptography · TLS and channel identity', courseId: 'applied-cryptography', lessonId: 'tls-and-forward-secrecy' },
    { label: 'Computer Networking · HTTP and TLS', courseId: 'computer-networking', lessonId: 'http-and-tls' },
    { label: 'Software Architecture · Interface contracts', courseId: 'software-architecture-system-design', lessonId: 'software-contracts' },
    { label: 'DevSecOps · Signing and provenance', courseId: 'devsecops-ci-cd', lessonId: 'signing-and-provenance' },
  ],
  'infrastructure-cloud-architecture': [
    { label: 'Linux & Operating Systems · Virtualisation', courseId: 'os', lessonId: 'os-virtualization-security' },
    { label: 'Computer Networking · Routing and neighbours', courseId: 'computer-networking', lessonId: 'routing-and-neighbours' },
    { label: 'Containerization · Pods, probes and readiness', courseId: 'containerization', lessonId: 'pods-and-probes' },
    { label: 'Scientific & High-Performance Computing · Clusters and profiling', courseId: 'hpc', lessonId: 'hpc-clusters-slurm-profiling' },
  ],
  'power-systems-engineering': [
    { label: 'Current balance and loop voltage', courseId: 'electrical-engineering-fundamentals', lessonId: 'kirchhoff' },
    { label: 'Superposition and source equivalents', courseId: 'electrical-engineering-fundamentals', lessonId: 'source-equivalents' },
    { label: 'Sinusoids, RMS and phasors', courseId: 'electrical-engineering-fundamentals', lessonId: 'ac-phasors' },
    { label: 'Impedance and AC dividers', courseId: 'electrical-engineering-fundamentals', lessonId: 'impedance' },
    { label: 'Induction and ideal transformers', courseId: 'electrical-engineering-fundamentals', lessonId: 'transformers' },
    { label: 'Optional refresher · Define a simulation model’s intended use', courseId: 'modeling-simulation', lessonId: 'intended-use' },
  ],
  'renewable-energy-engineering': [
    { label: 'Optional refresher · Refresh electrical energy conversion', courseId: 'electrical-engineering-fundamentals', lessonId: 'power-conversion' },
    { label: 'Optional study in grid and feeder behaviour', courseId: 'power-systems-engineering', lessonId: 'grid-architecture' },
    { label: 'Optional refresher · Check forecast residuals and model assumptions', courseId: 'probability-statistics-data-analysis', lessonId: 'regression-diagnostics' },
    { label: 'Optional refresher · Turn a resource schedule into a decision model', courseId: 'optimization-operations-research', lessonId: 'formulation' },
    { label: 'Optional refresher · Review validation evidence and model limitations', courseId: 'modeling-simulation', lessonId: 'verification-and-validation' },
  ],
  'applied-cryptography': [
    { label: 'Optional refresher · Review cryptography’s place in defensive controls', courseId: 'security-plus', lessonId: 'objective-1-3' },
    { label: 'Optional refresher · Follow an encrypted HTTP connection', courseId: 'computer-networking', lessonId: 'http-and-tls' },
    { label: 'Optional refresher · Refresh units and orders of magnitude for security estimates', courseId: 'applied-engineering-mathematics', lessonId: 'units-and-scaling' },
    { label: 'Optional refresher · Review state and concurrency across services', courseId: 'distributed-systems', lessonId: 'distributed-state' },
    { label: 'Optional refresher · Connect signatures to artifact provenance', courseId: 'devsecops-ci-cd', lessonId: 'signing-and-provenance' },
  ],
  'observability-reliability-engineering': [
    { label: 'Optional refresher · Review Linux tracing tools', courseId: 'os', lessonId: 'os-tracing-perf-ebpf' },
    { label: 'Optional refresher · Distinguish latency, throughput and utilisation', courseId: 'software-performance-engineering', lessonId: 'latency-throughput-utilisation' },
    { label: 'Optional refresher · Review how traces cross service boundaries', courseId: 'distributed-systems', lessonId: 'distributed-tracing' },
    { label: 'Optional refresher · Trace the evidence for a network-path failure', courseId: 'computer-networking', lessonId: 'diagnosing-a-path' },
    { label: 'Optional refresher · Review data freshness and pipeline recovery', courseId: 'data-engineering', lessonId: 'de-reliability' },
    { label: 'Optional refresher · Review workload evidence from query plans', courseId: 'database-engineering', lessonId: 'db-query-planning-explain' },
    { label: 'Optional refresher · Review what release telemetry should measure', courseId: 'devsecops-ci-cd', lessonId: 'release-observability' },
  ],
  'generative-ai-agentic-systems': [
    { label: 'Optional refresher · Trace the lineage of retrieval data', courseId: 'data-engineering', lessonId: 'de-lineage' },
    { label: 'Optional refresher · Review vector indexing and search', courseId: 'database-engineering', lessonId: 'db-vector-search-hnsw' },
    { label: 'Optional refresher · Specify contracts at module boundaries', courseId: 'software-architecture-system-design', lessonId: 'software-contracts' },
    { label: 'Optional refresher · Review memory locality in high-performance computing', courseId: 'hpc', lessonId: 'hpc-openmp-shared-memory' },
    { label: 'Optional refresher · Review defensive identity and access decisions', courseId: 'security-plus', lessonId: 'objective-4-5' },
  ],
  'electrical-engineering-fundamentals': [
    { label: 'Applied Engineering Mathematics', courseId: 'applied-engineering-mathematics', note: 'Before transients, review first-order balances and exponential decay. Before AC circuits, review complex numbers, sinusoids and phasors.' },
    { label: 'Further study · Review what changes when a signal is sampled', courseId: 'digital-signal-processing', lessonId: 'sampling-and-aliasing' },
    { label: 'Further study · Follow circuits into distributed transmission lines', courseId: 'rf-electromagnetic-engineering', lessonId: 'transmission-lines' },
    { label: 'Further study · See how firmware configures analogue interfaces', courseId: 'emb', lessonId: 'emb-gpio-adc-dac' },
    { label: 'Further study · Follow electrical signals through a radar receiver', courseId: 'radar', lessonId: 'pulse-echo' },
    { label: 'Further study · Connect sensor signals to calibrated imagery', courseId: 'electro-optical-infrared-engineering', lessonId: 'calibrated-imagery' },
  ],
  'robotics-autonomous-systems': [
    { label: 'Applied Engineering Mathematics', courseId: 'applied-engineering-mathematics', note: 'Before arm geometry, multiply a matrix by a vector. Before Jacobians, read a derivative as a local rate of change.' },
    { label: 'Coordinate Systems & Transformations', courseId: 'coordinate-systems-transformations', note: 'Before arm geometry, use coordinate frames and compose homogeneous transforms.' },
    { label: 'Physics for Engineers', courseId: 'physics-for-engineers', lessonId: 'rigid-body-rotation', note: 'Engineering mechanics preparation for robot dynamics covers force, moment arms, torque and rotational inertia.' },
    { label: 'Guidance, Navigation & Control', courseId: 'guidance-navigation-control', note: 'Before tracking and recovery, review feedback, feedforward and actuator limits.' },
    { label: 'Sensor Fusion & State Estimation', courseId: 'sensor-fusion-state-estimation', note: 'Before localisation, understand prediction and correction, covariance and the effects of shared evidence.' },
    { label: 'Optional refresher · Review embedded sensing and actuation interfaces', courseId: 'emb', lessonId: 'emb-can-bus-sensors-actuators' },
    { label: 'Optional refresher · Define the intended use of a simulation', courseId: 'modeling-simulation', lessonId: 'intended-use' },
    { label: 'Optional refresher · Review scene hierarchies and spatial bounds', courseId: 'gfx', lessonId: 'gfx-scene-graphs-bvh' },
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
    { label: 'Optional refresher · Refresh sensitivity and stationary points', courseId: 'applied-engineering-mathematics', lessonId: 'sensitivity-and-optima' },
    { label: 'Optional refresher · Review sampling uncertainty', courseId: 'probability-statistics-data-analysis', lessonId: 'variation-and-uncertainty' },
    { label: 'Optional refresher · Review numerical optimisation and stopping tests', courseId: 'numerical-methods', lessonId: 'numerical-optimization' },
    { label: 'Optional refresher · Compare optimisation in model training', courseId: 'ai-ml', lessonId: 'foundations-sup-opt' },
    { label: 'Optional refresher · Review robustness in simulation experiments', courseId: 'modeling-simulation', lessonId: 'sensitivity-and-robustness' },
  ],
  'data-engineering': [
    { label: 'SQL preparation · Relational operations, joins and aggregates', courseId: 'database-engineering', lessonId: 'db-sql-joins-aggregates' },
    { label: 'SQL preparation · Subqueries, common table expressions and windows', courseId: 'database-engineering', lessonId: 'db-modern-sql-ctes-windows' },
    { label: 'Optional refresher · Review delivery semantics and idempotency', courseId: 'distributed-systems', lessonId: 'delivery-and-idempotency' },
    { label: 'Optional refresher · Review latency and capacity on network paths', courseId: 'computer-networking', lessonId: 'latency-and-capacity' },
    { label: 'Optional refresher · Review delivery in a restricted network', courseId: 'devsecops-ci-cd', lessonId: 'restricted-delivery' },
    { label: 'Optional refresher · Review how evaluation evidence is constructed', courseId: 'ai-ml', lessonId: 'foundations-sup-eval' },
    { label: 'Optional refresher · Review parallel scientific I/O', courseId: 'hpc', lessonId: 'hpc-parallel-io-formats' },
  ],
  'ai-ml': [
    { label: 'Math preparation · Matrices and coupled equations', courseId: 'applied-engineering-mathematics', lessonId: 'matrix-models' },
    { label: 'Math preparation · Derivatives and local rates', courseId: 'applied-engineering-mathematics', lessonId: 'rates-and-derivatives' },
    { label: 'Math preparation · What an alert says about its cause', courseId: 'probability-statistics-data-analysis', lessonId: 'conditional-probability' },
    { label: 'Further study · Refresh vectors and projections', courseId: 'applied-engineering-mathematics', lessonId: 'vectors-and-projections' },
  ],
  'computer-networking': [
    { label: 'Further study · Refresh network and system vocabulary', courseId: 'security-plus', lessonId: 'network-and-system-primer' },
    { label: 'Further study · Review defensive network architecture', courseId: 'security-plus', lessonId: 'objective-3-2' },
    { label: 'Further study · See how container traffic is scoped', courseId: 'containerization', lessonId: 'network-traffic' },
    { label: 'Further study · See service discovery in a cluster', courseId: 'containerization', lessonId: 'service-discovery' },
    { label: 'Further study · Connect network paths to software deployment boundaries', courseId: 'software-architecture-system-design', lessonId: 'deployment-boundaries' },
  ],
  'concurrency-parallel-programming': [
    { label: 'Optional refresher · Compare causal ordering across services', courseId: 'distributed-systems', lessonId: 'happens-before' },
    { label: 'Optional refresher · Review shared state and invariants', courseId: 'software-architecture-system-design', lessonId: 'state-and-invariants' },
    { label: 'Optional refresher · Recall rounding in floating-point reductions', courseId: 'numerical-methods', lessonId: 'binary-floating-point' },
    { label: 'Optional refresher · Review event ordering in simulation', courseId: 'modeling-simulation', lessonId: 'discrete-events' },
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
    { label: 'Optional refresher · Review identity and access decisions', courseId: 'security-plus', lessonId: 'objective-4-5' },
    { label: 'Optional refresher · Review how a container image is built', courseId: 'containerization', lessonId: 'build-an-image' },
    { label: 'Optional refresher · Review image identity and artifact trust', courseId: 'containerization', lessonId: 'artifact-trust' },
    { label: 'Optional refresher · Review deployment and rollback behaviour', courseId: 'containerization', lessonId: 'deployments-and-rollouts' },
    { label: 'Optional refresher · Review application configuration and secrets', courseId: 'containerization', lessonId: 'config-and-secrets' },
    { label: 'Optional refresher · Review HTTP and encrypted service connections', courseId: 'computer-networking', lessonId: 'http-and-tls' },
    { label: 'Optional refresher · Follow evidence across a failed network path', courseId: 'computer-networking', lessonId: 'diagnosing-a-path' },
    { label: 'Optional refresher · Review how modules depend on each other', courseId: 'software-architecture-system-design', lessonId: 'modules-and-dependencies' },
  ],
  'digital-engineering-mbse': [
    { label: 'Optional refresher · Review system interface contracts', courseId: 'systems-engineering', lessonId: 'interface-contracts' },
    { label: 'Optional refresher · Review configuration and change control', courseId: 'systems-engineering', lessonId: 'configuration-change' },
    { label: 'Optional refresher · Define the intended use of a simulation', courseId: 'modeling-simulation', lessonId: 'intended-use' },
    { label: 'Optional refresher · Record a software architecture decision', courseId: 'software-architecture-system-design', lessonId: 'architecture-decisions' },
  ],
  'digital-signal-processing': [
    { label: 'Applied Engineering Mathematics', courseId: 'applied-engineering-mathematics', note: 'Before transform analysis, be comfortable with complex magnitude, angle, addition and rotation. Review phasors and phase before relating the rotations to a repeating signal.' },
  ],
  'distributed-simulation': [
    { label: 'Optional refresher · Review latency and capacity', courseId: 'computer-networking', lessonId: 'latency-and-capacity' },
    { label: 'Optional refresher · Refresh coordinate and frame conventions', courseId: 'coordinate-systems-transformations', lessonId: 'coordinates-and-frames' },
    { label: 'Optional refresher · Prepare reproducible simulation evidence', courseId: 'verification-validation-accreditation', lessonId: 'reproducible-baselines' },
  ],
  'distributed-systems': [
    { label: 'Optional refresher · Review transport choices', courseId: 'computer-networking', lessonId: 'transport-choices' },
    { label: 'Optional refresher · Review latency, throughput and capacity', courseId: 'computer-networking', lessonId: 'latency-and-capacity' },
    { label: 'Optional refresher · Review state and invariants', courseId: 'software-architecture-system-design', lessonId: 'state-and-invariants' },
    { label: 'Optional refresher · See service discovery in a cluster', courseId: 'containerization', lessonId: 'service-discovery' },
    { label: 'Optional refresher · Plan evidence for a failed deployment', courseId: 'devsecops-ci-cd', lessonId: 'deployment-recovery' },
  ],
  'electro-optical-infrared-engineering': [
    { label: 'Applied Engineering Mathematics', courseId: 'applied-engineering-mathematics', note: 'Before quantitative radiometry and atmospheric paths, review unit conversions, projections with sine and cosine, and exponentials.' },
    { label: 'Optional refresher · Review wave speed, wavelength and phase', courseId: 'rf-electromagnetic-engineering', lessonId: 'waves-and-phase' },
    { label: 'Optional refresher · Review how a wave is polarised', courseId: 'rf-electromagnetic-engineering', lessonId: 'polarisation' },
    { label: 'Optional refresher · Review sampling and aliasing', courseId: 'digital-signal-processing', lessonId: 'sampling-and-aliasing' },
    { label: 'Optional refresher · Compare another sensor measurement chain', courseId: 'radar', lessonId: 'what-is-radar' },
  ],
  'guidance-navigation-control': [
    { label: 'Physics for Engineers', courseId: 'physics-for-engineers', lessonId: 'rigid-body-rotation', note: 'Before dynamic plant models, use the engineering mechanics material on net force and torque, inertia and equilibrium.' },
    { label: 'Applied Engineering Mathematics', courseId: 'applied-engineering-mathematics', note: 'Before quantitative control, read coupled matrix equations, first- and second-order differential equations and complex numbers.' },
    { label: 'Coordinate Systems & Transformations', courseId: 'coordinate-systems-transformations', note: 'Before rigid-body kinematics and navigation, be able to express a motion or sensor reading in body and world frames.' },
    { label: 'Sensor Fusion & State Estimation', courseId: 'sensor-fusion-state-estimation', note: 'Before navigation fusion, understand prediction, measurement correction and covariance.' },
    { label: 'Optional refresher · Review time integration', courseId: 'numerical-methods', lessonId: 'euler-and-runge-kutta' },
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
    { label: 'Use algebra to begin. Before the Newton section, be able to read simple derivatives.', courseId: 'applied-engineering-mathematics', lessonId: 'rates-and-derivatives' },
    { label: 'Before linear solves and fitting, be comfortable with matrix products and coupled equations.', courseId: 'applied-engineering-mathematics', lessonId: 'matrix-models' },
    { label: 'Before quadrature, be able to read an integral as accumulated change.', courseId: 'applied-engineering-mathematics', lessonId: 'accumulation-and-balance' },
    { label: 'Optional refresher · Review least-squares fitting', courseId: 'probability-statistics-data-analysis', lessonId: 'least-squares' },
    { label: 'Optional refresher · Review sampling and aliasing', courseId: 'digital-signal-processing', lessonId: 'sampling-and-aliasing' },
    { label: 'Optional refresher · Explore step-size error in a simulation', courseId: 'modeling-simulation', lessonId: 'step-size' },
    { label: 'Optional refresher · Place convergence evidence in a verification plan', courseId: 'verification-validation-accreditation', lessonId: 'numerical-verification' },
  ],
  'orbital-mechanics-space-systems': [
    { label: 'Physics for Engineers', courseId: 'physics-for-engineers', lessonId: 'angular-momentum-and-gravity', note: 'Before quantitative orbit dynamics, use the engineering mechanics material on Newton’s laws, central forces, energy and angular momentum.' },
    { label: 'Applied Engineering Mathematics', courseId: 'applied-engineering-mathematics', note: 'Before orbit calculations, use vector components, dot and cross products, trigonometry and rates of change.' },
    { label: 'Coordinate Systems & Transformations', courseId: 'coordinate-systems-transformations', note: 'Before orbit state conversion and Earth geometry, use basis changes and rotation matrices and distinguish inertial and Earth-fixed frames.' },
    { label: 'Optional refresher · Review Earth rotation and epochs', courseId: 'coordinate-systems-transformations', lessonId: 'earth-rotation-and-epochs' },
    { label: 'Optional refresher · Compare numerical integration methods', courseId: 'numerical-methods', lessonId: 'euler-and-runge-kutta' },
    { label: 'Optional refresher · Review continuous-time simulation', courseId: 'modeling-simulation', lessonId: 'continuous-time' },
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
    { label: 'Electrical Engineering Fundamentals', courseId: 'electrical-engineering-fundamentals', note: 'Before guided signals and impedance matching, be comfortable with voltage, current and AC impedance.' },
    { label: 'Applied Engineering Mathematics', courseId: 'applied-engineering-mathematics', note: 'Before quantitative fields and waves, review vector projections, cross products and complex phasors. Before link budgets, review logarithmic ratios.' },
    { label: 'Optional refresher · Review sampled signals', courseId: 'digital-signal-processing', lessonId: 'sampled-signals' },
    { label: 'Optional refresher · See how a radar bench measurement is set up', courseId: 'radar', lessonId: 'radar-bench-measurement' },
    { label: 'Optional refresher · See receiver noise in a radar measurement', courseId: 'radar', lessonId: 'receiver-noise-calibration' },
    { label: 'Optional refresher · Compare power flux and irradiance terminology', courseId: 'electro-optical-infrared-engineering', lessonId: 'radiometric-quantities' },
  ],
  radar: [
    { label: 'Applied Engineering Mathematics', courseId: 'applied-engineering-mathematics', note: 'Before signals and measurements, review logarithmic ratios and phase as a rotation. Use the in-course I/Q bridge before the complex-signal lesson.' },
    { label: 'Digital Signal Processing', courseId: 'digital-signal-processing', note: 'Before waveform processing, understand sampling and aliasing, correlation and the frequency bins of a finite record.' },
    { label: 'RF & Electromagnetic Engineering', courseId: 'rf-electromagnetic-engineering', note: 'Before receiver hardware and antenna design, review transmission lines, reflection and antenna gain.' },
    { label: 'Probability, Statistics & Data Analysis', courseId: 'probability-statistics-data-analysis', note: 'Before detection and clutter statistics, use conditional probability to distinguish detection and false-alarm rates.' },
    { label: 'Sensor Fusion & State Estimation', courseId: 'sensor-fusion-state-estimation', note: 'Before tracking, review state prediction and correction, covariance and measurement association.' },
  ],
  'sensor-fusion-state-estimation': [
    { label: 'Applied Engineering Mathematics', courseId: 'applied-engineering-mathematics', note: 'Before the numerical lessons, use vectors, matrix products, transposes and least-squares fits. The nonlinear unit assumes derivatives as local slopes.' },
    { label: 'Probability, Statistics & Data Analysis', courseId: 'probability-statistics-data-analysis', note: 'Before estimation, read a probability distribution and use conditional probability, variance and covariance.' },
    { label: 'Coordinate Systems & Transformations', courseId: 'coordinate-systems-transformations', note: 'Before combining readings across frames, rotate and translate points using a named transform direction.' },
    { label: 'Optional refresher · Review correlation and lag', courseId: 'digital-signal-processing', lessonId: 'correlation-and-lag' },
    { label: 'Optional refresher · See Kalman filtering in a radar application', courseId: 'radar', lessonId: 'tracking-models-kalman' },
    { label: 'Optional refresher · Review independent holdout evidence', courseId: 'verification-validation-accreditation', lessonId: 'calibration-and-holdout' },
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
    { label: 'Further study · See how containers use kernel isolation', courseId: 'containerization', lessonId: 'kernel-isolation' },
    { label: 'Further study · Review defensive identity and access decisions', courseId: 'security-plus', lessonId: 'objective-4-5' },
    { label: 'Further study · Review networking through a socket interface', courseId: 'computer-networking', lessonId: 'socket-programming' },
    { label: 'Further study · Review threads and their execution contexts', courseId: 'concurrency-parallel-programming', lessonId: 'conc-threads-virtual-coroutines' },
    { label: 'Further study · Review artifact delivery in restricted networks', courseId: 'devsecops-ci-cd', lessonId: 'restricted-delivery' },
  ],
  gfx: [
    { label: 'Optional refresher · Review vectors and projections', courseId: 'applied-engineering-mathematics', lessonId: 'vectors-and-projections' },
    { label: 'Optional refresher · Review interpolation assumptions', courseId: 'numerical-methods', lessonId: 'interpolation-and-splines' },
    { label: 'Optional refresher · Choose perceptually useful colour maps', courseId: 'human-computer-interaction', lessonId: 'ux-colormaps-perceptual-uniformity' },
  ],
  gis: [
    { label: 'Coordinate Systems & Transformations', courseId: 'coordinate-systems-transformations', note: 'Before quantitative projections and raster transformations, use coordinate frames, vectors and Earth reference systems.' },
    { label: 'Applied Engineering Mathematics', courseId: 'applied-engineering-mathematics', note: 'Before map distortion calculations, review local rates of change and how to multiply a matrix by a vector.' },
    { label: 'Probability, Statistics & Data Analysis', courseId: 'probability-statistics-data-analysis', note: 'Before classification and quality review, read proportions and error tables and distinguish sampling variation from bias.' },
    { label: 'Further study · Review coherent radar image formation', courseId: 'radar', lessonId: 'sar-coherent-imaging' },
    { label: 'Further study · Review atmospheric transmission and passive sensing', courseId: 'electro-optical-infrared-engineering', lessonId: 'atmospheric-paths' },
    { label: 'Further study · Relate satellite ground tracks to observation opportunities', courseId: 'orbital-mechanics-space-systems', lessonId: 'ground-tracks-and-visibility' },
    { label: 'Further study · Review index selectivity and exact refinement', courseId: 'database-engineering', lessonId: 'db-indexing-strategies-selectivity' },
  ],
  emb: [
    { label: 'Optional refresher · Review why a controller samples on a schedule', courseId: 'guidance-navigation-control', lessonId: 'sampled-control' },
    { label: 'Optional refresher · Review locks and ownership', courseId: 'concurrency-parallel-programming', lessonId: 'conc-mutual-exclusion-primitives' },
    { label: 'Optional refresher · Distinguish latency from capacity', courseId: 'computer-networking', lessonId: 'latency-and-capacity' },
    { label: 'Optional refresher · Specify a hardware and firmware interface', courseId: 'systems-engineering', lessonId: 'interface-contracts' },
    { label: 'Optional refresher · Review sampling and aliasing before configuring acquisition', courseId: 'digital-signal-processing', lessonId: 'sampling-and-aliasing' },
  ],
  hpc: [
    { label: 'Optional refresher · Review floating-point representation and rounding', courseId: 'numerical-methods', lessonId: 'binary-floating-point' },
    { label: 'Optional refresher · Review matrix models', courseId: 'applied-engineering-mathematics', lessonId: 'matrix-models' },
    { label: 'Optional refresher · Review the intended use of a scientific model', courseId: 'modeling-simulation', lessonId: 'intended-use' },
    { label: 'Optional refresher · Distinguish model time from elapsed time', courseId: 'distributed-simulation', lessonId: 'simulation-clocks' },
    { label: 'Optional refresher · Review how parallel work is decomposed', courseId: 'concurrency-parallel-programming', lessonId: 'conc-parallel-decomposition-patterns' },
  ],
};

export const definitions = [
  // Applied Mathematics
  appliedEngineeringMathematics, probabilityStatistics, numericalMethods, optimizationOperationsResearch,
  coordinateSystemsTransformations, computationalGeometry, graphTheory,

  // Physics & Materials
  physicsForEngineers, mechanicalEngineeringMaterialsScience, electricalEngineering,
  hydrostatics, fluidDynamics, advancedMaterials, materialsCharacterization,

  // Energy & Environment
  powerSystems, renewableEnergy, environmentalModeling,

  // RF & Photonics
  rfElectromagnetic, antennaMicrowaveEngineering, communicationsEngineering, radar, electroOpticalInfrared, syntheticApertureRadar, photonics,

  // Signals, Sensing & Imaging
  digitalSignalProcessing, computerVisionImageProcessing, digitalImageSignalCompression, gis, lidarEngineering, sonarUnderwaterAcoustics, instrumentation,

  // Space Systems
  orbitalMechanics, spaceMissionOperations, spacecraftSystems, spaceEnvironment, satelliteNavigation,

  // Robotics & Control
  roboticsAutonomousSystems, guidanceNavigationControl, sensorFusion,

  // Simulation & HPC
  modelingSimulation, distributedSimulation, verificationValidationAccreditation, hpc, scientificMachineLearning,

  // AI & Data Systems
  aiMl, generativeAI, dataEngineering, dataVisualizationAnalysis, agenticWorkflow, knowledgeGraphs, aiEvaluation,

  // Software Development
  softwareArchitecture, softwareDesignPatterns, algorithmsDataStructures, distributedSystems,
  concurrencyParallelProgramming, databaseEngineering, softwareTesting, softwarePerformance,
  softwareModernization, compilerEngineering, gfx, gameSimulationEngineArchitecture, humanComputerInteraction,
  messagingProtocols,

  // Computer Systems & Networks
  computerArchitecture, emb, operatingSystems, computerNetworking, edgeComputing,

  // Cloud & DevOps
  infrastructureCloudArchitecture, containerization, kubernetesOrchestration, observabilityReliability,

  // Cybersecurity
  securityPlus, appliedCryptography, secureSoftwareEngineering, devsecopsCiCd,

  // Systems Lifecycle
  systemsEngineering, digitalEngineeringMbse, requirementsEngineering, engineeringProcessCmmi,
  riskManagementDecisionAnalysis, rootCauseAnalysis,

  // Technical Leadership
  technicalProjectManagement, engineeringEconomics, technicalLeadership, peopleManagementForEngineers,
  technicalWritingCommunication, engineeringEthics,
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
export const catalog = createCatalog(definitions, { legacyCourseId: 'radar', planned: plannedCourses });

export const { courses, resolveRoute, readProgress } = catalog;
export { courseHref, normalizeSearch, progressKey } from './catalog.js';
