import { check, references } from './teaching.js';

const m = String.raw;

export const fir = {
  id: 'fir-filter-design',
  title: 'Design a finite impulse response filter',
  summary: 'Construct a low-pass filter with a known delay and verify it against a frequency mask.',
  outcome: 'Choose finite filter coefficients and measure passband gain, stopband attenuation and delay.',
  minutes: 20,
  markdown: true,
  prerequisites: ['what-a-digital-filter-keeps', 'impulse-response-and-convolution', 'discrete-time-fourier-transform', 'windows-and-spectral-measurement'],
  figureAfter: 'Symmetry makes the delay predictable',
  conceptFigures: { 'Start with a frequency and latency specification': ['frequency-mask', 'moving-average-lobes'], 'Build a windowed low-pass filter': 'windowed-sinc', 'Symmetry makes the delay predictable': 'pairs-share-delay' },
  lab: 'fir-design',
  labPrompt: 'The lab opens with the five-tap candidate from the worked example, which is too strong at 30 Hz. Lower the cutoff until both gain limits are met. Then return to 20 Hz, add taps instead, and watch the delay.',
  labModelNote: 'The limits are those of the worked example. The lab tests the gain at 10 and 30 Hz only. The curve shows the other frequencies.',
  intuition: 'A vibration logger should retain slow motion and suppress faster vibration. An average may be enough, provided its response meets measurable limits.',
  concepts: [
    {
      title: 'Start with a frequency and latency specification',
      text: m`A **finite impulse response (FIR)** filter has finitely many nonzero impulse response samples, called **taps**. To calculate an output, multiply the current and recent inputs by their tap weights and add the products. This is convolution with the tap weights. A **low-pass filter** passes low frequencies and attenuates high frequencies. Specify the **passband** (frequencies to retain), **stopband** (frequencies to suppress), the intervening **transition band**, and acceptable gain in each. In decibels (dB), a gain of 0.1 represents $20\log_{10}(0.1)=-20\,\mathrm{dB}$, or 20 dB of attenuation.

A moving average is easy to implement. Equal coefficients sum to 1, so it preserves constant inputs in steady state. Its gain can rise again after a zero, so test the required stopband across frequency.`,
    },
    {
      title: 'Build a windowed low-pass filter',
      text: m`A frequency response that is exactly 1 below a cutoff and 0 above it has an infinite, two-sided sinc response. To build an odd-length causal approximation with $P=2D+1$ taps, window and shift the ideal response:

$$
g[n]=w[n]\,(2f_c/f_s)\operatorname{sinc}((2f_c/f_s)(n-D)),\qquad 0\le n<P.
$$

The cutoff $f_c$ and sample rate $f_s$ are in hertz, $D$ is the integer centre in samples and $w[n]$ is a symmetric taper. For example, use the symmetric Hann $w[n]=0.5-0.5\cos(2\pi n/(P-1))$ for odd $P\ge3$. Unlike the periodic Hann used to analyse a record, this form gives equal mirrored tap weights and zero at both ends. Compute the dimensionless taps $h[n]=g[n]/\sum_k g[k]$ for unity gain at zero frequency, provided the sum is nonzero. Here $f_c$ is the ideal step location. The realised response transitions across a band around it.

Evaluate the actual $|H(e^{j\omega})|$ over pass and stop frequencies. A longer filter can narrow the transition for the same window family, at the cost of more memory, work and delay. Change the window to change the trade-off between sidelobes and transition width.`,
    },
    {
      title: 'Symmetry makes the delay predictable',
      text: m`When taps mirror each other about index $D$, each pair contributes the same delay factor as the centre tap. That factor is $e^{-j\omega D}$. Where gain is nonzero and phase is continuous, the phase changes by $-D$ radians for each rad/sample change in frequency. **Group delay** is the negative of this slope, so the frequency components arrive $D$ samples later, or $D/f_s$ seconds. This **linear-phase** behaviour keeps in-band frequency components aligned in time. Symmetry still allows unequal gain across the passband.

Verify the starting state and the tail separately. An impulse exposes all taps and a step reveals the settling behaviour and the final DC gain.`,
    },
  ],
  examples: [
    { title: 'Calculate five Hann-windowed taps', text: m`A workshop logger samples at $80\,\mathrm{Hz}$. Test a low-pass candidate with $f_c=20\,\mathrm{Hz}$ and $P=5$. Its centre is at $D=2$ and its cutoff factor is $2f_c/f_s=0.5$. At the centre, the Hann weight and $\operatorname{sinc}(0)$ are both 1, so $g[2]=0.5$. At either neighbour, the Hann weight is $0.5$ and the sinc argument is $\pm0.5$. Since $\operatorname{sinc}(\pm0.5)=2/\pi$, $g[1]=g[3]=0.5(0.5)(2/\pi)\approx0.1592$. Both endpoints have zero window weight.

The unnormalised taps are approximately $[0,0.1592,0.5000,0.1592,0]$. Their sum is about $0.8183$. Divide each tap by that sum using unrounded values, giving approximately $[0,0.1945,0.6110,0.1945,0]$. These taps sum to 1, so a constant input settles at its original value.` },
    { title: 'Check the candidate against three limits', text: m`The logger needs gain at least 0.85 at 10 Hz, gain at most 0.25 at 30 Hz, and filter delay at most 25 ms. Test the gains by evaluating the taps at those frequencies. Factor out the common delay $e^{-j2\omega}$. The equal neighbours now contribute $0.1945(e^{j\omega}+e^{-j\omega})=2(0.1945)\cos\omega$. The gain is the magnitude of $0.6110+2(0.1945)\cos\omega$.

| Test | Calculation | Decision |
| --- | --- | --- |
| 10 Hz gain | $\omega=\pi/4$, giving about $0.886$ | Pass |
| 30 Hz gain | $\omega=3\pi/4$, giving about $0.336$ | Misses the $0.25$ maximum |
| Filter delay | $2/(80\,\mathrm{Hz})=25\,\mathrm{ms}$ | Pass |

Cross-check with separate zero-phase $1\,\mathrm{m/s^2}$ cosine inputs. At input index 8 the middle reading is $1\,\mathrm{m/s^2}$ for both frequencies. Its neighbouring readings at indices 7 and 9 are about $+0.707\,\mathrm{m/s^2}$ at 10 Hz and $-0.707\,\mathrm{m/s^2}$ at 30 Hz. The taps sum those three readings at output index 10, after the two-sample delay. This gives $0.6110+2(0.1945)(0.707)\approx0.886\,\mathrm{m/s^2}$ at 10 Hz and $0.6110+2(0.1945)(-0.707)\approx0.336\,\mathrm{m/s^2}$ at 30 Hz, matching the gains from the table.

A longer design is worth comparing only if its delay fits the budget. Two tested frequencies can reject this candidate. Qualifying a redesign for continuous bands requires checking those entire bands.` },
    { title: 'Cascade two short averages', text: m`Applying the two-tap average $[1,1]/2$ twice gives $[1,2,1]/4$. Its gain at angle $\omega$ is $\cos^2(\omega/2)$ and its delay is one sample. At 20 Hz with an 80 Hz clock, the gain is $\cos^2(\pi/4)=0.5$ (about −6.0 dB), and the delay is $1/(80\,\mathrm{Hz})=12.5\,\mathrm{ms}$.` },
  ],
  questions: [
    { prompt: 'Reuse the five Hann-windowed taps at 80 Hz. A different test requires gain at least 0.7 at 20 Hz, gain at most 0.25 at 40 Hz and filter delay at most 30 ms. Which requirement does this candidate miss?', answer: m`At 20 Hz, $\omega=\pi/2$ and $\cos\omega=0$. The gain is the centre coefficient, about $0.611$, which misses the $0.7$ minimum. At 40 Hz, $\omega=\pi$ and $\cos\omega=-1$, giving $|0.611-2(0.1945)|\approx0.222$, within the $0.25$ limit. Delay remains $25\,\mathrm{ms}$, within the $30\,\mathrm{ms}$ budget.` },
    { prompt: 'How much group delay does a symmetric 41-tap filter add at a 1 kHz sample rate?', answer: m`The centre is $(41-1)/2=20$ samples, so delay is $20/(1000\,\mathrm{Hz})=20\,\mathrm{ms}$ in the passband. Buffering adds separate latency.` },
    { prompt: 'At an 80 Hz sample rate, two successive two-tap averages filter a 10 Hz sinusoid. What is the amplitude gain?', answer: m`The cascade gain is $\cos^2(\pi f/f_s)$. At 10 Hz with $f_s=80$ Hz, it is about 0.854.` },
    { prompt: 'At an 80 Hz sample rate, two successive two-tap averages filter a 30 Hz sinusoid. What attenuation in decibels results?', answer: m`The cascade gain is $\cos^2(\pi(30/80))\approx0.146$. The attenuation is $-20\log_{10}(0.146)\approx16.7$ dB.` },
    { prompt: 'A response has gain 1 at zero and a deep null at 120 Hz. Is that enough evidence for a stopband of 100–200 Hz?', answer: 'Check the largest gain across 100–200 Hz. A single null can occur between sidelobes with appreciable gain elsewhere in the interval.' },
  ],
  knowledgeCheck: check('fir-filter-design', 'Budget FIR delay', {
    prompt: 'Which symmetric FIR has 25 ms of group delay at an 80 Hz sample rate?',
    choices: ['3 taps', '5 taps', '7 taps'], correct: 1,
    explanation: '25 ms at 80 Hz is two samples. A symmetric five-tap FIR has its centre at index 2.',
  }),
  sources: [references.fir, references.dtft],
};

