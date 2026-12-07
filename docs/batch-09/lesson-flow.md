# Batch 9 lesson concept maps

Follow the arrows in reading order. Each unit opens with an **Introduction** that explains the problem and vocabulary before a worked example or lab. The preparation line identifies what the learner needs for the next part. Unit assessments follow the last lesson, and open navigation allows entry at any point.

This uses the [same lesson flow as the original Sensors & Aerospace courses](../sensors-aerospace-lesson-flow.md). For source coverage and verification, see the [Batch 9 report](README.md).

## Physics for Engineers

35 lessons across 8 units. [Course plan](../physics-for-engineers-course-plan.md)

### Foundations · Measurement and motion

**Preparation.** Start with an everyday reading from an instrument. School algebra, scientific notation and graphs become useful for units and motion, with trigonometry introduced before vector components.

- Start → **From a reading to a physical model** · **Introduction** · What the instrument sees · Where the model applies · What counts as evidence
- ↓ **SI units, scale and dimensions** · Measure in a consistent system · Check dimensions before calculating · Carry resolution and the sign
- ↓ **Vectors and motion** · Components inherit the frame · From position to acceleration · Use a slope or an area
- ↓ **Model a short free-flight trajectory** · Two motions with one clock · Choose the physical event · Check the approximation
- ↓ *Unit assessment* · Check a measurement and a motion model

### Foundations · Forces and balances

**Preparation.** Bring the distinction between velocity and acceleration from Measurement and motion. Refresh vector components before drawing angled forces.

- ↓ **What changes a moving object?** · **Introduction** · Draw a boundary around the object · Choose what to track
- ↓ **Newton’s laws, free-body diagrams and friction** · Isolate one object · Apply Newton’s laws by component · Static friction adjusts up to a limit
- ↓ **Work, energy and power** · Force along motion does work · Choose where you track energy · Power is a rate
- ↓ **Momentum, impulse and collisions** · Impulse changes momentum · Track the two-cart system · Use restitution as a closure
- ↓ *Unit assessment* · Check force and energy budgets

### Foundations · Rotation and vibration

**Preparation.** Use the force and energy ideas from Forces and balances. Angles and their rates of change become useful in the rotation and oscillator lessons.

- ↓ **From pushing to turning and vibrating** · **Introduction** · Where a load acts matters · A mount can store and lose energy
- ↓ **Torque and rigid-body rotation** · Torque depends on the lever arm · Mass placement sets moment of inertia · Equilibrium includes force and moment
- ↓ **Angular momentum and gravity** · Track the chosen axis · A central force has zero central torque · Pick a scale for constant gravity
- ↓ **Oscillations, damping and resonance** · A restoring force sets a natural frequency · Damping changes the free response · Driving produces a frequency-dependent response
- ↓ *Unit assessment* · Check load arms and drive response

### Transport · Fluids

**Preparation.** Bring force, area and energy from the mechanics units. The later flow lessons use ratios to compare the main effects at different scales.

- ↓ **How water pushes and flows** · **Introduction** · Water pushes on surfaces · Moving water carries material and energy
- ↓ **Pressure, depth and buoyancy** · A water column has weight · A pressure gradient supports a float · Correct the pressure reference
- ↓ **Continuity and Bernoulli’s equation** · Follow mass through a section · Follow mechanical energy along a streamline · Budget head in real hardware
- ↓ **Viscosity, boundary layers, drag and lift** · Viscosity transfers momentum across layers · A wall develops a boundary layer · Separate passage loss from external loads
- ↓ **Flow similarity, compressibility and CFD** · Match effects as well as shape · Use Mach number to screen density changes · Give the numerical model a physical target
- ↓ *Unit assessment* · Check intake flow and regime

### Transport · Thermodynamics

**Preparation.** Bring the idea of work from the mechanics unit. Use absolute temperature when the gas and heat-engine lessons compare temperatures in a ratio.

