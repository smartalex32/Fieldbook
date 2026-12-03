const item = (id, lessonId, prompt, choices, correct, explanation) =>
  ({ id, lessonId, prompt, choices, correct, explanation });

export const clockCheck = {
  id: 'clocked-measurements-assessment',
  title: 'Audit an acquisition',
  description: 'Combine the sample-time grid, amplitude resolution and aliasing model.',
  questions: [
    item('time-and-level', 'sampled-signals',
      'A sensor starts at time zero and samples at 50 Hz with 0.1 K rounding steps. At index 10, which time and in-range error bound apply?',
      ['0.20 s and 0.05 K', '0.22 s and 0.05 K', '0.20 s and 0.10 K'], 0,
      'Ten intervals at 20 ms give 0.20 s. Rounding to the nearest grid level adds at most half a step.'),
    item('protect-tone', 'sampling-and-aliasing',
      'The measurement should retain 12 Hz, but a 38 Hz vibration reaches the 50 Hz converter input. Which change protects the 12 Hz result?',
      ['Place a 38 Hz stopband in a 50 Hz digital filter', 'Attenuate 38 Hz in the analogue path before sampling', 'Reduce the amplitude quantisation step'], 1,
      'At 50 Hz, 38 Hz folds to 12 Hz. Suppress the 38 Hz input before it reaches the sample clock.'),
  ],
};

export const systemsCheck = {
  id: 'discrete-systems-assessment',
  title: 'Explain a delayed trace',
  description: 'Connect system tests, convolution and correlation to explain a vibration record.',
  questions: [
    item('predict-delay', 'impulse-response-and-convolution',
      'A causal LTI system responds to a unit impulse with [0, 0, 1]. Given input [4, 1], which full output should you expect?',
      ['[4, 1, 0, 0]', '[0, 4, 1, 0]', '[0, 0, 4, 1]'], 2,
      'The impulse response delays by two samples. Superpose the two shifted responses and keep the tail.'),
    item('verify-delay', 'correlation-and-lag',
      'Correlate that output against the original input, with the output first. Where is the peak and what does it mean at 100 Hz?',
      ['−2 samples, output 20 ms later', '+2 samples, output 20 ms later', '+2 samples, output 200 ms later'], 1,
      'The second sequence moves later by two samples to align with the first. At 100 Hz each sample interval is 10 ms.'),
  ],
};

export const transformCheck = {
  id: 'transform-analysis-assessment',
  title: 'Connect poles, response and gain',
  description: 'Use the region of convergence before trusting a unit-circle response.',
  questions: [
    item('pole-and-roc', 'z-transform-and-stability',
      'A causal filter has impulse response h[n] = 0.5ⁿ for n ≥ 0. Which region describes its transform?',
      ['Inside radius 0.5, excluding the unit circle', 'Outside radius 0.5, including the unit circle', 'Outside radius 1, excluding the unit circle'], 1,
      'The geometric-series ratio is 0.5/z. It converges for radius strictly greater than 0.5.'),
    item('dc-gain', 'discrete-time-fourier-transform',
      'What steady output does a constant 3 K signal produce through this filter?',
      ['1.5 K', '3 K', '6 K'], 2,
      'The gain at DC is the sum of the taps, 1 / (1 − 0.5) = 2. Multiply 3 K by 2.'),
  ],
};

export const recordCheck = {
  id: 'finite-records-assessment',
  title: 'Inspect a spectral measurement',
  description: 'Use recorded duration, transform size and window weights to audit a tone claim.',
  questions: [
    item('timing-and-grid', 'dft-and-fft',
      'At 240 Hz, 120 measured samples are tapered and padded to 480 entries. Which aperture and bin spacing apply?',
      ['0.5 s and 0.5 Hz', '2 s and 0.5 Hz', '0.5 s and 2 Hz'], 0,
      'The measured aperture is 120 / 240 s. The displayed grid uses 480 points, giving 240 / 480 Hz.'),
    item('calibrated-amplitude', 'windows-and-spectral-measurement',
      'The preceding record uses a periodic Hann with sum 60. An isolated, centred interior positive bin has magnitude 15 V. Estimate the peak amplitude.',
      ['0.0625 V', '0.25 V', '0.50 V'], 2,
      'Use both conjugate contributions and the sum of recorded window weights. Two times 15 V divided by 60 gives 0.50 V.'),
  ],
};