export const iir = {
  id: 'iir-filter-design',
  title: 'Design a recursive smoother',
  summary: 'Tune a one-pole filter, calculate its settling behaviour and test implementation state.',
  outcome: 'Choose a stable one-pole coefficient for a required time constant and identify when phase or numerical effects matter.',
  minutes: 12,
  markdown: true,
  figureAfter: 'Feedback implements a decaying memory',
  conceptFigures: { 'Design for a time constant or verify a frequency mask': ['step-time-constant', 'delay-compare'], 'Carry the state and verify stored coefficients': 'carried-state' },
  prerequisites: ['z-transform-and-stability', 'fir-filter-design'],
  intuition: 'A temperature display can smooth readings with one stored state. Its memory also determines how long an actual change takes to show up.',
  concepts: [
    {
      title: 'Feedback implements a decaying memory',
      text: m`An **infinite impulse response (IIR)** filter has a response that continues indefinitely in the mathematical model. Feedback uses past output values to implement such a response with finite state. For a one-pole smoother that passes a constant input unchanged after it settles,

$$
y[n]=(1-a)x[n]+ay[n-1],\qquad H(z)=\frac{1-a}{1-az^{-1}}.
$$

Here $a$ is a dimensionless pole coefficient. For $0<a<1$, the causal impulse response is $(1-a)a^n$ at $n\ge0$, and the system is stable. A step to 1, starting at index zero from initial rest, gives $y[n]=1-a^{n+1}$. At the first update, the remaining error is $a$.`,
    },
    {
      title: 'Design for a time constant or verify a frequency mask',
      text: m`Set $a=e^{-T_s/\tau}$ so the step error falls to $e^{-1}$ of its initial value after $\tau$ seconds, when that time falls on the update grid. This matches the decay of a first-order continuous time response on the update grid. It does not specify an exact digital half-power frequency. For a passband or stopband requirement, evaluate $H$ at $z=e^{j2\pi f/f_s}$ and test gain and phase directly. For $a=0.5$ at half the sample rate, $z=-1$ gives $H=0.5/(1+0.5)=1/3$, or about 9.54 dB of attenuation.

Compared with a symmetric finite impulse response (FIR) filter, this smoother uses less state for a long tail. Its phase is generally nonlinear, so different frequencies can experience different group delays. Use the phase check when timing or shape fidelity matters.`,
    },
    {
      title: 'Carry the state and verify stored coefficients',
      text: 'In a streaming implementation, carry the last output to the next block. Declare initial conditions and compare a single block against split blocks as a check. \n\nFor higher-order designs, a biquad is a small filter section with a denominator and numerator of degree at most two in the one-sample delay. Implementing a high-order rational design as a cascade of second-order sections is often numerically better conditioned than multiplying all denominators into one polynomial. Verify stability with the stored coefficients and test representative input levels for clipping and rounding effects.',
    },
  ],
  examples: [{ title: 'Choose a 2 s smoother at 10 Hz', text: m`With $T_s=0.10\,\mathrm{s}$ and $\tau=2.0\,\mathrm{s}$, $a=e^{-0.05}\approx0.95123$. After 20 updates the remaining step error is $a^{20}=e^{-1}\approx0.368$ of the original, so the output has reached about 63.2% of the step. The step sequence at index 19 has processed 20 values.` }],
  lab: 'recursive-step',
  labPrompt: 'Compare poles 0.75, 0.95 and 1.00. Watch how the same input drives settling or growth. Read the steady-state gain below the plot. Then move the update back to 1 and follow the numbers round the loop.',
  labModelNote: 'The lab fixes input gain at 0.25 to show the stability boundary cleanly. To design a unity DC gain, use the lesson’s input gain of 1 − a with a stable pole.',
  questions: [
    { prompt: 'For a unity-gain smoother with a = 0.8, how many updates are needed for the step error to drop to 10% or less?', answer: m`Solve $0.8^p\le0.10$, where $p$ counts updates. The logarithm gives $p\ge \ln(0.10)/\ln(0.8)\approx10.32$. At 11 updates the remaining fraction is about $0.0859$.` },
    { prompt: 'A logger resets the smoother to zero between blocks of a constant 18 °C input. What symptom should a continuity test reveal?', answer: 'Each artificial reset replays the startup transient. With the original state preserved, the block boundary does not change the response to the same constant input.' },
  ],
  knowledgeCheck: check('iir-filter-design', 'Check a feedback implementation', {
    prompt: 'For a one-pole smoother with fixed clock and unity DC gain, which change lengthens settling?',
    choices: ['Move a from 0.6 to 0.9', 'Move a from 0.6 to 0.2', 'Keep a at 0.6 and shorten the test tone'],
    correct: 0, explanation: 'The remaining step error decays as a to the power of the update count. A pole closer to 1 decays more slowly.',
  }),
  sources: [references.iir, references.z, references.fir],
};

