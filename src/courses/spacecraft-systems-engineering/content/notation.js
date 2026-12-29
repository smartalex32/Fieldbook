export default {
  'requirements-from-science': {
    '\\sigma': 'Standard deviation of direction errors across the flight path, in degrees.',
    '\\delta': 'Angle between the true and estimated directions, in degrees.',
    h: 'Height above the lake in metres.',
    d: 'Distance the estimated position shifts on the map, in metres.',
  },
  'mass-budget-and-margins': {
    i: 'Index identifying one budget item.',
    m_i: 'Basic mass of item i, in kilograms.',
    a_i: 'Growth allowance as a fraction of an item’s basic mass.',
    m_alloc: 'Mass allocation in kilograms.',
    m_margin: 'Available system mass margin in kilograms.',
  },
  'volume-and-mass-properties': {
    x_cm: 'Position of the centre of mass in metres.',
    i: 'Index identifying a component in the mass budget.',
    m: 'Mass in kilograms.', r: 'Distance from the rotation axis in metres.',
    a: 'First side length perpendicular to the axis in metres.', b: 'Second side length perpendicular to the axis in metres.',
    d: 'Offset between parallel axes in metres.',
    x_i: 'Position of item i in metres relative to the chosen origin.',
    m_i: 'Mass of item i in kilograms.',
    J: 'Moment of inertia about the chosen axis, in kg·m².',
    J_cm: 'Moment of inertia through the component’s centre of mass, in kg·m².',
  },
  'power-modes-and-energy': {
    P: 'Power in watts.', E: 'Energy in watt-hours.', t: 'Time in minutes.',
    '\\bar P': 'Average power across one orbit in watts.',
    k: 'Index identifying one operating mode.',
    P_k: 'Power in mode k, in watts.', t_k: 'Duration of mode k, in minutes.',
  },
  'data-volume-and-downlink': {
    R_p: 'Payload data rate in Mbit/s.', t_i: 'Imaging minutes per orbit.',
    R_d: 'Downlink channel rate in Mbit/s.', t_c: 'Contact minutes per day.',
    '\\eta_p': 'Fraction of the link rate available for payload data.',
  },
  'stiffness-and-natural-frequency': {
    f_n: 'Natural frequency in hertz.', k: 'Stiffness in N/m.', m: 'Supported mass in kilograms.',
    E: 'Elastic modulus in pascals.', I: 'Second moment of area of the cross-section in m⁴.',
    L: 'Height from the fixed end to the supported mass, in metres.',
  },
  'strength-and-margins-of-safety': {
    MS: 'Dimensionless margin of safety.', FS: 'Dimensionless factor of safety.',
    '\\sigma_a': 'Allowable stress in pascals.', '\\sigma': 'Applied stress in pascals.',
  },
  'sunlight-and-eclipse': {
    T_orb: 'Circular orbit period in seconds for these inputs.', r: 'Circular orbit radius in kilometres.',
    R_E: 'Earth radius in kilometres.', '\\mu': 'Earth gravitational parameter in km³/s².',
  },
  'solar-array-sizing': {
    P_array: 'Required sunlit array output in watts.',
    P_d: 'Average load in sunlight, in watts.', P_e: 'Average load in eclipse, in watts.',
    t_d: 'Sunlit duration in minutes.', t_e: 'Eclipse duration in minutes.',
    X_d: 'Direct-path efficiency as a fraction.', X_e: 'Stored-path efficiency as a fraction.',
  },
  'batteries-and-depth-of-discharge': {
    C: 'Nameplate battery capacity in watt-hours.', P_e: 'Eclipse load in watts.',
    t_e: 'Eclipse duration in hours for this formula.', D: 'Permitted discharge as a fraction of capacity.',
    '\\eta_d': 'Battery discharge efficiency as a fraction.',
  },
  'radiative-heat-transfer': {
    Q: 'Emitted heat in watts.', A: 'Emitting area in square metres.', T: 'Surface temperature in kelvin.',
    T_s: 'Radiative sink temperature in kelvin.', '\\varepsilon': 'Infrared emissivity as a fraction.',
    '\\sigma': 'Stefan–Boltzmann constant in W/(m²·K⁴).',
  },
  'single-node-thermal-balance': {
    Q_in: 'Total heat input in watts.', A: 'Emitting area in square metres.', T: 'Equilibrium temperature in kelvin.',
    '\\varepsilon': 'Infrared emissivity as a fraction.', '\\sigma': 'Stefan–Boltzmann constant in W/(m²·K⁴).',
  },
  'heaters-and-thermal-transients': {
    T: 'Node temperature in kelvin.', t: 'Time in seconds.', Q_in: 'Total heat input in watts.',
    '\\varepsilon': 'Infrared emissivity as a fraction.', '\\sigma': 'Stefan–Boltzmann constant in W/(m²·K⁴).',
    A: 'Emitting area in square metres.', C_th: 'Heat capacity in joules per kelvin.',
  },
  'rigid-body-attitude-dynamics': {
    '\\tau': 'Net torque in N·m.', J: 'Moment of inertia about the axis in kg·m².',
    '\\ddot\\theta': 'Angular acceleration in rad/s².', '\\omega': 'Angular rate in rad/s.',
  },
  'communications-subsystem': {
    EIRP: 'Power an antenna radiating equally in all directions would need to match the signal in the chosen direction, in decibels relative to one watt.',
    L: 'Free-space path loss in decibels.', d: 'Slant distance in metres.', '\\lambda': 'Radio wavelength in metres.',
    L_other: 'Other propagation and system losses in decibels.',
    C: 'Received carrier power.', N_0: 'Receiver noise power per hertz.',
    k_B: 'Boltzmann constant in joules per kelvin.', T: 'Receiver system noise temperature in kelvin.',
    G: 'Receive antenna gain relative to an isotropic antenna.', E_b: 'Received energy per bit.',
    R_b: 'Numerical bit rate in bits per second.',
  },
  'thrust-and-specific-impulse': {
    F: 'Thrust in newtons.', '\\dot m': 'Propellant mass flow rate in kilograms per second.',
    v_e: 'Effective exhaust velocity in metres per second.', I_sp: 'Specific impulse in seconds.',
    g_0: 'Standard gravity, 9.80665 m/s².',
  },
  'delta-v-and-propellant': {
    '\\Delta v': 'Ideal velocity change in metres per second.', v_e: 'Effective exhaust velocity in metres per second.',
    m_0: 'Initial wet mass in kilograms.', m_f: 'Final mass in kilograms.', m_p: 'Expended propellant mass in kilograms.',
  },
  'reliability-and-redundancy': {
    R: 'Survival probability as a fraction.', '\\lambda': 'Constant failure rate per hour.', t: 'Elapsed time in hours.',
  },
};
