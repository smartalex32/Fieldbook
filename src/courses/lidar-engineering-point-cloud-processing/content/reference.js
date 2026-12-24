import { math } from './lesson.js';

export const glossary = [
  [['Lidar', 'LiDAR'], 'Light detection and ranging. A sensor uses emitted and reflected light to measure distance.'],
  [['Slant range'], 'One-way distance from the sensor to a target along the beam.'],
  [['Time of flight'], 'Time the light takes to follow a path. A pulsed lidar times the trip out and back.'],
  [['Pulse repetition frequency', 'PRF'], 'Number of emitted pulses per second. It is measured in hertz.'],
  [['Unambiguous range'], 'Range interval in which one measured delay or phase identifies one distance under the stated model.'],
  [['FMCW'], 'Frequency-modulated continuous wave. A frequency sweep turns the echo delay into a difference frequency.'],
  [['Beam divergence'], 'Full angle describing how a beam widens with distance.'],
  [['Footprint'], 'Patch illuminated by the beam on a surface.'],
  [['Lambertian'], 'Ideal diffuse surface model whose radiance is uniform by viewing direction and projected intensity follows a cosine.'],
  [['Extinction coefficient'], 'Rate of optical loss per distance due to absorption and scattering.'],
  [['Range walk'], 'Change in estimated arrival time with echo strength when using a fixed threshold.'],
  [['Waveform'], 'Recorded echo amplitude as a function of time.'],
  [['Dead time'], 'Time after a detection in which the receiver cannot register another detection.'],
  [['Return number'], 'Position of a detection in the recorded order of echoes from one pulse.'],
  [['Root-mean-square error', 'RMSE'], 'Square root of the mean squared differences from reference values.'],
  [['Root-mean-square difference', 'RMSD'], 'Square root of the mean squared differences between paired measurements.'],
  [['Nadir'], 'Direction straight down from a platform.'],
  [['Swath'], 'Ground strip covered by a scanning pass.'],
  [['Boresight'], 'Fixed angular orientation of the scanner axes relative to the body axes.'],
  [['Lever arm'], 'Displacement from the trajectory reference origin to the scanner origin, expressed in specified axes.'],
  [['GNSS'], 'Global navigation satellite system. It supplies position and time from satellite signals.'],
  [['IMU'], 'Inertial measurement unit. It measures accelerations and angular rates used in a navigation solution.'],
  [['Point cloud'], 'Collection of sampled positions with optional attributes such as intensity, acquisition time and classification.'],
  [['Coordinate reference system', 'CRS'], 'Definition of how coordinates relate to a spatial reference such as the Earth.'],
  [['Vertical datum'], 'Reference used to assign or compare heights.'],
  [['LAS'], 'ASPRS exchange format for lidar point records and their metadata.'],
  [['LAZ'], 'Losslessly compressed representation of LAS point records.'],
  [['Homogeneous transform'], 'Matrix combining rotation and translation by appending a coordinate to each position vector.'],
  [['Orthometric height'], 'Height relative to the geoid along the local gravity direction.'],
  [['Octree'], 'Spatial hierarchy that splits each cubic volume into eight child volumes.'],
  [['Voxel', 'voxels'], 'Three-dimensional grid cell. A voxel filter keeps a representative of its occupants.'],
  [['Covariance matrix'], 'Matrix describing how coordinates vary alone and together around their means.'],
  [['Surface normal'], 'Unit vector perpendicular to a surface. Local plane fitting leaves a choice of sign.'],
  [['RANSAC'], 'Random sample consensus. It fits candidate models to random subsets and checks which observations agree.'],
  [['ICP'], 'Iterative closest point. It alternates matching nearby points and improving the pose of a source cloud.'],
  [['SLAM'], 'Simultaneous localisation and mapping. It estimates a map and the sensor’s path together.'],
  [['Loop closure'], 'Measurement linking a revisited place to an earlier pose to constrain accumulated mapping drift.'],
  [['SMRF'], 'Simple Morphological Filter. It estimates bare ground using a sampled surface and neighbourhood-scale height tests.'],
  [['DTM'], 'Digital terrain model. It represents the bare-earth surface, including estimated heights between observations.'],
  [['DSM'], 'Digital surface model. It represents upper surfaces such as tree tops, roofs and exposed ground.'],
  [['CHM'], 'Canopy height model. It estimates vegetation height above terrain using aligned surface and terrain models.'],
  [['Breakline'], 'Line constraining how a surface meets an edge or changes slope, such as at a bank.'],
  [['COPC'], 'Cloud Optimized Point Cloud. A LAZ file organised into octree chunks for spatial byte-range reads.'],
  [['Level of detail', 'LOD'], 'Degree of geometric detail represented at a given scale or distance.'],
  [['Screen-space error'], 'Estimated difference between a simplified representation and reference geometry in screen pixels.'],
  [['Level of detection'], 'Magnitude a measured change must exceed under a declared uncertainty model to be flagged.'],
  [['M3C2'], 'Multiscale Model to Model Cloud Comparison. It compares point neighbourhoods along local normals and estimates uncertainty.'],
];