- ↓ **Follow energy into and out of a system** · **Introduction** · Decide what belongs inside · The same energy can have different uses
- ↓ **Thermal states and the ideal gas** · A state describes equilibrium · Use kelvin and absolute pressure · Name which variables are held fixed
- ↓ **The first law and thermodynamic paths** · Keep heat and work signs consistent · Boundary work is an area · Insulation changes the path
- ↓ **Entropy, engines and heat pumps** · Energy balances give direction only with entropy · An engine rejects some input heat · Cooling moves heat using work
- ↓ *Unit assessment* · Check energy transfer and cycle limits

### Transport · Heat transfer

**Preparation.** Use the system boundary and energy balance from Thermodynamics. A graph of an exponential approach helps with the later temperature-over-time calculation.

- ↓ **Where does the heat go?** · **Introduction** · Find the paths between temperatures · A temperature can take time to settle
- ↓ **Conduction, convection and radiation** · A wall conducts down a temperature gradient · The surface exchanges heat with its surroundings · Series and parallel paths
- ↓ **Thermal transients and the lumped model** · Thermal mass delays the response · Read the target and time constant separately · Screen internal gradients
- ↓ **Exchanger duty and outlet temperatures** · Use both fluid balances · The smaller capacity rate sets a bound · Respect local gradients and fouling
- ↓ *Unit assessment* · Check temperature limits and exchanger duty

### Waves and evidence · Wave physics

**Preparation.** Recall the repeating motion in Rotation and vibration. Review sinusoids or graph shifts before adding waves at different phases. After electromagnetic waves, use Electrical Engineering for charges, fields and voltage.

- ↓ **How a disturbance travels** · **Introduction** · A change moves across the medium · Two disturbances can meet
- ↓ **Travelling waves and phase** · A disturbance carries a pattern · A travelling pattern needs two scales · Follow one phase
- ↓ **Superposition, diffraction and standing modes** · Add the signed disturbances · Openings spread waves · The ends select modes
- ↓ **Acoustics, Doppler shift and attenuation** · Sound is a pressure disturbance · Separate spreading and excess loss · Motion changes spacing between crests
- ↓ **Electromagnetic fields, light and optics** · Fields describe forces in space · Light can travel through vacuum · Rays bend at a boundary · A lens forms an image under a different approximation
- ↓ **When classical physics needs an extension** · Light deposits energy in quanta · Matter shows wave behaviour at small scales · Relativity changes time when speeds are large
- ↓ *Unit assessment* · Check propagation and wave boundaries

### Waves and evidence · Engineering evidence

**Preparation.** Bring at least one balance from the mechanics or transport units. Before the simulation exercise, review error and convergence or try the time-step experiment if those ideas are new.

- ↓ **What would support a design claim?** · **Introduction** · Account for what crosses the boundary · Compare against an independent observation
- ↓ **Conservation, constitutive laws and closure** · Draw the accounting boundary · Material response closes a balance · Choose boundary and initial conditions
- ↓ **Simulation checks and measurement uncertainty** · Check a solver against a result you know · Build an uncertainty budget · Use a distinct comparison
- ↓ **Screen Cedar Research Station design options** · Use one stated operating point · Apply a thermal and pressure screen · Carry margins to the decision
- ↓ *Unit assessment* · Check the model and its evidence

- ↓ *Course capstone* · Cedar Research Station design review

## Computer Vision & Image Processing

39 lessons across 8 units. [Course plan](../computer-vision-image-processing-course-plan.md)

### Foundations · Digital image acquisition

**Preparation.** Start with a familiar camera, rows and columns, and basic arithmetic. The practice lessons add array indexing and sample pitch.

- Start → **What does a camera record?** · **Introduction** · Light reaches the detector · The picture has a grid and a scale of codes
- ↓ **From scene light to pixel values** · Follow light through the camera · Record what the array represents · Define the measurement before processing
- ↓ **Spatial sampling and quantisation** · Sampling chooses locations · Quantisation chooses levels · Predict what resizing can recover
- ↓ **Colour, channels and linear light** · Identify channel order and encoding · Decode before mixing light · Choose colour features with failure cases
- ↓ *Unit assessment* · Review the acquisition chain

