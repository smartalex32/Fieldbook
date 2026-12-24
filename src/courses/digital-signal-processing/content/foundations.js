import { check, references } from './teaching.js';

const m = String.raw;

export const sampledSignals = {
  id: 'sampled-signals',
  prerequisites: ['what-is-a-digital-signal'],
  title: 'From a measurement to a sequence',
  summary: 'Convert a sample index to time and distinguish the sample clock from amplitude rounding.',
  outcome: 'Read a sampled measurement with the correct time axis and units.',
  minutes: 9,
  markdown: true,
  intuition: 'A cold-room logger sends five temperatures and a clock rate. The array gives their order. The clock tells you when to draw them on a chart.',
  figureAfter: 'The clock sets the horizontal grid',
  conceptFigures: { 'Rounding sets the vertical grid': ['rounding-steps', 'clipping'] },
  lab: 'sampler',
  labPrompt: 'Start with 2 readings a second and steps of 0.5 °C. Raise the sample rate and see which grid changes. Then make the steps smaller. Last, lower the top of the range to 19 °C and compare the errors with the half-step band.',
  labModelNote: 'The curve is an invented room temperature that changes much faster than a real one, so that four seconds show the effect. The clock and the levels are exact.',
  concepts: [
    {
      title: 'The clock sets the horizontal grid',
      text: m`A **continuous-time signal** assigns a value to each instant. A **sample** is a measurement at one instant. Store regularly spaced samples as the discrete-time sequence $x[n]$, where $n=0$ labels the first reading.

$$
T_s=1/f_s,\qquad t_n=t_0+nT_s.
$$

The sampling interval $T_s$ is in seconds. The sample rate $f_s$ is in hertz (samples per second), and $t_0$ and $t_n$ are times in seconds. At $f_s=2\,\mathrm{Hz}$, every index step takes $0.50\,\mathrm{s}$. Five readings span four intervals from first to last.`,
    },
    {
      title: 'Rounding sets the vertical grid',
      text: m`A digital sensor separately rounds amplitudes to representable values. This is **quantisation**. For rounding to the nearest level on a uniform grid with step $q$, the magnitude of the rounding error is at most $q/2$ when the input is within the converter's supported range. Both $q$ and the error have the units of the measurement. A reading of $18.37\,{}^\circ\mathrm{C}$ on a $0.1\,{}^\circ\mathrm{C}$ grid becomes $18.4\,{}^\circ\mathrm{C}$.

**Clipping** occurs when the signal goes beyond the range that the converter can represent. The reported value then sticks at the end of the range. The half-step error bound describes rounding within range. Timing, amplitude resolution and input range are three specifications to record separately.`,
    },
  ],
  examples: [{ title: 'Label a temperature record', text: m`A logger starts at $t_0=0$ and samples at $4\,\mathrm{Hz}$. Its interval is $1/(4\,\mathrm{s}^{-1})=0.25\,\mathrm{s}$. Index 3 labels the fourth reading at $3(0.25\,\mathrm{s})=0.75\,\mathrm{s}$.` }],
  questions: [
    { prompt: 'A record contains 11 readings at 5 Hz. How much time passes between the first and last readings?', answer: m`There are $11-1=10$ intervals of $1/(5\,\mathrm{Hz})=0.20\,\mathrm{s}$. The span is $2.0\,\mathrm{s}$.` },
    { prompt: 'A logger updates twice as often with the same 0.1 °C quantisation step. What changes?', answer: 'The time between measurements halves. The amplitude grid stays at 0.1 °C per level, with up to 0.05 °C rounding error for an in-range reading.' },
  ],
  knowledgeCheck: check('sampled-signals', 'Read a sample clock', {
    prompt: 'Samples start at time zero and arrive at 20 Hz. When was sample index 4 taken?',
    choices: ['0.05 s', '0.20 s', '0.25 s'], correct: 1, explanation: 'The interval is 0.05 s. Index 4 is four intervals after index zero.',
  }),
  takeaways: 'Keep the sample clock, first timestamp, physical units and amplitude grid with the array.',
  sources: [references.sampling, references.quantisation],
};

