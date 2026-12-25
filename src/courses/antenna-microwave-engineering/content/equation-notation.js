/* What each symbol means in each lesson. Several letters change meaning between lessons, so every lesson has its own list. */
const wavelength = 'Wavelength, in metres.';
const lightSpeed = 'Speed of light in empty space, 299,792,458 metres per second.';
const imaginary = 'Imaginary unit, whose square is −1. It marks a quarter-cycle phase shift.';
const wavenumber = 'Wavenumber, the phase change per metre along the wave, equal to 2π/λ, in radians per metre.';
const vacuumImpedance = 'Impedance of free space, the ratio of electric to magnetic field in a plane wave, 376.73 ohms.';
const systemImpedance = 'Characteristic impedance of the line and reference impedance of the ports, in ohms.';
const peakDirectivity = 'Peak directivity, the directivity in the strongest direction, as a plain ratio.';
const s11 = 'Reflection at port 1: the wave coming out of port 1 divided by the wave going in, with the other port matched.';
const s21 = 'Transmission from port 1 to port 2: the wave leaving port 2 divided by the wave entering port 1.';
const s12 = 'Transmission from port 2 to port 1: the wave leaving port 1 divided by the wave entering port 2.';
const s22 = 'Reflection at port 2: the wave coming out of port 2 divided by the wave going in, with port 1 matched.';