### Foundations · Contrast, noise and compression

**Preparation.** Bring pixels, codes and exposure from Digital image acquisition. You will use counts, percentages and simple averages.

- ↓ **What can change between capture and display?** · **Introduction** · Similar scenes can produce different codes · A readable preview can lose distinctions
- ↓ **Histograms, contrast and dynamic range** · A histogram counts codes · Contrast maps available codes · Dynamic range belongs to the acquisition
- ↓ **Noise, bias and repeated frames** · Identify the noise mechanism · Averages need independent evidence · Inspect the image and the residual
- ↓ **Compression and measurement artifacts** · Separate lossless and lossy coding · Recognise errors that matter to vision · Preserve the acquisition path
- ↓ *Unit assessment* · Review contrast, noise and coding

### Applied · Spatial and frequency operators

**Preparation.** Read a small pixel array and remember the difference between recorded values and a display transform. Review signals and weights before the frequency lesson.

- ↓ **What can neighbouring pixels tell us?** · **Introduction** · A neighbourhood supplies context · The same rule meets different evidence at an edge
- ↓ **Correlation, convolution and borders** · Compute one neighbourhood first · Name the boundary policy · Keep signed intermediate values
- ↓ **Gaussian smoothing, median filters and sharpening** · Average with a declared scale · Reject outliers with a median · Sharpen by adding a residual
- ↓ **Sobel gradients and Canny edges** · Estimate a directional change · Thin the edge and retain continuity · Edges support further inference
- ↓ **The two-dimensional Fourier transform** · Identify the direction of repetition · Use the transform and its phase together · Match boundary conditions when filtering
- ↓ **Restoration and enhancement** · State the target of the operation · Inverting weak frequencies magnifies noise · Validate against a known target
- ↓ *Unit assessment* · Review filter response and evidence

### Applied · Masks and regions

**Preparation.** Use histograms and spatial operators to reason about contrast before deciding which pixels belong to a region.

- ↓ **From pixels to regions** · **Introduction** · A mask records a decision · A region depends on the rule for neighbours
- ↓ **Global, Otsu and adaptive thresholds** · Select a foreground polarity · Choose a global or local threshold · Declare what the mask omits
- ↓ **Morphology and connected components** · Erode or dilate a region · Compose operations in the correct order · Count connected regions
- ↓ **Region segmentation and mask overlap** · Separate pixels into meaningful regions · Compare the result with explicit truth · Use measurement units and valid coverage
- ↓ *Unit assessment* · Review masks, regions and overlap

### Applied · Cameras and registration

**Preparation.** Bring rows and columns from acquisition. Review homogeneous transforms before the matrix exercises if frames are unfamiliar.

- ↓ **From a point in space to a pixel** · **Introduction** · A camera view depends on where it sits · Align using features you can see in both images
- ↓ **Pinhole projection and camera frames** · Move world coordinates into the camera · Divide by depth and apply intrinsics · A pixel defines a viewing ray
- ↓ **Calibrate and correct lens distortion** · Model departures from pinhole geometry · Estimate parameters with varied views · Check the acquisition configuration
- ↓ **Image transforms, homographies and registration** · Match the transform to the scene · Keep the homogeneous scale until division · Resample and preserve a validity mask
- ↓ **Keypoints, descriptors and matching** · Locate repeatable image positions · Use a distance appropriate to the descriptor · Compare spatial evidence afterward
- ↓ **Robust geometry with RANSAC** · Fit from minimal samples and score all matches · Estimate the chance of sampling an all-inlier set · Check the inlier model before trusting it
- ↓ *Unit assessment* · Review calibrated alignment

### Advanced · Depth, motion and reconstruction

**Preparation.** Bring camera frames, projection and feature matching from the previous unit. Ratios and vectors support the depth and motion calculations.