export const samplingAndAliasing = {
  id: 'sampling-and-aliasing',
  title: 'Sampling and aliasing',
  summary: 'Predict the frequency a sampler will report and decide which frequencies to filter out before taking readings.',
  outcome: 'Predict an alias for a real tone, and specify a sampling rate and analogue filter with a transition band.',
  minutes: 13,
  markdown: true,
  prerequisites: ['what-the-clock-can-miss', 'sampled-signals'],
  figureAfter: 'Different tones can share the same samples',
  conceptFigures: {
    'Different tones can share the same samples': 'folding-ruler',
    'Protect the band before the samples exist': ['spectral-copies', 'sinc-rebuild'],
    'Read attenuation as a ratio': 'decibel-ladder',
    'Leave room below the Nyquist frequency': ['nyquist-sine', 'filter-headroom'],
  },
  intuition: 'A vibration trace from a workshop fan shows a slow oscillation. A faster vibration can leave exactly those same points on a sparse sampling grid.',
  concepts: [
    {
      title: 'Different tones can share the same samples',
      text: m`One full turn covers $2\pi$ radians, the angle unit used in sine and cosine. Dividing the tone frequency by the sample rate gives turns per clock tick. At 80 samples a second, a 25 Hz tone makes $25/80\approx0.31$ of a turn between ticks.

A tone of frequency $f$ hertz advances by $\omega=2\pi f/f_s$ radians per sample. For integers $n$ and $k$, adding $k f_s$ to $f$ lets the wheel slip $k$ extra turns between ticks. This changes the cosine argument at sample $n$ by $2\pi kn$, a whole number of turns. A real zero-phase cosine also has the same values at $f$ and $-f$. **Aliasing** is this ambiguity between waveforms after sampling.

To predict the apparent frequency of a real tone, subtract the nearest integer multiple of $f_s$ and take the magnitude. The result lies from zero to $f_s/2$, the **Nyquist frequency**. For a tone with arbitrary phase, reflection across zero also reverses the sign of the phase in the cosine representation.`,
    },
    {
      title: 'Protect the band before the samples exist',
      text: m`A **band-limited** real signal contains frequencies only within a set range, here from $-B$ to $B$ hertz. Sampling repeats that range at intervals of $f_s$ hertz. If $f_s>2B$ and the sampler is ideal, the copies fit without overlapping. With an unlimited, exact sequence, ideal low-pass interpolation reconstructs the band-limited waveform. The curve placed at each sample to fill the gaps is a **sinc**, $\operatorname{sinc}(u)=\sin(\pi u)/(\pi u)$, with limit 1 at the dimensionless argument $u=0$. A finite record and a real filter approximate these ideal conditions.`,
    },
    {
      title: 'Read attenuation as a ratio',
      text: m`**Gain** compares output to input. A **decibel (dB)** describes that ratio on a logarithmic scale. Unity gain is $0$ dB. For amplitude gain $A$, use $20\log_{10} A$. For power gain $P$, use $10\log_{10} P$. When power is proportional to amplitude squared with the same proportionality on both sides, the two calculations agree. For example, halving the amplitude gives $20\log_{10}(0.5)\approx -6$ dB. The power becomes one quarter, which gives $10\log_{10}(0.25)\approx -6$ dB. Either result describes about 6 dB of attenuation. [Refresh logarithmic ratios](#course/applied-engineering-mathematics/exponentials-and-logarithms).`,
    },
    {
      title: 'Leave room below the Nyquist frequency',
      text: m`At the Nyquist frequency a sine starting at zero samples to all zeros, so leave room below that boundary.

Before the first digitisation, an analogue **anti-alias filter** reduces components that could fold into the band of interest. Its transition from wanted to suppressed frequencies requires headroom. Filtering the samples later treats an alias and any genuine tone at that apparent frequency together.`,
    },
  ],
  lab: 'aliasing',
  labPrompt: 'Start at 25 Hz, then move the source to 55 Hz. Compare each continuous curve with the sample dots and check the apparent frequency. Keep the source at 55 Hz and raise the sample rate. At 110 Hz the tone is exactly at the limit. Raise the rate once more.',
  labModelNote: 'The two curves are synthetic zero-phase cosines. The sampler captures exact amplitudes at uniform times.',
  examples: [{ title: 'Explain a 25 Hz reading', text: m`A 55 Hz zero-phase cosine sampled at $80\,\mathrm{Hz}$ has signed representative $55-80=-25\,\mathrm{Hz}$. Its samples match those of a 25 Hz cosine. A separate acquisition with a sufficiently high sample rate and suitable analogue bandwidth can distinguish the two physical frequencies.` }, { title: 'Set a sensor filter requirement', text: m`Preserve vibration up to $30\,\mathrm{Hz}$ and sample at $100\,\mathrm{Hz}$. A known $75\,\mathrm{Hz}$ disturbance folds to $25\,\mathrm{Hz}$. To reduce a $2\,\mathrm{m/s^2}$ disturbance to $0.05\,\mathrm{m/s^2}$, require analogue amplitude gain at most $0.05/2=0.025$ at $75\,\mathrm{Hz}$. The gain in decibels is $20\log_{10}(0.025)\approx -32\,\mathrm{dB}$, so specify at least $32\,\mathrm{dB}$ of attenuation there. A conservative specification checks the stopband at and above $50\,\mathrm{Hz}$, leaving a $30$–$50\,\mathrm{Hz}$ transition from the wanted band. Verify other alias-producing frequencies for the actual sensor.` }],
  applications: 'If a measurement needs content through 30 Hz, a rate of 100 Hz leaves 20 Hz between the wanted band edge and Nyquist. Specify how much out-of-band attenuation is required and check that the analogue filter achieves it.',
  questions: [
    { prompt: 'An 80 Hz sampler records a 95 Hz cosine. What apparent frequency results?', answer: m`Subtract one sample-rate multiple: $95-80=15\,\mathrm{Hz}$. The real cosine appears at 15 Hz, below the 40 Hz Nyquist frequency.` },
    { prompt: 'Can a 15 Hz digital rejection filter establish whether a measured 15 Hz component was present before sampling?', answer: 'The digital filter suppresses all sampled content at 15 Hz. Establishing its origin requires acquisition evidence, such as a controlled repeat at a higher rate with known analogue filtering.' },
  ],
  knowledgeCheck: check('sampling-and-aliasing', 'Trace an alias', {
    prompt: 'Where does a 70 Hz real tone appear when sampled at 100 Hz?',
    choices: ['20 Hz', '30 Hz', '50 Hz'], correct: 1, explanation: 'Subtract 100 Hz to obtain −30 Hz, then reflect to 30 Hz for the real tone.',
  }),
  sources: [references.sampling, references.spectra],
};

