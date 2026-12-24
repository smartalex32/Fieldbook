import { lesson } from './lesson.js';
import { matpower, mit, sources } from './sources.js';

export const gridAndAc = [
  lesson({
    id: 'grid-architecture',
    title: 'From generator to feeder',
    summary: 'Read a one-line diagram and check that the power supplied covers both the loads and the losses along the way.',
    outcome: 'Identify the main equipment on a one-line and reconcile generation, imports, load and losses.',
    prerequisites: [],
    minutes: 12,
    intuition: 'Cedar Research Station opens a new workshop. Its meter records more delivered power, and the utility connection must carry more than the workshop uses because some power heats conductor and transformer windings.',
    conceptFigures: {
      'Follow the physical chain': 'grid-journey',
      'Close the boundary balance': ['supply-balance', 'power-and-energy'],
    },
    concepts: [
      ['Follow the physical chain', 'Generation converts another form of energy into electrical power. **Transmission** delivers bulk power between regions at high voltage. Its network is often **meshed**, which means that power can take several paths. **Distribution** delivers power locally. Its circuits, called **feeders**, often spread out like branches from a substation.\n\nA **substation** connects and switches circuits and may change the voltage with transformers.\n\nA feeder can also carry power upstream when local production exceeds consumption.'],
      ['Read the one-line as connectivity', 'A **one-line diagram** draws a three-phase circuit, which really has three wires, as a single line. A **bus** is a point where all the connected equipment shares one voltage. In a substation it is a real metal bar. Symbols identify machines, transformers, switching devices and lines. Identify voltage levels, connection status and branch ratings from labels and accompanying data.\n\nThe length of a drawn line says nothing about the length of the real wire. A switch changes connectivity. A circuit breaker can interrupt current within its rated capabilities.'],
      ['Close the boundary balance', String.raw`Power is how fast energy is transferred, measured in watts (W). Energy adds up over the time the power flows and is often measured in watt-hours (Wh).

A steady 100 W for two hours transfers 200 Wh.

For a steady boundary with no net accumulation, $P_\mathrm{gen}+P_\mathrm{import}=P_\mathrm{load}+P_\mathrm{loss}+P_\mathrm{export}$, with each term a nonnegative magnitude in MW and the subscripts identifying its role. A battery charging appears as consumption at this boundary. Record the measurement side before comparing readings.`],
    ],
    figureAfter: 'Read the one-line as connectivity',
    example: ['A half-hour supply interval', 'Cedar uses 0.90 MW, local generation supplies 0.30 MW and the boundary equipment loses 0.03 MW. Grid import is 0.90 + 0.03 − 0.30 = 0.63 MW. At a flat import for 0.5 h, the metered import is 0.315 MWh.'],
    practice: [['Load holds at 0.70 MW for 15 minutes. How much energy does it use?', 'The interval is 0.25 h. Multiply 0.70 MW by 0.25 h to get 0.175 MWh.'], ['Where would you look for the voltage ratio between a feeder and its upstream bus?', 'Locate the transformer by its winding symbol and read its labelled voltage levels or nameplate data. The length of the lines on the page carries no ratio information.']],
    check: ['Station load is 0.80 MW, loss is 0.02 MW and local supply is 0.50 MW. What is steady import?', ['0.28 MW', '0.30 MW', '0.32 MW'], 2, 'Import supplies load and loss after subtracting local generation, giving 0.80 + 0.02 − 0.50 = 0.32 MW.'],
    takeaways: 'Label each quantity with its metering boundary and distinguish instantaneous power from energy over an interval.',
    sources: [sources.delivery, sources.iit],
  }),
  lesson({
    id: 'ac-waveforms',
    title: 'Waveforms, RMS and phasors',
    summary: 'Translate a sinusoid between a time trace and a root-mean-square phasor.',
    outcome: 'Compute peak, root-mean-square and timing differences for sinusoidal signals at a common frequency.',
    prerequisites: ['grid-architecture'],
    minutes: 14,
    intuition: 'Two Cedar instruments observe the same current. One reports its sinusoidal peak, and the other gives the steady current that would produce equal heating in a resistor.',
    conceptFigures: {
      'A sinusoid needs magnitude, timing and phase': 'one-cycle',
      'RMS measures mean-square strength': 'rms-heating',
      'Phasors remove the common rotation': ['rotating-arrow', 'coil-and-capacitor'],
    },
    concepts: [
      ['A sinusoid needs magnitude, timing and phase', String.raw`Alternating current (AC) reverses direction periodically. For a sinusoidal voltage $v(t)=\sqrt{2}V\cos(2\pi ft+\theta_v)$, $t$ is time in seconds, $f$ is frequency in hertz (Hz), $\theta_v$ is the phase in radians, and $V$ is the root-mean-square magnitude in volts. The period $T=1/f$ is in seconds.

With voltage angle zero, current $i(t)=\sqrt{2}I\cos(2\pi ft-\phi)$ lags by $\phi>0$ radians, where $I$ is in amperes. Its peaks occur $\phi/(2\pi f)$ seconds later.`],
      ['RMS measures mean-square strength', String.raw`Root mean square (RMS) gives the steady value that would produce the same average heating in a resistor. To calculate it, square the waveform values, take their average, and take the square root. For a steady periodic current, $I=\sqrt{T^{-1}\int_0^T i^2(t)\,dt}$. Resistive heating averages to $I^2R$ watts for constant resistance $R$ in ohms.

A pure sine has RMS equal to peak divided by $\sqrt{2}$. Other waveform shapes require their own mean-square calculation.`],
      ['Phasors remove the common rotation', String.raw`A phasor is a complex number that stores the RMS size and timing of a sinusoid at a specified frequency. For two signals at the same frequency, their phasor angles tell you how far apart their peaks are in the cycle. Write $\mathbf V=V e^{j\theta_v}$, with $j=\sqrt{-1}$. Here the length $V$ is the RMS size and the angle is the timing.

To recover the waveform, multiply by $e^{j2\pi ft}$, take the real part and scale by $\sqrt{2}$.

In a linear steady AC circuit $\mathbf V=Z\mathbf I$, where **impedance** $Z=R+jX$ is in ohms. It extends resistance to AC. The resistance $R$ turns power into heat. The **reactance** $X$ shifts the timing between voltage and current without using energy on average.

At a common frequency, an ideal inductor has $X>0$ and an ideal capacitor has $X<0$. Form a separate phasor calculation for each harmonic when the model is linear.`],
    ],
    example: ['Lag at 60 Hz', 'A 120 V RMS sine has a peak of 169.7 V. A current lag of 30° is one twelfth of a cycle. At 60 Hz, the 16.67 ms period gives a lag of 1.389 ms. The RMS current phasor of a 10 A load is 10∠−30° A with the voltage as reference.'],
    practice: [
      ['A 120∠0° V RMS phase drives an impedance of 8 + j6 Ω. What is the RMS current magnitude?', 'The impedance magnitude is 10 Ω. Dividing gives 12 A RMS.'],
      ['A 120∠0° V RMS phase drives an impedance of 8 + j6 Ω. Does current lead or lag voltage?', 'The impedance angle is +36.9°, so division gives current phase −36.9°. The current lags. Review [Impedance and AC dividers](#course/electrical-engineering-fundamentals/impedance) for the phase convention.'], ['A 50 Hz sinusoidal voltage peaks at 325 V. What is its RMS voltage?', 'Divide the peak by √2 to get approximately 230 V.'],
      ['A 50 Hz sinusoidal voltage peaks at 325 V. What is its period?', 'Take the reciprocal of 50 Hz to get 20 ms.'],
    ],
    check: ['At fixed frequency and RMS current, what changes when lag increases from 30° to 60°?', ['The time lag doubles', 'The period doubles', 'The peak current doubles'], 0, 'Phase lag is a larger fraction of the same period. Fixed RMS holds the sine wave peak constant.'],
    lab: 'waveforms',
    labPrompt: 'Play one cycle and watch each tip draw its wave. Then stop and move the current lag from 30° to 60°. What happens to the time lag? Try a lag of −30°. Which wave peaks first?',
    labModelNote: 'Both waves are pure sines at one frequency.',
    takeaways: 'Record the frequency, reference angle and RMS or peak convention before comparing phasors.',
    sources: [mit(1, 'Network theory'), mit(2, 'AC power flow')],
  }),
  lesson({
    id: 'complex-power',
    title: 'Active, reactive and apparent power',
    summary: 'Find how much power an AC load uses on average, how much it exchanges with electric and magnetic fields, and how much capacity its supply needs.',
    outcome: 'Compute active, reactive and apparent power, then explain how local compensation changes upstream current.',
    prerequisites: ['ac-waveforms'],
    minutes: 15,
    intuition: 'Cedar’s workshop feeder runs from a 10 kV bus through an ideal 10 kV / 400 V transformer to a three-phase motor (the next lesson explains its wiring). The motor uses 80 kW and draws 100 kVA in total. Start with the load power and carry it through the next two lessons.',
    conceptFigures: {
      'Separate average work from field exchange': 'power-in-time',
      'Use apparent power to size current': 'same-work',
      'Supply reactive power locally': 'local-capacitor',
    },
    concepts: [
      ['Separate average work from field exchange', String.raw`At sinusoidal steady state, multiply the RMS voltage by the complex conjugate of the RMS current, with the current arrow pointing into the load. The **conjugate**, marked $^*$, flips the sign of an angle. The product then keeps only the angle between voltage and current.

$\mathbf S=\mathbf V\mathbf I^*=P+jQ$, where $P=VI\cos\phi$ is average active power in watts, $Q=VI\sin\phi$ is reactive power in var and $\phi$ is voltage angle minus current angle in radians.

Inductive current lags and gives positive $Q$ under this load convention. **Active power** $P$ does useful work or makes heat. **Reactive power** $Q$ is energy that flows into magnetic and electric fields and back again, twice in every cycle. It does no work on average, but the wires still have to carry its current.`],
      ['Use apparent power to size current', String.raw`The **apparent power** $|\mathbf S|=\sqrt{P^2+Q^2}=VI$ is in volt-amperes (VA) for a single sinusoidal phase.

The **power factor** (PF) is the share of apparent power that does work, $P/|\mathbf S|$ for a consuming load. State leading or lagging separately, since equal positive and negative $Q$ at fixed $P$ give the same PF magnitude.

**Harmonics** are extra waves at multiples of the main frequency. When they are present, the power factor is no longer just the cosine of the angle between voltage and current. Current and RMS voltage determine total apparent power at the metering boundary.`],
      ['Supply reactive power locally', String.raw`An ideal capacitor connected in parallel contributes negative reactive demand. Its positive compensation magnitude for one phase is $Q_c=2\pi f C V^2$, with frequency $f$ in Hz, capacitance $C$ in farads, RMS voltage $V$ in volts and $Q_c$ in var.

Upstream net demand becomes $Q-Q_c$ while ideal active demand is unchanged. Compensation can reduce upstream current and losses. Excess compensation can produce leading current and affect voltage or resonance. A fixed physical capacitor also supplies less var at reduced voltage.`],
    ],
    example: ['Read the power label on the Cedar feeder', 'At the 400 V motor terminals, label total load power 80 kW + j60 kvar. Apparent demand is √(80² + 60²) = 100 kVA and the power factor is 80/100 = 0.80 lagging, a lag of 36.87°. The three equal phases each consume one third, or 26.67 kW + j20 kvar.\n\nA bank supplying 30 kvar locally would lower the feeder demand to 80 kW + j30 kvar, or 85.44 kVA. Carry the uncompensated operating point forward and keep 1 MVA as the common three-phase reference base. Review [AC power and three-phase loads](#course/electrical-engineering-fundamentals/ac-power) for power signs and connection conventions.'],
    practice: [['At the same 80 kW and 60 kvar demand, what happens with 80 kvar compensation?', 'Net Q is −20 kvar, so current leads. Apparent demand is √(80²+20²) ≈ 82.46 kVA and PF is about 0.970 leading.']],
    check: ['For a 40 kW load with 30 kvar inductive demand, which compensator gives the smallest upstream current at fixed voltage?', ['10 kvar', '30 kvar', '50 kvar'], 1, 'Net reactive demand vanishes at 30 kvar compensation, so apparent power reaches the minimum of 40 kVA.'],
    lab: 'power-triangle',
    labPrompt: 'Raise the compensation from 30 kvar to 60 kvar, then to 80 kvar. When is the apparent power smallest? Which way does the reactive power flow on the feeder at 80 kvar?',
    labModelNote: 'The capacitor’s output is set directly in kvar. A real capacitor gives less when the voltage falls.',
    takeaways: 'Carry P and signed Q together. Their magnitude sets apparent demand and their ratio determines sinusoidal power factor.',
    sources: [mit(2, 'AC power flow'), mit(3, 'Polyphase networks')],
  }),
];