- ↓ **What does a second view add?** · **Introduction** · Viewpoint makes nearby points shift more · A short image sequence has its own ambiguity
- ↓ **Epipolar geometry, disparity and stereo depth** · The second image limits the possible rays · Use disparity with the right convention · Check occlusions and confidence
- ↓ **Optical flow and the aperture problem** · Model apparent motion between images · Use several gradient directions · Compare sparse and dense outputs
- ↓ **Structure from motion and photogrammetry** · Recover cameras and points together · Set scale and a coordinate reference · Choose a product and quantify omissions
- ↓ *Unit assessment* · Review motion and reconstruction

### Advanced · Learned visual recognition

**Preparation.** Bring arrays, spatial filters and masks from the earlier units. The code examples add Python tensor shapes and labelled examples.

- ↓ **What should a vision model predict?** · **Introduction** · Different outputs answer different questions · Examples shape what the model uses
- ↓ **CNNs and image classification** · Learn local filters from examples · Turn features into an image label · Read tensor shapes and preprocess consistently
- ↓ **Object detection, boxes and duplicates** · Predict the class and location together · Use box overlap for geometry · Make evaluation matches one-to-one
- ↓ **Semantic and instance segmentation** · Decide what identity the output must preserve · Read a dense model output · Evaluate the spatial error you care about
- ↓ **Annotation, augmentation and transfer learning** · Write a label contract · Transform every dependent label together · Compare transfer with a simple baseline
- ↓ **Vision transformers and image–language models** · Represent images as patch sequences · Connect image and language representations · Measure prompt and domain dependence
- ↓ *Unit assessment* · Review labels and model outputs

### Advanced · Evaluation and deployment

**Preparation.** Bring masks, predicted scores and independent capture groups. Review supervised evaluation if operating thresholds or held-out sets are new.

- ↓ **When is a vision result usable?** · **Introduction** · Separate output from the claim about it · Include failures and late results
- ↓ **Precision, recall, average precision and domain shift** · Measure a specific decision threshold · Summarise a ranked list with a declared convention · Slice evaluation by deployment conditions
- ↓ **Design evidence for civilian vision applications** · Industrial and scientific measurements · Medical, environmental and aerial evidence · Robotic perception and recovery
- ↓ **Real-time vision on edge hardware** · Time the complete pipeline · Make resource trade-offs measurable · Define queue and fallback policies
- ↓ **Capstone rehearsal for basin monitoring** · Prepare the acquisition and alignment ledger · Compare a fixed baseline and a reference-based rule · Gate publication and report the failure slice
- ↓ *Unit assessment* · Review an operational decision

- ↓ *Course capstone* · Measure floating vegetation from a basin camera

## Secure Software Engineering

24 lessons across 6 units. [Course plan](../secure-software-engineering-course-plan.md)

### Design · Protection requirements

**Preparation.** Start with HTTP requests and responses and the idea of a shared database. Security+ provides a refresher before discussing trade-offs.

- Start → **What needs protection in Cedar Watch?** · **Introduction** · Begin with a consequence · Notice where trust changes
- ↓ **From assets to security requirements** · Name the property and the loss · Make the requirement observable · Match a rule to the right kind of evidence
- ↓ **Trace data across trust boundaries** · Draw the participants and the direction · Account for every entry point · Turn an arrow into an engineering obligation
- ↓ **Design controls around threats** · Use STRIDE as a set of review questions · Reason about alternatives and dependencies · Apply small, explicit grants and safe failure states · Apply zero trust to the resource
- ↓ *Unit assessment* · Review a design boundary

### Implementation · Inputs and browser boundaries

**Preparation.** Bring the data-flow sketch from Protection requirements. It helps to recognise how the browser sends a form and how a server renders text.