export default {
  'current-element-radiation': {
    l: 'Length of the short element, in metres.', λ: wavelength, I: 'Peak current in the element, in amperes.', E_θ: 'Far electric field, which points in the θ direction, as a peak value in volts per metre.',
    θ: 'Angle from the element axis.', η: vacuumImpedance, r: 'Distance from the element, in metres.', S: 'Power density, the power through each square metre, in watts per square metre.',
    E: 'Peak electric field in the far field, in volts per metre.', P_rad: 'Total radiated power, in watts.', R_r: 'Radiation resistance, the resistance that would take the same power as the element radiates, in ohms.', D_0: peakDirectivity,
  },
  'field-regions-and-far-field': { D: 'Largest dimension of the antenna, in metres.', R: 'Distance from the antenna, in metres.', r: 'Distance from the antenna, in metres.', r_F: 'Distance at which the far field begins, in metres.', λ: wavelength, c: lightSpeed, f: 'Frequency, in hertz.' },
  'pattern-cuts-and-beamwidth': { Θ_E: 'Half-power beamwidth in the E-plane, the plane that contains the electric field.', Θ_H: 'Half-power beamwidth in the H-plane, the plane that contains the magnetic field.', D_0: peakDirectivity },
  'directivity-gain-efficiency': {
    U: 'Radiated power per unit solid angle, in watts per steradian.', U_0: 'Radiation intensity of an isotropic radiator with the same total power, in watts per steradian.', P_rad: 'Total power that leaves as radiation, in watts.',
    P_accepted: 'Power that enters the antenna at its terminals, in watts.', D: 'Directivity in a chosen direction, as a plain ratio.', D_0: peakDirectivity, G: 'Gain in a chosen direction, as a plain ratio. It includes heat loss.',
    G_realised: 'Realised gain, as a plain ratio. It includes heat loss and mismatch.', G_real: 'Realised gain, as a plain ratio. It includes heat loss and mismatch.', e_r: 'Radiation efficiency, the share of accepted power that is radiated, from 0 to 1.', η_r: 'Radiation efficiency, the share of accepted power that is radiated, from 0 to 1.',
    Γ: 'Reflection coefficient at the antenna terminals, dimensionless.', dBi: 'Gain in decibels relative to an isotropic radiator.', dBd: 'Gain in decibels relative to a half-wave dipole.',
  },
  'receiving-area-and-reciprocity': {
    S: 'Power density of the arriving wave, in watts per square metre.', A_e: 'Effective area of the receiving antenna, in square metres.', P_r: 'Received power, in watts.', P_t: 'Transmitted power, in watts.',
    λ: wavelength, G: 'Antenna gain in the direction considered, as a plain ratio.', G_t: 'Gain of the transmitting antenna towards the receiver, as a plain ratio.', G_r: 'Gain of the receiving antenna towards the transmitter, as a plain ratio.', d: 'Distance between the antennas, in metres.',
  },
  'polarisation-and-loss-factor': {
    E_x: 'Peak of the electric field along x, in volts per metre.', E_y: 'Peak of the electric field along y, in volts per metre.', r: 'Amplitude ratio, the y component divided by the x component.', δ: 'Phase of the y component minus the phase of the x component, in radians or degrees as indicated.',
    φ_x: 'Phase of the x component.', φ_y: 'Phase of the y component.', j: imaginary, ω: 'Angular frequency, in radians per second.', t: 'Time, in seconds.', z: 'Direction in which the wave travels.', x: 'Axis across the path, to the right in the drawings.', y: 'Axis across the path, downward in the drawings.',
    χ: 'Ellipticity angle. It is 0° for a line and ±45° for a circle.', AR: 'Axial ratio, the long axis of the ellipse divided by the short axis.', τ: 'Tilt of the long axis, measured from +x towards +y.', ψ: 'Angle between two linear polarisations.',
    '\\hat{w}': 'Complex unit vector for the polarisation of the arriving wave.', '\\hat{a}': 'Complex unit vector for the polarisation the antenna accepts best.', PLF: 'Polarisation loss factor, the share of the available power that survives the polarisation mismatch.',
  },
  'from-wire-to-board': { Q: 'Quality factor, which compares the energy stored with the energy radiated or lost in each cycle.' },
  'dipoles-and-monopoles': {
    I: 'Peak current at a place on the wire, in amperes.', I_0: 'Peak current at the feed, in amperes.', z: 'Distance from the feed along the wire, in metres.', k: wavenumber, λ: wavelength, F: 'Field pattern, relative to its peak.', θ: 'Angle from the wire.', j: imaginary, D_0: peakDirectivity, Γ: 'Reflection coefficient at the feed on a 50 Ω line.',
  },
  'small-antennas-and-bandwidth': {
    R_r: 'Radiation resistance, in ohms.', l: 'Tip-to-tip length of the dipole, in metres.', λ: wavelength, N: 'Number of turns in the loop.', A: 'Area of the loop, in square metres.', e_r: 'Radiation efficiency, from 0 to 1.', R_loss: 'Resistance that turns power into heat in the wire and matching parts, in ohms.',
    a: 'Radius of the smallest sphere that contains the antenna, in metres.', k: wavenumber, Q_min: 'Lowest quality factor that a lossless antenna of this size can have in a single mode.', Q: 'Quality factor of the antenna.', s: 'Largest voltage standing wave ratio that is acceptable at the band edges.',
  },
  'patch-antennas': {
    L: 'Physical length of the patch, along the electric field, in metres.', W: 'Width of the patch, in metres.', h: 'Height of the substrate, in metres.', ε_r: 'Relative permittivity of the substrate, also called its dielectric constant. A higher value slows the wave more.', ε_eff: 'Effective permittivity seen by the patch field, part in the board and part in air.', f_0: 'Resonant frequency, in hertz.', c: lightSpeed,
    ΔL: 'Extra length that the fringing field adds at each end, in metres.', y_0: 'Depth of the feed point in from the radiating edge, in metres.', R_in: 'Resistance at the feed point, in ohms.', R_edge: 'Resistance at the radiating edge, in ohms.', Q: 'Quality factor. A high value means a narrow band.',
  },
  'feeds-baluns-and-ground-planes': { λ: wavelength },
  'array-factor-and-pattern-multiplication': {
    N: 'Number of elements.', d: 'Distance between neighbouring elements, in metres.', β: 'Feed phase step from one element to the next, in radians.', θ: 'Direction measured from broadside.', ψ: 'Total phase step between the waves of neighbouring elements, in radians.', k: wavenumber, λ: wavelength,
    AF: 'Array factor, the sum of the waves from all elements in one direction.', n: 'Number of the element, counted from 0.', j: imaginary, m: 'Whole number that counts the peaks or nulls.', D_0: peakDirectivity,
  },
  'steering-and-grating-lobes': {
    θ_0: 'Scan angle, the direction the beam is steered to, measured from broadside.', β: 'Feed phase step from one element to the next, in radians.', k: wavenumber, d: 'Distance between neighbouring elements, in metres.', ψ: 'Total phase step between the waves of neighbouring elements, in radians.', λ: wavelength,
    θ_m: 'Direction of grating lobe number m, measured from broadside.', 'θ_{-1}': 'Direction of the grating lobe for m = −1, measured from broadside.', m: 'Whole number that counts the grating lobes, positive or negative.', f_0: 'Design frequency at which the phase shifters were set, in hertz.', f: 'Operating frequency, in hertz.', θ: 'Direction of the beam at the operating frequency, measured from broadside.',
  },
  'tapers-sidelobes-and-coupling': {
    N: 'Number of elements.', d: 'Distance between neighbouring elements, in metres.', λ: wavelength, ε_t: 'Taper efficiency, the directivity compared with uniform weights.', n: 'Number of the element being considered.', w_n: 'Amplitude weight of element n.', w: 'Amplitude weight of an element.', D_0: peakDirectivity,
    Z_n: 'Active impedance of element n while all elements are driven, in ohms.', m: 'Number of the element that causes the voltage.', Z_nm: 'Mutual impedance between elements n and m, in ohms.', I_m: 'Current in element m, in amperes.', I_n: 'Current in element n, in amperes.',
    Z_11: 'Impedance of an element on its own, in ohms.', Z_12: 'Mutual impedance between the two elements, in ohms.', j: imaginary, Z: 'Active impedance of each element, in ohms.', Γ: 'Reflection coefficient of the element on a 50 Ω line.',
  },
  'aperture-patterns-and-beamwidth': {
    F: 'Field pattern as a function of angle, or the field across the aperture inside an integral.', θ: 'Angle from the aperture normal, which points straight ahead.', D: 'Width or diameter of the aperture, in metres.', λ: wavelength, J_1: 'Bessel function of the first kind and order one, an oscillating function for round shapes.', x: 'Shorthand for πD sin θ/λ, dimensionless.',
    ρ: 'Distance from the centre divided by the aperture radius, from 0 to 1.', A: 'Area of the aperture, in square metres.', ε_t: 'Taper efficiency, the directivity compared with uniform illumination.', D_0: peakDirectivity, HPBW: 'Half-power beamwidth.',
  },
  'horn-antennas': {
    w: 'Width of the horn opening in the plane considered, in metres.', ρ: 'Distance along the axis from the virtual apex to the opening, in metres.', a: 'Width of the throat, in metres.', b: 'Height of the throat, in metres.', a_1: 'Width of the opening, across the H-plane, in metres.', b_1: 'Height of the opening, across the E-plane, in metres.',
    L: 'Length of the flare along its axis, in metres.', ρ_H: 'Apex distance in the H-plane, in metres.', ρ_E: 'Apex distance in the E-plane, in metres.', λ: wavelength, A: 'Area of the opening, in square metres.',
  },
  'reflector-antennas': {
    D: 'Diameter of the dish, in metres.', f: 'Focal length, the distance from the dish centre to the focus, in metres.', G: 'Gain, as a plain ratio.', η: 'Aperture efficiency, from 0 to 1.', λ: wavelength, ε: 'Root-mean-square error of the dish surface, in metres.', δ: 'Pointing error, the angle between the beam and the target.', θ_3dB: 'Half-power beamwidth.',
  },
  'lines-and-planar-media': {
    a: 'Radius of the inner conductor, in metres.', b: 'Inner radius of the outer conductor, in metres.', ε_r: 'Relative permittivity of the filling or board.', Z_0: 'Characteristic impedance of the line, in ohms.', c: lightSpeed, W: 'Width of the strip, in metres.', h: 'Height of the board under the strip, in metres.', ε_eff: 'Effective permittivity, between that of air and that of the board.',
    λ_g: 'Wavelength along the line, in metres.', λ_0: 'Wavelength in free space, in metres.', δ: 'Skin depth, in metres.', f: 'Frequency, in hertz.', μ_0: 'Permeability of free space, in henries per metre.', σ: 'Conductivity of the metal, in siemens per metre.', μ: 'Micro, one millionth of the metre that follows.', δ_d: 'Loss angle of the dielectric. Its tangent is the loss tangent.',
  },
  'rectangular-waveguide-modes': {
    a: 'Wide inner side of the guide, in metres.', b: 'Narrow inner side of the guide, in metres.', TE_mn: 'Transverse electric mode with m and n half waves across the guide.', TM_mn: 'Transverse magnetic mode with m and n half waves across the guide.', m: 'Number of half waves across the wide side.', n: 'Number of half waves across the narrow side.',
    'f_{c,mn}': 'Cutoff frequency of mode m, n, in hertz.', c: lightSpeed, ε_r: 'Relative permittivity of the filling.', x: 'Position across the wide side, in metres.',
    'f_{c,10}': 'Cutoff frequency of the TE₁₀ mode.', 'f_{c,20}': 'Cutoff frequency of the TE₂₀ mode.', 'f_{c,01}': 'Cutoff frequency of the TE₀₁ mode.', 'f_{c,11}': 'Cutoff frequency of the TE₁₁ mode.', 'f_{c,\\mathrm{TM}11}': 'Cutoff frequency of the TM₁₁ mode.',
    TE_10: 'Transverse electric mode with one half wave across the wide side. It has the lowest cutoff.', TE_20: 'Transverse electric mode with two half waves across the wide side.', TE_01: 'Transverse electric mode with one half wave across the narrow side.', TE_11: 'Transverse electric mode with one half wave across each side.', TM_11: 'Transverse magnetic mode with one half wave across each side.',
  },
  'dispersion-impedance-and-cutoff-attenuation': {
    β: 'Phase change per metre along the guide, in radians per metre.', k: 'Wavenumber in free space, 2πf/c, in radians per metre.', f_c: 'Cutoff frequency of the mode, in hertz.', f: 'Operating frequency, in hertz.', c: lightSpeed, λ_g: 'Wavelength along the guide, in metres.', λ_0: 'Wavelength in free space, in metres.',
    v_p: 'Phase velocity, the speed of a crest along the guide, in metres per second.', v_g: 'Group velocity, the speed of energy and pulses along the guide, in metres per second.', TE: 'Transverse electric: the mode has no electric field along the guide.', TM: 'Transverse magnetic: the mode has no magnetic field along the guide.',
    Z_TE: 'Wave impedance of a TE mode, in ohms.', Z_TM: 'Wave impedance of a TM mode, in ohms.', η: vacuumImpedance, α: 'Attenuation constant below cutoff, in nepers per metre.', '\\ell': 'Length of the guide section, in metres.',
  },
  'circular-guides-and-excitation': {
    a: 'Radius of the round guide, in metres.', TE_11: 'Dominant mode of a round guide, with its electric field across the middle.', TM_01: 'Next mode of a round guide, with the same field all the way round.', TE_10: 'Dominant mode of a rectangular guide.', TE_101: 'Lowest cavity mode.', f_c: 'Cutoff frequency, in hertz.', c: lightSpeed,
    J_1: 'Bessel function of order one, an oscillating function for round shapes.', J_0: 'Bessel function of order zero, an oscillating function for round shapes.', λ_g: 'Wavelength along the guide, in metres.', α: 'Attenuation constant below cutoff, in nepers per metre.',
  },
  'from-reflection-to-network': { Z_0: 'Characteristic impedance of the cable, in ohms.', Γ: 'Reflection coefficient, the reflected voltage wave divided by the incident one.' },
  'read-complex-port-waves': { Γ: 'Reflection coefficient, the reflected voltage wave divided by the incident one.' },
  'matching-with-reactances-and-stubs': {
    Z_S: 'Impedance of the source, in ohms. A star after it means the same resistance with the reactance reversed in sign.', Z_L: 'Impedance of the load, in ohms.', Z_0: 'Characteristic impedance of the line, in ohms.', Γ: 'Reflection coefficient at the plane considered.', R_L: 'Resistance of the load, in ohms.', R_high: 'Larger of the two resistances being matched, in ohms.', R_low: 'Smaller of the two resistances being matched, in ohms.', Q: 'Transformation Q. A higher value means a narrower match.',
    d: 'Length of line between the load and the stub, in metres.', y_L: 'Load admittance multiplied by the line impedance, dimensionless.', g: 'Real part of the normalised load admittance.', b: 'Imaginary part of the normalised load admittance.', j: imaginary, t: 'Shorthand for tan βd.', β: 'Phase change per metre along the line, in radians per metre.', y: 'Normalised admittance at the stub position.', Re: 'Real part of the number in brackets.',
    l: 'Physical length of the stub, in metres. Its electrical length is βl.', b_node: 'Imaginary part of the normalised admittance at the stub position.', Z_T: 'Characteristic impedance of the quarter-wave section, in ohms.', λ: 'Wavelength along the line, in metres.', C: 'Capacitance, in farads.', L: 'Inductance, in henries.', X: 'Series reactance, in ohms.', R: 'Load resistance, in ohms.',
  },
  'scattering-parameters': {
    a: 'Wave going into the network at a port, in square-root watts.', b: 'Wave coming out of the network at a port, in square-root watts.', a_1: 'Wave going in at port 1, in square-root watts.', a_2: 'Wave going in at port 2, in square-root watts.', b_1: 'Wave coming out of port 1, in square-root watts.', b_2: 'Wave coming out of port 2, in square-root watts.', S_11: s11, S_12: s12, S_21: s21, S_22: s22,
  },
  'cascades-and-reference-planes': {
    A: 'Ratio of input to output voltage with the output open, dimensionless.', B: 'Input voltage per ampere at the output with the output shorted, in ohms.', C: 'Input current per volt at the output with the output open, in siemens.', D: 'Ratio of input to output current with the output shorted, dimensionless.', Z_0: systemImpedance, S_11: s11, S_21: s21,
    Γ_1: 'Reflection coefficient of the first interface.', Γ_2: 'Reflection coefficient of the second interface.', Γ: 'Reflection coefficient of each connector.', θ: 'Electrical length of the added line, the phase of one crossing, in radians or degrees.', '\\ell': 'Physical length of the added line, in metres.', λ_g: 'Wavelength along the line, in metres.', meas: 'Marks the value measured at the instrument.', DUT: 'Marks the value at the device under test.', j: imaginary,
  },
  'couplers-and-power-dividers': {
    Z_0: systemImpedance, S_21: s21, S_31: 'Transmission from port 1 to port 3.', S_41: 'Transmission from port 1 to port 4, the port that should stay quiet.', j: imaginary, C: 'Coupling, in decibels. It says how far the sample lies below the main signal.', I: 'Isolation, in decibels. It says how little reaches the quiet port.', D: 'Coupler directivity, in decibels. It separates the wanted sample from the leakage.',
    Γ_D: 'Leakage of the coupler, written as an equivalent reflection size.', Γ: 'True reflection coefficient of the load.',
  },
  'filters-from-prototypes': {
    g_1: 'First element value of the prototype, dimensionless.', g_2: 'Second element value of the prototype, dimensionless.', g_N: 'Last element value of the prototype, dimensionless.', g_k: 'Element value number k of the prototype, dimensionless.', g: 'Element value of the prototype, dimensionless.', N: 'Order of the filter, the number of reactive elements.', k: 'Number of the element, counted from 1.', S_21: s21, S_11: s11,
    f: 'Frequency, in hertz.', f_c: 'Cutoff frequency at the edge of the passband, in hertz.', Z_0: 'Source and load impedance, in ohms.', ω_c: 'Angular cutoff frequency, 2π times the cutoff frequency, in radians per second.', C: 'Capacitance, in farads.', L: 'Inductance, in henries.', ω: 'Angular frequency, in radians per second.', ω_0: 'Angular frequency at the centre of the passband, in radians per second.', Δ: 'Fractional bandwidth, the passband width divided by the centre frequency.',
    ε: 'Ripple factor, which sets the height of the passband ripple.', T_3: 'Chebyshev polynomial of order 3, which sets the shape of the response.', 'ΔZ_0': 'Fractional bandwidth multiplied by the source impedance, in ohms.', 'Δω_0': 'Fractional bandwidth multiplied by the centre angular frequency.',
  },
  'resonators-and-quality-factor': {
    Q: 'Quality factor, which compares stored energy with the energy lost in each cycle.', LC: 'Circuit made of an inductor and a capacitor, or the product of their values.', f_0: 'Resonant frequency, in hertz.', BW: 'Half-power bandwidth, in hertz.', Q_u: 'Unloaded quality factor, with only the resonator’s own losses.', Q_e: 'External quality factor, with only the energy that leaves through the ports.', Q_L: 'Loaded quality factor, with both kinds of loss.', S_21: s21,
    a: 'First side of the cavity, in metres.', b: 'Second side of the cavity, in metres.', d: 'Third side of the cavity, in metres.', f_mnl: 'Resonant frequency of the cavity mode m, n, l, in hertz.', c: lightSpeed, m: 'Number of half waves along the first side.', n: 'Number of half waves along the second side.', l: 'Number of half waves along the third side.', λ_g: 'Wavelength along the printed line, in metres.', TE_101: 'Lowest cavity mode here, with one half wave along two of the sides.', f: 'Resonant frequency, in hertz.',
  },
  'attenuators-isolators-and-connectors': {
    A: 'Attenuation, in decibels.', K: 'Voltage ratio of the pad, input over output.', R_1: 'Each series resistor of the pad, in ohms.', R_2: 'Shunt resistor of the pad, in ohms.', Z_0: systemImpedance, S_11: s11, S_12: s12, S_21: s21, S_22: s22, Γ_in: 'Reflection coefficient seen by the source at port 1.', Γ_L: 'Reflection coefficient of the load on port 2.',
  },
  'network-analyser-measurements': { b_1: 'Wave coming out of port 1.', a_1: 'Wave going in at port 1.', v: 'Wave speed in the cable or in air, in metres per second.', B: 'Frequency span of the sweep, in hertz.', 'Δf': 'Step between neighbouring frequency points, in hertz.', 'Δd': 'Nominal distance scale of the time-domain view, in metres.' },
  'calibration-and-error-correction': {
    Γ: 'True reflection coefficient of the device at the calibration plane, dimensionless.', Γ_m: 'Raw measured reflection coefficient before error correction, dimensionless.', Γ_L: 'True reflection coefficient of the calibration load, dimensionless.', Γ_device: 'True reflection coefficient of the device, dimensionless.',
    'e_{00}': 'Directivity leakage from the incident wave into the reflection receiver, dimensionless.', 'e_{10}': 'Forward tracking factor from the instrument toward the device, dimensionless.', 'e_{01}': 'Reverse tracking factor from the device toward the instrument, dimensionless.', 'e_{11}': 'Source-match reflection at the instrument test port, dimensionless.',
    m_L: 'Raw reading with the load attached.', m_O: 'Raw reading with the open attached.', m_S: 'Raw reading with the short attached.', a: 'Open reading with the directivity taken away.', b: 'Short reading with the directivity taken away.', R: 'Return loss of the calibration load, in decibels.',
  },
  'antenna-ranges-and-pattern-tests': {
    D: 'Largest dimension of the test antenna, in metres.', R: 'Distance between the antennas, in metres.', λ: wavelength, Γ_ref: 'Reflection coefficient of the reference antenna.', G_a: 'Realised gain of antenna a, in dBi.', G_b: 'Realised gain of antenna b, in dBi.', G_c: 'Realised gain of antenna c, in dBi.', ρ: 'Field of the reflected wave divided by the field of the direct wave.',
  },
  'receive-noise-and-feed-loss': { P: 'Noise power in the measured band, in watts.', k_B: 'Boltzmann constant, 1.381 × 10⁻²³ joules per kelvin.', T: 'Equivalent noise temperature, in kelvin.', B: 'Bandwidth of the measurement, in hertz.', L: 'Cable loss as a plain power ratio, 1 or more.', T_p: 'Physical temperature of the cable, in kelvin.', T_amp: 'Equivalent noise temperature of the amplifier at its own input, in kelvin.', T_sys: 'System noise temperature at the antenna end of the cable, in kelvin.', T_ant: 'Antenna noise temperature, in kelvin.' },
  'meshes-grids-and-resolution': {
    λ_0: 'Wavelength in free space, in metres.', λ: wavelength, ε_r: 'Relative permittivity of the material.', S: 'Courant number, the distance the wave moves in one time step divided by the cell size.', c: lightSpeed, 'Δt': 'Time step, in seconds.', 'Δx': 'Cell size along x, in metres.', 'Δy': 'Cell size along y, in metres.', 'Δz': 'Cell size along z, in metres.', Δ: 'Small step in the quantity that follows.', x: 'Position along the first axis.', y: 'Position along the second axis.', z: 'Position along the third axis.',
    N: 'Number of cells in one wavelength.', k: 'Wavenumber on the grid, in radians per metre.', Γ: 'Reflection coefficient at the surface of the dielectric.',
  },
  'sources-ports-and-boundaries': { t: 'Time from the middle of the pulse, in seconds.', σ: 'Width of the pulse in time, in seconds.', f: 'Frequency, in hertz.', f_max: 'Highest frequency the simulation must cover, in hertz.', S: 'Courant number, the distance the wave moves in one time step divided by the cell size.', a: 'Wave going into a port.', b: 'Wave coming out of a port.' },
  'is-the-simulation-credible': {
    h: 'Cell size of the coarsest grid, in metres.', r: 'Refinement ratio, the factor by which each grid is finer than the last.', f_1: 'Result on the coarsest grid.', f_2: 'Result on the middle grid.', f_3: 'Result on the finest grid.', 'f_∞': 'Estimated result for an endlessly fine grid.', p: 'Observed order, which says how fast the error shrinks with cell size.', ε_eff: 'Effective permittivity of the patch.', S_11: s11, S_21: s21, S_12: s12,
  },
};
