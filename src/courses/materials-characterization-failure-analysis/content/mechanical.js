import { lesson, math, reading } from './lesson.js';
import { sources } from './sources.js';

export const mechanical = [
  reading({
    id: 'choose-a-load-test',
    title: 'Choose a load test',
    summary: 'Pick the test suited to the way a part has to carry load.',
    outcome: 'Match a load or service condition to a mechanical property.',
    prerequisites: ['start-with-the-decision', 'sampling-and-uncertainty'],
    intuition: 'What kind of test matches a bracket that rattles loose? A fastener can bend, dent, break during a knock or stretch slowly in a hot enclosure. Each calls for a different measurement.',
    concepts: [
      ['Start with how the load arrives', 'Record the direction and timing of the load. A kilonewton (kN) is 1000 newtons (N). One cycle per second is one hertz (Hz). A tension test pulls a specimen. A compression test pushes it. An indentation presses a hard tip into the surface. An impact loads it rapidly. Repeated loads and long warm holds act over different times. Match temperature, direction, rate and geometry to the question.'],
      ['Separate geometry from response', 'A wide strip usually needs more force than a narrow strip to reach the same fractional stretch. Divide force by the original cross-sectional area to get engineering stress. One newton per square millimetre is one megapascal (MPa). Divide length change by the original length over which extension is measured to get engineering strain. Compare both quantities for the material and direction tested.'],
      ['Name the change you care about', 'Stiffness describes resistance to changing shape. Strength describes the stress at a stated limit such as permanent deformation or maximum load. Crack resistance describes how a sharp crack behaves. A hard surface can still be brittle, meaning that it fractures with little permanent deformation. Tests use stored energy, heat or moving parts and need the laboratory’s guarding and approved fixtures.'],
    ],
    sources: [sources.mechanics, sources.fracture, sources.iitg],
  }),
  lesson({
    id: 'tensile-stress-strain',
    checkRevision: 2,
    title: 'Read a tensile stress–strain curve',
    summary: 'Convert a load record and identify meaningful parts of its curve.',
    outcome: 'Calculate engineering stress, strain and initial slope from specimen measurements.',
    prerequisites: ['choose-a-load-test'],
    relevance: 'Optional refresher. [Tensile test and stress–strain curve](#course/mechanical-engineering-materials-science/tensile-test-and-stress-strain-curve).',
    intuition: 'How much did the marked length actually stretch? Two test pieces, called coupons, have different widths. The wider one carries more force at the same stress and thickness. The original dimensions let you compare what the material experienced.',
    concepts: [
      ['Divide by original dimensions', math`Measure the original cross-sectional area $A_0$ in mm² and the original gauge length $L_0$ in mm. The original gauge length is the distance between two marks before pulling. Read how much those marks move apart. At force $F$ in N and extension $\Delta L$ in mm, engineering stress is $\sigma=F/A_0$ in MPa (1 N/mm² = 1 MPa) and engineering strain is $\varepsilon=\Delta L/L_0$, a dimensionless ratio. Report strain as a ratio or multiply it by 100 for percent. The crosshead moves the grip. Its travel can include slip inside the grip and bending of the machine itself.`],
      ['Read the slope and the offset', math`Elastic deformation recovers on unloading. The symbol $\Delta$ means a change. Divide the change in stress by the change in strain along the initial straight section. The slope $E=\Delta\sigma/\Delta\varepsilon$ is the elastic modulus in megapascals (MPa). A gigapascal (GPa) is 1000 MPa. Yield denotes the onset of appreciable permanent change. For a smooth transition, a 0.2% offset proof stress uses a line parallel to the elastic slope, starting at strain 0.002 at zero stress. Its intersection with the loading curve defines the reported stress when the method specifies that offset. The six A-T1 readings are too sparse to give a reliable proof stress.`],
      ['Read the maximum and what follows', 'Ultimate tensile strength is the maximum engineering stress on the curve. A ductile specimen can form a local neck, a narrowed region, before separating. Engineering stress still divides by original area. True stress divides by the instantaneous area. Once necking starts, the gauge strain is an average and local stress or strain needs separate measurements or a model. Match orientation, strain rate and environment and check fracture location.'],
    ],
    example: ['Read one elastic point', 'Synthetic coupon A-T1 has an original 20 mm² section and a 50 mm gauge. At 2,000 N and 0.025 mm extension, engineering stress is 2,000 ÷ 20 = 100 MPa and strain is 0.025 ÷ 50 = 0.0005, or 0.05%. On the assumed straight line through zero, 100 MPa ÷ 0.0005 = 200,000 MPa = 200 GPa. In a real test, fit the elastic region over several valid points.'],
    applications: `**Compare with a measured record.** The National Institute of Standards and Technology (NIST) published the result for specimen T3 in its 2022 Additive Manufacturing Benchmark Test Series (AM Bench). The as-built, additively manufactured nickel alloy IN625 specimen was tested at room temperature at a nominal strain rate of 0.001 s⁻¹. Stereo digital image correlation, which follows a pattern on the specimen in camera images, gives engineering strain over a 25.4 mm virtual gauge. The study cites the subsize specimen geometry in ASTM E8/E8M-21. The machined specimen has a nominal gauge section of 6 mm × 4 mm. The three unaltered rows below surround the maximum in the 688-row record. They retain the published time, strain and stress units.

| Time (s) | Engineering strain (m/m) | Engineering stress (MPa) |
| ---: | ---: | ---: |
| 275.47565 | 0.263845 | 1037.19921 |
| 275.9756 | 0.264489 | 1038.563785 |
| 276.4756 | 0.265019 | 1036.812241 |

The middle row has the highest recorded engineering stress, about 1,039 MPa, at 26.45% engineering strain. Compare the two neighbours to see the peak. The full file establishes that this is the recorded maximum. This is a measured result for one specimen at the stated conditions. The steel-like teaching trace uses different dimensions and synthetic loads. Data by Habib, Weaver, Mates and Levine, NIST, v1.0.0. [Dataset record](https://doi.org/10.18434/mds2-2760) · [Source CSV](https://data.nist.gov/od/ds/mds2-2760/SpecimenT3_stress_strain.csv) · [NIST Open License](https://www.nist.gov/open/license).`,
    lab: 'stress-strain',
    labOptions: { area: 20, gauge: 50, row: 1 },
    labPrompt: 'Move from row 2 to the final row of A-T1. Does it have the highest stress? Compare the last two readings without changing area or gauge length.',
    practice: [
      ['A 25 mm² coupon carries 3.0 kN and stretches 0.040 mm over a 40 mm gauge in the linear region. Estimate its modulus.', '3,000 N ÷ 25 mm² = 120 MPa. The strain is 0.040 mm ÷ 40 mm = 0.001. The slope estimate is 120,000 MPa, or 120 GPa.'],
      ['Would dividing the peak force by the necked area give the ultimate engineering strength?', 'Use the original area for ultimate engineering strength. A force divided by the necked area gives an area-average true stress at the same instant.'],
    ],
    check: ['Which stress is the ultimate tensile strength in an engineering plot?', ['The maximum load divided by the smallest area of the neck.', 'The load at separation divided by the original cross-sectional area.', 'The maximum load divided by the original cross-sectional area.'], 2, 'The engineering quantity uses the peak load and the common original-area denominator.'],
    sources: [sources.mechanics, sources.fracture, sources.tensileData, sources.tensilePaper],
  }),
  lesson({
    id: 'compression-hardness-and-impact',
    title: 'Distinguish compression, hardness and impact tests',
    summary: 'Match a bulk load, a surface impression and a sudden strike to the right comparison.',
    outcome: 'Specify a control for each test and separate a fixture response from a specimen response.',
    prerequisites: ['tensile-stress-strain'],
    intuition: 'Why might a long sample bend instead of crushing? A laminate buckles in compression, a bracket edge dents and a notched metal coupon breaks under a pendulum.',
    concepts: [
      ['Check compression geometry and alignment', 'Buckling means bending sideways under a push along the length. In compression, engineering stress and strain can use negative signs for force and length change, or a declared convention that displays positive magnitudes. End friction can cause a short ductile specimen to bulge outward. A slender specimen may buckle before the material crushes. Use a suitable support and geometry, check alignment and record where failure occurred. Match ply direction and thickness for composite coupons.'],
      ['Use a declared hardness scale', 'Indentation hardness describes resistance to a permanent impression under a stated contact. A Vickers test measures diagonals from a diamond impression at known force. For Rockwell hardness, press lightly and read the depth. Press hard, return to the light load and read again. The instrument converts the increase in depth to a number on the named scale. A smaller increase means a harder material on that scale. Report scale, load, location and dwell time. Surface roughness, an edge or a nearby substrate can change the result. Hardness-to-strength conversions need a supported material-specific relation.'],
      ['Measure impact energy under matched conditions', 'A Charpy impact test breaks a notched bar with a pendulum. The loss of pendulum energy, corrected for machine losses, estimates the energy absorbed during fracture. Notch, specimen dimensions, orientation and temperature matter. Report energy in joules (J) for that geometry. Measuring resistance to crack growth requires a separate test.'],
    ],
    example: ['Compare three different results', 'A laminate coupon buckles before crushing, so the maximum load describes that test geometry and fixture. In a separate Vickers comparison, equal forces on two metal surfaces give mean diagonals of 40 and 50 µm. With the same tip and load, divide by the square of the mean diagonal to compare hardness. The smaller impression gives (50 ÷ 40)² = 1.56 times the hardness. Two equally notched bars absorb 38 J and 21 J at different temperatures. Retest replicated bars at both temperatures to measure the temperature effect.'],
    practice: [
      ['An unsupported laminate coupon bows before maximum force. What should the report distinguish?', 'Report the bowed geometry and support conditions. Compare a suitable compression fixture before interpreting the peak as a material crushing limit.'],
      ['Two records both read 50 on different hardness scales. What information allows a comparison?', 'Identify the scales, force and specimen conditions. Use a supported conversion for that material or repeat the test on a common scale.'],
    ],
    check: ['Which evidence compares impact response across two bracket lots?', ['A Charpy test on matched notched coupons at the same temperature.', 'A hardness test on matched coupons at the same temperature.', 'A tensile test on matched smooth coupons at the same temperature.'], 0, 'Matching notch and test temperature isolates the lot comparison for this impact test.'],
    sources: [sources.iitg, sources.hardness, sources.rockwell, sources.striker, sources.impact, sources.damage],
  }),
  lesson({
    id: 'fracture-toughness',
    title: 'Compare stress intensity and toughness',
    summary: 'Estimate the effect of a crack and check what qualifies a toughness value.',
    outcome: 'Calculate the opening stress intensity and state when comparison is valid.',
    prerequisites: ['tensile-stress-strain'],
    relevance: 'Optional refresher. [Stress concentration and fracture](#course/mechanical-engineering-materials-science/stress-concentration-and-fracture).',
    intuition: 'How can a small edge crack matter under a modest pull? An aircraft instrument bracket cracks near an edge at a stress below smooth-coupon yield.',
    concepts: [
      ['Account for a sharp crack', 'The opening load pulls the two crack faces apart. Nominal stress averages the pull across a chosen section. We measure it in megapascals (MPa). Close to a sharp crack, the stress field concentrates. This opening action is called Mode I. The stress intensity factor expresses the strength of this near-tip field for a linear elastic body. It is sometimes called the crack driving value. It differs from the stress at the tip itself. For a small edge crack in a wide plate under uniform tension, a geometry multiplier near 1.12 is a useful approximation.'],
      ['Use compatible conditions', math`In this example the stress intensity factor is $K_I$. The constant $\pi$ is about 3.142. For a geometry factor $Y$, use $K_I=Y\sigma\sqrt{\pi a}$. Here $Y$ is dimensionless, $\sigma$ remote tensile stress in MPa and $a$ crack length in metres, so $K_I$ is in MPa√m. This assumes the material near the crack is mostly elastic and the crack is small compared with the plate width. A test can provide a plane-strain fracture toughness $K_{Ic}$ only when thickness, crack and remaining section satisfy validity criteria and plasticity near the tip is limited. Plane strain means the thick specimen constrains deformation through its thickness near the crack. When the stress intensity reaches the toughness under matching conditions, the crack is expected to run and the part can break suddenly.`],
      ['Keep the specimen and crack type', 'Repeated loads can grow a sharp starter crack before the test. This concentrates stress more strongly than a blunt machined notch. Record crack length, orientation, thickness, temperature and loading rate. Some materials need an elastic–plastic fracture method. In a laminate, layers can separate. This is called delamination. Measure the energy released per unit area of separation and record how much the layers open or slide. The opening toughness of a metal has different units.'],
    ],
    example: ['Estimate the stress intensity', math`For 80 MPa, a 2.0 mm edge crack ($a=0.0020$ m) and $Y=1.12$, compute $1.12\times80\times\sqrt{\pi\times0.0020}=7.10$ MPa√m. A hypothetical valid toughness of 25 MPa√m at the same conditions exceeds this calculated stress intensity. The comparison addresses immediate opening under the assumptions. Further loading cycles can still extend the crack.`],
    lab: 'edge-crack',
    labOptions: { length: 2, stress: 80 },
    labPrompt: 'Keep the pull at 80 MPa. Quadruple the crack length from 2 to 8 mm. What happens to the stress intensity? Now raise the stress to 160 MPa. Does the crack reach the assumed toughness?',
    labModelNote: 'Assume a wide plate in tension, a small edge crack and mostly elastic behaviour. Check the width and the assumed toughness separately before using such a comparison. At or above the toughness, the model predicts sudden crack growth. It gives no fatigue forecast.',
    practice: [
      ['If crack length quadruples at unchanged stress and geometry factor, how does the stress intensity change?', 'Its square-root dependence doubles the value. Recheck the small-crack assumption and geometry factor before using the result.'],
      ['Can a thin coupon’s provisional critical value be reported as plane-strain toughness?', 'Check the method’s size and validity limits first. Report a provisional value with the limiting conditions when they are unsatisfied.'],
    ],
    check: ['Why does a blunt-notch impact result fail to establish a valid plane-strain fracture toughness?', ['It lacks a force reading at the end of the initial linear load range.', 'It reports absorbed energy without dividing it by the original area.', 'It measures absorbed impact energy with a different notch and geometry.'], 2, 'Geometry, crack acuity and validity requirements govern the toughness interpretation.'],
    sources: [sources.mechanics, sources.fracture, sources.planeStrain, sources.impact],
  }),
  lesson({
    id: 'fatigue-testing',
    title: 'Read fatigue tests and runouts',
    summary: 'Read cycles to failure alongside tests that stop before a specimen breaks.',
    outcome: 'Calculate stress amplitude and ratio and distinguish failures from censored lifetimes.',
    prerequisites: ['fracture-toughness'],
    intuition: 'What can a test tell you if you stop before the part breaks? A bracket survives one high load, then cracks after thousands of repeated lower loads.',
    concepts: [
      ['Describe the load cycle', math`Fatigue is damage that develops under repeated loads. The peak is the highest stress. The range is the gap from lowest to highest. The amplitude $\sigma_a=(\sigma_{\max}-\sigma_{\min})/2$ is half the stress range. Here $\sigma_{\max}$ is the maximum stress and $\sigma_{\min}$ the minimum stress in the cycle. All three stresses are in MPa. The stress ratio $R=\sigma_{\min}/\sigma_{\max}$ is dimensionless for nonzero maximum stress. Report frequency, environment and surface condition too. The same amplitude can have a different mean stress and fatigue response.`],
      ['Read the cycles axis by ratios', 'A stress–life plot pairs amplitude with cycles to failure. On a logarithmic cycles axis, the step from ten thousand to a hundred thousand takes the same width as the step from a hundred thousand to a million. Both multiply life by ten. Two coupons can fail at different lives under the same nominal loading. Retain those individual results. The two synthetic groups below use a stronger alloy than A-T1, with an assumed tensile strength of 600 MPa. Both peak stresses stay below it. An arrow means the specimen survived until observation stopped.'],
      ['Keep runouts and avoid unsupported extrapolation', 'A runout means the specimen is still intact when observation ends. Its life is known to exceed the stopping count under that test definition. It is a censored result, meaning only a bound is observed. It neither supplies a failure count nor establishes infinite life. A stress–life test counts cycles to failure or to the stopping point for a specimen. A crack-growth test tracks how much an existing crack extends per cycle.'],
    ],
    example: ['Read a bracket cycle', 'The synthetic maximum stress is 180 MPa and minimum is 20 MPa. The amplitude is (180 − 20) ÷ 2 = 80 MPa and the ratio is 20 ÷ 180 = 0.111. If a coupon survives to 1,000,000 cycles before stopping, report a runout at that count and those conditions. Compare it with failed specimens using a method that includes censoring.'],
    lab: 'fatigue',
    labOptions: { amplitude: 120 },
    labPrompt: 'These two groups use a ratio of 0.1, different from the 80 MPa example. Switch from 120 to 180 MPa. Compare failures with stop marks. Which group has a known middle failure life?',
    practice: [
      ['A cycle runs from −30 MPa to +90 MPa. What are amplitude and stress ratio?', 'Amplitude is (90 − (−30)) ÷ 2 = 60 MPa. The ratio is −30 ÷ 90 = −0.333.'],
      ['Can a stopped test at 1,000,000 cycles be averaged with failure lives as if it had failed?', 'Its lifetime is bounded below by the stopping count under the test definition. Use a method that accounts for censoring or report it separately.'],
    ],
    check: ['A coupon at 80 MPa amplitude is a runout at one million cycles. What is the justified reading?', ['The observed failure count for this coupon is one million cycles.', 'The coupon survived through one million cycles in this test.', 'The group can sustain one million cycles at this amplitude in service.'], 1, 'The recorded runout provides a lower bound for that specimen under the test conditions.'],
    sources: [sources.mechanics, sources.fatigueLife, sources.crackGrowth, sources.censoring],
  }),
  lesson({
    id: 'creep-testing',
    title: 'Measure creep over time',
    summary: 'Interpret a warm load hold with its temperature, stress and strain limits.',
    outcome: 'Estimate a creep strain rate over a stated interval and distinguish stress relaxation.',
    prerequisites: ['tensile-stress-strain', 'what-heating-reveals'],
    intuition: 'Can a clamp keep stretching under a steady pull? A loaded clamp still deforms after the initial elastic extension while an enclosure stays warm.',
    concepts: [
      ['Hold a condition and measure the other quantity', 'Creep measures how the length changes while a steady load or stress stays on. Some tests hold force, so stress based on the actual section can rise as the specimen narrows. Log temperature and whether force or stress was controlled. A stress relaxation test holds deformation and measures the fall in stress.'],
      ['Read the shape and rate', 'A creep curve can show an initially falling rate, a roughly steady rate and later acceleration. These are called primary, secondary and tertiary creep. Some materials or conditions do not show all three stages. Calculate a rate by dividing change of strain by elapsed time after checking temperature and instrumentation drift.'],
      ['Validate extrapolation for the same mechanism', 'Match the material condition, load and temperature range. Test control specimens to check thermal expansion and frame drift. A test at a higher temperature can activate different mechanisms. Several days of apparently steady creep alone cannot establish years of safe service.'],
    ],
    example: ['Find a local rate', 'After the initial stretch, a clamp coupon increases from 0.0020 strain at 10 h to 0.0026 at 30 h. Mean strain rate over that interval is 0.0006 ÷ 20 h = 0.000030 h⁻¹. This is 0.0030 percentage points of strain per hour. Check whether strain rate rises later before using this trend.'],
    practice: [
      ['A test holds strain fixed and the recorded stress falls. Which response does it measure?', 'Stress relaxation. A creep test observes deformation during a sustained stress or load.'],
      ['A coupon gains 0.0004 strain in 8 h during a stable hold. What is its mean rate?', '0.0004 ÷ 8 h = 0.00005 h⁻¹, or 0.005 percentage points per hour.'],
    ],
    check: ['Which follow-up supports a creep claim at service temperature?', ['Extend a hotter hold until the deformation rate is nearly constant.', 'Repeat holds at service conditions and check instrument drift.', 'Compare short and long holds at different loads and temperatures.'], 1, 'Direct tests reduce uncertainty about mechanism and distinguish sample strain from instrument drift.'],
    sources: [sources.mechanics, sources.fracture],
  }),
];
