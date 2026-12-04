const question = (id, lessonId, prompt, choices, correct, explanation) => ({
  id, lessonId, prompt, choices, correct, explanation,
});

export const unitChecks = {
  quantities: {
    id: 'electrical-quantities-assessment',
    title: 'Check electrical quantities and loading',
    questions: [
      question('charge-energy', 'charge-field-voltage', 'How does potential energy change when +2 nC moves from 0 V to 5 V?',
        ['It rises by 10 nJ', 'It falls by 10 nJ', 'It rises by 2.5 nJ'], 0, 'Multiply charge by the destination minus starting potential.'),
      question('loaded-energy', 'series-parallel', 'Two 2 kΩ legs divide 6 V. A 2 kΩ load spans the lower leg. What power does that load absorb?',
        ['1 mW', '2 mW', '4.5 mW'], 1, 'The lower parallel equivalent is 1 kΩ. The load sees 2 V and absorbs V²/R = 2 mW.'),
    ],
  },
  linearNetworks: {
    id: 'linear-networks-assessment',
    title: 'Check linear network analysis',
    questions: [
      question('shared-current', 'nodal-mesh', 'Two clockwise meshes carry 2 mA left and 5 mA right. What current flows through their common branch from the left-loop perspective?',
        ['7 mA', '3 mA', '−3 mA'], 2, 'The mesh arrows oppose on the common branch. From the left perspective the signed current is 2 − 5 = −3 mA.'),
      question('equivalent', 'source-equivalents', 'A node joins 9 V through 6 kΩ and 0 V through 3 kΩ. Which Thévenin model represents the node relative to 0 V?',
        ['3 V with 2 kΩ', '3 V with 9 kΩ', '6 V with 2 kΩ'], 0, 'The open-circuit divider gives 3 V. Zeroing the voltage source places the two resistors in parallel, giving 2 kΩ.'),
    ],
  },
  storage: {
    id: 'energy-storage-assessment',
    title: 'Check state and settling',
    questions: [
      question('retained-voltage', 'capacitors-inductors', 'A capacitor holds 3 V before switching into an ordinary resistive discharge loop. What voltage appears across the capacitor at the instant after switching?',
        ['0 V', '3 V', 'It depends on resistance'], 1, 'The capacitor voltage is continuous under finite currents. Resistance controls the subsequent discharge.'),
      question('decay-time', 'rc-rl-transients', 'A 10 mH inductor starts at 0.5 A and discharges through 5 Ω. What is its current after 2 ms?',
        ['0.184 A', '0.316 A', '0.500 A'], 0, 'L/R is 2 ms. The remaining fraction after one time constant is e⁻¹, about 0.368.'),
      question('damping-threshold', 'rlc-transients', 'The capacitor in a 10 mH, 100 µF series RLC overshoots after a positive step from zero capacitor voltage and zero inductor current. Which total resistance is consistent with the ideal model?',
        ['25 Ω', '20 Ω', '10 Ω'], 2, 'Critical damping occurs at 20 Ω. Among the choices, only 10 Ω is underdamped.'),
    ],
  },
  sinusoidal: {
    id: 'sinusoidal-circuits-assessment',
    title: 'Check phase and filter response',
    questions: [
      question('current-phase', 'impedance', 'A 4 V RMS phasor at 0° drives a 100 + j100 Ω load. What current does it produce?',
        ['28.3 mA RMS at −45°', '28.3 mA RMS at +45°', '40.0 mA RMS at 0°'], 0, 'Divide by 141.4 Ω at +45°. The inductive load gives a lagging current.'),
      question('passband', 'resonance-frequency-response', 'A series RLC uses the resistor voltage as its output. What is that voltage relative to input at resonance?',
        ['0 V for every input', 'Unity gain and zero phase shift', 'Unity gain and −90° phase shift'], 1, 'The reactances cancel. The resistor is the only remaining series impedance in the ideal model.'),
    ],
  },
  devices: {
    id: 'power-and-devices-assessment',
    title: 'Check power, transformers and devices',
    questions: [
      question('phase-power', 'ac-power', 'A balanced Y load draws 1 A in each branch at 4 V RMS phase voltage and 0.5 power factor. What total real power does it absorb?',
        ['2 W', '4 W', '6 W'], 2, 'Each identical branch absorbs 4 × 1 × 0.5 = 2 W. Sum all three phases.'),
      question('referred-load', 'transformers', 'A 3:1 ideal primary-to-secondary turns ratio supplies 3 Ω. What resistance does the primary present to its source?',
        ['27 Ω', '9 Ω', '1 Ω'], 0, 'The impedance multiplies by the square of the turns ratio, so 9 × 3 Ω = 27 Ω.'),
      question('small-signal', 'diodes-transistors', 'A biased common-source amplifier has a drain resistor and negligible loading. What output change follows a small positive gate-voltage change?',
        ['The output rises as drain current falls', 'The output falls as drain current rises', 'The output remains fixed by the gate voltage'], 1, 'In this model transconductance is positive. Increased current increases the resistor drop and reduces the drain voltage.'),
    ],
  },
  instrumentation: {
    id: 'instrumentation-assessment',
    title: 'Check the measurement chain',
    questions: [
      question('headroom', 'op-amps-filters', 'A sensor peaks at 0.4 V and the amplifier can swing to only 3.0 V. Which proposed gain is largest while keeping the ideal peak in range?',
        ['10 V/V', '8 V/V', '7 V/V'], 2, 'At gain 7 the peak is 2.8 V. Both larger gains exceed the swing limit.'),
      question('capture', 'adc-dac', 'An 8-bit converter spans 2.56 V and samples at 100 Hz. What are its ideal code width and the alias of an unfiltered 70 Hz input?',
        ['10 mV and 30 Hz', '10 mV and 70 Hz', '20 mV and 30 Hz'], 0, 'The span divided by 256 gives 10 mV. A sample sequence at 70 Hz folds to |70 − 100| = 30 Hz.'),
      question('margin', 'digital-logic', 'A receiving input guarantees low up to 0.8 V. The driver low is at most 0.2 V and return shift can add 0.2 V. How much worst-case low margin remains?',
        ['0.2 V', '0.4 V', '0.8 V'], 1, 'The receiver may see 0.4 V from the two contributions. Subtract this from the 0.8 V guarantee.'),
    ],
  },
};

