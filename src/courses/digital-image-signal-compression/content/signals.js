import { sources } from './sources.js';

export default [
  {
    id: 'when-a-small-error-matters', title: 'When a small error matters', intro: true, minutes: 5,
    summary: 'Identify tasks that need stricter evidence than a pleasant preview.',
    concepts: [
      { title: 'Give each user a separate acceptance condition', text: 'At the field station, an operator checks a preview for a familiar pattern. A scientist reads the same event’s sensor record and asks whether a threshold was crossed. They can agree that the recording looks like the original and still need different copies.' },
      { title: 'Protect the result someone will act on', text: 'Choose what is supposed to survive. It could be speech intelligibility, the height of a surface, the timing of an alarm or a value calculated from several samples. Then test the reconstructed record with that task as well as measuring its storage cost.' },
    ],
    questions: [], sources: [sources.ssim, sources.zfp, sources.derivatives],
  },
  {
    id: 'audio-compression', title: 'Budget audio precision in time and frequency', minutes: 19,
    summary: 'Compare exact waveform archives with models of speech and perceived sound.',
    prerequisites: ['when-a-small-error-matters', 'cosines-and-wavelets', 'predictive-residuals'],
    concepts: [
      { title: 'Start with the waveform ledger', text: 'Pulse-code modulation represents each sampled amplitude as a number. Multiply samples per second by bits per sample and channel count to get raw bits per second. Lossless coding can predict successive samples and code exact residuals. A perceptual codec allocates fewer bits to errors likely to be masked by a louder sound nearby in frequency or time. A masked sound is present in the signal but hard for a listener to hear.' },
      { title: 'Choose a representation suited to the sound', text: 'Linear prediction estimates a sample from preceding samples and is useful for modelling speech. The modified discrete cosine transform (MDCT) uses overlapping windows for transform audio coding. The Opus codec combines a linear-prediction speech path and an MDCT-based path, including a hybrid mode. The packet format also carries information the receiver needs to decode the chosen mode.' },
      { title: 'Include delay in the listening test', text: 'A longer analysis window can describe sustained frequencies more precisely while accumulating more samples before encoding. It can also spread quantisation error around a transient, a sudden short sound such as a click. A conversation adds delay constraints from capture, encoding, packetisation, network buffering and playback. For an acoustic measurement, check timing and calibrated amplitude in the decoded waveform.' },
    ],
    examples: [{ title: 'Include both channels', text: 'Stereo with 48,000 samples per second per channel and 16 bits per sample needs 1,536,000 bits/s before file metadata. At a coded 96,000-bit/s payload, the payload rate is 16 times smaller. Network headers and packet timing can change the delivered rate.' }],
    questions: [{ prompt: 'What is the raw payload rate of mono audio at 16,000 samples per second and 16 bits per sample?', answer: 'There is one channel. Multiply 16,000 by 16 to get 256,000 bits/s or 256 kbit/s.' }],
    sources: [sources.stanford, sources.opus],
  },
  {
    id: 'scientific-data-compression', title: 'Validate compression against a measurement', minutes: 24, illustration: true,
    figureAfter: 'Distinguish codec precision from instrument accuracy',
    summary: 'Check absolute error, threshold changes and downstream sensitivity on reconstructed data.',
    prerequisites: ['when-a-small-error-matters', 'coefficient-quantisation', 'rate-distortion-and-metrics'],
    concepts: [
      { title: 'Choose whether to fix the rate or the tolerance', text: 'A reversible floating-point archive can retain exact values. A fixed-rate codec targets bits per block or value, allowing errors to vary with the data. A fixed-accuracy mode instead selects work to meet an absolute tolerance under its documented assumptions. The zfp compressor for floating-point arrays documents these modes and their conditions, including limits on the tolerance imposed by floating-point representation.' },
      { title: 'A derived result can amplify small sample errors', text: 'A forward difference subtracts adjacent samples and divides by their time separation. If each sample error is bounded by 0.1 °C and measurements are 0.2 s apart, opposite errors could change the estimated slope by 0.2 °C / 0.2 s = 1 °C/s. A difference divides the combined error by a small time interval. Always test the downstream estimate at the actual sampling rate.' },
      { title: 'Distinguish codec precision from instrument accuracy', text: 'Preserving samples within 0.1 °C of recorded values adds a limited numerical error. It provides no evidence about errors already present in the instrument or calibration. Preserve raw data, calibration version, missing values and units where the measurement is consequential. Compare close-to-threshold cases explicitly and document the tolerance and tested use.' },
    ],
    lab: 'measurement', labPrompt: 'Keep the alarm at 21.6 °C. Compare a 0.1 °C step with a 1 °C step and count where the decision changes despite a modest average error.',
    labModelNote: 'These are synthetic samples, a finite uniform quantiser, and one defined alarm rule. The result illustrates numerical fidelity and does not establish instrument performance.',
    examples: [{ title: 'A faint feature survives visually and loses quantitative signal', text: 'The Faint point source lab sums levels above a known reference background in a three-pixel-radius aperture. Before compression the sum is 158 level-pixels. Cosine blocks at step 20 give a sum of 115 level-pixels, a change of (115 − 158) / 158 ≈ −27.2%. The whole image still has a peak signal-to-noise ratio of 46.17 dB. It can pass a global display check while failing an aperture tolerance of ±5%.' }],
    related: ['rate-distortion-and-metrics'],
    questions: [{ prompt: 'Two consecutive samples each stay within 0.02 °C of the original values. With samples 0.1 s apart, what worst-case change in the forward difference does this per-sample bound allow?', answer: 'The two errors can oppose each other, giving 0.04 °C disagreement in their difference. Dividing by 0.1 s gives a bound of 0.4 °C/s.' }],
    sources: [sources.zfp, sources.derivatives],
  },
  {
    id: 'point-cloud-compression', title: 'Separate point geometry from attributes', minutes: 19,
    summary: 'Compare a spatial representation with the precision needed for geometry and attributes.',
    prerequisites: ['scientific-data-compression', 'sample-representation'],
    concepts: [
      { title: 'Keep position and attached value distinct', text: 'A point cloud is a collection of sampled positions, often with colour, intensity or classification attached to individual points. Geometry coding describes positions or occupied regions. Attribute coding describes the values attached to the reconstructed geometry. Point order, identity and metadata can also matter to a downstream reader.' },
      { title: 'Decide how a partition represents occupancy', text: 'A voxel is a cell in a three-dimensional grid. Snapping each point to its nearest grid lattice coordinate leaves at most half a cell of shift on each axis, provided there is no clipping. A hierarchical occupancy tree divides space into smaller cubes only where points exist, so it can skip large empty regions. Sparse and irregular scenes reward different encoder choices from dense surfaces. The Moving Picture Experts Group (MPEG) family includes geometry-based coding and coding that projects points onto flat images and compresses them with video codecs.' },
      { title: 'Validate the reconstructed geometry and use', text: 'Nearest-point distances reveal some local differences. A surface normal is the direction a surface faces. Surface-normal error, point density and meaningful feature measurements can expose different failure modes. A point collision during quantisation may merge attributes from different objects. Test the inspection quantity directly and verify coordinate units before judging acceptable precision.' },
    ],
    examples: [{ title: 'Bound nearest-grid position error', text: 'A cubic lattice step of 0.02 m permits component errors up to 0.01 m on all three axes. The Euclidean bound, the straight-line distance, is √3 × 0.01 m, about 0.0173 m. This bound assumes the same original-to-reconstructed correspondence and says nothing about attributes or point count.' }],
    questions: [{ prompt: 'With a nearest-grid step of 0.04 m, what largest axis-wise displacement can the snapping rule alone introduce?', answer: 'Half the step, 0.02 m. In three dimensions the total Euclidean displacement can be larger than 0.02 m.' }],
    sources: [sources.pointClouds, sources.zfp],
  },
  {
    id: 'compression-resource-budget', title: 'Measure storage, throughput and access together', minutes: 22,
    summary: 'Use end-to-end timings and input-specific error constraints to choose a representation.',
    prerequisites: ['audio-compression', 'predictive-video', 'scientific-data-compression', 'point-cloud-compression'],
    concepts: [
      { title: 'Pay attention to the bottleneck', text: 'Compression can reduce disk and network work and increase processor work. Time the decoder and encoder separately. Add transfer time and queue overhead for a serial path. Throughput is the amount of original data handled per second. When stages overlap in a steady pipeline, the slowest stage limits throughput. Startup, flush and tail delays still matter for individual requests.' },
      { title: 'Test the way the system reads', text: 'Some formats favour one sequential stream. Independently decodable chunks can improve selective reads, parallel decoding and damage recovery. Include chunk indexes, model resets and intermediate buffers in the resource ledger. Fixed-size compressed blocks can make random seeks simple, while variable-size blocks typically need offsets.' },
      { title: 'Record an experiment another engineer can repeat', text: 'Name the codec and version, preset, input layout, hardware, thread count, warm-up and timing boundary. Use a representative mix of small, large, smooth and noisy records. Report byte counts and quality against a fixed reference. Record who needs the original and the threshold or device change that would reopen the decision.' },
    ],
    examples: [{ title: 'Compare serial transfer', text: 'A 120 MB array takes two seconds to transfer over a 60 MB/s path. Compressing to 30 MB cuts transfer to 0.5 s. With 0.8 s encode time and 0.4 s decode time, the compressed end-to-end time is 1.7 s before setup overhead. If the link were 120 MB/s, the raw path would take 1 s and the compressed path 1.45 s.' }],
    questions: [{ prompt: 'Encoding takes 0.4 s, decoding takes 0.5 s, and a serial transfer saves 0.8 s of network time. What is the end-to-end change?', answer: 'The extra processing is 0.9 s against 0.8 s saved. The compressed path takes 0.1 s longer under the same serial assumptions.' }],
    sources: [sources.stanford, sources.zfp, sources.opus],
  },
];
