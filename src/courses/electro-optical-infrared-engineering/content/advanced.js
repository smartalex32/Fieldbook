import { calibration, emva, levelOne, mit, netd } from './sources.js';

export const contrastAndSampling = {
  id: 'contrast-and-sampling',
  title: 'Image contrast and spatial sampling',
  summary: 'Predict what a lens and a pixel grid do to fine patterns before processing.',
  outcome: 'Compute an optical cutoff and a sampling limit, then identify contrast loss or spatial aliasing.',
  minutes: 20,
  markdown: true,
  relevance: 'The stripe example below teaches sampling locally. For a frequency-domain refresher, see [Sampling and aliasing](#course/digital-signal-processing/sampling-and-aliasing).',
  prerequisites: ['detail-readings-and-calibration', 'optical-diffraction', 'focal-plane-arrays'],
  intuition: 'A striped calibration card looks gray when its lines are fine. A slightly finer card can appear to have broad stripes that were never printed. Blur and undersampling explain two different outcomes.',
  lab: 'imaging',
  labPrompt: 'At 550 nm and 45 cycles/mm, increase pixel pitch from 8 µm to 16 µm. Compare the blurred continuous trace with the sampled pattern and apparent frequency.',
  figureAfter: 'Sampling introduces its own limit',
  conceptFigures: {
    'Blur the stripes, then sample them': 'blur-then-sample',
    'Use the blur of a point to explain lost contrast': 'point-to-contrast',
    'The circular pupil and the pixel both reduce contrast': 'transfer-curves',
  },
  concepts: [
    {
      title: 'Blur the stripes, then sample them',
      text: 'Along a repeating stripe image, take four fine samples [8, 8, 2, 2] and repeat the pattern to both sides. A simple blur forms each new value from one quarter of each neighbour and one half of the centre. The first output is 2/4 + 8/2 + 8/4 = 6.5.\n\nThe full blur gives [6.5, 6.5, 3.5, 3.5]. Modulation, the peak minus trough divided by their sum, drops from (8 − 2)/(8 + 2) = 0.60 to (6.5 − 3.5)/(6.5 + 3.5) = 0.30. The stripe still exists between samples.\n\nTake every fourth value, starting at the first position, and the readings are all 6.5. Start two positions later and they are all 3.5.\n\nThis coarser grid makes a repeating stripe look constant. Compare the full blurred sequence with the coarse readings to distinguish the two effects.',
    },
    {
      title: 'Use the blur of a point to explain lost contrast',
      text: 'For incoherent light, irradiances from independent points add. If the point spread function (PSF) is the same shape across the field, the image is a convolution, which sums shifted point responses weighted by scene irradiance.\n\nThe optical transfer function (OTF) is the Fourier transform of the normalised point spread function under those assumptions. A Fourier transform splits a shape into the smooth, regular stripes that add up to it. It gives the gain and phase shift for each sinusoidal spatial frequency.\n\nSpatial frequency $\\xi$ measures cycles per metre of image space.\n\nThe modulation transfer function (MTF) is the magnitude of the normalised OTF. For a sinusoidal stripe pattern, modulation is peak minus trough divided by peak plus trough. The MTF is the fraction of input modulation delivered to the image at that frequency.',
    },
    {
      title: 'The circular pupil and the pixel both reduce contrast',
      text: 'For a clear circular pupil, monochromatic incoherent light, infinity focus and the small-angle approximation in air, the optical cutoff is $\\xi_c=1/(\\lambda_0 N)$ cycles per metre, with vacuum wavelength $\\lambda_0$ in metres and dimensionless f-number $N$. Above cutoff, the ideal optical contrast is zero.\n\nIn a small region where the blur keeps the same shape, called shift-invariant, the optical and pre-sampling detector transfer functions multiply. A uniform full-width pixel averages the image across pitch $p$ in metres. Along the rows or columns it multiplies the contrast by $|\\sin(\\pi\\xi p)/(\\pi\\xi p)|$, with unit limit at zero.\n\nThis average reduces modulation before sampling. It also leaves some frequencies above the sampling limit.',
      derivation: 'Normalise frequency as $q=|\\xi|/\\xi_c$, a unitless ratio. For incoherent imaging the transfer function is the normalised overlap of two copies of the pupil separated in proportion to frequency. For the circular pupil the area overlap yields $2[\\arccos q-q\\sqrt{1-q^2}]/\\pi$ for $0\\le q<1$, and zero at and beyond 1. Optical phase errors change this ideal response. Coherent imaging instead superposes complex fields, so its intensity response does not follow this incoherent convolution model.',
    },
    {
      title: 'Sampling introduces its own limit',
      text: 'A pixel grid samples at $1/p$ samples per metre along an axis. Half that rate, $\\xi_N=1/(2p)$ cycles per metre, is the Nyquist frequency. Spatial aliasing occurs when a surviving frequency above this limit produces the same samples as a lower frequency.\n\nBringing the optical cutoff below Nyquist prevents ideal aliasing for the model but sacrifices some fine contrast.\n\nFiner pitch raises Nyquist and, at equal irradiance and full fill, collects fewer photons per pixel.\n\nDetector instantaneous field of view is approximately $p/f$ radians for small angles and distant focus, with focal length $f$ in metres. It provides a sampling angle. Use a measured contrast or point response to qualify resolution.',
    },
  ],
  examples: [{
    title: 'When a fine grating looks coarse',
    text: 'Take 550 nm, f/4 and 10 µm pitch. Optical cutoff is $1/(0.00055\\ \\mathrm{mm}\\times4)=455$ cycles/mm. Sampling rate is 100 samples/mm, with Nyquist at 50 cycles/mm. A 70 cycles/mm optical pattern has a sampled alias at $|70-100|=30$ cycles/mm, with reduced contrast because the lens and the finite pixel attenuate it before sampling. The lens cutoff alone permits the pattern, while the sampled image reports a different spacing.',
  }],
  questions: [
    { prompt: 'A repeating sequence is [10, 2, 10, 2]. What sequence results from weighting each neighbour by 1/8 and the centre by 3/4?', answer: 'The high centres become 8 and the low centres become 4, so the sequence is [8, 4, 8, 4]. Its modulation is now 4/12, down from 8/12, but the blurred stripe still exists.' },
    { prompt: 'A blurred stripe repeats values [8, 4, 8, 4]. What pattern does sampling every second entry capture?', answer: 'It captures a constant sequence, either all 8 or all 4 depending on the starting point. The sampling grid loses the stripe contrast.' },
    { prompt: 'For a 10 µm band and f/2, what pitch puts Nyquist at the optical cutoff?', answer: 'The optical cutoff is $1/(0.010\\ \\mathrm{mm}\\times2)=50$ cycles/mm. Set $1/(2p)=50\\ \\mathrm{mm^{-1}}$, so $p=0.010\\ \\mathrm{mm}=10\\ \\mathrm{\\mu m}$.' },
    { prompt: 'The measured optical MTF at one image frequency is 0.60 and the pixel aperture MTF is 0.75. Find the pre-sampling system modulation for an input modulation of 0.50.', answer: 'The combined multiplier is $0.60\\times0.75=0.45$. Multiply the input by 0.45 to obtain output modulation $0.50\\times0.45=0.225$.' },
  ],
  takeaways: 'Track optical blur, pixel averaging and sampling separately. A band can lose contrast before Nyquist and exhibit aliases above it.',
  sources: [mit('17–23, 25', 'Spatial filtering, shift invariance, coherence and modulation transfer')],
};