export const discreteSystems = {
  id: 'discrete-lti-systems',
  title: 'Test a discrete-time system',
  summary: 'Check how a processing rule responds when you double an input, delay it or limit its size.',
  outcome: 'Distinguish linearity, time invariance, causality and stability with concrete tests.',
  minutes: 11,
  markdown: true,
  prerequisites: ['what-a-discrete-system-does', 'sampled-signals'],
  figureAfter: 'A sum of delayed readings',
  conceptFigures: { 'Test the rule by changing the input': ['linearity-test', 'shift-test'], 'Check future samples and output bounds': ['future-sample', 'bounded-output'] },
  lab: 'system-tests',
  labPrompt: 'Start with the two-point average and a scale of −1. Both orders give the same output. Choose “size” and try the same scale. Then choose “× index”, set the scale back to 1 and set a delay of 1.',
  labModelNote: 'Readings before index 0 are zero. A rule that passes for this input has not been proved to pass for every input. One mismatch is enough to show that it fails.',
  intuition: 'A controller averages each temperature reading with its predecessor. You need to know if the same change in the input has the same effect at different times.',
  concepts: [
    {
      title: 'A sum of delayed readings',
      text: m`A **discrete-time system** maps an input sequence $x[n]$ to an output $y[n]$. A **difference equation** specifies the output from indexed inputs and sometimes earlier outputs. In the two-point average

$$
y[n]=0.5x[n]+0.5x[n-1],
$$

$x[n]$ and $y[n]$ have the same physical unit and both weights are dimensionless. The term $x[n-1]$ is a delay of one sample.`,
    },
    {
      title: 'Test the rule by changing the input',
      text: m`**Linearity** means scaling and adding inputs scales and adds their outputs by the same amounts. The two-point average distributes over an input sum and a scale factor, so it is linear. Taking the absolute value fails the scale test at a factor of $-1$.

**Time invariance** means delaying the input by $d$ samples delays the output by $d$ samples for every integer shift $d$. The average always uses the same relative offsets. Multiplying each input by its absolute sample index fails this test. A system with both properties is **linear time-invariant (LTI)**.

For a streaming rule, specify how earlier samples and state are supplied. Resetting at a fixed clock time or shortening the average at the left edge can change the time-shift test. The LTI model here assumes that the readings before the start are treated the same way every time.`,
    },
    {
      title: 'Check future samples and output bounds',
      text: m`A **causal** rule needs only present and past inputs. A centred average that requires $x[n+1]$ needs a future sample when reporting at time index $n$.

A signal is **bounded** when its size never exceeds some fixed number. **Bounded-input bounded-output stability** means each input with a finite amplitude bound produces a bounded output. If each input magnitude is at most $A$, the two-point average has magnitude at most $0.5A+0.5A=A$, in the same units. An ideal running sum driven by a constant nonzero input grows without bound.`,
    },
  ],
  examples: [{ title: 'Identify the startup condition', text: 'A logger computes the two-point average with earlier temperatures defined as zero deviations from its reference temperature. A 4 K deviation on the first sample produces 2 K, and if the next deviation is 6 K it produces 5 K. A previous reading of 4 K rather than zero would change the first output to 4 K.' }],
  questions: [
    { prompt: 'Is the discrete-time advance \\(y[n]=x[n+2]\\) linear?', answer: 'Yes. Evaluating a weighted sum of inputs at $n+2$ gives the same weighted sum of their separate outputs.' },
    { prompt: 'Is the discrete-time advance \\(y[n]=x[n+2]\\) time invariant?', answer: 'Yes. Delaying the input by an integer $k$ produces $x[n+2-k]$, the same result as delaying the original output by $k$.' },
    { prompt: 'Is the discrete-time advance \\(y[n]=x[n+2]\\) causal?', answer: 'No. The output at $n$ depends on the input two samples in the future.' },
    { prompt: 'Is the discrete-time advance \\(y[n]=x[n+2]\\) bounded-input bounded-output stable?', answer: 'Yes. Every output is a copy of an input sample, so any uniform bound on the input magnitude also bounds the output.' },
    { prompt: 'A 2 Hz logger averages the current and previous readings. How old is the older reading?', answer: m`The difference is one interval, $1/(2\,\mathrm{Hz})=0.50\,\mathrm{s}$.` },
  ],
  knowledgeCheck: check('discrete-lti-systems', 'Check time invariance', {
    prompt: 'Which rule is linear and time invariant for sequences defined at every integer?',
    choices: ['Multiply by the current index', 'Take the magnitude of the current value', 'Subtract the previous value from the current value'],
    correct: 2, explanation: 'Subtraction commutes with scaling, addition and shifts. The indices used are relative to the output time.',
  }),
  sources: [references.systems],
};

