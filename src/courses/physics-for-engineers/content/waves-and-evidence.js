import { cfd, feynman, gum, si, universityPhysics as physics } from './sources.js';
import { candidates, station } from './station.js';

export const waves = [
  {
    id: 'waves-and-phase',
    intuition: 'Why do two floats rise at different times? Two gauges on a river can see a passing crest at different times. Measure the spacing of the crests and their timing to work out how the pattern travels.',
    title: 'Travelling waves and phase',
    summary: 'Read timing and spatial patterns on a wave record from the river or the air.',
    outcome: 'Infer wave speed and phase difference and distinguish propagation from material motion.',
    minutes: 12,
    prerequisites: ['oscillator-response'],
    concepts: [
      {
        title: 'A disturbance carries a pattern',
        text: 'A wave transports energy through a medium or, for electromagnetic waves, through space. In a small surface wave near the intake, a marked water particle moves near its original location while the crest travels. Compare two photos to track the crest, and compare one fixed gauge over time to track the local oscillation.',
      },
      {
        title: 'A travelling pattern needs two scales',
        text: String.raw`Phase says where you are in a repeating cycle. Height above the middle position is the disturbance u. A sinusoidal wave, shaped like a smooth repeating rise and fall, travelling towards \(+x\) is \(u(x,t)=A\cos(k_wx-\omega t+\phi)\), where \(x\) is position in m, \(t\) time in s, \(A\) the amplitude in the units of \(u\), and \(\phi\) initial phase in rad. Wavenumber \(k_w=2\pi/\lambda\) (rad/m) uses wavelength \(\lambda\) (m), while \(\omega=2\pi f\) (rad/s) uses frequency \(f\) (Hz). Period \(1/f\) (s) separates equivalent points in time at a fixed gauge.`,
      },
      {
        title: 'Follow one phase',
        text: String.raw`Adding a whole turn (\(2\pi\) radians) brings you back to the same phase. The same phase travels at \(c_{\rm ph}=\omega/k_w=f\lambda\) in m/s. Simultaneous samples \(\Delta x\) m apart have phase difference \(k_w\Delta x\) rad.`,
      },
      {
        title: 'Optional extension · a burst of waves',
        text: String.raw`A wave packet is a short burst of waves. Its outline is the envelope. In a dispersive medium, different frequencies travel at different speeds. When the frequencies are close together, the envelope travels at the group speed \(d\omega/dk_w\), also in m/s. A crest can move through the packet envelope.`,
      },
    ],
    examples: [{ title: 'Compare two bank gauges', text: 'A periodic surface pattern has wavelength 1.2 m and frequency 0.5 Hz, so crests travel at 0.60 m/s. Probes 0.30 m apart along travel, sampled at the same instant, differ in phase by one quarter of a cycle, π/2 rad.' }],
    questions: [{ prompt: 'A microphone records one crest every 2 ms. Sound travels at 340 m/s. What is the wavelength?', answer: 'The period is 0.002 s and the frequency is 500 Hz. The wavelength is (340 m/s)(0.002 s) = 0.68 m.' }],
    sources: [physics(1, 16, 'Mechanical waves and wave mathematics'), feynman('I', 48, 'Beats and group velocity')],
  },
  {
    id: 'interference-and-modes',
    lab: 'modes',
    labPrompt: 'Close the right end of the 0.85 m pipe. What happens to the 200 Hz and 400 Hz notes? Is there still a pressure node (dot) at the right end?',
    labModelNote: 'Compare the first two modes in each case. Closing one end changes the allowed pattern, even at the same length.',
    intuition: 'Why does closing a pipe change its note? A sound wave reflects from the end of a duct. Where the incoming and reflected parts add, the signal grows. Where they oppose each other, it can become small.',
    title: 'Superposition, diffraction and standing modes',
    summary: 'Predict where waves reinforce, how openings spread them and which patterns fit between reflecting ends.',
    outcome: 'Predict coherent addition and solve the first few permitted wavelengths of an ideal duct.',
    minutes: 15,
    prerequisites: ['waves-and-phase'],
    concepts: [
      {
        title: 'Add the signed disturbances',
        text: String.raw`In a linear medium, superposition adds disturbances point by point. Two equal-amplitude coherent waves, meaning they keep a stable phase relation, sum to amplitude \(2A|\cos(\Delta\phi/2)|\) for common amplitude \(A\) and phase difference \(\Delta\phi\) in rad. With in-phase sources and identical propagation, a path difference of one wavelength reinforces while half a wavelength cancels if amplitudes match. A reflection can add its own phase shift.`,
      },
      {
        title: 'Compare the distances to the microphone',
        text: 'Two sources start in phase at 500 Hz. In air at 340 m/s the wavelength is 340/500 = 0.68 m. Suppose their paths to the microphone measure 0.68 m and 1.02 m. The extra distance of 0.34 m delays one wave by half a cycle. Provided the amplitudes at the microphone match and there are no reflections, a crest meets a trough and the pressure changes cancel.',
      },
      {
        title: 'Openings spread waves',
        text: String.raw`Diffraction is spreading and interference caused by a finite opening or edge. With a single wavelength and even illumination across a slit, look for the first dark line far from the opening. Its angle satisfies \(a\sin\theta=\lambda\), with slit width \(a\) and wavelength \(\lambda\) in m, and angle \(\theta\) measured from the straight-through direction. When the opening spans many wavelengths the bright central region is narrow. For example, a slit two wavelengths wide gives sin θ = 0.5 and the first dark line at 30°. A slit four wavelengths wide gives sin θ = 0.25, or about 14.5°. Narrower openings spread the wave more, with the first-zero formula only producing a real angle for \(\lambda/a\le1\).`,
      },
      {
        title: 'The ends select modes',
        text: String.raw`A pressure node is a place where the pressure change stays zero. Incoming and reflected waves can form a standing wave, with fixed nodes of zero amplitude and antinodes of largest amplitude. A mode is an allowed spatial pattern under the boundary conditions. An open end connects to the outside air. Its pressure stays at the outside value in this model, even as air moves in and out. A closed end stops the air, so the pressure swings most there. In this standing wave the air moves most at a pressure node. In an ideal open–open acoustic duct the pressure fluctuation has a node at each end, so \(L=n\lambda/2\) and \(f_n=nc_s/(2L)\), with length \(L\) (m), positive integer \(n\), and sound speed \(c_s\) (m/s). Close one end and its pressure becomes an antinode. The frequencies become \((2n-1)c_s/(4L)\). Real openings introduce an end correction.`,
      },
    ],
    examples: [{ title: 'An intake vent tone', text: 'An ideal open–open duct of length 0.85 m in air at 340 m/s has first pressure mode at 340/(2 × 0.85) = 200 Hz and second at 400 Hz. Closing one end gives 100 Hz, then 300 Hz. A narrow measured tone may come from a mode, a rotating part, or their coupling.' }],
    questions: [{ prompt: 'Two equal 500 Hz tones arrive in phase at one microphone. At another point the path difference increases by 0.34 m in air at 340 m/s. What happens in the simple coherent model?', answer: 'The wavelength is 0.68 m, so the added path difference is half a wavelength and adds π rad. The pressure contributions cancel there if their amplitudes remain equal and reflection phases do not change.' }],
    sources: [physics(1, 16, 'Interference and standing waves'), physics(1, 17, '§17.4 Normal Modes of a Standing Sound Wave', '17-4-normal-modes-of-a-standing-sound-wave'), physics(3, 4, 'Diffraction')],
  },
  {
    id: 'acoustic-measurements',
    intuition: 'Why does a passing bell get quieter and change pitch? A microphone records a quieter tone when moved farther from a pump. Compare the effect of spreading with the extra energy lost as sound travels through air.',
    title: 'Acoustics, Doppler shift and attenuation',
    summary: 'Separate changing pitch from the sound-level changes caused by distance and absorption.',
    outcome: 'Compute a sound-level change and a received frequency under stated free-field conditions.',
    minutes: 14,
    prerequisites: ['interference-and-modes', 'first-law-and-processes'],
    lab: 'acoustics',
    labPrompt: 'Set the approach speed to 20 m/s. Which reading changes? Compare the pitch and the level at 8 m. Then remove the extra path loss.',
    labModelNote: 'With spreading alone, doubling distance reduces level by roughly 6 dB and intensity to one quarter. The adjustable extra loss is synthetic and illustrates an additional path effect. At this scale the spacing changes by only a few per cent. Compare the two wavelength readings.',
    concepts: [
      {
        title: 'Sound is a pressure disturbance',
        text: String.raw`Sound in air is a **longitudinal wave**. The air moves back and forth along the direction in which the disturbance travels. Sound speed in an ideal gas with constant heat capacities is \(c_s=\sqrt{\gamma RT/M_{\rm mol}}\), with dimensionless heat-capacity ratio \(\gamma\), molar gas constant \(R\) in J/(mol·K), absolute temperature \(T\) in K and molar mass \(M_{\rm mol}\) in kg/mol. In air near room temperature \(c_s\) is roughly 340 m/s. Temperature and wind can change travel times.`,
      },
      {
        title: 'Separate spreading and excess loss',
        text: String.raw`A decibel (dB) describes a ratio on a logarithmic scale. For intensity, take ten times the base-ten logarithm of the ratio. Each tenfold increase adds 10 dB. A point source spreading fixed acoustic power into a free field (open space without reflections) has intensity proportional to \(1/r^2\) at distance \(r\) in m. Intensity falls with the square of distance. The logarithm turns that square into a factor of two, so the 10 becomes 20. The sound level difference ΔL is \(-20\log_{10}(r/r_{\rm ref})-\alpha_{\rm dB}(r-r_{\rm ref})\) dB for a reference distance \(r_{\rm ref}\) in m and constant absorption coefficient \(\alpha_{\rm dB}\) in dB/m. Doubling distance gives about −6 dB without absorption. Pressure amplitude in this far-field model falls as \(1/r\). Reflections or a source that is louder in some directions can change the pattern.`,
      },
      {
        title: 'Motion changes spacing between crests',
        text: String.raw`A source moving towards a stationary listener along their line in still air emits successive crests from closer positions. For source frequency \(f_s\) (Hz), received frequency is \(f_r=f_s c_s/(c_s-v_s)\), where \(v_s\) (m/s) is positive towards the listener and remains subsonic. A moving listener changes encounter rate through a different condition. Absorption varies with frequency and path, while the Doppler formula describes the pitch shift from motion.`,
      },
    ],
    examples: [{ title: 'Walk a sound meter back', text: 'For an isolated source, moving the microphone from 4 m to 8 m reduces level by 6.02 dB geometrically. With 0.10 dB/m additional loss, expect about 6.42 dB lower. A much smaller drop could indicate background noise or reflected sound.' }],
    questions: [{ prompt: 'A stationary listener hears a 500 Hz test source move directly towards it at 17 m/s in still air at cₛ = 340 m/s. What frequency does it hear?', answer: 'Use (500 Hz)(340)/(340−17) ≈ 526 Hz. The change is positive because the moving source compresses the wave spacing ahead of it.' }],
    sources: [physics(1, 17, 'Sound speed, intensity and the Doppler effect'), feynman('I', 47, 'The propagation and speed of sound')],
  },
  {
    id: 'fields-light-and-optics',
    intuition: 'Why does a straw look bent in a glass? A ray through an inspection window changes direction at the glass. Use a ray to trace that path, then check when a wave description is needed.',
    title: 'Electromagnetic fields, light and optics',
    summary: 'Connect the field description of light to refraction and aperture limits at a station window.',
    outcome: 'Predict refraction and choose between ray and wave optics using wavelength and aperture.',
    minutes: 16,
    prerequisites: ['interference-and-modes'],
    concepts: [
      {
        title: 'Fields describe forces in space',
        text: String.raw`Measure charge in coulombs (C). The prefix micro (μ) means one millionth. A volt (V) is a joule per coulomb. An electric field \(\mathbf E\) gives electric force per charge (N/C or V/m), and a magnetic field \(\mathbf B\) in tesla (T) gives magnetic force on moving charge. A stationary charge feels only the electric force.`,
      },
      {
        title: 'Magnetic force and induction',
        text: String.raw`A charge \(q\) (C) moving at velocity \(\mathbf v\) (m/s) experiences \(\mathbf F=q(\mathbf E+\mathbf v\times\mathbf B)\) in N. Magnetic flux measures how much magnetic field passes through a loop. Changing that flux produces an electric field around the loop. This is electromagnetic induction. Maxwell’s equations connect charges and currents to fields and describe their coupled propagation.`,
      },
      {
        title: 'Light can travel through vacuum',
        text: String.raw`In a vacuum plane wave, electric and magnetic fields oscillate perpendicular to one another and to travel. Polarisation describes the orientation and evolution of the electric field. Vacuum light speed is \(c_0=299{,}792{,}458\) m/s. In a transparent material with refractive index \(n\) at a specified frequency, phase speed is \(c_0/n\). At a stationary boundary the frequency stays the same. The wavelength changes with speed. In glass with index 1.50, each wavelength is 1/1.50 or two thirds of its vacuum length.`,
      },
      {
        title: 'Rays bend at a boundary',
        text: String.raw`When geometry is large compared with wavelength, a ray describes direction. The normal is an imaginary line at right angles to the surface. At a flat interface Snell’s law is \(n_1\sin\theta_1=n_2\sin\theta_2\) for dimensionless refractive indices \(n_1,n_2\) and angles measured from the normal. For \(n_1>n_2\), incidence above \(\arcsin(n_2/n_1)\) gives total internal reflection. A reflected ray leaves at the same angle from the normal as the incoming ray, on the same side of the surface. Finite apertures require a wave description to estimate blurring even in a geometrically well aligned camera.`,
      },
      {
        title: 'A lens forms an image under a different approximation',
        text: String.raw`For a thin converging lens and rays close to its optical axis, a real object at distance \(d_o\) (m) forms a real image at distance \(d_i\) (m) on the other side when \(1/f_\ell=1/d_o+1/d_i\) and \(d_o>f_\ell\), where \(f_\ell\) is focal length (m). With a 50 mm lens focused on an object 1.05 m away, the image plane is about 52.5 mm from the lens. This model gives location. Diffraction, surface errors and aberration determine how sharp the image can be.`,
      },
    ],
    examples: [{ title: 'Look through an inspection window', text: 'A ray at 45° to the normal in air, with n ≈ 1, enters glass with n = 1.50. Its angle inside is arcsin(sin(45°)/1.50) ≈ 28.1°. At a parallel glass-to-air surface it exits at 45° with a lateral shift. A glass wedge can also change the exit direction.' }],
    questions: [{ prompt: 'A thin slit 20 μm wide passes 500 nm light. Estimate the far-field first minimum using the slit model.', answer: 'The first minimum satisfies sin θ = (0.50 μm)/(20 μm) = 0.025, so θ ≈ 1.43° from the centre. A ray model alone does not supply that spread.' }],
    applications: 'Electrical Engineering Fundamentals extends this model to charges, fields and voltage. EO/IR Engineering develops the ray and diffraction models into instrument designs. Open Further study on the course Sources page for direct links.',
    sources: [physics(2, 16, 'Electromagnetic waves'), physics(3, 1, 'Refraction and polarisation'), physics(3, 2, 'Geometric optics and thin lenses'), physics(3, 4, 'Optical diffraction'), si],
  },
  {
    id: 'modern-physics-limits',
    intuition: 'Can a brighter red lamp change the energy of one photon? A red indicator can send light to a detector in very small packets. Compare the size of one packet with what the detector needs to respond.',
    title: 'When classical physics needs an extension',
    summary: 'Compare photon energy, matter wavelength and relativistic time to the scales of a station measurement.',
    outcome: 'Calculate a photon energy and identify when matter-wave and relativistic effects matter.',
    minutes: 13,
    prerequisites: ['fields-light-and-optics'],
    concepts: [
      {
        title: 'Light deposits energy in quanta',
        text: String.raw`A photon is one packet, or quantum, of light energy. Here the prefix nano (n) means one billionth, and an electronvolt (eV) is 1.602176634 × 10⁻¹⁹ J. The photon carries \(E_\gamma=h_P f=h_Pc_0/\lambda_0\) in J, using Planck constant \(h_P=6.62607015\times10^{-34}\) J·s, frequency \(f\) in Hz and vacuum wavelength \(\lambda_0\) in m. In a single-photon photoelectric process the photon must supply enough energy to free a charge. Increasing intensity at fixed frequency increases photon flux, while the energy per photon stays fixed.`,
      },
      {
        title: 'Matter shows wave behaviour at small scales',
        text: String.raw`A particle with momentum magnitude \(p_{\rm m}\) (kg·m/s) has de Broglie wavelength \(\lambda_d=h_P/p_{\rm m}\) (m). Wave effects become important when the apparatus probes comparable scales. An electron held in an isolated atom can have only certain energies. These are its bound energy levels. In a semiconductor, a band is a range of energies an electron can have. A band gap separates two allowed bands. For a 1.5 eV gap a 650 nm photon supplies about 1.91 eV, enough to cross it. A 1,000 nm photon supplies only 1.24 eV. Two weak photons cannot pool their energy in this single-photon model. Absorption can produce charge carriers when photons have sufficient energy, with detector efficiency depending on material and device structure.`,
      },
      {
        title: 'Relativity changes time when speeds are large',
        text: String.raw`Special relativity relates elapsed proper time \(\Delta\tau\) (s) on a moving inertial clock to \(\Delta t=\gamma_L\Delta\tau\) (s) in a frame in which the clock moves. The dimensionless factor is \(\gamma_L=(1-v^2/c_0^2)^{-1/2}\) for relative speed \(v\) (m/s). At station wind speeds \(\gamma_L-1\) is tiny. Precision time transfer and satellite positioning require more care, including gravitational clock effects for the latter.`,
      },
    ],
    examples: [{ title: 'Screen a 650 nm indicator for a model detector', text: 'The photon energy is (6.626 × 10⁻³⁴ J·s)(2.998 × 10⁸ m/s)/(650 × 10⁻⁹ m) ≈ 3.06 × 10⁻¹⁹ J. In electronvolts, 1 eV = 1.602176634 × 10⁻¹⁹ J, so the photon supplies about 1.91 eV. This exceeds a synthetic 1.5 eV band gap. Actual sensitivity still depends on optical losses and charge collection.' }],
    questions: [
      { prompt: 'An electron has momentum 6.6 × 10⁻²⁴ kg·m/s. What is its de Broglie wavelength?', answer: 'Use Planck\'s constant divided by momentum, giving (6.626 × 10⁻³⁴)/(6.6 × 10⁻²⁴) m ≈ 0.10 nm.' },
      { prompt: 'Could a 0.10 nm lattice show diffraction for an electron with a 0.10 nm wavelength?', answer: 'Yes. Its spacing is comparable to the wavelength, so diffraction is plausible at suitable incidence angles.' },
    ],
    sources: [physics(3, 5, 'Special relativity'), physics(3, 6, 'Photons and matter waves'), physics(3, 9, '§9.5 Band Theory of Solids', '9-5-band-theory-of-solids'), si],
  },
];

