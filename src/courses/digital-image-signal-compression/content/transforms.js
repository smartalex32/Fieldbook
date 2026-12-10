import { sources } from './sources.js';

export default [
  {
    id: 'what-can-the-decoder-reconstruct', title: 'What can the decoder reconstruct?', intro: true, minutes: 5,
    summary: 'Separate a change of coordinates from a decision to discard detail.',
    concepts: [
      { title: 'Describe a block by familiar shapes', text: 'A patch of sky has a mean brightness and a gentle variation. You can store every pixel, or describe the variation by how much of each familiar pattern it contains. The weights of those patterns are called coefficients.' },
      { title: 'Spend a small budget on visible differences', text: 'Changing coordinates can preserve the whole patch. Rounding its coefficients or discarding some of them can change the reconstruction. Measure the result in the units that matter to the person who will use it.' },
    ],
    questions: [], sources: [sources.stanford, sources.brandeis],
  },
  {
    id: 'cosines-and-wavelets', title: 'Compare cosine and wavelet representations', minutes: 25, illustration: true,
    figureAfter: 'Wavelets compare neighbours at several scales',
    summary: 'Use weighted sums and compare how two invertible transforms represent a signal.',
    prerequisites: ['what-can-the-decoder-reconstruct', 'sample-representation'],
    concepts: [
      { title: 'Measure the amount of each pattern', text: 'Take a weighted sum by multiplying each sample by the pattern value at the same position and adding the products. A basis is a set of patterns that can be added in weighted amounts to rebuild any block of that size. The squared length of a pattern is the sum of its squared values. In an orthonormal basis each pattern has squared length one, and the weighted sum of any two different patterns is zero. Those conditions let the decoder reconstruct by adding every pattern scaled by its coefficient. The sum of squared samples equals the sum of squared coefficients in exact arithmetic.' },
      { title: 'Cosine patterns spread across the block', text: 'The discrete cosine transform (DCT) uses a flat pattern and patterns that oscillate at increasing rates. A pattern with more oscillations across the block has a higher frequency. The flat term, often called direct current (DC), captures the mean at a chosen normalisation. An abrupt edge can activate several oscillatory terms, while a smooth ramp may fit mostly into a few. Transform coding relies on this concentration. The transform itself keeps one coefficient for every sample.' },
      { title: 'Wavelets compare neighbours at several scales', text: 'A wavelet transform compares nearby samples, then repeats the comparison on a coarser copy of the signal. The Haar wavelet is the simplest case. It works on pairs of neighbours. For an orthonormal Haar pair, divide the sum and the difference of the neighbours by the square root of two. The scaled sums form a coarse, low-frequency copy. Apply the same operation to those values for the next coarser level. Fine-scale coefficients indicate where local changes occur. The 5/3 wavelet in JPEG 2000, a still-image format from the Joint Photographic Experts Group (JPEG), can use integer lifting, a sequence of integer steps with prescribed rounding, to permit exact reconstruction. Haar is a different basis and supplies the short trace here.' },
    ],
    examples: [{ title: 'Follow a two-sample Haar split', text: 'For [6, 2], the coarse and detail coefficients are 8 / √2 and 4 / √2. Invert with (8 + 4) / 2 and (8 − 4) / 2 to recover 6 and 2. Zeroing the detail produces [4, 4]. The original squared energy is 40, split into 32 for the coarse and 8 for the detail coefficient.' }],
    lab: 'transform', labPrompt: 'Choose Edge and retain two coefficients. Compare the remaining error for the cosine and Haar bases. Then retain all eight and inspect the reconstruction.',
    labModelNote: 'Haar retains coarse-to-fine coefficients in spatial order within each scale. The cosine transform retains low-to-high frequencies. These orders are deliberately fixed and may differ from the best coefficient ranking for a particular signal.',
    questions: [{ prompt: 'A constant eight-sample block has value 5 at every position. What happens if a DCT reconstruction retains the flat pattern alone?', answer: 'The flat pattern coefficient is 5√8 for an orthonormal basis. All other patterns have coefficient zero. Multiplying the constant pattern, whose samples are 1/√8, by 5√8 reconstructs every sample as 5.' }],
    sources: [sources.stanford, sources.jpeg2000],
  },
  {
    id: 'coefficient-quantisation', title: 'Round coefficients to an agreed step', minutes: 19,
    summary: 'Trace scalar quantisation and account for the perturbation it introduces.',
    prerequisites: ['cosines-and-wavelets'],
    concepts: [
      { title: 'A quantiser deliberately combines nearby values', text: 'A scalar quantiser maps each input independently to one of a set of representable values. Round the input divided by the step to get a quantised index, then multiply that index by the step at the decoder. A vector quantiser selects a representative vector for a block of inputs and sends its index. Its codebook is the shared list of those representative vectors. Both kinds require the same rules or codebook at both ends.' },
      { title: 'Bound the error where the rounding happens', text: 'Nearest-level rounding with step size \\(\\Delta\\) gives at most \\(\\Delta/2\\) error in the input’s units, provided the levels span the input. Saturation happens when an input lies beyond the outermost level and is clipped, which can give a larger error. In a transform codec this statement applies to a coefficient. It cannot usually be read as an individual pixel bound after multiple coefficient errors combine in the inverse transform.' },
      { title: 'The distribution changes along with the error', text: 'Larger steps send more small coefficients to zero and typically reduce the coded rate with the same encoder. A frequency-weighted table can coarsen fine spatial details more strongly than low-frequency coefficients. A step that looks acceptable on a photograph may erase faint calibration marks.' },
    ],
    examples: [{ title: 'Round a signed coefficient', text: 'Take a coefficient of −11 grey-level units and a step of 6 grey-level units. The nearest index is −2, so the reconstruction is −12 units. The signed change, reconstructed minus original, is −1 unit. The magnitude of the change lies within 3 units.' }],
    questions: [{ prompt: 'For coefficient +17 and step 8 in the same units, what value does nearest-level reconstruction produce?', answer: 'Compute 17 / 8 = 2.125 and round to index 2. The decoded coefficient is 2 × 8 = 16 units.' }],
    equationNotation: { '\\Delta': 'Quantiser step size in the units of the quantity being rounded.' },
    sources: [sources.brandeis, sources.stanford],
  },
  {
    id: 'rate-distortion-and-metrics', title: 'Choose an operating point on a rate–distortion plot', minutes: 23,
    summary: 'Compare size, average error and severe local errors against independent limits.',
    prerequisites: ['coefficient-quantisation', 'sample-representation'],
    concepts: [
      { title: 'Compare choices against two limits', text: 'Rate is the stored bits for each original sample under a stated overhead policy. Distortion is a stated measure of how far reconstruction departs from the reference. A rate–distortion plot pairs these two measurements for every encoder setting. A setting is dominated if another costs no more and has no greater distortion, with at least one strict improvement.' },
      { title: 'Choose an error measure before maximising it away', text: 'Mean squared error (MSE) averages the squared sample errors. Its square root is root mean square error (RMSE), in the sample’s units. Peak signal-to-noise ratio (PSNR) reports the ratio of squared full-scale sample value to MSE in decibels. \\[\\mathrm{PSNR} = 10\\log_{10}(L^2/D)\\] Here \\(L\\) is the full-scale peak in sample units, and \\(D\\) is the mean squared error in squared sample units. A zero error has unbounded PSNR. Compare PSNR across settings only for the same signal range and sampling convention.' },
      { title: 'One number can hide the failure mode', text: 'Structural similarity (SSIM) compares local image structure and contrast as well as brightness. A visual asset can use a viewing test and a perceptual measure. A measurement archive may instead require maximum absolute error, error near a threshold or preservation of a derived flow. The same small average can represent either many tiny errors or one consequential mistake.' },
    ],
    examples: [{ title: 'Check a small error ledger', text: 'Four pixel errors [0, −2, 2, 0] have mean squared error (0 + 4 + 4 + 0) / 4 = 2 squared levels. The root mean square error is √2 ≈ 1.41 levels. At an 8-bit full scale of 255 levels, PSNR is 10 log₁₀(255² / 2) ≈ 45.12 dB. The maximum absolute error is 2 levels, so this fails a one-level bound.' }],
    lab: 'image-rate', labPrompt: 'On the Fine detail image, move the quantisation step from 8 to 48. Use the table to find a setting within a maximum error and byte budget. Then select Faint point source and use Cosine blocks at step 20. Compare peak signal-to-noise ratio with the aperture change.',
    labModelNote: 'The plot shows sampled settings for an educational recorder with an explicit coefficient payload and header. It is simpler than an encoder for the Joint Photographic Experts Group (JPEG) format. The reported errors refer to the rounded and clipped 8-bit reconstruction.',
    questions: [{ prompt: 'A file must use at most 3 bits per pixel and have maximum absolute error at most 4 levels. Setting A uses 2 bits per pixel with maximum error 7, while B uses 3 bits per pixel with maximum error 4. Which qualifies?', answer: 'Only B meets both limits. A saves more storage and exceeds the maximum error by three levels.' }],
    equationNotation: { PSNR: 'Peak signal-to-noise ratio in decibels.', L: 'Full-scale peak in the sample units.', D: 'Mean squared error in squared sample units.' },
    sources: [sources.stanford, sources.ssim],
  },
];