export const filteringCheck = {
  id: 'filtering-and-resampling-assessment',
  title: 'Review a rate conversion',
  description: 'Check filter placement, causal delay and the effect of a recursive stage on timing.',
  questions: [
    item('new-nyquist', 'resampling',
      'A 200 Hz logger decimates by two. Which pair gives the new Nyquist limit and the apparent frequency of an unsuppressed 70 Hz tone?',
      ['50 Hz and 30 Hz', '50 Hz and 20 Hz', '100 Hz and 70 Hz'], 0,
      'The output rate is 100 Hz and its Nyquist limit is 50 Hz. A 70 Hz tone maps to −30 Hz, with magnitude 30 Hz for real data.'),
    item('latency', 'fir-filter-design',
      'An 11-tap symmetric low-pass filter operates before decimation. How much time delay does it contribute at the 200 Hz input rate?',
      ['25 ms', '50 ms', '55 ms'], 0,
      'The group delay is five samples at the clock that runs the filter, giving 5 / 200 s.'),
    item('feedback', 'iir-filter-design',
      'A stable recursive replacement meets the gain mask. What timing evidence is still needed before replacing the symmetric FIR?',
      ['Confirm the output still folds at half the new rate', 'Check passband group delay and waveform distortion', 'Measure latency only from the number of coefficients'], 1,
      'A stable recursive filter can meet a gain mask with nonlinear phase. Its delay must be measured across the wanted band.'),
  ],
};

export const capstone = {
  id: 'vibration-logger-project',
  title: 'Qualify a lower-rate vibration logger',
  description: 'The decision score measures five judgments about the baseline and averaging paths. Use the project rubric to score your implementation evidence separately.',
  task: [
    'A civil workshop logger stores acceleration at 80 Hz. The archive format requires 40 Hz. Use a synthetic two-second record with a 1 m/s² cosine at 5 Hz and a 0.6 m/s² cosine at 25 Hz, both starting at phase zero. The 5 Hz output must have peak amplitude at least 0.900 m/s². The folded component must be at most 0.060 m/s². The filter delay budget is 25 ms, excluding processing and transport.',
    'Implement four paths in code or a spreadsheet. Use unfiltered decimation as a baseline. Compare two and four passes of the causal two-tap average [0.5, 0.5] before decimation. Use initial rest and retain even input indices after filtering. Measure the output from input indices 80 through 158 inclusive (40 retained values) so each test tone spans an integer number of cycles. Convert interior bin magnitudes to peak amplitudes using twice the magnitude divided by 40. For the fourth path, design a five-tap symmetric Hann-windowed sinc with 12 Hz ideal cutoff and unit DC gain. Compute its two gains and delay using your coefficients. Use the decimation lab to cross-check the averaging paths after calculating the results.',
    'Submit the steps or code to reproduce your result, the filter coefficients, both amplitudes and delay for each path, and a decision against the three limits. Include at least one impulse or constant-input test. State what you would verify before adopting the design for a continuous band of real measurements.',
  ].join('\n\n'),
  criteria: [
    'Acquisition and alignment (2 points). Award 1 for reproducing the stated 80 Hz input and 1 for using the 40 Hz output and stated steady observation interval.',
    'Spectral evidence (2 points). Award 1 for identifying the 15 Hz folded component in the baseline and 1 for correct one-sided peak amplitudes at 5 and 15 Hz.',
    'Filter evidence (2 points). Award 1 for giving reproducible coefficients and a limiting-case test and 1 for calculating delay at the input clock.',
    'Decision (2 points). Award 1 for applying all three numerical limits to each comparison and 1 for choosing a path supported by the evidence.',
    'Limits (2 points). Award 1 for distinguishing the two tested frequencies from full passband and stopband masks and 1 for specifying a follow-up check across frequency or under real measurement conditions.',
  ],
  questions: [
    item('baseline-alias', 'resampling',
      'After unfiltered decimation, where does the unwanted 25 Hz tone appear?',
      ['5 Hz', '15 Hz', '20 Hz'], 1,
      'The output sample rate is 40 Hz. The 25 Hz tone aliases to the magnitude of 25 − 40 Hz.'),
    item('measure-amplitude', 'dft-and-fft',
      'Which rectangular-window, 40-point output bins hold the positive-frequency parts of the two test tones?',
      ['5 and 15', '5 and 25', '10 and 30'], 0,
      'The output sample rate and transform length give a 1 Hz grid. The measured frequencies are 5 and 15 Hz.'),
    item('delay-clock', 'fir-filter-design',
      'What filter delay should you report for four averaging passes at the input clock?',
      ['12.5 ms', '25 ms', '50 ms'], 1,
      'The cascade has five symmetric taps and a centre at index 2. Two intervals at 80 Hz are 25 ms.'),
    item('filter-selection', 'fir-filter-design',
      'Which tested path meets all three tone and filter-delay limits?',
      ['Unfiltered decimation', 'Two averaging passes followed by decimation', 'Four averaging passes followed by decimation'], 2,
      'Four passes retain about 0.925 m/s² at 5 Hz, leave about 0.057 m/s² at 15 Hz and give 25 ms of delay. Two passes leave about 0.185 m/s² at 15 Hz.'),
    item('evidence-scope', 'resampling',
      'What extra evidence is needed for a continuous-band use case?',
      ['Compare gain across the full wanted and alias-producing bands', 'Pad the same output until the bin spacing is below 0.1 Hz', 'Check the same two frequencies with more numerical precision'], 0,
      'The two test tones exercise specific gains only. A band requirement needs evidence across the specified frequencies.'),
  ],
};
