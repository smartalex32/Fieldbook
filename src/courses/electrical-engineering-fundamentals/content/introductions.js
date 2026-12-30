import { mit, physics, sources } from './sources.js';

export const circuit = {
  id: 'what-is-a-circuit',
  title: 'What is an electric circuit?',
  summary: 'Follow charge around a loop and energy from a battery to a lamp.',
  outcome: 'Distinguish what flows through the lamp from what the lamp receives.',
  intro: true, minutes: 5, questions: [], examples: [],
  intuition: 'Why does a torch go out when one contact lifts? The lamp needs a complete path from one battery terminal back to the other.',
  figureId: 'what-is-a-circuit', figureAfter: 'A path for moving charge',
  conceptFigures: { 'Three quantities with different homes': 'meter-homes' },
  concepts: [
    { title: 'A path for moving charge', text: 'A wire already contains particles called electrons. They carry negative electric charge and can move through the metal. A battery has two connection points, called terminals. Joining them by wires through a lamp makes a closed conducting path. The flow of charge is an electric current. The lamp’s resistance limits that flow. By convention its arrow runs from positive to negative through the lamp. Electrons in the wire move the other way. Once the current settles, as much charge enters the lamp each second as leaves it.' },
    { title: 'What a battery supplies', text: 'Chemical changes in the battery maintain a difference in electric potential between its terminals. That difference is a voltage. It tells us how much energy the battery can supply for each unit of charge that passes through it. The lamp converts electrical energy into light and heat. A break anywhere in this simple loop stops the steady current. Voltage can still exist across the break.' },
    { title: 'Three quantities with different homes', text: 'Current belongs to a path and counts the charge passing a point each second. Voltage compares two points. Power tells how much energy a component delivers or receives each second. A circuit diagram keeps track of these paths and points so that later calculations have a physical meaning.' },
  ],
  sources: [physics('§9.1 Electrical current', '9-1-electrical-current'), physics('§10.1 Sources of electromotive force', '10-1-electromotive-force')],
};

export const network = {
  id: 'reading-a-circuit-network',
  title: 'How to read a circuit network',
  summary: 'See how the connections in a drawing determine the possible paths for charge.',
  outcome: 'Describe a node, a branch and a loop in terms of what is connected.',
  intro: true, minutes: 4, questions: [], examples: [],
  prerequisites: ['series-parallel'],
  intuition: 'Does bending a wire on a drawing change where it goes? A node includes every point joined by ideal wire.',
  figureId: 'wire-redraw', figureAfter: 'One wire can have many bends',
  conceptFigures: { 'Two ways to follow the drawing': 'walk-loops' },
  concepts: [
    { title: 'One wire can have many bends', text: 'A circuit drawing records connections. In the ideal wire model, a long bent line and a short straight line joining the same terminals mean the same thing. All points joined by ideal wire form one node and share one potential. A component between two nodes belongs to a branch. A fork gives current more than one path.' },
    { title: 'Two ways to follow the drawing', text: 'At a fork, current can divide and later rejoin. Charge conservation connects what enters and leaves. A loop is a route along branches that returns to its starting node. Walking the left loop meets one rise at the battery and one equal drop at the resistor. On arrival at the starting node the potential has its original value.' },
    { title: 'What makes a network linear?', text: 'In an ideal network of fixed resistors, doubling the applied voltage doubles every branch current. Contributions from separate sources can also be added. These two properties make the network linear. They allow a complicated collection of branches to be described by its behaviour at a single pair of terminals.' },
  ],
  sources: [mit('L1–3, lumped circuits, basic analysis and superposition'), physics('§10.3 Kirchhoff’s rules', '10-3-kirchhoffs-rules')],
};

export const memory = {
  id: 'why-a-circuit-remembers',
  title: 'Why a circuit can remember',
  summary: 'Connect energy stored in electric and magnetic fields to the time a circuit takes to change.',
  outcome: 'Explain why two circuits with the same switch position can behave differently just after switching.',
  intro: true, minutes: 5, questions: [], examples: [],
  prerequisites: ['kirchhoff'],
  intuition: 'Why does a light fade after switching off? A capacitor can keep a lamp glowing briefly. Its two metal plates hold equal amounts of opposite charge.',
  figureId: 'plate-charge', figureAfter: 'Separation stores electrical energy',
  conceptFigures: { 'Reading the shape of a change': 'fade-shape' },
  concepts: [
    { title: 'Separation stores electrical energy', text: 'A capacitor has two conductors separated by an insulating gap. A source can move electrons away from one conductor and onto the other around the outside circuit. Separating those charges takes energy. The separated charges create an electric field in the gap. Capacitance tells us how much charge gathers on one plate per volt. As the capacitor supplies the lamp, the voltage falls and the light fades.' },
    { title: 'Current can store energy too', text: 'A coil of wire carrying current produces a magnetic field. Building the current builds that field and takes energy. The circuit model of this behaviour is an inductor. When the current later falls, some of that stored energy can be returned to the circuit. The current just before switching is part of what determines the coil’s behaviour just afterwards.' },
    { title: 'Reading the shape of a change', text: 'On a graph of capacitor voltage against time, a steep rising part means the voltage gains a lot in a short interval. A nearly level part means little change in the same interval. The rate of change is the slope of the trace at that instant. This local slope is also called a derivative. In a charging circuit with one resistor, the voltage rises quickly at first and more slowly as it approaches the supply voltage. The gap remaining shrinks by the same fraction over equal time intervals. This is exponential decay of the gap. During discharge through the resistor the voltage itself falls this way. One time constant is the time it takes to leave about 37% of the starting voltage.' },
  ],
  sources: [mit('L12, capacitors and first-order systems'), physics('§14.3 Energy in a magnetic field', '14-3-energy-in-a-magnetic-field')],
};

