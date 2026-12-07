import { mit, physics, sources } from './sources.js';

export const circuit = {
  id: 'what-is-a-circuit',
  title: 'What is an electric circuit?',
  summary: 'Follow charge around a loop and energy from a battery to a lamp.',
  outcome: 'Distinguish what flows through the lamp from what the lamp receives.',
  intro: true, minutes: 5, questions: [], examples: [],
  concepts: [
    { title: 'A path for moving charge', text: 'A wire already contains particles called electrons. They carry negative electric charge and can move through the metal. A battery has two connection points, called terminals. Joining them by wires through a lamp makes a closed conducting path. Once the current settles, as much charge enters the lamp each second as leaves it.' },
    { title: 'What a battery supplies', text: 'Chemical changes in the battery maintain a difference in electric potential between its terminals. That difference is a voltage. It tells us how much energy the battery can supply for each unit of charge that passes through it. The lamp converts electrical energy into light and heat. A break anywhere in this simple loop stops the steady current. Voltage can still exist across the break.' },
    { title: 'Three quantities with different homes', text: 'Current belongs to a path and counts the charge passing a point each second. Voltage compares two points. Power tells how much energy a component delivers or receives each second. A circuit diagram keeps track of these paths and points so that later calculations have a physical meaning.' },
  ],
  figureAfter: 'What a battery supplies',
  sources: [physics('§9.1 Electrical current', '9-1-electrical-current'), physics('§10.1 Sources of electromotive force', '10-1-electromotive-force')],
};

export const network = {
  id: 'reading-a-circuit-network',
  title: 'How to read a circuit network',
  summary: 'See how the connections in a drawing determine the possible paths for charge.',
  outcome: 'Describe a node, a branch and a loop in terms of what is connected.',
  intro: true, minutes: 4, questions: [], examples: [], illustration: false,
  prerequisites: ['series-parallel'],
  concepts: [
    { title: 'One wire can have many bends', text: 'A circuit drawing records connections. In the ideal wire model, a long bent line and a short straight line joining the same terminals mean the same thing. All points joined by ideal wire form one node and share one potential. A component between two nodes belongs to a branch. A fork gives current more than one path.' },
    { title: 'Two ways to follow the drawing', text: 'At a fork, current can divide and later rejoin. Charge conservation connects what enters and leaves. A loop is a route along branches that returns to its starting node. Walking a loop through a battery and two resistors encounters a rise in potential and two drops. On arrival at the starting node the potential has its original value.' },
    { title: 'What makes a network linear?', text: 'In an ideal network of fixed resistors, doubling the applied voltage doubles every branch current. Contributions from separate sources can also be added. These two properties make the network linear. They allow a complicated collection of branches to be described by its behaviour at a single pair of terminals.' },
  ],
  sources: [mit('L1–3, lumped circuits, basic analysis and superposition'), physics('§10.3 Kirchhoff’s rules', '10-3-kirchhoffs-rules')],
};

export const memory = {
  id: 'why-a-circuit-remembers',
  title: 'Why a circuit can remember',
  summary: 'Connect energy stored in electric and magnetic fields to the time a circuit takes to change.',
  outcome: 'Explain why two circuits with the same switch position can behave differently just after switching.',
  intro: true, minutes: 5, questions: [], examples: [], illustration: false,
  prerequisites: ['kirchhoff'],
  concepts: [
    { title: 'Separation stores electrical energy', text: 'A capacitor has two conductors separated by an insulating gap. A source can move electrons away from one conductor and onto the other around the outside circuit. Separating those charges takes energy. The separation establishes an electric field in the gap, and the voltage across the capacitor records how much charge has accumulated for a given capacitance.' },
    { title: 'Current can store energy too', text: 'A coil of wire carrying current produces a magnetic field. Building the current builds that field and takes energy. The circuit model of this behaviour is an inductor. When the current later falls, some of that stored energy can be returned to the circuit. The current just before switching is part of what determines the coil’s behaviour just afterwards.' },
    { title: 'Reading the shape of a change', text: 'On a graph of capacitor voltage against time, a steep rising part means the voltage gains a lot in a short interval. A nearly level part means little change in the same interval. This local steepness is the slope, or derivative. In a charging circuit with one resistor, the voltage rises quickly at first and more slowly as it approaches the supply voltage. The gap remaining shrinks by the same fraction over equal time intervals. This shape is exponential decay of the gap.' },
  ],
  sources: [mit('L12, capacitors and first-order systems'), physics('§14.3 Energy in a magnetic field', '14-3-energy-in-a-magnetic-field')],
};