- ↓ **Where does untrusted data go?** · **Introduction** · Each boundary has its own contract · A request can exercise another privilege
- ↓ **Validate input and separate it from instructions** · Validate shape and meaning where data enters · Give the interpreter fixed structure · Make validation and authorisation separate decisions
- ↓ **Keep browser data and request authority separate** · Render untrusted text as text · Require evidence that the write belongs to this application · Keep protection independent at the server
- ↓ **Constrain file access and outbound requests** · Map file IDs to storage keys the server controls · Accept a file only within an upload policy · Resolve a destination through a controlled registry
- ↓ *Unit assessment* · Review browser and file intake

### Implementation · Processing and data

**Preparation.** Bring type and size contracts from the input unit. This unit adds numeric ranges, simultaneous requests and rules about what may appear in a log.

- ↓ **What can go wrong after a request is accepted?** · **Introduction** · Parsing consumes resources · The world can change between two steps
- ↓ **Bound allocation and parse inert data** · Make allocation follow a checked invariant · Keep the interpretation of data under application control · Check arithmetic before narrowing
- ↓ **Preserve invariants under races and retries** · Put the condition at the write boundary · Separate retries from new work · Carry authority through asynchronous state
- ↓ **Limit data exposure in responses and records** · Minimise what each surface receives · Make errors useful at the right boundary · Design an event with a purpose
- ↓ *Unit assessment* · Protect state and preserve useful records

### Implementation · Identity and access

**Preparation.** Bring HTTP requests and the trust-boundary diagram. Review the Applied Cryptography course before the token and service-identity lesson if signatures are new.

- ↓ **Who may do what with which record?** · **Introduction** · A sign-in supplies an identity · The action and object still need a decision
- ↓ **Authenticate people and manage sessions** · Verify a claimant with appropriate factors · Use a reviewed password verifier and protect recovery · Give sessions an explicit end
- ↓ **Decide access to the actual object** · Express the business rule as a matrix · Resolve authority and object on the server · Define what a failed or missing decision means
- ↓ **Separate delegated access, sign-in and workload identity** · Give each token a specific purpose · Validate by profile with maintained libraries · Authenticate services in their own right
- ↓ *Unit assessment* · Review sign-in and object authority together

### Operations · Delivery and release

**Preparation.** Bring the earlier control requirements and a basic understanding of building and deploying an application. DevSecOps and CI/CD covers the operational pipeline.

- ↓ **What evidence follows a release?** · **Introduction** · A build combines many inputs · A release also makes a placement decision
- ↓ **Scope configuration, secrets and runtime reach** · Set explicit defaults and verify effective settings · Scope credentials by component and environment · Use container and network controls as separate layers
- ↓ **Build from controlled inputs and verify origin** · Treat dependencies and tools as build inputs · Use inventory, scanning and provenance for their own questions · Bring verifiable evidence into a restricted network
- ↓ **Decide whether a release has sufficient evidence** · Name the claim and the thing it applies to · Inspect each required scope and its age · Make a bounded release decision
- ↓ *Unit assessment* · Review delivery in a restricted environment

### Operations · Verification and response

**Preparation.** Bring the earlier control requirements, tests and release evidence. Read a short statement of a control and identify the expected result before selecting a test.

- ↓ **How do we know a control keeps working?** · **Introduction** · Write the expected behaviour first · Follow a finding through resolution
- ↓ **Review code and test the promised invariant** · Review source with the architecture in view · Use runtime and component evidence where they fit · Probe your own pure validator with bounded data
- ↓ **Interpret findings and decide remediation order** · Distinguish the identifiers and severity · Check real applicability before setting priority · Give the triage record a lifecycle
- ↓ **Respond, disclose and prevent recurrence** · Pair a signal with ownership and context · Coordinate intake and response · Verify closure and improve the lifecycle
- ↓ *Unit assessment* · Connect findings to operational evidence

- ↓ *Course capstone* · Case review · Cedar Watch release R42

## Infrastructure & Cloud Architecture

28 lessons across 7 units. [Course plan](../infrastructure-cloud-architecture-course-plan.md)

### Foundations · Hosts and facilities

**Preparation.** Start with a simple system diagram and everyday notions of time, capacity and rates.

