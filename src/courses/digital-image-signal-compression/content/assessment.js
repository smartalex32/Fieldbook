function question(id, lessonId, prompt, choices, correct, explanation) {
  return { id, lessonId, prompt, choices, correct, explanation };
}

export const assessments = {
  exact: {
    id: 'exact-reconstruction-review', title: 'Review exact reconstruction',
    questions: [
      question('overhead', 'sample-representation', 'A lossless encoder reduces an eight-byte record to three payload bytes and adds a six-byte header. What can the byte count establish?',
        ['The stored record is one byte larger.', 'The stored record is five bytes smaller.', 'The decoded record has one extra byte.'], 0,
        'The stored size is 3 + 6 = 9 bytes. A lossless decoder can still reproduce the original eight bytes.'),
      question('prefix', 'entropy-and-prefix-codes', 'Which binary codebook allows a decoder to stop at an unambiguous leaf without separators?',
        ['0, 01, 11', '0, 10, 11', '1, 10, 01'], 1,
        'In 0, 10, 11, none of the three codewords is a prefix of another.'),
      question('state', 'predictive-residuals', 'A file starts at 24 °C and stores signed residuals +2, −1, −2 °C using a previous-sample predictor. What is the final sample?',
        ['21 °C', '22 °C', '23 °C'], 2,
        'Each residual updates the last decoded value. The sequence after the initial value is 26, 25, 23 °C.'),
    ],
  },
  transform: {
    id: 'rate-distortion-review', title: 'Review bit and error trade-offs',
    questions: [
      question('energy', 'cosines-and-wavelets', 'A real-valued orthonormal transform produces coefficients [8, 2, 0, 0]. What squared error energy is introduced by dropping the second coefficient?',
        ['2 squared levels', '4 squared levels', '8 squared levels'], 1,
        'The discarded coefficient is 2. An orthonormal transform preserves squared energy, so the reconstruction error energy is 2².'),
      question('step', 'coefficient-quantisation', 'The non-saturating step is 10 levels. What absolute error limit applies directly to a rounded coefficient?',
        ['2.5 levels', '10 levels', '5 levels'], 2,
        'Nearest-level rounding stays within half a step where no clipping or saturation occurs.'),
      question('domination', 'rate-distortion-and-metrics', 'A uses 1.2 bits/sample with an RMSE of 4 levels. B uses 1.2 bits/sample with an RMSE of 3 levels. What follows from these two measurements?',
        ['B dominates A on rate and RMSE.', 'A dominates B on rate and RMSE.', 'A and B trade rate for RMSE.'], 0,
        'B has the same rate and strictly lower error using the same reference and metric.'),
    ],
  },
  media: {
    id: 'still-and-moving-review', title: 'Review still images and video',
    questions: [
      question('block', 'recognising-artefacts', 'The strongest artefacts follow a regular rectangular grid across a flat wall. What should you examine first?',
        ['Discontinuities at block boundaries.', 'Prediction lag at a scene transition.', 'Ringing around isolated sharp edges.'], 0,
        'A visible regular grid is evidence for independently reconstructed block boundaries.'),
      question('format', 'image-format-design', 'A decoder must recreate the exact original JPEG file bytes after conversion. What claim is most relevant?',
        ['The conversion has high structural similarity.', 'The decoded image has the same pixel dimensions.', 'The conversion supports exact JPEG file reconstruction.'], 2,
        'Exact file reconstruction is stronger than matching decoded dimensions or visual content.'),
      question('reference', 'predictive-video', 'What reference should an encoder use when computing interframe residuals for a decoder that has already reconstructed the earlier frame?',
        ['The uncompressed frame before encoding.', 'The reconstructed frame available to the decoder.', 'The target frame after removing its residual.'], 1,
        'Both ends must form the same predictor from the available reconstructed reference.'),
    ],
  },
  evidence: {
    id: 'signal-evidence-review', title: 'Review measurement and resource contracts',
    questions: [
      question('derivative', 'scientific-data-compression', 'Samples 0.5 s apart each have at most 0.03 °C reconstruction error. What upper bound follows for the slope error using forward differences?',
        ['0.03 °C/s', '0.06 °C/s', '0.12 °C/s'], 2,
        'Two opposing errors can change the numerator by 0.06 °C. Divide by the 0.5 s interval.'),
      question('point', 'point-cloud-compression', 'A nearest-grid encoder uses a 0.02 m lattice spacing. What does its snapping rule guarantee in the absence of clipping?',
        ['At most 0.01 m displacement along each axis.', 'At most 0.01 m total displacement in three dimensions.', 'No two points share a decoded coordinate.'], 0,
        'Each coordinate moves at most half the grid step. The combined displacement and the possibility of point mergers require separate evaluation.'),
      question('pipeline', 'compression-resource-budget', 'Encoding, transfer and decoding can overlap at rates of 90, 80 and 100 original MB/s. What is the ideal steady-state upper bound?',
        ['90 MB/s', '80 MB/s', '100 MB/s'], 1,
        'The transfer stage is the slowest at 80 original MB/s. It therefore limits the ideal overlapped path.'),
    ],
  },
};

export const capstone = {
  id: 'field-station-compression-study',
  title: 'Field station compression study',
  description: 'Select one preview representation and a separate decision for the measurement archive. Show the evidence behind each.',
  task: 'Use the **Faint point source** image and the supplied **temperature record**. The preview can spend up to 2 bits per pixel and may tolerate up to 12 grey levels of maximum pixel error. The alarm archive must preserve every threshold decision at 21.6 °C and stay within 0.2 °C of every input sample.\n\nIn the [image lab](#course/digital-image-signal-compression/rate-distortion-and-metrics), compare both transforms and include header cost. Record the settings and a critical row. In the [measurement lab](#course/digital-image-signal-compression/scientific-data-compression), compare two rounding steps, list any changed decisions and report maximum absolute error and maximum slope change. If nothing fits, record which limit fails and name the raw or reversible fallback.\n\nReport a chosen setting, the test and its evidence for each archive. Say whether replay depends on a particular decoder, raw values or an operating assumption. Explain how you would re-run the study on data from the actual station.',
  criteria: [
    'Reproduce the dataset, transform and quantisation settings with the full stored-byte accounting.',
    'Verify the preview on both constraints and show errors at a relevant scanline.',
    'Verify alarm decisions and sample error independently and discuss the slope witness.',
    'State the decoder and retention assumptions and what field evidence would change the choice.',
  ],
  questions: [
    question('preview', 'rate-distortion-and-metrics', 'The preview limit is 2 bits/pixel and 12 levels maximum error. Which result qualifies on both measures?',
      ['1.8 bits/pixel and 11 levels', '1.6 bits/pixel and 14 levels', '2.2 bits/pixel and 10 levels'], 0,
      'Only the first choice is at or below both limits.'),
    question('archive', 'scientific-data-compression', 'An encoded record has 0.1 °C maximum error and changes one alarm decision. The archive requires at most 0.2 °C error and no changes. What follows?',
      ['It passes because the sample error is within tolerance.', 'It passes if the decoded and original means agree.', 'It fails because at least one alarm decision changed.'], 2,
      'The accepted record must meet both the numerical and decision requirements.'),
    question('retention', 'compression-resource-budget', 'A downstream team may need a new scientific calculation whose tolerance is unknown. What evidence supports keeping a reversible copy?',
      ['The preview still looks sharp under magnification.', 'The future calculation and error budget are unknown.', 'The lossy copy opens faster on the field computer.'], 1,
      'Visual fidelity and local speed do not establish an error contract for an unspecified use.'),
  ],
};
