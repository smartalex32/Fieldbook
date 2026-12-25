import { check, concept, math, practice } from './lesson.js';
import { diffractionSource, mit, si, vt } from './sources.js';

export const fields = {
  id: 'electric-and-magnetic-fields',
  prerequisites: ['reading-a-field-map'],
  title: 'Electric and magnetic fields',
  summary: 'Read field direction and strength around a charge or current, and use them to predict a force.',
  outcome: 'Predict how changing charge sign, motion or material changes a field measurement.',
  minutes: 13,
  intuition: 'A charged strip attracts loose paper while a compass turns near a powered cable. Each object responds to conditions at its own position.',
  figureAfter: 'Charge and circulating fields',
  conceptFigures: {
    'A map of possible forces': 'field-between-plates',
    'The force on a moving charge': 'force-on-a-moving-charge',
    'What the material contributes': 'material-response',
  },
  concepts: [
    concept('A map of possible forces', math`A field assigns a value to each location. A vector is a quantity with direction and magnitude.

The electric field \(\mathbf E\) assigns the electric force per unit positive test charge at that location, in volts per metre (V/m), equivalent to newtons per coulomb (N/C). A test charge is a small probe whose presence leaves the source field effectively unchanged.

Voltage is electric potential difference, in joules per coulomb or volts. In a static field, electric potential falls along the field direction. Between broad parallel plates, away from the edges, the approximate field magnitude is the potential difference divided by their separation. At the edges the field spreads and the simple division loses accuracy.`),
    concept('Charge and circulating fields', math`Electric field arrows point away from isolated positive charge and toward isolated negative charge. In a linear medium, field vectors from separate sources add at each location. This is superposition. Two equal positive charges on either side of a midpoint produce zero total field there. The cancellation only describes that location.

Current is the rate of charge flow. Around a long straight wire the magnetic flux density \(\mathbf B\), measured in teslas (T), points around the wire. Point your right thumb in the conventional current direction and your fingers curl in the field direction. The space between drawn field lines is part of the field too.`),
    concept('The force on a moving charge', math`The Lorentz force on a charge has an electric term and a magnetic term.\[\mathbf F=q(\mathbf E+\mathbf u\times\mathbf B)\] The force \(\mathbf F\) is in newtons, charge \(q\) is in coulombs and velocity \(\mathbf u\) is in m/s.

The term \(\mathbf u\times\mathbf B\) is the cross product of two vectors. It points perpendicular to both vectors by the right-hand rule and has magnitude equal to the product of their magnitudes and the sine of their angle. The magnetic term vanishes for a stationary charge or motion parallel to the magnetic field.`),
    concept('What the material contributes', math`An insulator can respond to a field even when charge cannot travel freely through it. A dielectric is a material whose bound charges can shift under an electric field.

Some materials respond in proportion to the field and by the same amount in every direction. They are called linear and isotropic. For them \(\mathbf D=\epsilon\mathbf E\) and \(\mathbf B=\mu\mathbf H\). Electric flux density \(\mathbf D\) is in C/m², permittivity \(\epsilon\) in F/m, permeability \(\mu\) in H/m and magnetic field \(\mathbf H\) in A/m. So \(\mathbf D\) and \(\mathbf H\) describe the same fields as \(\mathbf E\) and \(\mathbf B\), with the material’s response taken into account.

A conductor also supports moving charge. Conductivity \(\sigma\) in S/m relates current density \(\mathbf J\) in A/m² to \(\mathbf E\) in an ohmic material through \(\mathbf J=\sigma\mathbf E\).`),
  ],
  examples: [{ title: 'Field between sensor plates', text: 'Put 12 V across broad plates separated by 3.0 mm in air. The centre field is about 12 V / 0.0030 m = 4.0 kV/m, directed from the higher-potential plate to the lower-potential plate. A +2.0 nC test charge there feels (2.0 × 10⁻⁹ C)(4.0 × 10³ N/C) = 8.0 μN in the field direction.' }],
  questions: [
    practice('The 12 V supply stays fixed as the plate separation doubles. How does the centre field change?', 'In the broad-plate approximation the field becomes 12 V / 0.0060 m = 2.0 kV/m, half as strong. Its direction stays the same.'),
    practice('A negative test charge sits still between plates at different potentials. Which way does the electric force point?', 'It points toward the higher-potential plate because the charge is negative.'),
    practice('A test charge sits still in a static magnetic field. What is its magnetic force?', 'The magnetic force is zero because the charge\'s velocity is zero.'),
  ],
  takeaways: 'Read a field locally. Charge sign sets the sign of electric force, current sets the direction of circulation around a wire, and material properties relate field to flux and current density.',
  knowledgeCheck: check('electric-and-magnetic-fields', 'Predict a field response', 'The current in a single straight wire reverses. What changes for a probe at the same location?', ['The electric force must double', 'The wire’s magnetic field reverses', 'The wire’s magnetic field becomes radial'], 1, 'Reversing current reverses the right-hand-rule circulation.'),
  sources: [mit('L1–L2'), vt('I', 'chs. 2, 5–7')],
};

