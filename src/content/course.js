// Radar Fieldbook — Core Curriculum (Volumes I & II)
// Scope: Explicitly civilian observation, meteorology, navigation, traffic safety, Earth remote sensing, and metrology.
//
// AUDIT EXCLUSION NOTE (see docs/source-audit.md §6.2):
// - Volume II "PHASE 10 | Electronic Warfare and Interference Resilience" (Roadmap: "10 Electronic Warfare and Resilience",
//   Vol. II pp. 31–40; Key pp. 14–17) is excluded at title level for all military/EW topics, specifically electronic attack,
//   jamming, deception/spoofing, countermeasures, and burn-through (including F10.01 "Electronic attack, interference, and
//   countermeasures", p. 32, and F10.04 "Masking and burn-through intuition", p. 35). Only civilian RF coexistence,
//   unintentional interference diagnostics (SINR, receiver overload), graceful degradation, and sensor data assurance (§10.1–10.4)
//   are mapped below in civilian context.
// - Low-observable / stealth RCS-reduction design (cf. Vol. II §8.1), military ISR / weapon guidance / targeting / engagement,
//   and tactical C2 framing (cf. F12.03/F12.04 labels, pp. 53, 56) are excluded by title.

const foundations = [
  {
    id: 'pulse-echo',
    title: 'Pulse radar & ranging',
    summary: 'Measure distance from round-trip radio echo delay while keeping pulse width, bin spacing, accuracy, and unambiguous range distinct.',
    lab: 'pulse',
    concepts: [
      {
        title: 'Round-trip time of flight',
        text: 'A monostatic pulsed radar radiates a short burst of electromagnetic energy and listens for echoes from objects in its path. Because the wave travels outbound to the reflector and back to the same antenna at approximately c = 299,792,458 m/s in free space, slant range is R = cτ / 2, where τ is calibrated round-trip delay from transmit start to echo start. Omitting the factor of 2 doubles every distance estimate.',
      },
      {
        title: 'From physical scene to reported marker',
        text: 'A radar screen never displays ground truth directly; it shows the output of a measurement chain spanning electromagnetic scattering, antenna capture, analog conditioning, I/Q digitization, delay estimation, and coordinate projection. Each boundary requires explicit units, a time reference, and calibration provenance. Independent random jitter and unremoved systematic offsets combine in variance as σ_total² = σ_random² + σ_bias².',
      },
      {
        title: 'Resolution, bin spacing, and accuracy',
        text: 'An unmodulated pulse of duration τ_p spans a physical two-way range cell of ΔR ≈ cτ_p / 2: two reflectors closer than ΔR merge into a single overlapping return. Range-bin spacing c / (2f_s) only sets how finely the ADC discretizes delay, whereas accuracy measures closeness to true distance including clock and cable-delay biases. Narrow bins do not guarantee meter-level accuracy.',
      },
      {
        title: 'Pulse repetition and unambiguous range',
        text: 'Launching pulses at a uniform pulse repetition frequency PRF (interval PRI = 1 / PRF) sets a maximum conventional unambiguous range R_u = c · PRI / 2 = c / (2 · PRF). Echoes from reflectors beyond R_u arrive after the next pulse has transmitted, folding into an artificially short second-time-around range unless pulse tagging or multi-PRF logic resolves the ambiguity.',
      },
    ],
    questions: [
      {
        prompt: 'A harbor navigation radar measures a calibrated round-trip echo delay τ = 60 μs from an offshore fairway buoy. Estimate the slant range and state two physical or timing assumptions.',
        answer: 'Using c ≈ 3.00 × 10⁸ m/s, R = cτ / 2 = (3.00 × 10⁸ m/s × 60 × 10⁻⁶ s) / 2 = 9,000 m = 9.00 km (exact vacuum value: 8,993.8 m). This assumes a monostatic co-located antenna, subtracted internal waveguide/receiver delays, near-vacuum tropospheric propagation speed, and that the echo belongs to the most recent transmit pulse.',
      },
      {
        prompt: 'A coastal weather radar runs at PRF = 1,250 Hz with an uncompressed 2.0 μs pulse. Find its conventional unambiguous range R_u, its width-limited range resolution ΔR, and the apparent folded range of a storm cell at 150 km.',
        answer: 'Here PRI = 1 / 1,250 Hz = 800 μs, so R_u = c / (2 · PRF) ≈ 3.00 × 10⁸ / 2,500 = 120 km, and uncompressed resolution is ΔR ≈ cτ_p / 2 = (3.00 × 10⁸ × 2.0 × 10⁻⁶) / 2 = 300 m. A storm at 150 km produces a 1,000 μs round-trip delay, arriving 200 μs after the next transmit pulse and appearing folded at 150 − 120 = 30 km without multi-PRF unfolding.',
      },
      {
        prompt: 'An equipment brochure advertises 3 m range-bin spacing and concludes the sensor has 3 m range accuracy. Why is this engineering claim invalid?',
        answer: 'Bin spacing only describes sample-clock interval along the delay axis. It does not bound uncalibrated trigger or cable-delay bias (which can easily shift all echoes by tens of meters), low-SNR estimation variance, or waveform bandwidth resolution ΔR ≈ c / (2B). Accuracy must be demonstrated against independent surveyed truth.',
      },
    ],
    sources: [
      { label: 'Vol. I · Phase 00 §0.1 Dimensions, Units & Measurement Chain (pp. 11–13, 18)' },
      { label: 'Vol. I · Phase 01 §1.4 Pulse Timing, Range & Resolution (pp. 26–27)' },
      { label: 'Vol. I Answer Key · Phase 00 & Phase 01 Solutions (pp. 6–8, 11–13)' },
    ],
  },
  {
    id: 'decibels-model-ledgers',
    title: 'Decibels, power budgets & model ledgers',
    summary: 'Translate gains and losses cleanly between watts and decibels, sum independent noise in linear units, and separate code verification from physical validation.',
    lab: 'range',
    concepts: [
      {
        title: 'Power ratios versus amplitude ratios',
        text: 'Radar link budgets span more than fifteen orders of magnitude, from kilowatts on transmit to femtowatts on receive. Converting power ratios via G_dB = 10 log₁₀(P₂ / P₁) turns cascaded multiplications into simple additions and subtractions: +3 dB ≈ 2× power, +6 dB ≈ 4× power, and +10 dB = 10× power. The 20 log₁₀(V₂ / V₁) rule applies to voltage or field magnitudes only across equal impedances.',
      },
      {
        title: 'Absolute references and linear noise addition',
        text: 'Plain dB is a dimensionless relative ratio, whereas dBm references 1 mW (P_dBm = 10 log₁₀(P / 1 mW)) and dBW references 1 W (0 dBW = +30 dBm). Because logarithms turn products into sums—not sums into sums—you can add gain in dB to a power in dBm, but you must convert independent noise or signal sources to linear milliwatts before adding them together.',
      },
      {
        title: 'Verification versus physical validation',
        text: 'An auditable engineering notebook states every assumption (free-space vs. attenuated path, point vs. fluctuating scatterer, slant vs. ground range) before computing numbers. Code verification asks whether software solves the chosen equations correctly—tested with zero-noise fixtures and limiting invariants—whereas validation asks whether those equations match calibrated real-world measurements.',
      },
      {
        title: 'Bias, RMSE, and random-seed discipline',
        text: 'Estimator bias is the mean signed error E[r̂ − r_true], whereas root-mean-square error RMSE = √(E[(r̂ − r_true)²]) combines systematic bias and random spread. Pinning a fixed random seed makes unit regressions deterministic, while characterizing statistical uncertainty requires independent trial ensembles and explicit confidence bounds.',
      },
    ],
    questions: [
      {
        prompt: 'A marine transceiver outputs 25 W into a 2 dB waveguide loss followed by an antenna with 15 dBi directional gain. Express transmitter output in dBW and dBm, and find directional EIRP in dBm and watts.',
        answer: '25 W equals 10 log₁₀(25) = 13.98 dBW = 43.98 dBm. Applying −2 dB feeder loss and +15 dBi gain adds +13 dB, giving EIRP = 56.98 dBm (26.98 dBW), or 25 W × 10^(13/10) ≈ 498.8 W in linear units.',
      },
      {
        prompt: 'Two independent thermal and environmental noise contributions each measure −95 dBm in the same receiver passband. What is the combined noise power in dBm?',
        answer: 'Convert to linear power first: each source is 10^(−9.5) mW ≈ 3.162 × 10⁻¹⁰ mW. Summing two equal uncorrelated powers doubles total power to 6.325 × 10⁻¹⁰ mW, which is −95 dBm + 3.01 dB = −91.99 dBm.',
      },
      {
        prompt: 'Across 400 independent range measurements of a surveyed calibration tower at 1,500.0 m, a radar reports a mean of 1,503.0 m and a standard deviation of 4.0 m. Compute bias and RMSE, and state what a zero-noise synthetic test could and could not prove.',
        answer: 'Bias = +3.0 m and RMSE = √(3.0² + 4.0²) = 5.0 m. A zero-noise synthetic test verifies that the delay-to-range code implements R = cτ / 2 without arithmetic bugs, but it cannot detect the +3.0 m hardware timing or atmospheric refractivity bias present in the field.',
      },
    ],
    sources: [
      { label: 'Vol. I · Phase 00 §0.2 Linear Power, Logarithms & Decibels (pp. 13–14, 18)' },
      { label: 'Vol. I · Phase 00 §0.4 Models, Tests & Uncertainty Notebooks (pp. 16–19)' },
      { label: 'Vol. I Answer Key · Phase 00 Solutions & Figure Checks (pp. 6–9)' },
    ],
  },
  {
    id: 'iq-phasors-spectra',
    title: 'Complex I/Q signals, phase & spectra',
    summary: 'Preserve in-phase and quadrature baseband components so coherent phase rotation reveals signed Doppler, fine spectra, and array direction.',
    lab: 'iq',
    concepts: [
      {
        title: 'Why coherent radar retains I + jQ',
        text: 'Downconverting a radio echo against cosine and sine local oscillators produces complex baseband samples z[n] = I[n] + jQ[n]. The modulus |z[n]| measures echo envelope strength while ∠z[n] = atan2(Q, I) tracks carrier phase relative to the reference clock. Taking |I + jQ| too early discards pulse-to-pulse phase progression, making signed Doppler velocity, coherent integration, SAR focusing, and digital beamforming impossible.',
      },
      {
        title: 'Nyquist bounds and spectral aliasing',
        text: 'Discrete-time sampling repeats a continuous spectrum at integer multiples of the sample rate f_s. For a real-valued channel, tones above f_Nyquist = f_s / 2 fold back into [0, f_s / 2]; for calibrated complex I/Q baseband, signed frequencies span (−f_s / 2, +f_s / 2). Analog anti-alias filtering must precede digitization because aliased energy cannot be separated once sampled.',
      },
      {
        title: 'Observation window versus FFT zero-padding',
        text: 'Observing a coherent tone over a finite interval T_obs multiplies the infinite signal by a time window, giving a fundamental mainlobe spectral resolution of Δf ≈ 1 / T_obs. Zero-padding an N-point record to a much larger FFT interpolates the curve on a finer frequency grid and helps locate an isolated peak, but only a longer physical observation T_obs separates two closely spaced spectral lines.',
      },
    ],
    questions: [
      {
        prompt: 'A real-valued intermediate-frequency digitizer runs at f_s = 16 kHz during an acoustic-radar bench test. What is its Nyquist frequency, and where does an unfiltered 11 kHz tone appear in the magnitude spectrum?',
        answer: 'The real Nyquist limit is f_s / 2 = 8 kHz. An unattenuated 11 kHz tone folds across 8 kHz to |16 − 11| = 5 kHz, masquerading as a 5 kHz component unless removed by an analog anti-alias filter prior to sampling.',
      },
      {
        prompt: 'Two precipitation echoes have Doppler shifts of +120 Hz and −120 Hz. What happens if a receiver records only envelope magnitude |I + jQ| on each pulse instead of complex I and Q?',
        answer: 'Discarding phase collapses clockwise (−120 Hz) and counterclockwise (+120 Hz) phasor rotations—and for a single steady scatterer leaves a nearly flat magnitude—destroying the approach-versus-recede Doppler sign and preventing coherent pulse-to-pulse integration.',
      },
      {
        prompt: 'A wind profiler collects 0.20 s of complex I/Q data at 2 kHz (400 samples) and zero-pads to a 4,000-point FFT. Can it resolve two atmospheric return layers separated by 1.5 Hz?',
        answer: 'No. Zero-padding refines display bin spacing to 2,000 / 4,000 = 0.5 Hz, which interpolates smooth peaks, but physical Rayleigh frequency resolution is set by observation duration Δf ≈ 1 / T_obs = 1 / 0.20 s = 5.0 Hz. Resolving tones 1.5 Hz apart requires roughly 0.7 s or more of coherent dwell.',
      },
    ],
    sources: [
      { label: 'Vol. I · Phase 00 §0.3 Complex Signals, Phase & Spectra (pp. 15–16, 18)' },
      { label: 'Vol. I Answer Key · Phase 00 KC 0.3 & F00.04 (pp. 6–7, 9)' },
    ],
  },
  {
    id: 'architecture-viewing-geometry',
    title: 'Radar architecture & viewing geometry',
    summary: 'Separate logical radar functions from hardware enclosures and map slant-range, bearing, elevation, and bistatic path sums into explicit coordinate frames.',
    lab: 'geometry',
    concepts: [
      {
        title: 'Logical functions versus physical boxes',
        text: 'Every active radar performs distinct logical roles: waveform timing, RF power amplification, transmit/receive isolation, antenna radiation/capture, low-noise conditioning and downconversion, digitization, range–Doppler estimation, detection, tracking, and operator presentation. Combining receiver and DSP onto one board keeps both functions intact; unplugging a display removes visualization while internal detections continue.',
      },
      {
        title: 'Monostatic, bistatic, and passive geometries',
        text: 'A monostatic radar shares a co-located site so constant round-trip delay R = cτ / 2 traces concentric spheres (circles in plan view). A bistatic system separates transmitter and receiver, so echo delay fixes the path sum R_T + R_R = cτ—tracing an ellipsoid (ellipse in 2D) with TX and RX as foci. Passive civilian research radars omit a dedicated transmitter and correlate opportunistic broadcast signals against a reference channel.',
      },
      {
        title: 'Slant range, ground range, and angular frames',
        text: 'Delay measures slant range along the direct propagation path, which exceeds horizontal ground range R_g ≈ R cos(el) whenever sensor and reflector differ in altitude. Converting range, azimuth ψ, and elevation el into 3D position requires declaring the zero-angle reference (e.g., clockwise from true North vs. vessel heading), platform attitude, and Earth curvature.',
      },
    ],
    questions: [
      {
        prompt: 'An airport approach radar observes a civil airliner at slant range R = 10.0 km, elevation el = +12.0° above the local horizon, and azimuth ψ = 030° clockwise from true North. Compute local East, North, and Up coordinates.',
        answer: 'Horizontal projection is R_h = 10.0 cos(12.0°) ≈ 9.781 km. Then East = R_h sin(30.0°) ≈ 4.89 km, North = R_h cos(30.0°) ≈ 8.47 km, and Up = 10.0 sin(12.0°) ≈ 2.08 km relative to the radar phase center. Omitting elevation would overstate horizontal ground distance by ~219 m.',
      },
      {
        prompt: 'In a bistatic atmospheric scatter experiment, transmitter and receiver sit 6.0 km apart and record a total echo path cτ = 10.0 km (after subtracting direct-path baseline timing if referenced). Why is a 5.0 km circle around the receiver incorrect?',
        answer: 'Because R_T + R_R = 10.0 km defines an ellipse with foci at TX and RX (semi-major axis a = 5.0 km, focal half-spacing c_f = 3.0 km, semi-minor axis b = 4.0 km). Depending on arrival azimuth, true receiver distance R_R varies from 2.0 km along the baseline extension up to 8.0 km opposite the transmitter.',
      },
      {
        prompt: 'During a bench diagnostic, an engineer disconnects the operator workstation from a self-contained marine radar processor while recording internal logs. Which radar functions fail and which continue?',
        answer: 'Waveform synthesis, RF transmission, antenna capture, LNA/mixer conditioning, ADC sampling, matched/Doppler filtering, thresholding, and internal track updates continue normally unless control heartbeats are coupled to the UI. Only human visualization and manual command entry are absent.',
      },
    ],
    sources: [
      { label: 'Vol. I · Phase 01 §1.1 Functional Architecture & Signal Flow (pp. 20–22)' },
      { label: 'Vol. I · Phase 01 §1.2 Time-of-Flight & Angular Geometry (pp. 22–24)' },
      { label: 'Vol. I Answer Key · Phase 01 Solutions & F01.01–F01.02, F01.06 (pp. 10–13)' },
    ],
  },
  {
    id: 'radar-range-equation',
    title: 'Monostatic radar equation & sensitivity',
    summary: 'Derive inverse-fourth-power echo scaling from two-way spherical spreading and evaluate why range grows only with the fourth root of transmit power.',
    lab: 'range',
    concepts: [
      {
        title: 'Two-way spreading and the R⁻⁴ law',
        text: 'A transmitter of power P_t and linear antenna gain G_t illuminates a far-field reflector at distance R with incident flux S_i = P_t G_t / (4πR²). A reflector of radar cross section σ scatters an equivalent isotropic flux S_i σ / (4πR²) back toward the radar, where an effective aperture A_e = G_r λ² / (4π) captures P_r = P_t G_t G_r λ² σ / ((4π)³ R⁴ L), with linear system losses L ≥ 1.',
      },
      {
        title: 'Thermal noise and signal-to-noise ratio',
        text: 'Echo detectability depends on signal-to-noise ratio rather than received watts alone. Available receiver noise power is P_n = k T_sys B (or k T₀ B F using Boltzmann constant k ≈ 1.38 × 10⁻²³ J/K, reference T₀ = 290 K, noise bandwidth B, and linear noise factor F), giving single-pulse SNR = P_r / (k T_sys B) under stated matched assumptions.',
      },
      {
        title: 'Fourth-root maximum range scaling',
        text: 'Solving the idealized free-space point-target equation for maximum range at a required minimum SNR_min yields R_max ∝ (P_t G_t G_r λ² σ / (L · SNR_min))^(1/4). Doubling target distance cuts echo power by 2⁴ = 16 (−12.04 dB), so doubling transmit power (+3 dB) extends ideal thermal-limited range by only 2^(1/4) − 1 ≈ 18.9%; reaching twice the range takes 16× the power.',
      },
      {
        title: 'Fixed gain versus fixed physical aperture',
        text: 'Seeing λ² in the numerator of P_r tempts analysts to assume longer wavelengths always boost received power. That holds only when G_t and G_r are held constant by scaling dish size with λ. If physical aperture area A_e is fixed instead, G = 4πA_e / λ² makes G_t G_r λ² ∝ A_e² / λ², favoring shorter wavelengths until atmospheric loss or clutter intervenes.',
      },
    ],
    questions: [
      {
        prompt: 'A vessel sails from 10 km to 12.5 km away (+25% range) while maintaining constant aspect, weather, and radar settings. What is the ideal change in received echo power in linear ratio and dB?',
        answer: 'Under monostatic free-space point-target assumptions, P_r2 / P_r1 = (10 / 12.5)⁴ = 0.8⁴ = 0.4096. In decibels, 10 log₁₀(0.4096) = −3.88 dB—nearly a 4 dB SNR drop from just a 25% range increase.',
      },
      {
        prompt: 'To double the ideal free-space detection range on a small navigation buoy without changing frequency, bandwidth, or losses, an engineer can increase transmit power alone or double both transmit and receive linear antenna gains. Compare what each option achieves.',
        answer: 'Doubling both G_t and G_r multiplies P_r by 2 × 2 = 4 (+6.02 dB), increasing ideal R_max by 4^(1/4) = √2 ≈ 1.414× (+41.4%). Fully doubling R_max (2.0×) requires a 2⁴ = 16× (+12.04 dB) net improvement—for example 16× transmit power, or 4× gain on both TX and RX.',
      },
      {
        prompt: 'Why is quoting "maximum range = 80 km" meaningless as an engineering specification unless accompanied by additional conditions?',
        answer: 'Maximum range in the radar equation depends conditionally on target RCS σ (and aspect/fluctuation statistics), required P_D and P_FA threshold (which set SNR_min), dwell/integration length, noise bandwidth, propagation/rain losses, and clutter—none of which are universal sensor constants.',
      },
    ],
    sources: [
      { label: 'Vol. I · Phase 01 §1.3 Radar Equation & Sensitivity (pp. 24–25, 28)' },
      { label: 'Vol. I · Appendix A Monostatic Radar Power & Thermal Noise (p. 89)' },
      { label: 'Vol. I Answer Key · Phase 01 KC 1.3, Q3 & F01.03 (pp. 10, 12–13)' },
    ],
  },
  {
    id: 'doppler-prf-tradeoff',
    title: 'Radial Doppler & the PRF ambiguity tradeoff',
    summary: 'Connect carrier wavelength and line-of-sight motion to Doppler shift, then balance unambiguous range against unambiguous radial velocity.',
    lab: 'doppler',
    concepts: [
      {
        title: 'Line-of-sight radial velocity projection',
        text: 'When a reflector moves with 3D velocity v⃗ relative to a monostatic radar at carrier wavelength λ = c / f_c, each meter of radial travel shortens or lengthens the two-way path by 2 m, producing a Doppler shift |f_D| = 2|v_r| / λ where v_r = v⃗ · r̂. Motion perpendicular to the beam (such as an aircraft flying a circular arc centered on the radar) yields v_r = 0 and zero instantaneous Doppler.',
      },
      {
        title: 'Modulation bandwidth versus pulse timing',
        text: 'Fine range separability is governed by effective waveform bandwidth ΔR ≈ c / (2B) after matched filtering, whereas pulse repetition frequency PRF governs how often slow-time phase is sampled. Separating bandwidth from PRF prevents confusing range resolution (meters between adjacent scatterers) with unambiguous range R_u = c / (2 · PRF).',
      },
      {
        title: 'The coupled range–Doppler PRF dilemma',
        text: 'Sampling slow-time phase once per pulse restricts unaliased Doppler to [−PRF / 2, +PRF / 2], bounding unambiguous radial speed to |v_r| < λ · PRF / 4. Multiplying both limits reveals the monostatic product R_u · v_max = cλ / 8: raising PRF widens velocity coverage for fast storm winds but shrinks R_u, motivating dual-PRF or staggered-PRT schemes in operational weather radars.',
      },
    ],
    questions: [
      {
        prompt: 'An S-band meteorological radar at f_c = 3.0 GHz measures a Doppler shift of −700 Hz (receding negative) in a thunderstorm outflow. Find carrier wavelength λ and radial wind component v_r.',
        answer: 'Wavelength is λ = c / f_c ≈ 3.00 × 10⁸ / (3.0 × 10⁹) = 0.10 m (10 cm). Solving f_D = 2v_r / λ gives v_r = (−700 Hz × 0.10 m) / 2 = −35.0 m/s (35 m/s receding along the beam; cross-beam wind remains unobserved).',
      },
      {
        prompt: 'A proposed X-band (10 GHz, λ = 3 cm) coastal traffic sensor claims 150 km unambiguous range and ±45 m/s unambiguous radial velocity using one uniform PRF. Audit whether this is physically possible.',
        answer: 'Unambiguous range R_u ≥ 150 km requires PRF ≤ c / (2R_u) = 3.00 × 10⁸ / 300,000 = 1,000 Hz. Unambiguous velocity |v_r| ≤ 45 m/s requires PRF ≥ 4|v_r| / λ = 180 / 0.03 = 6,000 Hz. Because 6,000 Hz conflicts with ≤ 1,000 Hz, a single uniform PRF cannot meet both specs; staggered PRFs or lower carrier frequency must be considered.',
      },
      {
        prompt: 'At λ = 5 cm (C-band) and uniform PRF = 2,400 Hz, compute both R_u and the signed Nyquist velocity interval.',
        answer: 'R_u = 3.00 × 10⁸ / (2 × 2,400) = 62,500 m = 62.5 km, and |v_u| = λ · PRF / 4 = (0.05 × 2,400) / 4 = 30.0 m/s, giving an unaliased radial velocity span of ±30.0 m/s.',
      },
    ],
    sources: [
      { label: 'Vol. I · Phase 01 §1.2 & §1.4 Doppler & Ambiguities (pp. 22–23, 26–29)' },
      { label: 'Vol. I Answer Key · Phase 01 Q2, Q5 & F01.02, F01.05 (pp. 10–13)' },
    ],
  },
  {
    id: 'waves-polarization-farfield',
    title: 'Waves, polarization & far-field limits',
    summary: 'Connect transverse electromagnetic wave polarization and aperture size to power coupling, depolarization, and the Fraunhofer far-field boundary.',
    lab: 'propagation',
    concepts: [
      {
        title: 'Plane waves, wavelength, and power density',
        text: 'Far from a radiating source, electric field E and magnetic field H are mutually orthogonal and transverse to propagation, carrying average power density S_avg = |E_rms|² / η (η ≈ 377 Ω in free space). While wavelength obeys λ = c / f in vacuum, dielectric media and waveguides alter phase velocity v_p and guided wavelength; in free space |E| falls as 1/R so one-way power density falls as 1/R².',
      },
      {
        title: 'Polarization alignment and depolarization',
        text: 'Polarization traces the electric-field vector tip over an RF cycle—linear (horizontal H, vertical V), circular, or elliptical. Two ideal linearly polarized antennas rotated by angle θ couple power as cos²θ (zero ideal coupling at 90°). Rough terrain, tilted rain/hail, and complex structures depolarize echoes; dual-polarization weather radars transmit/receive H and V intentionally to classify hydrometeors.',
      },
      {
        title: 'Fraunhofer far-field distance',
        text: 'Standard antenna gain patterns and 1/R² spreading require spherical wavefront curvature across aperture width D to stay small, satisfied beyond the Fraunhofer boundary R_F ≈ 2D² / λ. Inside R_F, near-field phase variation alters beam shape, and one-way Friis transmission never substitutes for two-way radar scattering.',
      },
    ],
    questions: [
      {
        prompt: 'A C-band weather radar operates at 6.0 GHz with a 2.0 m parabolic dish. Compute free-space wavelength λ and Fraunhofer far-field distance R_F, and assess a roof-to-roof calibration test placed 50 m away.',
        answer: 'λ = 3.00 × 10⁸ / (6.0 × 10⁹) = 0.05 m (5 cm), so R_F ≈ 2D² / λ = 2(2.0)² / 0.05 = 160 m. At 50 m (< 160 m), the test reflector lies deep in the radiating near field, so far-field gain and beam-pattern formulas cannot be applied without near-field phase correction.',
      },
      {
        prompt: 'An ideal linearly polarized test horn is rotated 60° relative to a linearly polarized receive feed. What is the polarization mismatch loss in dB?',
        answer: 'Power coupling is cos²(60°) = (0.5)² = 0.25, which corresponds to 10 log₁₀(0.25) = −6.02 dB (a 6.02 dB polarization loss).',
      },
      {
        prompt: 'When free-space distance from an antenna triples (R → 3R), compare the change in one-way electric field magnitude, one-way power density, and two-way monostatic point-target echo power.',
        answer: 'One-way field magnitude |E| scales by 1/3; one-way power density S scales by 1/3² = 1/9 (−9.54 dB); and two-way monostatic point-target echo power P_r scales by 1/3⁴ = 1/81 (−19.08 dB).',
      },
    ],
    sources: [
      { label: 'Vol. I · Phase 02 §2.1–2.2 Waves, Polarization & Far Field (pp. 30–33)' },
      { label: 'Vol. I Answer Key · Phase 02 KC 2.1–2.2, Q1–Q2 & F02.01–F02.02 (pp. 14–16)' },
    ],
  },
  {
    id: 'multipath-terrain-weather',
    title: 'Multipath, terrain & atmospheric propagation',
    summary: 'Predict fades, shadows, ray bending, and rain loss by combining coherent multipath fields, terrain geometry, refractivity gradients, and two-way attenuation.',
    lab: 'propagation',
    concepts: [
      {
        title: 'Coherent multipath reinforcement and cancellation',
        text: 'When a direct wave and a smooth water- or ground-reflected wave reach a target coherently, complex electric fields add before squaring: E_total = ∑ a_k e^(jφ_k) and P ∝ |E_total|². Two equal-amplitude paths give |A + A e^(jφ)|² = A²(2 + 2 cos φ), swinging from 4A² (+6.02 dB) in phase down to 0 (deep fade) at φ = π; incoherent power addition 2A² holds only when phase randomizes rapidly.',
      },
      {
        title: 'Reflection, edge diffraction, and terrain masking',
        text: 'Smooth surfaces much larger than λ produce directional specular reflections, rough surfaces scatter energy diffusely, and sharp ridges diffract weakened fields slightly into geometric shadow zones. When topography completely blocks line of sight (terrain masking), adding digital integration gain cannot conjure echoes that never reached the reflector.',
      },
      {
        title: 'Refractivity bending and two-way weather effects',
        text: 'Vertical gradients in atmospheric temperature, pressure, and humidity bend radio rays—causing standard refraction (often approximated by a 4/3-Earth radius model), subrefraction (upward bend), superrefraction, or coastal surface ducting. Precipitation introduces two distinct frequency-dependent mechanisms: two-way path attenuation L_2way ≈ 2α_dB/km · R_km that weakens distant targets, plus volumetric backscatter clutter.',
      },
      {
        title: 'Choosing a decision-appropriate propagation model',
        text: 'Credible siting studies layer models progressively: Level 1 free-space bounds, Level 2 terrain visibility and standard refraction, Level 3 two-ray/diffraction/clutter surfaces, and Level 4 seasonal weather and measured field validation—taking care never to double-count atmospheric loss inside a lumped system-loss term.',
      },
    ],
    questions: [
      {
        prompt: 'A harbor radar illuminates a channel marker via a direct path of field amplitude A = 1.0 and a calm-water bounce of amplitude 0.5A. Find the minimum and maximum normalized power relative to the direct path alone in linear units and dB.',
        answer: 'Adding coherent fields gives destructive minimum |1.0 − 0.5|² = 0.25 (−6.02 dB) at Δφ = 180° and constructive maximum |1.0 + 0.5|² = 2.25 (+3.52 dB) at Δφ = 0°. A tiny tide or vessel heave that shifts path difference by λ / 2 flips between those two extremes.',
      },
      {
        prompt: 'An X-band marine radar looks through a 20 km uniform rainband with one-way specific attenuation α = 0.15 dB/km to observe a cargo ship at the far edge. Compute two-way rain loss and name a second way the rainstorm degrades detection.',
        answer: 'One-way loss is 0.15 × 20 = 3.0 dB, so monostatic two-way attenuation is 2 × 3.0 = 6.0 dB (reducing ship echo power fourfold). Simultaneously, raindrops inside the resolution volume generate distributed volumetric backscatter clutter that raises local background thresholds.',
      },
      {
        prompt: 'Why is a free-space radar equation insufficient for predicting low-elevation coastal vessel coverage on warm summer afternoons?',
        answer: 'Low-elevation coastal paths experience strong sea-surface multipath lobing, sea-clutter backscatter, and humidity/temperature inversions that create evaporation ducts or anomalous refraction—altering apparent radar horizon and fade locations far from free-space 1/R⁴ curves.',
      },
    ],
    sources: [
      { label: 'Vol. I · Phase 02 §2.3–2.4 Multipath, Terrain & Weather (pp. 33–38)' },
      { label: 'Vol. I Answer Key · Phase 02 Solutions & F02.03–F02.06 (pp. 14–17)' },
    ],
  },
  {
    id: 'sampling-pulse-compression',
    title: 'Digital I/Q sampling & pulse compression',
    summary: 'Digitize conditioned baseband echoes cleanly and use matched-filter chirp compression to achieve fine range resolution without sacrificing pulse energy.',
    lab: 'chirp',
    concepts: [
      {
        title: 'Quadrature digitization, range bins, and clipping',
        text: 'A digital receiver filters the selected band, mixes to I/Q baseband against a phase-locked oscillator, and samples at rate f_s, spacing adjacent fast-time range samples by ΔR_s = c / (2f_s). Effective dynamic range depends on analog linearity, clock jitter, and effective number of bits (ENOB)—not nominal ADC bit count alone—and increasing f_s never restores a waveform clipped by analog saturation.',
      },
      {
        title: 'Matched filtering maximizes output SNR',
        text: 'For a known waveform s(t) corrupted by additive white Gaussian noise (AWGN), the linear filter maximizing peak output SNR is the time-reversed complex conjugate h(t) = s*(T − t). At peak alignment, signal contributions sum coherently to total pulse energy E = ∫|s(t)|² dt so output SNR scales with E / N₀ rather than instantaneous peak transmit power.',
      },
      {
        title: 'Chirp compression and sidelobe masking',
        text: 'Sweeping a long pulse of duration T across modulation bandwidth B (time–bandwidth product BT ≫ 1) decouples transmitted energy from range resolution ΔR ≈ c / (2B). However, linear-FM ambiguity surfaces exhibit range–Doppler coupling and −13.3 dB sinc-like range sidelobes that can bury a weak echo sitting beside a strong reflector unless mismatched/windowed compression is applied.',
      },
    ],
    questions: [
      {
        prompt: 'An airborne Earth-observation radar transmits an 80 μs linear FM chirp spanning B = 25 MHz and samples complex baseband at f_s = 30 MHz. Find the uncompressed pulse length in space, time–bandwidth product BT, compressed range resolution ΔR, and ADC range-sample spacing.',
        answer: 'Uncompressed two-way pulse extent is cτ_p / 2 ≈ 12.0 km, while BT = 25 × 10⁶ × 80 × 10⁻⁶ = 2,000. After matched filtering, nominal resolution sharpens to ΔR ≈ c / (2B) = 3.00 × 10⁸ / (50 × 10⁶) = 6.0 m, sampled on a ΔR_s = c / (2f_s) = 5.0 m grid.',
      },
      {
        prompt: 'A small wooden boat sits 25 m in range from a massive steel bridge pier. Even with 5 m chirp resolution, why might a standard matched filter miss the boat, and what filter change helps?',
        answer: 'The steel pier can be 30–50 dB stronger than the wooden boat, so its −13.3 dB unwindowed pulse-compression range sidelobes extend across neighboring range bins and mask the boat. Applying a sidelobe-control window (mismatched filter) suppresses range sidelobes at the cost of a slightly wider mainlobe and ~1–2 dB SNR loss.',
      },
      {
        prompt: 'Why must every digitized pulse packet carry both an exact trigger timestamp and a coherent oscillator phase reference?',
        answer: 'Trigger-to-ADC timing establishes the absolute t = 0 delay origin for range R = cτ / 2, while a consistent phase reference across pulses is mandatory for slow-time Doppler FFTs, MTI clutter cancellation, and synthetic-aperture focusing.',
      },
    ],
    sources: [
      { label: 'Vol. I · Phase 03 §3.1–3.2 Sampling, Matched Filtering & Compression (pp. 39–42, 47–48)' },
      { label: 'Vol. I Answer Key · Phase 03 KC 3.1–3.2, Q2 & F03.01–F03.02, F03.07–F03.08 (pp. 18, 20–21)' },
    ],
  },
  {
    id: 'range-doppler-mti',
    title: 'Range–Doppler maps, MTI & windowing',
    summary: 'Transform pulse trains into two-dimensional range–velocity maps, cancel stationary clutter with delay-line filters, and manage windowing and scaling tradeoffs.',
    lab: 'range-doppler',
    concepts: [
      {
        title: 'Two-dimensional fast-time / slow-time processing',
        text: 'In a pulsed-Doppler coherent processing interval (CPI) of N uniform pulses at rate PRF (duration T_CPI = N / PRF), each pulse is first compressed in fast time to form a range–pulse matrix y[r, p], then transformed across pulses via an N-point slow-time FFT at every range bin. Doppler bin spacing is Δf_D = PRF / N, corresponding to radial velocity spacing Δv ≈ λ · PRF / (2N) = λ / (2T_CPI).',
      },
      {
        title: 'Coherent versus noncoherent integration',
        text: 'Summing N phase-aligned pulses coherently (|∑ z_n|²) boosts output SNR by up to N (10 log₁₀ N dB) in independent AWGN while preserving Doppler sign. If target phase fluctuates randomly, radial acceleration smears energy across Doppler bins, or range migrates across cells during T_CPI, coherent gain drops; noncoherent power summation ∑|z_n|² tolerates unknown phase but loses velocity sign.',
      },
      {
        title: 'MTI clutter cancellation and blind speeds',
        text: 'Stationary terrain and buildings cluster near f_D = 0 Hz for a fixed sensor. A two-pulse moving-target indicator (MTI) canceller y[p] = x[p] − x[p − 1] applies high-pass response |H(f_D)| = |1 − e^(−j2πf_D / PRF)| = 2|sin(πf_D / PRF)|, nulling static clutter at f_D = 0 but also erasing real targets near zero radial speed and at recurring blind speeds v_r = mλ · PRF / 2.',
      },
      {
        title: 'Window sidelobes, ENBW, and FFT scaling contracts',
        text: 'Replacing a rectangular slow-time window (−13.3 dB peak sidelobe, ENBW = 1.0 bin) with a Hann taper drops peak sidelobes to −31.5 dB so weak moving echoes stand clear of wind-blown clutter skirts, at the price of doubling mainlobe null width, halving coherent amplitude gain, and widening equivalent noise bandwidth to 1.5 bins. Downstream detectors require documented FFT scaling.',
      },
    ],
    questions: [
      {
        prompt: 'A C-band (λ = 0.05 m) airport weather/traffic testbed transmits N = 128 coherent pulses at PRF = 2,000 Hz. Compute CPI duration, Doppler bin spacing Δf_D, velocity-bin spacing Δv, and ideal coherent SNR gain.',
        answer: 'T_CPI = 128 / 2,000 = 0.064 s (64 ms); Δf_D = 2,000 / 128 = 15.625 Hz; Δv = λ · PRF / (2N) = (0.05 × 2,000) / 256 ≈ 0.391 m/s (within an unambiguous span of ±25 m/s); and ideal coherent gain in AWGN is 10 log₁₀(128) ≈ 21.07 dB.',
      },
      {
        prompt: 'At λ = 0.03 m and PRF = 1,000 Hz, a radar uses a two-pulse MTI canceller y[p] = x[p] − x[p − 1]. At what nonzero radial speeds will a moving vehicle completely vanish into a filter notch?',
        answer: 'Blind speeds occur whenever inter-pulse phase shift is an integer multiple of 2π (f_D = m · PRF), giving v_blind = mλ · PRF / 2 = m × 0.03 × 1,000 / 2 = ±15 m/s, ±30 m/s, ±45 m/s, and so on (plus near-zero radial speeds). Staggered PRFs shift these notches apart.',
      },
      {
        prompt: 'Why must an engineering team lock down FFT normalization (such as 1, 1/√N, or 1/N, plus window coherent-gain compensation) in its software interface spec?',
        answer: 'Changing FFT or window normalization shifts numerical bin powers by factors of N or N², which silently breaks fixed thresholds, reported SNR/dBsm calibration, and regression comparisons even when underlying signal statistics are unchanged.',
      },
    ],
    sources: [
      { label: 'Vol. I · Phase 03 §3.3–3.4 Slow-Time Doppler, MTI & Windows (pp. 42–49)' },
      { label: 'Vol. I Answer Key · Phase 03 Solutions & F03.03–F03.06 (pp. 18–21)' },
    ],
  },
  {
    id: 'transmitters-tr-isolation',
    title: 'Transmitters, power amplifiers & T/R isolation',
    summary: 'Budget peak versus average RF power, protect chirp fidelity from amplifier compression, and isolate sensitive receivers during high-power transmission.',
    lab: 'pulse',
    concepts: [
      {
        title: 'Duty cycle, average RF power, and thermal load',
        text: 'For rectangular pulses of width τ_p at rate PRF, transmit duty cycle is d = PRF · τ_p and average RF output is P_avg = P_peak · d. While peak power stresses waveguide breakdown and receiver protectors, average RF power and power-amplifier wall-plug efficiency govern DC supply sizing and cooling—distinct from directional EIRP = P_t G_t.',
      },
      {
        title: 'Amplifier nonlinearity and spectral regrowth',
        text: 'Driving an RF power amplifier near or beyond its 1 dB compression point (P_1dB) introduces amplitude compression (AM/AM) and phase distortion (AM/PM). Nonlinearity generates out-of-band harmonics and third-order intermodulation (IM3) spurs that violate spectrum masks, while distorting chirp envelopes and raising pulse-compression range sidelobes.',
      },
      {
        title: 'Duplexing, leakage, and near-range blind zones',
        text: 'Shared-aperture monostatic radars route +50 to +90 dBm transmit pulses away from −100 dBm low-noise amplifiers using circulators, T/R switches, and receiver limiters, leaving residual leakage P_leak(dBm) ≈ P_tx(dBm) − I_iso(dB). Because the receiver is blanked during τ_p and requires protector recovery τ_rec, echoes closer than R_min ≈ c(τ_p + τ_rec) / 2 are eclipsed; simultaneous FMCW radars instead rely on continuous antenna/coupler isolation.',
      },
    ],
    questions: [
      {
        prompt: 'A solid-state weather radar transmitter delivers 4 kW peak RF pulses of duration τ_p = 15 μs at PRF = 1,000 Hz with 40% DC-to-RF power-amplifier efficiency. Compute duty cycle, average RF power, and approximate PA DC input power.',
        answer: 'Duty cycle d = 1,000 Hz × 15 × 10⁻⁶ s = 0.015 (1.5%). Average RF power is P_avg = 4,000 W × 0.015 = 60 W, requiring roughly 60 W / 0.40 = 150 W of DC PA input power (leaving ~90 W of heat to dissipate).',
      },
      {
        prompt: 'A 1 kW (+60 dBm) pulsed transmitter feeds an antenna through a circulator and T/R limiter providing 75 dB total isolation, with τ_p = 8 μs and limiter/LNA recovery τ_rec = 2 μs. Find peak leakage into the LNA and the near-range clear-listening boundary.',
        answer: 'Peak leakage is +60 dBm − 75 dB = −15 dBm (which must sit below the LNA damage limit, though it may still compress gain during transmit). Full sensitivity resumes after 8 + 2 = 10 μs, creating an eclipsed/degraded near-range zone inside R_min ≈ (3.00 × 10⁸ × 10 × 10⁻⁶) / 2 = 1.50 km.',
      },
      {
        prompt: 'Why can backing off power-amplifier drive by 3 dB improve weak-target visibility near strong clutter reflectors even though transmit energy drops?',
        answer: 'Operating linearly below compression preserves chirp amplitude/phase fidelity and suppresses AM/AM, AM/PM, and spectral regrowth—preventing elevated matched-filter sidelobes from strong clutter that would otherwise swamp nearby weak echoes.',
      },
    ],
    sources: [
      { label: 'Vol. I · Phase 04 §4.1–4.2 Transmitters & T/R Isolation (pp. 50–53, 57–58)' },
      { label: 'Vol. I Answer Key · Phase 04 KC 4.1–4.2, Q1, Q4 & F04.01–F04.03 (pp. 22–25)' },
    ],
  },
  {
    id: 'receiver-noise-calibration',
    title: 'Receiver noise figure, dynamic range & timing',
    summary: 'Cascade receiver noise figures in linear units, balance weak-signal sensitivity against front-end overload, and calibrate nanosecond timing biases.',
    lab: 'range',
    concepts: [
      {
        title: 'Thermal noise floor and linear Friis cascades',
        text: 'At reference temperature T₀ = 290 K, thermal noise spectral density k T₀ is −174 dBm/Hz, so receiver input-referred noise floor in bandwidth B is N_dBm ≈ −174 + 10 log₁₀(B_Hz) + NF_dB. Across cascaded stages, Friis’s formula F_sys = F₁ + (F₂ − 1)/G₁ + (F₃ − 1)/(G₁G₂) uses linear ratios—showing why a low-noise, high-gain first LNA suppresses downstream mixer noise while passive cable loss ahead of the LNA directly degrades NF dB-for-dB.',
      },
      {
        title: 'The hardware dynamic-range triangle',
        text: 'Receivers face a three-way tension among sensitivity (low NF for faint distant echoes), strong-signal headroom (high input P_1dB and ADC full-scale limit against clutter and TX leakage), and instantaneous bandwidth. Adding front-end gain lowers downstream noise impact but hastens analog compression, which no post-ADC algorithm can undo.',
      },
      {
        title: 'Shared clocks, timing bias, and phase calibration',
        text: 'Coherent radars lock waveform triggers, local oscillators, and ADC sample clocks to one master reference. An uncalibrated delay offset Δt biases monostatic range by ΔR = c · Δt / 2 (10 ns → 1.5 m) and shifts carrier phase by Δφ = 2πf_c Δt, while unsynchronized oscillator drift ruins slow-time Doppler coherence. Calibration constants must specify their physical reference plane and travel as versioned metadata with recorded I/Q.',
      },
    ],
    questions: [
      {
        prompt: 'A 290 K receiver has a 2.0 dB passive rotary-joint/cable loss ahead of an LNA (G_LNA = 20 dB, NF_LNA = 2.5 dB), followed by a mixer with NF_mix = 9.5 dB in an 8 MHz noise bandwidth. Compute cascaded NF at the antenna port and the input-referred noise floor.',
        answer: 'In linear units: passive loss L = 10^(0.2) = 1.585 (F₁ = 1.585, G₁ = 1/1.585 = 0.631), F₂ = 10^(0.25) = 1.778, G₂ = 100, F₃ = 10^(0.95) = 8.913. Then F_sys = 1.585 + (1.778 − 1)/0.631 + (8.913 − 1)/(0.631 × 100) = 1.585 + 1.233 + 0.125 = 2.943, or NF_sys = 10 log₁₀(2.943) = 4.69 dB (2.0 dB pre-LNA loss + 2.5 dB LNA + ~0.19 dB mixer). Noise floor is −174 + 10 log₁₀(8 × 10⁶) + 4.69 = −174 + 69.03 + 4.69 = −100.28 dBm.',
      },
      {
        prompt: 'During a bench loop-back check, an uncalibrated 40 ns trigger-to-ADC delay offset goes unnoticed, and on an X-band (10 GHz) four-channel array one cable is 5 ps longer than its neighbors. Find the monostatic range bias and the inter-channel phase offset.',
        answer: 'A 40 ns round-trip timing bias shifts reported range by ΔR = c · Δt / 2 ≈ (3.00 × 10⁸ × 40 × 10⁻⁹) / 2 = 6.0 m at all distances. At 10 GHz, 5 ps of path delay shifts RF phase by 360° × 10¹⁰ Hz × 5 × 10⁻¹² s = 18.0°, enough to measurably squint or raise sidelobes on a precision array unless calibrated out.',
      },
      {
        prompt: 'A marine radar shows excellent noise figure on weak offshore buoys yet distorts and misses large vessels passing within 500 m. Diagnose the likely receiver mechanism.',
        answer: 'Close-range vessel echoes (or T/R recovery transients) exceed the receiver’s input 1 dB compression point or ADC full-scale ceiling—putting the chain in compression-limited overload rather than noise-limited operation. Sensitivity time control (STC), switched front-end attenuation, or higher-headroom stages are needed.',
      },
    ],
    sources: [
      { label: 'Vol. I · Phase 04 §4.3–4.4 Receiver Noise, Dynamic Range & Calibration (pp. 54–58)' },
      { label: 'Vol. I Answer Key · Phase 04 Solutions & F04.04–F04.06 (pp. 22–25)' },
    ],
  },
  {
    id: 'antenna-aperture-patterns',
    title: 'Antenna gain, aperture & sidelobe patterns',
    summary: 'Link physical aperture dimensions to directional gain, cross-range beamwidth, sidelobe contamination, and amplitude-tapering tradeoffs.',
    lab: 'array',
    concepts: [
      {
        title: 'Directivity, efficiency, and effective aperture',
        text: 'Directivity D_dir measures how sharply an antenna concentrates radiated power relative to an isotropic sphere; realized gain G = η D_dir (0 < η ≤ 1, quoted in dBi) accounts for ohmic and feed losses. Receive capture area and linear gain obey the fundamental wavelength identity A_e = Gλ² / (4π).',
      },
      {
        title: 'Beamwidth scale versus angle-estimation precision',
        text: 'An aperture of width D produces a half-power (−3 dB) mainlobe angular width on the order of θ_3dB ≈ kλ / D radians (with k ≈ 0.89–1.22 depending on shape and illumination taper), spanning a cross-range spot width Rθ_3dB at distance R. While θ_3dB governs two-target angular resolution, a calibrated high-SNR estimator can pinpoint a single isolated reflector to a small fraction of a beamwidth.',
      },
      {
        title: 'Sidelobe ingress and illumination tapering',
        text: 'Real installed patterns follow |AF(θ) · EF(θ)|² as modified by radomes, struts, and mutual coupling. Because sidelobes remain nonzero, an intense off-axis clutter feature or vessel 35 dB stronger than a boresight buoy can overpower the buoy through a −25 dB sidelobe (+10 dB net advantage) and report a false bearing. Tapering edge illumination lowers sidelobes at the cost of a wider mainbeam and lower aperture efficiency.',
      },
    ],
    questions: [
      {
        prompt: 'An X-band harbor surveillance antenna operates at λ = 3.0 cm with realized gain G = 33 dBi (linear 1,995) and physical horizontal width D = 1.8 m. Estimate its effective aperture A_e, approximate beamwidth scale λ / D in degrees, and cross-range beam footprint at 12 km.',
        answer: 'A_e = Gλ² / (4π) = 1,995 × (0.03)² / (4π) ≈ 0.143 m². Angular scale λ / D = 0.03 / 1.8 = 0.01667 rad ≈ 0.95° (practical tapered −3 dB beamwidth ~1.0°–1.2°), projecting a cross-range cell width of roughly 12,000 m × 0.01667 ≈ 200 m at 12 km.',
      },
      {
        prompt: 'At the same range bin, a small kayak on antenna boresight returns −75 dBm while a container ship 18° off axis produces a mainbeam-equivalent return 50 dB stronger than the kayak through a −22 dB one-way sidelobe on a shared TX/RX antenna. Compare their received powers.',
        answer: 'When TX and RX share the −22 dB one-way sidelobe, two-way sidelobe attenuation is −44 dB; a ship +50 dB stronger still arrives at −75 + (50 − 44) = −69 dBm, beating the boresight kayak by +6 dB and creating a false boresight bearing unless sidelobe blanking or lower-sidelobe tapers are used.',
      },
      {
        prompt: 'Why does tripling horizontal antenna width D at fixed wavelength improve angular resolution by ~3× without changing range resolution?',
        answer: 'Horizontal beamwidth θ ∝ λ / D shrinks threefold, tightening cross-range separation Rθ, whereas slant-range resolution ΔR ≈ c / (2B) is determined solely by waveform modulation bandwidth B.',
      },
    ],
    sources: [
      { label: 'Vol. I · Phase 05 §5.1–5.2 Gain, Aperture, Patterns & Sidelobes (pp. 59–62, 67–68)' },
      { label: 'Vol. I Answer Key · Phase 05 KC 5.1–5.2, Q1–Q3 & F05.01, F05.03–F05.04 (pp. 26–29)' },
    ],
  },
  {
    id: 'phased-arrays-scanning',
    title: 'Phased-array steering & scan schedules',
    summary: 'Steer beams electronically with progressive element phase shifts, avoid spatial-aliasing grating lobes, and budget dwell time against volume revisit rate.',
    lab: 'array',
    concepts: [
      {
        title: 'Progressive phase gradient and grating lobes',
        text: 'In a uniform linear array with element spacing d, a plane wave from angle θ₀ off broadside experiences path-length step d sin θ₀ between neighbors, requiring steering phase step Δφ = −(2πd / λ) sin θ₀ to align coherently. When d exceeds λ / 2, wide steering angles allow additional directions to match Δφ modulo 2π—forming ambiguous grating lobes—while projected aperture cos θ₀ broadens the beam and reduces off-boresight gain.',
      },
      {
        title: 'Analog, digital, and hybrid array architectures',
        text: 'Analog phased arrays apply RF/IF phase shifters and sum into one receiver, minimizing ADC cost while forming a single agile beam at a time. Digital beamforming digitizes elements or subarrays to form many simultaneous receive beams at higher data, power, and synchronization cost; hybrid subarrays balance both.',
      },
      {
        title: 'Coverage solid angle, dwell, and revisit budgets',
        text: 'Surveying M beam positions sequentially with dwell T_dwell and switching overhead T_sw takes T_revisit = M(T_dwell + T_sw) + T_frame. Halving beamwidth in both azimuth and elevation quadruples M (4×), creating a fundamental search-throughput tension between single-look integration dwell and track update latency.',
      },
      {
        title: 'Monopulse estimation and scan-angle calibration',
        text: 'Amplitude or phase monopulse compares simultaneous sum (Σ) and difference (Δ) beams on a single pulse so target RCS fluctuations do not corrupt angle estimates as they do in sequential lobing. Because mutual coupling and element patterns vary across steering angle and temperature, phase/gain calibration must be verified off boresight—a linear phase ramp shifts pointing, whereas random element errors raise sidelobes.',
      },
    ],
    questions: [
      {
        prompt: 'A weather research linear array uses element spacing d = λ / 2 and steers its mainbeam to θ₀ = +30° from broadside. Compute the required progressive phase increment magnitude between adjacent elements, and state what happens if spacing is widened to d = 0.85λ at +30°.',
        answer: 'For d = λ / 2 and θ₀ = 30°, |Δφ| = 2π(0.5) sin(30°) = π / 2 rad = 90.0° per element. At d = 0.85λ, sin θ − sin 30° = −1 / 0.85 = −1.176 has a real solution sin θ ≈ −0.676 (θ ≈ −42.6°), creating a full-strength grating lobe inside visible space that causes severe angular ambiguity.',
      },
      {
        prompt: 'A terminal weather phased array covers a sector with 120 beam positions using 12 ms coherent dwell and 3 ms switching/settling overhead per beam. Find the volume revisit time, then recompute if both azimuth and elevation beamwidths are halved at the same per-beam timing.',
        answer: 'Baseline revisit is 120 × (12 + 3) ms = 1,800 ms = 1.80 s. Halving beamwidth in two orthogonal dimensions quadruples required pointings to ~480 beams, stretching sequential revisit to 480 × 15 ms = 7.20 s unless digital multibeaming or shorter dwells compensate.',
      },
      {
        prompt: 'During anechoic chamber verification of a 16-element array commanded to +10.0°, the measured mainbeam peaks at +11.8° with normal sidelobes. Which calibration error explains this symptom?',
        answer: 'A systematic linear phase slope (or uncompensated true-time-delay gradient) across the element index shifts the entire array factor in angle without severely distorting mainlobe shape, whereas random per-channel phase/gain errors primarily elevate sidelobes and shallow out nulls.',
      },
    ],
    sources: [
      { label: 'Vol. I · Phase 05 §5.3–5.4 Phased Arrays, Steering & Scan Strategy (pp. 63–68)' },
      { label: 'Vol. I Answer Key · Phase 05 KC 5.3–5.4, Q4–Q5 & F05.02, F05.05–F05.06 (pp. 26–29)' },
    ],
  },
  {
    id: 'detection-roc-fluctuation',
    title: 'Hypothesis testing, ROC & fluctuating targets',
    summary: 'Set decision thresholds from noise statistics, translate cell-level false alarm probabilities into scan alert rates, and account for fluctuating target fades.',
    lab: 'detection',
    concepts: [
      {
        title: 'Binary hypotheses and exponential power thresholds',
        text: 'Each resolution cell poses a statistical test between H₀ (noise/clutter only) and H₁ (target plus background). For circular complex Gaussian thermal noise z ~ CN(0, μ₀), a single square-law sample T = |z|² follows an exponential distribution under H₀ with survival P(T > γ | H₀) = exp(−γ / μ₀), yielding analytical threshold γ = −μ₀ ln(P_FA).',
      },
      {
        title: 'ROC operating points and scan-level false alarms',
        text: 'Raising threshold γ lowers false-alarm probability P_FA = Pr(decide H₁ | H₀) while simultaneously lowering detection probability P_D = Pr(decide H₁ | H₁), tracing a receiver operating characteristic (ROC) curve. Testing N_cells independent range–Doppler–angle cells per scan produces N_cells · P_FA expected raw false alarms per scan, and P_FA is never equal to 1 − Pr(H₁ | alarm), which also depends on target prior prevalence.',
      },
      {
        title: 'Target RCS fluctuation and fade penalties',
        text: 'Real aircraft, ships, and buoys rarely return constant power; classical Swerling I (exponential RCS constant within one scan, independent scan-to-scan) and Swerling II (independent pulse-to-pulse) capture stylized decorrelation limits. At high target P_D (e.g., 0.90), deep RCS fades demand several decibels more mean SNR than a steady reflector of equal average cross section.',
      },
    ],
    questions: [
      {
        prompt: 'A square-law detector operates on single-look complex Gaussian thermal noise with mean power μ₀ = 3.0 units and requires P_FA = 10⁻⁵ per cell. Compute threshold γ and expected raw false alarms per scan across 500,000 independent cells.',
        answer: 'γ = −μ₀ ln(P_FA) = −3.0 × ln(10⁻⁵) = 3.0 × 11.5129 = 34.54 power units (10.61 dB above mean noise). Testing 500,000 independent H₀ cells yields 500,000 × 10⁻⁵ = 5.0 expected false alarms per scan prior to clustering or track confirmation.',
      },
      {
        prompt: 'At 13 dB mean single-look SNR and P_FA = 10⁻⁶, why does a fluctuating multi-scatterer vessel exhibit lower P_D than an idealized nonfluctuating sphere of identical mean RCS?',
        answer: 'An exponential RCS distribution spends a significant fraction of scans in deep destructive-interference fades well below its ensemble mean, causing threshold misses that outweigh occasional bright glints when operating near P_D = 0.8–0.95.',
      },
      {
        prompt: 'If turbulent propagation randomizes echo phase from pulse to pulse across a 32-pulse dwell, what happens to a fixed coherent summer versus a noncoherent square-law integrator?',
        answer: 'A fixed coherent phasor sum suffers destructive vector cancellation and loses its ideal 10 log₁₀(32) = 15.05 dB target gain, whereas noncoherent power summation ∑|z_n|² avoids phase cancellation and still reduces background variance—at the cost of lower efficiency than true coherent integration and loss of signed Doppler.',
      },
    ],
    sources: [
      { label: 'Vol. I · Phase 06 §6.1–6.2 Hypothesis Testing, ROC & Fluctuating Targets (pp. 69–74, 78)' },
      { label: 'Vol. I Answer Key · Phase 06 KC 6.1–6.2, Q1–Q2, Q4 & F06.01–F06.03, F06.06, F06.08 (pp. 30–33)' },
    ],
  },
  {
    id: 'cfar-detector-evaluation',
    title: 'CFAR adaptive thresholds & detector testing',
    summary: 'Adapt thresholds locally with guard and training windows, diagnose clutter-edge and outlier failures, and bound rare false-alarm claims with honest statistics.',
    lab: 'cfar',
    concepts: [
      {
        title: 'Cell-averaging CFAR and CFAR loss',
        text: 'Because real background noise and clutter vary across range and azimuth, constant false alarm rate (CFAR) detectors estimate local mean power M̂ from N reference cells surrounding the cell under test (CUT), skipping adjacent guard cells so target mainlobe/sidelobe energy does not self-null the detector. Under iid exponential noise, CA-CFAR sets γ = α M̂ with α = N(P_FA^(−1/N) − 1), which exceeds −ln(P_FA) because finite-window variance requires extra SNR margin.',
      },
      {
        title: 'Clutter edges, masking, and GO/OS-CFAR variants',
        text: 'CA-CFAR fails when its reference window straddles two populations: approaching a sharp sea-to-land clutter step underestimates background and spikes false alarms, while placing the CUT just inside quiet water beside bright land—or having a second strong target in the training cells—inflates γ and masks real echoes. Greatest-of (GO-CFAR) tames clutter-edge false alarms, whereas order-statistic (OS-CFAR) selects a sorted rank to resist isolated bright interferers.',
      },
      {
        title: 'Finite-trial uncertainty and the rule of three',
        text: 'Credible ROC validation reserves held-out scenes, accounts for spatial correlation across oversampled bins, and reports binomial confidence intervals (such as Wilson or Clopper–Pearson). Observing zero false alarms across n independent H₀ trials never proves P_FA = 0; it bounds P_FA only to roughly p_upper,95 ≈ 3 / n.',
      },
    ],
    questions: [
      {
        prompt: 'Compute the CA-CFAR threshold multiplier α for N = 16 independent exponential reference cells and target P_FA = 10⁻⁴, and compare it against the known-noise fixed multiplier −ln(10⁻⁴).',
        answer: 'α = 16 × ((10⁻⁴)^(−1/16) − 1) = 16 × (10^(4/16) − 1) = 16 × (10^0.25 − 1) = 16 × (1.77828 − 1) ≈ 12.45 (10.95 dB), compared with −ln(10⁻⁴) = 9.21 (9.64 dB) for perfectly known noise—an extra ~1.31 dB CFAR estimation penalty.',
      },
      {
        prompt: 'Two harbor ferries travel 60 m apart so Ferry B falls inside Ferry A’s 16-cell CFAR training window (outside the 2 guard cells). Compare how CA-CFAR and a 12th-rank OS-CFAR respond when testing Ferry A.',
        answer: 'Ferry B’s strong return inflates the sample mean M̂ in CA-CFAR, raising threshold α M̂ and potentially masking Ferry A. In 12th-of-16 OS-CFAR, a single bright outlier shifts the sorted list by only one rank position without dominating the 12th ordered sample, preserving target detectability.',
      },
      {
        prompt: 'A developer runs 50,000 independent noise-only cells, observes zero false alarms, and reports "verified P_FA ≤ 10⁻⁶." Evaluate this statistical claim.',
        answer: 'The claim is unsupported by 30×. By the one-sided 95% rule of three, 0 events in n = 50,000 independent trials only bounds P_FA ≤ 3 / 50,000 = 6.0 × 10⁻⁵. Demonstrating P_FA ≤ 10⁻⁶ by brute-force counting requires at least ~3,000,000 independent zero-alarm opportunities.',
      },
    ],
    sources: [
      { label: 'Vol. I · Phase 06 §6.3–6.4 CFAR & Detector Evaluation (pp. 74–79)' },
      { label: 'Vol. I Answer Key · Phase 06 KC 6.3–6.4, Q3, Q5 & F06.04–F06.05, F06.07 (pp. 30–33)' },
    ],
  },
  {
    id: 'tracking-models-kalman',
    title: 'State coordinates, motion models & Kalman filters',
    summary: 'Project noisy polar detections into timestamped Cartesian state vectors and fuse predictions with measurements through covariance-weighted Kalman updates.',
    lab: 'tracking',
    concepts: [
      {
        title: 'Polar measurements to Cartesian ENU state',
        text: 'Radars naturally observe polar quantities z = [R, az, el, v_r]ᵀ, whereas physical object motion is nearly linear in local East–North–Up coordinates x = [E, N, U, v_E, v_N, v_U]ᵀ. Converting position via E = R cos(el) sin(az), N = R cos(el) cos(az), U = R sin(el) requires transforming measurement uncertainty via local Jacobian P_xyz ≈ J P_polar Jᵀ and propagating states to exact measurement timestamps rather than packet arrival times.',
      },
      {
        title: 'Dynamical motion models and process noise',
        text: 'State prediction x⁻ = F x + w propagates kinematics over Δt—for instance 1D constant velocity uses x = [p, v]ᵀ and F = [[1, Δt], [0, 1]], sitting between constant-position (CP) and constant-acceleration (CA) models. Process noise covariance Q represents unmodeled target accelerations (wind gusts, turns), wholly distinct from sensor observation noise R; setting Q too small yields deceptively smooth tracks that lag real maneuvers.',
      },
      {
        title: 'Kalman innovation, precision gain, and Joseph update',
        text: 'Unlike fixed-gain α–β trackers, a Kalman filter propagates P⁻ = F P Fᵀ + Q, computes measurement innovation ν = z − H x⁻ and innovation covariance S = H P⁻ Hᵀ + R, and weights updates by K = P⁻ Hᵀ S⁻¹: trusted measurements (small R) pull x⁺ = x⁻ + Kν strongly toward z, whereas noisy measurements receive small weight. Using Joseph form P⁺ = (I − KH)P⁻(I − KH)ᵀ + KRKᵀ preserves matrix symmetry and positive definiteness in floating-point code.',
      },
    ],
    questions: [
      {
        prompt: 'A drifting oceanographic buoy has 1D state [p, v]ᵀ = [240 m, −3.0 m/s]ᵀ at t = 10.0 s. Predict its position at t = 14.0 s under a constant-velocity model, then perform a scalar position-only update if P⁻ = 9 m² and a radar range plot arrives at z = 220 m with variance R = 18 m².',
        answer: 'Over Δt = 4.0 s, x_pred = 240 + (−3.0)(4.0) = 228.0 m. Innovation is ν = 220 − 228 = −8.0 m with S = 9 + 18 = 27 m², giving scalar Kalman gain K = 9 / 27 = 1/3. Updated position is x⁺ = 228.0 + (1/3)(−8.0) = 225.33 m, with posterior variance P⁺ = (1 − 1/3) × 9 = 6.0 m².',
      },
      {
        prompt: 'How do you diagnose a Kalman tracker whose reported covariance ellipses shrink to tiny circles while real maneuvering aircraft or vessels repeatedly break track?',
        answer: 'Process noise Q is set too small for actual target accelerations (filter smugness/overconfidence): normalized innovations νᵀ S⁻¹ ν grow far larger than their theoretical chi-square dimension mean, causing legitimate maneuver detections to fall outside validation gates.',
      },
      {
        prompt: 'Why cannot a single monostatic radar plot [R, az, el, v_r]ᵀ initialize the full 3D velocity vector [v_E, v_N, v_U]ᵀ without extra information?',
        answer: 'Radial Doppler v_r constrains only one scalar projection along the line of sight, leaving two orthogonal cross-range velocity components unobserved until multiple sequential scans, bistatic angles, or prior motion constraints supply bearing-rate observability.',
      },
    ],
    sources: [
      { label: 'Vol. I · Phase 07 §7.1–7.2 State Models & Kalman Filtering (pp. 80–83, 87)' },
      { label: 'Vol. I Answer Key · Phase 07 KC 7.1–7.2, Q1–Q2 & F07.01, F07.04–F07.05 (pp. 34–37)' },
    ],
  },
  {
    id: 'gating-association-lifecycle',
    title: 'Validation gating, association & track lifecycle',
    summary: 'Screen candidate detections with Mahalanobis gates, resolve multi-target crossing ambiguities, and manage tentative, confirmed, coasting, and deleted tracks honestly.',
    lab: 'tracking',
    concepts: [
      {
        title: 'Mahalanobis gating in measurement space',
        text: 'Before associating plots to tracks, each candidate detection z is tested against predicted measurement Hx⁻ using normalized innovation squared d² = (z − Hx⁻)ᵀ S⁻¹ (z − Hx⁻) ≤ γ_gate. Crucially, the gate uses full innovation covariance S = HP⁻Hᵀ + R (never state covariance P⁻ alone or a fixed meter circle), scaling automatically to tight range errors and wider cross-range beam errors.',
      },
      {
        title: 'Global assignment, crossings, and null hypotheses',
        text: 'Passing a gate shows statistical plausibility, not identity—clutter or a second vessel can fall inside the same ellipse. Greedy nearest-neighbor matching can assign the wrong plot first or swap track IDs when paths cross; global 1-to-1 minimum-cost assignment (Hungarian/Munkres), JPDA, or multi-hypothesis tracking (MHT) incorporate joint likelihoods alongside explicit null assignments for missed detections and new tracks.',
      },
      {
        title: 'Track lifecycle, coasting, and evaluation metrics',
        text: 'A single threshold crossing initiates only a tentative track; an M-of-N confirmation rule (e.g., 3 hits in 5 scans) filters isolated false alarms before promotion. Missed scans transition a track to coasting—propagating x⁻ while expanding P⁻ = FP Fᵀ + Q—until consecutive misses trigger deletion. Because spatial gates span many correlated cells, false-track probability never equals P_FA^M; evaluate ID switches, fragmentation, confirmation delay, and consistency alongside RMSE.',
      },
    ],
    questions: [
      {
        prompt: 'A 2D harbor tracker predicts a vessel at [E, N] = [1,000 m, 2,000 m] with diagonal innovation covariance S = diag(16 m², 100 m²) and observes a detection at [1,008 m, 2,015 m]. Compute d² and test against a 99% 2D chi-square gate (γ = 9.21).',
        answer: 'Residual ν = [8 m, 15 m]ᵀ, so d² = 8² / 16 + 15² / 100 = 64 / 16 + 225 / 100 = 4.00 + 2.25 = 6.25. Because 6.25 ≤ 9.21, the plot passes the validation gate (whereas a naive 12 m Euclidean circle would have wrongly rejected the 17 m offset despite wide cross-range uncertainty).',
      },
      {
        prompt: 'Two tracks A and B gate two detections d₁ and d₂ with squared Mahalanobis costs: A→d₁ = 1.2, A→d₂ = 2.5, B→d₁ = 2.0, B→d₂ = 7.5. Compare greedy assignment (matching Track A first) with global 1-to-1 minimum-cost assignment.',
        answer: 'Greedy matching assigns A→d₁ (1.2), forcing B→d₂ (7.5) for a total cost of 8.7. Global 1-to-1 assignment chooses A→d₂ (2.5) and B→d₁ (2.0) for total cost 4.5—demonstrating how local greedy choices amplify errors when gates overlap, though crossing tracks can still swap IDs if kinematic cues match.',
      },
      {
        prompt: 'Why is a tracker configured with 1-of-1 immediate confirmation and infinite coasting unsafe for an airport surface movement display?',
        answer: 'Immediate 1-of-1 confirmation promotes every single-scan clutter spike or rain false alarm into a "confirmed" aircraft symbol, while never deleting missed tracks fills the display with immortal ghost targets whose true covariance has grown unbounded.',
      },
    ],
    sources: [
      { label: 'Vol. I · Phase 07 §7.3–7.4 Gating, Association & Lifecycle (pp. 83–88)' },
      { label: 'Vol. I Answer Key · Phase 07 KC 7.3–7.4, Q3–Q5 & F07.02–F07.03, F07.06 (pp. 34–37)' },
    ],
  },
];

