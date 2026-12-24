import { check, references } from './teaching.js';

const m = String.raw;

export const dtft = {
  id: 'discrete-time-fourier-transform',
  title: 'Frequency response from an impulse',
  summary: 'Use the discrete-time Fourier transform to predict how a filter changes tones.',
  outcome: 'Calculate a discrete-time frequency response and interpret magnitude and phase.',
  minutes: 19,
  markdown: true,
  figureAfter: 'Each frequency describes a rotation',
  conceptFigures: { 'Sum the weighted samples': 'sum-two-arrows', 'Read the gain and phase at the input frequency': ['average-response', 'tone-in-tone-out'] },
  lab: 'tone-response',
  labPrompt: 'Start with the two-point average at 20 Hz and read its gain. Move the tone to 0 Hz and then to 40 Hz, and watch how the two arrows line up or cancel. Then choose the taps 2 and 1 and return to 20 Hz to find the sum from the lesson.',
  labModelNote: 'The curves show a tone that has been present for a long time, after the start-up has passed. The clock runs at 80 Hz.',
  prerequisites: ['what-a-frequency-view-shows', 'sampling-and-aliasing', 'impulse-response-and-convolution'],
  intuition: 'A two-point average lets a slow temperature variation through and cancels a sample-by-sample alternation. One formula predicts what happens between those extremes.',
  concepts: [
    {
      title: 'Each frequency describes a rotation',
      text: m`A full rotation is one cycle, or $2\pi$ radians. A tone at $f=20\,\mathrm{Hz}$ on an $f_s=80\,\mathrm{Hz}$ clock turns by $f/f_s=1/4$ cycle per sample. In radians the same advance is $\omega=2\pi f/f_s=\pi/2\,\mathrm{rad/sample}$. The sample index $n$ counts how many intervals have elapsed since the first sample.

To keep track of both coordinates of a rotating point, write $e^{j\theta}=\cos\theta+j\sin\theta$. Here $\theta$ is the angle in radians and $j^2=-1$. Applied Engineering Mathematics writes the imaginary unit as $i$.

The **magnitude** is the distance from the origin and the **phase** is the angle measured anticlockwise from the positive real axis. Multiply by a unit-length point to add its angle without changing the distance. Add complex numbers by adding their horizontal and vertical coordinates separately.

**Readiness check.** What magnitude and phase does $-j$ have? Its coordinates are $(0,-1)$, one unit below the origin, so its magnitude is $1$ and its phase is $-\pi/2$ rad. If you needed the picture, review [complex numbers in two forms](#course/applied-engineering-mathematics/complex-numbers) and [phasors and phase](#course/applied-engineering-mathematics/phasors-and-phase), then return here.`,
    },
    {
      title: 'Sum the weighted samples',
      text: m`Try the quarter-turn frequency on an impulse response with values $[2,1]$ and zeros elsewhere. For the transform, use a **negative** rotation so the weights turn clockwise. At $n=0$, the weight is $e^0=1$ and the contribution is $2(1)=2$. At $n=1$, the weight is $e^{-j\pi/2}=-j$ and the contribution is $1(-j)=-j$. Adding the two contributions gives $2-j$.

Its magnitude is $\sqrt{2^2+(-1)^2}=\sqrt{5}$. The point is two units right and one down, so its phase is the inverse tangent of $-1/2$, about $-27^\circ$. Those are the filter gain and phase shift at 20 Hz on this clock.

The **discrete-time Fourier transform (DTFT)** repeats that multiply-and-add at any frequency on a continuous axis:

$$
X(e^{j\omega})=\sum_{n=-\infty}^{\infty}x[n]e^{-j\omega n}.
$$

Here $x[n]$ is the stored value at index $n$, $\omega$ is in rad/sample and $X$ has the units of $x$. The sum converges for finite sequences or sequences whose absolute values add to a finite total. Adding $2\pi$ rad/sample leaves every integer-index weight unchanged. This explains why adding one sample rate to a physical tone produces the same samples. For real $x$, the responses at positive and negative frequencies have the same real part and opposite imaginary parts.`,
      derivation: m`Reconstruct an absolutely summable sequence by integrating $X(e^{j\omega})e^{j\omega n}$ over one complete period and dividing by $2\pi$. For any nonzero integer $d$, $e^{j\omega d}$ integrates to zero over that period. The term with index $n$ survives because its exponential is 1 throughout.`,
    },
    {
      title: 'Read the gain and phase at the input frequency',
      text: m`A linear time-invariant (LTI) system driven by a complex tone at $\omega$ returns that tone times $H(e^{j\omega})$, the DTFT of $h[n]$. This is its **frequency response**. For a real filter in steady state, a real cosine changes amplitude by the dimensionless gain $|H|$ (when input and output use the same units) and phase by $\arg H$ in radians. Phase is undefined at zero gain. In general, for absolutely summable signals and impulse responses, convolution in time gives multiplication in frequency, $Y=XH$.

Delaying a response by one sample multiplies its transform by $e^{-j\omega}$. The gain stays fixed and the phase shifts by $-\omega$ radians. For the equal two-point average, the taps at indices 0 and 1 contribute $1/2$ and $e^{-j\omega}/2$. Factor out $e^{-j\omega/2}$ and use the cosine sum:

$$
H(e^{j\omega})=\tfrac12(1+e^{-j\omega})=e^{-j\omega/2}\cos(\omega/2).
$$

The magnitude at zero frequency, called **direct current (DC)**, is 1. At $\omega=\pi$ rad/sample the gain is zero. In the interval $-\pi<\omega<\pi$ the phase is $-\omega/2$, representing half a sample of delay for those frequencies.`,
      derivation: m`Substitute a unit-amplitude input $e^{j\omega n}$ into the convolution sum. The factor $e^{j\omega n}$ comes outside the sum and the remaining sum is $\sum_k h[k]e^{-j\omega k}$. This assumes a stable system and a tone present for all time, corresponding to the steady-state part of a started tone.`,
    },
  ],
  examples: [{ title: 'Predict the output for a vibration tone', text: m`At $f_s=80\,\mathrm{Hz}$ and $f=20\,\mathrm{Hz}$, $\omega=\pi/2\,\mathrm{rad/sample}$. The two-point average has gain $\cos(\pi/4)\approx0.707$ and phase $-\pi/4\,\mathrm{rad}$. A $2.0\,\mathrm{m/s^2}$ peak cosine comes out at about $1.41\,\mathrm{m/s^2}$ peak in steady state.` }],
  questions: [
    { prompt: 'At the worked example\'s quarter-turn frequency, what complex contribution follows from taps [1, 2]?', answer: m`The first tap is weighted by $1$ and the second by $-j$, giving $1(1)+2(-j)=1-2j$.` },
    { prompt: 'What magnitude corresponds to the response \\(1-2j\\)?', answer: m`The magnitude is $\sqrt{1^2+(-2)^2}=\sqrt{5}$.` },
    { prompt: 'What phase measured from the positive real axis corresponds to the response \\(1-2j\\)?', answer: m`The response points into the fourth quadrant. Its phase is $-\arctan(2)\approx-63^\circ$.` },
    { prompt: 'An 80 Hz signal contains a constant component. What happens to that component after a two-sample average reaches steady state?', answer: m`It is preserved because the average has unity gain at zero frequency.` },
    { prompt: 'A zero-phase 40 Hz cosine is sampled at 80 Hz. What happens after a two-sample average reaches steady state?', answer: m`The samples alternate sign. Each adjacent pair sums to zero, so the average rejects the tone.` },
    { prompt: 'How does delaying an impulse response by two samples affect its gain, assuming the time axis is unchanged?', answer: m`A two-sample shift multiplies $H$ by $e^{-j2\omega}$, a factor with magnitude 1. Gain stays the same and phase changes by $-2\omega$ radians modulo $2\pi$.` },
  ],
  knowledgeCheck: check('discrete-time-fourier-transform', 'Read tone gain', {
    prompt: 'A 4 K peak tone encounters a steady-state gain of 0.25 and phase shift of 0.6 rad. What is the output?',
    choices: ['1 K peak, shifted by 0.6 rad', '1 K peak, shifted by 0.15 rad', '16 K peak, shifted by 0.6 rad'],
    correct: 0, explanation: 'Multiply the amplitude by the gain and add the phase angle to the input phase.',
  }),
  sources: [references.dtft, references.systems],
};