export const threePhase = [
  lesson({
    id: 'three-phase',
    title: 'Balanced and unbalanced three-phase circuits',
    summary: 'Select the correct line and phase quantities for wye and delta connections.',
    outcome: 'Calculate balanced three-phase power, or sum phase powers when the load is asymmetric.',
    prerequisites: ['complex-power'],
    minutes: 16,
    intuition: 'Cedar’s workshop has a balanced three-phase motor and several single-phase outlets. The motor’s three currents are equal and timed so they add to zero. If outlets on one phase draw more current than outlets on the others, the currents may add up to a value the neutral wire has to carry.',
    conceptFigures: {
      'Three equal phasors spaced 120° form a balanced set': ['three-waves', 'line-from-phases'],
      'Wye and delta connect different terminals': 'steady-total',
      'Unequal phases need the actual return path': 'neutral-return',
    },
    concepts: [
      ['Three equal phasors spaced 120° form a balanced set', String.raw`For the chosen positive phase order a–b–c, the phase-to-neutral voltage phasors have angles $0^\circ$, $-120^\circ$ and $+120^\circ$ at equal magnitudes.

The line-to-line phasor is a difference, for example $\mathbf V_{ab}=\mathbf V_a-\mathbf V_b$. It has magnitude $\sqrt{3}V_\phi$ and leads $\mathbf V_a$ by 30° in this convention. A voltage written on a bus label, such as Cedar’s 10 kV and 400 V, is the RMS value of this line-to-line voltage. Three equal current phasors with the same spacing sum to zero.`],
      ['Wye and delta connect different terminals', String.raw`**Wye** (or star) connects each branch from a line to a common point, the **neutral**. For a balanced wye, RMS line-to-line voltage $V_{LL}=\sqrt{3}V_\phi$ and RMS line current $I_L=I_\phi$.

**Delta** connects each branch between two lines and has no neutral. For a balanced delta, $V_{LL}=V_\phi$ and $I_L=\sqrt{3}I_\phi$ from the difference of two branch currents.

In either balanced connection total apparent power is $3V_\phi I_\phi=\sqrt{3}V_{LL}I_L$ in VA. Multiply by power factor for total active power in watts.

The power in each phase swings twice in every cycle. In a balanced load the three swings cancel, so the total is steady.`],
      ['Unequal phases need the actual return path', String.raw`For a four-wire wye load, compute $\mathbf S_\text{total}=\sum_{k=a,b,c}\mathbf V_k\mathbf I_k^*$ at the phase terminals. The neutral current magnitude is $|\mathbf I_a+\mathbf I_b+\mathbf I_c|$ with a return current arrow towards the source.

If the neutral is not connected, it is **floating**. It can shift under an uneven load, changing each phase voltage. For delta, use branch voltages and branch currents to sum powers. In detailed studies, current in one wire also affects the voltage in the wires beside it. This is mutual coupling.`],
    ],
    figureAfter: 'Wye and delta connect different terminals',
    example: ['Translate the Cedar one-line to phase labels', 'The uncompensated workshop motor still draws 100 kVA total. On the 400 V side, RMS line current is 100,000 VA / (√3 × 400 V) ≈ 144.34 A.\n\nThe motor is wye, so its phase current equals that line current. With phase a as reference, its phase-to-neutral voltage is 400/√3 ≈ 230.94 V RMS at 0° and its current is 144.34 A RMS at −36.87°.\n\nThe three equal phase powers sum to 80 kW + j60 kvar. The ideal transformer delivers the same total power from the 10 kV line-to-line RMS side, where the line current is about 5.77 A RMS. Use 1 MVA as the common power base in the next lesson.'],
    practice: [['Two wye phases draw 10 A each at angles 0° and −120°, and the third draws zero. What is the neutral current magnitude?', 'The sum has rectangular components 5 A and −8.66 A. Its magnitude is 10 A.']],
    check: ['Which calculation is valid for an unbalanced four-wire wye?', ['Use worst phase current in the balanced formula', 'Sum the three terminal complex powers', 'Use one phase power and multiply by three'], 1, 'The complex power sum accounts for each measured phase voltage and current.'],
    lab: 'three-phase',
    labPrompt: 'With 10 A in each phase, check that the neutral carries nothing. Then switch phase c down to 0 A and up to 15 A. Why does the neutral carry current both times?',
    labModelNote: 'The source holds each phase at 120 V. Each house has a power factor of 1, and the neutral wire is connected.',
    takeaways: 'Use the balanced shortcut only after identifying the connection and balance assumptions.',
    sources: [mit(3, 'Polyphase networks'), sources.feeders],
  }),
  lesson({
    id: 'per-unit',
    title: 'Per-unit bases across voltage levels',
    summary: 'Express an electrical quantity as a fraction of a reference value. Use related reference values to compare quantities on both sides of a transformer.',
    outcome: 'Change impedance bases and use consistent line-to-line voltage and total three-phase power bases.',
    prerequisites: ['three-phase'],
    minutes: 15,
    intuition: 'An impedance of 0.05 Ω could mean very different things on a low-voltage workshop bus and on the station’s upstream bus. Compare each to its own base.',
    conceptFigures: {
      'Make the base convention explicit': 'divide-by-base',
      'Rebase before combining data': 'same-ohms',
    },
    concepts: [
      ['Make the base convention explicit', String.raw`A **per-unit** (p.u.) quantity is the actual quantity divided by a reference value, called the **base**, in the same units. A voltage of 0.95 p.u. is 95% of normal, whether normal is 400 V or 10 kV.

Pick a three-phase apparent power base $S_b$ in VA and a line-to-line RMS voltage base $V_b$ in volts. Then $I_b=S_b/(\sqrt{3}V_b)$ in amperes and $Z_b=V_b^2/S_b$ in ohms. The latter follows by using phase voltage over line current. With these bases, total three-phase complex power equals the product of per-unit phase voltage and conjugate current in a balanced model.`],
      ['Follow the nominal winding ratio', 'Use one common power base throughout the connected study. Choose voltage bases in adjacent zones that follow the rated line-to-line voltage ratio.\n\nAn ideal nominal transformer then has magnitude ratio 1 in per unit. A phase shift or a tap away from nominal remains part of the model. This convention makes impedances expressed on the common base comparable across voltage levels.'],
      ['Rebase before combining data', String.raw`The same physical impedance in ohms has $z_\text{new}=z_\text{old}(S_{b,\text{new}}/S_{b,\text{old}})(V_{b,\text{old}}/V_{b,\text{new}})^2$ in per unit, with both voltage bases referred to the same side.

Recovering ohms from the old basis and dividing by the new impedance base is an independent sanity check. Convert nameplate percent impedance to per unit by dividing by 100.`],
    ],
    figureAfter: 'Follow the nominal winding ratio',
    example: ['Put the Cedar feeder labels on common bases', 'Choose the Cedar bus ratings of 10 kV and 400 V line-to-line RMS as the voltage bases and 1 MVA total three-phase as the power base. The high-side base current is 1,000,000/(√3 × 10,000) ≈ 57.74 A and the low-side base is 1,443.38 A.\n\nThe measured 5.77 A and 144.34 A are both about 0.10 p.u. The wye phase-a voltage of 230.94 V uses a phase base of 400/√3 V and is 1.0 p.u., as is the 400 V line-to-line reading on its own base. The load is 0.08 + j0.06 p.u.\n\nThe impedance bases are 100 Ω and 0.16 Ω.\n\nThe same impedance referred through the ideal transformer changes in ohms by 25², the same ratio as those bases.\n\nOn matching voltage bases, a separate transformer nameplate value of 6% at 2 MVA rebases to 0.03 p.u. at 1 MVA.'],
    practice: [
      ['A 12 kV bus feeds a balanced wye load of 48 kW + j36 kvar through an ideal 12 kV / 480 V transformer. Both bus voltages are line-to-line RMS and the common base is 300 kVA total. What is the load-side phase-to-neutral voltage?', '480 V / √3 ≈ 277.1 V RMS.'],
      ['A 12 kV bus feeds a balanced wye load of 48 kW + j36 kvar through an ideal 12 kV / 480 V transformer. Both bus voltages are line-to-line RMS and the common base is 300 kVA total. What is the load-side line current magnitude?', 'The three-phase apparent power magnitude is 60 kVA. Then 60,000 VA / (√3 × 480 V) ≈ 72.2 A RMS. In a wye load the phase current equals the line current.'],
      ['A 12 kV bus feeds a balanced wye load of 48 kW + j36 kvar through an ideal 12 kV / 480 V transformer. Both bus voltages are line-to-line RMS and the common base is 300 kVA total. What is the upstream line current magnitude?', 'The ideal transformer transfers 60 kVA. With 12 kV line-to-line RMS, the current is 60,000 VA / (√3 × 12,000 V) ≈ 2.89 A RMS.'],
      ['A 12 kV bus feeds a balanced wye load of 48 kW + j36 kvar through an ideal 12 kV / 480 V transformer. Both bus voltages are line-to-line RMS and the common base is 300 kVA total. What complex power does the load consume in per unit?', 'Divide by the three-phase 300 kVA base, giving 0.16 + j0.12 p.u., with magnitude 0.20 p.u.'], ['Use bases of 11 kV line-to-line and 10 MVA three-phase. What is the impedance base?', '(11 kV)² / (10 MVA) = 12.1 Ω.'],
      ['Use bases of 11 kV line-to-line and 10 MVA three-phase. What physical reactance is j0.1 p.u.?', 'The base impedance is 12.1 Ω. Multiplying by j0.1 gives j1.21 Ω.'],
    ],
    check: ['At fixed base voltage, how does the per-unit value of a fixed impedance change if base MVA doubles?', ['It halves', 'It stays the same', 'It doubles'], 2, 'Doubling S base halves the impedance base. Dividing the same ohms by this smaller base doubles the per-unit number.'],
    takeaways: 'Carry the voltage and power bases with every per-unit result, even when all numbers in a study are dimensionless.',
    sources: [sources.perUnit, matpower('3', 'Network modelling and case quantities')],
  }),
];