export const cycles = {
  id: 'a-cycle-of-alternating-voltage',
  title: 'A cycle of alternating voltage',
  summary: 'Read amplitude, period and phase on a repeating voltage trace.',
  outcome: 'Describe the size, repetition rate and relative timing of a sinusoid.',
  intro: true, minutes: 5, questions: [], examples: [],
  prerequisites: ['current-resistance-power'],
  intuition: 'What does a repeating microphone trace tell us? A cycle finishes when height and direction both repeat.',
  figureId: 'repeat-ticks', figureAfter: 'A trace that comes back to its start',
  conceptFigures: { 'Three features of the trace': 'trace-features', 'Keeping the angle as well as the height': 'angle-hand' },
  concepts: [
    { title: 'A trace that comes back to its start', text: 'Direct voltage can hold a constant polarity. Alternating voltage reverses polarity. In a resistor it drives alternating current (AC). A steady battery voltage drives direct current (DC) in one direction. A sinusoid is one particular smooth repeating shape. Starting at zero, it rises to a positive peak, crosses zero going down, reaches a negative peak and returns to zero going up. That whole journey makes one cycle.' },
    { title: 'Three features of the trace', text: 'For a sinusoid centred on zero, amplitude is the height from zero to a peak. Period is the time from one positive peak to the next. Frequency counts complete cycles in a second and is measured in hertz. Two sinusoids can share their frequency and amplitude while reaching their peaks at different times. The fraction of a cycle separating their peaks gives their relative phase. One quarter of a cycle is a right angle, or 90 degrees.' },
    { title: 'Keeping the angle as well as the height', text: 'Picture a hand pointing right and turning steadily anticlockwise. The height of its tip above the centre rises and falls sinusoidally. A longer hand gives a larger swing. Two hands turning at the same speed keep their angular separation. A phasor records a sinusoid’s size and its angle relative to a chosen starting direction, so voltage and current can be compared throughout a cycle.' },
  ],
  sources: [physics('§15.1 AC sources', '15-1-ac-sources'), mit('L16–17, sinusoidal steady state and impedance')],
};

export const power = {
  id: 'energy-through-an-ac-cycle',
  title: 'Where energy goes during an AC cycle',
  summary: 'Separate energy that becomes heat or work from energy that returns to the source.',
  outcome: 'Explain why AC power depends on the timing of current relative to voltage.',
  intro: true, minutes: 4, questions: [], examples: [],
  prerequisites: ['impedance'],
  intuition: 'Can a reversing current still warm a wire? Multiply voltage and current at the same instant.',
  figureId: 'positive-heat', figureAfter: 'Direction can reverse while heating continues',
  conceptFigures: { 'Energy can make a return trip': 'return-power' },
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
  intro: true, minutes: 4, questions: [], examples: [],
  prerequisites: ['current-resistance-power'],
  intuition: 'Why can a tiny control voltage switch a light? A hole is a missing electron that behaves like a moving positive charge.',
  figureId: 'hole-step', figureAfter: 'Changing the supply of charge carriers',
  conceptFigures: { 'A boundary and a gate': 'gate-section' },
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
  intro: true, minutes: 5, questions: [], examples: [],
  prerequisites: ['diodes-transistors', 'resonance-frequency-response'],
  intuition: 'How does a faint sensor voltage become a number? Gain compares the output change with the input change.',
  figureId: 'signal-span', figureAfter: 'Giving a signal a suitable size and shape',
  conceptFigures: { 'From continuous voltage to a stored number': 'sample-hold' },
  concepts: [
    { title: 'Turning a physical quantity into a signal', text: 'A sensor responds to something physical, such as temperature. Its response can be an electrical change, such as a small change in voltage. That voltage carries information about temperature and is called a signal. To attach degrees to the reading we need a known relationship between the temperature and the electrical response.' },
    { title: 'Giving a signal a suitable size and shape', text: 'An amplifier uses energy from its power supply to produce an output that follows its input on a different scale. A filter changes the strengths of variations at different frequencies. Together these parts can enlarge a slowly changing sensor voltage while reducing fast fluctuations. This circuitry is the analogue front end. It prepares the signal for the converter, which turns voltage readings into numbers. Its input span is the range of voltages it can record.' },
    { title: 'From continuous voltage to a stored number', text: 'A sample is a reading at one instant. A converter takes samples at regular intervals and represents each observation with one of a finite set of numbers. A digital circuit can then store those numbers. Every reading depends on the earlier stages. If the amplifier flattens a peak because it reaches its output limit, the converter receives the flattened peak.' },
  ],
  sources: [sources.opAmp, sources.adc],
};