export const zTransform = {
  id: 'z-transform-and-stability',
  title: 'The z-transform and pole stability',
  summary: 'See how one transform formula can describe different sequences, then check whether a filter that uses only present and past inputs is stable.',
  outcome: 'Use poles and the region of convergence to connect a rational transform to an impulse response.',
  minutes: 15,
  markdown: true,
  prerequisites: ['how-a-recursive-memory-fades', 'discrete-time-fourier-transform'],
  figureAfter: 'The transform includes its region of convergence',
  conceptFigures: { 'The transform includes its region of convergence': 'partial-sums', 'Use powers to represent delay': 'delay-in-the-loop', 'Invert by checking which powers occur': 'two-sequences' },
  lab: 'pole',
  labPrompt: 'Start with a causal response and a pole at 0.5. Move the pole outwards and watch the response, the shaded region and the unit circle. Stop at 1.0, then go beyond it. Then choose the left-sided response for the same pole.',
  labModelNote: 'The lab uses one real, positive pole. The response values are exact. Only the first eight are drawn.',
  intuition: 'A recursive smoother can have a long useful memory or an output that grows on its own. Its transform exposes the difference.',
  concepts: [
    {
      title: 'The transform includes its region of convergence',
      text: m`The Fourier weights had length 1. To examine a recursive response, allow the complex point $z$ to move closer to or farther from the origin. The **bilateral z-transform** weights each sample by a power of this dimensionless point:

$$
X(z)=\sum_{n=-\infty}^{\infty}x[n]z^{-n}.
$$

Consider a causal smoother whose dimensionless impulse response starts $1,0.5,0.25,0.125$. After weighting, each term is $0.5/z$ times the preceding term. A sum with this repeated multiplier is a **geometric series**. Compare two points on the real axis:

| $z$ | Repeated multiplier | First four terms | Totals after each term |
| --- | --- | --- | --- |
| $1$ | $0.5$ | $1, 0.5, 0.25, 0.125$ | $1, 1.5, 1.75, 1.875$ |
| $0.25$ | $2$ | $1, 2, 4, 8$ | $1, 3, 7, 15$ |

The first row approaches $2$. In the second, the terms grow. For repeated multiplier $r$, the first $N$ terms add to $(1-r^N)/(1-r)$ for $r\ne1$. When $|r|<1$, the power $r^N$ tends to zero, so the sum approaches $1/(1-r)$. This also gives absolute convergence because the magnitudes form a series with repeated multiplier $|r|$.

The **region of convergence (ROC)** contains the points $z$ where the sum converges absolutely. For $h[n]=a^n$ at $n\ge0$ and zero earlier, the sum gives $H(z)=1/(1-az^{-1})$ for $|z|>|a|$. Here $a$ is a nonzero dimensionless coefficient. A **rational** response is a ratio of two polynomials. Its **poles** are the values of $z$ that make the denominator zero, and its **zeros** are the values that make the numerator zero, after common factors are cancelled. This response has a pole at $z=a$.

The unit circle $z=e^{j\omega}$ gives the discrete-time Fourier transform (DTFT) when the ROC contains it. For this causal example, that happens exactly when $|a|<1$.`,
    },
    {
      title: 'Use powers to represent delay',
      text: m`Shifting a sequence right by one sample moves every transform term from $z^{-n}$ to $z^{-(n+1)}$, which multiplies the transform by $z^{-1}$. From initial rest, a recursion $y[n]=x[n]+ay[n-1]$ gives $Y(z)=X(z)+az^{-1}Y(z)$, so $H(z)=Y(z)/X(z)=1/(1-az^{-1})$ where the transform relation is defined.`,
    },
    {
      title: 'Invert by checking which powers occur',
      text: m`With $a=0.5$, the causal expansion is $1+0.5z^{-1}+0.25z^{-2}+\cdots$. Each coefficient of $z^{-n}$ is the response at index $n$. The same fraction on $|z|<0.5$ expands as $-z/a-(z/a)^2-\cdots$. It then describes $-a^n$ for $n<0$, zero otherwise. That response grows toward earlier times, so its absolute sum diverges.

For a causal rational linear time-invariant (LTI) system, bounded-input bounded-output stability requires all poles strictly inside the unit circle. For a general two-sided or left-sided rational response, check whether its specified ROC contains the unit circle.`,
      details: 'Use initial rest when deriving the input-to-output transform from a difference equation. In a real implementation, a cancelled pole in the algebra can still matter if an internal mode is excited by an initial state or rounding.',
    },
  ],
  examples: [{ title: 'Compare two recursive memories', text: m`If the pole is $a=0.8$, the causal response starts $1,0.8,0.64$ and the geometric absolute sum is $1/(1-0.8)=5$. With $a=1.02$ the response instead grows as $1.02^n$. Its ROC is outside radius 1.02 and excludes the unit circle.` }, { title: 'Why the assumption of causality matters', text: m`The same formula can describe two sequences, depending on where the sum converges. For the fraction with $a=2$, the causal response is $1,2,4,\ldots$ at $n=0,1,2,\ldots$ and has ROC $|z|>2$. The left-sided response is $-1/2,-1/4,-1/8,\ldots$ at $n=-1,-2,-3,\ldots$ and has ROC $|z|<2$. Its absolute sum is $1$. It is stable, even with a pole outside radius 1, because the chosen response runs into earlier indices and its ROC includes the unit circle.` }],
  questions: [
    { prompt: 'A causal one-pole response has parameter a = 0.6. Is z = 0.3 in the transform\'s region of convergence?', answer: m`No. The ratio of successive weighted terms is $0.6/0.3=2$, so they grow. The region is $|z|>0.6$.` },
    { prompt: 'A causal one-pole response has region of convergence \\(|z|>0.6\\). Does its frequency response exist on the unit circle?', answer: m`Yes. The entire unit circle has $|z|=1>0.6$, so the transform converges there.` },
    { prompt: 'A causal rational filter has poles at −0.5 and 0.9. What does the pole test tell you?', answer: 'Both radii are below 1. The outer region of convergence begins beyond radius 0.9 and includes the unit circle, so the filter is stable in the stated model.' },
    { prompt: 'Give the first three values of the causal inverse of 1/(1 − 0.25 z⁻¹).', answer: m`Expand in powers of $0.25z^{-1}$ on $|z|>0.25$. The coefficients at indices 0, 1 and 2 are $1$, $0.25$ and $0.0625$.` },
  ],
  knowledgeCheck: check('z-transform-and-stability', 'Select a region of convergence', {
    prompt: 'Which region of convergence comes from a causal response with an uncancelled pole of largest radius 0.7?',
    choices: ['Inside radius 0.7', 'Outside radius 0.7', 'Only on radius 0.7'],
    correct: 1, explanation: 'For a causal rational response the ROC extends outward from its outermost pole.',
  }),
  sources: [references.z, references.dtft],
};

