import { introduction, practice } from './lesson.js';
import { routes, sources } from './sources.js';

export const evidence = [
  introduction({
    id: 'verification-case-briefing',
    title: 'Decide what your result can support',
    summary: 'Choose a reference, a tolerance and an observation before making a flow claim.',
    intuition: 'Two runs agree on a 19 Pa pipe loss. Both could share the same boundary assumption while the actual taps sit in the entrance region.',
    concepts: [
      ['Check how well you solved the model', '**Verification** checks that the equations are implemented and solved accurately. Compare with an exact or highly accurate reference, close the conservation budget and track changes with resolution.'],
      ['Check what the model represents', '**Validation** checks how well a model represents observations for a defined use. State which quantity, conditions and required accuracy matter. Compare under documented conditions and account for measurement and model uncertainty.'],
      ['Give the decision its own line', 'A tube pressure loss within the tolerance can support choosing a gauge range. A validation comparison for an external body covers its own conditions and quantities. Document what additional evidence a new setting needs.'],
    ],
    sources: [sources.verification, sources.validation],
  }),
  practice({
    id: 'residuals-and-refinement',
    title: 'Residuals, grid studies and observed order',
    summary: 'Distinguish algebraic, spatial and time errors and estimate their effect on a chosen quantity.',
    prerequisites: ['verification-case-briefing', 'three-discretizations'],
    relevance: 'Review [error and convergence](' + routes.error + ') for comparing grids and reading observed order.',
    intuition: 'A pipe solver reports a residual of one millionth, yet the reported pressure loss moves when the grid is doubled.',
    concepts: [
      ['Solve the discrete problem first', 'A **residual** is the imbalance left when the current values are placed into the discrete equations. Solvers can scale residuals differently. Watch the residual history, a mass budget and a quantity of interest such as pressure drop. Repeat with tighter iteration tolerance if the quantity still changes enough to affect the decision. A small equation residual gives no direct estimate of spatial or model error.'],
      ['Refine one source of error at a time', 'Run three systematically refined meshes with the same geometry, physical inputs and boundary conditions. Keep time and iteration error small relative to changes between grids. For a known reference, $E_h$ is the error magnitude on grid spacing $h$ in m, such as the absolute difference in pressure. With refinement ratio two, observed order is $p_{obs}=\\ln(E_h/E_{h/2})/\\ln(2)$. If either magnitude is zero, report the agreement and withhold the order because the logarithm or ratio is then undefined. Without an exact answer, use ratios of consecutive differences for the chosen quantity only when the changes support a single leading error term. A changing sign or near-zero difference calls for more investigation.'],
      ['Set a resolution claim and a budget', 'Report the quantity, grids and time steps, the observed change, and the tolerance. A practical grid-independence claim is always relative to the chosen quantity and target error. A separate time-step study with the mesh fixed estimates temporal error. Richardson extrapolation subtracts the estimated leading error. For factor two refinement and observed order $p_{obs}$, subtract the medium-minus-fine change divided by $2^{p_{obs}}-1$ from the fine value. The lab multiplies the absolute fine-to-extrapolated change by 1.25 as an illustrative error allowance. The fine-grid convergence index is that allowance as a percentage of the magnitude of the fine value. Equal grid results make the order indeterminate. They can reflect rounding or an insensitive quantity.'],
    ],
    example: ['Compute the order from known errors', 'For three grids with spacings 0.20, 0.10 and 0.05 m, suppose the errors against a known profile are 0.080, 0.020 and 0.005 m/s. Each halving reduces error by a factor of four, giving $\\ln(4)/\\ln(2)=2$. For a target error of 0.010 m/s, only the 0.05 m grid in this set meets it. These errors are a worked reference, independent of the lab’s actual calculation.'],
    exercises: [
      ['Errors at spacings h and h/2 are 0.030 and 0.015 m/s. What is the observed order?', 'The ratio is two, so $\\ln(2)/\\ln(2)=1$. Report this as observed order over the supplied pair of grids.'],
      ['Two grid values agree within 0.05 Pa but halving the time step changes the fine-grid answer by 0.6 Pa. What do you check before attributing the 0.05 Pa to grid convergence?', 'Reduce the time error enough to distinguish the grid differences, or perform a study that estimates both. The present time step can conceal or distort the spatial result.'],
    ],
    lab: 'grid-refinement',
    labPrompt: 'Compare the same quantity on three grids. Change the method and note whether a small linear-system residual coincides with a small error against the exact profile.',
    sources: [sources.verification, sources.grid, sources.numerics],
  }),
  practice({
    id: 'evidence-and-validation',
    title: 'Verify the calculation and validate the use',
    summary: 'Classify the evidence and decide whether its uncertainty supports a specified use.',
    prerequisites: ['residuals-and-refinement', 'environmental-evidence'],
    relevance: 'Use [numerical verification](' + routes.verification + ') for a worked link between calculation errors and intended use.',
    intuition: 'A verified pipe solution and an instrument reading differ. The station needs to know whether the difference is large enough to change its equipment decision.',
    concepts: [
      ['Keep three kinds of comparison visible', 'The exact pipe formula and manufactured sine profile are analytical references for specified equations. OpenFOAM and SU2 output in public studies is numerical evidence. A probe or pressure tap in a real experiment produces a measured benchmark when its configuration and data are documented. The browser’s toy fields support learning and bounded verification examples. They do not stand in for measured flow.'],
      ['Compare within a use and estimate uncertainty', 'Align the quantity, geometry, fluid, regime, boundary conditions and averaging period. Track discretization and iteration uncertainty, uncertain model inputs, and measurement uncertainty. With independent standard uncertainties in the same units, root-sum-square combines the terms. A model discrepancy beyond expected uncertainty can indicate missing physics, incorrect conditions or bias. A single comparison does not establish reliability outside that regime.'],
      ['Name the quantity and point before comparing', 'The public description of the American Society of Mechanical Engineers (ASME) Verification and Validation 20 standard calls for comparison of a stated quantity at a specified validation point, accounting for uncertainties in the calculation and the data. The lab uses a separate teaching decision rule. It adds an absolute difference and two stated allowances and compares the result with the station’s gauge tolerance.'],
      ['Control what you fit', 'Calibration uses observations to select model inputs. Validation tests how those choices predict other observations for the intended purpose. Plan a holdout test and document any mismatch. For example, the Gregory and O’Reilly wind-tunnel pressure dataset is at Reynolds number 2.88 million. The published SU2 comparison used 6 million, so agreement is conditional evidence, even if coefficients line up.'],
    ],
    example: ['Make a pressure comparison at the taps', 'Imagine the verified model gives 19.2 Pa and an independent teaching measurement gives 20.0 Pa. The absolute difference is 0.8 Pa. If standard uncertainties are 0.3 Pa for the numerical result and 0.5 Pa for the measurement and are independent, the combined uncertainty is $\\sqrt{0.3^2+0.5^2}=0.58$ Pa. The difference is about 1.4 combined standard uncertainties. If the station has set a 1 Pa accuracy tolerance, this one comparison warrants repeated readings and input checks before claiming the model meets it reliably.'],
    exercises: [
      ['A model matches a pressure trace from the run used to tune its wall coefficient. Is this an independent validation result?', 'It is a calibration comparison. Test an independent run with documented conditions and a quantity relevant to the intended use.'],
      ['A published grid study reproduces an exact solution to within 0.1 Pa. Which claim does that support?', 'It supports verification against the model equations and conditions of that case. Validation requires physical observations for the specified use.'],
    ],
    sources: [sources.verification, sources.validation, sources.asme, sources.airfoil, sources.tunnelFile],
  }),
  practice({
    id: 'solver-benchmark-workflows',
    title: 'Read public OpenFOAM and SU2 benchmarks',
    summary: 'Reproduce a reference in Python and label published pressure evidence by its origin and regime.',
    prerequisites: ['evidence-and-validation', 'pressure-velocity-coupling'],
    intuition: 'A published table gives pressure loss from three meshes. A separate external-flow tutorial compares predictions from two solvers and tunnel data. The useful result is the evidence you can reproduce and interpret.',
    concepts: [
      ['Follow the OpenFOAM-based pipe comparison', 'The public SimScale study reports a steady incompressible laminar OpenFOAM-based calculation with a 1 m long, 0.01 m diameter circular pipe, a developed parabolic inlet at mean 0.10 m/s, a no-slip wall and zero gauge outlet. It lists kinematic viscosity 0.000001 m²/s. For the analytical comparator, take nominal water density 1000 kg/m³ so dynamic viscosity is 0.001 Pa·s. Keep this public case separate from the 3 m station pipe.'],
      ['Read what each reported number represents', 'The study’s pressure losses for 0.435, 0.838 and 1.8 million cells are 32.59, 32.319 and 31.86 Pa. Against the derived 32.0 Pa reference, they differ by +1.84%, +1.00% and −0.44%. The series crosses the exact answer. A small fine-grid discrepancy by itself does not establish an observed order for the mesh series.'],
      ['Match the conditions before reading the comparison', 'The published SU2 case uses the symmetric National Advisory Committee for Aeronautics (NACA) 0012 section, a 897 × 257 benchmark grid, chord-based Reynolds number 6 million and reference freestream Mach 0.15. Figure 4 compares averaged viscous flow at 0° and 10° incidence with wind-tunnel measurements by Gregory and O’Reilly and numerical results from NASA’s CFL3D. The tunnel pressure file contains only upper-surface values, digitized from a photocopy, at Reynolds number 2.88 million.'],
      ['Identify the run before comparing results', 'For an optional local run, pair the tutorial files turb_naca0012.cfg and n0012_897-257.su2 and run SU2_CFD turb_naca0012.cfg in an installed SU2 environment. The active INC_VELOCITY_INIT vector is (51.3648, 9.0570, 0) m/s to four decimal places, so it points 10° above the chord direction. The paper’s separate 0° case uses freestream along the chord, corresponding to the commented (52.1572, 0, 0) m/s entry in the configuration. Record the version, settings and convergence history. Export surface pressure coefficient by chord fraction and keep the two sides and incidence angles identifiable. In an equivalent OpenFOAM pipe setup, check whether pressure is stored as p or p/ρ before taking a pressure difference in Pa.'],
    ],
    examples: [
      ['Recalculate the pipe reference with Python 3', 'The standard-library arithmetic below produces the 32 Pa analytical comparator and relative errors from the published numerical results. The script does not run either solver.\n\n~~~python\nmu, length, speed, diameter = 0.001, 1.0, 0.10, 0.010\nreference = 32 * mu * length * speed / diameter**2\nprint(f"reference = {reference:.2f} Pa")\nfor pressure in (32.59, 32.319, 31.86):\n    error_percent = 100 * (pressure - reference) / reference\n    print(f"{pressure:.3f} Pa: {error_percent:+.2f}%")\n~~~'],
      ['Read the upper-surface pressure at 10°', 'In CP_Gregory_expdata.dat, find the alpha=10 block. It gives dimensionless pressure coefficient −0.543461 at x/chord 0.515284, where x is distance from the leading edge along the chord and chord is the section length. For the computed value, find that horizontal position in Economon’s figure 4(c). Follow the blue SU2 curve on the upper-surface branch with the experimental squares. Read about −0.5 on the inverted vertical axis, where more negative pressure coefficients are higher. Both values are about −0.5 at this reading precision. The plot supports a local check of agreement in scale and sign. The Reynolds numbers differ (6 million and 2.88 million), and the digitized file gives no point uncertainty, so this evidence cannot isolate a validation error.'],
      ['Compare matched skin friction on an aligned flat plate', 'NASA’s Laminar Flat Plate Study #1 uses Mach 0.1, zero incidence and Reynolds number about 200,000 based on the 1 ft plate. Compare local skin-friction coefficient on the exposed plate surface at the downstream end, 1 ft (0.3048 m) from the leading edge. Find the last row, x = 1.00000 ft, in each file behind figure 5. WIND output in cf.d gives 0.00153 and the analytical Blasius reference in cf.blasius gives 0.00149. Subtract the reference to get +0.00004, about 3% of the reference. This checks the numerical result against the analytical model at that station. It cannot establish accuracy against physical observations.'],
    ],
    exercises: [
      ['Classify 31.86 Pa, 32 Pa and the NACA 0012 file value −5.24068 at x/chord 0.00873362 and 10° by source type.', '31.86 Pa is public numerical solver output. The 32 Pa value is a derived analytical reference. The NACA datum is a digitized experimental upper-surface pressure coefficient. Its printed digits give the file value. The point uncertainty is unavailable.'],
      ['The tunnel campaign and SU2 case have different Reynolds numbers. How should you describe their pressure comparison?', 'It is a comparison under related but unmatched conditions. Document the Reynolds numbers and seek matched data or assess sensitivity before assigning a validation tolerance.'],
    ],
    sources: [sources.pipe, sources.su2, sources.su2Config, sources.su2Study, sources.airfoil, sources.tunnelFile,
      sources.plateStudy, sources.plateComputed, sources.plateReference],
  }),
  practice({
    id: 'computational-cost',
    title: 'Balance resolution with computational cost',
    summary: 'Estimate memory and elapsed work, then interpret a strong-scaling experiment.',
    prerequisites: ['residuals-and-refinement'],
    relevance: 'Use [strong and weak scaling](' + routes.scaling + ') after timing the fixed problem.',
    intuition: 'A three-dimensional wake mesh is too large for the station’s workstation after refinement. Estimate the cost change before choosing which cells to add.',
    concepts: [
      ['Estimate cells, bytes and steps', 'Halving all spacings in a uniform three-dimensional grid multiplies the cell count by eight. With a constant Courant number and speed it doubles time steps for the same physical interval. If work per cell and step stays constant, that makes 16 times the work. An iterative linear solver can add further cost. Estimate memory from stored fields, mesh, matrices and solver workspace. The field arrays alone are a lower bound.'],
      ['Measure where the time goes', 'Separate mesh generation, assembly, linear solves, data exchange and file writes. A baseline reports solver and library versions, mesh, time interval, tolerances, hardware, worker count, peak resident memory and wall-clock time. Check a fixed quantity so performance comparisons compute equivalent results.'],
      ['Compare time to solution and total work', '**Strong scaling** holds the problem fixed while increasing workers. **Weak scaling** grows the workload to keep work per worker roughly similar. For strong scaling, speedup is reference runtime over parallel runtime. Relative efficiency is speedup divided by the worker-count ratio. Communication and memory bandwidth often limit gains. Domain decomposition assigns chunks of the mesh to workers, who exchange data along their shared boundaries. Too little work per worker makes the exchanges relatively expensive.'],
    ],
    example: ['Estimate a refinement and a performance trade', 'Five 8-byte fields on 2 million cells take at least 80 MB of decimal memory. Halving the spacing in all dimensions gives 16 million cells and 640 MB for those fields. If the same problem takes 120 s on one worker and 40 s on four, the speedup is 3 and relative efficiency is 75%. Four workers use 160 worker-seconds while one uses 120, so a shorter elapsed run can consume more total compute time.'],
    exercises: [
      ['At the same step size, how does doubling the number of stored double-precision fields change the storage estimate?', 'It doubles field-array memory at fixed cell count. The effect on peak process memory also depends on the unchanged grid and solver workspace.'],
      ['A calculation takes 80 s on two workers and 50 s on four. What is efficiency relative to the two-worker run?', 'The speedup is $80/50=1.6$ and the worker-count ratio is two. Relative efficiency is $1.6/2=0.80$, or 80%.'],
    ],
    sources: [sources.numerics, sources.su2],
  }),
  practice({
    id: 'multiphysics-and-fsi',
    title: 'Couple the fluid to a flexible sensor',
    summary: 'Select one-way or two-way coupling and identify the checks that a coupled calculation adds.',
    prerequisites: ['computational-cost', 'momentum-and-energy'],
    intuition: 'Flow loads a thin sensor flap in the flume. Its deflection may change the passage enough to change the load again.',
    concepts: [
      ['Decide what feeds back', '**Multiphysics** couples models for distinct processes. For conjugate heat transfer, fluid and solid exchange temperature and heat flux. For **fluid-structure interaction (FSI)**, the fluid applies pressure and shear, and the structure sends back displacement or wall velocity. In one-way coupling the computed loads drive deflection without updating the flow. Two-way coupling updates both when motion materially changes forces or transport.'],
      ['Send compatible interface quantities', 'A partitioned simulation keeps separate fluid and structural solvers and transfers data across their interface. Check that force and moment balance under mapping. For a point in the direction of motion, force in N times interface speed in m/s gives power in W. With unmatched meshes, check that the transfer preserves appropriate integrated force and work. Large motion can distort the fluid mesh.'],
      ['Check time lag and coupled convergence', 'An explicit exchange uses lagged interface data. A light structure accelerated by surrounding liquid can be sensitive to the added inertia of that fluid, called **added mass**. With strong feedback, explicit coupling can become unstable. Implicit coupling iterates the exchanged loads and displacements within a time step. Refine the time step and check force, motion and interface imbalance against a specified tolerance.'],
    ],
    example: ['Screen one-way coupling', 'An illustrative flap sees 2 N at the tip. With a linear stiffness of 400 N/m, the estimated static deflection is $2/400=0.005$ m. A 5 mm deflection in a 20 mm clearance uses a quarter of the gap, so it is reasonable to test how recalculating the flow changes the load. At some instant, a force of 2 N in the direction of tip motion at 0.03 m/s transfers 0.06 W.'],
    exercises: [
      ['A fluid solver applies 3 N to the structure while its mapped load report says 2.6 N. What check should come first?', 'Check the force-integration and transfer conventions and the interface mapping. Confirm which surface and sign each report uses before tuning the solver or the structural model.'],
    ],
    sources: [sources.flap, sources.implicit, sources.validation],
  }),
];