- Start → **Where does a workload run?** · **Introduction** · The job needs several resources at once · The site keeps the host running
- ↓ **Follow work through a physical server** · A server is a path through finite resources · Measure work and waiting at the same time · Size the working set as well as the processor
- ↓ **Trace dependencies beyond the server** · Facilities supply the conditions for operation · Draw independent paths and shared dependencies · Distinguish spare capacity and safe maintenance
- ↓ **Place virtual machines on physical hosts** · Compare bare metal with full virtualisation · Trace the guest and its virtual network · Reserve by resource and placement
- ↓ *Unit assessment* · Review hosts and facilities

### Foundations · Data infrastructure

**Preparation.** Bring the host and network paths from Hosts and facilities. The next lessons use simple calculations with bytes, operations and seconds.

- ↓ **Trace a reading from a write to a restore** · **Introduction** · The application sees an interface · Copying data and recovering it answer different questions
- ↓ **Choose block, file or object storage** · Start with what the application addresses · Attachment describes the path to the device · Choose for the access pattern and ownership
- ↓ **Estimate storage throughput and latency** · Count operations and bytes separately · Concurrency can expose a different limit · Measure a workload and its tails
- ↓ **Protect and restore data over its lifecycle** · Redundancy addresses specific failure scenarios · Separate snapshots, backups and restoration · Policies follow records from ingestion to deletion
- ↓ *Unit assessment* · Review data infrastructure

### Cloud and deployment · Cloud services and traffic

**Preparation.** Bring the idea of a physical host and shared dependencies. Review routing and neighbours before tracing cloud paths if prefixes and route selection are new.

- ↓ **Who runs the service and where does traffic go?** · **Introduction** · A service includes a division of responsibility · Reachability needs several choices to agree
- ↓ **Choose a cloud service boundary** · Recognise a cloud operating model · Move the management boundary · Choose a deployment model independently
- ↓ **Place services in regions and zones** · Scope each dependency · Apply the provider vocabulary per service · Use geographic separation with an explicit reason
- ↓ **Trace a request through a cloud network** · Draw entry and service paths · Read addresses, routes and filters in order · Map intent across providers
- ↓ **Grant access at the right boundary** · Authorise an actor to perform an action · Separate user, workload and control-plane access · Verify access from the actual execution environment
- ↓ *Unit assessment* · Review cloud services and traffic

### Cloud and deployment · Deployment and scaling

**Preparation.** Bring request paths and service responsibilities from the previous unit. Rates and ratios support the capacity exercise.

- ↓ **How do more workers start serving jobs?** · **Introduction** · Desired capacity takes time to become useful capacity · Record the intended deployment
- ↓ **Choose elastic workers or event functions** · Distinguish capacity, demand and ready workers · Use a workload-shaped model · Match event work to its managed execution limits
- ↓ **Review infrastructure as code** · Separate provisioning from configuration · Describe the target or describe the steps · Plan changes against state and drift
- ↓ **Place and discover container workloads** · Package a workload and choose its isolation boundary · Separate placement from execution · Give clients a stable service identity
- ↓ **Promote an immutable release across environments** · Replace a runtime from a versioned artefact · Choose an isolation boundary for each environment · Keep rollout and rollback executable
- ↓ *Unit assessment* · Review deployment and scaling

### Operational architecture · Reliable operation

**Preparation.** Bring the host and traffic diagrams and the difference between a live copy and a recovery copy.

- ↓ **What must still work after a failure?** · **Introduction** · Find what fails together · A recovery question has two clocks
- ↓ **Keep critical service running through failures** · Define availability at the user boundary · Count the resources available after failure · Look for common-mode failure
- ↓ **Screen recovery time and recoverable data** · Anchor two objectives to the disruption · Estimate the critical recovery path · Compare recovery strategies before the event
- ↓ **Size from measured workload and failure evidence** · Tie signals to customer work and resources · Choose a boundary and denominator · Test steady, peak and degraded workloads
- ↓ *Unit assessment* · Review reliable operation