export const reference = {
  sheet: [
    { title: 'Observation chain', text: 'Pulse or phase → range → directed return → timed pose and calibration → map point. Keep frame, datum, units and acquisition time.', lessonId: 'direct-georeferencing' },
    { title: 'Survey evidence', text: 'Check pulse density, spatial coverage, smooth-surface and overlap differences, independent check-point error, and deliverable requirements.', lessonId: 'error-budgets-and-uncertainty' },
    { title: 'Processing audit', text: 'Keep raw input, noise flags and settings. Validate ground on known transects and registration on independent targets.', lessonId: 'ground-filtering' },
    { title: 'Compare like products', text: 'Align coordinate systems and grids, carry the coverage mask, and document registration and spatial uncertainty.', lessonId: 'change-detection-and-uncertainty' },
  ],
  equations: [
    { title: 'Pulsed range', text: math`\(R=c\Delta t/2\), with one-way range in metres, round-trip delay in seconds and light speed in metres per second.`, lessonId: 'pulsed-time-of-flight' },
    { title: 'Phase wrap', text: math`\(R=c\varphi/(4\pi f_m)\) inside a wrap of \(c/(2f_m)\) metres. Use radians and hertz.`, lessonId: 'phase-and-fmcw-ranging' },
    { title: 'Single-pass density', text: math`\(f_p/(Wv)\) in pulses per square metre on flat ground for a constant-speed pass. The swath \(W\) is in metres and speed \(v\) in metres per second.`, lessonId: 'airborne-footprint-and-density' },
    { title: 'Stored position', text: math`\(x=i_x s_x+o_x\), where scale is position units per integer count. The nearest-rounding bound is half the scale.`, lessonId: 'point-records-and-las' },
    { title: 'Vertical scatter', text: math`\(\sigma_z=\sqrt{(\sigma_R\cos\theta)^2+(R\sigma_\theta\sin\theta)^2+\sigma_{\mathrm{GNSS},z}^2}\) in metres for independent errors, small pointing scatter in radians, and flat ground.`, lessonId: 'error-budgets-and-uncertainty' },
    { title: 'Two-epoch threshold', text: math`\(\mathrm{LoD}_{95}=1.96\sqrt{\sigma_1^2+\sigma_2^2}\) in metres under independent, centred normal errors.`, lessonId: 'change-detection-and-uncertainty' },
  ],
};

const range = 'Distance along the beam from the scanner to the surface, in metres.';
const light = 'Speed of light in a vacuum, 299,792,458 metres per second.';
const scan = 'Angle of the beam away from straight down.';
const divergence = 'Full angle by which the beam spreads, in radians.';
const pulseRate = 'Number of pulses sent each second, in hertz.';
const spread = which => `${which} of the three spreads of the points around their centre (an eigenvalue), in square metres.`;

