const math = String.raw;

export const glossary = [
  [['Acoustic pressure'], 'The change in fluid pressure around its local steady value as sound passes.'],
  [['Particle velocity'], 'The local oscillating velocity of fluid driven by a sound wave.'],
  [['Characteristic impedance', 'Rayl'], 'Density times sound speed. In a single travelling plane wave, impedance is the ratio of pressure to particle velocity. The rayl is one pascal-second per metre.'],
  [['Intensity'], 'Average acoustic power crossing a unit area. It is measured in watts per square metre.'],
  [['Plane wave'], 'A wave whose equal-phase surfaces are planes.'],
  [['Wavelength'], 'Distance between consecutive points at the same phase in a wave.'],
  [['Phase', 'Wavenumber'], 'Phase is position in a cycle. Wavenumber is the change of phase per unit distance, usually in radians per metre.'],
  [['Decibel', 'dB'], 'A logarithmic expression of a ratio. Use ten times the base-10 logarithm for power and twenty times for pressure ratios at the same impedance.'],
  [['Root-mean-square', 'RMS'], 'The square root of the mean of squared values, a measure of amplitude for a varying signal.'],
  [['Sound pressure level'], 'Twenty times the base-10 logarithm of root-mean-square pressure divided by the stated reference pressure. The underwater reference is 1 µPa.'],
  [['Source level', 'SL'], 'Directional source emission described by the equivalent far-field pressure–distance factor, in dB re 1 µPa·m.'],
  [['Conductivity, temperature and depth', 'CTD'], 'An instrument that measures conductivity, temperature and pressure to build a water-column profile.'],
  [['Sound speed profile', 'sound-speed profile'], 'Sound speed as a function of depth at a location and time.'],
  [['Thermocline', 'Halocline'], 'Layers in which temperature or salinity, respectively, changes rapidly with depth.'],
  [['Harmonic mean'], 'A mean formed from reciprocal values. A travel-time average of speeds weights their reciprocals by the layer thicknesses.'],
  [['Grazing angle'], 'Angle of an acoustic ray measured relative to horizontal in a horizontally layered medium.'],
  [['Ray parameter'], 'The cosine of the grazing angle divided by speed, conserved through horizontally layered water by Snell’s law.'],
  [['Turning point'], 'A depth where a ray reaches horizontal and bends back toward slower water.'],
  [['Surface duct', 'Deep sound channel', 'SOFAR'], 'Regions that can confine shallow-angle rays near the surface or around a deeper speed minimum. SOFAR stands for sound fixing and ranging.'],
  [['Shadow zone'], 'A region that receives few or no direct rays for the modelled source and environment.'],
  [['Spreading'], 'Reduction in intensity as sound energy spreads over a larger area.'],
  [['Absorption'], 'Conversion of acoustic energy into heat along the propagation path.'],
  [['Transmission loss', 'TL'], 'Decrease in acoustic level along a path, including geometric spreading and other effects such as absorption.'],
  [['Backscatter'], 'Sound scattered back toward the receiver. A quantitative strength must state its reference and area or volume convention.'],
  [['Reverberation'], 'Overlapping scattered echoes of a transmitted sound.'],
  [['Hydrophone'], 'A receiver that responds to acoustic pressure in water.'],
  [['Transducer', 'Piezoelectric'], 'A transducer converts between electrical and mechanical signals. A piezoelectric material strains with applied voltage and produces charge when stressed.'],
  [['Beamforming', 'Array'], 'Beamforming applies delays or weights to signals from a group of elements to shape directional response.'],
  [['Side lobe', 'Shading'], 'A side lobe is an off-axis peak in beam response. Shading changes element weights to manage side lobes and main-lobe width.'],
  [['Directivity index', 'DI'], 'The decibel advantage of directional reception for an on-axis signal against ideal diffuse noise, compared with omnidirectional reception.'],
  [['Target strength', 'TS'], 'A decibel measure of a compact object’s ability to scatter sound back toward the sonar under a stated reference convention.'],
  [['Signal excess', 'SE'], 'Received signal level minus effective interference level and the required detection margin.'],
  [['Matched filter'], 'A filter that looks for a known signal shape by comparing the recording with a shifted replica.'],
  [['Range resolution'], 'The separation along range needed for two returns to be distinguishable.'],
  [['Spectrogram'], 'A display of successive short-window spectra, showing frequency content through time.'],
  [['Doppler shift'], 'A frequency change caused by relative motion along a propagation path.'],
  [['Multipath'], 'Reception of a sound signal by more than one propagation path.'],
  [['Swath', 'Nadir'], 'A swath is the strip observed across a survey line. Nadir is the direction straight below the observing head.'],
  [['Side-scan'], 'A sonar that forms a seabed image from return strength on the two sides of its track.'],
  [['Slant range', 'Ground range'], 'Slant range follows the line from the instrument to the point. Ground range is their horizontal separation on a projected seabed section.'],
  [['Acoustic Doppler current profiler', 'ADCP'], 'Instrument that estimates velocity in depth cells from Doppler shifts along several acoustic beams.'],
  [['Error velocity'], 'The difference between vertical velocities inferred from separate opposing beam pairs.'],
  [['Long-baseline', 'LBL'], 'Acoustic positioning from ranges to widely separated beacons.'],
  [['Ultra-short-baseline', 'USBL'], 'Acoustic positioning by range and direction measured with a compact array.'],
  [['Doppler velocity log', 'DVL'], 'An instrument that estimates platform velocity from Doppler returns, for example against the seabed.'],
  [['Chart datum'], 'The fixed vertical reference for charted depths.'],
  [['Heave', 'Squat'], 'Heave is vertical vessel motion. Squat is a speed-related change in vessel sinkage and trim.'],
  [['Patch test'], 'Survey passes over suitable geometry used to estimate sonar alignment and timing offsets.'],
  [['Total propagated uncertainty', 'TPU'], 'Uncertainty carried through measurements and corrections to a sounding’s final position.'],
  [['Total vertical uncertainty', 'TVU'], 'Vertical component of sounding uncertainty at a stated confidence level.'],
  [['Total horizontal uncertainty', 'THU'], 'Horizontal component of sounding uncertainty at a stated confidence level.'],
  [['Crossline'], 'A survey line crossing the main lines to check consistency between passes.'],
  [['Bathymetry', 'bathymetric'], 'The measurement or mapped representation of water depth.'],
  [['Passive acoustic monitoring'], 'Recording sound over time to study sources or the acoustic environment without transmitting a measurement pulse.'],
  [['Echo integration'], 'Combining linear backscatter measurements over sampled volumes to estimate an aggregate quantity such as fish density.'],
];

