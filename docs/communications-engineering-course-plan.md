# Communications Engineering course plan

## Audience and scope

Course ID `communications-engineering`. The default audience is STEM professionals entering an unfamiliar discipline, including software engineers. Entry assumes ratios, powers of ten, substitution in simple equations, reading axes and counting binary states. Probability, decibels, complex coordinates and receiver concepts are taught in the course. Code is optional. Examples use SI units and international English. Scope follows the shared core of independent university materials and extends to civilian link design and evaluation. No supplied sources or interim review checkpoint were specified. Study-time estimates allow 5–6 minutes per orientation or bridge, 10–16 per technical lesson, 6 per unit assessment and 30 for the project.

A fictitious watershed station sends a 192-bit report every 60 s to a monitoring gateway. Each unit makes an explicit design decision, moving from a bit ledger to a source model, screening waveforms, protecting records, diagnosing receiver failures and deciding acceptance. All data, radio parameters and impairment fixtures are synthetic. DSP owns general transforms/filtering, RF owns propagation and hardware, Networking owns packet protocols, and Applied Cryptography owns authenticity. Course overviews have no prerequisite course links. Full treatments can be linked from the relevant lesson.

## Preparation by stage

| Skill or concept | First use | Preparation |
| --- | --- | --- |
| Ratios, units, rates | link-chain | Entry skills and from-gauge-to-gateway |
| Logarithm as exponent and ratio vs absolute power | thermal-noise-and-budget | decibel-ledger |
| Joint/conditional counts, weighted averages, base-two logs | entropy-and-information | uncertainty-before-encoding and probability-and-bits |
| Signed phase, sinusoids, Cartesian coordinates | analog-modulation and digital-keying | carrier-and-iq |
| Squared Euclidean distance, symbol energy and power | constellations | carrier-and-iq, digital-keying and bandwidth-and-capacity |
| Threshold decisions, sampled channels, delayed copies, pulse overlap and correlation | pulse-shaping-and-eyes | digital-keying, constellations and reading-a-sampled-pulse |
| Binary XOR, positions and modulo-two division | parity-checksum-crc | binary-checks |
| Parity-check vectors and state histories | convolutional-and-viterbi | hamming-block-codes, then a two-state refresher in the lesson |
| Delayed copies, dot products and phase slope | timing-and-carrier | finding-the-symbols and delay-and-correlation |
| Complex gain division and nulls | channel-estimation-and-equalisation | carrier-and-iq and delay-and-correlation |
| Integer cycles, dot products, transforms as a coordinate change | ofdm-guard-and-overhead | multiplexing-and-spreading, delay-and-correlation and tones-and-orthogonality |
| Two observations as simultaneous equations | mimo-and-adaptation | channel-estimation-and-equalisation and a two-row model in the lesson |
| Bit rate, airtime, residual packet faults and evidence | link-evaluation | link-chain, interleaving-and-retries, telemetry-and-iot |

## Sources

Inspected 2026-12-07. The independently authored coverage authorities are Gallager (MIT graduate notes), Balakrishnan, Terman and Verghese (MIT 6.02 undergraduate notes) and Tse and Viswanath (wireless textbook). Section identifiers refer to the linked editions.