export const maxwell = {
  id: 'maxwell-laws',
  title: 'What Maxwell’s laws say',
  summary: 'Track how fields cross surfaces and follow loops to see what charge, current and changing fields do.',
  outcome: 'Identify the Maxwell law that explains each observation in a coil or capacitor.',
  minutes: 14,
  prerequisites: [fields.id],
  figureAfter: 'Flux counts what crosses a surface',
  conceptFigures: {
    'Flux counts what crosses a surface': 'closed-box-flux',
    'Circulation counts what follows a loop': 'capacitor-gap',
    'The laws apply locally': 'tiny-box-and-loop',
  },
  lab: 'coil-voltage',
  labPrompt: 'Play the ramp from 0 to 2.0 μWb and watch the voltage while the flux rises, holds and falls. Then set Rise time to 0.5 ms and compare the first voltage step.',
  labModelNote: 'The coil stands still and the flux is the same through every turn. The voltage is measured around the positive loop direction, so a rising positive flux gives a negative value.',
  intuition: 'Move a magnet into a coil, hold it, then pull it back out. The induced voltage appears during motion and reverses when you retract the magnet.',
  concepts: [
    concept('Flux counts what crosses a surface', 'Face a flat loop and trace it anticlockwise. Curl the fingers of your right hand along that path and your thumb points toward you: this is the positive surface normal. Magnetic flux density B is the magnetic field that sets the force on a moving charge. When it points toward you it crosses the loop’s surface and contributes positive magnetic flux. The same B turned sideways runs along the surface and contributes zero flux. Flux adds only the component normal to the surface, times the area for a uniform field.\n\nFor a closed surface, outward flux is positive and inward flux is negative. Gauss’s electric law says the net outward flux of electric flux density equals the enclosed free charge. External sources can produce a field everywhere on the surface and still add zero net flux.\n\nGauss’s magnetic law says that the net outward magnetic flux through a closed surface is zero. Flux leaving one side returns through another. Cutting a magnet gives two magnets with paired poles.'),
    concept('Circulation counts what follows a loop', 'Circulation adds the component of a field along a closed path. Faraday’s law relates electric circulation to the negative rate of change of magnetic flux through the loop. Choose the surface normal with the right-hand rule from the loop direction. A growing positive flux gives negative circulation. In a conducting loop the induced current tends to oppose the flux change, a direction rule called Lenz’s law.\n\nThe Ampère–Maxwell law relates magnetic-field circulation to enclosed free current plus the rate of change of electric flux. That second contribution is called displacement current. A charging capacitor has conduction current in the wire and changing electric flux in the gap. Both choices of spanning surface for the same loop give the same magnetic circulation.'),
    concept('The laws apply locally', 'The surface and loop laws describe a region. Shrinking a surface or loop leads to the local laws.\n\nThink of a tiny box around a point. The outward flux minus the inward flux, divided by the box’s volume, approaches the divergence as the box shrinks. Use a tiny loop instead and divide the circulation by its area. That approaches the component of curl along the loop’s normal.\n\nCharge and changing fields enter different laws. In a source-free region, time-changing electric and magnetic fields are still coupled, which permits a travelling wave.'),
  ],
  examples: [{ title: 'Coil voltage under a uniform change', text: 'A ten-turn stationary coil experiences magnetic flux per turn increasing from 0 to 2.0 μWb in 1.0 ms. A weber (Wb) is a tesla square metre. For equal flux in each turn and a linear ramp, Faraday’s law gives induced voltage −10 × (2.0 × 10⁻⁶ Wb)/(1.0 × 10⁻³ s) = −0.020 V relative to the chosen positive loop direction.' }],
  questions: [
    practice('Viewed from the positive-normal side, a coil’s positive loop direction is anticlockwise. The magnetic flux density B points toward you and falls so that the flux per turn drops from 2.0 μWb to zero in 2.0 ms. For ten turns, what is the induced voltage along the positive loop direction?', 'Use the same normal and loop reference. The voltage becomes −10 × (−2.0 × 10⁻⁶ Wb)/(2.0 × 10⁻³ s) = +0.010 V. A constant flux after the ramp produces zero induced voltage.'),
    practice('A closed box contains no free charge but sits beside a charged plate. What does Gauss’s electric law predict for the electric flux density D?', 'D is the electric flux density. Its net outward flux is zero. External charge can still create a nonzero local field on the box.'),
  ],
  takeaways: 'Both flux laws use closed surfaces. The two circulation laws use loops and a chosen spanning surface. Time variation matters in both circulation laws.',
  knowledgeCheck: check('maxwell-laws', 'Choose the relevant law', 'Which term accounts for magnetic circulation around a capacitor gap while the plates charge?', ['Net magnetic flux', 'Changing electric flux', 'Steady free charge'], 1, 'The Ampère–Maxwell law includes the time rate of electric flux through the gap.'),
  sources: [mit('L1–L4'), vt('I', 'ch. 8, Time-Varying Fields')],
};