export const dft = {
  id: 'dft-and-fft',
  title: 'The DFT and its fast algorithm',
  summary: 'Read the frequency represented by each bin and add zeros to make room for the end of a convolution.',
  outcome: 'Use the discrete Fourier transform convention, map bins to hertz and explain what the fast algorithm computes.',
  minutes: 14,
  markdown: true,
  figureAfter: 'Project a record onto evenly spaced tones',
  conceptFigures: { 'Project a record onto evenly spaced tones': 'mirror-bins', 'Compute the same coefficients with fewer operations': 'fft-split', 'Pad for linear convolution': 'wraparound' },
  lab: 'dft-bins',
  labPrompt: 'The record holds exactly two cycles. Read bin 2, then bin 3. Then move to bin 14, the mirror of bin 2. Then set the tone to 2.5 cycles and see how many bins are no longer zero.',
  labModelNote: 'The record has 16 samples and all weights are 1. Magnitudes are raw sums, so a matched tone gives half the number of samples. At 0 and 8 cycles there is no separate mirror bin, so the full 16 appears in one bin.',
  prerequisites: ['a-spectrum-from-a-short-record', 'discrete-time-fourier-transform'],
  intuition: 'A library returns a complex array for a recorded audio tone. The sample clock and transform size tell you what each entry represents.',
  concepts: [
    {
      title: 'Project a record onto evenly spaced tones',
      text: m`The **discrete Fourier transform (DFT)** computes $N$ complex coefficients for $N$ entries:

$$
X[k]=\sum_{n=0}^{N-1}x[n]e^{-j2\pi kn/N},\qquad
x[n]=\frac{1}{N}\sum_{k=0}^{N-1}X[k]e^{j2\pi kn/N}.
$$

The summation sign means to add one contribution from each index. For one frequency bin $k$, the forward sum weights every observed sample by the rotation belonging to its sample time. The inverse adds the resulting frequency contributions back together at one time index $n$.

Indices $n,k$ run from 0 to $N-1$. The inverse divides by $N$ in this convention. Each bin samples the discrete-time Fourier transform (DTFT) of the finite record at $\omega_k=2\pi k/N$ rad/sample. Its unsigned hertz coordinate is $f_k=k f_s/N$. For a signed axis, bins strictly above $N/2$ represent $(k-N)f_s/N$. An even-size transform has a single Nyquist bin at $k=N/2$. For real input, the two sides are conjugates, which means equal real parts and opposite imaginary parts.

Reading the same $N$ values as one period of a repeating sequence gives **discrete Fourier series** coefficients $X[k]/N$. The periodic interpretation matters when multiplying two DFTs.`,
    },
    {
      title: 'Compute the same coefficients with fewer operations',
      text: m`A **fast Fourier transform (FFT)** computes the same DFT values with less work. A radix-2 FFT splits a record into samples with even and odd indices. An eight-sample transform becomes two four-sample transforms whose results can be combined. Two half-size transforms combine by adding and subtracting the odd contribution after rotating it by $e^{-j2\pi k/N}$. For size $N$ a power of two, repeating this for $\log_2 N$ stages gives work proportional to $N\log_2 N$, compared with $N^2$ for the direct sum. Other FFT algorithms support other lengths.`,
    },
    {
      title: 'Pad for linear convolution',
      text: m`Multiplying $N$-point DFTs and taking the inverse gives **circular convolution**. Indices wrap round: a result that belongs at index $N$ is added to index 0. For zero-extended arrays of lengths $P$ and $Q$, choose $N\ge P+Q-1$ and append zeros to both arrays before transforming. The true linear output then fits without overlapping its wrapped copies. When a long signal is processed in blocks, each block leaves a tail that belongs to the next one. The **overlap-add** method adds that tail to the next result. The **overlap-save** method repeats some input instead and discards the outputs that wrapped.`,
    },
  ],
  examples: [
    { title: 'Sample the transform at a familiar frequency', text: m`For the zero-padded record $[2,1,0,0]$, the DFT has $N=4$. Bin $k=1$ represents $1/4$ cycle/sample, or $\pi/2$ rad/sample. Only the first two entries contribute, giving $2(1)+1(-j)=2-j$. It is the same value calculated on the continuous frequency axis in [Frequency response from an impulse](#course/digital-signal-processing/discrete-time-fourier-transform).` },
    { title: 'Locate the mirror bin', text: m`For $N=80$ at $f_s=80\,\mathrm{Hz}$ the bin spacing is $1\,\mathrm{Hz}$. A steady 5 Hz real cosine has two bins, 5 and 75. Bin 75 represents $(75-80)(1\,\mathrm{Hz})=-5\,\mathrm{Hz}$.` },
    { title: 'See a wraparound error', text: m`The linear convolution of $[1,2]$ and $[1,1]$ is $[1,3,2]$. At $N=2$ the final value 2 wraps onto index zero, making the circular result $[3,3]$. Padding each input to at least 3 entries preserves the output.` },
  ],
  questions: [
    { prompt: 'At 200 Hz and N = 100, give the signed frequency of bin 92.', answer: m`The bin spacing is $(200\,\mathrm{Hz})/100=2\,\mathrm{Hz}$. Since 92 is above 50, the signed index is $92-100=-8$ and its frequency is $-16\,\mathrm{Hz}$.` },
    { prompt: 'Choose the minimum power-of-two FFT length for linear convolution of 120 samples and 21 taps.', answer: 'The linear output has 120 + 21 − 1 = 140 entries. The next power of two is 256. Pad both inputs to that length.' },
  ],
  knowledgeCheck: check('dft-and-fft', 'Choose a transform size', {
    prompt: 'What is the smallest transform size for an unwrapped convolution of lengths 10 and 4?',
    choices: ['10', '13', '14'], correct: 1, explanation: 'The linear output has 10 + 4 − 1 = 13 samples.',
  }),
  sources: [references.dft],
};

