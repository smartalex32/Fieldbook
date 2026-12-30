import { asce7, eurocodes, mit2001, mit2001Readings, oscillations, staticExamples, statics } from './sources.js';

export const staticsLessons = [
  {
    id: 'equilibrium-and-free-bodies',
    title: 'Equilibrium and free-body diagrams',
    summary: 'Draw the loads and supports on a plank or beam, then find the support forces that hold it still.',
    outcome: 'Draw a free-body diagram for a simply supported beam and solve for its two support reactions.',
    minutes: 14,
    intuition: 'Which end of a plank takes more weight? A plank spans a ditch and a person stands on it. Each bank pushes up on an end of the plank. The two pushes together must carry the person, and the nearer bank must push harder. Statics turns that sentence into numbers.',
    lab: 'plank',
    labPrompt: 'Move the load from 1.5 m to 3 m from A. Which reaction grows? Check that the two still add to 6 kN.',
    labModelNote: 'Ignore the weight of the plank. The pin and roller let the ends turn freely.',
    concepts: [
      {
        title: 'Cut the body free',
        text: 'A free-body diagram shows one body on its own, with every outside push and pull drawn as an arrow. The outside actions are the loads (given) and the reactions (unknown forces from supports). A roller pushes square to its track. A pin can also push sideways. Draw one unknown force for the roller and two components for the pin. A fixed (built-in) support also resists rotation, so it has two force components and a turning effect called a moment. A kilonewton (kN) is 1000 N. Name each unknown before writing any equation.',
      },
      {
        title: 'Balance forces and moments',
        text: String.raw`A body that stays still is in static equilibrium. Count anticlockwise turns as positive and clockwise turns as negative. The symbol Σ means to add the signed values. In a flat (two-dimensional) problem three conditions must hold. \[\sum F_x=0,\qquad \sum F_y=0,\qquad \sum M_A=0.\] Here \(F_x\) and \(F_y\) are force components in newtons (N), and \(M_A\) is the moment in newton-metres (N·m) about any point \(A\). A moment is force times the perpendicular distance from the point to the force's line of action. Take moments about a point where an unknown force acts. That force then has zero arm and drops out of the equation.`,
      },
      {
        title: 'Replace distributed loads and know the limits',
        text: String.raw`A load spread evenly over length L along a beam, such as the beam's own weight, has intensity \(w\) in N/m. For equilibrium it can be replaced by one resultant force \(wL\) (N) acting at the centroid, the middle of a uniform load. A two-dimensional body has three equilibrium equations. If a support set has more than three unknowns, the beam is statically indeterminate, and equilibrium alone cannot find them. The deformation of the beam must be added, as later lessons show. This calculation treats loads as steady and the supports as ideal.`,
      },
    ],
    examples: [{
      title: 'A 4 m beam with a 6 kN load',
      text: String.raw`A beam spans \(L=4\) m between a pin at A and a roller at B. A 6 kN downward load acts 1.5 m from A. Take moments about A: \(R_B(4\ \text{m})-(6\ \text{kN})(1.5\ \text{m})=0\), so \(R_B=2.25\) kN upward. The vertical forces then give \(R_A=6-2.25=3.75\) kN upward. The nearer support carries the larger share, as the plank story suggested. With no horizontal load, the pin's horizontal reaction is zero.`,
    }],
    questions: [
      {
        prompt: 'A 5 m beam is pinned at A and rests on a roller at B. A uniform load of 2 kN/m covers its whole length. What vertical force does each support supply?',
        answer: 'The resultant is (2 kN/m)(5 m) = 10 kN, acting at the 2.5 m midpoint. Moments about A give R_B(5 m) = (10 kN)(2.5 m), so R_B = 5 kN. Then R_A = 10 − 5 = 5 kN. By symmetry each support carries half the total load.',
      },
      {
        prompt: 'A cantilever is fixed to a wall at one end and has a 3 kN downward load at the free end, 2 m from the wall. What reactions does the wall supply?',
        answer: 'Vertical balance gives a 3 kN upward force at the wall. Moments about the wall give a reaction moment of (3 kN)(2 m) = 6 kN·m, opposing the rotation the load causes. The wall supplies both a force and a moment because the fixed support resists rotation.',
      },
      {
        prompt: 'A student draws a roller support with a horizontal reaction arrow to resist a sideways wind load. What is wrong?',
        answer: 'A roller can push only perpendicular to its rolling surface, so it cannot resist a sideways load along that surface. The sideways load needs a pin or another restraint. Checking each support against what it can physically supply is the quickest error check on a free-body diagram.',
      },
    ],
    takeaways: ['Draw the free-body diagram first and name every unknown.', 'In two dimensions use ΣFx = 0, ΣFy = 0 and ΣM = 0.', 'Take moments about a point where an unknown force acts to remove it.'],
    related: ['structural-loads-and-safety', 'trusses-and-internal-forces'],
    sources: [statics, staticExamples, mit2001],
  },
  {
    id: 'structural-loads-and-safety',
    title: 'Structural loads, load paths and safety factors',
    summary: 'Sort the loads a structure carries, trace where they go, and combine them with a margin.',
    outcome: 'Combine dead and live loads with illustrative factors and compute a factor of safety.',
    minutes: 12,
    prerequisites: ['equilibrium-and-free-bodies'],
    intuition: 'How much floor rests on one beam? A workshop floor beam carries its own weight, the boards above it and whatever people and equipment sit on it. Some of that load never changes and some comes and goes. A designer must decide which combination to check, and by how much to stay below failure.',
    concepts: [
      {
        title: 'Kinds of load and the load path',
        text: 'A dead load is permanent weight, such as the structure and its fixed fittings. A live load comes and goes, such as people, stored goods or a hoisted weight. Environmental loads come from wind, snow, temperature change and earthquakes. Operating loads, such as pressure or machine thrust, apply to mechanical parts. A load path is the route a load follows from where it acts, through members and joints, into the supports and the ground. A civil floor, a bridge girder and a crane beam all work this way. Finding the path shows which member must carry each load.',
      },
      {
        title: 'Combine loads, then keep a margin',
        text: String.raw`Loads rarely peak together, so a designer checks combinations. In limit-state design, each way the structure might cease to work is checked. Each load type is multiplied by a factor chosen for its uncertainty. The classroom example uses the illustrative combination \(1.2D+1.6L\), with dead load \(D\) and live load \(L\) in the same force or force-per-length units. ASCE 7, the American Society of Civil Engineers load standard, and the European structural codes called the Eurocodes show how real jurisdictions define loads and combinations. The factor of safety (FS) compares capacity, the load a part can carry, with demand, the load it must carry. \[\text{FS}=\frac{\text{capacity}}{\text{demand}}.\] Both must be in the same unit and refer to the same failure mode, for example the force that leaves a permanent stretch (yield) against the applied force.`,
      },
      {
        title: 'Where this course stops',
        text: 'This course gives screening calculations for simple members under steady, idealised loads. It does not replace a design code, which sets load values, combinations, material factors and detailing rules for a building, bridge or pressure vessel. A screening result says whether a concept is plausible and which check governs. A licensed engineer working to the governing standard decides whether a real structure is safe.',
      },
    ],
    examples: [{
      title: 'A floor-beam strip',
      text: String.raw`A floor beam supports a strip 3 m wide. The floor's dead load is 1.5 kN/m², and the live load is 2.0 kN/m². Dead load per metre of beam: \((1.5\ \text{kN/m}^2)(3\ \text{m})=4.5\) kN/m. Live load per metre: \((2.0)(3)=6.0\) kN/m. The service (unfactored) total is 10.5 kN/m. The illustrative combination \(1.2D+1.6L\) gives \(1.2(4.5)+1.6(6.0)=5.4+9.6=15.0\) kN/m. The factored load is 43% above the service load, and live load dominates because it is both larger and more heavily factored.`,
    }],
    questions: [
      {
        prompt: 'A tie rod can carry 120 kN before it yields. Its largest expected working force is 45 kN. What factor of safety against yield does it have?',
        answer: 'FS = capacity / demand = 120 kN / 45 kN = 2.67. The rod could carry about 2.7 times the expected force before yield, under the stated failure mode and a force known to that accuracy.',
      },
      {
        prompt: 'A bracket has D = 3 kN and L = 4 kN. Use the illustrative combination 1.2D + 1.6L. What factored load results?',
        answer: '1.2(3 kN) + 1.6(4 kN) = 3.6 + 6.4 = 10.0 kN. The service total is 7 kN, so the factored load is about 43% larger.',
      },
      {
        prompt: 'A report says "factor of safety 2, so the structure survives any overload twice the working load". What is the weakness in this claim?',
        answer: 'A factor of safety applies to one named failure mode and one load. A column might buckle, a joint might fatigue or a beam might deflect too much before yield. Overloads may also arrive in a different place or direction from the working load. The claim holds only for the checked mode, load and uncertainty.',
      },
    ],
    takeaways: ['Dead loads stay, live loads come and go, and the load path shows which member carries what.', 'Factor of safety is capacity over demand for one named failure mode.', 'Real design needs the governing code. This course screens concepts.'],
    related: ['trusses-and-internal-forces', 'hoist-beam-design-review'],
    sources: [mit2001, asce7, eurocodes],
  },
  {
    id: 'trusses-and-internal-forces',
    title: 'Trusses and internal forces',
    summary: 'Find the tension or compression in each member of a simple pin-jointed truss.',
    outcome: 'Solve a three-member truss by the method of joints and state which members are in tension.',
    minutes: 14,
    prerequisites: ['equilibrium-and-free-bodies'],
    intuition: 'Why does a roof triangle need a bottom tie? A footbridge or a roof frame is built from straight bars joined at their ends, so it can span a long gap with little material. Each bar is either being stretched or squeezed. Knowing which one tells you whether to worry about breaking or buckling.',
    concepts: [
      {
        title: 'Why truss members carry only axial force',
        text: 'An ideal truss has straight members joined at frictionless pins, with every load applied at a joint. Each member then has forces only at its two ends. For the member to stay in equilibrium, the two forces must be equal, opposite and along the line joining the pins. Such a member is a two-force member and carries only a push or a pull along its length. A pull is tension and a push is compression. We count tension as positive. Real joints are welded or bolted, so this is an idealisation. It is good when members are slender and loads act at joints.',
      },
      {
        title: 'The method of joints',
        text: String.raw`Draw each pin as a free body. The forces on it are the loads, reactions and the pull or push of each connected member. A pin is a point, so only force balance applies: \(\sum F_x=0\) and \(\sum F_y=0\). Start at a joint with at most two unknown members, find them, then move to the next joint. Draw each member pulling away from the pin at first. A negative answer then shows compression.`,
      },
      {
        title: 'The method of sections',
        text: 'To find one member without solving every joint, cut the truss through at most three members and apply the three equilibrium equations to one side. The cut forces become the internal forces of the structure. The same idea, a cut through a continuous beam, gives the internal shear force and bending moment studied in the beam unit.',
      },
    ],
    examples: [{
      title: 'A three-member truss',
      text: String.raw`A triangular truss spans 4 m between a pin at A and a roller at B. Its apex C is 1.5 m above the base, and a 12 kN load acts down at C. By symmetry the reactions are 6 kN upward at A and at B. Member AC has length \(\sqrt{2^2+1.5^2}=2.5\) m, so its angle to the horizontal has \(\sin\theta=0.6\) and \(\cos\theta=0.8\). At A, assume that both members pull away from the pin. Take right and up as positive. For the force in AC, vertical balance gives \(0.6 F_{AC}+6=0\), so \(F_{AC}=-10\) kN. The negative sign means compression. Along the base, \(F_{AB}+0.8(-10)=0\), so \(F_{AB}=+8\) kN. The base member AB is stretched. The sloping members are squeezed.`,
    }],
    questions: [
      {
        prompt: 'In the example, raise the apex from 1.5 m to 3.0 m while keeping the 4 m span and the 12 kN load. What force acts in member AC?',
        answer: 'Each reaction is still 6 kN. Member AC now has length √(2² + 3²) = 3.606 m, so sinθ = 3/3.606 = 0.832. The push in AC is 6 / 0.832 = 7.21 kN in compression. A taller truss has less compression in the sloping members and less tension in the base (4.0 kN).',
      },
      {
        prompt: 'A 10 kN load is placed at the middle of a truss member, halfway between two joints. Why does the two-force-member model fail for that member?',
        answer: 'A load along the span means the member has forces at three places. The two-force argument no longer applies. It bends like a beam, so its axial force alone does not describe its stress. The usual fix is to move the load to joints in the model or treat that member as a beam.',
      },
    ],
    takeaways: ['Truss members carry only tension or compression when loads act at pins.', 'Use method of joints for a few members and method of sections for a single member.', 'Positive means tension and negative means compression in the sign convention used here.'],
    related: ['normal-stress-and-strain', 'shear-and-moment-diagrams', 'column-buckling'],
    sources: [staticExamples, mit2001, mit2001Readings],
  },
];