export const waves = {
  id: 'waves-and-phase',
  title: 'Wavelength, frequency and phase',
  summary: 'Translate a radio frequency into wavelength and convert a path displacement into phase.',
  outcome: 'Use a stated medium and phase convention to predict delay and phase difference.',
  minutes: 16,
  prerequisites: [maxwell.id],
  figureAfter: 'A travelling electromagnetic wave',
  conceptFigures: { 'Phase is an angle with a reference': 'phase-at-two-probes', 'Field amplitude and transported power': 'field-squared-gives-power' },
  lab: 'travelling-wave',
  labPrompt: 'Compare relative permittivity 1 and 4 at 300 MHz. Relative permittivity says how strongly the material responds to the electric field, compared with empty space. Play and pause the wave or move Source phase by 90°. Follow a crest, compare the crest spacing, and see how much later probe B reaches its peak.',
  labModelNote: 'The picture is a spatial snapshot of one field component. Playback is slowed to show travel; the delay and wavelength readouts use the physical speed.',
  intuition: 'Two probes on a bench see the same radio tone. One trace reaches its peak later because the wave takes time to cross the gap.',
  concepts: [
    concept('A travelling electromagnetic wave', math`Radio frequency (RF) refers here to electromagnetic oscillations used in radio links and measurements. Frequency \(f\) is cycles per second in hertz (Hz), period \(T=1/f\) is seconds per cycle, and wavelength \(\lambda\) is the distance in metres between equal phases at a fixed time.

A uniform plane wave has equal fields across a plane perpendicular to its travel. Take a material that is the same everywhere and in every direction and that absorbs nothing. There the electric and magnetic fields are transverse, meaning perpendicular to the direction of travel, and perpendicular to each other.

Phase speed \(v\) in m/s is the speed of a fixed phase. In this medium \(v=1/\sqrt{\mu\epsilon}\) and \(\lambda=v/f\). Vacuum speed \(c\) is exactly 299,792,458 m/s. In dry-air examples we use the vacuum value as an approximation.`),
    concept('Phase is an angle with a reference', math`The instantaneous electric-field component along one fixed direction can be written
\[E(z,t)=E_0\cos(\omega t-\beta z+\phi_0),\qquad \omega=2\pi f,\quad\beta=2\pi/\lambda.\]\(E_0\) is peak amplitude in V/m, \(z\) is position in metres, \(t\) is time in seconds, \(\omega\) is angular frequency in rad/s, \(\beta\) is phase constant in rad/m and \(\phi_0\) is reference phase in radians. Keeping the cosine argument fixed while time increases requires increasing \(z\), so the wave travels in the positive \(z\) direction.

A phasor is the complex amplitude that remains when the common time factor \(e^{j\omega t}\) is removed, with \(j^2=-1\). It keeps the size and the starting phase in one number and leaves out the steady rotation that every quantity in the circuit shares. Offset phase is measured modulo one full turn.

At a fixed time, moving farther from the source by \(\Delta z\) metres shifts phase by \(-\beta\Delta z\). The corresponding propagation delay is \(\tau=\Delta z/v\) seconds in this nondispersive model, where speed is independent of frequency.`),
    concept('Field amplitude and transported power', math`The Poynting vector \(\mathbf S=\mathbf E\times\mathbf H\) gives instantaneous power flow per area in W/m². For a uniform sinusoidal plane wave in a lossless medium, wave impedance \(\eta=\sqrt{\mu/\epsilon}\) in ohms is the ratio of electric to magnetic field amplitudes.

Average power flux density is \(E_0^2/(2\eta)\) in W/m². In vacuum \(\eta\) is about 377 Ω. The factor of two follows from averaging the squared cosine over a cycle. Doubling peak electric field at fixed impedance quadruples average flux.

Irradiance in electro-optical and infrared engineering measures power received per area. RF uses E for electric field and S for the instantaneous power flux vector.`),
  ],
  examples: [{ title: 'Move one probe', text: 'For a 300 MHz tone in air, λ ≈ (3.00 × 10⁸ m/s)/(300 × 10⁶ Hz) = 1.00 m. Moving a probe 0.25 m downstream delays the trace by 0.25 m / (3.00 × 10⁸ m/s) = 0.83 ns and changes its phase by −90° at a fixed time.' }],
  questions: [
    practice('A 600 MHz tone travels in a non-magnetic lossless dielectric with relative permittivity 4. Find its wavelength.', 'Relative permittivity is the ratio ε to vacuum permittivity. With vacuum permeability, speed is c/√4 ≈ 1.50 × 10⁸ m/s, so λ ≈ (1.50 × 10⁸ m/s)/(600 × 10⁶ Hz) = 0.25 m.'),
    practice('Two probes at the same wave impedance measure peak fields of 2 V/m and 6 V/m. How do the average power flux densities compare?', 'Using the same η, the flux ratio is (6/2)² = 9. The stronger probe sees nine times the flux.'),
  ],
  takeaways: 'Record medium, phase reference, sign convention and amplitude convention. The frequency is a rate in time and wavelength is a spacing in space.',
  knowledgeCheck: check('waves-and-phase', 'Predict phase at a probe', 'With positive time phase, what shift applies one quarter wavelength downstream at the same instant?', ['+90°', '−90°', '−180°'], 1, 'The spatial phase is −βz with βλ = 2π.'),
  sources: [mit('L3–L4'), vt('I', '§§9.2–9.7, Wave equations and plane waves'), si],
};