export const windows = {
  id: 'windows-and-spectral-measurement',
  title: 'Windows, leakage and resolution',
  summary: 'Choose how to weight a recording and tell apart three results: where its frequency marks fall, whether two tones can be separated, and how large a tone is.',
  outcome: 'Diagnose leakage and select record length, window and FFT padding for a measurement.',
  minutes: 13,
  markdown: true,
  figureAfter: 'Finite observation spreads a tone',
  conceptFigures: { 'Finite observation spreads a tone': 'lobes-in-decibels', 'Distinguish grid spacing from information in the record': ['grid-against-duration', 'spectrogram-frames'], 'Calibrate tone amplitude for the window': 'amplitude-scale' },
  prerequisites: ['dft-and-fft'],
  intuition: 'An off-grid audio tone can leave a wide trail of spectral values even though the synthetic source contains just one tone.',
  concepts: [
    {
      title: 'Finite observation spreads a tone',
      text: m`A **window** multiplies each of $R$ recorded samples by a dimensionless weight $w[n]$. Keeping the record with weight 1 throughout is a **rectangular window**. A **periodic Hann window** uses $w[n]=0.5-0.5\cos(2\pi n/R)$ at $0\le n<R$. It **tapers** the record edges, which means that it fades them towards zero.

Multiplication by the window spreads the spectral contribution of a tone into the window's **main lobe**, the central peak, and **sidelobes**, smaller lobes farther away. This spreading is called **spectral leakage**. The Hann window has lower sidelobes and a broader main lobe than the rectangular window. A taper helps reveal a weak tone near a strong one when sidelobes dominate, while greater main-lobe width can merge close peaks.`,
    },
    {
      title: 'Distinguish grid spacing from information in the record',
      text: m`For a discrete Fourier transform (DFT) size $N\ge R$, the bin spacing is $f_s/N$ in hertz. Appending zeros samples the same finite-record spectrum on a finer grid. Acquiring more data increases the window duration $R/f_s$ seconds and narrows the main lobe for a window of the same family. The ability to distinguish two tones also depends on separation, relative amplitudes and noise.

A **short-time Fourier transform (STFT)** repeats the windowed transform on successive frames with a fixed step called the **hop**. A plot of frame power by time and frequency is a **spectrogram**. Longer frames improve separation of steady nearby tones but smear changes across more time. A smaller hop gives denser time positions for the same frame duration.`,
    },
    {
      title: 'Calibrate tone amplitude for the window',
      text: m`For a real, isolated, bin-centred tone with negligible overlap from its negative-frequency image, its peak amplitude estimate is $2|X[k]|/\sum_{n=0}^{R-1}w[n]$. The factor 2 combines the mirrored bins. Omit it at zero frequency, called direct current (DC), and at Nyquist, which each have a single bin for real input.

That convention recovers the sampled component. At Nyquist the samples alone cannot recover an arbitrary-phase continuous tone’s original amplitude. The denominator corrects for the window's amplitude scaling, whose mean weight is its **coherent gain**. The result has the input unit. Off-bin peak readings can underestimate amplitude even after this correction. A tone-amplitude spectrum and a power spectral density, which reports power per unit bandwidth, use different scaling.`,
    },
  ],
  examples: [{ title: 'Keep the observation and transform lengths separate', text: m`Observe $R=80$ samples at $f_s=80\,\mathrm{Hz}$. The **aperture**, meaning the time that was observed, is $1\,\mathrm{s}$. Padding to $N=320$ decreases bin spacing from $1$ to $0.25\,\mathrm{Hz}$. A periodic Hann window on the 80 samples sums to 40. A 1 V peak, 10 Hz cosine gives $|X[40]|=20\,\mathrm V$ on the padded grid, and the corrected peak is $2(20\,\mathrm V)/40=1\,\mathrm V$.` }],
  lab: 'window-spectrum',
  labPrompt: 'Move the tone from 10 to 10.5 Hz and compare the two windows. Then increase zero padding and see what changes about the grid and the lobe width. Last, turn on the second tone and record for longer until each window shows two peaks on the dotted lines.',
  labModelNote: 'The tones are steady 1 V cosines without noise. The second tone lies 0.5 Hz above the first. Amplitudes are divided by the sum of the window weights, so a tone on a bin reads 1 V.',
  questions: [
    { prompt: 'You pad a 1 s record to obtain 0.1 Hz bin spacing. Can you infer that two tones 0.1 Hz apart are resolvable?', answer: 'The padding puts samples of the same spectrum on a 0.1 Hz grid. Both tones still have the spreading determined by the 1 s window. Test separability under the expected amplitudes and noise, and consider acquiring a longer record.' },
    { prompt: 'A periodic Hann window on 64 observations has sum 32. An isolated interior bin-centred cosine produces magnitude 8 V at its positive bin. Estimate its peak amplitude.', answer: m`Use $2(8\,\mathrm V)/32=0.50\,\mathrm V$. Divide by 32 even if the tapered record was padded to a longer transform.` },
  ],
  knowledgeCheck: check('windows-and-spectral-measurement', 'Pick a change that narrows the main lobe', {
    prompt: 'At a fixed sample rate, which change narrows the main lobe of the same window family in hertz?',
    choices: ['Acquire more samples', 'Append more zeros', 'Advance each frame by fewer samples'],
    correct: 0, explanation: 'The longer observation time narrows the window spectrum. The other changes increase sampling density on a frequency or time axis.',
  }),
  sources: [references.spectra, references.dft],
};