export const calibratedImagery = {
  id: 'calibrated-imagery',
  title: 'Calibration and image processing',
  summary: 'Turn raw pixels into a calibrated estimate while tracking changes introduced by processing.',
  outcome: 'Apply a two-point correction and identify which outputs are suitable for quantitative comparison.',
  minutes: 14,
  prerequisites: ['contrast-and-sampling', 'thermal-interpretation'],
  intuition: 'An array viewing a uniform plate shows faint vertical structure. A contrast stretch makes the stripes stronger. Compare the raw frame, a corrected frame and the display before attributing the pattern to the plate.',
  figureAfter: 'Preserve a path back to the raw frame',
  conceptFigures: {
    'Use references to learn the camera response': 'two-references',
    'Calibration and display have different jobs': 'remove-the-stripes',
  },
  lab: 'correction',
  labPrompt: 'Compare the raw readings with the picture after the offset is removed, then after gain and offset are removed. With both removed, drag the drift slider and find where the false stripes return. Then narrow the display range.',
  labModelNote: 'References at 30 and 50 W/(m²·sr) were recorded before any drift. The warm patch is 4 W/(m²·sr) above the wall unless you change it. The array has no random noise.',
  concepts: [
    {
      title: 'Use references to learn the camera response',
      text: 'Calibration estimates a relationship between instrument readings and reference inputs. In a linear region a per-pixel model is \\(y_i=g_i L+o_i\\).\n\nHere \\(y_i\\) is raw digital number (DN) at pixel \\(i\\), \\(L\\) is reference band radiance in W/(m²·sr), \\(g_i\\) is gain in DN per radiance unit, and \\(o_i\\) is offset in DN.\n\nRecord a low and a high uniform reference and estimate gain from the output difference divided by the radiance difference. Subtract offset and divide by gain to invert.\n\nA dark frame measures the baseline under a stated condition. A flat field is a spatially uniform reference used to estimate pixel-to-pixel response.\n\nValidate the fit on a third radiance, and repeat if the operating state drifts.',
    },
    {
      title: 'Calibration and display have different jobs',
      text: 'Even when every pixel receives the same light, their readings can differ. Nonuniformity correction adjusts each pixel using its own offset and gain.\n\nMark invalid, saturated and interpolated pixels explicitly. Aggregate repeated independent frames to lower temporal noise, with the cost of motion blur or a slower reporting rate.\n\nSpatial smoothing reduces high-frequency noise and fine texture together.\n\nDeconvolution estimates a scene by compensating for the blur model. Where transfer is small, numerical inversion amplifies noise. Regularisation limits that amplification by favouring estimates that meet stated constraints.\n\nOnce aliasing or clipping merges several possible inputs into the same raw result, sharpening cannot determine which input occurred.',
    },
    {
      title: 'Preserve a path back to the raw frame',
      text: 'Keep raw and calibrated arrays, reference records and valid-pixel masks. Register bands to a common geometry, so that the same pixel shows the same place in each, before comparing pixel values between imagers.\n\nInterpolation can change local values and make the errors of neighbouring pixels alike, so record it.\n\nA colour map, colour bar and stretch turn data into a plot. Preserve their units and bounds, and use consistent limits when visually comparing acquisitions. Separate display output from the quantitative data so another engineer can rerun the analysis.',
    },
  ],
  examples: [{
    title: 'Correct one thermal pixel',
    text: 'Two flat references at 30 and 50 W/(m²·sr) yield 420 and 620 DN. The slope is \\((620-420)/(50-30)=10\\ \\mathrm{DN}/[\\mathrm{W/(m^2\\,sr)}]\\). The offset is \\(420-10(30)=120\\ \\mathrm{DN}\\). A value of 530 DN gives \\((530-120)/10=41\\ \\mathrm{W/(m^2\\,sr)}\\). This is the estimated input band radiance. A surface temperature still requires scene and path assumptions.',
  }],
  questions: [
    { prompt: 'A third reference at 40 W/(m²·sr) reads 535 DN under the same settings. What residual does the original calibration give in radiance units?', answer: 'The inverse gives \\((535-120)/10=41.5\\ \\mathrm{W/(m^2\\,sr)}\\). Estimate minus reference is therefore +1.5 W/(m²·sr). Check several pixels and levels to learn whether the residual is random, curved or spatially structured.' },
    { prompt: 'Two thermal frames both show the same display colour for a wall but used different automatic stretches. What should you compare?', answer: 'Compare calibrated radiance or corrected temperatures in their original units, with calibration and mask conditions tracked. When visual evidence matters, draw both on explicitly shared limits.' },
  ],
  takeaways: 'Preserve raw measurements and masks. Qualify calibration and processing on data that were held out of the fit.',
  sources: [calibration, emva('2, 6, 8', 'Linear response, measurement and nonuniformity'), levelOne, mit('26', 'Deconvolution and regularisation')],
};

