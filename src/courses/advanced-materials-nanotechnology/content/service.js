import { lesson, math, reading } from './lesson.js';
import { sources as s } from './sources.js';

export const service = [
  reading({
    id: 'materials-in-service', title: 'Will the station still work after a season?',
    summary: 'Name the exposure, the useful function and the time over which it must survive.',
    prerequisites: ['dispersion-and-adhesion'],
    concepts: [
      ['Follow the station through a season', 'The station sees salt spray, sunlight, water and cycles of heating and cooling. The clear window can get cloudy, a joint can loosen and the battery may store less charge. Each change threatens a different job. Start by naming what the part must still do and the conditions under which that function is needed.'],
      ['Decide what end of life means', 'The window might reach end of life when too little light reaches the detector. The battery might reach it when it can no longer supply overnight service. A removable worn part can be replaced without discarding the whole instrument. This unit compares changes in materials and follows the effects of manufacturing, service and recovery.'],
    ],
    sources: [s.chan, s.environment, s.cmh],
  }),
  lesson({
    id: 'nanostructured-energy-storage', title: 'From active material to a working battery',
    summary: 'Explain size benefits in an electrode and compare performance on the correct mass basis.',
    prerequisites: ['materials-in-service', 'surface-area-at-small-scales'],
    relevance: 'Optional refresher [Battery chemistry](#course/renewable-energy-engineering/battery-chemistry).',
    figureAfter: 'Short paths and more exposed surface',
    concepts: [
      ['Short paths and more exposed surface', 'An overnight power module needs enough usable charge and enough current to run the station. An **electrode** is a material system that exchanges electrons with an external circuit and interacts with ions, charged atoms or groups, inside the cell. Small particles or wires can shorten the distance ions move by **diffusion**, the spread caused by random motion and concentration differences. Smaller structures can also accommodate swelling without cracking in the same way as a large grain. Extra area can speed unwanted reactions with the electrolyte, the medium that carries ions.'],
      ['Record swelling and surface reactions', 'Some of those reactions form a **solid electrolyte interphase**, a surface layer that can pass lithium ions while restricting further reactions. Repeated swelling can expose fresh material, consume lithium and increase resistance. Nanostructured porous carbons can also give capacitors more accessible surface to store charge. Pore access, packing density, contact and long-term chemical stability limit practical benefit.'],
      ['Use the right denominator', 'Chan and colleagues grew silicon nanowires on steel and tested them against lithium foil in laboratory half-cells. A **half-cell** here uses lithium foil as counter and reference electrodes to study one working electrode. They reported capacity on the active-silicon mass basis. A finished cell includes the other electrode, electrolyte, current collectors and package. For device selection, compare charge and energy per cell mass or volume at the same current, temperature and cycle count.'],
    ],
    example: ['Move from active mass to electrode mass', 'A synthetic electrode contains 0.80 g active powder measured at 300 milliampere-hours per gram (mAh/g), giving 240 mAh of charge capacity. Binder, conductor and collector bring the mass to 1.20 g. The capacity per gram of this electrode is 240 mAh ÷ 1.20 g = 200 mAh/g. Further mass and a usable voltage profile enter a cell-level energy comparison.'],
    practice: [['A cell delivers 0.60 ampere-hours (Ah) at an average 3.2 V during a specified discharge. How many watt-hours (Wh) did it deliver?', 'Multiply 0.60 Ah by 3.2 V to get about 1.92 Wh. The average voltage must represent the same discharge.']],
    check: ['Which comparison supports longer overnight service at a fixed cell mass?', ['Usable cell energy after cycling at the required conditions', 'Active material capacity after cycling at each half-cell rate', 'Theoretical capacity and active fraction of the proposed electrode'], 0, 'Delivered service depends on usable energy and the whole cell under the required conditions.'],
    sources: [s.chan, s.iit],
  }),
  lesson({
    id: 'degradation-in-use', title: 'Trace what humidity, heat and load change',
    summary: 'Match plausible degradation mechanisms to service measurements and design changes.',
    prerequisites: ['nanostructured-energy-storage', 'functional-coatings'],
    concepts: [
      ['Give each change a physical cause', 'The window’s trace reads a higher resistance after a damp week. **Corrosion** is deterioration through chemical or electrochemical reaction with the environment. **Galvanic corrosion** can occur when unlike conducting materials are electrically connected in the presence of a conducting liquid. A carbon composite contacting aluminium near a salty seam can make the exposed aluminium the more vulnerable part. Isolation, sealing and drainage can change that path.'],
      ['Look beyond corrosion', '**Fatigue** is progressive damage under repeated loading, sometimes below the load that breaks an undamaged part in one pull. Repeated changes in temperature can stress a coating when it expands differently from the substrate. Ultraviolet light can damage some polymers. Moisture can soften a polymer or weaken a bond, and ice formation can stress gaps where water collects. Several mechanisms can leave a similar-looking symptom.'],
      ['Condition the relevant assembly', 'Record the temperature, exposure, time, load and function before and after a test. Include a control held in a dry environment when probing humidity. Test combined stresses when there is a reason they interact. A faster ageing test predicts field life only if the acceleration relationship and mechanism apply. Materials Characterization & Failure Analysis will cover detailed investigation, including fracture evidence and test interpretation.'],
    ],
    example: ['Check drift at the end of conditioning', 'A synthetic film begins at 180 Ω and reaches 225 Ω after a damp condition. Its fractional increase is (225 − 180) ÷ 180 = 0.25, or 25%. It fails a 20% drift limit. Comparing a dry control and inspecting contacts can help locate the change.'],
    practice: [['Resistance rises only in the assembled wet window and stays stable in an unmounted film. Where would you focus an initial comparison?', 'Check contacts, edges, water paths and other assembly conditions that differ between the specimens. Match the exposure and measurement geometry before drawing a causal conclusion.']],
    check: ['Which conditions complete a galvanic path between two materials?', ['Electrical contact and a shared conducting liquid', 'Identical thermal expansion and dry storage', 'Two nonconducting surfaces exposed to light'], 0, 'Electrical contact carries electrons and the conducting liquid carries ions, allowing the electrochemical circuit.'],
    sources: [s.mit, s.cmh, s.environment],
  }),
  lesson({
    id: 'life-cycle-and-release', title: 'Compare materials over the service they deliver',
    summary: 'Choose a functional unit and account for replacement, release and recovery.',
    prerequisites: ['degradation-in-use', 'dispersion-and-adhesion'],
    concepts: [
      ['Compare equal service', 'A durable window requires more energy to make but lasts longer. A **functional unit** is the stated amount of service compared, such as one window meeting transmission requirements for six years. A life-cycle comparison traces extraction, making, delivery, use, maintenance and end of life across a declared boundary. Include replacements and scrap when they change the result.'],
      ['Consider material form as it changes', 'A nanopowder, a filler immobilised in cured polymer and dust generated when that polymer is cut are different exposure cases. Guidance from the National Institute for Occupational Safety and Health (NIOSH) for carbon nanotubes and nanofibres identifies workplace inhalation as an exposure to manage. Record the material form at receiving, manufacture, cleaning, wear and disposal. For an outdoor coating, also ask whether particles or dissolved constituents can leave the surface in wash water.'],
      ['Plan for separation and uncertainty', 'An adhesive can make parts harder to separate for repair or recovery. A mechanical fastening scheme may allow a worn window to be replaced on its own. Record repair rates, local recovery routes and the energy basis to avoid attributing the whole outcome to material name.'],
    ],
    example: ['Use the same six-year service', 'In a synthetic partial inventory, a panel uses 18 MJ to make and lasts two years. Three panels provide six years, so manufacturing uses 54 MJ. A repairable panel lasts six years and uses 42 MJ plus 6 MJ for repairs, giving 48 MJ. This comparison covers the listed activities. Other stages could change the result.'],
    practice: [['A process uses 10 MJ per started panel and 20% are discarded before shipment. What manufacturing energy per accepted panel does this model imply?', 'The process accepts 0.80 panels per start on average. Divide 10 MJ by 0.80 to get 12.5 MJ per accepted panel, ignoring scrap recovery.']],
    check: ['Which basis gives a fair comparison for the six-year window decision?', ['Energy per gram entering the manufacturing process', 'Energy to make and install one new window before any wear occurs', 'A working window at the required transmission for six years'], 2, 'Equal delivered service allows the comparison to include repair or replacement.'],
    sources: [s.environment, s.niosh, s.cmh],
  }),
];