export const reference = {
  sheet: [
    { title: 'Acoustic references', text: 'Use dB re 1 µPa for underwater pressure level and dB re 1 µPa·m for source level. Carry frequency band and averaging interval with the measurement.', lessonId: 'underwater-decibels' },
    { title: 'Angles and depth', text: 'Depth increases downward. Grazing angle is from horizontal. Multibeam beam angle is from vertical, positive to starboard in the cross section. Current bearings are clockwise from north and indicate where flow goes.', lessonId: 'refraction-through-layers' },
    { title: 'Correct timing and frame', text: 'Carry the time convention, sensor offsets, attitude, sound-speed cast, water level and chart datum with each reconstructed set of soundings.', lessonId: 'reducing-soundings-to-a-datum' },
    { title: 'Evidence for a survey order', text: 'Include the standard edition, both uncertainty components, searches for specified features, coverage, metadata and independent quality checks.', lessonId: 'uncertainty-and-survey-standards' },
  ],
  equations: [
    { title: 'Wave and intensity', text: math`\(Z=\rho c,\ I=p_{\mathrm{rms}}^2/Z,\ \lambda=c/f\). For a travelling plane wave, density is in kg/m³, speed in m/s, pressure in Pa, intensity in W/m² and wavelength in m.`, lessonId: 'pressure-and-particle-motion' },
    { title: 'Pressure level', text: math`\(L_p=20\log_{10}(p_{\mathrm{rms}}/p_0)\). For water use \(p_0=1\,\mu\mathrm{Pa}\).`, lessonId: 'underwater-decibels' },
    { title: 'Vertical travel time and layer angles', text: math`\(c_{\mathrm{eff}}=\sum h_i/\sum(h_i/c_i)\). Use layer thickness in metres and speed in m/s. For a slant ray in horizontal layers, \(\cos\theta/c=\sin\phi/c\) is constant with grazing angle \(\theta\) and angle from vertical \(\phi\).`, lessonId: 'refraction-through-layers' },
    { title: 'Normal reflection', text: math`\(\mathcal{R}=(Z_2-Z_1)/(Z_2+Z_1)\). With lossless fluids at normal incidence, reflected power fraction is \(|\mathcal{R}|^2\).`, lessonId: 'reflection-and-transmission' },
    { title: 'One-way loss', text: math`\(TL=20\log_{10}(r/(1\,\mathrm{m}))+\alpha r/(1000\,\mathrm{m/km})\) for spherical spreading and uniform absorption. Range is in m and absorption coefficient in dB/km.`, lessonId: 'spreading-and-absorption' },
    { title: 'Active echo excess', text: math`\(SE=SL-2TL+TS-(NL-DI)-DT\). Use reciprocal paths, noise-limited reception and a common receiver bandwidth. Passive reception uses a single \(TL\) with no \(TS\).`, lessonId: 'passive-and-active-sonar-equations' },
    { title: 'Echo range and range resolution', text: math`\(r=ct/2\) with time in seconds and speed in m/s. Resolution is \(c\tau/2\) for an unmodulated pulse of duration \(\tau\) or about \(c/(2B)\) for a pulse compressed over \(B\) hertz.`, lessonId: 'echo-timing-and-range-resolution' },
    { title: 'Spectrogram bins', text: math`\(\Delta f=f_s/N\). A window of \(N\) samples at \(f_s\) samples per second lasts \(N/f_s\) seconds. A longer window gives smaller bins and less precise event times.`, lessonId: 'spectra-spectrograms-and-filters' },
    { title: 'Monostatic Doppler', text: math`\(\Delta f\approx 2vf_0/c\), with frequencies in hertz and positive \(v\) for closing. The approximation assumes speed small relative to sound speed.`, lessonId: 'correlation-doppler-and-multipath' },
    { title: 'Swath projection', text: math`\(x=r\sin\phi,\ z=r\cos\phi\) for a straight slant path \(r\) metres long at angle \(\phi\) from vertical. The cross-track offset \(x\) and depth below the head \(z\) are in metres.`, lessonId: 'multibeam-swath-geometry' },
    { title: 'Side-scan shadow', text: math`\(h=HL_s/x_e\) gives estimated protrusion in metres, using altitude \(H\), ground shadow length \(L_s\) and ground range to the shadow end \(x_e\) in metres. This assumes a flat bed and straight rays.`, lessonId: 'side-scan-imaging-and-backscatter' },
    { title: 'Opposing current beams', text: math`\(u=(b_1-b_2)/(2\sin\phi),\ w=(b_1+b_2)/(2\cos\phi)\). Velocities are in m/s. Radial beam speeds are positive away from the head, and the inferred components are eastward and downward. Tilt \(\phi\) is measured from vertical.`, lessonId: 'adcp-current-profiling' },
    { title: 'Reduced depth', text: math`\(d=d_m+D+q-h-\eta\). All terms are lengths in metres. Add head draft and squat, subtract upward heave and water level above chart datum.`, lessonId: 'reducing-soundings-to-a-datum' },
    { title: '95% vertical uncertainty and allowance', text: math`\(TVU_{95}=1.96\sqrt{\sum_i\sigma_i^2}\) under the independent normal model. IHO S-44 Edition 6.2.0 gives \(TVU_{\max}=\sqrt{a^2+(bd)^2}\) with reduced depth \(d\) and \(a\) in metres.`, lessonId: 'uncertainty-and-survey-standards' },
  ],
};