- **G** Robert G. Gallager, *Principles of Digital Communication*, MIT 6.450 Fall 2006 course manuscript. [Lecture notes and front matter](https://ocw.mit.edu/courses/6-450-principles-of-digital-communications-i-fall-2006/resources/lecture-notes/). Inspected the chapter/section inventory and chapter passages on pulse-amplitude modulation, Nyquist filtering and translation from baseband to passband.
- **M** Hari Balakrishnan, Christopher Terman and George Verghese, *Introduction to EECS II: Digital Communication Systems*, MIT 6.02 Fall 2012. [Chapter and lecture inventory](https://web.mit.edu/6.02/www/f2012/handouts.shtml), [MIT OpenCourseWare lecture slides](https://ocw.mit.edu/courses/6-02-introduction-to-eecs-ii-digital-communication-systems-fall-2012/pages/lecture-slides/). The independent sequence explicitly separates parity relations, syndrome decoding, convolutional code construction and Viterbi decoding before receiver models and modulation.
- **T** David Tse and Pramod Viswanath, *Fundamentals of Wireless Communication*, Cambridge University Press, 2005. [Author-hosted chapters](https://stanford.edu/~dntse/wireless_book). Inspected chapter inventory and Ch. 4 discussion of cyclic extension, usable delay and the cost of multiple access.
- **S** Claude E. Shannon, “A Mathematical Theory of Communication”, *Bell System Technical Journal* 27 (1948), pp. 379–423, 623–656. [Paper](https://people.math.harvard.edu/~ctm/home/text/others/shannon/entropy/entropy.pdf), Part IV Theorem 17 and Part I §§6, 12; entropy, noisy-channel capacity and the white-noise limit.
- **H** Simon Haykin and Michael Moher, *An Introduction to Analog and Digital Communications*, 2nd ed., Wiley, 2007. [Publisher chapter inventory](https://bcs.wiley.com/he-bcs/Books?action=contents&bcsId=3081&itemId=0471432229), Ch. 3 §§3.2–3.3 and Ch. 4 §§4.2, 4.6 cover carrier sidebands and angle modulation. [UT Dallas EE 3350, Ch. 5 worked problem 2B.1](https://personal.utdallas.edu/~raja1/EE%203350%20Fall%2015/Lecture%20Notes/Chapter%205%20Examples.pdf#page=2) independently supports phase/frequency conversion and the Carson bandwidth estimate.
- **K** Philip Koopman and Tridib Chakravarty, “Cyclic Redundancy Code (CRC) Polynomial Selection for Embedded Networks”, DSN 2004, pp. 145–154. [Authors’ preprint](https://users.ece.cmu.edu/~koopman/roses/dsn04/koopman04_crc_poly_embedded.pdf), §§1–2; polynomial and length determine error coverage.
- **R** R. Braden, D. Borman and C. Partridge, *Computing the Internet Checksum*, RFC 1071, September 1988. [§1](https://www.rfc-editor.org/rfc/rfc1071.html#section-1); one’s-complement addition, carry and order limitations.
- **L** Robert G. Gallager, “Low-Density Parity-Check Codes”, *IRE Transactions on Information Theory* 8(1), 1962, pp. 21–28. [Paper](https://luca-giuzzi.unibs.it/Research/Coding/Files/Gallager.pdf), pp. 21–22; sparse check matrix construction.
- **A** Erdal Arıkan, “Channel Polarization”, *IEEE Transactions on Information Theory* 55(7), 2009, pp. 3051–3073. [Author preprint](https://arxiv.org/abs/0807.3917), §I; combining/splitting and frozen positions.
- **B** BIPM, *SI Defining Constants*, [table](https://www.bipm.org/en/measurement-units/si-defining-constants). Exact vacuum speed of light and Boltzmann constant.

### Version-sensitive standards inventory

| Pinned item, inspected evidence | What the course uses |
| --- | --- |
| ITU-R P.525-5 (11/2024), [Recommendation, Annex §2.3](https://www.itu.int/dms_pubrec/itu-r/rec/p/R-REC-P.525-5-202411-I%21%21PDF-E.pdf) | Free-space basic transmission loss. No arbitrary path service prediction. |
| 3GPP TS 38.211 v18.3.0 / ETSI TS 138 211 (08/2024), [§§4, 5.1, 5.3.1](https://www.etsi.org/deliver/etsi_ts/138200_138299/138211/18.03.00_60/ts_138211v180300p.pdf) | New Radio resource grid, modulation, OFDM example. |
| 3GPP TS 38.212 v18.3.0 / ETSI TS 138 212 (08/2024), [Tables 5.3-1 and 5.3-2, §§6.2, 7.2–7.3](https://www.etsi.org/deliver/etsi_ts/138200_138299/138212/18.03.00_60/ts_138212v180300p.pdf) | LDPC for UL-SCH and DL-SCH transport channels and polar coding for downlink control information. |
| IEEE Std 802.11-2024, [base revision record](https://standards.ieee.org/ieee/802.11/10548/) and [historical 802.11ax-2021 amendment](https://standards.ieee.org/ieee/802.11ax/7180/) | Official records inspected. The 2024 revision incorporates the high-efficiency WLAN amendment. Its complete normative text was identified for further study. |
| CCSDS 131.0-B-6 (04/2026, EC1 06/2026), [Blue Book §§4–5, 8–9](https://ccsds.org/view/bluebooks/entry/4803/). [Historical Issue 5](https://ccsds.org/Pubs/131x0b5.pdf), §§3–4, 7, 9 | Both PDFs inspected. Issue 6 adds transfer frame slicing and updates synchronisation conventions. The Reed–Solomon examples use the profiles retained in Issue 6. |
| ITU-T G.9807.1 [base edition (02/2023), Annex B §§B.9 and B.11](https://www.itu.int/rec/T-REC-G.9807.1-202302-I/en) and [Amd. 1 (05/2025)](https://www.itu.int/epublications/publication/itu-t-g-9807-1-2023-amd-1-2025-05) | XGS-PON nominal physical-layer line rate and burst overhead as a fibre example. |
| LoRa Alliance TS001-1.0.4, [publication and specification](https://lora-alliance.org/resource_hub/ts001-1-0-4-lorawan-l2-1-0-4-specification/) | Identifies the separate link-layer specification. No regional channels, power, availability or limits inferred from it. |
| Candidates only: full IEEE Std 802.11-2024 clause inventory, IEEE 802.11be amendment, LoRaWAN regional parameters, as-deployed operator profiles, DVB-S2X | No normative claims. Inspect editions and clauses if later depth requires them. |

## Coverage map

Each row accounts for a chapter or a contiguous topic group in the inspected inventories. Supplementary derivations follow the same disposition as their chapter unless named separately.

| Topic | Reference | Destination |
| --- | --- | --- |
| Communications abstraction and system framing | G 1; M 1, 4; T 1 | `link-chain`, `noise-and-bandwidth` |
| Entropy, optimal codes and limits of source coding | G 2; M 2–3; T App. B | `entropy-and-information`; Huffman illustration there. Universal coding, LZW and asymptotic proofs deferred. |
| Scalar and vector quantisation, distortion | G 3 | `link-chain` samples and finite resolution; coding/optimisation depth deferred |
| Source and channel waveforms, sampling, aliasing, Nyquist | G 4–5; M 10–13 | `noise-and-bandwidth`, `carrier-and-iq`, `bandwidth-and-capacity`, `reading-a-sampled-pulse`, `pulse-shaping-and-eyes` and `channel-estimation-and-equalisation`. Transform, matched-filter and waveform-space derivations deferred to DSP/maths. |
| PAM, passband and QAM, channel maps | G 6; M 14; H 3–4 | `analog-modulation`, `digital-keying`, `constellations` |
| Noise and random processes | G 7; M 9; T App. A | `noise-and-bandwidth`, `thermal-noise-and-budget`, `measuring-error`; covariance expansions deferred |
| Detection, coding and decoding | G 8 (binary antipodal error in §§8.3.1, 8.3.5); M 5–8; T 3.1–3.2, App. A | `measuring-error`, `hamming-block-codes`, `convolutional-and-viterbi` |
| Wireless models, channel uncertainty, fading, Doppler, spread | G 9; T 2, 3.3–3.5 | `delay-and-correlation`, `channel-estimation-and-equalisation`, `mimo-and-adaptation`; stochastic channel simulation and RAKE details deferred |
| Media access and reliable delivery | M 15, 19; T 4 | `multiplexing-and-spreading`, `interleaving-and-retries`, `cellular-and-wifi`; packet algorithms belong to Networking |
| Switches, network routing and failure recovery | M 16–18, L22 | Deferred to Networking, including the L22 window protocol and Little’s law. L23–24 Internet history is outside the physical-link focus. |
| White-noise capacity and fading comparisons | G §8.7; S Part IV; T 5 | `bandwidth-and-capacity`, `mimo-and-adaptation`. Coding theorem proof and ergodic/outage capacity derivations deferred. |
| Opportunistic capacity, multiuser access | T 6, 10 | `cellular-and-wifi`, `mimo-and-adaptation`; optimisers and capacity-region theory deferred |
| Multiple antennas, rank, detection and diversity trade-off | T 7–9 | `mimo-and-adaptation`; space–time code design, layered receivers and random matrix analysis deferred |
| CRC, checksum, modern FEC and link profiles | K, R, L, A, pinned inventory | `parity-checksum-crc`, `modern-code-families`, `satellite-and-optical`, `telemetry-and-iot`, `cellular-and-wifi` |

## Outline

Minutes are individual study estimates. Prerequisites are listed after the outcome. F marks a figure and L a lab. Every unit ends in a separate scored assessment.

### Foundations

Read a link as a chain of representations and put bounds on what it can carry.

**links · Link and power budget**

| ID | Title and outcome | Preparation | Media / min |
| --- | --- | --- | --- |
| from-gauge-to-gateway | From gauge to gateway · Intro: follow a water-level reading through a sender, path and receiver | Entry | F / 5 |
| link-chain | Account for a report · Convert sensor records to bits, line rate and airtime | from-gauge-to-gateway | — / 11 |
| noise-and-bandwidth | Read the received signal · Separate band, attenuation, noise and interference | link-chain | — / 11 |
| decibel-ledger | Read a decibel ledger · Bridge: logarithmic ratios, dBm and gains | noise-and-bandwidth | — / 6 |
| thermal-noise-and-budget | Calculate link margin · Gain/loss ledger, thermal noise, sensitivity and reserve | decibel-ledger | L link-budget / 15 |

Review `links-check`: airtime, power units and margin.

**information-limits · Information and limits**

| ID | Title and outcome | Preparation | Media / min |
| --- | --- | --- | --- |
| uncertainty-before-encoding | Which reports carry news? · Intro: predictability, encoding and finite room on a link | link-chain | — / 5 |
| probability-and-bits | Read a two-way probability table · Bridge: probability, joint outcomes and base-two logs | uncertainty-before-encoding | — / 6 |
| entropy-and-information | Measure uncertainty and information · Self-information, entropy, conditional entropy and mutual information | uncertainty-before-encoding, probability-and-bits | F / 14 |
| bandwidth-and-capacity | Screen rate against bandwidth · Nyquist signalling, Shannon capacity and energy per bit | entropy-and-information, thermal-noise-and-budget | L bandwidth / 15 |

Review `limits-check`: binary symmetric channel, rate bound and energy ratio.

### Applied

Choose a waveform, measure decisions and add protection for damaged reports.

**modulation · Modulation and decisions**

| ID | Title and outcome | Preparation | Media / min |
| --- | --- | --- | --- |
| changing-a-carrier | Make a wave carry a choice · Intro: varying size, pace and phase | noise-and-bandwidth | — / 5 |
| carrier-and-iq | Read two carrier coordinates · Bridge: sinusoids, phase, projections and I/Q | changing-a-carrier | F / 6 |
| analog-modulation | Compare AM, FM and PM · Read envelope and phase, infer frequency and bandwidth | changing-a-carrier, carrier-and-iq | L waveforms / 13 |
| digital-keying | Compare ASK, FSK and PSK · Label symbols, measure symbol rate and compare traces | analog-modulation, bandwidth-and-capacity | L waveforms / 13 |
| constellations | Read BPSK, QPSK and QAM · Symbol energy, Gray mapping and decision distance | digital-keying, carrier-and-iq | F, L constellation / 16 |
| reading-a-sampled-pulse | When sampled pulses overlap · Bridge: clocked sampling, delayed copy, correlation and matched response | constellations | — / 6 |
| pulse-shaping-and-eyes | Find a useful sampling instant · Matched response, raised cosine, ISI, eye and timing | reading-a-sampled-pulse | L eye / 15 |
| measuring-error | Compare bit and symbol errors · Detection, BER/SER counts, analytic BPSK and finite trials | constellations, pulse-shaping-and-eyes | L constellation / 15 |

Review `modulation-check`: constellation reading, bandwidth, pulse overlap and error accounting.

**coding · Error control**

| ID | Title and outcome | Preparation | Media / min |
| --- | --- | --- | --- |
| check-or-correct | What if the report changes on the way? · Intro: detect, correct and retry | measuring-error | — / 5 |
| binary-checks | Add bits without carries · Bridge: exclusive OR, position labels and division with XOR | check-or-correct | — / 6 |
| parity-checksum-crc | Choose a detector · Parity, additive checksum and polynomial remainder, undetected patterns | check-or-correct, binary-checks | — / 14 |
| hamming-block-codes | Correct one bit in a block · Hamming distance, Hamming(7,4), syndrome, rate | parity-checksum-crc | F, L coding / 15 |
| convolutional-and-viterbi | Decode a short history · Memory, path costs and survivor decisions | hamming-block-codes | F / 16 |
| modern-code-families | Compare Reed–Solomon, LDPC and polar codes · Symbols, sparse constraints and synthetic channel reliability | convolutional-and-viterbi, entropy-and-information | — / 14 |
| interleaving-and-retries | Protect a report against bursts · Interleaving, FEC, ARQ, retry cost and residual loss | modern-code-families, link-chain | L coding / 15 |

Review `coding-check`: detection boundaries, state paths and burst/retry trade-off.

### Advanced

Recover symbols in changing channels and judge what the evidence supports.

**receivers · Receiver recovery**

| ID | Title and outcome | Preparation | Media / min |
| --- | --- | --- | --- |
| finding-the-symbols | What must a receiver find again? · Intro: identify the pattern, clock and carrier | pulse-shaping-and-eyes | — / 5 |
| delay-and-correlation | Compare a trace with a delayed copy · Bridge: lag, sample tap, dot product | finding-the-symbols, reading-a-sampled-pulse | F / 6 |
| timing-and-carrier | Locate known symbols and track rotation · Timing error, carrier offset and phase | finding-the-symbols, delay-and-correlation, carrier-and-iq | — / 14 |
| channel-estimation-and-equalisation | Model and undo channel distortion · Multipath, Doppler, fading, pilots and equalisation | timing-and-carrier | F, L multipath / 16 |

Review `receivers-check`: delay and frequency estimate, plus equaliser limits.

**shared-channels · Shared and parallel channels**

| ID | Title and outcome | Preparation | Media / min |
| --- | --- | --- | --- |
| sharing-time-frequency-space | How can links share the same path? · Intro: separate users by time, tone, pattern or view | channel-estimation-and-equalisation | — / 5 |
| multiplexing-and-spreading | Compare sharing methods · Time, frequency, wavelength and code, with spreading | sharing-time-frequency-space, delay-and-correlation | F / 13 |
| tones-and-orthogonality | Read tones over a finite window · Bridge: orthogonality, tone projections and paired transforms | multiplexing-and-spreading | — / 6 |
| ofdm-guard-and-overhead | Protect parallel tones against echoes · Subcarrier spacing, cyclic prefix, pilot/equalisation and rate | tones-and-orthogonality, channel-estimation-and-equalisation | F, L multipath / 16 |
| mimo-and-adaptation | Choose spatial reuse or reliability · MIMO matrix/rank, diversity, feedback and modulation/code adaptation | ofdm-guard-and-overhead, modern-code-families | — / 16 |

Review `sharing-check`: shared resource, prefix boundary and spatial rank.

**systems · Systems and evaluation**

| ID | Title and outcome | Preparation | Media / min |
| --- | --- | --- | --- |
| choosing-a-link | What counts as a usable link? · Intro: payload, energy, latency, availability and evidence | mimo-and-adaptation | — / 5 |
| software-defined-radio | Trace a software-defined receiver · Clock, gain, filtering, I/Q, synchronisation and diagnostics | choosing-a-link, timing-and-carrier | F / 12 |
| cellular-and-wifi | Compare scheduled resources with shared local access · Pinned NR/Wi-Fi cases and limits | software-defined-radio, ofdm-guard-and-overhead | — / 14 |
| satellite-and-optical | Read a satellite or fibre budget · Delay, gains/losses, coding and splitters | thermal-noise-and-budget, cellular-and-wifi | — / 14 |
| telemetry-and-iot | Budget autonomous telemetry · Reporting cadence, energy, loss and gateway choices | satellite-and-optical, interleaving-and-retries | — / 14 |
| link-evaluation | Decide if a design is ready for a field trial · Requirements, scenario tests and uncertainty | telemetry-and-iot, measuring-error, mimo-and-adaptation | — / 16 |

Review `systems-check`: latency, goodput and confidence. Capstone `watershed-link-review` assembles the design and compares an uncoded and coded option in nominal and seasonal-loss cases, with independent checks and a defensible go/no-go decision.

Formative scored checks in `entropy-and-information`, `constellations` and `ofdm-guard-and-overhead` address independence, symbol labels and prefix overhead.

## Labs

Native controls, shared responsive axes, theme tokens, text summaries and per-lesson defaults. No acquired signals or transmission. Every stochastic trace uses a fixed seed so learners can interpret changes to one control.

| ID | Controls and model | Independent calculation or boundary |
| --- | --- | --- |
| link-budget | Path (km), excess loss (dB), receive bandwidth (kHz); 915 MHz illustrative carrier, 0 dBm transmit, unity antennas, 6 dB noise figure, 290 K reference, 6 dB required signal-to-noise ratio; no fading/interference distribution | At 1 km free-space loss 91.676 dB, noise −127.006 dBm for 12.5 kHz, with 20 dB excess the margin is 9.330 dB. Extra 12 dB gives −2.670 dB. Doubling path gives 6.021 dB additional loss. |
| bandwidth | Channel width (kHz), received in-band SNR (dB, held fixed per control setting), constellation size (levels), ideal real low-pass signalling Nyquist rate and AWGN capacity in the same bandwidth convention | 12.5 kHz at 6 dB gives 28.956 kbit/s. Two levels yield 25 and four yield 50 kbit/s in the independent noiseless bound; bounds coincide only for some settings. 0 dB gives 1 bit/s/Hz. |
| waveforms | Mode selection AM/FM/PM/ASK/FSK/BPSK; message tone or fixed bits, modulation strength (fraction), fixed time grid, ideal passband trace without a receive filter | Zero analog modulation gives one common carrier, binary BPSK flips sign at a boundary, continuous-phase FSK retains phase through a transition. |
| constellation | BPSK/QPSK/16-QAM and energy per bit to density (dB); unit average symbol energy, fixed synthetic equiprobable labels and independent Gaussian I/Q decision noise, nearest-neighbour hard decisions, mode-matched coherent analytic bit error probability on a base-ten log curve with a cursor and an observed marker when the error count is nonzero; noise variance N₀/2 per real axis | Ideal minimum distances 2, √2, 2/√10; analytic coherent BPSK BER at 0 dB is 0.0786496 and at 6 dB is 0.00238829. Compute observed BER and SER from actual decisions. |
| eye | Excess bandwidth (roll-off), echo gain and decision phase (symbol periods); noiseless raised-cosine response and echo delayed one symbol, a balanced 32-pattern display truncated at ±16 symbols, and a worst-case ±200-symbol sum | At zero echo and correct timing exact ±1 levels. Gain 0.5 with same/opposite preceding signs gives level extremes and inner opening 1. At phase 0.25 with no echo, worst-case signed gaps are about −3.563 at zero roll-off and +0.508 at roll-off 0.35. |
| coding | First flipped bit, burst length and interleaver on/off; two Hamming(7,4) words, hard decisions, display emitted and decoded data and truth errors | Data 1011 encodes as 0110011 (parity positions 1,2,4); single-bit flips all correct. Burst at positions 1–2 makes syndrome 3 in word A and miscorrects its third bit. Interleaving puts one error in each and recovers both. CRC paper check: 1101 divided after appending 000 by 1011 leaves 001. |
| multipath | Echo delay and guard length (samples), echo gain and cyclic copy versus zero padding; one direct path and one real echo, eight synthetic tones, two different adjacent blocks, perfect timing, noiseless discrete receiver with known channel comparison | With the previous block a unit impulse at index 7 and the current block with samples 1 and 0.5 at indices 0 and 7, use the DFT and divide received tones by nonzero transmitted tones. Echo delay 2 and gain 0.5 give gains 1.5, 1−0.5j, 0.5 on tones 0, 1, 2. A two-sample prefix gives circular convolution. One cyclic prefix sample gives +0.5 residual at retained sample 0. A two-sample zero guard omits the wrapped tail, leaving −0.25 at sample 1. Zero echo eliminates this residual at every prefix. |

A binary crossover of 0.125 with equiprobable inputs gives conditional entropy 0.54356 bit and mutual information 0.45644 bit. A 192-bit record plus 64-bit overhead occupies 0.256 s at 1 kbit/s. The capstone compares 0.512 s coded airtime at rate 1/2 with 0.256 s uncoded airtime, uses a 6 dB procurement threshold for both candidates without coding credit for margin, and assumes acquisition has already occurred so there are no additional preamble or termination bits. At most 0.60 s transmit airtime and a 1.00 s report deadline apply. Require a one-sided 95% upper bound of at most 1% missed or late reports and positive margin in each scenario. In 1,000 independent trials per option and scenario, the synthetic failures are 12/150 (nominal/seasonal) uncoded and 0/65 coded. The packet failures come from a separate synthetic system trial that can include non-AWGN impairments. Only the coded option passes nominally. Both fail the seasonal screen. The zero-error 95% upper limit for 1,000 independent trials is `1 − 0.05^(1/1000)`, about 0.002991. Standards conformance would need dedicated fixtures.

### Symbol conventions

Use `f_c`, `f_m` and `f_s` for carrier, message and sample frequencies (Hz). `Δf` denotes the named frequency difference, either deviation or subcarrier spacing. `B` is bandwidth (Hz), `T_s` symbol period (s), `R_s` symbol rate (symbols/s), `R_b` bit rate at the stated boundary (bit/s), `M` alphabet size and `R_c` code rate (information units per transmitted unit). Use `P_t` and `P_r` for transmit and receive power (W), `N` for in-band noise power (W), `N₀` for one-sided noise power density (W/Hz), `E_b` and `E_s` for energy per counted bit and symbol (J), `γ` for the linear signal-to-noise ratio and `C` for capacity (bit/s). `I` and `Q` are carrier coordinates in compatible amplitude units. `I(X;Y)` denotes mutual information in bits, `H` entropy in bits and `j² = −1`. Absolute power levels use a dBm subscript where needed.

### Editorial calibration

Radar's `what-is-radar` teaches detection, range, echoes and instrument stages in three concepts and two questions, with a guided stage-select lab. `how-an-echo-measures-distance` teaches pulse, delay, round-trip geometry and propagation speed in three concepts and two questions, asking the learner to change range and compare echo onset. `pulse-echo` teaches calibrated timing, range bins, resolution and repetition ambiguity in four concepts and four questions, with pulse-width and repetition changes. `iq-phasors-spectra` presents three concepts and three questions on I/Q, aliasing and spectral resolution, with an I/Q lab and scored readiness check. Its manifest supplies the lab, with no explicit lesson-level lab prompt. Batch 9 adds strict reading-before-practice placement and independent arithmetic checks.

## Course-local verification

- **Maintainability review.** The Node-importable manifest owns the curriculum, figures, sources and lazy lab entries. Lessons resolve their preparation in reading order. Each planned figure, lab and assessment has a documented destination. Pure models use shared PlotKit views and native controls. Focused tests exercise the plan, rate and power references, deterministic modulation decisions, the Hamming fault boundary and the real OFDM prefix boundary.
- **Desktop acceptance.** Chromium at 1280 px in light and dark rendered each lab and diagram through the lesson route. Keyboard controls exercised limits and reset, figures opened and closed with focus restored, and direct practice lessons linked their unit readings. Sources, the last lesson and the capstone resolved.
- **Mobile acceptance.** The same route and keyboard checks passed at 320 px in both themes. At a 390 px touch-emulated viewport, the interleaver checkbox and shared reset accepted taps.
- **Adversarial UI testing.** At 320 and 1280 px, in both themes, the lab routes passed the document-width check at 200% root text size. Slider endpoints and every select option produced finite reads. The zero-observed-error view displayed its count without putting zero on a log axis. The one-to-two-sample prefix transition removed the measured residual and interleaving corrected the two-bit burst.
- The smoke check registered the course in memory for the local Vite process. Catalog registration and the full integrated browser run belong to the Batch 10 integration branch.

## Future candidates

Finite-blocklength bounds, entropy-rate estimation and practical source compressors, detailed Viterbi soft metrics and traceback, Reed–Solomon field arithmetic, LDPC or polar decoder implementations, stochastic fading and outage distributions, channel estimation under drift, adaptive filtering and MIMO beamforming/space–time code implementation. Device profiles and conformance labs would require verified standards clauses and measured or certified fixtures.

## Excluded topics

Military communications and electronic warfare. Unauthorised interception. RF circuit design, routing and transport implementation, and authenticity protocol design belong to the adjacent courses.
