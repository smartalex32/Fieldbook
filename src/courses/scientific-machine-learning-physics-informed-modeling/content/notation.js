const position = { x: 'Position along the strip in metres.', L: 'Strip length in metres.' };
const time = { t: 'Time in seconds.' };
const heat = { ...position, ...time, u: 'Temperature above reference in kelvins.', '\\alpha': 'Thermal diffusivity in square metres per second.' };
const amplitude = { A: 'Initial midpoint excess temperature in kelvins.' };

export const equationNotation = {
  'heat-model': heat,
  'heat-baselines': {
    ...heat, ...amplitude, i: 'Index of a spatial sample.', n: 'Time-step index.',
    '\\mathrm{Fo}': 'Dimensionless diffusion number.',
    '\\Delta x': 'Grid spacing in metres.', '\\Delta t': 'Time step in seconds.',
  },
  'compare-surrogates': { m: 'Number of compared samples.', i: 'Sample index.', '\\hat y_i': 'Predicted temperature in kelvins.', y_i: 'Reference temperature in kelvins.' },
  'pod-surrogates': { k: 'Mode index.', q: 'Number of retained modes.', c_k: 'Temperature coefficient in kelvins.', '\\boldsymbol\\phi_k': 'Dimensionless spatial mode.', '\\hat{\\mathbf u}': 'Reconstructed temperatures in kelvins.' },
  'derivative-bridge': { t: 'Dimensionless scaled input.', a: 'Dimensionless intermediate value.', f: 'Dimensionless scaled output.' },
  'residual-fit': {
    ...heat, r: 'Interior heat equation residual in kelvins per second.', '\\hat u': 'Predicted excess temperature in kelvins.',
    J: 'Dimensionless total loss.', J_data: 'Observation loss.', J_eq: 'Interior equation loss.', J_init: 'Initial-profile loss.', J_end: 'Boundary loss.',
    w_r: 'Equation-loss weight.', w_i: 'Initial-loss weight.', w_b: 'Boundary-loss weight.',
  },
  'enforce-constraints': {
    ...position, ...time, t_0: 'Nonzero reference time in seconds.', N: 'Learned correction in kelvins.',
    g: 'Known initial profile in kelvins.', '\\hat u': 'Predicted excess temperature in kelvins.',
  },
  'estimate-diffusivity': { ...heat, ...amplitude, y: 'Measured midpoint excess temperature in kelvins.' },
  'differentiate-the-solver': { '\\alpha': heat['\\alpha'], n: 'Time-step index.', a_n: 'Midpoint amplitude in kelvins.', 'a_{n+1}': 'Midpoint amplitude one step later, in kelvins.', c: 'Discrete update factor in seconds per square metre.' },
  'assimilate-readings': { K_g: 'Dimensionless scalar Kalman gain.', P: 'Forecast variance in squared kelvins.', R: 'Observation variance in squared kelvins.', u: heat.u, y: 'Observed temperature in kelvins.' },
  'neural-dynamics': { ...time, q: 'Displacement in metres.', v: 'Velocity in metres per second.', '\\omega': 'Angular frequency in radians per second.' },
  'heat-operator': { ...heat, k: 'Spatial mode number.', g_k: 'Dimensionless gain of one mode.' },
  'conserve-transport': { m_1: 'Mass in the first cell in grams.', m_2: 'Mass in the second cell in grams.', F: 'Signed flux in grams per second.', '\\Delta t': 'Step duration in seconds.' },
  'compare-cost': { C: 'Time for one query, in milliseconds. The subscript identifies the solver or the fitted model.', 'N_∗': 'Break-even number of queries.', T_setup: 'One-time cost in milliseconds.', C_solver: 'Conventional per-query time in milliseconds.', C_fit: 'Fitted per-query time in milliseconds.' },
};