export const polarisation = {
  id: 'polarisation',
  title: 'Polarisation and alignment',
  summary: 'Read an electric-field trace and estimate the power penalty of a rotated antenna.',
  outcome: 'Distinguish linear, circular and elliptical polarisation and compute linear mismatch.',
  minutes: 14,
  prerequisites: ['when-a-wave-meets-a-surface', waves.id],
  figureAfter: 'Trace the field at one point',
  conceptFigures: { 'Specify a view and a time convention': 'tip-through-a-cycle', 'Projection sets captured power': 'projection-sets-power' },
  lab: 'turn-the-antenna',
  labPrompt: 'With the linear wave, turn the receive antenna from 0° to 60° and then to 90°. Watch the shadow of the field on the antenna and the power that is left. Then choose Circular and turn the antenna again.',
  labModelNote: 'The antenna is an ideal one that responds to a single direction. The power is compared with the most that an antenna made for the arriving polarisation could take.',
  intuition: 'Turn one antenna about the line of sight while leaving the other fixed. A received tone can nearly disappear even though distance and pointing stay constant.',
  concepts: [
    concept('Trace the field at one point', 'Polarisation describes the path that the tip of the electric-field vector traces at a fixed location. For a single plane wave, take two perpendicular axes transverse to travel. If their sinusoidal components have the same phase or differ by half a cycle, the vector moves back and forth on a line. Its angle depends on the amplitude ratio.\n\nA quarter-cycle phase offset, called quadrature, gives a circle when the two component magnitudes are equal. Other phase and amplitude combinations generally trace an ellipse. A horizontal field with no vertical component is a special case of linear polarisation.'),
    concept('Specify a view and a time convention', math`For a wave towards positive \(z\), use \(E_x=E_0\cos\omega t\) and \(E_y=E_0\sin\omega t\) at \(z=0\). The components \(E_x,E_y\) and their common peak \(E_0\) are in V/m, angular frequency \(\omega\) in rad/s and time \(t\) in seconds. The tip starts on positive \(x\) and moves towards positive \(y\). Reversing the sign of the sine reverses that rotation. To compare named circular handedness, agree on the viewing direction and convention first. A picture seen from the opposite side reverses apparent rotation.`),
    concept('Projection sets captured power', math`An antenna is a device that launches or collects electromagnetic waves. Projection means the part of one arrow that lies along another direction, like a shadow on that line. An ideal linearly polarised receive antenna responds to the incident electric-field component along its receive axis. For a linear incident wave and a linear receive axis with relative angle \(\psi\), the received power fraction relative to aligned axes is \(\cos^2\psi\). The amplitude projection is \(\cos\psi\).

For a circular incident wave, an ideal linear antenna captures half the power that a matching circular antenna would, however it is turned about the path. Real antennas can also respond weakly to the orthogonal, or cross-polarised, component.`),
  ],
  examples: [{ title: 'Rotate a test antenna', text: 'Hold both patterns and the propagation path fixed. At 60° relative rotation, the received voltage amplitude is cos 60° = 0.50 of aligned. Power is (0.50)² = 0.25, so 8 mW aligned becomes 2 mW.' }],
  questions: [
    practice('The x and y components have equal amplitudes and are in phase. Is the trace circular?', 'The components rise and fall together, keeping their ratio equal to one. The vector moves along a line at 45° to the x axis.'),
    practice('How much of 12 μW aligned power remains after a 45° linear rotation in the ideal model?', 'The factor is cos² 45° = 0.50. The received power becomes 6 μW.'),
  ],
  takeaways: 'Interpret the field trace at a fixed point. Use squared projection for power and record both antenna orientations.',
  knowledgeCheck: check('polarisation', 'Read a field trace', 'Which components yield a circle?', ['Equal amplitudes in phase', 'Equal amplitudes a quarter-cycle apart', 'Unequal amplitudes a quarter-cycle apart'], 1, 'Equal transverse components in quadrature give a constant-magnitude rotating vector.'),
  sources: [mit('L3, L8 and L17'), vt('I', 'ch. 9, Polarisation'), vt('II', 'ch. 10, Receiving Antennas')],
};