### Operational architecture · Location and economics

**Preparation.** Bring worker capacity and recovery requirements. Use rates, hours and transferred bytes to put alternatives on a common basis.

- ↓ **What changes when a job runs somewhere else?** · **Introduction** · The job and its data travel differently · Pay for the service you actually propose
- ↓ **Compare utilisation, transfer and total cost** · Count comparable service over a common horizon · Track the cost of unused capacity and movement · Change one assumption at a time
- ↓ **Place scientific compute and local inference** · Place tightly coupled work as a connected allocation · Check device residency and transfer · Compare procurement and scheduling risk
- ↓ **Design for location constraints and disconnected sites** · Trace every data class and derivative · Plan for edge, hybrid and air-gapped operation · Operate a local workload under a restricted account
- ↓ *Unit assessment* · Review location and economics

### Operational architecture · Architecture study

**Preparation.** Bring the earlier traffic, capacity, recovery and cost estimates. Keep their assumptions visible in the trade study.

- ↓ **How do you compare deployment alternatives?** · **Introduction** · Screen each design against the same constraints · Give a recommendation a condition
- ↓ **Compare deployment architectures for Alder Basin** · Screen the requirements before ranking costs · Compare candidates on the same job and boundary · Keep the recovery and cost ledgers auditable
- ↓ *Unit assessment* · Review the Alder Basin decision

- ↓ *Course capstone* · Design Alder Basin’s deployment and recovery

## Data Visualization & Analysis

31 lessons across 8 units. [Course plan](../data-visualization-analysis-course-plan.md)

### Analysis and visual encoding · Questions and observations

**Preparation.** Start with everyday tables, an average and a graph. Statistical refreshers appear before model comparison and intervals.

- Start → **What question can these readings answer?** · **Introduction** · Start with the decision · Check what a row represents
- ↓ **Turn a decision into an analytical question** · Match the question to the claim · Define the target before looking · Distinguish exploration from confirmation
- ↓ **Observation grain and measurement scales** · Write what one row means · Ask what operations the scale allows · Match measurement support and coverage
- ↓ **Missing values, outliers and normalisation** · Track how observations become missing · An outlier is a question about evidence · Choose the reference for a transform
- ↓ *Unit assessment* · Audit the evidence before analysis

### Analysis and visual encoding · Visual encoding and exploration

**Preparation.** Bring the observation grain and quality flags from Questions and observations.

- ↓ **What does a chart ask the eye to compare?** · **Introduction** · Choose what each mark represents · A summary can hide useful variation
- ↓ **Choose a chart by the comparison it supports** · Separate marks from visual channels · Make the intended comparison visible · Preserve comparisons under crowding
- ↓ **Axes, denominators and aggregation traps** · Choose a baseline consistent with the mark · Read logarithms and dual axes carefully · Name the denominator and weighting rule
- ↓ **Read histograms, densities, boxes and violins** · Counts and density answer different questions · Smoothing and compact summaries discard different details · Check assumptions by looking at shape
- ↓ **An exploratory workflow that leaves a trail** · Start with a coverage and shape inventory · Check time order and dependence · Pair every lead with a diagnostic and a decision
- ↓ *Unit assessment* · Defend a visual comparison

### Analysis and visual encoding · Associations

**Preparation.** Bring group averages and visual comparison. The regression lesson uses a fitted slope and shows why context matters when interpreting it.

- ↓ **Why can grouped and pooled views disagree?** · **Introduction** · Group composition can change the comparison · A relationship suggests what to check next
- ↓ **Regression, confounding and coverage bias** · A regression line summarises an association · Confounding can change the pooled story · Adjustment needs a causal and sampling story
- ↓ *Unit assessment* · Interpret a pooled reversal

### Scientific analysis · Time and signals

**Preparation.** Bring the distinction between scheduled and observed records. The event-time refresher helps before aligning two streams.

