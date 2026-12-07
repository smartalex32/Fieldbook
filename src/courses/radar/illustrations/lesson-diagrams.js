// Comparisons use one labeled row per case. Sequences show the order of a
// measurement or evidence path. Both are schematic unless labeled with units.
export const lessonDiagrams = {
  'what-travels-in-a-radio-wave': {
    title: 'Wavelength spans two neighbouring crests',
    caption: 'This snapshot shows the electric field at one instant along a line. The bracket spans one full repetition in space. At a fixed point, successive crests instead mark repetitions in time.',
    drawing: 'one-wavelength',
  },
  'where-an-antenna-looks': {
    title: 'One angle covers a wider patch farther away',
    caption: 'The two sloping lines mark the same angular width at both distances. The vertical sections show the growing width in metres. The lines mark a chosen sensitivity level within a beam whose response falls gradually.',
    drawing: 'beam-footprints',
  },
  'inside-a-radar-radio': {
    title: 'Electrical and radio signals meet at the antenna',
    caption: 'Read each row from left to right. On the way out, an electrical signal drives the antenna. On the way back, the receiving antenna supplies a weak electrical signal to the receiver.',
    rows: [['Outgoing', 'Transmitter', 'Antenna → wave'], ['Returning', 'Wave → antenna', 'Receiver']],
  },
  'what-is-a-radar-track': {
    title: 'A track predicts between measured positions',
    caption: 'The two early dots are observed positions at different times. Extending their motion gives the dashed prediction. A new observation at the last time falls below it. The difference provides information for the next track update.',
    drawing: 'track-prediction',
  },
  'what-a-traffic-display-knows': {
    title: 'A position mark and its label have different origins',
    caption: 'A primary radar can estimate position from a reflected signal. A coded transponder reply can supply an identifying code. A traffic system may associate these observations on one screen.',
    rows: [['Reflected wave', 'Echo return', 'Position'], ['Coded reply', 'Transponder', 'Reported code']],
  },
  'what-a-buried-boundary-returns': {
    title: 'The same echo time can correspond to different depths',
    caption: 'Both cases assume one uniform layer and a straight trip down to a boundary and back. In the same time, the wave moving through faster material travels farther in each direction.',
    rows: [['Faster wave', 'Same delay', 'Deeper boundary'], ['Slower wave', 'Same delay', 'Shallower boundary']],
  },
  'pulse-echo': {
    title: 'Sample spacing and echo width are different scales',
    caption: 'The sampled points occupy a fine range grid. A wide uncompressed echo spans several points, so closely spaced reflectors can overlap even when the display bins are small.',
    drawing: 'sample-spacing',
  },
  'iq-phasors-spectra': {
    title: 'Four rotating samples produce a peak at +250 Hz',
    caption: 'Each bin is a candidate rotation. The four samples align in the +250 Hz bin and cancel in the other three bins shown. Zero-padding would insert more grid points without adding measurements.',
    drawing: 'four-sample-spectrum',
  },
  'sampling-pulse-compression': {
    title: 'Matched filtering trades a long pulse for a narrow delay response',
    caption: 'Before processing, the received chirp occupies a long time interval. The matched filter concentrates the response around the best alignment. The smaller peaks beside it are range sidelobes.',
    drawing: 'compression',
  },
  'radar-history-and-bands': {
    title: 'Same aperture, different wavelength',
    caption: 'At 3 GHz the wavelength is about 10 cm. At 10 GHz it is about 3 cm. With the same aperture and illumination, the second beam is narrower. Neither carrier states the transmitted bandwidth.',
    rows: [['3 GHz carrier', '10 cm wavelength', 'Wider beam'], ['10 GHz carrier', '3 cm wavelength', 'Narrower beam']],
  },
  'waves-polarization-farfield': {
    title: 'A receive feed measures a field projection',
    caption: 'Aligned ideal linear feeds couple full power. A 60° rotation halves the received field amplitude, so the coupled power falls to one quarter.',
    rows: [['0° rotation', 'Full field', 'Full power'], ['60° rotation', 'Half field', 'Quarter power']],
  },
  'multipath-terrain-weather': {
    title: 'Two routes to one receiver',
    caption: 'A direct field and a water-reflected field reach the same receiver. Their phases set whether the sum reinforces or fades. A tide or change of observation height can change the phase difference.',
    drawing: 'reflection',
  },
  'decibels-model-ledgers': {
    title: 'A gain ledger and a noise sum use different rules',
    caption: 'Apply gain and attenuation to one signal by adding decibels. Sum independent signals in linear power before converting back to a logarithmic level.',
    rows: [['One signal', 'Apply gains in dB', 'New level'], ['Two sources', 'Sum milliwatts', 'Convert to dBm']],
  },
  'civilian-antenna-families': {
    title: 'A narrow elevation beam samples a thinner layer',
    caption: 'At the same distance, the broader fan illuminates more of the vertical column. A narrow beam can separate layers more readily, while a fan covers more elevation per pointing.',
    drawing: 'beam-width',
  },
  'phased-arrays-scanning': {
    title: 'Narrower beams divide the scan into more positions',
    caption: 'Each square marks a pointing slot in a fixed sector. Halve beamwidth and pointing spacing in both dimensions and the idealized slot count rises from four to sixteen.',
    drawing: 'scan-grid',
  },
  'transmitters-tr-isolation': {
    title: 'The receiver needs time to recover after transmission',
    caption: 'A shared antenna sends the pulse first. The receiver remains blanked for the protection interval. A nearby echo inside that interval has reduced or unavailable coverage.',
    stages: [['Transmit', 'RF pulse'], ['Recover', 'Receiver blanked'], ['Listen', 'Full sensitivity']],
  },
  'rf-transmitter-families': {
    title: 'Timing and phase are separate transmitter references',
    caption: 'Both pulse trains can start at the right instants. Only the phase-referenced sequence preserves the relationship the receiver needs for coherent Doppler processing.',
    rows: [['Locked TX', 'Timed pulses', 'Phase known'], ['Free-running TX', 'Timed pulses', 'Phase changes']],
  },
  'rf-subassemblies': {
    title: 'A directional coupler samples two traveling waves',
    caption: 'An incident wave travels toward the load, and a mismatch returns part of it. Separate sample ports allow the two directions to be measured at a defined plane.',
    rows: [['Forward wave', 'Toward load', 'Forward port'], ['Reflected wave', 'Toward source', 'Reverse port']],
  },
  'receiver-noise-calibration': {
    title: 'Loss before the first amplifier affects every later stage',
    caption: 'A feed loss both attenuates the echo and adds thermal noise before amplification. A high-gain low-noise amplifier limits the effect of mixer noise farther down the chain.',
    stages: [['Feed', 'Passive loss'], ['LNA', 'First gain'], ['Mixer', 'Later noise']],
  },
  'receiver-architectures': {
    title: 'Two inputs can share one mixer output',
    caption: 'At a 100 MHz local oscillator, 90 MHz and 110 MHz both give a 10 MHz difference. A preselector or image-reject receiver distinguishes these inputs before the image is lost.',
    rows: [['90 MHz input', '100 MHz LO', '10 MHz IF'], ['110 MHz input', '100 MHz LO', '10 MHz IF']],
  },
  'radar-bench-measurement': {
    title: 'A reference plane locates the measurement',
    caption: 'A network analyzer at its connector measures the cable and the device together. Calibrating at the device connector removes the modeled cable contribution from the comparison.',
    stages: [['Analyzer', 'Instrument port'], ['Fixture', 'Cable and adapters'], ['Device', 'Calibrated plane']],
  },
  'radar-principle-families': {
    title: 'Waveform structure determines what the receiver can measure',
    caption: 'Pulse timing, continuous-wave frequency shift and FMCW beat frequency each use a different observable. A stationary reflector supplies no Doppler beat to a single-frequency CW receiver.',
    rows: [['Pulsed', 'Pulse delay', 'Range'], ['Single-tone CW', 'Doppler shift', 'Radial motion'], ['FMCW', 'Beat frequency', 'Delay and motion']],
  },
  'pulsed-coverage-and-revisit': {
    title: 'A repeated receive window has a blind start',
    caption: 'The receiver is unavailable during transmit and recovery. A delayed echo can also cross into the next receive interval and be assigned an apparently short delay.',
    drawing: 'blanking',
  },
  'radar-plot-processing': {
    title: 'One echo may occupy several neighboring detection bins',
    caption: 'Threshold crossings identify neighboring cells. Consolidation reports a single plot, carrying an estimated location and the timestamp of the measurement.',
    stages: [['Samples', 'Neighboring bins'], ['Detections', 'Threshold passed'], ['Plot', 'Centroid and time']],
  },
  'clutter-statistics-attribution': {
    title: 'Two backgrounds can have the same mean and different tails',
    caption: 'A few bright spikes may dominate false alarms even when the mean remains unchanged. Estimate both the chance of a large return and its correlation with nearby or successive cells.',
    drawing: 'clutter',
  },
  'frequency-diversity': {
    title: 'Changing frequency changes the relative path phase',
    caption: 'The path-length difference stays fixed. A different wavelength changes its phase in cycles, so a second look can move out of a null. Closely spaced frequencies can still share a fade.',
    rows: [['First look', 'Opposite phases', 'Deep fade'], ['Second look', 'New phase offset', 'Different sum']],
  },
  'detection-models-and-clutter-edges': {
    title: 'A clutter edge changes which training cells are representative',
    caption: 'At an abrupt land–water boundary, a training window can include cells from both sides. A mixed estimate can be too high for a low-background test cell or too low for a high-background cell.',
    drawing: 'clutter-edge',
  },
  'gating-association-lifecycle': {
    title: 'An innovation gate is wider along the less certain axis',
    caption: 'Two equal-length residuals can lead to different gate decisions. The predicted location and measurement covariance determine the ellipse. Eligible plots still need to be associated with a track.',
    drawing: 'gate',
  },
  'estimation-accuracy-and-models': {
    title: 'Repeatability, bias and resolution answer different questions',
    caption: 'A tight cluster of estimates can sit far from surveyed truth. Resolution concerns whether two reflectors can be separated, while accuracy concerns the location of the estimated return.',
    drawing: 'bias',
  },
  'radar-display-formats': {
    title: 'The same echo becomes a different mark in each display',
    caption: 'A range trace can show delays and amplitudes. A plan view needs bearing and a horizontal position. A height view requires the elevation information that a plan view collapses.',
    rows: [['A-scope', 'Slant range', 'Amplitude'], ['Plan view', 'Bearing', 'Horizontal range'], ['Height view', 'Ground range', 'Height']],
  },
  'digital-beamforming-adaptive': {
    title: 'A spatial null can be close to a useful beam',
    caption: 'The solid trace is an illustrative steered response. Constraining the response toward a nearby interferer reshapes the beam and can reduce gain in the useful direction.',
    drawing: 'null',
  },
  'mimo-virtual-apertures': {
    title: 'Transmit locations shift copies of the receive array',
    caption: 'Receive channels are spaced by half a wavelength. The two transmit offsets create separate copies in the sum coarray. Compare a contiguous half-wavelength layout with a layout that skips two positions.',
    drawing: 'coarray',
  },
  'rf-coexistence-assurance': {
    title: 'Interference can affect the analog receiver and the detector',
    caption: 'In-band interference reduces the available SINR in a linear receiver. Sufficient energy can also overload an analog stage. Record degraded output and avoid assigning fresh observations to invalid dwells.',
    stages: [['Ingress', 'Extra RF energy'], ['Receiver', 'SINR or overload'], ['Product', 'Validity and age']],
  },
  'requirements-trade-budgets': {
    title: 'An improved link has to pass the visibility requirement',
    caption: 'A link-budget improvement raises the point-target thermal limit. A hard horizon cap can still prevent the two conditions from being satisfied at the required distance.',
    drawing: 'coverage',
  },
  'interfaces-lifecycle-safety': {
    title: 'Declare where RF, time and commands cross an interface',
    caption: 'A level measurement needs a reference plane. An observation timestamp needs a named clock. A command needs a defined acknowledgment. Changes to any interface call for targeted verification.',
    rows: [['RF path', 'Reference plane', 'Level and loss'], ['Timing path', 'Clock reference', 'Offset and drift'], ['Control path', 'Command contract', 'Acknowledgment']],
  },
  'pipeline-testing-hmi': {
    title: 'A predicted track carries the age of its last observation',
    caption: 'Solid points mark observations. After the last point the track can propagate, but its most recent observation stays at the same time and the display should make that age visible.',
    drawing: 'coasting',
  },
  'uncertainty-discrepancy-hil': {
    title: 'Three test levels answer different uncertainty questions',
    caption: 'A seeded replay checks digital behavior. A calibrated bench measures hardware at a reference plane. Hardware-in-the-loop exposes interactions that either test by itself can miss.',
    stages: [['Replay', 'Digital checks'], ['Bench', 'Hardware offsets'], ['HIL', 'Interactions']],
  },
  'research-claims-reproduction': {
    title: 'A headline claim needs a reproducible comparison',
    caption: 'Record the operating point and baseline before changing the method. Reproduce the documented conditions, then state which results matched and what evidence remains unavailable.',
    stages: [['Claim', 'Metric and context'], ['Replay', 'Same conditions'], ['Report', 'Match or gap']],
  },
  'ablations-scientific-reporting': {
    title: 'Change one component and keep the evaluation scene fixed',
    caption: 'These two conceptual rows isolate a filter substitution. If the detector or tracker also changes, the experiment can no longer attribute the full score difference to the filter alone.',
    rows: [['Baseline filter', 'Same detector', 'Same tracker'], ['Revised filter', 'Same detector', 'Same tracker']],
  },
  'capstone-echo-chain': {
    title: 'Known truth follows a separate path from measured echoes',
    caption: 'The modeled radar processes only synthetic samples. The original injected positions and velocities are supplied separately to scoring so a processing error can show up as a discrepancy.',
    rows: [['Signal path', 'Echo samples', 'Range–Doppler bins'], ['Scoring path', 'Injected truth', 'Compare with bins']],
  },
  'capstone-acceptance-review': {
    title: 'An acceptance review evaluates every hard requirement',
    caption: 'This example passes detection and display age while missing valid coverage. Any failed hard gate places the result on hold, even if the other measures leave margin.',
    rows: [['Detection', '93%', 'Pass'], ['Display age', '92 ms', 'Pass'], ['Valid coverage', '92% of 95% required', 'Hold']],
  },
  'civil-radar-landscape': {
    title: 'A point and a volume occupy the beam differently',
    caption: 'At greater range the beam encloses more scatterers from uniform rain. An isolated point reflector does not gain scattering area as the footprint grows.',
    drawing: 'volume',
  },
  'wind-profilers-scatterometers': {
    title: 'Vertical and tilted looks sample different wind projections',
    caption: 'The vertical beam measures the up–down component. A tilted look includes horizontal motion. Multiple directions are needed to recover the wind vector under a common-volume assumption.',
    drawing: 'wind',
  },
  'air-traffic-surveillance': {
    title: 'Primary echoes and cooperative reports have different origins',
    caption: 'A primary reflection is a radar measurement. A transponder replies to interrogation, while ADS-B broadcasts an onboard estimate. A fused display can retain the source and age of each observation.',
    rows: [['Primary', 'Reflected pulse', 'Measured position'], ['SSR', 'Transponder reply', 'Range and identity'], ['ADS-B', 'Position broadcast', 'Reported state']],
  },
  'marine-navigation-radar': {
    title: 'A higher reflector can be visible beyond a lower one',
    caption: 'At the same distance from the bridge antenna, a taller reflector can clear the effective horizon while a low return is hidden. A horizon estimate alone is only a first coverage check.',
    drawing: 'marine-horizon',
  },
  'automotive-industrial': {
    title: 'The same beat-frequency principle measures traffic and fill level',
    caption: 'A traffic sensor follows changes across repeated chirps. A tank sensor finds the surface below a fixed roof-mounted antenna. The installation determines what other echoes can share the measurement.',
    rows: [['Roadside', 'Vehicle echoes', 'Range and motion'], ['Tank roof', 'Surface echo', 'Fill height']],
  },
  'coexistence-safety': {
    title: 'Pulsing and scanning reduce the time spent illuminating one point',
    caption: 'The first trace marks individual transmit pulses. Only pulses within the beam dwell illuminate the chosen direction in this ideal illustration. Keep the averaging interval explicit.',
    drawing: 'duty',
  },
  'sar-earth-observation': {
    title: 'Incidence angle stretches a slant cell onto the ground',
    caption: 'The same length measured along the slant axis projects to more ground distance at lower incidence angles. The scene side of the radar is drawn in a vertical cross-section.',
    drawing: 'sar-ground',
  },
  'radar-altimetry': {
    title: 'The leading-edge midpoint and width carry different measurements',
    caption: 'The marked midpoint locates the range estimate. The broader leading edge represents a rougher sea in this illustrative pair. Fitting a real waveform requires the instrument response.',
    drawing: 'altimeter',
  },
  'radar-in-military-history': {
    title: 'A display, a dated log and a later account establish different facts',
    caption: 'The artifact establishes the type of display available. The dated log is evidence of a reported observation. Later testimony can supply context that should be checked against the contemporary records.',
    rows: [['Instrument', 'Display capability', 'Physical artifact'], ['Observer log', 'Reported event', 'Dated entry'], ['Later account', 'Interpretation', 'Compare sources']],
  },
  'military-weather-and-flight-safety': {
    title: 'Airborne instruments and weather radar provide different evidence',
    caption: 'Weather radar maps returns across a volume. An in situ instrument gives pressure, temperature or related quantities at its location and time. A forecast can combine these independent observations.',
    rows: [['Radar', 'Remote echo', 'Coverage volume'], ['Dropsonde', 'Direct reading', 'Sampled location'], ['Forecast', 'Combine evidence', 'Public product']],
  },
};