export const convolution = {
  id: 'impulse-response-and-convolution',
  title: 'Impulse response and convolution',
  summary: 'Use a system’s response to one sample to predict its full output.',
  outcome: 'Compute a linear convolution and explain how memory creates a tail.',
  minutes: 13,
  markdown: true,
  prerequisites: ['discrete-lti-systems'],
  figureAfter: 'One sample tests the system',
  conceptFigures: { 'Products at coincident indices add': 'convolution-copies' },
  intuition: 'A short tap produces a sequence of readings from a vibration sensor. In a linear time-invariant model, two taps contribute two shifted copies of that response.',
  concepts: [
    {
      title: 'One sample tests the system',
      text: m`The **unit impulse** $\delta[n]$ equals 1 at index zero and 0 elsewhere. An **impulse response** $h[n]$ is the output of a system at rest when driven by that impulse. For a filter that preserves physical units, use $h[n]$ as a dimensionless response per unit input.

For a finite input, each sample $x[k]$ multiplies a copy of the unit impulse shifted to index $k$. Linearity and time invariance let you add the corresponding shifted responses.`,
    },
    {
      title: 'Products at coincident indices add',
      text: m`The output at index $n$ is the sum of all the contributions that land there. Each input sample starts a shifted copy of the impulse response and sets its scale. This addition is **linear convolution**.

$$
y[n]=(x*h)[n]=\sum_{k=-\infty}^{\infty}x[k]h[n-k].
$$

The indices $n,k$ count samples. The output unit is the product of the units used for $x$ and $h$. With two zero-extended input arrays of lengths $P$ and $Q$ starting at index zero, the full result has $P+Q-1$ entries at indices $0$ to $P+Q-2$, including any zeros at the edges. Convolving with $\delta[n-d]$ delays a sequence by $d$ samples.

A causal linear time-invariant system has $h[n]=0$ for negative $n$. Bounded-input bounded-output stability requires and is guaranteed by a finite sum $\sum_n|h[n]|$. For an input with amplitude bound $A$, the output magnitude is bounded by $A\sum_n|h[n]|$.`,
    },
  ],
  examples: [{ title: 'Compute a sensor smoothing tail', text: m`Take $x=[2,-1]$ in $\mathrm{m/s^2}$ and dimensionless $h=[0.5,0.5]$. Add $2h=[1,1,0]$ and $-h$ delayed a sample, $[0,-0.5,-0.5]$. The output is $[1,0.5,-0.5]\,\mathrm{m/s^2}$. A sample still contributes after the record ends under zero extension.` }],
  lab: 'convolution',
  labPrompt: 'Select input index 1 to see the negative copy of the response. Then select index 2 and identify which contribution creates the last output sample.',
  labModelNote: 'The input is an invented vibration record. Samples outside both short records are zero, and the output keeps its full tail.',
  questions: [
    { prompt: 'Convolve acceleration samples [3, 1] with the dimensionless response [1, −1].', answer: m`Add $[3,-3,0]$ and $[0,1,-1]$ to get $[3,-2,-1]\,\mathrm{m/s^2}$ when the input uses those units. The response implements the current sample minus the previous one.` },
    { prompt: 'A filter keeps only the first input-length samples of its convolution. What assumption should an engineer document?', answer: 'Document the prehistory and the decision to truncate the output tail. In streaming use, preserve the state across blocks so the tail contributes to subsequent samples.' },
  ],
  knowledgeCheck: check('impulse-response-and-convolution', 'Keep the convolution tail', {
    prompt: 'A zero-extended four-sample record is convolved with a three-tap response. How many entries are in the full output?',
    choices: ['4', '6', '7'], correct: 1, explanation: 'The last possible contribution is at index 3 + 2 = 5. Index zero through five gives six entries.',
  }),
  sources: [references.systems],
};

