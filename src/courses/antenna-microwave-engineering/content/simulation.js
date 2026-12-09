import { lesson, reading } from './lesson.js';
import { balanis, mur, taflove, yee } from './sources.js';

export const simulation = [
  reading({
    id: 'what-a-solver-computes',
    title: 'What an electromagnetic solver computes',
    summary: 'Describe what goes into a solver and what comes out, and why its answer is conditional.',
    minutes: 5,
    relevance: 'Credibility ideas continue in [Modeling & Simulation · Verification and validation](#course/modeling-simulation/verification-and-validation).',
    concepts: [
      ['A model of Maxwell’s equations', 'An electromagnetic solver takes a description of shapes, materials, sources and boundaries and computes the fields that Maxwell’s equations give for it. The solver turns the continuous problem into a finite list of unknowns. A time-domain solver steps forward in time. A frequency-domain solver solves one frequency at a time.'],
      ['Three families', 'The finite-difference time-domain (FDTD) method fills space with a grid and steps the electric and magnetic fields. The finite-element method (FEM) fills space with small tetrahedra and solves for the fields in them. The method of moments (MoM) splits only the metal into small segments and solves for currents on them. Each suits some shapes better than others.'],
      ['The answer is conditional', 'The result is correct only for the model you gave it. A mesh that is too coarse, a boundary too close to an antenna or a wrong permittivity gives a smooth, plausible and wrong plot. The unit teaches how a grid is chosen, how sources and boundaries are set, and how to decide whether to believe the result.'],
    ],
    sources: [taflove, balanis('Ch. 8 integral equations and the moment method'), yee],
  }),
  lesson({
    id: 'meshes-grids-and-resolution',
    title: 'Meshes, grids and resolution',
    summary: 'Choose cell size and time step, estimate cost, and watch a finite-difference run converge toward an analytic reflection.',
    minutes: 14,
    prerequisites: ['what-a-solver-computes'],
    illustration: true,
    intuition: 'A simulation that finishes quickly but with a coarse grid is the easiest to believe and the most likely to be wrong.',
    outcome: 'Compute a cell size, a stable time step and a cost estimate, and judge convergence from the resolution.',
    lab: 'fdtd',
    labOptions: { initialResolution: 20, initialCourant: 1, initialPermittivity: 4 },
    labPrompt: 'Start with 20 cells per wavelength, a Courant number of 1 and a dielectric of εr = 4. Compare the simulated |Γ| with the analytic 0.333. Lower the resolution to 8 cells and then raise it to 40 and watch the difference shrink. Last, set the Courant number to 0.5 and read the numerical phase speed.',
    labModelNote: 'One-dimensional grid with first-order absorbing boundaries. The incident wave is a Gaussian-modulated sine. The dielectric is a half-space, so its wavelength is shorter than in air by √εr.',
    concepts: [
      ['Cells per wavelength', 'A solver replaces derivatives by differences between neighbouring cells. The error shrinks as the cells get smaller compared with the wavelength. A common rule is at least 10 cells per wavelength in the slowest material at the highest frequency of interest, and 20 or more when accuracy matters. The wavelength in a dielectric is $\\lambda_0/\\sqrt{\\varepsilon_\\mathrm{r}}$, so dielectrics need finer cells. Small details such as gaps or thin metal need cells that resolve them.'],
      ['The time step and numerical dispersion', 'In a time-domain grid, the Courant number $S = c\\,\\Delta t/\\Delta x$ must be at most 1 in one dimension for stability. In three dimensions with cell sizes $\\Delta x$, $\\Delta y$ and $\\Delta z$, $\\Delta t \\le 1/\\left(c\\sqrt{1/\\Delta x^2 + 1/\\Delta y^2 + 1/\\Delta z^2}\\right)$, which is $\\Delta x/(c\\sqrt{3})$ for cubes. The grid also makes waves travel at the wrong speed, a numerical dispersion. In one dimension a wave with $N$ cells per wavelength has a numerical phase speed satisfying $\\sin(\\pi S/N) = S\\sin(k\\Delta x/2)$, which is exact at $S = 1$ and lags $c$ for $S < 1$.'],
      ['Cost and the choice of method', 'In three dimensions, halving the cell size gives 8 times as many cells and doubles the number of time steps, so the work grows by about 16. FDTD gives a wide band from one run and handles complex materials simply. FEM follows curved shapes with a tetrahedral mesh and is common for filters and cavities. MoM needs only surface or wire segments of about $\\lambda/10$ to $\\lambda/20$, which suits antennas made of metal in open space, but its matrix is dense.'],
    ],
    examples: [['A 10 GHz grid and its convergence', 'At 10 GHz the wavelength is 30 mm. A cell of $\\lambda/20 = 1.5$ mm in 3-D allows $\\Delta t \\le 1.5\\times10^{-3}/(\\sqrt{3}\\times 2.998\\times10^8) = 2.89$ ps. A domain of $60 \\times 60 \\times 30$ mm has $40 \\times 40 \\times 20 = 32\\,000$ cells, and halving the cells makes it 256 000 cells and twice the steps, 16 times the work. In the lab with $\\varepsilon_\\mathrm{r} = 4$ and $S = 1$, the simulated $|\\Gamma|$ is 0.551 at 8 cells per wavelength, 0.428 at 10, 0.352 at 20 and 0.338 at 40, which approaches the analytic 0.333.']],
    questions: [
      ['What is the largest stable time step for a 2 mm cubic grid?', '$\\Delta t \\le \\Delta x/(c\\sqrt{3}) = 2\\times10^{-3}/(2.998\\times10^8 \\times 1.732) = 3.85$ ps.'],
      ['At 10 GHz, how large can a cell be inside a dielectric with $\\varepsilon_\\mathrm{r} = 9$ if you want 10 cells per wavelength in the dielectric?', 'The wavelength in air is 29.98 mm. In the dielectric it is $29.98/3 = 9.99$ mm. Ten cells per wavelength gives a cell of about $1.0$ mm.'],
    ],
    sources: [taflove, yee, balanis('Ch. 8 integral equations and the moment method, segment length')],
  }),
  lesson({
    id: 'sources-ports-and-boundaries',
    title: 'Sources, ports and boundaries',
    summary: 'Size an excitation pulse for a band, place an open boundary and read S-parameters from ports.',
    minutes: 12,
    prerequisites: ['meshes-grids-and-resolution'],
    intuition: 'A boundary that is too close or an excitation that misses the band looks like a real resonance in the result.',
    outcome: 'Choose a Gaussian pulse width for a band, decide an open-boundary distance and describe how ports give S-parameters.',
    concepts: [
      ['Excitation and band', 'A time-domain solver uses a pulse. A Gaussian pulse $e^{-t^2/(2\\sigma^2)}$ with time width $\\sigma$ in seconds has a spectrum $e^{-(2\\pi f\\sigma)^2/2}$, which falls to $-20$ dB at $f = 0.3415/\\sigma$. To cover a band up to $f_\\mathrm{max}$ at that level, choose $\\sigma \\le 0.3415/f_\\mathrm{max}$. A frequency-domain solver sweeps the band instead. Feeding an antenna uses a lumped port across the feed gap. Feeding a guide uses a waveguide port that imposes the mode and normalises the waves.'],
      ['Open boundaries and symmetry', 'The edge of a model must not reflect. A first-order absorbing condition, such as Mur’s, is simple and exact for waves at normal incidence in one dimension when $S = 1$. A perfectly matched layer (PML) absorbs waves at many angles and typically reflects well below $-40$ dB. Keep the boundary at least a quarter of the longest wavelength from the radiating structure. A plane of symmetry may be replaced by a perfect electric or magnetic wall to halve the model.'],
      ['Reading results', 'Ports give the waves $a$ and $b$ at reference planes, and the solver forms S-parameters from them. An antenna’s far-field pattern is computed from the near fields on a surface around it. Run a time-domain solver until the field decays, for example to $-40$ dB of its peak, or the transform will show false ripple from the unfinished ringing.'],
    ],
    examples: [['A pulse for 6 GHz and a boundary for 1 GHz', 'To cover up to 6 GHz at $-20$ dB, $\\sigma \\le 0.3415/(6\\times10^9) = 56.9$ ps. For a structure whose lowest frequency of interest is 1 GHz, the wavelength is 300 mm and a boundary at least 75 mm from the structure is needed.']],
    questions: [
      ['What pulse width $\\sigma$ covers a band up to 10 GHz at the −20 dB level?', '$\\sigma \\le 0.3415/(10\\times10^9) = 34.2$ ps.'],
      ['A patch simulated to 3 GHz shows a narrow resonance at 4.1 GHz that the measurement does not. Name two things to check.', 'The pulse may not have decayed, so the transform shows ringing, and the boundary may be too close to the patch so a cavity forms. Run longer, move the boundary out, and see whether the feature moves.'],
    ],
    sources: [taflove, mur, balanis('Ch. 8 and Ch. 14 numerical modelling notes')],
  }),
  lesson({
    id: 'is-the-simulation-credible',
    title: 'Is the simulation credible?',
    summary: 'Test a result by convergence, analytic limits and passivity, and combine numerical and material uncertainty.',
    minutes: 13,
    prerequisites: ['sources-ports-and-boundaries'],
    intuition: 'A simulation can agree perfectly with a measurement by accident. Checks that do not use the measurement catch that.',
    outcome: 'Estimate the observed convergence order, extrapolate a result and apply passivity and reciprocity checks.',
    relevance: 'The general evidence ideas are in [Verification, Validation & Accreditation · Numerical verification](#course/verification-validation-accreditation/numerical-verification).',
    concepts: [
      ['Verification and validation', 'Verification asks whether the equations were solved correctly. Validation asks whether the equations describe the real device. Verification uses checks that need no measurement: refine the mesh and see the answer settle, compare with a closed form such as the cutoff of a guide or the resistance of a dipole, and check for violations of physical rules.'],
      ['Convergence', 'Refine the mesh by a factor $r$ three times and record a result $f_1, f_2, f_3$. The observed order is $p = \\log_r\\left[(f_1 - f_2)/(f_2 - f_3)\\right]$ and the extrapolated value is $f_\\infty = f_3 + (f_3 - f_2)/(r^p - 1)$. If the differences do not shrink, the mesh is not in the convergent range. For passive structures, $|S_{11}|^2 + |S_{21}|^2 \\le 1$ and $S_{12} = S_{21}$ when there are no ferrites. Violations signal a port, boundary or mesh problem.'],
      ['Uncertainty in the inputs', 'The material permittivity may be known only to a few per cent, and the manufactured dimensions are toleranced. A patch’s resonance varies as $1/\\sqrt{\\varepsilon_\\mathrm{eff}}$, so a $\\pm5$ % change in permittivity moves it by up to about $\\pm2.5$ %. Agreement with a measurement is meaningful only when it is tighter than this combined uncertainty. Record the solver version, mesh, boundary, material and port settings so someone else can reproduce the run.'],
    ],
    examples: [['A patch convergence study', 'Three runs with mesh edges of 3.0, 1.5 and 0.75 mm give resonant frequencies of 2.520, 2.470 and 2.456 GHz. The differences are 50 MHz and 14 MHz, so $p = \\log_2(50/14) = 1.84$. The extrapolated value is $2.456 - 0.014/(2^{1.84} - 1) = 2.451$ GHz. A different run gives $|S_{11}| = 0.30$ and $|S_{21}| = 0.97$. The sum of squares is $0.09 + 0.941 = 1.031$, so the model creates 3.1 % energy and must be checked.']],
    questions: [
      ['Three runs with mesh edges of 2, 1 and 0.5 mm give 2.560, 2.490 and 2.470 GHz. What are the observed order and the extrapolated frequency?', 'The differences are 70 MHz and 20 MHz, so $p = \\log_2(70/20) = 1.81$. The extrapolation is $2.470 - 0.020/(2^{1.81} - 1) = 2.470 - 0.020/2.51 = 2.462$ GHz.'],
      ['A simulation reports $|S_{11}| = 0.2$ and $|S_{21}| = 0.98$ for a passive part. Does it pass a passivity check?', '$0.04 + 0.9604 = 1.0004$. That is within a few ten-thousandths of 1, which is numerical round-off in the extraction, so it passes. A sum of 1.03 would not.'],
    ],
    sources: [taflove, balanis('Ch. 8 numerical solution accuracy and validation'), mur],
  }),
];