const advanced = [
  {
    id: 'rcs-micro-doppler',
    title: 'Scattering centers, aspect RCS & micro-Doppler',
    summary: 'Model radar cross section as a conditional coherent scattering response and interpret time-varying micro-Doppler sidebands from rotating or vibrating parts.',
    lab: 'micro-doppler',
    concepts: [
      {
        title: 'Conditional radar cross section and dBsm',
        text: 'Radar cross section σ (in m² or σ_dBsm = 10 log₁₀(σ / 1 m²)) relates far-field power scattered toward the receiver to incident power density. Rather than representing literal physical surface area, σ is a conditional electromagnetic response that depends strongly on carrier wavelength, transmit/receive polarization, monostatic-versus-bistatic angles, object material, and calibrated background subtraction.',
      },
      {
        title: 'Coherent multi-scatterer addition and deep fades',
        text: 'Extended civilian reflectors—ships, aircraft, buoys, bridges—comprise multiple scattering centers whose complex fields superpose as E_scat = ∑ a_i e^(jφ_i) before squaring. Tiny aspect shifts of fractions of a degree alter two-way path differences by λ / 2, swinging two equal scatterers |1 + e^(jΔφ)|² = 2 + 2 cos Δφ from +6.02 dB constructive glints down to deep nulls that constant-RCS lookup tables miss.',
      },
      {
        title: 'Micro-Doppler signatures and window tradeoffs',
        text: 'Alongside bulk translational radial motion, rotating wind-turbine blades, helicopter/drone rotors, spinning wheels, and pedestrian limbs impart time-varying radial velocities that generate sidebands f_micro(t) ≈ 2v_rad(t) / λ in time–frequency spectrograms. Short STFT windows pinpoint rapid blade flashes in time with wide spectral blur, whereas long windows sharpen harmonic spacing while smearing fast transients—and scan-to-scan fades challenge track continuity.',
      },
    ],
    questions: [
      {
        prompt: 'Express σ₁ = 0.02 m² (a small composite channel marker) and σ₂ = 25 m² (a coastal ferry structure) in dBsm, then find the combined coherent RCS of two equal 1 m² scattering centers at relative phase Δφ = 120° versus 180°.',
        answer: 'σ₁ = 10 log₁₀(0.02) = −16.99 dBsm and σ₂ = 10 log₁₀(25) = +13.98 dBsm. Using σ_total = |1 + e^(jΔφ)|² = 2 + 2 cos Δφ, Δφ = 120° yields 2 + 2(−0.5) = 1.0 m² (0 dBsm, half the 2 m² incoherent sum), while Δφ = 180° yields 0 m² (ideal cancellation).',
      },
      {
        prompt: 'A 10 GHz (λ = 0.03 m) structural monitoring radar observes a wind-turbine blade element oscillating radially at ±0.60 m/s relative to the tower. Compute its peak micro-Doppler excursion and contrast 32 ms versus 250 ms spectrogram windows.',
        answer: 'Peak excursion is |f_micro| = 2|v_rad| / λ = 2(0.60) / 0.03 = 40.0 Hz around the zero-Doppler tower return. A 32 ms window localizes fast blade-tip transients in time (~31 Hz spectral width), whereas a 250 ms window resolves ~4 Hz harmonic lines at the expense of smearing rapid motion across a quarter second.',
      },
      {
        prompt: 'Why does replacing aspect-varying multi-scatterer echoes with a single constant-mean RCS value in a simulator produce overly optimistic track-continuity predictions?',
        answer: 'A constant-RCS proxy eliminates aspect-induced destructive nulls; in reality, multi-second scan-to-scan fades can drop an entire revisit below the detector threshold and force tracks to coast or break even when average SNR looks comfortable.',
      },
    ],
    sources: [
      { label: 'Vol. II · Phase 08 §8.1–8.2 RCS, Scattering Centers & Micro-Doppler (pp. 11–15, 18)' },
      { label: 'Vol. II Answer Key · Phase 08 KC 8.1–8.2, Q1–Q3 & F08.01–F08.03, F08.06 (pp. 6–9)' },
    ],
  },
  {
    id: 'clutter-statistics-attribution',
    title: 'Environmental clutter models & signature limits',
    summary: 'Capture heavy-tailed clutter distributions and spatial–Doppler correlations across real landscapes, and separate detection from leakage-free class attribution.',
    lab: 'weather',
    concepts: [
      {
        title: 'Scene-dependent and heavy-tailed clutter laws',
        text: 'Clutter is physically real backscatter from sea waves, terrain, forests, rain, or buildings, quantified relative to thermal noise by CNR = P_clutter / P_thermal. While uniform multi-scatterer speckle gives exponential power tails, low-grazing sea spikes and urban corners follow heavy-tailed Weibull, lognormal, K, or compound-Gaussian distributions that produce orders-of-magnitude more false alarms than Gaussian thermal models predict.',
      },
      {
        title: 'Spatial and Doppler covariance beyond histograms',
        text: 'Matching a marginal amplitude histogram does not validate a clutter simulator. Two random fields with identical power histograms behave completely differently if one consists of independent pixels and the other forms wind-driven wave crests, spatial streaks, and sharp land–water clutter edges that bias adjacent CFAR cells and initiate persistent false tracks.',
      },
      {
        title: 'Detection, broad classification, and dataset leakage',
        text: 'Threshold detection (something reflected energy), broad classification (e.g., bird flock vs. rain shaft vs. small craft), and unique identification carry vastly different evidential burdens. Credible signature studies hold out entire sites, days, weather conditions, and physical exemplars between train and test splits, reporting precision TP / (TP + FP), recall TP / (TP + FN), and probability calibration curves.',
      },
    ],
    questions: [
      {
        prompt: 'In an estuary channel, sea-surface backscatter exceeds thermal noise by CNR = 26 dB. Compute the linear clutter-to-noise power ratio and give two reasons a thermal-noise fixed threshold fails there.',
        answer: 'Linear CNR = 10^(26/10) ≈ 398.1× thermal noise power. First, total background power is ~399× higher than thermal noise alone, flooding a thermal threshold; second, spiky sea clutter often has heavy non-exponential tails and nonzero wave Doppler that raise tail exceedance rates far above a simple mean-scaled exponential curve.',
      },
      {
        prompt: 'What measurements beyond a single-cell power histogram are needed to certify a coastal clutter simulator for CFAR and tracker testing?',
        answer: 'Validate range and azimuth spatial autocorrelation, slow-time Doppler power spectrum (wind/wave velocity spread), nonstationary land–sea boundary transitions, and extreme-tail exceedance rates across grazing angle and sea state.',
      },
      {
        prompt: 'An avian-monitoring radar team splits 10,000 spectrogram frames from one Tuesday morning recording 80/20 at random into training and test sets, reporting 95% bird-versus-rain accuracy. Critique the evaluation protocol.',
        answer: 'Adjacent frames from the same morning share background clutter, wind profile, range, and receiver calibration—leaking session cues across the split. A defensible evaluation holds out independent days, sites, weather events, and SNR regimes, and checks reliability diagrams for probability calibration.',
      },
    ],
    sources: [
      { label: 'Vol. II · Phase 08 §8.3–8.4 Clutter Statistics & Signature Limits (pp. 15–20)' },
      { label: 'Vol. II Answer Key · Phase 08 KC 8.3–8.4, Q4–Q5 & F08.04–F08.05 (pp. 6–9)' },
    ],
  },
  {
    id: 'fmcw-chirp-sequence',
    title: 'FMCW beat ranging & chirp-sequence radar',
    summary: 'Derive range from dechirped beat tones in continuous-wave linear sweeps and decouple radial velocity across fast-chirp sequences.',
    lab: 'fmcw',
    concepts: [
      {
        title: 'Linear sweeps and dechirp beat frequency',
        text: 'Frequency-modulated continuous-wave (FMCW) radar sweeps carrier frequency linearly across bandwidth B in sweep duration T_sweep (slope S = B / T_sweep) while mixing received echoes directly with a replica of the transmit chirp. For a stationary reflector at delay τ = 2R / c, mixer output is a low-frequency beat tone |f_b| ≈ Sτ = 2SR / c, yielding R = c|f_b| / (2S) and nominal resolution ΔR ≈ c / (2B) using modest ADC sample rates.',
      },
      {
        title: 'Range–Doppler coupling in a single sweep',
        text: 'When a reflector moves radially, Doppler shift f_D = 2v_r / λ adds to or subtracts from delay beat frequency (f_IF ≈ Sτ ± f_D depending on up/down slope and mixer sign convention). Consequently, one scalar beat frequency from a single chirp cannot uniquely separate target range and velocity without multi-slope waveforms or multi-chirp phase tracking.',
      },
      {
        title: 'Fast-chirp 2D FFTs and continuous-wave constraints',
        text: 'Modern automotive and industrial chirp-sequence radars transmit rapid microsecond sweeps spaced by repetition interval T_rep = T_sweep + T_idle: a fast-time FFT along each chirp resolves beat range while a slow-time FFT across chirps measures Δφ = 2πf_D T_rep for unambiguous velocity |v_r| < λ / (4T_rep). Performance is bounded by TX-to-RX self-leakage, LO phase noise on close clutter, and IF anti-alias filter cutoff.',
      },
    ],
    questions: [
      {
        prompt: 'A short-range highway traffic FMCW sensor sweeps B = 300 MHz over T_sweep = 40 μs. Find chirp slope S, nominal range resolution ΔR, and stationary beat frequency f_b for a stopped vehicle at R = 60 m.',
        answer: 'Slope S = 300 × 10⁶ Hz / (40 × 10⁻⁶ s) = 7.5 × 10¹² Hz/s (7.5 MHz/μs), and ΔR ≈ c / (2B) = 3.00 × 10⁸ / (600 × 10⁶) = 0.50 m. Stationary round-trip delay τ = 120 / 3.00 × 10⁸ = 0.40 μs produces f_b = Sτ = 7.5 × 10¹² × 0.40 × 10⁻⁶ = 3.00 MHz.',
      },
      {
        prompt: 'That sensor operates near 75 GHz (λ = 4.0 mm) with T_sweep = 40 μs followed by 10 μs synthesizer reset (T_rep = 50 μs). Compute the unaliased radial velocity span and explain what goes wrong if code uses T_sweep instead of T_rep in the slow-time velocity axis.',
        answer: 'Slow-time phase advances once per chirp start interval T_rep = 50 μs (effective chirp rate 20 kHz), giving |v_max| = λ / (4T_rep) = 0.004 / (200 × 10⁻⁶) = 20.0 m/s (±20.0 m/s). Substituting T_sweep = 40 μs mis-scales every velocity estimate by 50 / 40 = 1.25× (+25% systematic speed error).',
      },
      {
        prompt: 'Why is maximum usable range in an FMCW radar often limited by IF receiver filter bandwidth or TX phase noise before thermal-noise link budget runs out?',
        answer: 'Because beat frequency grows proportionally with distance (f_b = 2SR / c), distant targets map to high IF frequencies cut off by the anti-alias filter and ADC sample rate, while simultaneous TX leakage mixes LO phase-noise skirts across the IF band.',
      },
    ],
    sources: [
      { label: 'Vol. II · Phase 09 §9.1 FMCW & Chirp-Sequence Radar (pp. 21–22, 29–30)' },
      { label: 'Vol. II Answer Key · Phase 09 KC 9.1, Q1–Q2 & F09.01 (pp. 10–12)' },
    ],
  },
  {
    id: 'mimo-virtual-apertures',
    title: 'MIMO virtual apertures & multistatic geometry',
    summary: 'Synthesize wider angular apertures from separable transmit–receive pairs while respecting coarray spacing, calibration, and multistatic timing constraints.',
    lab: 'array',
    concepts: [
      {
        title: 'Colocated MIMO and the virtual sum coarray',
        text: 'Colocated multiple-input multiple-output (MIMO) radar radiates separable waveforms (via time, Doppler, or code division) from N_t transmit positions and records them on N_r receive positions. Under far-field narrowband conditions, two-way phase progression behaves like up to N_t · N_r virtual phase centers at sum coordinates x_virt = x_TX + x_RX—extending angular aperture without building N_t · N_r full receive chains.',
      },
      {
        title: 'Coarray gaps, coupling, and waveform separability',
        text: 'Nominal channel product N_t · N_r never guarantees N_t · N_r ideal spatial degrees of freedom. Overlapping sum positions are redundant, sparse gaps in x_virt introduce high sidelobes or grating-lobe ambiguities, and imperfect waveform orthogonality, antenna mutual coupling, or uncalibrated TX/RX phase offsets degrade angular accuracy.',
      },
      {
        title: 'Distributed multistatic delay ellipsoids',
        text: 'Widely separated multistatic transmitters and receivers view targets from distinct aspect angles, measuring bistatic path sums τ = (R_T + R_R) / c (ellipsoidal constant-delay surfaces) and diverse velocity projections. Fusing multistatic observations improves 3D observability only when station clocks, phase centers, and coordinate transforms are tightly synchronized.',
      },
    ],
    questions: [
      {
        prompt: 'Compare two colocated MIMO linear arrays using 2 transmitters and 4 receivers (RX at 0, 0.5λ, 1.0λ, 1.5λ): Design A places TX at [0, 2.0λ]; Design B places TX at [0, 3.0λ]. Describe each virtual coarray and its beam-pattern consequence.',
        answer: 'Design A yields virtual positions [0, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 3.5]λ—a contiguous 8-element uniform λ/2 virtual array with clean sidelobes. Design B yields [0, 0.5, 1.0, 1.5, 3.0, 3.5, 4.0, 4.5]λ, leaving a missing gap at 2.0λ and 2.5λ that elevates sidelobes and creates angular ambiguity despite having 8 channels.',
      },
      {
        prompt: 'In a multistatic coastal meteorology network, a transmitter and remote receiver sit on opposite sides of a bay, with R_T = 7.20 km and R_R = 4.80 km to a precipitation cell. Find propagation delay τ from transmit start and describe the constant-delay locus.',
        answer: 'Path sum R_T + R_R = 12.00 km gives τ = 12,000 / 3.00 × 10⁸ = 40.0 μs. All scatterers sharing τ = 40.0 μs lie on a 3D ellipsoid (2D ellipse on the bay surface) whose foci are the TX and RX antenna phase centers.',
      },
      {
        prompt: 'In time-division MIMO (switching 3 transmitters sequentially across chirps), what happens when observing a fast highway vehicle if slow-time motion phase is not compensated before virtual-array beamforming?',
        answer: 'Between sequential TX time slots, radial target motion adds extra Doppler phase Δφ = 2πf_D Δt_slot onto TX2 and TX3 channels, corrupting the spatial steering vector and squinting or splitting the estimated bearing unless Doppler-phase compensation is applied.',
      },
    ],
    sources: [
      { label: 'Vol. II · Phase 09 §9.2 MIMO, Multistatic & Virtual Apertures (pp. 23–24, 30)' },
      { label: 'Vol. II Answer Key · Phase 09 KC 9.2, Q3 & F09.02, F09.07 (pp. 10, 12–13)' },
    ],
  },
  {
    id: 'sar-coherent-imaging',
    title: 'Synthetic aperture radar & coherent imaging',
    summary: 'Focus fine cross-range Earth-observation imagery from coherent phase histories along a moving trajectory, accounting for motion errors, geometry, and speckle.',
    lab: 'imaging',
    concepts: [
      {
        title: 'Along-track synthetic aperture versus bandwidth range',
        text: 'Synthetic aperture radar (SAR) carries a modest antenna along an aircraft or satellite path of length L_s, coherently combining echoes across hundreds or thousands of pulses to emulate a huge along-track array. Slant-range resolution still comes from chirp bandwidth ΔR_s ≈ c / (2B), whereas focused cross-range resolution reaches δ_az ≈ L_ant / 2 in ideal broadside stripmap mode and δ_cr ≈ λR / (2L_s) in narrow-angle spotlight mode.',
      },
      {
        title: 'Sub-wavelength motion compensation and ISAR',
        text: 'While SAR relies on known platform translation past a quasi-static landscape, inverse SAR (ISAR) uses rotation of a moving vessel or astronomical body to generate cross-range angle diversity. Because two-way phase scales as Δφ = 4πΔR / λ, meter-resolution SAR still demands millimeter-fraction path tracking—uncorrected turbulence or clock drift blurs azimuth focus even when bandwidth is ample.',
      },
      {
        title: 'Ground-plane geometry, layover, shadow, and speckle',
        text: 'SAR maps energy by slant delay and Doppler rather than camera angles: ground-range resolution stretches by sin θ_i with incidence angle, steep mountain slopes tilt toward the sensor (foreshortening and layover), and occluded valleys cast dark radar shadows. Rough surfaces within each pixel interfere coherently to create granular speckle; incoherent multi-looking smooths speckle at a direct tradeoff in spatial resolution.',
      },
    ],
    questions: [
      {
        prompt: 'An airborne Earth-science SAR operates at X-band (λ = 3.0 cm) with B = 200 MHz bandwidth at incidence angle θ_i = 45°. Compute slant-range resolution ΔR_s, ground-range resolution ΔR_g, and the two-way phase error caused by an uncompensated 3.75 mm wind-gust trajectory offset.',
        answer: 'ΔR_s ≈ c / (2B) = 3.00 × 10⁸ / (400 × 10⁶) = 0.75 m, projecting to ΔR_g = 0.75 / sin(45°) ≈ 1.06 m on flat ground. A 3.75 mm line-of-sight path error causes Δφ = 4π(0.00375) / 0.03 = π / 2 rad (90°)—right at the classic quadratic phase-error limit where azimuth mainlobes visibly broaden and defocus.',
      },
      {
        prompt: 'A satellite SAR flood map shows bright mountain peaks displaced ahead of their bases and textured graininess across calm agricultural fields. Name both effects and explain why SAR imagery is not an optical photograph.',
        answer: 'Peaks closer in slant range than their bases map ahead of them (layover/foreshortening), while coherent constructive/destructive summation of sub-pixel scatterers produces multiplicative speckle—both governed by microwave slant delay, wavelength roughness, and surface dielectric moisture rather than sunlight reflection.',
      },
      {
        prompt: 'What physical distinction separates digital beamforming (DBF) on an array from synthetic aperture radar (SAR) imaging?',
        answer: 'DBF weights simultaneous complex samples captured across multiple physical antenna elements at one instant to steer or shape beams, whereas SAR coherently integrates sequential echoes recorded by a moving antenna across an extended trajectory over time.',
      },
    ],
    sources: [
      { label: 'Vol. II · Phase 09 §9.3 SAR, ISAR & Coherent Imaging (pp. 24–26, 29–30)' },
      { label: 'Vol. II Answer Key · Phase 09 KC 9.3, Q4 & F09.03–F09.04 (pp. 10, 12–13)' },
    ],
  },
  {
    id: 'digital-beamforming-adaptive',
    title: 'Digital beamforming & adaptive sensing',
    summary: 'Combine per-element digital channels for simultaneous beams and interference nulls, and benchmark resource-constrained adaptive schedules fairly.',
    lab: 'array',
    concepts: [
      {
        title: 'Element-level digital beamforming flexibility',
        text: 'Digitizing every array element or subarray preserves spatial I/Q snapshots in memory, allowing one radar dwell to form multiple simultaneous receive beams across a wide sector, apply custom sidelobe tapers per beam, and monitor per-channel calibration health—trading off high ADC, optical-transport, and DSP power budgets.',
      },
      {
        title: 'Spatial nulling and degree-of-freedom tradeoffs',
        text: 'Adaptive weight vectors can place deep directional nulls toward strong external radio sources, but an M-element array has only M − 1 independent spatial degrees of freedom. Steering a null near boresight distorts the mainlobe, reduces target gain, and can elevate sidelobes elsewhere; uncalibrated element gain/phase errors misplace the null in practice.',
      },
      {
        title: 'Adaptive dwell scheduling and fixed-policy baselines',
        text: 'Closed-loop (cognitive/adaptive) sensing adjusts revisit, dwell length, or waveform bandwidth based on live scene uncertainty—for example dwelling longer on developing severe-weather vortices. Because an adaptive loop can starve unvisited sectors or game narrow metrics, fair evaluation requires benchmarking against a fixed-policy baseline under identical total time, power, thermal, and spectrum limits.',
      },
    ],
    questions: [
      {
        prompt: 'An 8-element digital coastal array steers a receive beam to 0° broadside while placing an adaptive spatial null on a strong co-channel marine beacon at +6°. Why can buoy SNR at 0° drop even though the beacon is suppressed?',
        answer: 'Because +6° lies inside or near the 8-element mainlobe, forcing zero response at +6° constrains the weight vector away from matched broadside phasing—reducing peak 0° gain, squinting the mainbeam peak, and raising distant sidelobes.',
      },
      {
        prompt: 'A research team claims their adaptive storm-tracking scheduler improves tornado-vortex velocity RMSE by 30%, tested only on the single storm cell selected by the scheduler. What is missing from their benchmark?',
        answer: 'Evaluating only the favored cell ignores selection bias and sector starvation: extra dwell spent on one cell steals scan time from the rest of the horizon, potentially delaying detection of newly forming cells. Compare against a fixed-scan baseline across multi-cell scenarios under equal frame-time and power budgets.',
      },
      {
        prompt: 'Give two hard operational constraints that must bound any automated waveform or dwell-adaptation controller on a civil radar.',
        answer: 'Regulatory spectrum/bandwidth masks (allocated frequency edges and EIRP limits) and hardware thermal/duty-cycle ceilings—alongside mandatory minimum full-sector safety revisit intervals and valid calibration bounds.',
      },
    ],
    sources: [
      { label: 'Vol. II · Phase 09 §9.4 Digital Beamforming & Adaptive Sensing (pp. 26–28, 30)' },
      { label: 'Vol. II Answer Key · Phase 09 KC 9.4, Q5 & F09.05–F09.06 (pp. 11–13)' },
    ],
  },
  // Title-level military/EW exclusion (audit integration, docs/source-audit.md §6.2):
  // Volume II "PHASE 10 | Electronic Warfare and Interference Resilience" (pp. 31–40; Key pp. 14–17), including
  // F10.01 ("Electronic attack, interference, and countermeasures") and F10.04 ("Masking and burn-through intuition"),
  // is excluded for all electronic warfare, jamming, deception, and countermeasure material. Lesson below covers
  // strictly civilian RF spectrum coexistence, unintentional interference physics, and sensor assurance (§10.1–10.4).
  {
    id: 'rf-coexistence-assurance',
    title: 'Civilian RF coexistence, SINR & sensor assurance',
    summary: 'Diagnose unintentional radio interference from antenna to tracker, coordinate shared spectrum cleanly, and report degraded sensor state truthfully.',
    lab: 'detection',
    concepts: [
      {
        title: 'Unintentional interference and receiver SINR',
        text: 'Civilian radars share crowded bands with neighboring automotive chirps, 5 GHz wireless links near C-band weather radars, harbor vessels, and co-site electronics. For uncorrelated interference power P_i and thermal noise P_n at a defined reference plane, effective signal-to-interference-plus-noise ratio is SINR = P_s / (P_n + P_i) in linear units—while strong bursts can also compress front-end amplifiers before the ADC.',
      },
      {
        title: 'How interference propagates through CFAR and tracking',
        text: 'Elevated energy in CFAR reference cells inflates local thresholds and masks real precipitation or traffic echoes, whereas transient cross-chirp spikes trigger false plots that fragment tracks or induce coasting. Because PPI streaks or ghost tracks can equally stem from multipath, clock faults, or ADC clipping, diagnosis requires raw I/Q snapshots, saturation counters, and spectrum telemetry.',
      },
      {
        title: 'Coexistence controls and graceful degradation',
        text: 'Every mitigation carries a physical tradeoff: tighter preselection filters add insertion loss, gain back-off costs weak-echo sensitivity, and frequency notches widen range sidelobes. All bench injection tests belong inside shielded/licensed setups, and operational availability A = T_valid / T_required counts only intervals meeting declared data-validity contracts.',
      },
      {
        title: 'End-to-end provenance and degraded-mode honesty',
        text: 'Trusted sensing spans RF health, monotonic clock checks, versioned calibration hashes, and operator display rules. When interference or transport faults corrupt a dwell, safe software quarantines bad bins and displays explicit degraded/coasting warnings with last-valid timestamps rather than silently interpolating live-looking tracks.',
      },
    ],
    questions: [
      {
        prompt: 'At a highway intersection, a 77 GHz safety radar measures desired pedestrian echo power P_s = 15, thermal noise P_n = 1, and uncorrelated cross-traffic radar interference P_i = 4 in matched linear units. Compute clean SNR and interfered SINR in dB.',
        answer: 'Clean SNR = 15 / 1 = 15 (+11.76 dB). With uncorrelated interference, SINR = 15 / (1 + 4) = 3.0, or 10 log₁₀(3.0) = +4.77 dB—nearly a 7 dB loss in detection margin.',
      },
      {
        prompt: 'During nearby wireless emissions, a weather radar’s raw detection count stays high in some sectors while real rain cells vanish in adjacent range gates. Explain the CFAR mechanism and list three telemetry checks to confirm RF ingress versus a DSP bug.',
        answer: 'Localized interference entering CA-CFAR training cells raises α M̂ above neighboring moderate rain echoes (masking), while sharp interference peaks in the CUT exceed threshold elsewhere. Check front-end LNA/ADC clipping counters, raw pre-FFT I/Q spectra during quiet listen intervals, and processing/calibration configuration hashes.',
      },
      {
        prompt: 'If severe co-channel interference invalidates 30 s of dwells during a 10-minute (600 s) harbor watch, compute valid output availability and state how existing vessel tracks must be displayed during that 30 s.',
        answer: 'Availability A = (600 − 30) / 600 = 570 / 600 = 95.0%. During the 30 s invalid window, tracks must not receive fabricated hits; they must display explicit coasting/degraded badges, time elapsed since last valid observation, and growing uncertainty ellipses.',
      },
    ],
    sources: [
      { label: 'Vol. II · Phase 10 §10.1–10.4 Civilian RF Coexistence & Assurance (pp. 32–39)' },
      { label: 'Vol. II Answer Key · Phase 10 Civilian Diagnostics & Assurance Solutions (pp. 14–17)' },
    ],
  },
  {
    id: 'software-contracts-realtime',
    title: 'Typed radar contracts & real-time latency',
    summary: 'Separate samples, detections, tracks, and truth with explicit versioned schemas while budgeting multi-hundred-MB/s throughput and p99 latency.',
    lab: 'pipeline',
    concepts: [
      {
        title: 'Semantic pipeline boundaries and typed schemas',
        text: 'Production radar software enforces strict type boundaries: SampleBlock (calibrated complex I/Q + t₀ + f_s), Detection (polar estimate + t_meas + R_meas), TrackState (Cartesian state + t_state + t_last_obs + P_state + lifecycle), and TruthRecord (simulator/survey oracle, strictly isolated). Every boundary validates schema version, units, coordinate frame, and positive-semidefinite covariances.',
      },
      {
        title: 'Sustained I/Q throughput and bounded backpressure',
        text: 'Multi-channel digitizers generate raw payload rates R_bytes = f_s · N_ch · B_sample that easily reach hundreds of megabytes per second before headers. Bounded ring buffers, explicit drop counters, and decimated summary streams ensure a slow browser UI or disk logger never stalls real-time RF acquisition.',
      },
      {
        title: 'CPI windows, timestamp age, and p99 tail deadlines',
        text: 'End-to-end latency sums CPI collection window N / PRF, DSP compute, queue wait, network transport, and UI rendering—distinct from revisit interval and timestamp data age. Because garbage-collection pauses, GPU transfers, or dense clutter spikes inflate tail times, real-time budgets are verified at the 99th percentile (p99) rather than median throughput, with explicit policies when a pulse drops mid-CPI.',
      },
    ],
    questions: [
      {
        prompt: 'An 8-channel polarimetric array digitizes complex baseband at 25 MS/s per channel using 4 bytes per complex sample (16-bit I, 16-bit Q). Compute raw byte rate and find how fast a 1.6 GB buffer overflows if downstream DSP sustains only 600 MB/s.',
        answer: 'Raw rate is 8 × 25 × 10⁶ × 4 = 800 MB/s (decimal megabytes/s) before framing overhead. A 600 MB/s consumer falls behind by 200 MB/s, filling a 1,600 MB buffer in 8.0 s unless backpressure shedding or hardware pre-compression is designed in.',
      },
      {
        prompt: 'A Doppler stage collects N = 64 pulses at PRF = 2,000 Hz, followed by 10 ms DSP, 7 ms network queueing, and 11 ms track/UI rendering. Compute total latency from the first pulse of the CPI to screen render, and compare with data age if stamped at mid-dwell.',
        answer: 'CPI collection takes 64 / 2,000 = 32.0 ms, giving 32.0 + 10 + 7 + 11 = 60.0 ms from first pulse to pixels (28.0 ms post-dwell processing latency, or 16.0 + 28.0 = 44.0 ms age relative to a mid-dwell timestamp).',
      },
      {
        prompt: 'Why is queue item count alone a poor real-time health metric compared with packet measurement age, and what must happen if 2 pulses drop inside a 64-pulse coherent CPI?',
        answer: 'Even a 1-item queue can hold a multi-second-old packet if an upstream producer stalled or clocks drifted. Missing pulses inside a CPI break uniform FFT phase spacing and must be explicitly gap-marked (inhibiting standard coherent output or invoking a validated gap-aware estimator with lowered quality), never silently concatenated.',
      },
    ],
    sources: [
      { label: 'Vol. II · Phase 11 §11.1–11.2 Data Contracts & Real-Time Scheduling (pp. 41–45, 49–50)' },
      { label: 'Vol. II Answer Key · Phase 11 KC 11.1–11.2, Q1–Q3 & F11.01–F11.03 (pp. 18, 20–21)' },
    ],
  },
  {
    id: 'pipeline-testing-hmi',
    title: 'Deterministic replay, testing & operator displays',
    summary: 'Catch physics and software defects with independent reference vectors and archive replay, and design operator interfaces that communicate age and uncertainty.',
    lab: 'scopes',
    concepts: [
      {
        title: 'The radar software verification pyramid',
        text: 'Reliable pipelines combine unit tests of analytic invariants (doubling delay doubles R; two-way rain loss doubles one-way dB), independent reference implementations (catching shared formula bugs), deterministic golden-data archive replays, and non-RF adversarial inputs such as NaNs, clock rollovers, out-of-order packets, ADC clipping, and unknown coordinate frames.',
      },
      {
        title: 'Visualizing uncertainty, track age, and bearing frames',
        text: 'Trustworthy operator displays visually separate raw plots, tentative tracks, confirmed tracks, coasting predictions, and stale/faulted sources using redundant shape, dash, and color cues, 95% covariance ellipses, and numeric precision matched to real uncertainty. Azimuth labels must always state true north, magnetic north, or platform heading.',
      },
      {
        title: 'Command-acknowledgment lifecycles and fault quarantine',
        text: 'Clicking a UI waveform or gain control expresses requested intent—not applied hardware state—until the transceiver acknowledges the command and stamps subsequent sample blocks with the new configuration epoch. Packets arriving with corrupted schemas or missing reference frames must be quarantined before corrupting active tracks.',
      },
    ],
    questions: [
      {
        prompt: 'Design a golden-data unit test that immediately catches a developer confusing Hz with rad/s (a 2π error) or m/s with knots in a monostatic Doppler velocity estimator.',
        answer: 'Inject a deterministic complex tone advancing by Δφ = +π / 2 rad per pulse at PRF = 1,200 Hz (f_D = +300 Hz) and λ = 0.05 m, asserting v_r = +7.50 m/s ± 10⁻⁶ m/s with explicit unit metadata "m/s" at the module boundary via an independent formula check.',
      },
      {
        prompt: 'A ferry enters a narrow bridge shadow and misses three consecutive 2 s radar scans. How must the harbor operator display present that track at t + 6 s?',
        answer: 'Switch the track symbol and vector to coasting/predicted styling (e.g., dashed outline), display "last observed: 6.0 s ago," draw the expanded 95% position uncertainty ellipse propagated by FP Fᵀ + Q, and never log the predicted point as a fresh measurement.',
      },
      {
        prompt: 'What is the safest software policy when a remote gap-filler radar begins streaming Detection messages whose coordinate-frame ID is unrecognized?',
        answer: 'Quarantine the incoming detections immediately, block them from fusing into or initiating multi-sensor tracks, raise a visible schema/configuration alarm for operators, and archive raw frames so they can be replayed once the transform definition is restored.',
      },
    ],
    sources: [
      { label: 'Vol. II · Phase 11 §11.3–11.4 Verification, Replay & Human Factors (pp. 45–50)' },
      { label: 'Vol. II Answer Key · Phase 11 KC 11.3–11.4, Q4–Q5 & F11.04–F11.06 (pp. 18–21)' },
    ],
  },
  {
    id: 'requirements-trade-budgets',
    title: 'Verifiable requirements & SWaP trade budgets',
    summary: 'Write falsifiable sensing requirements with explicit target and clutter envelopes, apply fourth-root dB scaling, and screen hard SWaP limits before ranking utility.',
    lab: 'range',
    concepts: [
      {
        title: 'Falsifiable requirements and traceability matrices',
        text: 'Phrases like "detect small boats at long range" cannot pass or fail a test. A verifiable requirement states operating mode, target RCS/fluctuation model, range/sector envelope, clutter/weather regime, cell-level P_FA alongside post-tracker false-track rate, minimum P_D with statistical confidence, end-to-end latency, and the verification method linking requirement → subsystem allocation → test evidence.',
      },
      {
        title: 'Logarithmic fourth-root trades across domains',
        text: 'In thermal-noise-limited monostatic operation where R⁴ scales with net link-budget factor K, decibel improvements scale ideal maximum range by 10^(ΔdB / 40): +4 dB yields 1.259× (+25.9%) range and +10 dB yields 1.778× (+77.8%). Every knob couples across domains—wider bandwidth sharpens c / (2B) while stressing ADC rate, narrower beams boost gain while lengthening sequential revisit, and longer CPIs aid Doppler resolution while adding latency.',
      },
      {
        title: 'Hard feasibility gates versus soft weighted scores',
        text: 'Engineering trade studies track RF link margin (dB), deadline latency (ms), electrical power (W), thermal dissipation, mass (kg), and cost in separate unit-pure ledgers without double-counting gains. Non-negotiable hard constraints (safety, spectrum mask, solar power ceiling, latency deadline) screen out infeasible designs before soft weighted utility ranks surviving candidates.',
      },
    ],
    questions: [
      {
        prompt: 'Upgrading an offshore meteorological buoy radar trims feed losses by 1.5 dB and increases antenna gain by 2.5 dB on transmit and 2.5 dB on receive (+6.5 dB total loop improvement). By what factor does ideal thermal-limited R_max increase?',
        answer: 'Using R_max2 / R_max1 = 10^(ΔdB / 40) = 10^(6.5 / 40) = 10^0.1625 ≈ 1.454× (+45.4% ideal range), valid only while propagation remains free-space thermal-limited rather than horizon- or clutter-limited.',
      },
      {
        prompt: 'An aviation surface-radar sector contains 350 beam cells scanned sequentially with 8 ms dwell and 2 ms switching overhead per cell. Compute frame revisit time, and state one trade if engineers double dwell to 16 ms for +3 dB integration gain.',
        answer: 'Baseline scan time is 350 × (8 + 2) ms = 3,500 ms = 3.50 s. Doubling dwell to 16 ms raises scan time to 350 × 18 ms = 6.30 s, violating a 4.0 s runway-safety update requirement unless parallel digital receive beams or a narrower high-priority sector are used.',
      },
      {
        prompt: 'Why can a candidate radar design achieve the highest weighted utility score in a spreadsheet yet still be rejected immediately at Preliminary Design Review?',
        answer: 'Weighted linear utility sums cannot compensate for violating a hard constraint—such as exceeding tower wind-load mass, tripping prime-power thermal limits, violating licensed RF bandwidth, or missing a safety-critical track latency ceiling.',
      },
    ],
    sources: [
      { label: 'Vol. II · Phase 12 §12.1–12.2 Requirements, Trade Studies & Budgets (pp. 51–55, 58–60)' },
      { label: 'Vol. II Answer Key · Phase 12 KC 12.1–12.2, Q1–Q3 & F12.01–F12.03, F12.06 (pp. 22, 24–25)' },
    ],
  },
  {
    id: 'interfaces-lifecycle-safety',
    title: 'System interfaces, verification & RF safety',
    summary: 'Define clean RF reference planes and hardware/software control boundaries, climb a realistic verification ladder, and govern calibration, substitutions, and RF safety.',
    lab: 'pipeline',
    concepts: [
      {
        title: 'RF reference planes and separated control/timing buses',
        text: 'Pinning link and noise budgets to an explicit physical reference plane (such as the antenna port) prevents double-counted losses across RF and DSP teams. Clean architectures separate high-rate sample data, mode/command authority, and shared clock/calibration/health buses—tagging every packet with configuration epoch so mid-scan waveform switches never corrupt a coherent CPI.',
      },
      {
        title: 'The progressive system verification ladder',
        text: 'High-fidelity simulation verifies mathematical logic but cannot certify unmodeled radome reflections, amplifier spurs, thermal drift, or local clutter. Credible acceptance climbs from unit/Monte Carlo tests to calibrated bench injection, environmental chamber qualification, and multi-condition field trials matched to each requirement’s statistical population.',
      },
      {
        title: 'Configuration baselines, part substitutions, and RF safety',
        text: 'Long-lived weather, marine, and aviation radars maintain versioned baselines of schematics, antenna patterns, calibration tables, firmware hashes, and hazard controls (radiation exclusion interlocks, rotary-joint safety stops, spectrum licenses). Even a "drop-in" amplifier replacement demands impact analysis for noise figure, phase stability, compression, and recalibration, and design-review risks close only on measured data.',
      },
    ],
    questions: [
      {
        prompt: 'A single master rubidium/OCXO timing module drives waveform triggers, mixers, and ADCs across an airport radar. Identify the architectural risk if it drifts or unlocks, and name two mitigations.',
        answer: 'A shared reference clock is a single point of failure: frequency unlock corrupts slow-time Doppler coherence, biases range timing, and skews track timestamps simultaneously. Mitigate with continuous PLL lock/holdover telemetry, redundant GNSS-disciplined cross-checks, and automatic quarantine of unlocked epochs.',
      },
      {
        prompt: 'Why cannot a single clear-weather test pass against a towed metal calibration sphere verify a requirement of "P_D ≥ 0.90 on small wooden boats in Sea State 3"?',
        answer: 'One cooperative sphere pass in calm air verifies boresight pointing and free-space link arithmetic, but provides zero statistical sample size for fluctuating wooden-hull RCS, sea-clutter tails, multipath lobing, or rain attenuation.',
      },
      {
        prompt: 'What concrete evidence is required to close an open CDR action item on phased-array beam-pointing drift across −20 °C to +50 °C outdoor operation?',
        answer: 'Before-and-after calibrated chamber or far-field beacon measurements across the full specified temperature range, frequency band, and scan angles—reporting pointing bias, sidelobe growth, drift intervals, and updated calibration LUT uncertainty—rather than a slide-deck assertion.',
      },
    ],
    sources: [
      { label: 'Vol. II · Phase 12 §12.3–12.4 Architecture, Interfaces, Lifecycle & Safety (pp. 55–60)' },
      { label: 'Vol. II Answer Key · Phase 12 KC 12.3–12.4, Q4–Q5 & F12.04–F12.05 (pp. 22–25)' },
    ],
  },
  {
    id: 'echo-synthesis-monte-carlo',
    title: 'Coherent echo synthesis & rare-event Monte Carlo',
    summary: 'Synthesize multi-scatterer complex echoes with strict oracle-truth isolation and size Monte Carlo experiments honestly for rare false-alarm bounds.',
    lab: 'evidence',
    concepts: [
      {
        title: 'Coherent baseband echo synthesis',
        text: 'A physically grounded radar digital twin sums complex delayed and phase-shifted returns before adding receiver noise: s_rx(t) = ∑ a_i s_tx(t − 2R_i(t)/c) exp(−j4πR_i(t)/λ) + n(t). Retaining the carrier phase factor −4πR_i / λ captures Doppler evolution, array steering, and coherent multi-scatterer cross-terms that power-only addition destroys.',
      },
      {
        title: 'Strict isolation of simulator oracle truth',
        text: 'Synthetic experiments generate ground-truth trajectories, RCS states, and object IDs alongside noisy simulated sensor measurements. Oracle truth taps directly to the post-run scoring engine—never into CFAR, gating, or Kalman code—and every tier is checked against deterministic invariants (zero targets → noise-only floor; +Δτ → +cΔτ/2 range; 2R → −12.04 dB echo power).',
      },
      {
        title: 'Rare-event sample sizes and conditional reporting',
        text: 'Fixed seeds lock down deterministic regression tests, whereas performance estimation requires independent seeds across diverse scene geometries. By the one-sided 95% rule of three (p_95 ≈ 3 / n for zero observed events), certifying P_FA ≤ 10⁻⁶ by direct counting takes ≥ 3 × 10⁶ independent H₀ trials, and target P_D must be broken out by low-RCS/high-clutter corners rather than hidden in one easy average.',
      },
    ],
    questions: [
      {
        prompt: 'In an X-band (λ = 3.0 cm) coherent simulator, a buoy sits at R = 15.00000 km and heaves radially by +7.5 mm (λ / 4) between two pulses. Compute nominal round-trip delay τ and the inter-pulse two-way carrier phase shift.',
        answer: 'Nominal delay is τ = 2(15,000 m) / (3.00 × 10⁸ m/s) = 100.0 μs. Moving +7.5 mm changes delay by only +50 ps, yet rotates two-way carrier phase by Δφ = −4π(0.0075 m) / 0.03 m = −π rad (−180°)—driving full Doppler sensitivity and multi-scatterer fading.',
      },
      {
        prompt: 'A noise-only Monte Carlo run evaluates 2,000,000 truly independent cells and records zero false alarms. What approximate one-sided 95% upper bound on P_FA does this establish, and can it certify a P_FA ≤ 10⁻⁷ spec?',
        answer: 'Using p_95 ≈ 3 / n = 3 / (2 × 10⁶) = 1.5 × 10⁻⁶. While consistent with a ~2 × 10⁻⁶ requirement, it is 15× too coarse to certify P_FA ≤ 10⁻⁷ without 30+ million independent trials or a mathematically validated rare-event tail estimator.',
      },
      {
        prompt: 'A simulator blends 950 easy short-range cargo-ship trials (P_D = 99.8%) with 50 low-RCS kayak trials near a clutter edge (P_D = 36.0%) and reports "overall P_D = 96.6% ≥ 90% pass." Critique this report.',
        answer: 'Pooling easy and safety-critical corner regimes hides a catastrophic 36% detection rate on small craft in clutter; acceptance metrics must be stratified conditionally across target class, range, aspect, and clutter envelope.',
      },
    ],
    sources: [
      { label: 'Vol. II · Phase 13 §13.1–13.2 Coherent Echo Synthesis & Monte Carlo (pp. 61–65, 68–69)' },
      { label: 'Vol. II Answer Key · Phase 13 KC 13.1–13.2, Q1–Q2 & F13.01–F13.03, F13.06 (pp. 26–29)' },
    ],
  },
  {
    id: 'uncertainty-discrepancy-hil',
    title: 'Sensitivity, model discrepancy & HIL validation',
    summary: 'Separate random noise from epistemic parameter uncertainty and structural model discrepancy, prioritize field measurements, and validate with replay and HIL.',
    lab: 'evidence',
    concepts: [
      {
        title: 'Aleatory, epistemic, and structural discrepancy budgets',
        text: 'Total prediction uncertainty comprises aleatory randomness (irreducible thermal noise and wave fluctuations across trials), epistemic uncertainty (imprecisely known RCS priors, rain rates, or calibration constants), and structural model discrepancy (omitted physics like ducting or amplifier saturation). Running more Monte Carlo seeds shrinks only aleatory error bars, leaving epistemic and structural biases untouched.',
      },
      {
        title: 'Sensitivity elasticities and measurement investment',
        text: 'In free-space thermal-limited models, ∂ ln R_max / ∂ ln σ = 1/4 means an 81-fold RCS change shifts ideal range by 3×, whereas a +40% RCS tweak shifts range by only 1.4^(1/4) − 1 ≈ +8.8%. Tornado sensitivity sweeps cross-multiply parameter uncertainty with output leverage to target expensive field calibration where it reduces total risk most.',
      },
      {
        title: 'Layered credibility: replay, bench cables, and HIL',
        text: 'Verification confirms code matches equations; validation confirms models match reality within a stated domain. Recorded field I/Q replay exposes real clutter anomalies, calibrated bench delay lines isolate fixed timing/gain offsets, and shielded hardware-in-the-loop (HIL) injection tests real RF saturation, clocks, and bus deadlines before open-air trials.',
      },
    ],
    questions: [
      {
        prompt: 'If a navigational reflector upgrade increases buoy RCS from 0.5 m² to 40.5 m² (81×) under free-space thermal-noise-limited conditions, by what factor does ideal R_max grow—and what environmental condition could nullify that gain?',
        answer: 'Ideal R_max scales by 81^(1/4) = 3.0×. However, if geometric Earth curvature/terrain masks the buoy beyond the radar horizon—or if heavy local sea clutter dominates thermal noise at the buoy’s range—raising RCS may yield far less range extension.',
      },
      {
        prompt: 'A digital twin passes all noiseless unit tests to 10⁻¹² precision, yet a calibrated bench fiber-optic delay loop consistently measures +9.0 m beyond the injected cable delay. Diagnose the discrepancy and state what NOT to do.',
        answer: 'The +9.0 m offset corresponds to ~60 ns of uncalibrated internal hardware/filter delay between the chosen TX/RX reference plane and ADC time-zero. Measure, document, and calibrate that delay constant across modes—never fudge truth tables or hide the offset inside ad-hoc code tweaks.',
      },
      {
        prompt: 'Why can neither pure software Monte Carlo nor recorded I/Q software replay alone validate how a newly selected LNA behaves when a tugboat passes 150 m from the antenna?',
        answer: 'Software Monte Carlo uses idealized models and recorded archives come from older hardware; verifying analog compression, intermodulation, and limiter recovery on the new LNA requires calibrated bench RF injection or hardware-in-the-loop testing.',
      },
    ],
    sources: [
      { label: 'Vol. II · Phase 13 §13.3–13.4 Sensitivity, Discrepancy & HIL Validation (pp. 65–70)' },
      { label: 'Vol. II Answer Key · Phase 13 KC 13.3–13.4, Q3–Q5 & F13.02, F13.04–F13.05 (pp. 26–29)' },
    ],
  },
  {
    id: 'research-claims-reproduction',
    title: 'Radar research claims & numerical reproduction',
    summary: 'Dissect published radar papers into testable claim ledgers, distinguish theoretical from experimental evidence, and reproduce independent baselines first.',
    lab: 'evidence',
    concepts: [
      {
        title: 'Auditing a research claim ledger',
        text: 'Before trusting a headline ROC or tracking plot, record its claim ledger: exact baseline comparator, P_D/P_FA operating point, pre- versus post-integration SNR convention, target fluctuation and clutter laws, train/test split isolation, confidence intervals, and compute cost. Always separate absolute percentage-point change (0.50 → 0.58 is +8 pp) from relative percent change (+16%).',
      },
      {
        title: 'Theoretical, simulated, and experimental tiers',
        text: 'Closed-form derivations prove behavior under exact mathematical axioms (such as iid AWGN), Monte Carlo runs test synthetic clutter models, and calibrated field campaigns with independent truth test one real instrument and site. Promoting a synthetic curve into an "operational guarantee" is a category error.',
      },
      {
        title: 'Baseline-first numerical reproduction',
        text: 'Credible replication starts by coding a simple independent baseline (e.g., textbook matched filter + CA-CFAR) and verifying agreement with analytical curves on fixed seeds—exposing hidden differences in FFT scaling, window ENBW, guard-cell width, or under-sampled tail counts before evaluating the novel method.',
      },
    ],
    questions: [
      {
        prompt: 'A paper claims "15% higher detection probability at P_FA = 10⁻⁵" using 25,000 simulated noise-only cells without importance sampling. Identify both the reporting ambiguity and the statistical sample-size flaw.',
        answer: 'First, "15% higher" fails to distinguish +15 percentage points (e.g., 0.70 → 0.85) from +15% relative (0.70 → 0.805) and omits SNR/CPI parity. Second, at P_FA = 10⁻⁵, 25,000 independent H₀ trials expect only 0.25 false alarms (95% zero-alarm upper bound ~1.2 × 10⁻⁴), far too few trials to calibrate a 10⁻⁵ threshold empirically.',
      },
      {
        prompt: 'Why can two authors implement "16-cell CA-CFAR after a 64-pulse FFT" on the same I/Q dataset and obtain noticeably different ROC curves?',
        answer: 'Differences in slow-time windowing (rectangular vs. Hann ENBW), magnitude-versus-square-law power input to CFAR, number of guard cells around oversampled range peaks, edge-cell wrapping rules, or SNR reference definition shift both target sidelobes and threshold calibration.',
      },
      {
        prompt: 'When your independent code matches a paper’s closed-form AWGN equation to 0.003 in P_D but falls 6 dB short on its sea-clutter figure because sea-clutter parameters were omitted, how do you summarize reproduction?',
        answer: 'Report verified reproduction of the analytical AWGN baseline (with seed, trial count, and max discrepancy), and mark the sea-clutter claim unverified/irreproducible pending missing distribution shape and correlation parameters—never tune clutter knobs until curves visually match.',
      },
    ],
    sources: [
      { label: 'Vol. II · Phase 14 §14.1–14.2 Research Claims & Numerical Fidelity (pp. 71–74, 78–79)' },
      { label: 'Vol. II Answer Key · Phase 14 KC 14.1–14.2, Q1–Q3 & F14.01–F14.03 (pp. 30–33)' },
    ],
  },
  {
    id: 'ablations-scientific-reporting',
    title: 'Ablation studies, confidence & honest reporting',
    summary: 'Isolate algorithmic gains with paired single-factor ablations, spot leakage and class-imbalance traps, and write reviewer-ready reports with explicit bounds.',
    lab: 'evidence',
    concepts: [
      {
        title: 'Paired scenes and single-component ablations',
        text: 'Evaluating baseline and candidate algorithms on identical seeded scenes eliminates scene-to-scene difficulty variance so paired differences isolate algorithmic impact. Ablation studies remove or swap exactly one module at a time—window function, CFAR estimator, or tracker gate—while holding data splits, thresholds, and compute/latency measurements fixed.',
      },
      {
        title: 'Spotting publication failure modes',
        text: 'Common radar evaluation pitfalls include train/test leakage (sharing flights, routes, or days across splits), Gaussian thermal stand-ins for spiky urban or sea scenes, cherry-picked scans, and quoting "99% overall accuracy" on 99%-negative range–Doppler grids where predicting empty space everywhere hides zero target detections.',
      },
      {
        title: 'Traceable figure captions and professional ethics',
        text: 'Every engineering plot caption declares metric, units, dataset/scene provenance, independent sample count n, confidence-interval method, baseline, and model assumptions. Separate direct measurements from inferred hypotheses, anonymize sensitive civil field logs, and state plainly when evidence is insufficient.',
      },
    ],
    questions: [
      {
        prompt: 'A proposed neural clutter filter + OS-CFAR + multi-hypothesis tracker beats a rectangular-FFT + CA-CFAR + nearest-neighbor pipeline by +9 percentage points in track continuity. Why cannot the authors attribute that +9 pp gain to the neural filter alone, and what experiment fixes it?',
        answer: 'Three components changed simultaneously (clutter filter, CFAR variant, and tracker). Run a controlled ablation matrix on identical held-out scenes—swapping only the neural filter onto the baseline and removing only the neural filter from the full stack—while matching P_FA and reporting runtime latency.',
      },
      {
        prompt: 'In a harbor drone/bird monitor where 99,800 of every 100,000 range–Doppler cells contain only background clutter, an uncalibrated classifier scores 99.80% cell accuracy. What single check exposes whether it works?',
        answer: 'Inspect positive-class recall (P_D) and false-alarm rate per scan via the full confusion matrix: a dummy classifier that predicts "background" 100% of the time achieves 99.80% cell accuracy while missing every single target (P_D = 0%).',
      },
      {
        prompt: 'List five essential items that belong in the caption and provenance note of a detector ROC figure submitted for engineering design review.',
        answer: '1) Exact P_D and P_FA definitions (per cell vs. per scan); 2) SNR reference plane and waveform/CPI settings; 3) target RCS/fluctuation and clutter models or field dataset ID; 4) number of independent H₀ and H₁ trials with 95% confidence bands; and 5) matched baseline configuration and code/seed version.',
      },
    ],
    sources: [
      { label: 'Vol. II · Phase 14 §14.3–14.4 Statistical Credibility, Ablations & Ethics (pp. 75–79)' },
      { label: 'Vol. II Answer Key · Phase 14 KC 14.3–14.4, Q4–Q5 & F14.04–F14.05 (pp. 30–33)' },
    ],
  },
  {
    id: 'capstone-echo-chain',
    title: 'Capstone scenario, echo engine & range–Doppler chain',
    summary: 'Lock down falsifiable civilian scenario gates up front, verify end-to-end range and Doppler invariants on noiseless fixtures, and stress-test velocity aliasing.',
    lab: 'range-doppler',
    concepts: [
      {
        title: 'Pre-declared scenario contracts prevent overfitting',
        text: 'An end-to-end radar prototype starts by freezing its scenario contract before algorithm tuning: coverage sector, moving target trajectories and RCS fluctuation models, nonhomogeneous coastline/weather clutter regions, compute/latency budgets, and numerical pass/fail gates—clearly marking simulated assumptions versus unvalidated hardware realities.',
      },
      {
        title: 'Deterministic verification of the range–Doppler chain',
        text: 'Before injecting random noise, unit fixtures verify every link from delayed complex I/Q to matched-filter range bins and slow-time Doppler bins: ΔR = c / (2B), R_u = c / (2 · PRF), T_CPI = N / PRF, v_N = λ · PRF / 4, and Δv = λ · PRF / (2N). Comparing quantized bin slant range against injected truth immediately exposes group-delay or off-by-one indexing bugs.',
      },
      {
        title: 'Deliberate stress cases and replay archiving',
        text: 'Credible capstones test intentionally hard cases: targets exceeding unambiguous radial speed v_N (verifying predictable Doppler wrapping rather than silent corruption), weak craft beside bright harbor structures, and slow targets near zero-Doppler MTI notches—archiving config hashes, seeds, raw I/Q, and range–Doppler maps for deterministic replay.',
      },
    ],
    questions: [
      {
        prompt: 'For the reference 10 GHz (λ = 3.0 cm) civilian coastal capstone baseline using B = 20 MHz chirps, PRF = 2,000 Hz, and N = 64 coherent pulses, calculate ΔR, R_u, T_CPI, unambiguous speed span ±v_N, and Doppler velocity-bin spacing Δv.',
        answer: 'ΔR ≈ 3.00 × 10⁸ / (40 × 10⁶) = 7.50 m; R_u = 3.00 × 10⁸ / 4,000 = 75.0 km; T_CPI = 64 / 2,000 = 32.0 ms; ±v_N = ±(0.03 × 2,000) / 4 = ±15.0 m/s; and Δv = (0.03 × 2,000) / (2 × 64) = 0.46875 m/s (≈ 0.47 m/s per bin).',
      },
      {
        prompt: 'In that same 10 GHz, PRF = 2,000 Hz capstone system (f_D = +2v_r / λ, approaching positive), a fast pilot launch approaches radially at +20.0 m/s. Find its true Doppler frequency and its wrapped apparent radial velocity in a single-PRF slow-time FFT.',
        answer: 'True Doppler f_D = 2(+20.0) / 0.03 = +1,333.3 Hz exceeds the +1,000 Hz Nyquist boundary and aliases modulo 2,000 Hz to −666.7 Hz, appearing as an outbound speed of (−666.7 × 0.03) / 2 = −10.0 m/s unless multi-PRF unfolding or range-rate consistency flags the wrap.',
      },
      {
        prompt: 'In a noiseless fixture with f_s = 20 MHz (7.50 m sample spacing), a point target placed at exactly 12,000.0 m peaks at bin 1,604 (12,030.0 m). Identify the likely pipeline defect.',
        answer: 'A constant +30.0 m (+200 ns, or 4 samples at 20 MHz) offset points to an uncompensated matched-filter causal template length/group delay, unremoved simulated front-end filter delay, or 0/1-based bin-origin mismatch.',
      },
    ],
    sources: [
      { label: 'Vol. II · Phase 15 §15.1–15.2 Capstone Mission & Range–Doppler Chain (pp. 80–84, 87–88)' },
      { label: 'Vol. II Answer Key · Phase 15 KC 15.1–15.2, Q1, Q4 & F15.01–F15.03 (pp. 34–37)' },
    ],
  },
  {
    id: 'capstone-acceptance-review',
    title: 'Capstone detection, tracking & design review',
    summary: 'Integrate adaptive detection, crossing-target tracking, and honest UI states into an auditable acceptance package with explicit pass/hold gates and residual risks.',
    lab: 'pipeline',
    concepts: [
      {
        title: 'End-to-end detector, tracker, and HMI integration',
        text: 'Capstone evaluation benchmarks fixed known-noise thresholds against local CFAR variants across coastline clutter edges, feeds timestamped detections with realistic covariances into gated multi-target Kalman trackers tested through path crossings and missed scans, and verifies that UI displays preserve measurement timestamps and show coasting/stale uncertainty visibly.',
      },
      {
        title: 'Conjunctive acceptance gates and HOLD discipline',
        text: 'Engineering acceptance evaluates every pre-declared requirement—P_D lower confidence bound, P_FA upper confidence bound, position/velocity RMSE, ID-switch rate, p99 display age, and valid sector coverage—on consistent denominators. If five gates pass and one hard gate fails (or lacks sufficient trials), overall acceptance is HOLD pending corrective work and full re-test.',
      },
      {
        title: 'Critical design review and explicit validity limits',
        text: 'A professional design review is not a victory slideshow; it invites peers to falsify assumptions, audit negative test cases, and track residual risks with named owners. An unclassified software prototype demonstrates end-to-end quantitative fluency while stating plainly that RF hardware compression, chamber calibration, multipath, and field safety accreditation remain open.',
      },
    ],
    questions: [
      {
        prompt: 'A capstone run meets its P_D (93.0%, lower 95% CI 91.2% ≥ 90%), P_FA (2 / 100,000, upper 95% CI 7.2 × 10⁻⁵ ≤ 10⁻⁴), position RMSE (11.8 m ≤ 15 m), velocity RMSE (1.2 m/s ≤ 2 m/s), and p99 UI age (92 ms ≤ 100 ms) gates, but valid coastline coverage reaches 92% against a ≥ 95% gate. State and defend the review decision.',
        answer: 'Decision: HOLD. Hard acceptance requirements are conjunctive rather than averaged; failing the ≥ 95% coverage gate requires documenting the coastline clutter-edge loss, assigning an owner to fix the detector/clutter handling, and re-running the full seeded verification suite.',
      },
      {
        prompt: 'Why must a capstone fail system acceptance if its internal Kalman tracker meets every RMSE target while the web UI re-stamps cached track coordinates with the current wall clock during a 5 s packet outage?',
        answer: 'System correctness spans sensor-to-human interpretation: presenting 5-second-old predictions as fresh live observations conceals growing position uncertainty and violates data-provenance integrity.',
      },
      {
        prompt: 'Summarize the minimum evidence bundle required to defend an end-to-end civilian radar prototype at a final engineering review.',
        answer: '1) Requirements-to-verification traceability matrix; 2) derivations and versioned config/seed manifests; 3) noiseless delay/Doppler fixture checks; 4) seeded Monte Carlo P_D/P_FA bounds across clutter edges; 5) crossing-target RMSE, consistency, and ID-switch metrics; 6) p99 throughput/latency and stale-UI fault tests; and 7) an honest residual-risk and simulation-boundary register.',
      },
    ],
    sources: [
      { label: 'Vol. II · Phase 15 §15.3–15.4 Acceptance Evidence, Design Review & Limits (pp. 84–88)' },
      { label: 'Vol. I & II · Appendices A–C Formula Reference, Glossary & Primary Sources (pp. 89–96)' },
      { label: 'Vol. II Answer Key · Phase 15 KC 15.3–15.4, Q2–Q3, Q5 & F15.04–F15.05 (pp. 34–37)' },
    ],
  },
];

export const course = {
  foundations,
  advanced,
};

export default course;