export const correlation = {
  id: 'correlation-and-lag',
  title: 'Correlation and signed lag',
  summary: 'Slide a template against a trace and interpret the sign of the best lag.',
  outcome: 'Use linear cross-correlation to estimate the delay of a repeated feature and identify ambiguous peaks.',
  minutes: 11,
  markdown: true,
  prerequisites: ['impulse-response-and-convolution'],
  figureAfter: 'Slide, multiply and sum',
  conceptFigures: { 'A tall peak needs context': 'peaks-need-context' },
  lab: 'correlation',
  labPrompt: 'The template starts at lag 0. Slide it until the score is largest and read the delay. Then choose the repeating trace and look for other lags that score as well. Last, choose the trace with an offset that climbs from left to right. Find the lag with the largest score and compare it with the start of the shape. Then move the start of the shape and check the largest score again.',
  labModelNote: 'The traces are invented, without noise, and use a 100 Hz clock. The trace comes first and the template second, as in the formula. The offset grows to 24, far above the shape itself, so the last lag scores highest wherever the shape starts.',
  intuition: 'Two sensors register the same bench vibration with different timestamps. Sliding one short trace along the other can show which sensor observed the feature later.',
  concepts: [
    {
      title: 'Slide, multiply and sum',
      text: m`**Cross-correlation** computes a sum of paired products for every relative shift, or **lag**. Use the measured trace $x$ first and template $s$ second:

$$
r_{xs}[\ell]=\sum_n x[n]s^*[n-\ell].
$$

The star on $s$ is complex conjugation, meaning the imaginary part changes sign. For real readings it leaves the values as they are. Both sequences are extended by zero. The lag $\ell$ counts samples and the score has the product of their units. A positive lag moves the template later. This sum is convolution with the reversed, conjugated template $s^*[-n]$.`,
    },
    {
      title: 'A tall peak needs context',
      text: m`If the two traces have the same shape and the peaks point the same way, look for a single largest positive score. Convert its lag to seconds by dividing by the shared rate $f_s$ in hertz. Swapping the two inputs reverses the lag axis and conjugates the scores.

**Autocorrelation** uses the same signal twice; for a finite real record its zero-lag score is the sum of squared samples.

Offsets and varying amplitudes can dominate raw correlation, and periodic signals can produce competing peaks.

If shape matters more than amplitude, compare equal-length fully overlapping regions after removing their means and dividing the dot product by the product of the two centred vector lengths. Reject constant regions, for which that denominator is zero. Treat a repeating peak as an ambiguity and report the lag range and overlap used.`,
    },
  ],
  examples: [{ title: 'Find a delayed pair of readings', text: m`Let $s=[1,-1]$ and $x=[0,0,1,-1,0]$, both in $\mathrm{m/s^2}$. At $\ell=2$, products $1(1)+(-1)(-1)$ give $2\,\mathrm{m^2/s^4}$. At each adjacent lag the overlapping opposite-sign pair gives $-1\,\mathrm{m^2/s^4}$. With a shared $100\,\mathrm{Hz}$ clock the trace is later by $2/(100\,\mathrm{s}^{-1})=20\,\mathrm{ms}$.` }],
  questions: [
    { prompt: 'In the worked correlation example, what sample lag contains the peak if the delayed trace is the second input?', answer: m`Swapping the arguments replaces $\ell$ with $-\ell$ for real readings. The peak is at $-2$ samples under the stated argument order.` },
    { prompt: 'In a correlation trace sampled at 100 Hz, what time offset corresponds to lag −2 samples?', answer: m`Each sample is 10 ms apart, so the signed time offset is −20 ms under the stated argument order.` },
    { prompt: 'Two vibration traces repeatedly peak at lags separated by 40 samples at 200 Hz. What should you report?', answer: m`The peaks are $40/(200\,\mathrm{Hz})=0.20\,\mathrm{s}$ apart. Report the candidate lags and use a justified delay bound or a nonrepeating feature to identify one.` },
  ],
  knowledgeCheck: check('correlation-and-lag', 'Interpret a signed lag', {
    prompt: 'Using trace first and template second, what does a peak at +5 samples mean for a same-polarity isolated match?',
    choices: ['The trace feature arrives five samples later', 'The trace feature arrives five samples earlier', 'The records must have different sample rates'],
    correct: 0, explanation: 'At positive lag the template is shifted to later indices to align with the trace.',
  }),
  sources: [references.correlation],
};