export const selection = [
  reading({
    id: 'making-a-defensible-choice', title: 'What earns a place in the station design?',
    summary: 'Turn part requirements into evidence and a bounded decision.',
    prerequisites: ['life-cycle-and-release'],
    concepts: [
      ['Start with separate jobs', 'A light housing must hold the window steady. The window has to transmit the wavelengths the sensor needs. The battery must keep the electronics on overnight even near the end of its useful life. No single property covers those jobs. Give each one a limit, operating condition and way to check it.'],
      ['Screen, then qualify', '**Screening** eliminates choices that miss early limits or prioritises those worth trying. **Qualification** establishes that a specified design and manufacturing route meet requirements under defined conditions. A laboratory sheet, a trial component and several production batches can each answer different questions. A design review can approve a trial while identifying evidence still needed for qualification.'],
    ],
    sources: [s.cmh, s.nasa, s.iit],
  }),
  lesson({
    id: 'evidence-across-production-lots', title: 'Build evidence from coupons to production',
    summary: 'Keep observation error, product variability and part geometry in the qualification record.',
    prerequisites: ['making-a-defensible-choice', 'from-flakes-to-film', 'printing-and-part-quality'],
    figureAfter: 'Climb from simple to representative tests',
    concepts: [
      ['A small test can answer a small question well', 'One promising coupon is offered to justify hundreds of enclosures. A **lot** is a defined production batch that shares recorded processing conditions. **Measurement uncertainty** describes doubt in the reported value, such as uncertainty from a thickness measurement. **Lot variability** describes real differences in the specimens or production conditions. Repeating an instrument reading can help estimate measurement repeatability. It does not sample a new production lot.'],
      ['Climb from simple to representative tests', 'Test coupons for the property and direction you need. Move to a representative bonded or bolted detail to examine the load transfer. Then test an assembled part with actual supports and use conditions. This **building-block approach** connects observations at increasing levels of structural complexity. A design allowable is an approved value used for calculation under specified conditions. Its basis can require statistically representative sampling, a defined process and environmental conditioning.'],
      ['Keep the evidence label with the number', 'Record which part or coupon was tested, where it came from, the method, conditions, units and uncertainty. A model can describe a trend and the measurement can check one claim. Broader conclusions about repeated manufacture require repeated evidence. Detailed instrument selection, test interpretation and failure investigations continue in the forthcoming Materials Characterization & Failure Analysis course.'],
    ],
    example: ['Use the spread as a question', 'Three synthetic production lots gave 42, 46 and 49 GPa for one wet-conditioned coupon each, with reported measurement uncertainty of ±1 GPa per specimen. The lowest indicated value is 42 GPa. Subtracting 1 GPa gives a simple lower screen of 41 GPa for that observation. The 7 GPa range across observations and the sparse samples call for repeat coupons and more lots before declaring an allowable.'],
    practice: [['The measured lots agree closely but all tests use one unverified thickness instrument. What remains uncertain?', 'A shared measurement bias may shift every derived modulus. Compare the thickness readings with a traceable reference and evaluate the uncertainty separately from lot variability.']],
    check: ['Which sampling plan can reveal between-lot variability?', ['Repeated readings at matched locations on the same coupon', 'Matched coupons from independent production lots', 'Matched coupons from one lot measured on two instruments'], 1, 'Measurements must span distinct lots to include variation between them.'],
    sources: [s.cmh, s.nasa, s.am],
  }),
  lesson({
    id: 'screen-material-options', title: 'Apply the gates before ranking the candidates',
    summary: 'Choose a lightweight option using stated limits and conservative screening inputs.',
    prerequisites: ['evidence-across-production-lots', 'composite-load-sharing'],
    lab: 'material-selection',
    labPrompt: 'At the baseline two options pass. Raise the required wet retention from 85% to 90% and identify the remaining option. Switch the ideal index from a panel to a tie and compare the rankings before trying a mass ceiling of 0.70 kg.',
    labModelNote: 'All rows are synthetic inputs. Conservative stiffness values are supplied for the comparison and carry no statistical confidence claim.',
    equationNotation: { M: 'Material index in GPa/(Mg/m³) for a tie or GPa^(1/3)/(Mg/m³) for a panel.', E: 'Directional elastic modulus in gigapascals.', '\\rho': 'Density in megagrams per cubic metre.' },
    concepts: [
      ['Decide before looking at the ranking', 'The enclosure has a dry mass ceiling and must hold the window in alignment. An early engineering screen can ask for a minimum modulus in the main load direction for a fixed candidate-specific design. It also asks for minimum wet stiffness retention, the final stiffness divided by the initial stiffness as a percent. The eventual part needs a deflection measurement with its actual supports.'],
      ['Use the conservative value where required', 'A nominal modulus describes the listed or representative value. Here a **conservative screening value** is a deliberately lower input provided as part of the synthetic case. It gives a consistent comparison for preliminary decisions. A hard gate must pass before you rank by mass. An excellent value on one metric cannot compensate for missing a required limit on another.'],
      ['Expose sensitivity and trade-offs', 'At the baseline an aligned laminate and a metal enclosure both pass. The laminate is lighter and the metal has more wet margin. Neither is better on every criterion. A change to the wet floor can change the feasible group. Record the changed requirement and why it matters. If no option passes, consider a geometry change, new candidate or additional evidence.'],
      ['A material index depends on the shape', math`Michael Ashby’s material-selection method compares indices for a stated load and geometry. If you can resize a tension tie with fixed length to reach a target extension, compare $M=E/\rho$. For a flat panel in bending with fixed plan dimensions and variable thickness, bending stiffness grows roughly with thickness cubed. Ignoring differences in Poisson’s ratio and keeping supports and loads matched, the corresponding index is $M=E^{1/3}/\rho$. Here $E$ is directional elastic modulus in GPa, $\rho$ is mass density in Mg/m³, and $M$ is the stiffness-based material index, in GPa/(Mg/m³) for the tie or GPa to the one-third power per Mg/m³ for the panel. Higher values favour lower mass in the stated model. The lab shows these indices as separate early comparisons alongside the actual synthetic design masses.`],
    ],
    example: ['Screen three synthetic enclosures', 'The limits are at most 1.15 kg, at least 35 GPa using the supplied lower stiffness inputs, and at least 85% wet retention. The laminate has 1.00 kg, 40 GPa and 88%. Metal has 1.10 kg, 60 GPa and 95%. Filled polymer has 0.82 kg, 24 GPa and 90%. Only the laminate and metal pass every gate. The laminate wins the mass ranking. At a 90% wet floor only the metal passes.'],
    practice: [['With the original stiffness and wet limits, a new mass ceiling of 0.95 kg leaves which eligible option?', 'Neither previously passing option meets 0.95 kg. The 0.82 kg filled polymer still fails the modulus floor. No listed option passes.']],
    check: ['Which enclosure passes at a 90% wet floor, 1.15 kg mass ceiling and 35 GPa stiffness floor?', ['Laminate at 1.00 kg, 40 GPa, 88%', 'Filled polymer at 0.82 kg, 24 GPa, 90%', 'Metal at 1.10 kg, 60 GPa, 95%'], 2, 'Metal meets all three limits. Laminate misses wet retention and the filled polymer misses stiffness.'],
    sources: [s.cmh, s.nasa, s.indices],
  }),
  lesson({
    id: 'defend-the-material-package', title: 'Defend a trial build and state what would change it',
    summary: 'Combine structural, optical and energy trade-offs into a testable materials decision.',
    prerequisites: ['screen-material-options', 'nanostructured-energy-storage', 'functional-coatings'],
    concepts: [
      ['Give each function its own evidence', 'A materials review for the coastal station must approve a trial enclosure, a window and an energy module. Use the structure and process to explain the expected property. Then cite the result that covers the property at the nearest available scale. Mark ideal estimates, specimens and production performance separately. Carry any missing lot, geometry or environmental coverage into the trial plan.'],
      ['Set a gate that can overturn the choice', 'For the enclosure test representative attachments and wet-condition stiffness. For the window measure transmission and electrical drift after humidity and cleaning together where justified. For the energy module compare usable cell energy at the specified temperature, current and cycle count. Record what failure would trigger a redesign or a return to the baseline.'],
      ['Plan the part after the trial', 'Ask how the supplier will repeat the process and sample new lots. Plan replacement without discarding sound hardware when feasible. For a filled or coated part, identify material release during making, cleaning and dismantling. These choices support design review. A detailed failure investigation will require the characterisation methods taught in the forthcoming Materials Characterization & Failure Analysis course.'],
    ],
    example: ['Approve a trial with a fallback', 'Use the passing 1.00 kg synthetic laminate for the trial while the wet requirement is 85%. The fallback is the 1.10 kg metal route. Move to the fallback if the representative laminate assembly misses either alignment or the wet limit. For a novel window film, carry a service-proven window as a control and advance only after the assembled film passes both transmission and drift.'],
    practice: [['A team proposes changing the energy module on the basis of a half-cell active-material result. What condition would make the trial decision defensible?', 'Define a finished-cell comparison against the baseline at the same temperature, cycle age and discharge. Confirm that usable energy and the packaging envelope meet the station limits before changing the selected module.']],
    check: ['What should a defensible trial recommendation contain?', ['The highest isolated performance number for every constituent', 'A selected design, evidence with its scope, a pass gate and a fallback', 'A universal ranking independent of service conditions'], 1, 'A trial recommendation links the decision to present evidence and states the condition that would change it.'],
    sources: [s.cmh, s.nasa, s.chan, s.bae],
  }),
];