export const boundary = {
  id: 'reflection-and-refraction',
  title: 'Reflection and refraction at a boundary',
  summary: 'Predict what happens to a wave’s direction, wavelength and power when it meets a fixed boundary.',
  outcome: 'Apply phase matching and a normal-incidence field reflection coefficient under stated conditions.',
  minutes: 16,
  prerequisites: [waves.id, polarisation.id],
  figureAfter: 'The wave changes direction',
  conceptFigures: { 'Normal-incidence field reflection': 'fields-meet-at-boundary', 'Oblique incidence changes the amplitude rule': 'te-and-tm-orientations' },
  lab: 'boundary-angle',
  labPrompt: 'Start with a wave in air that meets a material of index 2 at 30°. Raise Arrival angle to 63° and compare the two returned shares. Then choose From material into air and raise the angle past 30°.',
  labModelNote: 'Both materials are lossless and non-magnetic, and the boundary is flat and still. The chart gives shares of power, so the returned and transmitted shares add to 100%.',
  intuition: 'A radio tone hits a flat dielectric panel. A probe can detect a transmitted tone behind it and a reflected tone on the source side.',
  concepts: [
    concept('The wave changes direction', math`Reflection sends part of an incident wave back into its original medium. Transmission carries part of it into the second medium. Refraction is the change in direction of that transmitted wave.

At a stationary planar interface between linear homogeneous media, the fields have to remain compatible at every point and time along the interface. This phase matching preserves frequency and the tangential component of the phase constant. The reflected angle equals the incident angle, measured from the normal (perpendicular to the surface).

For isotropic lossless media, Snell’s law is \(n_1\sin\theta_1=n_2\sin\theta_2\). Each refractive index \(n_i=c/v_i\) is unitless and each \(\theta_i\) is measured from the normal in radians or degrees. Phase speed and wavelength may change across the boundary even though every wave has the same frequency.

From higher to lower index, sufficiently oblique incidence gives no propagating transmitted plane wave. This is total internal reflection, with an evanescent field that decays into the second medium. Evanescent means that the field fades with depth and carries no steady power away.`),
    concept('Normal-incidence field reflection', math`At normal incidence the wave arrives straight on, along the normal. At a boundary between dielectrics with no imposed surface current, the electric and magnetic field components along the surface must agree on the two sides.

On the first side, add the incident and reflected fields. The components of that total along the surface must agree with those of the transmitted field on the second side. At normal incidence for lossless media this gives
\[\Gamma_E=(\eta_2-\eta_1)/(\eta_2+\eta_1).\]\(\Gamma_E\) is the unitless reflected-to-incident electric-field amplitude ratio at the interface, and \(\eta_1,\eta_2\) are wave impedances in ohms. A negative real coefficient means a half-cycle phase reversal for the reflected electric field.

Reflected power fraction is \(|\Gamma_E|^2\), since both waves are in medium 1. The transmitted electric-field ratio is \(1+\Gamma_E\), but the transmitted power fraction is \((\eta_1/\eta_2)|1+\Gamma_E|^2\). For these lossless media the two power fractions sum to one.`),
    concept('Oblique incidence changes the amplitude rule', 'At oblique incidence the wave arrives at a slant. The plane of incidence contains the incident travel direction and the interface normal. Transverse electric (TE) polarisation has its electric field perpendicular to that plane. Transverse magnetic (TM) polarisation has its magnetic field perpendicular to it. The reflection coefficients differ because the components along the surface differ.\n\nAt the Brewster angle for a pair of lossless non-magnetic dielectrics, the reflected TM component vanishes. This particular condition does not remove TE reflection or change the common frequency.'),
  ],
  examples: [{ title: 'Enter a dielectric with index 2', text: 'Approximate air as vacuum and use a lossless, non-magnetic second medium. At normal incidence η₂ ≈ η₁/2. The electric-field ratio is (0.5 − 1)/(0.5 + 1) = −1/3. About 11.1% of incident power reflects and 88.9% transmits. A 300 MHz tone stays at 300 MHz and its wavelength falls from about 1.00 m to 0.50 m.' }],
  questions: [
    practice('A wave in air hits an index-2 material at 30° from the normal. What is the transmitted angle?', 'Snell’s law gives sin θ₂ ≈ (1/2) sin 30° = 0.25, so θ₂ ≈ 14.5° from the normal. The wave bends toward the normal.'),
    practice('A plane electric wave is normally incident from a medium of impedance 200 Ω into one of impedance 300 Ω. What is the reflected-to-incident electric-field ratio at the boundary?', 'Γₑ = (300 − 200)/(300 + 200) = +0.20. The positive sign means no field phase reversal.'),
    practice('A plane electric wave is normally incident from a medium of impedance 200 Ω into one of impedance 300 Ω. What fraction of incident power reflects from the boundary?', 'The incident and reflected waves share the same medium, so the reflected fraction is |Γₑ|² = 0.20² = 0.040, or 4.0%.'),
  ],
  takeaways: 'Track frequency through phase matching, direction through Snell’s law, and power through the impedances and angle-dependent coefficients.',
  knowledgeCheck: check('reflection-and-refraction', 'Track a transmitted wave', 'What happens to a tone crossing into a stationary medium with half the phase speed?', ['Frequency holds and wavelength halves', 'Frequency halves and wavelength holds', 'Frequency doubles and wavelength holds'], 0, 'Time variation matches across the boundary, and wavelength equals speed divided by frequency.'),
  sources: [mit('L8–L10'), vt('II', 'ch. 5, Wave Reflection and Transmission')],
};