export const equipment = [
  lesson({
    id: 'electric-machines',
    title: 'Synchronous and induction machines',
    summary: 'Use electrical frequency and pole count to find the speed of a rotating magnetic field. Then choose a model to describe what the machine draws or delivers at its terminals.',
    outcome: 'Calculate synchronous speed and slip and explain why excitation and mechanical input serve different roles.',
    prerequisites: ['three-phase', 'per-unit'],
    minutes: 16,
    intuition: 'Cedar’s generator and a pump motor connect to the same fixed-frequency bus. Their shaft speeds differ because pole count and torque transfer determine how each rotor relates to the rotating field.',
    conceptFigures: {
      'The stator field has a synchronous speed': 'rotating-field',
      'Slip enables induction torque': 'slip-race',
    },
    concepts: [
      ['The stator field has a synchronous speed', String.raw`The stator is the stationary assembly. Its three sets of coils sit at different places around the shaft. Their currents peak one after another, so the magnetic field sweeps round. Its speed is $n_s=120f/N_p$ in revolutions per minute, where $f$ is in hertz and $N_p$ is the number of poles. One mechanical turn spans $N_p/2$ electrical cycles.

The rotor is the part that turns. In a **synchronous machine** the rotor is a magnet that turns at exactly the speed of the stator field. It runs at a small fixed angle to that field, called the torque angle. The harder the shaft pushes, the larger the angle.`],
      ['An internal voltage represents a synchronous machine', String.raw`For a simplified cylindrical rotor at steady state, use an internal voltage phasor $\mathbf E$ behind a synchronous reactance $X_s$ in ohms. With generator current $\mathbf I$ flowing out and stator resistance neglected, $\mathbf E=\mathbf V+jX_s\mathbf I$.

**Excitation** is the direct current that magnetises the rotor. It sets the strength of the rotor field, and so has a strong effect on reactive power and terminal voltage. Mechanical input shifts the power-angle operating point and usually changes active generation. Current, field heating and stability constrain the feasible combinations.`],
      ['Slip enables induction torque', String.raw`In an induction machine, the magnetic field moves past the rotor and induces current in it. In motor operation, this current interacts with the field to produce torque on the shaft.

**Slip** $s=(n_s-n_r)/n_s$ is the share of the field speed by which the rotor lags. It has no unit, with rotor speed $n_r$ in revolutions per minute. Ordinary motoring has positive slip and draws magnetising reactive current. Above synchronous speed it can generate active power, while magnetising reactive demand can still need external support.

A steady induction equivalent uses slip in its rotor branch, for example the referred rotor resistance divided by slip, to model terminal current and torque at fixed frequency.

Select that equivalent when the rotor runs off synchronous speed. Select the internal voltage behind synchronous reactance for the stated field-excited synchronous model. Short-circuit and dynamic studies require other parameters.`],
    ],
    figureAfter: 'An internal voltage represents a synchronous machine',
    example: ['A 60 Hz four-pole pump motor', 'The field speed is 120 × 60 / 4 = 1,800 revolutions per minute. At 1,746 revolutions per minute the slip is (1,800 − 1,746)/1,800 = 0.030, or 3%. An idealised synchronous machine with the same pole count holds 1,800 revolutions per minute in steady synchronism.'],
    practice: [['A six-pole induction machine on 50 Hz rotates at 1,020 revolutions per minute. Find the slip and interpret its sign.', 'The field speed is 1,000 revolutions per minute. Slip is −0.020, consistent with generation when mechanically driven and magnetised.']],
    check: ['Which change primarily raises the steady active output of a synchronous generator tied to a grid so large that its voltage stays fixed?', ['Higher torque from the turbine', 'Higher field excitation alone', 'Higher stator resistance'], 0, 'More mechanical torque changes the power-angle operating point. Excitation primarily changes reactive exchange when the grid voltage is fixed.'],
    lab: 'rotor-slip',
    labPrompt: 'At 3% slip, step through the playback and watch the rotor fall behind. Set the slip to 0%. What happens to the gap? Then choose −3%. Last, change the number of poles and compare the field speeds.',
    labModelNote: 'The speeds are steady. Starting up and changes in load are not shown.',
    takeaways: 'Select an equivalent for the study timescale. Synchronous speed, slip and power angle describe different properties.',
    sources: [mit(9, 'Synchronous machine and winding models'), mit(10, 'Analytic design evaluation of induction machines')],
  }),
  lesson({
    id: 'power-transformers',
    title: 'Transformer ratios, taps and loading',
    summary: 'Use a simple circuit model of a transformer to estimate how much its voltage changes under load, how much power it loses, and how close it is to its rating.',
    outcome: 'Estimate ideal ratios and identify the extra elements needed for voltage, thermal and phase-aware studies.',
    prerequisites: ['per-unit'],
    minutes: 15,
    intuition: 'A Cedar transformer maintains a useful service voltage as the workshop demand moves through the day. Its turns ratio sets the nominal change while winding impedance and tap position affect terminal voltage.',
    conceptFigures: {
      'The ideal ratio sets the scale': 'turns-ratio',
      'Add the branches that matter': 'tap-changer',
      'Compare apparent loading to the right rating': 'apparent-loading',
    },
    concepts: [
      ['The ideal ratio sets the scale', String.raw`For an ideal transformer with winding turns ratio $a=N_1/N_2$, RMS winding magnitudes satisfy $V_1/V_2=a$ and $I_1/I_2=1/a$.

Apparent power is unchanged and an impedance on side 2 appears as $a^2Z_2$ on side 1. In a three-phase bank determine each line-to-line ratio and phase displacement from the actual winding connections. The turns ratio alone describes corresponding winding voltages.`],
      ['Add the branches that matter', 'Winding resistance dissipates power as current squared. **Leakage reactance** represents magnetic flux that passes through only one winding. It changes the voltage under load but makes no heat.\n\nA **shunt** branch goes across the circuit instead of along it. Here it represents the current that magnetises the core and the heat lost in the core.\n\nA **tap** is an extra connection point on a winding. Choosing another tap changes the turns ratio slightly. An automatic tap changer moves one step at a time while the load stays on. It ignores small errors, a range called the deadband, and waits before it moves. It can alter reactive needs elsewhere.'],
      ['Compare apparent loading to the right rating', String.raw`At balanced operation $|\mathbf S|=\sqrt{3}V_{LL} I_L$ in VA for RMS line voltage $V_{LL}$ in volts and line current $I_L$ in amperes. A screen can compare $|\mathbf S|$ with the available apparent-power rating on the same side.

Cooling mode, ambient temperature, time history and applicable insulation limits govern actual thermal performance. Significant deviation from rated voltage makes a separate winding-current check important. Winding connection and grounding determine which zero-sequence currents can flow.`],
    ],
    figureAfter: 'Add the branches that matter',
    example: ['A 10 kV to 400 V transformer', 'Ideal rated ratio is 25:1 between line voltages. A balanced 0.90 MW load at 0.90 PF needs 1.00 MVA, or about 57.7 A at 10 kV and 1,443 A at 400 V. For a declared 1.25 MVA rating this is 80% of the apparent-power rating at nominal voltage.'],
    practice: [['The transformer delivers 0.96 MW at 0.80 PF. What percentage of a 1.25 MVA rating is used?', 'Apparent power is 0.96/0.80 = 1.20 MVA. Loading is 1.20/1.25 = 96%.']],
    check: ['Which term represents active loss from load current in the transformer equivalent?', ['Leakage reactance', 'Winding resistance', 'Ideal turns ratio'], 1, 'Series winding resistance dissipates active power proportional to squared RMS current.'],
    lab: 'loading',
    labOptions: { against: 'power' },
    labPrompt: 'Keep the voltage at 10 kV and raise the delivered power from 0.50 to 1.00 MW. The current doubles. What does the heat do? Then keep going. Between which two settings does the transformer pass its rating?',
    labModelNote: 'This compares apparent power with a rating. A real check also needs the temperature, the cooling and how long the load lasts.',
    sources: [mit(6, 'Magnetic circuits'), sources.iit, matpower('3.2', 'Branch model')],
  }),
  lesson({
    id: 'transmission-lines',
    title: 'Line models, losses and regulation',
    summary: 'Select a line equivalent and estimate current, copper loss and voltage regulation.',
    outcome: 'Calculate balanced line loss and first-order voltage drop, then name where a shunt or distributed model is needed.',
    prerequisites: ['power-transformers'],
    minutes: 16,
    intuition: 'Two designs carry the same apparent demand. Raising delivery voltage reduces line current and changes both the conductor heating and the voltage change along the route.',
    conceptFigures: {
      'Calculate current and resistive loss': 'double-voltage',
      'Estimate series voltage change near normal voltage': 'drop-along-line',
    },
    concepts: [
      ['Choose from increasingly detailed equivalents', String.raw`A series model puts one impedance $Z=R+jX$, in ohms, in the path of each phase current. This captures voltage changes along the line and losses from resistance. Resistance sets copper losses and changes with conductor temperature. Inductive reactance depends on frequency and geometry.

A **π model** also counts the capacitance between the wires and the ground, and places half of it at each end. Its admittance is $jB$ in siemens. **Admittance** is the inverse of impedance: how easily current flows. The model shows the **charging current** that flows even with no load.

Ground spacing, phase spacing and conductor geometry affect line parameters. A long route, cable or high-frequency transient can require distributed parameters and frequency-dependent models. Let the question and error tolerance drive the choice.`],
      ['Calculate current and resistive loss', String.raw`For balanced sinusoidal operation with negligible charging, $I_L=|\mathbf S|/(\sqrt{3}V_{LL})$ and $P_\mathrm{loss}=3I_L^2R$. Use total three-phase VA, RMS line voltage in volts, current in amperes and resistance per phase in ohms to obtain watts.

Doubling voltage at fixed delivered apparent power halves current and quarters copper loss if the line resistance is held fixed.`],
      ['Estimate series voltage change near normal voltage', String.raw`With positive load $P$ in watts and $Q$ in var and receiving voltage $V_{LL}$ in volts, the approximate line-to-line drop is $\Delta V_{LL}\approx(RP+XQ)/V_{LL}$, in volts. This is the part of the drop that lines up with the voltage, for small angle and magnitude differences, with $R,X$ in ohms per phase and charging neglected.

A precise regulation report states its convention, such as receiving voltage change from rated load to no load at fixed sending voltage divided by loaded receiving voltage. Taps and charging can change the net trend.`],
    ],
    figureAfter: 'Choose from increasingly detailed equivalents',
    example: ['Balanced Cedar feeder screening', 'For 1 MVA at 10 kV, line current is about 57.7 A. With R = 0.30 Ω per phase, three-phase copper loss is 3.0 kW. With 0.90 MW, 0.436 Mvar and X = 0.40 Ω per phase, first-order drop is about 44.4 V, or 0.444%.'],
    practice: [['At otherwise identical load and R, what happens to loss if line voltage rises from 10 kV to 20 kV?', 'Current falls to about 28.9 A. Loss becomes one quarter of 3.0 kW, or 0.75 kW. This comparison assumes a fixed apparent demand and series resistance.']],
    check: ['Which quantity can a nominal π line model represent that a series-only model omits?', ['Heating in the series resistance', 'Voltage drop across series reactance', 'Charging current at light load'], 2, 'A shunt is connected from each end to the reference and draws or supplies current when the bus is energised.'],
    lab: 'loading',
    labPrompt: 'At 0.90 MW, raise the line voltage from 10 kV to 20 kV. By what factor does the current fall? By what factor does the heat fall?',
    labModelNote: 'Each voltage stands for a different design with the same wire. One existing feeder cannot be switched between these voltages.',
    takeaways: 'A branch can satisfy a thermal screen and still have unacceptable voltage, or show high voltage at light load because of charging.',
    sources: [sources.iit, matpower('3.2', 'Branch model'), mit(2, 'AC power flow')],
  }),
];