export const dynamicsLessons = [
  {
    id: 'inertial-and-rotating-loads',
    title: 'Inertial loads and rotating parts',
    summary: 'Use F = ma to find the extra load on a hoist cable and the force from a spinning unbalance.',
    outcome: 'Calculate the tension in an accelerating hoist cable and the radial force from an unbalanced rotor.',
    minutes: 12,
    prerequisites: ['equilibrium-and-free-bodies'],
    intuition: 'Why does a washing machine shake harder on fast spin? A hoist lifts a load at steady speed with a cable force equal to the weight. Start or stop it quickly and the cable force changes, though the load is the same. A small off-centre mass on a fast shaft can pull harder than the whole machine weighs.',
    lab: 'spin',
    labPrompt: 'Double the speed from 1500 to 3000 revolutions per minute. Compare the peak pull and count the waves in 40 milliseconds.',
    labModelNote: 'A rigid shaft carries a 2 kg mass 0.05 m from its axis. Ignore movement of the mounts and the weight of the rotor.',
    concepts: [
      {
        title: 'Newton’s law with moving parts',
        text: String.raw`For a body of mass \(m\) in kilograms, net force equals mass times acceleration, \(\sum F=ma\). Lifting a load upward with acceleration \(a\) (m/s², upward positive) needs cable tension \(T=m(g+a)\) in newtons, where \(g=9.81\) m/s² is the gravitational acceleration. At constant speed \(a=0\) and the tension equals the weight. Accelerating upward raises it. Braking while moving up has a negative \(a\) and lowers it. Braking on the way down gives an upward acceleration and raises the tension.`,
      },
      {
        title: 'Rotating unbalance',
        text: String.raw`Unbalance means the centre of mass lies off the spin axis. A mass \(m\) moving in a circle of radius \(r\) (m) at angular speed (angle swept per second) \(\omega\) (rad/s) needs an inward force \(F=m\omega^2r\) in newtons. A shaft turning at \(n\) revolutions per minute has \(\omega=2\pi n/60\). A small uneven mass on a rotor must be held by the shaft and bearings, so they feel this force. It turns with the shaft, so the support sees an oscillating load at the shaft's turning frequency. The shaft pulls the mass inwards. The mass pulls the shaft outwards. Doubling the speed multiplies the force by four.`,
      },
      {
        title: 'Torque, power and speed',
        text: String.raw`A rotating machine part transmits power \(P=Q\omega\), with torque (turning moment) \(Q\) in N·m and power \(P\) in watts (W). Power and speed together give the torque the shaft must carry, \(Q=P/\omega\). Torque is what twists and stresses the shaft. A slower shaft carrying the same power carries more torque.`,
      },
    ],
    examples: [{
      title: 'Hoist start-up and rotor unbalance',
      text: String.raw`A 500 kg load has static weight \(500(9.81)=4905\) N. Lifting with \(a=0.8\) m/s² needs \(T=500(9.81+0.8)=5305\) N, which is 8% more. A rotor carries a 2 kg off-centre mass at \(r=0.05\) m and turns at 3000 revolutions per minute (rpm). Then \(\omega=2\pi(3000)/60=314.2\) rad/s and \(F=2(0.05)(100\pi)^2=9870\) N. The mass weighs only 19.6 N, so the spinning force is about 500 times its weight.`,
    }],
    questions: [
      {
        prompt: 'The 500 kg load is lowered and brakes at 1.0 m/s² while moving downward. What is the cable tension?',
        answer: 'The load is slowing while moving down, so its acceleration points upward: a = +1.0 m/s². T = m(g + a) = 500(9.81 + 1.0) = 5405 N. Braking a downward-moving load raises the cable tension above the static 4905 N.',
      },
      {
        prompt: 'A rotor’s speed rises from 1500 rpm to 3000 rpm. What happens to the force from a fixed unbalance mass?',
        answer: 'F is proportional to ω², and ω doubles. The force rises by a factor of 2² = 4. A rotor that ran smoothly at half speed can load its bearings four times as hard at full speed.',
      },
      {
        prompt: 'A motor delivers 15 kW to a shaft at 1500 rpm. What torque does the shaft carry?',
        answer: 'ω = 2π(1500)/60 = 157.1 rad/s. Q = P/ω = 15 000 W / 157.1 rad/s = 95.5 N·m. The same power at 750 rpm would need 191 N·m.',
      },
    ],
    takeaways: ['Cable tension is T = m(g + a), so acceleration changes the load.', 'Unbalance force grows with ω² and turns with the shaft.', 'Torque is power divided by angular speed.'],
    related: ['impact-and-vibration', 'torsion-of-circular-shafts'],
    sources: [statics, mit2001],
  },
  {
    id: 'impact-and-vibration',
    title: 'Impact, sudden loads and resonance',
    summary: 'Estimate how much larger than the static value a suddenly applied, dropped or shaken load can be.',
    outcome: 'Calculate idealised sudden-load and falling-weight responses and compare a forcing frequency with the natural frequency.',
    minutes: 14,
    prerequisites: ['inertial-and-rotating-loads'],
    intuition: 'Why does dropping a toolbox dent a shelf? Lower a crate onto a shelf slowly and the shelf bends a little. Drop it from a hand’s height and the shelf bends much more and may crack. The weight is the same. The difference is that the shelf has to stop the crate’s motion as well as hold it.',
    lab: 'drop',
    labPrompt: 'Reduce the gap from 10 mm to zero. Does the first peak fall to the gentle deflection of 2 mm?',
    labModelNote: 'The weight starts from rest. Treat the shelf as a massless linear spring. Ignore damping and follow contact only to the first peak.',
    concepts: [
      {
        title: 'A suddenly applied load doubles the deflection',
        text: String.raw`Assume the load arrives all at once and stays. Ignore damping, the loss of energy as the structure moves. Model the structure as a linear spring of stiffness \(k\) (N/m), so its deflection grows in proportion to the force. A weight \(W\) (N) placed gently deflects it by \(\delta_{st}=W/k\) (m). If the same weight is released from contact with zero speed, energy balance gives a peak deflection of \(2\delta_{st}\). The structure briefly carries about twice the weight, then swings back and forth about the static position. In practice damping settles it there.`,
      },
      {
        title: 'A falling weight and the impact factor',
        text: String.raw`If the weight falls through a height \(h\) (m) before it lands, the peak deflection is \(\delta_{max}=n\,\delta_{st}\), with impact factor \[n=1+\sqrt{1+\frac{2h}{\delta_{st}}}.\] Setting \(h=0\) recovers the sudden-load factor of 2. The factor rises quickly with drop height and falls as the structure gets more flexible, since a softer support increases \(\delta_{st}\). The model ignores the structure's own mass and energy lost in the contact, so treat this as an ideal first peak. Real contact forces can differ.`,
      },
      {
        title: 'Natural frequency and resonance',
        text: String.raw`One full swing back to the starting point is a cycle. A mass \(m\) (kg) on a spring of stiffness \(k\) (N/m) swings freely at the natural frequency \(f_n=\dfrac{1}{2\pi}\sqrt{k/m}\) in hertz. A periodic load whose frequency is near \(f_n\) drives large motion, called resonance. Damping is anything that drains energy from the motion, such as friction. The damping ratio \(\zeta\) is a dimensionless measure of it, with 1 meaning just enough to stop oscillation. For a sinusoidal force on this linear system, the motion amplitude at the natural frequency is \(1/(2\zeta)\) times the static deflection. The largest response comes slightly below this frequency for light damping. The first remedy is to move \(f_n\) or the forcing frequency away from each other.`,
      },
    ],
    examples: [{
      title: 'A 100 kg mass dropped on a beam',
      text: String.raw`A 100 kg mass has weight \(W=981\) N. Placed gently on a beam it deflects \(\delta_{st}=2\) mm, so \(k=981/0.002=4.905\times10^5\) N/m. Dropped from \(h=50\) mm, the factor is \(n=1+\sqrt{1+2(50)/2}=1+\sqrt{51}=8.14\). The equivalent peak force is \(8.14(981)=7990\) N and the peak deflection is 16.3 mm. The beam’s natural frequency with that mass is \(f_n=\frac{1}{2\pi}\sqrt{4.905\times10^5/100}=11.1\) Hz.`,
    }],
    questions: [
      {
        prompt: 'A 5 kN weight is suddenly placed on a linear structure, starting from rest on contact. What is the largest force the structure briefly carries?',
        answer: 'The sudden-load factor is 2, so the peak is about 2(5 kN) = 10 kN. This assumes linear elastic behaviour and no damping during the first swing.',
      },
      {
        prompt: 'A stiffer support halves the static deflection of the dropped mass in the example, from 2 mm to 1 mm. Does the impact factor rise or fall?',
        answer: 'With δst = 1 mm and h = 50 mm, n = 1 + sqrt(1 + 2(50)/1) = 1 + sqrt(101) = 11.05, up from 8.14. A stiffer support lowers the deflection but raises the force factor. Stiff structures take impact as a larger force and flexible ones as a larger motion.',
      },
      {
        prompt: 'A fan turns at 1200 rpm. Its support has a natural frequency of 20 Hz. Is resonance a concern?',
        answer: 'The fan’s turning frequency is 1200/60 = 20 Hz, which equals the support’s natural frequency. That is the resonance condition, so the support is likely to shake strongly. Change the speed, stiffness or mass so the two frequencies differ by a comfortable margin.',
      },
    ],
    takeaways: ['A suddenly applied load can produce twice the static deflection in a linear structure.', 'The impact factor is n = 1 + √(1 + 2h/δst).', 'A forcing frequency near the natural frequency can amplify vibration.'],
    related: ['inertial-and-rotating-loads', 'fatigue-life-and-sn-curves'],
    sources: [oscillations, mit2001Readings],
  },
];