export const diffraction = {
  id: 'diffraction',
  title: 'Diffraction and path clearance',
  summary: 'Explain why a finite opening spreads a wave and estimate a path’s first Fresnel radius.',
  outcome: 'Use wavelength and link geometry to identify a possible diffraction constraint.',
  minutes: 14,
  prerequisites: [boundary.id],
  figureAfter: 'Check more than the centre ray',
  conceptFigures: { 'Waves spread at edges and openings': 'opening-spreads-a-wave', 'Check more than the centre ray': 'half-wave-detour', 'Clearance is a screening tool': 'edge-or-roof' },
  lab: 'path-clearance',
  labPrompt: 'The roof stands halfway along a 1,000 m path at 2.4 GHz. Move it to 200 m from the transmitter and compare the zone radius. Then return it to 500 m and raise the frequency until the roof no longer enters the zone.',
  labModelNote: 'The picture stretches heights so that the zone can be seen. The lab reports geometry only. It gives no loss in decibels.',
  intuition: 'A clear view from one rooftop to another can coexist with a weak link when the direct path grazes an intervening roof.',
  concepts: [
    concept('Waves spread at edges and openings', 'Diffraction is the spreading of a wave past an edge or through an opening. Different parts of the opening contribute fields whose phases depend on travel distance to the observer. Along the centre of a uniformly illuminated opening, those paths line up in phase. Off-axis path differences can cause them to cancel. A narrower opening gives a wider central lobe, the central region of strong radiation, for a fixed wavelength.\n\nAn obstacle changes which portions contribute. Some field can reach the shadow region, and removing portions of the wavefront can change received power even when the direct ray remains clear.'),
    concept('Check more than the centre ray', math`Pick a point off the direct line between the antennas. Add the distance from the transmitter to that point and the distance from there to the receiver. If this detour adds half a wavelength, the point is on the edge of the first Fresnel zone. At a given cross-section, this edge tells you how far to look on either side of the direct line. For endpoints far from the cross-section relative to the zone radius,
\[r_1\approx\sqrt{\lambda d_1d_2/(d_1+d_2)}.\]\(r_1\) is first-zone radius, \(\lambda\) is wavelength in the propagation medium, and \(d_1,d_2\) are the distances along the direct path from that cross-section to the endpoints, all in metres. For a fixed total path the radius peaks at the midpoint.`),
    concept('Clearance is a screening tool', 'Report the zone radius and the obstacle’s distance from the centre ray at the same cross-section. Zone intrusion suggests a need to assess diffraction loss, terrain geometry and other paths. A zone radius alone supplies no loss in decibels (dB), a scale for comparing two powers that the next unit explains.\n\nHere a loss of 10 log₁₀(Pclear/Pobstructed) dB compares received powers on the same link with and without the obstacle. A positive loss means less received power with the obstacle.\n\nA knife-edge model treats an obstacle as one narrow ideal edge; a broad roof or several obstacles require a model that represents that geometry.'),
  ],
  examples: [{ title: 'Check a rooftop path', text: 'At 2.4 GHz in air, λ ≈ 0.125 m. For a 1,000 m link, use 500 m on each side of a midpoint roof. The radius is √[(0.125 m)(500 m)(500 m)/(1,000 m)] ≈ 5.59 m. A roof 2 m below the centre ray sits inside the first zone and warrants a diffraction assessment. If the measured obstructed power is half the unobstructed reference with the rest of the link unchanged, that power ratio corresponds to 10 log₁₀(2) ≈ 3.01 dB of loss. The clearance calculation alone did not give that ratio.' }],
  questions: [
    practice('Keep the 1,000 m geometry and double frequency to 4.8 GHz. What happens to the midpoint radius?', 'The wavelength halves to about 0.0625 m. The radius scales by √0.5, so it becomes about 3.95 m.'),
    practice('At the original frequency the obstacle is 200 m from one end. What is the first-zone radius there?', 'Use d₁ = 200 m, d₂ = 800 m and λ ≈ 0.125 m. Then r₁ ≈ √(20 m²) = 4.47 m. Using the midpoint radius would overstate the local zone.'),
  ],
  takeaways: 'For clearance, compare obstacle location and Fresnel radius at the same cross-section. Predict loss with a model suited to the obstacle geometry.',
  knowledgeCheck: check('diffraction', 'Interpret a clearance survey', 'A roof below the centre ray enters the first Fresnel zone. What follows?', ['Free-space loss is guaranteed', 'The geometry warrants a diffraction assessment', 'The receiver is fully shadowed'], 1, 'The direct ray alone omits surrounding field contributions; zone intrusion does not quantify loss.'),
  sources: [mit('L20, Aperture antennas and diffraction'), diffractionSource],
};
