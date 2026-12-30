const density = 'Fluid density in kilograms per cubic metre.';
const dynamicViscosity = 'Dynamic viscosity in pascal-seconds.';
const kinematicViscosity = 'Kinematic viscosity in square metres per second.';
const speed = 'Flow speed in metres per second.';
const meanSpeed = 'Cross-section mean speed in metres per second.';
const freestreamSpeed = 'Freestream speed in metres per second.';
const time = 'Elapsed time in seconds.';
const reynolds = 'Reynolds number based on the stated speed and length. Dimensionless.';
const pressure = 'Fluid pressure in pascals.';
const pressureLoss = 'Upstream pressure minus downstream pressure in pascals.';
const gridSpacing = 'Grid spacing in metres.';

export const equationNotation = {
  'water-as-a-continuum': {
    ρ: density, μ: dynamicViscosity, ν: kinematicViscosity, p: pressure,
  },
  'describing-flow': {
    p: pressure, u: 'Velocity in metres per second.', a: 'Prescribed vertical acceleration in metres per second squared.',
    t: time, T: 'Time at which the field is inspected, in seconds.',
  },
  'material-derivative': {
    u: 'Axial velocity in metres per second.', x: 'Downstream position in metres.', t: time,
    D: 'Rate following a moving parcel when used in D/Dt.',
  },
  'mass-and-continuity': {
    ρ: density, U: meanSpeed, Q: 'Volumetric flow rate in cubic metres per second.',
    A: 'Pipe section area in square metres.', t: time, u: 'Fluid velocity in metres per second.',
  },
  'momentum-and-energy': {
    Δ: 'Difference between two readings.', p: pressure, 'Δp': pressureLoss, ρ: density, u: speed,
    z: 'Elevation in metres.', g: 'Gravitational acceleration in metres per second squared.',
    Q: 'Volumetric flow rate in cubic metres per second.',
  },
  'euler-and-navier-stokes': {
    ρ: density, μ: dynamicViscosity, p: pressure, t: time, u: 'Velocity in metres per second.',
    D: 'Rate following a moving parcel when used in D/Dt.', y: 'Distance across the sliding layers in metres.',
    τ: 'Shear stress in pascals.', g: 'Acceleration due to gravity in metres per second squared.',
  },
  'reynolds-and-similarity': {
    ρ: density, μ: dynamicViscosity, ν: kinematicViscosity, U: meanSpeed, Re: reynolds,
    L: 'Reference length in metres.', D: 'Circular bore diameter in metres.',
  },
  'laminar-pipe-reference': {
    ρ: density, μ: dynamicViscosity, U: meanSpeed, u: 'Axial velocity in metres per second.',
    Re: reynolds, r: 'Radial distance from the pipe centre in metres.', R: 'Pipe radius in metres.',
    L: 'Tap span in metres.', D: 'Circular bore diameter in metres.', p: pressure,
    Δ: 'Difference between two readings.', 'Δp': pressureLoss,
    Q: 'Volumetric flow rate in cubic metres per second.',
  },
  'pipe-loss-budget': {
    ρ: density, U: meanSpeed, Re: reynolds, p: pressure, 'Δp': pressureLoss, Δ: 'Pressure difference.',
    L: 'Straight pipe length in metres.', D: 'Circular bore diameter in metres.',
    f_D: 'Darcy friction factor. Dimensionless.', K: 'Fitting loss coefficient. Dimensionless.',
    ε: 'Effective roughness height in metres.',
  },
  'wall-layers-and-separation': {
    U: freestreamSpeed, ν: kinematicViscosity, Re: reynolds, ρ: density,
    C_f: 'Local skin-friction coefficient. Dimensionless.', τ_w: 'Local wall shear stress in pascals.',
    y: 'Distance normal to the plate in metres.', x: 'Distance from the leading edge in metres.',
    u: 'Local speed along the plate in metres per second.', η: 'Dimensionless Blasius similarity coordinate.', δ_99: 'Approximate 99% layer thickness in metres.',
  },
  'pressure-drag-and-lift': {
    U: freestreamSpeed, u: 'Local surface speed in metres per second.', ρ: density, p: pressure,
    'p_∞': 'Freestream static pressure in pascals.', C_p: 'Pressure coefficient. Dimensionless.',
    C_D: 'Drag coefficient based on the specified reference area. Dimensionless.',
    C_L: 'Lift coefficient based on the specified reference area. Dimensionless.',
    θ: 'Cylinder surface angle measured from the downstream radius, in radians in the formula.',
  },
  'vorticity-and-circulation': {
    x: 'Horizontal coordinate in metres.', y: 'Horizontal coordinate perpendicular to x, in metres.',
    u: 'Velocity component along x in metres per second.', v: 'Velocity component along y in metres per second.',
    ω_z: 'Vorticity normal to the plane in inverse seconds.', Γ: 'Circulation in square metres per second.',
  },
  'compressibility-and-mach': {
    M: 'Local Mach number. Dimensionless.', U: speed, a: 'Local sound speed in metres per second.',
    γ: 'Ratio of specific heats. Dimensionless.', R_g: 'Specific gas constant in joules per kilogram per kelvin.',
    T: 'Local static absolute temperature in kelvins.', T_0: 'Stagnation temperature in kelvins.',
    p: 'Local absolute pressure in pascals.', ρ: density,
  },
  'three-discretizations': {
    H: 'Full gap width in metres.', y: 'Distance from one wall in metres.', ν: kinematicViscosity,
    h: gridSpacing, U_0: 'Velocity amplitude in metres per second.', u: 'Velocity along the walls in metres per second.',
    f: 'Prescribed body acceleration in metres per second squared.', f_i: 'Prescribed body acceleration at point i.',
    i: 'Index of a spatial grid point.', u_i: 'Velocity at grid point i in metres per second.',
    'u_{i-1}': 'Velocity at the previous grid point in metres per second.',
    'u_{i+1}': 'Velocity at the next grid point in metres per second.',
  },
  'turbulence-closures': {
    ρ: density, ν: kinematicViscosity, 'y^+': 'Wall distance in viscous units. Dimensionless.',
    y: 'Distance to the wall in metres.', u_τ: 'Friction velocity in metres per second.',
    τ_w: 'Wall shear stress in pascals.',
  },
  'time-steps-and-cfl': {
    C: 'Courant number. Dimensionless.', Δ: 'Finite increment.', 'Δt': 'Time-step size in seconds.',
    t: time, h: gridSpacing, U: 'Advection speed in metres per second.',
    κ: 'Physical diffusivity in square metres per second.',
  },
  'numerical-diffusion': {
    C: 'Courant number. Dimensionless.', h: gridSpacing, U: 'Advection speed in metres per second.',
    t: time, κ_num: 'Leading-order numerical diffusivity in square metres per second.',
    θ: 'Sinusoidal spatial phase change per cell in radians.',
  },
  'environmental-evidence': {
    L: 'Downstream distance in metres.', U: 'Representative flow speed in metres per second.',
    κ: 'Longitudinal dispersion coefficient in square metres per second.', t: time,
  },
  'residuals-and-refinement': {
    h: gridSpacing, E_h: 'Error magnitude on grid spacing h, in the units of the quantity being compared.',
    'E_{h/2}': 'Error magnitude on a grid with half the spacing.', p_obs: 'Observed convergence order. Dimensionless.',
  },
};
