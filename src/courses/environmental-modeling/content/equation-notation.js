export default {
  'conservation-and-equilibrium': {
    Q_in: 'Water inflow averaged over the interval, in cubic metres per second.',
    Q_out: 'Water outflow averaged over the interval, in cubic metres per second.',
    'ΔS': 'Net change in water storage during the interval, in cubic metres.',
    'Δt': 'Duration of the interval in seconds.',
  },
  'basin-water-budget': {
    ET: 'Basin-average evapotranspiration over the balance period, expressed as equivalent depth in millimetres.',
    E: 'Together denote evapotranspiration over the balance period, in millimetres of equivalent water depth.',
    T: 'Together denote evapotranspiration over the balance period, in millimetres of equivalent water depth.',
  },
  'groundwater-flow': {
    h_stream: 'Hydraulic head on the stream side in metres.',
    h_bank: 'Hydraulic head on the bank side in metres.',
    A: 'Bulk cross-sectional area through which groundwater flows, in square metres.',
  },
  'hydrographs-and-networks': {
    t: 'Time since the start of the runoff event, in hours.',
  },
  'air-pressure-and-energy': {
    T: 'Rise in the planet’s temperature above its starting value, in kelvins.',
    I: 'Net energy imbalance in watts per square metre.',
    'λ': 'Restoring feedback, the additional outgoing power per square metre per kelvin of warming.',
  },
  'population-growth': {
    d: 'Differential operator used to express a rate of change.',
    N: 'Population size, counted in individuals.',
  },
  'species-interactions': {
    'N_max,1': 'Carrying capacity of species 1, counted in individuals.',
    'α_12': 'Crowding contribution of one species 2 individual in equivalent species 1 individuals.',
    '\\dotN_1': 'Net rate of prey population change, in individuals per month.',
    '\\dotN_2': 'Net rate of predator population change, in individuals per month.',
    r: 'Prey growth rate with no predators, per month.',
    N_1: 'Prey population size, in individuals.',
    N_2: 'Predator population size, in individuals.',
    a: 'Prey loss coefficient, per predator per month.',
    b: 'Predator gain coefficient, per prey per month.',
    m: 'Predator mortality rate with no prey, per month.',
  },
  'advection-diffusion-decay': {
    Q: 'Water discharge in cubic metres per second.',
    C: 'Representative material concentration in kilograms per cubic metre.',
    'Δ': 'Finite change or interval in the quantity that follows it.',
    x: 'Distance along the model reach, in metres.',
    M: 'Remaining tracked material mass in kilograms.',
    k: 'First-order loss coefficient in inverse hours.',
    t: 'Elapsed time in hours.',
  },
  'assimilation-and-state': {
    V_o: 'Variance of the error in observed water storage, in squared cubic metres.',
    S_f: 'Forecast water storage in cubic metres.',
    S_a: 'Analysed water storage in cubic metres after applying the observation correction.',
    S_o: 'Observed water storage in cubic metres.',
  },
  'rates-for-environmental-balances': {
    t: 'Elapsed time used to integrate the flow rate, in the rate\'s time unit.',
  },
  'time-stepping-and-grids': {
    M: 'Mass stored in the modeled cell, in kilograms.',
  },
};