export const validatingPerformance = {
  id: 'validating-performance',
  title: 'Validate a performance claim',
  summary: 'Use independent reference observations to qualify radiometric and spatial performance.',
  outcome: 'Specify reference measurements, bias and repeatability statistics, uncertainty contributions and acceptance criteria.',
  minutes: 20,
  prerequisites: ['how-we-know-an-image-measures', 'calibrated-imagery', 'signal-and-noise'],
  intuition: 'A thermal camera produces nearly identical readings across a stack of frames at one setting. A known reference reveals a consistent offset. Repeatability and error relative to reference answer different questions.',
  figureAfter: 'Report residuals and an uncertainty budget',
  conceptFigures: {
    'Write a claim that a measurement can decide': 'claim-range',
    'Choose references that isolate failure modes': 'edge-to-contrast',
  },
  lab: 'repeats',
  labPrompt: 'Raise the number of readings from 3 to 50. The scatter band of the average shrinks, but its distance from the reference does not. Then set the bias to zero and raise the scatter.',
  labModelNote: 'The reference is exactly 303.0 K here. In real work it has an uncertainty of its own.',
  concepts: [
    {
      title: 'Write a claim that a measurement can decide',
      text: 'Name the measurand, which is the quantity you intend to measure. State the range of conditions in which the measurement must work. A greenhouse requirement might specify the temperature difference between two painted patches over a defined band, distance, angle and surface temperature range.\n\nAttach a limit and measurement method to the claim. Verify that a model was implemented correctly by comparing against analytical cases and limiting values.\n\nValidate its adequacy for the claim by comparing predictions with independent physical references under the intended conditions.',
    },
    {
      title: 'Choose references that isolate failure modes',
      text: 'Use dark and uniform flat frames to assess baseline, temporal noise and spatial nonuniformity.\n\nFor a linear photon camera, a photon transfer curve relates temporal variance to mean above the dark level across exposures. Uniform frame pairs help separate fixed pixel differences from temporal noise: half the variance of their difference estimates single-frame variance for independent frames of equal variance.\n\nUse a blackbody or known radiance levels to test thermal response.\n\nA sharp edge gives an edge spread function, measured irradiance across a spatial step. Differentiating a suitably sampled edge profile gives a line spread function. Its normalised Fourier magnitude estimates spatial modulation transfer along the measured direction.\n\nA slanted edge varies its position within the pixel grid to sample that profile more densely. Saturation, motion and an unsharp reference edge can bias the result.',
    },
    {
      title: 'Report residuals and an uncertainty budget',
      text: 'A residual is measured value minus reference. Average signed residual estimates bias and variation across repeated residuals estimates repeatability.\n\nSystematic errors common to all frames do not shrink when averaging. For independent uncertainty contributions in the same output units, combine standard uncertainties by taking the square root of the sum of squares.\n\nTo convert uncertainty in an input such as emissivity to output temperature units, multiply by the absolute local derivative of the fitted temperature with respect to that input.\n\nErrors that rise and fall together also need covariance, a measure of that link, and poorly known or nonlinear terms can require a sensitivity sweep. Record the reference uncertainty and distinguish measured evidence from model projections.',
    },
  ],
  examples: [{
    title: 'A thermal check with repeats',
    text: 'An independent reference gives 303.0 K. Repeated readings are 303.5, 303.3 and 303.4 K. Residuals are +0.5, +0.3 and +0.4 K. The mean bias is +0.4 K and the sample standard deviation is \\(\\sqrt{(0.1^2+0.1^2+0^2)/(3-1)}=0.10\\ \\mathrm K\\). If repeatability for an individual reading and reference standard uncertainty of 0.20 K are independent, their combined standard uncertainty is \\(\\sqrt{0.10^2+0.20^2}=0.22\\ \\mathrm K\\). The measured bias and other scene uncertainties still have to be handled.',
  }],
  questions: [
    { prompt: 'A reference uncertainty is 0.15 K and an independent emissivity contribution is 0.20 K. What standard uncertainty do those two contributions give?', answer: 'Use root sum of squares: \\(\\sqrt{0.15^2+0.20^2}=0.25\\ \\mathrm K\\). The result describes these two contributions under the independence assumption.' },
    { prompt: 'Optical contrast agrees with a model at the image centre but falls near the corners. What evidence should an acceptance report include?', answer: 'Report contrast at the required frequencies, at centre and relevant corner positions, with focus and band recorded. A centre-only model may still describe its local condition. Corner performance needs its own evidence.' },
  ],
  takeaways: 'Test against independent references over the required envelope. Report residuals, uncertainties and what was actually measured.',
  sources: [calibration, netd, emva('5–8', 'Measurement conditions, sensitivity, dark response and spatial nonuniformity')],
};

