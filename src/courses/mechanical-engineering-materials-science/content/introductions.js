// Explanation-only openings for each unit. Preparation text links to published lessons that teach the skill.
export default {
  statics: {
    title: 'How a structure holds still',
    summary: 'Follow a load from where it acts, through members and joints, into the ground.',
    preparation: 'Bring free-body diagrams from [Forces and friction](#course/physics-for-engineers/forces-and-friction) and torque from [Rigid-body rotation](#course/physics-for-engineers/rigid-body-rotation). Refresh components of angled forces in [Vectors and projections](#course/applied-engineering-mathematics/vectors-and-projections) before the truss lesson.',
    concepts: [
      ['A load needs a path', 'Where does the weight of a box go when you put it on a shelf? A box weighing 600 newtons (N) in the middle pushes down through two matching brackets. Each takes 300 N. Follow each push to the wall and down to the ground. This route is the load path. Now picture someone on a footbridge. The deck pushes on the beams, the beams push on the supports, and the supports push on the ground. A structure is safe only if every step of that path can carry its share. Engineers first ask which way the load travels, then how big the force is at each step.'],
      ['Drawing a body free', 'To find a force you cannot see, imagine cutting the body away from everything touching it. Replace each contact with an arrow. The picture is a free-body diagram. For a body that is not accelerating, the arrows must balance, in force and in turning effect. That balance is statics, and it gives the support forces in the first lesson.'],
      ['Where this course draws the line', 'The examples include machines, a workshop beam, a floor strip and a footbridge truss. They use the same equations, so one set of skills applies. This course gives screening calculations for simple members. A building or a bridge also needs the loads, factors and detailing rules of its design code, applied by a qualified engineer.'],
    ],
  },
  dynamics: {
    title: 'When the load moves or shakes',
    summary: 'Find out when motion adds to the force on a support.',
    preparation: 'Use work and energy from [Work, energy and power](#course/physics-for-engineers/work-energy-power) and the spring–mass response from [Driven response and damping](#course/physics-for-engineers/oscillator-response).',
    concepts: [
      ['Acceleration adds load', 'Why does a lift feel heavier as it starts upwards? A cable holding a load at rest carries its weight. Start the lift upwards and the cable must also accelerate the load, so it pulls harder. A spinning part with a little extra mass on one side tugs on its bearings every turn. These are inertial loads. They come from changes in motion. They can add to the load on a support or reduce it.'],
      ['Sudden and repeated loads', 'Set a crate on a shelf gently, then drop it from a hand\'s height. The shelf bends further the second time because it must absorb the crate\'s motion. A regular push near a structure\'s natural rhythm can make it shake far more than the same push held steady. One full repeat is a cycle. The number of cycles per second is the frequency, in hertz (Hz). Repeated changes can eventually crack a part. This is fatigue.'],
    ],
  },
  'stress-and-strain': {
    title: 'From force and stretch to material properties',
    summary: 'Learn the two quantities that let a test on a small specimen describe a large structure.',
    preparation: 'Review unit conversion and scaling in [Units and scaling](#course/applied-engineering-mathematics/units-and-scaling) and the idea of a slope in [Rates and derivatives](#course/applied-engineering-mathematics/rates-and-derivatives).',
    concepts: [
      ['Compare by stress and strain', 'Why can a thin strap break under the same weight? Spread the same pull over less area and each square millimetre carries more. Yield means the material starts to change shape permanently. Stress is force per area, measured here in newtons per square millimetre. Strain is the stretch as a fraction of the original length. A material test records both, so we can compare specimens with different starting dimensions.'],
      ['One graph, many properties', 'Pull a metal bar until it breaks and plot stress against strain. The steep start shows stiffness. The bend shows where it stops springing back. The peak shows its strength, and the strain at the end shows how much it stretches before it breaks. The unit builds up to reading all of these from one plot. Test conditions and specimen shape matter when comparing results.'],
    ],
  },
  'shear-torsion-combined': {
    title: 'Sliding, twisting and mixed loading',
    summary: 'Extend stress to forces that slide material and to states with several stresses at once.',
    preparation: 'Torque and power come from [Rigid-body rotation](#course/physics-for-engineers/rigid-body-rotation). The rotation of an element uses the trigonometry and components in [Vectors and projections](#course/applied-engineering-mathematics/vectors-and-projections).',
    concepts: [
      ['Not all stress pulls', 'Why do scissors slide their blades past each other? A bolt joining two plates that pull apart sideways feels the plates trying to slide past each other across it. It is loaded like paper between the blades of scissors. Shear acts along the cut. A shaft carrying a motor\'s torque is also loaded in shear, with the outside of the shaft most stressed.'],
      ['Many stresses at one point', 'Real parts carry pressure, bending and torque together. At a small piece of material the stress depends on the direction you look. One orientation has the largest pull and no shear. Finding it lets you compare a complicated state with the single yield strength a tensile test gives.'],
    ],
  },
  'beams-and-columns': {
    title: 'Bending, sag and buckling',
    summary: 'Follow bending from the diagram of internal forces to stress, deflection and column failure.',
    preparation: 'Areas under diagrams are integrals. Review them in [Accumulation and balance](#course/applied-engineering-mathematics/accumulation-and-balance). Bring the equilibrium skills from the Statics unit.',
    concepts: [
      ['Where a beam is stressed most', 'Why is a shelf stiffer on edge? A plank resting on two ends sags under a central load. The top shortens and the bottom stretches. The neutral line between them does neither. The bending effect changes along the length, and a diagram of it shows where to look. The unit starts by drawing that diagram, then turns it into stress and sag.'],
      ['Shape counts as much as material', 'Stand a plank on its edge and it barely bends. A deep, hollow section carries load with little material. A long, thin strut loaded along its length can fail another way. It bows sideways and collapses suddenly while the material is still far from crushing. The last lesson explains that stability limit.'],
    ],
  },
  'fracture-fatigue-creep': {
    title: 'Failure that depends on time and flaws',
    summary: 'Meet the three ways parts fail below their static strength: cracks, repeated loading and slow flow.',
    preparation: 'Statistical scatter is introduced in [Variation and uncertainty](#course/probability-statistics-data-analysis/variation-and-uncertainty). Growth rates use [Rates and derivatives](#course/applied-engineering-mathematics/rates-and-derivatives). The fatigue chart uses [Exponentials and logarithms](#course/applied-engineering-mathematics/exponentials-and-logarithms). Each equal step on its cycle axis means ten times as many cycles.',
    concepts: [
      ['A small flaw can win', 'Why can a scratched bracket break early? A bar with a scratch can break at a load a clean bar survives. The scratch interrupts the path through which the material carries load. A sharp crack concentrates stress at its tip, and some materials cannot blunt it. Fracture mechanics asks how large a crack can be before it runs.'],
      ['Repetition and heat', 'A paperclip bent back and forth snaps after a few bends, even if it survives the first. That is fatigue. A lead pipe left under load sags slowly over years. That is creep. This unit compares both effects and introduces the evidence needed to interpret a life estimate.'],
    ],
  },
  'atoms-to-microstructure': {
    title: 'Why materials behave as they do',
    summary: 'Connect atom stacking, defects and phases to the properties seen in the tensile test.',
    preparation: 'You need school-level atomic structure and the idea of a mixture. The MIT [3.091SC syllabus](https://ocw.mit.edu/courses/3-091sc-introduction-to-solid-state-chemistry-fall-2010/pages/syllabus/) lists a fuller treatment of bonding and crystals.',
    concepts: [
      ['Structure sets property', 'Why can two steel blades wear differently? A grain is a patch of crystal whose atoms form a repeating pattern in one orientation. The size and arrangement of grains are part of the microstructure, the detail visible under a microscope. Grain boundaries can interrupt sliding of atomic layers. Aluminium and steel are both metals. Aluminium is far lighter, and steel is far stiffer. The reasons lie in the atoms, how strongly they bond and how they stack. Heat treatment and alloying change the stacking and the defects inside, which is why the same steel can be soft or hard.'],
      ['Maps of what forms', 'A phase is a physically uniform form of a material, such as a liquid alloy or a solid solution with a particular crystal structure. A phase diagram shows which phases coexist at equilibrium for a given composition and temperature. Metallurgists use it to plan casting, solders and heat treatment.'],
    ],
  },
  'material-classes': {
    title: 'Metals, polymers, ceramics and composites',
    summary: 'Compare the four main material classes before choosing among them.',
    preparation: 'The unit uses bonding, defects and the stress–strain curve from earlier units. Fracture toughness from the failure unit is needed for ceramics.',
    concepts: [
      ['Four families, four personalities', 'Why choose a different material for a handle and its blade? We group materials by what holds them together. Many metals combine strength with high fracture toughness and can be shaped. Polymers are light and easy to form. Many are soft and sensitive to temperature and time. Many ceramics are hard and heat-resistant but can crack with little warning. Composites combine two materials to get a mix none has alone.'],
      ['Compare per kilogram', 'Parts that move or fly cost more when heavy. Dividing a property by density shows which material gives the most stiffness or strength per kilogram. The answer often surprises people. Steel, aluminium and titanium have almost the same stiffness per kilogram.'],
    ],
  },
  'selection-and-service': {
    title: 'Choosing and protecting a material',
    summary: 'Turn a requirement into a ranked shortlist and check what the environment will do to it.',
    preparation: 'Log–log charts use [Exponentials and logarithms](#course/applied-engineering-mathematics/exponentials-and-logarithms). Trade-off reasoning is developed in [Trade studies](#course/systems-engineering/trade-studies).',
    concepts: [
      ['A requirement becomes a ranking', 'Which lightweight rail survives a wet site? A hard requirement can rule a material out before ranking. For example, reject any rail over 35 kg. Then compare the remaining rails for stiffness. Writing the mass as a formula and eliminating the free dimension leaves a single combination of properties to maximise. That is a performance index. Ranking by it is a quick, objective first screen, before cost and manufacture.'],
      ['The part must last', 'Materials expand with heat, corrode in damp air and change when welded or cast. A part that passes a strength check on paper can still fail from a joint between two metals or a heat-affected zone. The unit adds these service and process effects to the selection.'],
    ],
  },
  'analysis-and-validation': {
    title: 'Trusting a structural calculation',
    summary: 'See how finite element results are built, checked against evidence and used in a design review.',
    preparation: 'Review matrix solving in [Direct linear solvers](#course/numerical-methods/direct-linear-solvers), convergence in [Error and convergence](#course/numerical-methods/error-and-convergence) and the credibility framework in [Verification and validation](#course/modeling-simulation/verification-and-validation).',
    concepts: [
      ['A model is a set of choices', 'How can you trust a prediction of shelf sag? A support represents a choice about what can move. An end may be free to turn or locked in place. A computer can analyse a complicated part by splitting it into many small elements. The result depends on how the pieces join (the mesh), the supports, the loads and the material data. Each is a choice, and each can be wrong without the picture looking wrong.'],
      ['Evidence earns trust', 'A solver can be correct and the model still wrong. Checks of equilibrium, mesh refinement and hand calculations show that the solution is sound. Comparison with a test shows whether the model fits the real structure. A design review uses both.'],
    ],
  },
};