- ↓ **What does the time axis represent?** · **Introduction** · Record when the event happened · Samples leave gaps in the record
- ↓ **Align observations and forecasts in time** · Choose a clock and a support · Match with a stated direction and tolerance · Aggregate before comparing when support differs
- ↓ **Sampling, aliasing and amplitude spectra** · A sample clock limits distinguishable frequencies · Read the frequency grid and the units · Read peaks with their acquisition context
- ↓ **Spectrograms and changing signals** · Read a spectrum as a statement about a window · Choose window, hop and colour scale independently · Separate grid resolution, detection and power
- ↓ *Unit assessment* · Diagnose timing and spectral evidence

### Scientific analysis · Spatial and multivariate data

**Preparation.** Bring visual encodings and observation grain. Coordinates and relative directions support the field and map exercises.

- ↓ **Where did a value come from?** · **Introduction** · A surface can imply values between measurements · Choose an encoding for the kind of value
- ↓ **Colour, contrast and accessible encodings** · Match the palette to data semantics · Make domains and missingness explicit · Colour carries meaning alongside other channels
- ↓ **Scalar fields, contours and wind vectors** · Start with grid support and coordinates · Use different marks for level and direction · Inspect grid and display choices independently
- ↓ **Geospatial maps, slices and three-dimensional views** · Choose the spatial transformation by task · Compare values at compatible spatial units · Use a three-dimensional view when depth is evidence
- ↓ **Explore high-dimensional observations** · Start with interpretable variables and a task · Keep scales and axis order visible · Every projection discards information
- ↓ *Unit assessment* · Read fields and projections

### Scientific analysis · Comparison and uncertainty

**Preparation.** Bring grouped comparisons and residuals as observed minus predicted. Review confidence intervals before computing the interval widths.

- ↓ **What does the uncertainty band describe?** · **Introduction** · Name the target before drawing the band · Keep the comparison paired
- ↓ **Show what an uncertainty interval covers** · Name the quantity before drawing the band · Build a simple interval with explicit assumptions · Put effect, uncertainty and criterion together
- ↓ **Compare experiments and models on paired evidence** · Pair cases and keep fit separate from evaluation · Read residual structure and more than one score · Run a sensitivity comparison with a decision rule
- ↓ *Unit assessment* · Grade held-out prediction evidence

### Interactive delivery and publication · Analytical dashboards

**Preparation.** Bring chart selection, time alignment and the meaning of one record. JavaScript is used later to implement shared selection state.

- ↓ **What should change when a reader makes a selection?** · **Introduction** · A filter and a selection have different jobs · The user needs a way back
- ↓ **Link filters, brushes and details across views** · Separate filtering, highlighting and details · Store selections in data coordinates · Make legends and scales part of the interaction contract
- ↓ **Design responsive analytical dashboards** · Make a coherent view state · Reflow the task and preserve its meaning · Give rendering a measured budget
- ↓ **Stream and reduce data without hiding peaks** · Bound live updates and separate clocks · Pick a display reduction by invariant · Verify responsiveness and fidelity together
- ↓ *Unit assessment* · Inspect linked dashboard state

### Interactive delivery and publication · Evidence and release

**Preparation.** Bring the observation audit, uncertainty comparison and dashboard state. This unit asks you to explain what those pieces establish.

- ↓ **What must a reader be able to verify?** · **Introduction** · Make the claim specific enough to check · Make the result possible to repeat
- ↓ **Evaluate dashboard tasks and visual decisions** · Check the problem and the abstraction · Check the encoding and interaction · Check the algorithm and the evidence trail
- ↓ **Communicate evidence and its limits** · Make the claim checkable · Build a useful publication figure · Red-team the visual claim
- ↓ **Publish an analysis that can be rerun** · Pin the analysis boundary · Export the settings as well as the figure · Verify a result you did not generate with the same code
- ↓ *Unit assessment* · Audit an evidence release

- ↓ *Course capstone* · Cedar Basin forecast pilot review
