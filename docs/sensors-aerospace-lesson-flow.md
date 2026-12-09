# Sensors & aerospace lesson concept maps

Follow the arrows down each course. **Introduction** marks a reading that explains a topic before practice. Each row names the concepts taught in that lesson. Unit assessments follow their last lesson, and the next arrow continues into the next unit.

The preparation under each title names the stage where prior knowledge becomes useful. Learners can open any lesson directly. See the [Batch 9 concept maps](batch-09/lesson-flow.md) for the five later courses that use the same sequence.

- [Digital Signal Processing](#digital-signal-processing)
- [Electrical Engineering Fundamentals](#electrical-engineering-fundamentals)
- [Electro-Optical & Infrared Engineering](#electro-optical--infrared-engineering)
- [GIS, Remote Sensing & Geospatial Engineering](#gis-remote-sensing--geospatial-engineering)
- [Guidance, Navigation & Control](#guidance-navigation--control)
- [Orbital Mechanics & Space Systems](#orbital-mechanics--space-systems)
- [Radar Engineering](#radar-engineering)
- [RF & Electromagnetic Engineering](#rf--electromagnetic-engineering)
- [Robotics & Autonomous Systems](#robotics--autonomous-systems)
- [Sensor Fusion & State Estimation](#sensor-fusion--state-estimation)

## Digital Signal Processing

19 lessons across 5 units.

From continuous measurements and samples, move to discrete systems and lag, then to complex frequency representations and filters. The aliasing reading precedes the first frequency calculation. Complex rotation is the main outside preparation before transforms, and a separate memory reading precedes recursive filters.

- **Applied Engineering Mathematics**. Before transform analysis, be comfortable with complex magnitude, angle, addition and rotation. Review phasors and phase before relating the rotations to a repeating signal.

### Foundations · Clocked measurements

- Start → **What is a digital signal?** · **Introduction** · A number with a time attached · What the list contains · Processing changes the description
- ↓ **From a measurement to a sequence** · The clock sets the horizontal grid · Rounding sets the vertical grid
- ↓ **What the sample clock can miss** · **Introduction** · One complete repeat · What a snapshot leaves out
- ↓ **Sampling and aliasing** · Different tones can share the same samples · Protect the band before the samples exist · Read attenuation as a ratio
- ↓ *Unit assessment* · Audit an acquisition

### Foundations · Discrete systems

- ↓ **What a discrete-time system does** · **Introduction** · One output for each tick · Why memory changes the trace · When one short response describes the whole rule
- ↓ **Test a discrete-time system** · A sum of delayed readings · Test the rule by changing the input · Check future samples and output bounds
- ↓ **Impulse response and convolution** · One sample tests the system · Products at coincident indices add
- ↓ **Correlation and signed lag** · Slide, multiply and sum · A tall peak needs context
- ↓ *Unit assessment* · Explain a delayed trace

### Frequency and transforms · Transform analysis

- ↓ **What a frequency view shows** · **Introduction** · A chord leaves one trace · Comparing rhythms over time · A spectrum and a response answer different questions
- ↓ **Frequency response from an impulse** · Each frequency describes a rotation · Sum the weighted samples · Read the gain and phase at the input frequency
- ↓ **How a recursive memory fades** · **Introduction** · A repeated multiplication leaves a tail · Rotating and changing length
- ↓ **The z-transform and pole stability** · The transform includes its region of convergence · Use powers to represent delay · Invert by checking which powers occur
- ↓ *Unit assessment* · Connect poles, response and gain

### Frequency and transforms · Finite-record spectra

- ↓ **A spectrum from a short record** · **Introduction** · A recording has edges · Why neighbouring bins can light up · More display marks or a longer observation
- ↓ **The DFT and its fast algorithm** · Project a record onto evenly spaced tones · Compute the same coefficients with fewer operations · Pad for linear convolution
- ↓ **Windows, leakage and resolution** · Finite observation spreads a tone · Distinguish grid spacing from information in the record · Calibrate tone amplitude for the window
- ↓ *Unit assessment* · Inspect a spectral measurement

### Engineering practice · Filters and rate conversion

- ↓ **What a digital filter keeps** · **Introduction** · Memory can separate rhythms · How long one sample matters · A slower clock sees less
- ↓ **Design a finite impulse response filter** · Start with a frequency and latency specification · Build a windowed low-pass filter · Symmetry makes the delay predictable
- ↓ **Design a recursive smoother** · Feedback implements a decaying memory · Design for a time constant or verify a frequency mask · Carry the state and verify stored coefficients
- ↓ **Resample without folding the wanted band** · Filter before deleting samples · Fill the new sample times by filtering · Compute only the terms that contribute
- ↓ *Unit assessment* · Review a rate conversion
- ↓ *Course capstone* · Qualify a lower-rate vibration logger

## Electrical Engineering Fundamentals

27 lessons across 6 units.

Start with a circuit loop and electrical quantities. Move from two paths through a circuit to whole networks, then from energy storage to changing signals. Refresh rates, exponential decay and complex phase at the transients and AC transitions. Semiconductor and instrumentation readings precede device and acquisition decisions.

- **Applied Engineering Mathematics**. Before transients, review first-order balances and exponential decay. Before AC circuits, review complex numbers, sinusoids and phasors.

### Foundations · Electrical quantities

- Start → **What is an electric circuit?** · **Introduction** · A path for moving charge · What a battery supplies · Three quantities with different homes
- ↓ **Charge, electric field and voltage** · Charge and electric force · Read the field at a patch · Voltage between two points · Connect flux to a closed surface
- ↓ **Current, resistance and power** · Current counts charge across a surface · Ohm’s law links current and voltage · Power and energy use the same polarity
- ↓ **Series, parallel and loading** · Find shared current and shared voltage · A divider is a series calculation · Real sources and load trade-offs
- ↓ *Unit assessment* · Check electrical quantities and loading

### Foundations · Linear networks

- ↓ **How to read a circuit network** · **Introduction** · One wire can have many bends · Two ways to follow the drawing · What makes a network linear?
- ↓ **Current balance and loop voltage** · The lumped model · Kirchhoff’s current law · Kirchhoff’s voltage law
- ↓ **Solve with node or mesh equations** · Node voltage is measured from a chosen reference · A mesh is an elementary loop · Pick variables and verify
- ↓ **Superposition and source equivalents** · Solve one independent excitation at a time · Use the port’s voltage and current behaviour · Determine equivalent resistance
- ↓ *Unit assessment* · Check linear network analysis

### Applied · Energy storage and switching

- ↓ **Why a circuit can remember** · **Introduction** · Separation stores electrical energy · Current can store energy too · Reading the shape of a change
- ↓ **Capacitors and inductors store energy** · The capacitor stores energy in an electric field · Read current from a charge ramp · Geometry and connection change capacitance · The inductor stores energy in a magnetic field
- ↓ **RC and RL switching transients** · Start with the state before switching · One exponential joins the endpoints · Specify settling as a tolerance
- ↓ **RLC transients and damping** · Two elements exchange stored energy · The loop sets the damping threshold · Three responses to a step
- ↓ *Unit assessment* · Check state and settling

### Applied · Sinusoidal circuits

- ↓ **A cycle of alternating voltage** · **Introduction** · A trace that comes back to its start · Three features of the trace · Keeping the angle as well as the height
- ↓ **Sinusoids, RMS and phasors** · Amplitude, period and phase · Use RMS to compare heating · A phasor drops the common rotation
- ↓ **Impedance and AC dividers** · Different elements introduce different phase shifts · Complex equivalents preserve circuit laws · Use limiting cases as checks
- ↓ **Resonance and frequency response** · Read gain and phase by frequency · Cancellation at series resonance · Set selectivity with resistance and output choice
- ↓ *Unit assessment* · Check phase and filter response

### Advanced · AC power and devices

- ↓ **Where energy goes during an AC cycle** · **Introduction** · Direction can reverse while heating continues · Energy can make a return trip
- ↓ **AC power and three-phase loads** · Average power depends on phase difference · Power factor changes current demand · Three balanced phases are offset by 120°
- ↓ **Induction and ideal transformers** · Changing flux induces voltage · Voltage and current transform reciprocally · Check frequency and isolation separately
- ↓ **What a semiconductor controls** · **Introduction** · Changing the supply of charge carriers · A boundary and a gate
- ↓ **Diodes, transistors and operating points** · A junction favours one bias direction · A transistor controls a current path · Small variations require a bias point
- ↓ *Unit assessment* · Check power, transformers and devices

### Advanced · Instrumentation and supplies

- ↓ **From a sensor to a reading** · **Introduction** · Turning a physical quantity into a signal · Giving a signal a suitable size and shape · From continuous voltage to a stored number
- ↓ **Operational amplifiers and active filters** · Feedback sets a predictable gain · Buffering and filtering use the same input model · Check signal headroom and response
- ↓ **Logic levels, gates and state** · Bits have voltage contracts · Gates combine Boolean inputs · Switching takes time and energy
- ↓ **Analogue-to-digital and digital-to-analogue conversion** · Sample time and quantise amplitude · Filter before frequencies fold · A DAC maps codes to electrical levels
- ↓ **Power conversion and regulation** · Conversion changes the form of electricity · A linear regulator trades voltage headroom for heat · A buck converter averages two switch states
- ↓ **Measurement, grounding and interference** · Every instrument becomes part of the circuit · Ground is a set of paths with distinct roles · Use a model to isolate a coupling path
- ↓ *Unit assessment* · Check the measurement chain
- ↓ *Course capstone* · Design a virtual environmental monitoring front end

## Electro-Optical & Infrared Engineering

21 lessons across 6 units.

Follow light from its source to the screen before naming units or doing calculations. A lens reading precedes ray geometry and diffraction. Detectors, atmospheric paths and sampling each have their own introduction before the final calibration and validation work.

- **Applied Engineering Mathematics**. Before quantitative radiometry and atmospheric paths, review unit conversions, projections with sine and cosine, and exponentials.

### Foundations · Light and measurements

- Start → **What an optical instrument measures** · **Introduction** · Light carries information · From scene to screen · The image is a record of light
- ↓ **Wavelength, power and direction** · **Introduction** · Spacing and repetition · Energy, power and area · A cone of directions
- ↓ **Light, bands and measurements** · One spectrum and two wavelength conventions · Energy arrives in photons · From the scene to a claim
- ↓ **Radiance, irradiance and photometry** · Power, area and direction · From a directional scene to a receiving surface · From collected watts to human-visible light
- ↓ **Planck spectra and thermal emission** · Add power across wavelength bins · Planck spectral radiance · The peak and the total answer different questions · From emitted spectrum to a channel
- ↓ *Unit assessment* · Trace a light measurement

### Foundations · Forming an image

- ↓ **What a lens does** · **Introduction** · A ray traces a direction · Points in the scene become spots in the image · The opening has two effects
- ↓ **Rays, lenses and focus** · Rays describe local propagation · Where an image forms · Move the object or move the image plane
- ↓ **Apertures, throughput and field of view** · Coverage and collection use different geometry · Throughput sets the power budget · Focus tolerance and aberrations
- ↓ **Diffraction and optical resolution** · Wave amplitudes add · The Airy pattern is a point response · Resolution is tied to a criterion
- ↓ *Unit assessment* · Match the lens to the scene

### Applied · Detectors and sensitivity

- ↓ **How light becomes a pixel reading** · **Introduction** · A detector sits behind the lens · A reading builds during an exposure · Signal and noise describe different parts of a reading
- ↓ **Visible and infrared focal planes** · Photon detectors and conversion efficiency · Thermal detectors register absorbed heating · From focal plane to digital number
- ↓ **Exposure, noise and sensitivity** · Measure the spread of repeated readings · Variances add for independent noise · Find the regime before changing exposure · Sensitivity and temperature contrast
- ↓ *Unit assessment* · Select a usable exposure

### Applied · Scene and atmosphere

- ↓ **What reaches an infrared camera** · **Introduction** · A surface can both emit and reflect · The path contributes to the reading · Temperature is an interpretation
- ↓ **Transmission and path radiance** · Transmission is wavelength dependent · The air can supply radiance · Correction has limits
- ↓ **Interpreting a thermal image** · Emission and reflection can trade places · Brightness temperature is a radiance label · Make an interpretation testable
- ↓ *Unit assessment* · Separate the scene and path

### Advanced · From samples to evidence

- ↓ **Detail, pixel values and calibration** · **Introduction** · Contrast describes a difference · The grid records samples · Calibration and display take different paths
- ↓ **Image contrast and spatial sampling** · Blur the stripes, then sample them · A point response becomes a contrast response · The circular pupil and the pixel both reduce contrast · Sampling introduces its own limit
- ↓ **Calibration and image processing** · Use references to learn the camera response · Paths diverge at the display · Preserve a path back to the raw frame
- ↓ *Unit assessment* · Qualify the processed image

### Advanced · Engineering decisions

- ↓ **How we know what an image measures** · **Introduction** · A claim needs a stated quantity · References test different links · Performance has several limits
- ↓ **Validate a performance claim** · Write a claim that a measurement can decide · Choose references that isolate failure modes · Report residuals and an uncertainty budget
- ↓ **Choose a measurement architecture** · Build a ledger from scene to estimate · Trade space changes when several limits bind · Use separate tests for contrast and temperature
- ↓ *Unit assessment* · Evaluate an instrument claim
- ↓ *Course capstone* · Qualify a building thermal survey

## GIS, Remote Sensing & Geospatial Engineering

25 lessons across 6 units.

Start with familiar maps, layers and the globe, then introduce coordinate distortion and grid data before terrain or satellite products. Quantitative projections require vectors and local scale. Classification and quality review add statistics and independent reference evidence before the delivery sequence.

- **Coordinate Systems & Transformations**. Before quantitative projections and raster transformations, use coordinate frames, vectors and Earth reference systems.
- **Applied Engineering Mathematics**. Before map distortion calculations, review local rates of change and how to multiply a matrix by a vector.
- **Probability, Statistics & Data Analysis**. Before classification and quality review, read proportions and error tables and distinguish sampling variation from bias.

### Foundations · Spatial thinking and Earth reference

- Start → **What a geographic information system does** · **Introduction** · A record can carry a location · A map combines layers · A location needs shared meaning
- ↓ **From the globe to a coordinate grid** · **Introduction** · Two angles describe a location · A model gives the angles meaning · A projection lays positions on a plane
- ↓ **GIS architecture and spatial thinking** · Objects and fields · The support of a measurement · One chain from source to decision
- ↓ **Earth models, datums and coordinate reference systems** · Ellipsoid, frame and epoch · Three kinds of height · The coordinate contract · Read Universal Transverse Mercator coordinates · Choose an operation for the area
- ↓ **Map projections, distortion and geodesics** · Compare a short walk on the zone grid · A circle as a local test · Projection families solve different jobs · Distance on the Earth
- ↓ *Unit assessment* · Prepare a basin measurement

### Foundations · Spatial representations and queries

- ↓ **Shapes, grids and questions about place** · **Introduction** · Shapes represent separate objects · A grid represents values across an area · Location gives a database another way to match
- ↓ **Vector geometry, topology and raster grids** · Geometry and relationship rules · Affine grids · Use the grid steps like map arrows · Warping changes the grid
- ↓ **Spatial indexing, joins and geometric operations** · Pair points and polygons before counting · Filter then refine · Joins encode policy · Geometry, geography and measurement
- ↓ *Unit assessment* · Audit a vector join and raster grid

### Applied · Terrain and sampled surfaces

- ↓ **What an elevation grid represents** · **Introduction** · A grid is a sampled surface · A height difference has a horizontal distance · The grid omits some detail
- ↓ **Digital elevation models and terrain analysis** · Pick the right surface · From height differences to slope · Derivative products answer distinct questions
- ↓ **Line-of-sight and viewshed analysis** · Test the full path · Curvature and propagation · Report coverage with conditions
- ↓ **Map tiling, pyramids and spatial interpolation** · Zoom levels and grid support · Distance as a weighting rule · Kriging and spatial dependence
- ↓ *Unit assessment* · Inspect terrain and coverage

### Applied · Remote sensing and spectral products

- ↓ **How we measure land from a distance** · **Introduction** · Incoming energy carries clues · An active instrument supplies its own signal · A sensor records selected bands and locations
- ↓ **Remote sensing physics and acquisition** · Follow the light from source to measurement · Reflected, emitted and transmitted signals · Atmospheric windows and geometry · The acquisition opportunity
- ↓ **Spectral signatures and the four resolutions** · A band is a weighted sample · Four independent aspects of an acquisition · Compare signatures on the same footing
- ↓ **Radiometric correction and environmental indices** · Digital numbers and product levels · Band math with explicit wavelengths · Change needs matched evidence
- ↓ *Unit assessment* · Assess two acquisitions for post-fire mapping

### Advanced · Classification and reconstruction

- ↓ **From observations to labels and 3D shapes** · **Introduction** · A classification turns measurements into labels · A point cloud is a collection of positions · Overlapping images provide another route to shape
- ↓ **Image classification, segmentation and change detection** · Define the mapping unit and evidence · Measure omission and commission · Measure change as a class in its own right
- ↓ **LiDAR, point clouds and canopy height models** · Return order and classification · From LAS to working subsets · Grid three different quantities
- ↓ **Photogrammetry and structure-from-motion** · Read the shift between image coordinates · Correspondence and stereo depth · Bundle adjustment and scale · Orthorectify before mosaicking
- ↓ *Unit assessment* · Validate a land-cover and surface reconstruction

### Advanced · Quality, systems and applications

- ↓ **What makes a map reusable** · **Introduction** · A map layer carries uncertainty · Metadata records the history and meaning · The viewing copy and the analysis data serve distinct needs
- ↓ **Geospatial uncertainty, data quality and MAUP** · Estimate positional and attribute quality · Follow a shared registration shift · Propagate correlated uncertainty · Scale and zoning alter results
- ↓ **Geospatial databases, formats and OGC services** · Keep analysis and delivery representations · Publish COG for selective raster reads · Use feature and tile contracts intentionally
- ↓ **Web geospatial architecture and CesiumJS** · Separate content by access pattern · 3D Tiles refine a view-dependent tree · Check geographic and vertical placement
- ↓ **Civilian and scientific geospatial synthesis** · Define an observable decision · Build a release with explicit evidence · Report coverage and actionable uncertainty
- ↓ *Unit assessment* · Release spatial evidence for analysis and viewing
- ↓ *Course capstone* · Cascade Basin watershed and wildfire risk assessment

## Guidance, Navigation & Control

30 lessons across 7 units.

Start by distinguishing where to go, where the system is and how to change its motion. Plant models add mechanics, and a separate reading explains the purpose of transfer functions before the Laplace notation. Response and stability precede feedback design, and prior estimation work supports the navigation sequence.

- **[Physics for Engineers](physics-for-engineers-course-plan.md)**. Before dynamic plant models, use the engineering mechanics material on net force and torque, inertia and equilibrium.
- **Applied Engineering Mathematics**. Before quantitative control, read coupled matrix equations, first- and second-order differential equations and complex numbers.
- **Coordinate Systems & Transformations**. Before rigid-body kinematics and navigation, be able to express a motion or sensor reading in body and world frames.
- **Sensor Fusion & State Estimation**. Before navigation fusion, understand prediction, measurement correction and covariance.

### Plant and Feedback Foundations · Motion and models

- Start → **Three questions about a moving machine** · **Introduction** · Where should it go? · Where is it, and how fast is it moving? · What action should it take now?
- ↓ **Guidance, navigation and control roles** · Give each function a question · The loop closes through motion · Use comparable signals
- ↓ **Rigid bodies, frames and kinematics** · Pose combines position and attitude · Rotate body coordinates into the world · A rolling constraint acts on velocity
- ↓ **Dynamic plant models and equilibrium** · Start with a force balance · Choose state for the question · Declare the operating point
- ↓ *Unit assessment* · Model an inspection cart

### Plant and Feedback Foundations · Feedback representations

- ↓ **What travels around a feedback loop?** · **Introduction** · A signal is a quantity that carries information · A command works through something physical · The return path changes the next decision
- ↓ **Open loop, feedback and feedforward** · Use the information available · Close the loop with a signed error · Balance correction with uncertainty
- ↓ **Two ways to describe a plant** · **Introduction** · Two carts at the same mark · State carries the memory forward · An input and an output give another view
- ↓ **Laplace transforms and transfer functions** · Convert derivatives into algebra · Define the zero-state response · A step probes both gain and speed · Extend the conveyor loop to changing inputs
- ↓ **State space and local linearisation** · Keep state and measurement distinct · Distinguish an initial state from an input · Linearise a smooth model near a point
- ↓ *Unit assessment* · Represent a conveyor feedback loop

### Analysis and Controller Design · Response and stability

- ↓ **What does a response look like?** · **Introduction** · The horizontal axis is a clock · Settling can involve repeated crossings · A repeating input reveals a different property
- ↓ **First- and second-order responses** · One time constant gives 63 percent of the change · Second-order models have two natural modes · Interpret response metrics with their conditions
- ↓ **Poles, zeros and internal stability** · Poles set the natural modes · Ask which stability claim is needed · Zeros shape the response
- ↓ **Frequency response, Bode plots and margins** · Measure the response after transients · Read margins from the return ratio · Check the assumptions behind a margin
- ↓ *Unit assessment* · Read the loop response evidence

### Analysis and Controller Design · Practical feedback

- ↓ **How a controller builds a correction** · **Introduction** · An error has a size and a history · Duration and trend tell different stories · A digital command has a time and a limit
- ↓ **Proportional, integral and derivative control** · Compute the three contributions · Integral action retains a command · Differentiate carefully
- ↓ **PI tuning, actuator saturation and windup** · Match a nominal characteristic polynomial · Limit the actual command · Tune under the operating envelope
- ↓ **Sampled control, holds and numerical steps** · Declare the order of a control tick · Use the unit circle for sampled poles · Separate the solver clock from the controller clock
- ↓ *Unit assessment* · Tune a sampled drive

### Analysis and Controller Design · State-based design

- ↓ **Which parts of the state can we see or change?** · **Introduction** · One actuator can affect several quantities · A sensor history can reveal a hidden quantity · A design also needs a preference
- ↓ **Controllability and observability** · Can the input move every state? · Can the outputs reveal every state? · Rank is an ideal structural test
- ↓ **State feedback and observers** · Apply gains to deviations from an operating point · Estimate what the sensor does not measure · Combine the observer and controller
- ↓ **Optimal control and linear quadratic regulation** · Compare two actions on one speed error · Define the objective and what is admissible · Read a feedback gain from the cost model · Interpret weights through implementation
- ↓ **Model predictive control and constraints** · Predict states under candidate actions · Apply one action and solve again · Check feasibility and deadlines
- ↓ *Unit assessment* · Choose a state-based controller

### Navigation and Integration · Navigation

- ↓ **Where does a position estimate come from?** · **Introduction** · Some sensors describe a change · Other observations tie motion to a place · The estimate continues through gaps
- ↓ **Motion sensors, bias and noise** · Name what each instrument measures · Separate repeatable error from variability · Treat time and frames as part of the observation
- ↓ **Dead reckoning, inertial drift and GNSS** · Integrate measured increments · Rotate specific force before integrating · Satellite timing constrains position and clock offset
- ↓ **Navigation fusion and uncertainty** · Predict on each tick and correct when a fix arrives · Weight an observation against the prediction · Audit the uncertainty model
- ↓ *Unit assessment* · Reason through a positioning outage

### Navigation and Integration · Civil mobile robotics

- ↓ **A path and a schedule** · **Introduction** · A line on the floor gives a path · A timetable turns the path into a trajectory · A wheel command closes the loop
- ↓ **Civil path following and lookahead** · A path specifies where to go · Choose a lookahead point on the path · Treat feasibility as part of guidance
- ↓ **Trajectory tracking and wheel commands** · Compare the reference and estimate at one instant · Add correction around feasible reference motion · Convert body commands into wheel speeds
- ↓ **Simulation, verification and validation** · Write a claim before running the model · Verify calculations with an independent benchmark · Validate for a specified use
- ↓ *Unit assessment* · Check a civil cart on a timed route
- ↓ *Course capstone* · Capstone: replay an inspection cart

## Orbital Mechanics & Space Systems

28 lessons across 7 units.

Start from free fall and sideways motion. The first calculation uses position, velocity and acceleration. Mechanics and vector preparation support conserved quantities and orbit shapes, followed by frame conversions, time prediction and civil observation work.

- **[Physics for Engineers](physics-for-engineers-course-plan.md)**. Before quantitative orbit dynamics, use the engineering mechanics material on Newton’s laws, central forces, energy and angular momentum.
- **Applied Engineering Mathematics**. Before orbit calculations, use vector components, dot and cross products, trigonometry and rates of change.
- **Coordinate Systems & Transformations**. Before orbit state conversion and Earth geometry, use basis changes and rotation matrices and distinguish inertial and Earth-fixed frames.

### Foundations of orbital motion · Motion under gravity

- Start → **How can a satellite keep falling?** · **Introduction** · Gravity reaches above the atmosphere · Sideways motion carries the satellite past the ground · An arrow can change while its length stays the same
- ↓ **Gravity and the orbital state** · A position needs a velocity · Read the Earth-centred sketch · Acceleration points inward · From acceleration to prediction
- ↓ **Energy, angular momentum and Kepler’s laws** · Specific energy is energy per unit mass · Angular momentum fixes the plane · Kepler’s three laws
- ↓ **Circular, elliptic, parabolic and hyperbolic motion** · Shape about the attracting focus · Apsides and the signed semimajor axis · Speed and period
- ↓ *Unit assessment* · Apply the central-force model

### Foundations of orbital motion · Shape, orientation and time

- ↓ **What information describes an orbit?** · **Introduction** · An ellipse can be lifted off the page · There is a reference for each angle · The moving dot needs a date
- ↓ **Classical orbital elements and singularities** · Three angles orient the orbit · Singularities remove angle references · Element representations have a purpose
- ↓ **Convert orbital elements and Cartesian states** · Construct position and velocity in the orbit plane · Rotate both vectors into inertial coordinates · Recover elements with oriented angles
- ↓ **Why does the angle advance unevenly?** · **Introduction** · Equal times sweep equal areas · A clock hand supplies a different angle · A circle connects the clock to the ellipse
- ↓ **Anomalies and Kepler’s equation** · Advance time on an ellipse · Solve then recover the geometric position · Open conics use different clocks
- ↓ *Unit assessment* · Reconstruct position from elements

### Predict an orbit and its ground geometry · Earth and observations

- ↓ **An orbit above a turning Earth** · **Introduction** · Two views of one motion · Coordinates depend on what stays still · A station has a local sky
- ↓ **Inertial, rotating and local reference frames** · Two sets of axes, one spacecraft · Differentiate the directed rotation · Place an observer on Earth
- ↓ **Time scales and Earth orientation** · A timestamp has a scale · Build the full orientation chain · Separate ideal geometry from dated operations
- ↓ **Ground tracks and station visibility** · Project a propagated position · Subtract the station before measuring elevation · Bracket and refine events
- ↓ *Unit assessment* · Predict a station view

### Predict an orbit and its ground geometry · Dynamics beyond a conic

- ↓ **What goes into an orbit prediction?** · **Introduction** · A prediction starts from an instant · An extra force changes the physical story · A time step changes the calculation
- ↓ **Analytical and numerical propagation** · Choose a solution method for the force model · Step the full state · Compare at a common epoch
- ↓ **Oblateness and J2 node drift** · Earth’s equatorial bulge alters gravity · Osculating and mean elements · Use a secular rate for design
- ↓ **Drag, radiation pressure and other forces** · Drag uses velocity through the atmosphere · Photons transfer momentum · Prioritise forces by the predicted quantity
- ↓ *Unit assessment* · Explain differences between predictions

### Civil spacecraft missions · Orbit design

- ↓ **What does it mean to choose an orbit?** · **Introduction** · Each coasting path begins with a velocity · The effect can appear across the orbit · The path sets a rhythm on the ground
- ↓ **Hohmann transfers and plane changes** · Connect two coplanar circles · Plane changes are vector differences · Bound the transfer problem before using a formula
- ↓ **Earth orbit regimes and mission trades** · Compare low, medium and high-altitude views · Geostationary adds geometry to synchronism · Sun synchronism controls the lighting schedule
- ↓ *Unit assessment* · Select and change a science orbit

### Civil spacecraft missions · Spacecraft and operations

- ↓ **What happens between ground contacts?** · **Introduction** · The instrument rides on a spacecraft · Sunlight and radio contact have different schedules · The ground also keeps a description of the orbit
- ↓ **Two-line elements and SGP4** · Decode the epoch and units first · Mean elements belong to the model that fitted them · Separate algorithm benchmarks from prediction accuracy
- ↓ **Spacecraft subsystems and mission budgets** · Follow one observation through the spacecraft · Budget around the orbit timeline · Make interface evidence observable
- ↓ **Space environment and mission lifetime** · Exposure depends on the orbit and vehicle · Turn hazards into quantities and tests · Account for debris and end of mission
- ↓ *Unit assessment* · Plan access, data and resilience

### Civil spacecraft missions · Orbit evidence

- ↓ **How do we know which orbit a satellite follows?** · **Introduction** · A measurement leaves possibilities open · A trial orbit makes predictions · Evidence has a time horizon
- ↓ **Orbit determination from measurements** · Make a prediction for each measurement · Adjust a trial state using residuals · Separate observability from fit quality
- ↓ **Orbit uncertainty and validation evidence** · Propagate a single along-track error first · Carry a covariance with its frame and epoch · Describe prediction errors in meaningful directions · Distinguish verification, fit and validation
- ↓ **Reproduce an orbit workflow with Orekit** · Start with a reproducible benchmark · Add Earth data and a station · Extend to mean elements or measurements
- ↓ *Unit assessment* · Evaluate an orbit solution
- ↓ *Course capstone* · Build an orbit evidence brief for a coastal science mission

## Radar Engineering

103 lessons across 16 units.

Start with one echo, then develop the measurement, its hardware and the interpretation of multiple observations. Added readings isolate I/Q phase and sampling before processing work, and material boundaries and echo timing before ground-penetrating radar. The engineering project consolidates the chain before the later civil studies.

- **Applied Engineering Mathematics**. Before signals and measurements, review logarithmic ratios and phase as a rotation. Use the in-course I/Q bridge before the complex-signal lesson.
- **Digital Signal Processing**. Before waveform processing, understand sampling and aliasing, correlation and the frequency bins of a finite record.
- **RF & Electromagnetic Engineering**. Before receiver hardware and antenna design, review transmission lines, reflection and antenna gain.
- **Probability, Statistics & Data Analysis**. Before detection and clutter statistics, use conditional probability to distinguish detection and false-alarm rates.
- **Sensor Fusion & State Estimation**. Before tracking, review state prediction and correction, covariance and measurement association.

### Foundations · How radar works

- Start → **Where does a radar echo come from?** · **Introduction** · Something comes back · An echo made of radio waves · Why supply the original signal?
- ↓ **What is radar?** · A way to measure from a distance · A radio wave and its echo · Send, receive, measure
- ↓ **How an echo measures distance** · A pulse is a short burst · Out and back · Radio waves travel fast
- ↓ **From an echo to a display** · Distance and direction describe location · A plan view is a map from above · A mark represents evidence
- ↓ **Pulse radar & ranging** · Round-trip time of flight · From physical scene to reported marker · Resolution, bin spacing, and accuracy · Pulse repetition and unambiguous range
- ↓ **Radar architecture & viewing geometry** · Logical functions versus physical boxes · Monostatic, bistatic, and passive geometries · Slant range, ground range, and angular frames
- ↓ *Unit assessment* · From echo to display

### Foundations · Radio waves & propagation

- ↓ **What travels in a radio wave?** · **Introduction** · A disturbance can travel · A snapshot and a stopwatch · The orientation of a wave · The path matters too
- ↓ **Radar history & frequency bands** · From reflection to ranging · Coherence and imaging · Band names and wavelength
- ↓ **Waves, polarization & far-field limits** · Plane waves, wavelength, and power density · Polarization alignment and depolarization · Fraunhofer far-field distance
- ↓ **Multipath, terrain & atmospheric propagation** · Coherent multipath reinforcement and cancellation · Reflection, edge diffraction, and terrain masking · Refractivity bending and two-way weather effects · Choosing a decision-appropriate propagation model
- ↓ **Radar horizons & propagation regimes** · Effective Earth radius and horizon · Fresnel zones and partial terrain blockage · HF propagation and a coverage cone

### Foundations · Signals, range & motion

- ↓ **How do we describe the strength of an echo?** · **Introduction** · How much arrives each second · A ratio describes a change of scale · Why a logarithm appears
- ↓ **Decibels, power budgets & model ledgers** · Power ratios versus amplitude ratios · Absolute references and linear noise addition · Verification versus physical validation · Bias, RMSE, and random-seed discipline
- ↓ **Monostatic radar equation & sensitivity** · Two-way spreading and the R⁻⁴ law · Thermal noise and signal-to-noise ratio · Fourth-root maximum range scaling · Fixed gain versus fixed physical aperture
- ↓ **Phase is a place in a repeating cycle** · **Introduction** · A hand on a clock face · Two numbers describe the hand · A sequence reveals a change
- ↓ **Complex I/Q signals, phase & spectra** · Why coherent radar retains I + jQ · Nyquist bounds and spectral aliasing · Observation window versus FFT zero-padding
- ↓ **Radial Doppler & the PRF ambiguity tradeoff** · Line-of-sight radial velocity projection · Modulation bandwidth versus pulse timing · The coupled range–Doppler PRF dilemma

### Foundations · Antennas & beams

- ↓ **Where does an antenna look?** · **Introduction** · A directional response · A beam has width · What the opening contributes
- ↓ **Antenna gain, aperture & sidelobe patterns** · Directivity, efficiency, and effective aperture · Beamwidth scale versus angle-estimation precision · Sidelobe ingress and illumination tapering
- ↓ **Antenna families & angle estimation** · Reference, wire, and broadband antennas · Reflector, slot, and active apertures · Coverage patterns · Angle estimates within a beam
- ↓ **Phased-array steering & scan schedules** · Progressive phase gradient and grating lobes · Analog, digital, and hybrid array architectures · Coverage solid angle, dwell, and revisit budgets · Monopulse estimation and scan-angle calibration
- ↓ **Reflector geometry, shaped beams & radomes** · From a focus to a wavefront · Synthesis and surface accuracy · A radome becomes part of the antenna

### Foundations · Transmitters & receivers

- ↓ **Inside a radar radio** · **Introduction** · Generating and collecting a wave · Selecting and preserving · Sharing an antenna
- ↓ **Transmitters, power amplifiers & T/R isolation** · Duty cycle, average RF power, and thermal load · Amplifier nonlinearity and spectral regrowth · Duplexing, leakage, and near-range blind zones
- ↓ **Transmitters, coherence & RF routing** · A waveform starts with a timing reference · Coherence architectures · Power device families · Duplexer and diplexer
- ↓ **Transmission lines, waveguides & matching** · Impedance and standing waves · Coax and waveguide · Bends, transitions, and matching
- ↓ **RF subassemblies & semiconductor devices** · Routing and signal sampling · Frequency selection and phase reference · Semiconductor building blocks · Position and reference signals
- ↓ **Receiver noise figure, dynamic range & timing** · Thermal noise floor and linear Friis cascades · The hardware dynamic-range triangle · Shared clocks, timing bias, and phase calibration
- ↓ **Mixing, dynamic range & gain control** · Superheterodyne and image frequency · Gain controls have different jobs · Receiver noise and sensitivity
- ↓ **Radar measurement & calibration** · Oscilloscope, spectrum analyzer, and network analyzer · Pulse and receiver measurements · Calibration plane and uncertainty
- ↓ **Waveguide modes & microwave device limits** · From a metal cross-section to mode cutoff · Group delay and bench markers · Three ways to generate or amplify RF
- ↓ **Low-power radar bench & uncertainty lab** · Organize the bench around reference planes · Measure sensitivity, dynamic range, and frequency stability · Separate speed and scattering uncertainty

### Advanced Techniques · Waveforms & processing

- ↓ **What is a waveform?** · **Introduction** · A drawing against time · A feature that can be recognised twice · Processing means comparing records
- ↓ **Radar modes, geometries & waveform families** · CW, pulsed, FMCW, and impulse radar · Coded and noise-like waveforms · Baseline and passive sensing
- ↓ **Why a pulse record has two time scales** · **Introduction** · One listening interval · The same delay on successive pulses · Which differences survive
- ↓ **Digital I/Q sampling & pulse compression** · Quadrature digitization, range bins, and clipping · Matched filtering maximizes output SNR · Chirp compression and sidelobe masking
- ↓ **Ambiguity functions & stretch processing** · Delay and Doppler jointly · Coupling in a linear sweep · Stretch processing and phase codes
- ↓ **Range–Doppler maps, MTI & windowing** · Two-dimensional fast-time / slow-time processing · Coherent versus noncoherent integration · MTI clutter cancellation and blind speeds · Window sidelobes, ENBW, and FFT scaling contracts
- ↓ **Pulsed coverage, blanking & revisit** · Blanking and second-trip echoes · Dwell per solid angle · The range–velocity tradeoff
- ↓ **Coherent processing & plot extraction** · Phase, frequency, and pulse-pair estimates · Clutter handling · Plot extraction
- ↓ **FMCW beat ranging & chirp-sequence radar** · Linear sweeps and dechirp beat frequency · Range–Doppler coupling in a single sweep · Fast-chirp 2D FFTs and continuous-wave constraints

### Advanced Techniques · Echo signatures & detection

- ↓ **What counts as an echo worth reporting?** · **Introduction** · A surface sends energy in many directions · Real echoes can be background · A decision has two ways to be wrong
- ↓ **Scattering centers, aspect RCS & micro-Doppler** · Conditional radar cross section and dBsm · Coherent multi-scatterer addition and deep fades · Micro-Doppler signatures and window tradeoffs
- ↓ **Environmental clutter models & signature limits** · Scene-dependent and heavy-tailed clutter laws · Spatial and Doppler covariance beyond histograms · Detection, broad classification, and dataset leakage
- ↓ **Frequency diversity & fading** · Coherent cancellation · Independent looks · Calibration and combining
- ↓ **Hypothesis testing, ROC & fluctuating targets** · Count alerts separately in each labelled group · Binary hypotheses and exponential power thresholds · ROC operating points and scan-level false alarms · Target RCS fluctuation and fade penalties
- ↓ **CFAR adaptive thresholds & detector testing** · Cell-averaging CFAR and CFAR loss · Clutter edges, masking, and GO/OS-CFAR variants · Finite-trial uncertainty and the rule of three
- ↓ **Detection statistics & clutter boundaries** · Decision criterion and ROC curves · CA, GO, SO, and OS · Heavy tails and changing scenes

### Advanced Techniques · Tracking & displays

- ↓ **What is a radar track?** · **Introduction** · A mark has no memory · A position between observations · How much confidence belongs to a point?
- ↓ **State coordinates, motion models & Kalman filters** · Predict first, then correct with one reading · Polar measurements to Cartesian ENU state · Dynamical motion models and process noise · Kalman innovation, precision gain, and Joseph update
- ↓ **Validation gating, association & track lifecycle** · Mahalanobis gating in measurement space · Global assignment, crossings, and null hypotheses · Track lifecycle, coasting, and evaluation metrics
- ↓ **Estimation bounds & nonlinear tracking** · Resolution versus accuracy · Nonlinear coordinates · Multiple possible histories
- ↓ **Radar scopes & display geometry** · A- and B-scopes · Plan and height views · Raster and angular displays

### Advanced Techniques · Digital arrays & imaging

- ↓ **How can several antennas listen together?** · **Introduction** · A row of listeners · Adding waves depends on timing · Position gives phase its meaning
- ↓ **Digital beamforming & adaptive sensing** · Element-level digital beamforming flexibility · Spatial nulling and degree-of-freedom tradeoffs · Adaptive dwell scheduling and fixed-policy baselines
- ↓ **Clutter from a moving observation platform** · Stationary depends on the coordinate frame · Compare matched viewpoints before subtracting · Space–time covariance and representative training
- ↓ **MIMO virtual apertures & multistatic geometry** · Colocated MIMO and the virtual sum coarray · Coarray gaps, coupling, and waveform separability · Distributed multistatic delay ellipsoids
- ↓ **Synthetic aperture radar & coherent imaging** · Along-track synthetic aperture versus bandwidth range · Sub-wavelength motion compensation and ISAR · Ground-plane geometry, layover, shadow, and speckle

### Advanced Techniques · Radar systems engineering

- ↓ **What makes a radar a system?** · **Introduction** · Parts share a job · The intended service sets the requirement · Some influences come from outside
- ↓ **Civilian RF coexistence, SINR & sensor assurance** · Unintentional interference and receiver SINR · How interference propagates through CFAR and tracking · Coexistence controls and graceful degradation · End-to-end provenance and degraded-mode honesty
- ↓ **Spectrum coordination & adaptive scheduling** · Sharing depends on location, time, and services · Adapt observations within an allowed set · Test at the receiver and at the product
- ↓ **Verifiable requirements & SWaP trade budgets** · Falsifiable requirements and traceability matrices · Logarithmic fourth-root trades across domains · Hard feasibility gates versus soft weighted scores
- ↓ **System interfaces, verification & RF safety** · RF reference planes and separated control/timing buses · The progressive system verification ladder · Configuration baselines, part substitutions, and RF safety
- ↓ **Typed radar contracts & real-time latency** · Semantic pipeline boundaries and typed schemas · Sustained I/Q throughput and bounded backpressure · CPI windows, timestamp age, and p99 tail deadlines
- ↓ **Deterministic replay, testing & operator displays** · The radar software verification pyramid · Visualizing uncertainty, track age, and bearing frames · Command-acknowledgment lifecycles and fault quarantine

### Advanced Techniques · Validation & evidence

- ↓ **What can a model tell us about a radar?** · **Introduction** · Making a known scene · Checking the calculation and checking the description · Why repeated trials help
- ↓ **Coherent echo synthesis & rare-event Monte Carlo** · Coherent baseband echo synthesis · Strict isolation of simulator oracle truth · Rare-event sample sizes and conditional reporting
- ↓ **Sensitivity, model discrepancy & HIL validation** · Aleatory, epistemic, and structural discrepancy budgets · Sensitivity elasticities and measurement investment · Layered credibility: replay, bench cables, and HIL
- ↓ **Radar research claims & numerical reproduction** · Auditing a research claim ledger · Theoretical, simulated, and experimental tiers · Baseline-first numerical reproduction
- ↓ **Ablation studies, confidence & honest reporting** · Paired scenes and single-component ablations · Spotting publication failure modes · Traceable figure captions and professional ethics

### Advanced Techniques · Engineering capstone

- ↓ **What does an acceptance review decide?** · **Introduction** · A claim with boundaries · What makes a record reviewable · What an open finding means
- ↓ **Capstone scenario, echo engine & range–Doppler chain** · Pre-declared scenario contracts prevent overfitting · Deterministic verification of the range–Doppler chain · Deliberate stress cases and replay archiving
- ↓ **Capstone detection, tracking & design review** · End-to-end detector, tracker, and HMI integration · Conjunctive acceptance gates and HOLD discipline · Critical design review and explicit validity limits

### Applications · Weather & oceans

- ↓ **What is inside a weather echo?** · **Introduction** · A patch of air has depth · Brightness and motion describe different properties · What is moving at the sea surface?
- ↓ **Where radar works for everyone: a civilian map** · One principle, many measurements · Point targets vs distributed targets · Choosing a frequency · Radar, lidar and sonar · Measurement discipline
- ↓ **Weather radar: reflectivity, velocity and dual polarization** · Reflectivity factor Z and dBZ · Radial velocity and the Nyquist limit · Dual polarization · Beam height and scan strategy · Weather-specific clutter
- ↓ **Clear-air and ocean-wind remote sensing** · Bragg scattering · Building a wind profile · RASS: temperature from sound · Scatterometers
- ↓ **Weather scans, dealiasing & rainfall estimation** · Volume coverage is a schedule · Resolve folds before interpreting wind · Convert an echo to water flux
- ↓ **HF surface waves & ocean-current maps** · Two distinct ways to reach past the horizon · Bragg peaks move with the water · Bearing geometry controls vector uncertainty
- ↓ **Wind profilers, RASS & cloud research radar** · MST radar is a clear-air observer · RASS observes acoustic speed · Cloud radar follows particles through height and time

### Applications · Transportation & navigation

- ↓ **Where does a traffic symbol come from?** · **Introduction** · Two ways information arrives · A symbol can outlive its last measurement · Whose motion is shown?
- ↓ **Civil air traffic surveillance: PSR, SSR, Mode S and ADS-B** · Primary surveillance radar (PSR) · Secondary surveillance radar (SSR) · Mode S and its fixes · ADS-B and multilateration · Fusion and data exchange
- ↓ **Marine navigation radar and collision avoidance** · Two bands, two strengths · Radar horizon · Clutter controls · Displays and plotting · Beacons
- ↓ **Automotive and industrial FMCW sensing** · Chirps and beat frequency · Velocity from chirp to chirp · Angle with MIMO · Level-probing radar · Mutual interference and coexistence
- ↓ **Spectrum sharing, wind turbines and RF exposure** · Sharing the spectrum · Wind turbines · Peak vs average power · Exposure limits
- ↓ **Airport weather, runway surveillance & bird monitoring** · Terminal Doppler weather radar · Surface movement is a tracking and fusion problem · Avian monitoring adds context
- ↓ **Marine ARPA, closest approach & sea clutter** · Plot relative position and motion · Closest point is a model prediction · Assess how clutter controls change available evidence
- ↓ **Automotive FMCW MIMO, angle & sensor fusion** · Bandwidth, chirp timing, and virtual positions · Angle estimates and false associations · Fusion begins with equivalent measurements
- ↓ **Millimeter-wave presence, respiration & privacy** · Small motion can be measured inside one range bin · Evaluate presence and rate as distinct claims · Privacy depends on what the system can infer

### Applications · Earth, subsurface & planetary sensing

- ↓ **How does a surface become a radar image?** · **Introduction** · An image made of measurements · Which way did the wave scatter? · Distance to the instrument and position on a map
- ↓ **Synthetic aperture radar for Earth observation** · Two resolutions from two mechanisms · Side-looking geometry · Speckle and multilooking · Wavelength and polarization tell different stories · Interferometry (InSAR)
- ↓ **Radar altimetry: measuring sea level and ice from orbit** · Height from time · Corrections are the science · Reading the returned waveform · Aircraft radar altimeters
- ↓ **What produces an echo underground?** · **Introduction** · A change in material · Time below the surface · A section assembled while moving
- ↓ **Ground-penetrating radar** · Speed in a material · What reflects · Depth vs resolution · Hyperbolas in B-scans · Practice and regulation
- ↓ **Spaceborne SAR products & polarimetry** · Focusing builds a complex image · Detection, projection, and normalization · Polarimetry compares scattering mechanisms
- ↓ **InSAR coherence, phase unwrapping & deformation** · Register repeat-pass complex pixels · A phase fringe has a physical scale · Time series and independent checks
- ↓ **Ground-penetrating radar for infrastructure surveys** · Acquisition is a coordinate and timing problem · From travel time to calibrated depth · Test competing explanations
- ↓ **Passive bistatic sensing with ambient broadcasts** · The broadcast supplies its own reference · Excess path length is not a one-station range · Read a comparison rather than just a bright peak
- ↓ **Planetary radar & delay–Doppler images** · Radar provides a different observation from optical astrometry · An image in delay and Doppler has unfamiliar geometry · Case study: Toutatis

### Applications · Radar history & public service

- ↓ **How does a radar observation become a public record?** · **Introduction** · A fleeting mark and a lasting account · What survives changes what can be learned · From an instrument to a service
- ↓ **Radar in military history** · An early-warning record · The measurement and its interpretation · After the war
- ↓ **Military weather support & public forecasts** · Military support for a public service · Radar observes echoes across a scene · Direct measurements complement radar maps
- ↓ **Civil radar history through instrument case studies** · Union City and operational Doppler weather radar · Seasat separated ocean questions into different measurements · Terminal Doppler weather radar addressed a local gap
- ↓ *Course capstone* · Review a harbor radar observation

## RF & Electromagnetic Engineering

23 lessons across 6 units.

Begin with radio waves and field maps. Superposition and boundary behaviour precede cables and antennas. Complex amplitudes and vector operations support quantitative waves. Circuit impedance supports line matching, before the sequence combines propagation, noise and measurements.

- **Electrical Engineering Fundamentals**. Before guided signals and impedance matching, be comfortable with voltage, current and AC impedance.
- **Applied Engineering Mathematics**. Before quantitative fields and waves, review vector projections, cross products and complex phasors. Before link budgets, review logarithmic ratios.

### Foundations · Fields and waves

- Start → **What is a radio wave?** · **Introduction** · A change that travels · One wave, two views · How a circuit meets a wave
- ↓ **Reading a field map** · **Introduction** · An arrow at each place · A magnetic field has a different force rule · Arrows through a surface
- ↓ **Electric and magnetic fields** · A map of possible forces · Charge and circulating fields · The force on a moving charge · What the material contributes
- ↓ **What Maxwell’s laws say** · Flux counts what crosses a surface · Circulation counts what follows a loop · The laws apply locally
- ↓ **Wavelength, frequency and phase** · A travelling electromagnetic wave · Phase is an angle with a reference · Field amplitude and transported power
- ↓ *Unit assessment* · From flux to a wave measurement

### Foundations · Waves at boundaries

- ↓ **When a wave meets a surface** · **Introduction** · Two directions to keep in view · The surface joins two materials · A surface can end
- ↓ **Polarisation and alignment** · Trace the field at one point · Specify a view and a time convention · Projection sets captured power
- ↓ **Reflection and refraction at a boundary** · The wave changes direction · Normal-incidence field reflection · Oblique incidence changes the amplitude rule
- ↓ **Diffraction and path clearance** · Waves spread at edges and openings · Check more than the centre ray · Clearance is a screening tool
- ↓ *Unit assessment* · Plan a path around materials and edges

### Applied · Guided signals

- ↓ **How a cable guides a wave** · **Introduction** · The space between the conductors · A cable has a ratio of its own · What comes back from the far end
- ↓ **Transmission lines and electrical length** · Cable geometry guides fields · Distributed storage sets speed and impedance · Compare physical and electrical length
- ↓ **Reflections and standing waves** · The load sets the returning wave · Compare the waves at one plane · The sum forms an envelope · Use amplitude and power conventions
- ↓ **Impedance matching at a chosen frequency** · Match at the specified reference plane · A quarter wavelength inverts impedance · Match bandwidth belongs to the design
- ↓ **Read a Smith chart** · A grid drawn in the reflection plane · Read a point and convert units · Move the reference plane
- ↓ *Unit assessment* · Trace the load through the feed

### Applied · Antennas

- ↓ **What an antenna does** · **Introduction** · A connection between two kinds of travel · Some directions receive more energy · Where the description applies
- ↓ **Antenna radiation and patterns** · Driven current launches a wave · Read a cut through the pattern · Plan the antenna measurement
- ↓ **Directivity, gain and effective aperture** · Directivity describes concentration · Gain accounts for radiation efficiency · Antenna capture can be expressed as area
- ↓ *Unit assessment* · Interpret the antenna specification

### Advanced · Civil radio links

- ↓ **The parts of a radio link** · **Introduction** · Following the energy · More than one arrival · What a link budget records
- ↓ **Propagation, multipath and fading** · Start with an unobstructed path · Add paths as complex amplitudes · Separate a narrowband fade from a delayed copy
- ↓ **Free-space link budgets and margin** · Spreading and capture combine · Use dBm for a power level and dB for a ratio · Margin is specific to a receiver requirement
- ↓ *Unit assessment* · Distinguish path power and receiver margin

### Advanced · Receivers and instrumentation

- ↓ **What a radio receiver measures** · **Introduction** · Many frequencies reach the same connector · Unpredictable variation comes along too · Where a reading belongs
- ↓ **Receivers, noise and sensitivity** · Follow the receiver chain · Noise power is a bandwidth statement · Convert a decibel ratio before adding linear factors · Early gain limits the effect of later noise
- ↓ **RF instruments and measurement evidence** · The instrument determines the observable · Move the plane by calibration · Bandwidth and controls affect displayed evidence
- ↓ *Unit assessment* · Test a receiver prediction
- ↓ *Course capstone* · Qualify a rooftop telemetry link

## Robotics & Autonomous Systems

34 lessons across 6 units.

Start with sensing, decisions and action. Frames and arm geometry precede rates, forces and feedback. A separate introduction explains the joint-to-tool velocity relationship before Jacobian calculations. From there sensing and planning lead to motion execution and evidence for safe civil operation.

- **Applied Engineering Mathematics**. Before arm geometry, multiply a matrix by a vector. Before Jacobians, read a derivative as a local rate of change.
- **Coordinate Systems & Transformations**. Before arm geometry, use coordinate frames and compose homogeneous transforms.
- **[Physics for Engineers](physics-for-engineers-course-plan.md)**. Engineering mechanics preparation for robot dynamics covers force, moment arms, torque and rotational inertia.
- **Guidance, Navigation & Control**. Before tracking and recovery, review feedback, feedforward and actuator limits.
- **Sensor Fusion & State Estimation**. Before localisation, understand prediction and correction, covariance and the effects of shared evidence.

### Foundations · Robot bodies and measurements

- Start → **What makes a machine a robot?** · **Introduction** · A robot acts through a body · Information travels in both directions · Autonomy concerns who makes a decision
- ↓ **Anatomy of an autonomous robot** · From observation to motion · Timescales and authority · Reactive, deliberative and hybrid architectures
- ↓ **Degrees of freedom and workspace** · Count independent choices · Task coordinates and workspace · Read the arm before moving it · Count a planar linkage with a closed loop · Configuration versus immediate motion
- ↓ **Frames, poses and transforms** · Origins, axes and heading · Compose in the direction of the subscripts · Invert the pose or change the representation
- ↓ **Actuators and sensing chains** · Where torque and speed go · Complement rather than duplicate · Calibration and freshness
- ↓ *Unit assessment* · Robot bodies and measurements

### Foundations · Manipulator geometry

- ↓ **A robot arm is a chain of moving parts** · **Introduction** · A shoulder carries everything beyond it · Where the joints are and where the tool is · The arm has a limited reach
- ↓ **Forward kinematics of a robot arm** · Translate after each relative rotation · Add the two displacement vectors · Scale the description to three dimensions
- ↓ **Denavit–Hartenberg link frames** · Assign joint axes before filling the table · Use the standard order · Test the zero and one-joint poses
- ↓ **Inverse kinematics and reach** · Test the distance first · Recover the two elbow branches · Test constraints on every candidate
- ↓ **How joint motion moves the tool** · **Introduction** · A very short swing looks straight · Each moving joint contributes a velocity · Two joints can momentarily offer the same direction
- ↓ **Jacobians and singularities** · Move only the elbow · Differentiate the tool position · Detect loss of rank · Map a tip force back to the joints · Trade tracking error against joint speed
- ↓ *Unit assessment* · Manipulator geometry

### Applied · Motion and feedback

- ↓ **What does it take to move a robot?** · **Introduction** · The same path can take different effort · Holding still can take effort too · A moving body returns information
- ↓ **Dynamics, loads and joint torque** · Start with one sampling joint · Geometry does not give forces · Use static balance as a model check · Forward and inverse dynamics answer different questions
- ↓ **Manipulator tracking and contact** · Feedforward and feedback · Track within hardware limits · Control contact deliberately · Holding an object adds a different contact problem
- ↓ **Wheels, tracks and legs** · Equal wheels, unequal rates · An immediate constraint can allow a reachable pose · Match terrain and motion
- ↓ **Wheel odometry and dead reckoning** · Integrate relative motion · Track how the errors enter · Keep the local frame continuous
- ↓ *Unit assessment* · Motion and feedback

### Applied · Perception, estimation and maps

- ↓ **What does a robot know about a place?** · **Introduction** · The reading starts at the sensor · A familiar wall can locate the observer · A known observer can locate a wall
- ↓ **From images and range to perception** · Projection and calibration · Depth, features and meaning · Use uncertainty at the interface
- ↓ **Localization against a known map** · Predict, then condition on the observation · Preserve competing hypotheses · Distinguish spread from error
- ↓ **Sensor fusion and inconsistent evidence** · Weight by useful precision · Compare the observation with what was predicted · Check shared errors and time
- ↓ **Occupancy grids and ray evidence** · Turn one beam into three evidence classes · Follow one hit from probability back to probability · Accumulate evidence using log odds · Make map assumptions visible
- ↓ *Unit assessment* · Perception, estimation and maps

### Advanced · Collision-aware navigation

- ↓ **What makes a route passable?** · **Introduction** · A map is an estimate · A passage must fit the entire body · Motion takes time
- ↓ **Simultaneous localization and mapping** · Joint estimation connects the unknowns · Read the pose graph · Audit association and map consistency
- ↓ **Configuration space and clearance** · Make each configuration describe the whole robot · Inflate for a simple base footprint · Check edges as well as states
- ↓ **Dijkstra and A\* route search** · Define the graph and cost first · Use accumulated cost and a lower bound · Match the heuristic to the moves
- ↓ **Sampling-based motion planning** · Sample configurations and test edges · Rapidly-exploring trees and probabilistic roadmaps · Quantify the chance of sampling a small region · State the guarantee and the budget
- ↓ **From path to feasible trajectory** · A path is geometry, timing gives a trajectory · Time a rest-to-rest segment · Verify against the robot and environment
- ↓ **Local avoidance, replanning and stopping** · Coordinate different horizons · Track a path by steering toward a lookahead point · Include delay and braking space · Beware of indecision and unreliable observations
- ↓ *Unit assessment* · Collision-aware navigation

### Advanced · Autonomy and operational evidence

- ↓ **Who decides what a robot does next?** · **Introduction** · A mission continues beyond one movement · Permission to continue can change · The record gives a second view of the task
- ↓ **State machines, behaviour trees and autonomy** · Make states and transitions observable · Tick a behaviour tree · Choose a separate fault response
- ↓ **Interfaces in ROS 2 Jazzy** · Choose interface semantics · Match data, frames, clocks and delivery · Recognise the same roles in robot software · Manage readiness and record versions
- ↓ **Simulation, replay and real hardware** · Fidelity follows the question · Build reproducible experiments · Use tools as implementations
- ↓ **Human interaction and fault handling** · Identify hazards across tasks and people · Reduce exposure and track what remains · Design the handoff with the operator · Specify fault detection and response · Read the scope before applying a standard
- ↓ **Verification and operational validation** · Match evidence to the intended claim · Set acceptance before collecting results · Describe the operating domain and monitor it · Quantify what zero failures can support · Combine evidence with scope
- ↓ *Unit assessment* · Autonomy and operational evidence
- ↓ *Course capstone* · Coastal survey rover mission review

## Sensor Fusion & State Estimation

21 lessons across 6 units.

Separate a state from its readings first, then explain frames, time and the shape of uncertainty. Matrix and probability preparation supports inference at one time before recursive filtering. Shared evidence and ambiguous identity come before nonlinear approximations and estimator consistency.

- **Applied Engineering Mathematics**. Before the numerical lessons, use vectors, matrix products, transposes and least-squares fits. The nonlinear unit assumes derivatives as local slopes.
- **Probability, Statistics & Data Analysis**. Before estimation, read a probability distribution and use conditional probability, variance and covariance.
- **Coordinate Systems & Transformations**. Before combining readings across frames, rotate and translate points using a named transform direction.

### Foundations · States, frames and uncertainty

- Start → **What sensor fusion estimates** · **Introduction** · A state describes what matters now · A sensor reports one view of the state · An estimate draws the views together
- ↓ **Frames, clocks and uncertainty** · **Introduction** · Numbers depend on where the axes point · A reading has an acquisition time · Uncertainty can have a direction
- ↓ **Specify a state and its measurements** · Choose the quantities you need · Start with a measurement contract · Ask which states produce the same reading
- ↓ **Put measurements in the same frame** · Choose axes and an origin · Rotate first, then translate · Use pose at acquisition
- ↓ **Move uncertainty with the estimate** · Each covariance entry has units · Transform mean and covariance together · An ellipse depicts a joint region
- ↓ *Unit assessment* · Review a survey camera measurement

### Foundations · Same-epoch estimation

- ↓ **How new readings change an estimate** · **Introduction** · Several states can explain one reading · New evidence changes what we believe · A weighted fit gives readings different influence
- ↓ **Combine a prior and a likelihood** · Update the weight of each hypothesis · Choose a summary that suits the loss · Gaussian evidence adds precision under independence
- ↓ **Fit a state with weighted residuals** · Weight the squared differences · Correlations change the weight · Check the directions the sensors constrain
- ↓ *Unit assessment* · Combine assumptions and observations at one epoch

### Applied · Filtering a moving state

- ↓ **Why a filter predicts and corrects** · **Introduction** · The state changes while we wait · Correction brings in the reading · Missing data still leaves a prediction
- ↓ **Predict a moving state** · Build the transition for the actual time gap · Propagate both previous uncertainty and new disturbance · Carry the posterior forward
- ↓ **Update a linear Gaussian estimate** · Predict and correct with one position number · Predict the reading and its spread · Map the innovation into a correction · Update the covariance and keep the next epoch honest
- ↓ **Update on the measurement clock** · Distinguish acquisition and arrival · Predict at each event and update the available channels · Make late data a deliberate policy
- ↓ *Unit assessment* · Predict, observe and handle a gap

### Applied · Combining measurement streams

- ↓ **What makes measurements distinct** · **Introduction** · Distinct messages can share evidence · A reading may have several possible sources · The interface determines what can be combined
- ↓ **Choose where fusion takes place** · Compare what crosses the boundary · Trace shared priors and upstream inputs · Blend precision conservatively when correlation is unknown
- ↓ **Decide which observation belongs to which object** · Gate in the observation space · Resolve competing assignments together · Keep ambiguity visible
- ↓ *Unit assessment* · Assess evidence from two survey stations

### Advanced · Nonlinear filters

- ↓ **Why nonlinear estimates need approximations** · **Introduction** · A relationship can change its slope · A curved relationship can change the shape of uncertainty · Filters keep different approximations
- ↓ **Linearise a nonlinear measurement** · Use the nonlinear function and its local slope for different jobs · Check the slope where the estimate lives · Check what the Gaussian approximation hides
- ↓ **Pass sigma points through the sensor model** · Represent a Gaussian with deterministic points · Recombine transformed points · Fill in the three readings before looking for ambiguity · Inspect the joint approximation
- ↓ **Follow multiple plausible states with particles** · Represent probability with weighted samples · Monitor concentration and resample when needed · Report the shape when it matters
- ↓ *Unit assessment* · Compare three responses to a squared reading

### Advanced · Estimator evidence

- ↓ **What makes an estimate believable** · **Introduction** · An estimate can agree with a faulty reading · Error and reported uncertainty answer different questions · Evidence needs varied conditions
- ↓ **Check whether reported uncertainty describes error** · Start with same-frame, same-epoch errors · Use an observation check and a state check · Design evidence across scenarios
- ↓ *Unit assessment* · Interpret an estimator evidence record
- ↓ *Course capstone* · Evaluate a survey cart estimator