export const designTradeoffs = {
  id: 'design-tradeoffs',
  title: 'Choose a measurement architecture',
  summary: 'Work through band, aperture, sampling, noise, calibration and validation trade-offs for a civil survey.',
  outcome: 'Compare two candidate configurations against reproducible physical and measurement checks.',
  minutes: 15,
  prerequisites: ['validating-performance', 'apertures-and-field'],
  intuition: 'A facilities team wants to compare warm wall patches in a fixed corridor. A wider aperture can improve light collection and ideal optical contrast. It can also pass more pattern content than the sensor grid can sample without aliasing.',
  lab: 'imaging',
  labOptions: { initialWavelengthNm: 10000, initialPitchUm: 12, initialFrequency: 20 },
  labPrompt: 'For the thermal starting case, compare 12 mm and 24 mm pupil diameters at 20 cycles/mm. Then try a 45 cycles/mm pattern. Record optical contrast, Nyquist frequency and any surviving alias.',
  figureAfter: 'One design change can affect several limits',
  conceptFigures: {
    'Follow the light from scene to estimate': 'follow-the-light',
    'Use separate tests for contrast and temperature': 'separate-tests',
  },
  concepts: [
    {
      title: 'Follow the light from scene to estimate',
      text: 'List the measurement requirement, scene temperature or illumination spectrum, surface and path model, optics, detector and processing assumptions.\n\nCarry band radiance through transmission, pupil collection and pixel response. Track the number of photons or incident thermal power and compare against the sensor’s noise and saturation limits. Compute the image size of the feature and predict the modulation at the required spatial frequency.\n\nTest a sensitivity range for uncertain terms. Record which outputs are modelled and which are measured.',
    },
    {
      title: 'One design change can affect several limits',
      text: 'At fixed focal length, a larger pupil raises irradiance and reduces the ideal Airy radius, but also raises optical cutoff. A detector then needs adequate sampling for any newly passed detail.\n\nA broader spectral band can collect more signal and more background. It also mixes wavelength-dependent blur, emissivity and transmission.\n\nChoose the band and exposure using a model of the feature and background instead of maximising total flux alone.\n\nFor an infrared photon array, consider cooling and background control. For an uncooled thermal array, check drift, temporal response and integration settings.',
    },
    {
      title: 'Use separate tests for contrast and temperature',
      text: 'A spatial contrast criterion helps establish that two patches remain distinguishable. Thermometric error depends on calibration, noise and the accuracy of the surface and path model.\n\nTest contrast with a pattern or a sharp edge in the relevant band and geometry. Test temperature separately on held-out references across the operating range.\n\nIf each candidate meets one limit but fails another, change the configuration or revise the claimed operating envelope. Record the measurable consequence of each choice.',
    },
  ],
  examples: [{
    title: 'Aperture comparison for a synthetic wall test',
    text: 'Use a 24 mm focal length, 12 µm pitch and a 10 µm monochromatic approximation. Pupil diameters of 12 and 24 mm give f/2 and f/1. First-zero radii are 24.4 and 12.2 µm, and cutoffs are 50 and 100 cycles/mm. Sampling Nyquist stays at \\(1/[2(0.012\\ \\mathrm{mm})]=41.7\\) cycles/mm. At 20 cycles/mm the f/2 and f/1 ideal optical modulation transfers are about 0.50 and 0.75. Pixel averaging multiplies each by about 0.91. Both transmit the selected feature with different margins, and the larger pupil leaves more detail above Nyquist. The f/1 case warrants measured throughput and contrast because small-angle assumptions and real lens errors can matter at that opening.',
  }],
  questions: [
    { prompt: 'A lab requirement needs pre-sampling contrast transfer of at least 0.60 at 20 cycles/mm. Which synthetic configuration meets it in the ideal model?', answer: 'The f/2 model gives about \\(0.50\\times0.91=0.46\\), and the f/1 model about \\(0.75\\times0.91=0.68\\). The f/1 configuration meets this one modelled criterion. Measure its real contrast and check the other requirements before recommending it.' },
    { prompt: 'The coated wall passes the temperature test but a bare frame fails under the same aperture and exposure. Which follow-up addresses one likely cause?', answer: 'Measure temperature against an independent frame reference and test the sensitivity to emissivity and reflected surroundings. Aperture and exposure can improve noise or spatial contrast without resolving the temperature and reflection ambiguity.' },
  ],
  takeaways: 'Make a decision against separate quantitative requirements. Verify mathematical limits, then validate the proposed configuration with independent measurements.',
  sources: [calibration, netd, mit('6, 22–26', 'Aperture, transfer and resolution'), emva('2, 6', 'Signal response, noise and exposure limits')],
};