// Greek letters that carry a subscript are typed as letters, because the lookup does not read a command such as \sigma before an underscore.
export const equationNotation = {
  'pulsed-time-of-flight': { R: range, c: light, 'Δt': 'Time from the flash to its echo, there and back, in seconds.', f_p: pulseRate, R_max: 'Farthest distance that cannot be confused with a nearer one, in metres.' },
  'phase-and-fmcw-ranging': { R: range, c: light, 'φ': 'How far the returning wave lags behind, as an angle in radians.', f_m: 'Repeats of the brightness wave each second, in hertz.', f_b: 'Beat, the difference between the outgoing and returning frequencies, in hertz.', B: 'Width of the frequency sweep, in hertz.', S: 'How fast the frequency climbs, in hertz per second.' },
  'light-on-the-way': { R: range, 'γ': divergence, D_f: 'Width of the patch of light on the surface, in metres.', 'α': 'How quickly haze removes light (the extinction coefficient), per metre of path.', P_r: 'Peak power that comes back to the receiver, in watts.', P_t: 'Peak power that the laser sends out, in watts.', 'η': 'Share of the light that gets through the instrument’s own lenses and filters, from 0 to 1.', 'ρ': 'Share of the light that the surface reflects, from 0 to 1.', A_r: 'Area of the receiving lens, in square metres.' },
  'multiple-and-full-waveform-returns': { c: light, 'ΔR': 'Distance between two layers along the beam, in metres.', 'τ': 'Length of the pulse, measured where it is half as strong as its peak, in seconds.' },
  'intensity-and-radiometric-calibration': { I: 'Echo strength as recorded, in the scanner’s own counts.', I_n: 'Echo strength corrected to the reference distance, in the same counts.', R: range, R_ref: 'Reference distance that every echo is corrected to, in metres.' },
  'airborne-footprint-and-density': { R: range, W: 'Width of the scanned strip on the ground, in metres.', H: 'Flying height above the ground, in metres.', 'Θ': 'Full angle of the scan, from one edge of the strip to the other.', 'θ': scan, 'γ': divergence, f_p: pulseRate, f_s: 'Full swings of the mirror, there and back, each second.', v: 'Speed over the ground, in metres per second.' },
  'direct-georeferencing': {
    x_m: 'Position of the return on the map, in metres.', x_GNSS: 'Position of the aircraft’s reference point on the map, in metres.',
    R_b: 'Turn from the aircraft’s axes (b, for body) to the map’s axes (m).', m: 'The map’s axes, which this turn leads to.',
    R_s: 'Turn from the scanner’s axes (s) to the aircraft’s axes (b).', b: 'The aircraft’s own axes (b, for body), which this turn leads to.',
    r_s: 'Position of the return as seen from the scanner, in metres.', a_b: 'Lever arm, the offset from the reference point to the scanner, in the aircraft’s axes, in metres.',
  },
  'boresight-and-strip-adjustment': { R: range, 'θ': scan, 'δ': 'Roll error left in the scanner’s mounting angle, in radians. Its sign gives the direction.', 'Δz': 'Height error of the point, in metres. Positive is too high.' },
  'error-budgets-and-uncertainty': { R: range, 'θ': scan, 'σ_θ': 'Usual size of the pointing error (one standard deviation), in radians.', 'σ_R': 'Usual size of the range error (one standard deviation), in metres.', 'σ_z': 'Usual size of the total height error (one standard deviation), in metres.', 'σ_GNSS,z': 'Usual size of the height error in the satellite position (one standard deviation), in metres.' },
  'point-records-and-las': { x: 'Real coordinate of the point.', i_x: 'Whole number stored in the file.', s_x: 'Size of one step, the scale stored in the file header.', o_x: 'Starting value, the offset stored in the file header.' },
  'frames-and-rigid-transforms': { p_m: 'Position of the point in the map’s axes, in metres.', p_s: 'Position of the same point in the scanner’s axes, in metres.', R: 'Rotation matrix, the table of numbers that turns the point.', t: 'Shift applied after the turn, in metres.', T: 'The 4 × 4 table that holds the turn and the shift together.', h: 'Height above the ellipsoid, in metres.', H_o: 'Height above the geoid, close to sea level, in metres.', N: 'Height of the geoid above the ellipsoid, in metres.' },
  'normals-and-local-geometry': { 'λ_1': spread('Largest'), 'λ_2': spread('Middle'), 'λ_3': spread('Smallest') },
  'segmentation-and-classification': { p: 'Chance you want of picking at least one sample made only of good points, from 0 to 1.', w: 'Share of the points that belong to the surface, from 0 to 1.', s: 'Number of points picked in each try.' },
  'tiling-lod-and-web-rendering': { e_p: 'Size of the error on the screen, in pixels.', e_g: 'Size of the tile’s error on the ground, in metres.', H_p: 'Height of the picture on the screen, in pixels.', d: 'Distance from the viewer to the tile, in metres.', 'Φ': 'Angle of the view from top to bottom.' },
  'coasts-and-bathymetry': { c: light, n: 'Refractive index of the water, which says how many times slower light travels there.', 'Δt_w': 'Time the light spends in the water, down and back, in seconds.', 'θ_a': 'Angle of the beam in the air, measured from a line square to the surface.', 'θ_w': 'Angle of the beam in the water, measured from a line square to the surface.' },
  'change-detection-and-uncertainty': { LoD_95: 'Smallest height change that counts as real at 95% confidence, in metres.', 'σ_1': 'Usual size of the height error in the first survey (one standard deviation), in metres.', 'σ_2': 'Usual size of the height error in the second survey (one standard deviation), in metres.' },
};