export const resampling = {
  id: 'resampling',
  title: 'Resample without folding the wanted band',
  summary: 'Combine interpolation, anti-alias filtering and decimation for rational rate conversion.',
  outcome: 'Choose a resampling ratio, locate the filter at its operating rate and predict the consequences of skipping it.',
  minutes: 14,
  markdown: true,
  figureAfter: 'Filter before deleting samples',
  conceptFigures: { 'Fill the new sample times by filtering': ['zeros-then-fill', 'rate-path'], 'Skip the terms multiplied by zero': 'polyphase' },
  prerequisites: ['sampling-and-aliasing', 'fir-filter-design'],
  intuition: 'A shop logger must halve its sample rate to fit a storage limit. Dropping alternate samples can move faster vibration into the band used for monitoring.',
  concepts: [
    {
      title: 'Filter before deleting samples',
      text: m`**Decimation** reduces the sample rate by an integer factor $M$. After applying a digital anti-alias low-pass to get $v[n]$, keep $y[m]=v[mM]$, where $m$ counts output samples. The new rate is $f_s/M$ hertz. An ideal low-pass would suppress everything above the new Nyquist frequency. In a practical design specify an allowed alias level in the band of interest and leave a transition band for attenuation.

Dropping alternate samples at 80 Hz produces 40 Hz samples. A physical 25 Hz component that was represented faithfully at 80 Hz now appears at $|25-40|=15\,\mathrm{Hz}$. Its amplitude in the new record depends on the filter gain at 25 Hz before decimation.`,
    },
    {
      title: 'Fill the new sample times by filtering',
      text: m`To expand the rate by integer $L$, insert $L-1$ zeros between consecutive input samples. This **upsampling** step creates repeated spectral copies called **images**. Apply a low-pass **interpolation filter** to suppress the images and calculate values on the finer time grid. A constant input becomes one nonzero value per $L$ high-rate samples, so the low-pass needs gain $L$ at zero frequency to restore its average. Check individual phases for residual ripple.

Combine the steps to change the rate by a ratio of two whole numbers: expand by $L$, apply an interpolation and anti-alias filter at $L f_s$, then retain every $M$th filtered sample. Reduce $L/M$ first. The output rate is $f_{\text{out}}=L f_s/M$. A **baseband** signal has its content in a band that starts at zero frequency. For such a signal the ideal filter cutoff is $\min(f_s,f_{\text{out}})/2$ in hertz, equal to $\pi/\max(L,M)$ in rad/sample at the expanded rate. For a real filter choose a passband strictly below this limit and define attenuation targets that protect it.`,
    },
    {
      title: 'Skip the terms multiplied by zero',
      text: m`A **polyphase** filter splits the taps into groups that take turns making outputs. For $L=2$, one group contains the even-indexed taps and the other contains the odd-indexed taps. In general, group the taps by the remainder when their index is divided by $L$. With coefficients $h$ and high-rate input that is nonzero only at indices $kL$, each retained output is

$$
y[m]=\sum_k h[mM-kL]x[k].
$$

The index $k$ counts input samples, $m$ counts output samples and coefficient indices are measured at the expanded rate. For each $m$ this uses only one group of taps, those whose index leaves the same remainder as $mM$ after division by $L$. The formula gives a direct computation without allocating the inserted zeros or discarded outputs. Account for finite filter delay in seconds using the rate at which its taps are defined, and state the alignment and endpoint policy.`,
    },
  ],
  examples: [{ title: 'Convert 120 Hz to 80 Hz', text: m`Reduce the ratio $80/120$ to $L/M=2/3$. Expand to $240\,\mathrm{Hz}$, filter with DC gain 2, then keep every third result. The ideal cutoff is $\min(120,80)/2=40\,\mathrm{Hz}$, or $2\pi(40/240)=\pi/3\,\mathrm{rad/sample}$ at the expanded rate. If the wanted band ends at 30 Hz, a real filter can use the available headroom to attenuate components by 40 Hz.` }],
  lab: 'decimation',
  labPrompt: 'Compare no filter, two averaging passes and four passes. Check the amplitude at 15 Hz after decimation and compare it with the retained 5 Hz amplitude and the delay.',
  labModelNote: 'Both tones complete whole cycles in the measured second. The gain targets apply to the specified tones. A production anti-alias design also tests the bands between them.',
  questions: [
    { prompt: 'What reduced integer expansion-to-decimation ratio converts an 80 Hz input to a 120 Hz output?', answer: m`The ratio is $L/M=120/80=3/2$. Expand by three before filtering and decimate by two after filtering.` },
    { prompt: 'The input rate is 80 Hz and the rational converter inserts zeros by a factor of three. What is the intermediate processing rate?', answer: m`The expanded grid runs at $3(80)=240$ Hz.` },
    { prompt: 'A rational converter runs its filter at 240 Hz while converting an 80 Hz input to a 120 Hz output. What ideal baseband cutoff protects both sampling rates?', answer: m`Use half the smaller end rate, $\min(80,120)/2=40$ Hz. At the 240 Hz processing rate this is $\pi/3$ rad/sample. The expansion by three uses filter DC gain 3.` },
    { prompt: 'After reducing 100 Hz to 25 Hz without a filter, where does a 21 Hz tone appear?', answer: m`The retained sequence uses a $25\,\mathrm{Hz}$ grid. Subtract $25\,\mathrm{Hz}$ and reflect $-4\,\mathrm{Hz}$ to obtain $4\,\mathrm{Hz}$. To protect a wanted 4 Hz tone, attenuate 21 Hz before dropping the samples.` },
  ],
  knowledgeCheck: check('resampling', 'Place the resampling filter', {
    prompt: 'In a 3/2 converter with zero insertion, where does the combined low-pass filter operate?',
    choices: ['Before insertion, with DC gain 1', 'After insertion and before decimation, with DC gain 3', 'After decimation, with DC gain 2'],
    correct: 1, explanation: 'The filter removes images and suppresses prospective aliases at the intermediate clock. Its gain corrects the zero insertion.',
  }),
  sources: [references.rate, references.sampling],
};