const c = 'Sound speed in metres per second.';
const range = 'One-way slant range in metres.';
const angle = 'Beam angle measured from vertical.';
const frequency = 'Frequency in hertz.';
const speed = 'Closing radial speed in metres per second.';
const grazing = 'Grazing angle measured from horizontal.';
const powerRatio = 'Dimensionless ratio of reflected to incident acoustic pressure.';

export const equationNotation = {
  'pressure-and-particle-motion': {
    Z: 'Characteristic impedance in rayls.', 'ρ': 'Fluid density in kilograms per cubic metre.', c,
    p: 'Acoustic pressure in pascals.', u: 'Particle velocity in metres per second.',
    I: 'Time-averaged acoustic intensity in watts per square metre.',
    p_rms: 'Root-mean-square acoustic pressure in pascals.', A: 'Cross-sectional area in square metres.', P: 'Power in watts.',
  },
  'frequency-wavelength-and-phase': {
    'λ': 'Wavelength in metres.', c, f: frequency, T_p: 'Period in seconds.',
    k: 'Wavenumber in radians per metre.', x: 'Separation along the travelling wave in metres.',
  },
  'underwater-decibels': {
    L_p: 'Sound pressure level in decibels.', p_rms: 'Root-mean-square pressure.',
    p_0: 'Reference pressure. Use 1 µPa for underwater pressure levels.',
  },
  'temperature-salinity-and-sound-speed': {
    T: 'Temperature in degrees Celsius.', S: 'Numerical salinity input.', z: 'Depth below the surface in metres.',
    c, c_eff: 'Effective vertical sound speed in metres per second.', h_i: 'Thickness of layer i in metres.', c_i: 'Speed of layer i in metres per second.',
  },
  'refraction-through-layers': { 'θ': grazing, 'φ': angle, c, h: 'Vertical thickness of the layer in metres.' },
  'ducts-channels-and-shadow-zones': { c },
  'reflection-and-transmission': {
    R: powerRatio, '\\mathcal{R}': powerRatio, Z_1: 'Impedance of the incident fluid in rayls.', Z_2: 'Impedance of the other fluid in rayls.',
    'θ_c': 'Critical grazing angle.', c_1: 'Speed in the incident fluid.', c_2: 'Speed in the other fluid.',
  },
  'spreading-and-absorption': { r: range, H: 'Transition range in metres.', 'α': 'Absorption coefficient in decibels per kilometre.' },
  'transducers-hydrophones-and-calibration': { M: 'Receive sensitivity in volts per micropascal.' },
  'beams-and-arrays': { 'β': 'Full half-power angular width.', 'λ': 'Wavelength in metres.', L: 'Line aperture length in metres.', z: 'Depth below transducer in metres.' },
  'passive-and-active-sonar-equations': {
    SL: 'Source level in dB re 1 µPa·m.', TL: 'One-way transmission loss in decibels.', RL: 'Received level in dB re 1 µPa.',
    TS: 'Echo strength in decibels under a stated scattering convention.', NL: 'In-band noise level in dB re 1 µPa.',
    DI: 'Directivity index in decibels.', DT: 'Required detection margin in decibels.', SE: 'Signal excess in decibels.',
  },
  'echo-timing-and-range-resolution': { t: 'Two-way time in seconds.', c, r: range, 'Δr': 'Range resolution in metres.', 'τ': 'Pulse length in seconds.', B: 'Bandwidth in hertz.' },
  'spectra-spectrograms-and-filters': { f_s: 'Sampling rate in hertz.', N: 'Number of samples in a window.', 'Δf': 'Spectral bin spacing in hertz.' },
  'correlation-doppler-and-multipath': { v: speed, f_0: 'Emitted frequency in hertz.', f_r: 'Received frequency in hertz.', 'Δf': 'Doppler frequency shift in hertz.', c },
  'multibeam-swath-geometry': { r: range, 'φ': angle, 'φ_max': 'Magnitude of the outer beam angle from vertical.', x: 'Cross-track offset in metres.', z: 'Depth below the head in metres.', W: 'Swath width in metres.' },
  'side-scan-imaging-and-backscatter': { r: range, H: 'Towfish altitude above the bed in metres.', x: 'Ground range in metres.', L_s: 'Ground shadow length in metres.', x_e: 'Ground range to shadow end in metres.', h: 'Estimated object height above bed in metres.' },
  'adcp-current-profiling': { 'φ': angle, b_1: 'East-facing radial speed away from the head in m/s.', b_2: 'West-facing radial speed away from the head in m/s.', u: 'Eastward current speed in m/s.', w: 'Downward current speed in m/s.' },
  'acoustic-positioning': { 'σ_θ': 'Angular standard uncertainty in radians.', r: range },
  'reducing-soundings-to-a-datum': {
    d: 'Depth below chart datum in metres.', d_m: 'Reconstructed depth below the head in metres.', D: 'Static draft in metres.',
    q: 'Dynamic draft correction in metres.', h: 'Heave in metres, positive when the head rises.', 'η': 'Water level in metres above chart datum.',
  },
  'uncertainty-and-survey-standards': {
    'σ_i': 'Vertical contribution from component i at one standard deviation in metres.', 'σ_z': 'Combined standard uncertainty in metres.',
    TVU_max: 'S-44 vertical allowance at 95% confidence in metres.', d: 'Reduced depth in metres.',
    a: 'Fixed component of the allowance in metres.', b: 'Dimensionless depth factor.',
  },
};