export const cycles = {
  id: 'a-cycle-of-alternating-voltage',
  title: 'A cycle of alternating voltage',
  summary: 'Read amplitude, period and phase on a repeating voltage trace.',
  outcome: 'Describe the size, repetition rate and relative timing of a sinusoid.',
  intro: true, minutes: 5, questions: [], examples: [], illustration: false,
  prerequisites: ['current-resistance-power'],
  concepts: [
    { title: 'A trace that comes back to its start', text: 'Direct voltage can hold a constant polarity. Alternating voltage reverses polarity. A sinusoid is one particular smooth repeating shape. Starting at zero, it rises to a positive peak, crosses zero going down, reaches a negative peak and returns to zero going up. That whole journey makes one cycle.' },
    { title: 'Three features of the trace', text: 'For a sinusoid centred on zero, amplitude is the height from zero to a peak. Period is the time from one positive peak to the next. Frequency counts complete cycles in a second and is measured in hertz. Two sinusoids can share their frequency and amplitude while reaching their peaks at different times. The fraction of a cycle separating their peaks gives their relative phase. One quarter of a cycle is a right angle, or 90 degrees.' },
    { title: 'Keeping the angle as well as the height', text: 'Picture a hand turning steadily on a clock face. The height of its tip above the centre rises and falls sinusoidally. A longer hand gives a larger swing. Two hands turning at the same speed keep their angular separation. A phasor records a sinusoid’s size and its angle relative to a chosen starting direction, so voltage and current can be compared throughout a cycle.' },
  ],
  sources: [physics('§15.1 AC sources', '15-1-ac-sources'), mit('L16–17, sinusoidal steady state and impedance')],
};

export const power = {
  id: 'energy-through-an-ac-cycle',
  title: 'Where energy goes during an AC cycle',
  summary: 'Separate energy that becomes heat or work from energy that returns to the source.',
  outcome: 'Explain why AC power depends on the timing of current relative to voltage.',
  intro: true, minutes: 4, questions: [], examples: [], illustration: false,
  prerequisites: ['impedance'],
  concepts: [
    { title: 'Direction can reverse while heating continues', text: 'In a resistor, current reverses when the applied voltage reverses. On both halves of the cycle the resistor warms. Using the sign convention for absorbed power, voltage and current have the same sign and their product is positive. Average power measures the net energy transferred to the resistor over one whole cycle, divided by the time the cycle takes.' },
    { title: 'Energy can make a return trip', text: 'An ideal inductor or capacitor stores energy for part of a cycle and returns it later. Its voltage and current reach their peaks at different times. Their product changes sign as the energy changes direction. A wire can carry substantial current even when very little energy reaches a load on average. This distinction explains why both current and useful power matter in an AC supply.' },
  ],
  sources: [physics('§15.4 Power in an AC circuit', '15-4-power-in-an-ac-circuit'), sources.power],
};

export const devices = {
  id: 'what-a-semiconductor-controls',
  title: 'What a semiconductor controls',
  summary: 'Move from components with fixed resistance to devices whose current depends on polarity or a control voltage.',
  outcome: 'Describe the different roles of a diode and a transistor.',
  intro: true, minutes: 4, questions: [], examples: [], illustration: false,
  prerequisites: ['current-resistance-power'],
  concepts: [
    { title: 'Changing the supply of charge carriers', text: 'In a semiconductor such as silicon, some electrons can move through the material. When an electron leaves an available place among its neighbours, another electron can move into the vacancy. The vacancy then appears to move and acts like a positive charge carrier called a hole. Small additions of other atoms can favour mobile electrons in one piece of material and holes in another.' },
    { title: 'A boundary and a gate', text: 'A diode joins two regions with different carrier populations. A voltage in one direction makes it easier for current to cross their boundary. Reversing the voltage usually leaves only a small current until the device reaches its voltage limit. In a common type of transistor a third terminal, the gate, changes how readily current passes between the other two terminals. That control allows a small electrical change to switch a path or vary its current smoothly.' },
  ],
  sources: [sources.devices, mit('L5–10, switch and amplifier models')],
};

export const measurement = {
  id: 'from-sensor-to-reading',
  title: 'From a sensor to a reading',
  summary: 'Follow one physical change through a sensor, an amplifier and a digital reading.',
  outcome: 'Explain what each part of a measurement chain contributes.',
  intro: true, minutes: 5, questions: [], examples: [], illustration: false,
  prerequisites: ['diodes-transistors', 'resonance-frequency-response'],
  concepts: [
    { title: 'Turning a physical quantity into a signal', text: 'A sensor responds to something physical, such as temperature. Its response can be an electrical change, such as a small change in voltage. That voltage carries information about temperature and is called a signal. To attach degrees to the reading we need a known relationship between the temperature and the electrical response.' },
    { title: 'Giving a signal a suitable size and shape', text: 'An amplifier uses energy from its power supply to produce an output that follows its input on a different scale. A filter changes the strengths of variations at different frequencies. Together these parts can enlarge a slowly changing sensor voltage while reducing fast fluctuations. They form part of the analogue front end, the circuitry the signal encounters on its way from the sensor to the converter.' },
    { title: 'From continuous voltage to a stored number', text: 'A converter observes the voltage at particular instants and represents each observation with one of a finite set of numbers. A digital circuit can then store those numbers. Every reading depends on the earlier stages. If the amplifier flattens a peak because it reaches its output limit, the converter receives the flattened peak.' },
  ],
  sources: [sources.opAmp, sources.adc],
};