export const evidence = [
  {
    id: 'balance-and-closure',
    intuition: 'Can a flow balance predict tomorrow’s water level? You know how much water enters a tank, but the outflow depends on its depth. Conservation gives the accounting rule. A separate outlet rule makes the water level predictable.',
    title: 'Conservation, constitutive laws and closure',
    summary: 'Turn a sketch of a station system into a balance with enough equations to solve it.',
    outcome: 'Identify stored quantity, flux, source, material law and boundary data in a model.',
    minutes: 14,
    prerequisites: ['viscous-flow-and-loads', 'thermal-transients', 'impulse-and-collisions'],
    concepts: [
      {
        title: 'Draw the accounting boundary',
        text: 'Choose a region to watch, called a control volume. Add what enters each second and subtract what leaves. If the process creates or uses up the quantity inside the region, include that change too. The result gives the rate of accumulation. For ordinary nonreacting mass the generation term is zero. For momentum, external forces contribute to the rate of change. Energy accounting includes work and heat across the boundary as well as energy carried by incoming and outgoing mass.',
      },
      {
        title: 'Material response closes a balance',
        text: 'Closure supplies a missing rule, such as how an outlet responds to depth. Suppose the two feeds supply 0.20 kg/s in total. For an illustrative outlet, the outflow in kg/s is 0.20 times the square root of the depth in metres. At 0.5625 m the outlet passes 0.15 kg/s and the tank fills. At 1 m the rates match, so the level stops rising if the tank is deep enough. A model has **closure** when it has enough relationships to work out the unknowns after you supply the starting conditions and the information at the boundary. A mass balance in a rigid vessel ties density to accumulated mass. The ideal gas law adds a relation between pressure, density and temperature. Fourier conduction links heat flux to a temperature gradient. Conservation fixes the accounting, while the constitutive law specifies how the material responds. An empirical correlation, such as a convection coefficient or pipe friction factor, needs an applicable regime.',
      },
      {
        title: 'Choose boundary and initial conditions',
        text: 'Two tanks fill at the same rate. You still need the starting level to predict the level later. That is the initial condition. For a wall, start with the temperature throughout it. A boundary can prescribe temperature, inward heat flux or a heat exchange law with the surroundings. Setting both temperature and heat flux at the same wall can demand two incompatible results. Where two materials touch, heat leaving one enters the other if the interface stores no heat. Imperfect contact between surfaces can slow heat flow. That extra resistance, called contact resistance, allows the two surfaces to have different temperatures.',
      },
    ],
    examples: [{ title: 'An accumulating flush tank', text: 'Two lines supply 0.12 kg/s and 0.08 kg/s to a tank while an outlet removes 0.15 kg/s. The mass rises by 0.05 kg/s. At constant water density 1,000 kg/m³, volume rises 0.00005 m³/s, or 3.0 L/min. A tank with 9 L of free capacity reaches the overflow in 3 min if those rates hold.' }],
    questions: [{ prompt: 'A model prescribes an outlet pressure and asks for the flow through a long straight pipe. What relation is still needed if inlet pressure is known?', answer: 'Mass conservation matches inlet and outlet flows under steady conditions. A pressure-loss versus flow relation, including geometry and a friction factor or constitutive viscous model, connects that flow with the measured pressure drop.' }],
    sources: [feynman('II', 40, 'Continuity and fluid motion'), feynman('II', 41, 'Viscous fluid response'), cfd],
  },
  {
    id: 'verify-and-measure',
    lab: 'cooling',
    labPrompt: 'Try four steps instead of two. Compare the end dots. Does another doubling close the gap?',
    labModelNote: 'The exact curve stays fixed. The dashed estimate uses the same starting value and cooling rule.',
    intuition: 'Why do two cooling forecasts disagree? A simulation predicts a cooling time and a thermometer reports another. First check whether the calculation is working. Then check whether the model describes the test.',
    title: 'Simulation checks and measurement uncertainty',
    summary: 'Use a known solution to check numerical convergence and a separate measurement to test physical accuracy.',
    outcome: 'Estimate independent standard uncertainties and design a comparison with a numerical error check.',
    minutes: 16,
    prerequisites: ['balance-and-closure', 'flow-similarity-and-cfd'],
    concepts: [
      {
        title: 'Check a solver against a result you know',
        text: String.raw`Euler’s method keeps the starting slope for a whole step. For example, an excess of 10 K falling initially at 10/600 K per second loses 5 K in a 300 s step by this rule. The index j counts steps. Forward Euler advances a state \(T\) (K) by \(T_{j+1}=T_j+\Delta t\,dT/dt|_j\), with step \(\Delta t\) in s. For a stable lumped thermal decay it multiplies deviation from equilibrium by \(1-\Delta t/\tau_\theta\) each step. For a positive time constant \(\tau_\theta\) in s, the numerical decay is stable when \(0<\Delta t<2\tau_\theta\), and overshoots when the multiplier is negative. Check the implementation against the analytic temperature and halve the step systematically. This tests the numerical result for the stated equation.`,
      },
      {
        title: 'Build an uncertainty budget',
        text: String.raw`**Measurement uncertainty** describes how widely the values consistent with a measurement can vary. The **measurand** is the quantity you intend to measure. Type A evaluation uses statistics such as the standard uncertainty of a mean \(s/\sqrt n\) for \(n\) independent repeats with sample standard deviation \(s\). Type B uses other information such as calibration or resolution. For output \(y\) with independent input uncertainties \(u_i\), first-order propagation gives \(u_y^2\approx\sum_i(\partial y/\partial x_i)^2u_i^2\). Each sensitivity is the change in the output per unit change of one input, with other inputs fixed. The sensitivities turn each contribution into units of \(y\). Shared calibration offsets can correlate inputs and require covariance terms.`,
      },
      {
        title: 'Use a distinct comparison',
        text: 'Compare predicted and measured quantities under matching operating conditions. Record the measurement range, calibration, replicate schedule, placement, and uncertainty of both prediction and measurement. Data used to fit the model cannot independently validate it. Compare a held-out operating point or run, then report the model discrepancy within the intended range. Coverage factor k multiplies a combined standard uncertainty to give an expanded uncertainty. If the errors follow a bell-shaped (normal) distribution and their spread is well known, k = 2 covers about 95% of cases. Three readings alone cannot establish that coverage.',
      },
    ],
    examples: [
      { title: 'Refine a cooling simulation', text: 'Start a uniform node 10 K above ambient, turn off power and use a 600 s time constant. One 600 s Euler step multiplies the excess by zero, while two 300 s steps give 10 K × 0.5² = 2.50 K. Four 150 s steps give 10 K × 0.75⁴ ≈ 3.16 K. The exact result at 600 s is 10 × e⁻¹ = 10/2.718 ≈ 3.68 K, where e is the base of natural logarithms. The approach with step refinement checks the implementation and shows why a stable step can still be inaccurate.' },
      { title: 'Check the station pressure-drop rig', text: 'Three independent repeats give 10.5, 10.7 and 10.9 kPa. Their mean is 10.7 kPa and sample standard deviation is 0.20 kPa. Repeatability contributes 0.20/√3 ≈ 0.115 kPa to mean uncertainty. With a separate 0.15 kPa standard calibration contribution, combined standard uncertainty is √(0.115²+0.15²) ≈ 0.189 kPa. Using k = 2 gives an expanded interval 10.7 ± 0.38 kPa for this illustrative budget. The calculated drop of 10.68 kPa for option B lies between 10.32 and 11.08 kPa. That agreement at one setting cannot establish accuracy at other flows.' },
    ],
    questions: [{ prompt: 'The cooling model is integrated at time steps 120 s and 60 s, and both runs agree with each other but disagree with independent sensor data. What would you check?', answer: 'Compare both runs with an analytic cooling solution or refine again to quantify remaining time-step error. Check measurement uncertainty, sensor location, replicated conditions and the physical model’s assumption of one uniform node. Two numerical runs alone cannot establish physical validity.' }],
    sources: [gum, cfd],
  },
  {
    id: 'station-design-review',
    lab: 'station',
    labPrompt: 'Switch to B. Does every marker cross to the allowed side? Which quantity must stay above its limit?',
    labModelNote: 'Vapour margin has a lower limit. Moment, temperature and pressure difference have upper limits.',
    intuition: 'Which station housing deserves a field trial? Two station designs shelter the same instruments. Check both against the limits for wind load, water pressure and heating under a common set of assumptions.',
    title: 'Screen Cedar Research Station design options',
    summary: 'Connect mast loads, intake pressure, enclosure temperature and field measurements in one decision.',
    outcome: 'Screen two candidate configurations with explicit margins and design a follow-up experiment.',
    minutes: 15,
    prerequisites: ['verify-and-measure', 'heat-exchangers', 'acoustic-measurements'],
    concepts: [
      {
        title: 'Use one stated operating point',
        text: `An operating point fixes the conditions for one comparison. The following numbers are teaching values. Use wind speed ${station.windSpeed} m/s, air density ${station.airDensity} kg/m³, drag coefficient ${station.dragCoefficient} and perpendicular moment arm ${station.armLength} m. Candidate A exposes ${candidates.A.exposureArea} m² and B exposes ${candidates.B.exposureArea} m². In the ${station.inletDiameterMm} mm intake line, water density is ${station.waterDensity} kg/m³, upstream speed is ${station.inletSpeed} m/s and absolute pressure is ${station.inletPressureKpa} kPa. Both outlets rise ${station.outletRise} m and incur ${station.intakeLossKpa} kPa of estimated losses. A uses a ${candidates.A.outletDiameterMm} mm outlet and B a ${candidates.B.outletDiameterMm} mm outlet. The local water vapour pressure is ${station.vapourPressureKpa} kPa for water near 20 °C.`,
      },
      {
        title: 'Apply a thermal and pressure screen',
        text: `The module and enclosed air share a temperature. At start they are at ${station.ambientC} °C and ${station.ambientPressureKpa} kPa absolute. The shell is rigid and sealed and the outside stays at those conditions. Treat the module, wall and air as one node of ${station.heatCapacity} J/K. Both options dissipate ${station.heatPower} W. A has thermal resistance ${candidates.A.resistance} K/W and B ${candidates.B.resistance} K/W. After ${station.heatingMinutes} min, compare temperature with ${station.temperatureLimitC} °C and compare the pressure difference across the wall (inside minus outside) with ${station.differentialLimitKpa} kPa. For A the time constant is 2 × 300 = 600 s. In 1,200 s it warms by 20 × (1 − exp(−2)) = 17.29 K. At fixed volume that adds 100 × 17.29/303.15 = 5.70 kPa inside. The model isolates module heat and omits sun, sensor self-heating, spatial gradients and uncertain material behaviour.`,
      },
      {
        title: 'Carry margins to the decision',
        text: `The brief limits mast moment to ${station.momentLimit} N·m and requires at least ${station.vapourMarginMinimumKpa} kPa of outlet pressure above vapour pressure. Warmer water raises the vapour pressure and reduces this margin at the same outlet pressure. Apply all four screens at the stated operating point. Compare the measured intake pressure drop with the model before choosing a field operating range. Compare measured sound levels at 4 m and 8 m to check propagation. Record the measurement locations, uncertainties and whether the uncertainty interval overlaps a requirement boundary.`,
      },
    ],
    examples: [{ title: 'Work the pressure budget for A', text: 'Continuity gives outlet speed 4.0 m/s. Dynamic pressure change drops static pressure by 7.5 kPa, the rise costs 4.9 kPa and losses cost 3.0 kPa. Outlet pressure is 19.6 kPa absolute, leaving 17.3 kPa above vapour pressure. Candidate A misses the 20 kPa target by 2.7 kPa in the calculation.' }],
    questions: [
      { prompt: 'What mast torque does candidate B produce at 20 m/s in the station design case?', answer: 'Using the candidate\'s area, drag coefficient and lever arm, the torque is ½(1.2 kg/m³)(20 m/s)²(0.18 m²)(1.2)(1.0 m) = 51.84 N·m.' },
      { prompt: 'What module temperature does candidate B reach after 20 minutes in the station design case?', answer: 'The time constant is (1.2 K/W)(300 J/K) = 360 s. The rise from 30 °C is 12 K × [1 − exp(−1,200/360)] ≈ 11.57 K, giving about 41.57 °C.' },
    ],
    sources: [physics(1, 14, 'Continuity, fluid pressure and Bernoulli’s equation'), cfd, gum],
  },
];