export const capstone = {
  id: 'environmental-station-capstone',
  title: 'Design a virtual environmental monitoring front end',
  description: 'Use the scored questions to check the analysis, then self-review the simulated design against the project criteria.',
  task: `Design an acquisition chain using a synthetic sensor that produces **0.10–0.30 V open circuit** through **10 kΩ** of output resistance. Its useful signal band extends from DC to **2 Hz**, and a **50 Hz** disturbance of **10 mV peak at the sensor input to the gain stage** can appear. The controller uses an ideal high-impedance **0–3.3 V, 12-bit ADC** at **80 samples/s**. Treat the ADC as a negligible load in the main calculation and identify the additional input-settling evidence a physical converter would require. A **5 V** rail feeds a nominal **3.3 V, 80 mA** load. Assume the amplifier’s valid output swing is 0.05–3.2 V and its input common-mode range includes the sensor range.

1. Draw the sensor equivalent, input load, gain stage, filter, ADC, power stage and signal return. Target gain 10 V/V, at most 1% DC loading, less than 1 dB loss at 2 Hz and at least 20 dB attenuation at 50 Hz. Explain where to put the filtering and check both amplifier and ADC swing, including the disturbance.
2. Choose a first-order low-pass section and use the frequency-response lab or your own virtual calculation to verify the two frequency limits. Tabulate its response to a step at 0, one time constant and five time constants. Calculate converter code width and the frequency and amplitude at the ADC of the residual alias. Express its peak amplitude in code widths.
3. Estimate loss for a linear regulator versus a buck assumed to be 90% efficient at this operating point. Document the input headroom or ripple evidence you would need before choosing.
4. Run or calculate a nominal case and two separate failures: increased loading and a 20 mA switched load sharing 0.10 Ω in the ADC reference return. In this failure the shift adds directly to the ADC reading after amplification. Report how the observed error changes in each case.

Submit a labelled diagram, a calculation table and virtual evidence with model inputs and observed values. All experiments are virtual.`,
  criteria: [
    'Calculate the required input resistance from the source model, and demonstrate no more than 1% loss across the nominal range.',
    'Show gain, worst-case peak and swing margins, with and without the synthetic interferer.',
    'Document filter corner, both attenuation results, step timing, and the assumptions that make the results reproducible.',
    'Compute ADC code width, alias frequency and residual peak amplitude. State where converter input loading and settling would matter.',
    'Account for supply power and regulator loss, and identify the independent checks on ripple, headroom and safety.',
    'Report the two failure traces separately and identify the expected sign or magnitude of each error.',
  ],
  questions: [
    question('minimum-input-resistance', 'source-equivalents', 'What input resistance limits the loss from a 10 kΩ source to 1% or less?',
      ['At least 99 kΩ', 'At least 990 kΩ', 'At least 10 kΩ'], 1, 'Rin/(Rin + 10 kΩ) must be at least 0.99. This requires Rin ≥ 99 × 10 kΩ.'),
    question('filter-corner', 'resonance-frequency-response', 'Which first-order low-pass corner meets both frequency requirements?',
      ['1 Hz', '10 Hz', '4 Hz'], 2, 'A 4 Hz corner gives −0.97 dB at 2 Hz and about −22 dB at 50 Hz. A 1 Hz corner loses too much signal and a 10 Hz corner rejects too little interference.'),
    question('settling', 'rc-rl-transients', 'For the 4 Hz low-pass filter, about how long is five time constants?',
      ['0.20 s', '0.040 s', '1.25 s'], 0, 'The time constant is 1/(2π × 4 Hz) ≈ 39.8 ms. Multiply by five for about 199 ms.'),
    question('span-and-alias', 'adc-dac', 'Which pair gives ideal 3.3 V / 12-bit code width and the alias of 50 Hz sampled at 80 Hz?',
      ['0.806 mV and 40 Hz', '0.806 mV and 30 Hz', '1.61 mV and 30 Hz'], 1, '3.3 V / 4096 gives 0.806 mV, and |50 − 80| gives 30 Hz.'),
    question('linear-heat', 'power-conversion', 'How much heat does the 5 V to 3.3 V linear regulator dissipate at 80 mA, neglecting control current?',
      ['0.264 W', '0.400 W', '0.136 W'], 2, 'The voltage drop is 1.7 V. Multiplying by 0.080 A yields 0.136 W.'),
    question('return-step', 'measurement-emc-safety', 'What magnitude of error at the ADC follows the 20 mA load step through the 0.10 Ω ADC reference return?',
      ['2.0 mV', '0.20 mV', '20 mV'], 0, 'The shared resistive drop is 0.020 A × 0.10 Ω = 0.0020 V.'),
  ],
};
