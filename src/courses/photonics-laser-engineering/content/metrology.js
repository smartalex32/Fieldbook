import { lesson, reading } from './lesson.js';
import { source } from './sources.js';

export const metrology = [
  reading({
    id: 'metrology-overview',
    title: 'From indication to measurement',
    summary: 'Describe the evidence needed to turn a repeating fringe reading into a length.',
    prerequisites: ['detection-overview', 'coherence-and-interference'],
    figure: true,
    concepts: [
      ['Two fine readouts disagree', 'Two enclosed instruments report slightly different moves of the same stage. The stage is the platform that carries the sample. An interferometer compares light returning from two optical paths. If a mirror on the stage moves, the returned field changes phase. Its detector sees the resulting shift in the interference pattern.'],
      ['Tie the indication to a reference', 'The recorded voltage is an indication. A measurement uses a calibrated relation to turn that indication into a value for a stated quantity. A reference is the agreed comparison that anchors the conversion. Traceability connects the result to a reference through a documented chain of calibrations, each contributing uncertainty.'],
      ['Describe how much the estimate could vary', 'A residual is the signed difference between a recorded value and its prediction. Measurement uncertainty describes how much the values reasonably associated with a result can vary. Standard uncertainty expresses that variation as an estimated standard deviation. A finely divided display can still have an uncertain zero or scale. Compare the results only after checking what both systems measure and how well they do it.'],
    ],
    sources: [source.nistLength, source.fringes],
  }),
  lesson({
    id: 'interferometric-displacement',
    title: 'Use phase to estimate motion',
    summary: 'Convert a Michelson fringe change to mirror displacement and explain its ambiguities.',
    prerequisites: ['metrology-overview', 'coherence-and-interference'],
    concepts: [
      ['One mirror movement changes two legs', 'On a Michelson interferometer diagram, a beam splitter sends light down a test arm and a reference arm. One mirror moves along the test beam. The test light must travel to the mirror and back, so moving it by $x$ changes its physical path by $2x$. For a uniform medium with phase index $n$ and a fixed reference arm, $$\\Delta\\ell=2nx,\\qquad\\phi=4\\pi nx/\\lambda_0.$$ The mirror displacement $x$, optical path change $\\Delta\\ell$ and vacuum wavelength $\\lambda_0$ are in metres. The index $n$ is dimensionless and the phase change $\\phi$ is in radians.'],
      ['Count periods and recover direction', 'A full fringe is a $2\\pi$ phase change. The displacement per full fringe is therefore $\\lambda_0/(2n)$. An intensity samples a cosine, which repeats each fringe and can give the same reading for opposite changes around a bright peak. Quadrature uses a second output displaced by one quarter cycle. The cosine and sine together give the direction of phase rotation when sampled often enough. Phase unwrapping keeps track of full turns as the phase crosses its reporting interval. A missed fringe or a gap in observations can make the inferred motion wrong by a full period.'],
      ['Check the scale and the environment', 'Fringe interpolation estimates a fraction of a period. Sub-fringe resolution describes repeatable detail in a reading. Accuracy also depends on wavelength calibration, air index, and motion along the measured axis. Air index changes with temperature, pressure and humidity. The National Institute of Standards and Technology (NIST) length scale system uses a calibrated vacuum wavelength, air-index correction and a correction for scale expansion.'],
    ],
    example: ['Read a short displacement in the virtual vacuum bench', 'Starting from a bright fringe, the mirror moves 79.1 nm. With $\\lambda_0=632.8$ nm and $n=1$, the optical path changes by 158.2 nm. That is a quarter wave and the phase shift is $\\pi/2$ rad. At 316.4 nm mirror motion, the optical path changes by a full 632.8 nm and the single cosine channel returns to its starting level.'],
    practice: [
      ['A continuous record gives three full fringes and a further quarter fringe in the positive direction at 632.8 nm in vacuum. How far did the mirror move?', 'Each full period is 316.4 nm. The total displacement is $3.25\\times316.4=1028.3$ nm, about 1.03 µm.'],
      ['A single reading is observed at the cosine midpoint. Is the signed displacement from the bright reference known?', 'The reading fits both a quarter and three-quarters of a turn, as well as other full-period offsets. A quadrature channel and continuous phase tracking can resolve these ambiguities under appropriate sampling conditions.'],
    ],
    lab: 'interferometer',
    labPrompt: 'Set the displacement to +79.1 nm, then −79.1 nm. Compare the cosine and sine readings. Move to 316.4 nm to find a full period.',
    check: ['At 632.8 nm in vacuum, what mirror displacement gives one full fringe?', ['158.2 nm', '632.8 nm', '1,265.6 nm', '316.4 nm'], 3, 'The round trip changes by twice the mirror displacement, so one wavelength of path change takes half a wavelength of mirror motion.'],
    equationNotation: { '\\Delta\\ell': 'Change in optical path length in metres.', n: 'Refractive phase index of the fixed medium, dimensionless.', x: 'Mirror displacement along the beam in metres.', '\\phi': 'Change in interferometer phase in radians.', 'λ_0': 'Vacuum wavelength in metres.', N: 'Signed fringe count, including fractional fringes, dimensionless.' },
    sources: [source.nistLength, source.fringes, source.waves],
  }),
  lesson({
    id: 'measurement-evidence',
    title: 'Compare a model with a calibrated observation',
    summary: 'Calculate a residual from published evidence and describe what the uncertainty comparison supports.',
    prerequisites: ['interferometric-displacement', 'detector-noise'],
    concepts: [
      ['Define the same quantity on both sides', 'A laboratory changes its temperature scale and recalibrates. Before comparing old and new scale readings, it predicts the expected change from thermal expansion. A model estimate is calculated from inputs and assumptions. An observation is tied to a specific instrument, procedure and conditions. For the NIST control bar case, both values describe the change after the temperature scale transition and recalibration, rather than the full length of the bar.'],
      ['Use a residual and a stated uncertainty', 'Define the residual as observed minus predicted, so a positive residual means the observation lies higher. A standard uncertainty is an uncertainty expressed as an estimated standard deviation. If measurement and prediction each have independent standard uncertainties on that quantity, add their variances to compare the residual. If the model uncertainty or correlation is missing, state which comparison you could make and what evidence is needed for a more complete one.'],
      ['Look for patterns across repeated checks', 'Repeatability describes variation when you repeat the measurement under the same conditions. Bias is a systematic difference from an appropriate reference. Record zero drift, wavelength calibration, air index, temperature and axis geometry so a residual can be investigated. An Abbe error occurs when the measurement axis is offset from the line of interest and angular motion turns that offset into a length error. Use a control artefact measured over time to track stability.'],
    ],
    example: ['Evidence from the NIST length scale interferometer', 'For steel control bar 6495, Beers and Penzes §3.6.3.2 report a predicted length change of +0.030 µm and a measured change of +0.04 µm with 0.01 µm standard uncertainty. Putting both on the same scale gives a residual of $+0.040-0.030=+0.010$ µm. Its size equals one reported measurement standard uncertainty. This is a comparison with the stated measurement uncertainty only. A fuller consistency test needs the uncertainty of the prediction and any shared inputs. The numbers are published evidence, while our virtual bench settings are teaching inputs.'],
    practice: [
      ['Separate synthetic check. A benchmark predicts 1.20 µm motion and a calibrated bench reads 1.26 µm. Their independent standard uncertainties are 0.03 µm and 0.04 µm. How large is the residual in combined standard uncertainties?', 'The residual is +0.06 µm. The combined standard uncertainty is $\\sqrt{0.03^2+0.04^2}=0.05$ µm. The residual is +1.2 times that uncertainty.'],
      ['Successive reference readings drift together as room temperature changes. Which assumption breaks if you average them as independent noise?', 'The readings share an environmental influence. Repetition alone does not remove the drifting offset. Record temperature or test a reference across the same conditions.'],
    ],
    check: ['A model and a measurement differ by 0.010 µm. Only the measurement’s 0.010 µm standard uncertainty is known. Which statement is supported?', ['The residual equals half a standard uncertainty after rounding.', 'The residual equals one measurement standard uncertainty.', 'The residual equals one combined standard uncertainty.', 'The residual establishes a coverage limit of 0.010 µm.'], 1, 'The reported standard uncertainty describes the measurement. The combined comparison also needs the model uncertainty and dependence information.'],
    relevance: 'For further study, [Build an uncertainty budget](#course/instrumentation-measurement-science/build-an-uncertainty-budget) develops the comparison of standard uncertainties.',
    sources: [source.nistLength, source.fringes],
  }),
  lesson({
    id: 'imaging-and-ranging',
    title: 'Choose between image, time and phase',
    summary: 'Choose an optical measurement method based on the quantity and scale of interest.',
    prerequisites: ['focus-and-resolution', 'laser-families-and-pulses', 'interferometric-displacement', 'measurement-evidence'],
    relevance: 'Further study in [Lidar Engineering & Point Cloud Processing](#course/lidar-engineering-point-cloud-processing/overview) and [Electro-Optical & Infrared Engineering](#course/electro-optical-infrared-engineering/overview).',
    concepts: [
      ['Microscopy asks where neighbouring features are', 'A sample has two close spots. Their images overlap when each point spreads over a disk. For an ideal circular objective, the Rayleigh criterion estimates the lateral separation at which the centre of one disk reaches the first minimum of the other. The numerical aperture of an objective is $\\mathrm{NA}=n\\sin\\theta$, where phase index $n$ is dimensionless and cone half-angle $\\theta$ is measured in radians in the sample medium. The approximate separation is $$d_\\mathrm{R}\\simeq0.61\\lambda_0/\\mathrm{NA}.$$ The lateral separation $d_\\mathrm{R}$ and vacuum wavelength $\\lambda_0$ are in metres. Contrast, aberrations and sampling also matter.'],
      ['Time of flight asks how far a surface is', 'Civilian light detection and ranging (lidar) measures the travel time of a returned light pulse. For a colocated transmitter and receiver with an approximately uniform air path, $$r\\simeq c\\Delta t/2.$$ The range $r$ is in metres, $c$ is the vacuum light speed in m/s, used here to approximate the group speed in air, and $\\Delta t$ is the corrected round-trip time in seconds. Distinguishing adjacent returns also depends on the pulse and receiver shape. A terrain map adds the beam direction and instrument location to those ranges.'],
      ['Phase asks about a small change', 'A calibrated interferometer can resolve a small displacement within a fringe when a reference and phase history are available. Time of flight is useful when there is a resolvable travel delay. Imaging estimates spacing across the scene. Match the method to the quantity before choosing the source.'],
    ],
    example: ['Two scales in two instruments', 'A model microscope at 550 nm with numerical aperture 0.65 has a lateral Rayleigh scale $0.61(550\\,\\mathrm{nm})/0.65=516$ nm, about 0.52 µm. A separate virtual terrain instrument records a calibrated round trip of 40 ns in air. At nearly $3.0\\times10^8$ m/s that is 12 m total path, or 6.0 m range. The two numbers describe different quantities.'],
    practice: [
      ['A virtual terrain instrument observes a corrected 100 ns round-trip time in air. What range is estimated?', 'The approximate round trip is $(3.0\\times10^8\\,\\mathrm{m/s})(100\\times10^{-9}\\,\\mathrm s)=30$ m. The range is 15 m.'],
      ['A microscope changes from numerical aperture 0.65 to 1.30 at fixed wavelength. How does the ideal lateral Rayleigh scale change?', 'The estimate halves. Real performance still depends on the specimen, objective and detector sampling.'],
    ],
    check: ['The task is to track motion smaller than 100 nm of a calibrated stage over time. Which approach directly uses a sub-fringe reading?', ['A phase-tracked interferometer', 'A grating spectrometer alone', 'A terrain pulse delay without a reference', 'A fibre power meter alone'], 0, 'Phase interpolation can estimate motion within a fringe, and phase tracking maintains continuity across periods.'],
    equationNotation: { '\\mathrm{NA}': 'Objective numerical aperture, dimensionless.', n: 'Phase index of the sample medium, dimensionless.', '\\theta': 'Objective collection cone half-angle in radians.', 'd_\\mathrm{R}': 'Ideal lateral Rayleigh separation in metres.', 'λ_0': 'Vacuum wavelength in metres.', r: 'Range to the surface in metres.', c: 'Vacuum light speed in metres per second, used here as an approximation for air.', '\\Delta t': 'Corrected round-trip pulse delay in seconds.' },
    sources: [source.imaging, source.lidar, source.fringes],
  }),
];
