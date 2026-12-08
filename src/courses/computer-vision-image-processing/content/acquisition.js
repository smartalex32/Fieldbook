import { lesson, m } from './lesson.js';
import { source as s } from './sources.js';

export const acquisition = [
  lesson({
    id: 'digital-image-formation', title: 'From scene light to pixel values',
    summary: 'Trace a digital pixel from scene illumination through optics, exposure and encoding.',
    intuition: 'A basin camera reports a brighter patch at noon. The water may be unchanged. A measurement starts by asking where its numbers came from.',
    concepts: [
      ['Follow light through the camera', 'Light emitted or reflected by the scene enters the lens. The lens projects a blurred distribution of light onto the sensor. Each photosite integrates some of that light over its area and over the exposure time. The accumulated charge is read, amplified and converted to a digital number. A pixel is an element of the resulting digital grid.'],
      ['Record what the array represents', 'An image can store raw sensor codes, calibrated physical measurements or rendered display values. Record exposure, gain, encoding and any corrections with the array. A typical array indexes [row, column, channel]. Pixel coordinates (u, v) name column and row, with (0, 0) at the centre of the upper-left pixel.'],
      ['Define the measurement before processing', 'A preview can improve visibility by changing brightness and contrast. For a repeatable comparison, preserve the original and use a calibrated response, valid region and acquisition metadata. A saturated photosite or maximum output code provides limited evidence about the input beyond its ceiling.'],
    ],
    figureAfter: 'Follow light through the camera',
    applications: 'Basin project, acquisition milestone. Start a ledger with frame ID, exposure, gain, code range and saturation flags. Keep a reference acquisition and a separate display copy. You will carry the original array through the measurements in later units.',
    example: ['Separate exposure from scene change', 'In a linear, dark-corrected response at fixed gain, 80 codes at 4 ms predicts 160 codes at 8 ms under the same light. If both readings are unsaturated, the ratio is consistent with an exposure change. Check the metadata before inferring a change in the basin.'],
    practice: ['A fixed patch reads 60 dark-corrected codes at 3 ms and 140 at 6 ms. Is doubling exposure alone consistent with these exact values?', 'The linear prediction is 60 × 6/3 = 120 codes. The recorded value is 20 codes higher. Check illumination, gain, dark correction and the linearity assumption.'],
    check: ['A bright patch is clipped to the largest code at two exposures. What can its equal codes establish?', ['Its radiance stayed constant', 'Both readings reached the code ceiling', 'Both exposures collected equal charge'], 1, 'Clipping maps a range of larger inputs to one code. Equal saturated codes cannot distinguish those inputs.'],
    sources: [s.formation, s.mit],
  }),
  lesson({
    id: 'sampling-and-quantization', title: 'Spatial sampling and quantisation',
    summary: 'Compute a spatial sampling limit and distinguish it from amplitude precision.',
    prerequisites: ['digital-image-formation'],
    relevance: 'Review [sampling and aliasing in Digital Signal Processing](#course/digital-signal-processing/sampling-and-aliasing) for frequency folding and [contrast and sampling in Electro-Optical & Infrared Engineering](#course/electro-optical-infrared-engineering/contrast-and-sampling) for optical blur.',
    intuition: 'Fine mesh over the basin can appear as wide false bands. More code levels can smooth a brightness ramp while those bands persist.',
    concepts: [
      ['Sampling chooses locations', m`Pixel pitch $p$ is the distance between neighbouring samples, measured here in millimetres on the sensor. Along one axis, the sample rate is $1/p$ samples per millimetre and the Nyquist limit is $1/(2p)$ cycles per millimetre. Scene frequencies above the limit can fold into lower apparent frequencies, called **aliasing**. Apply an optical or digital low-pass filter before the corresponding sampling or downsampling step.`],
      ['Quantisation chooses levels', m`For a uniform endpoint-inclusive mapping of range $[0,S]$ to $b$ bits, the step is $\Delta=S/(2^b-1)$ in input units. Round to the nearest code and clamp at the endpoints. A nonsaturated sample has at most half a step of rounding error. Spatial resolution also depends on optics, pixel aperture and motion blur.`],
      ['Predict what resizing can recover', 'Downsample with an area or low-pass filter so detail above the new limit contributes less alias energy. Upsampling estimates values between existing pixels. It cannot uniquely identify lost frequencies or recover clipped amplitudes.'],
    ],
    figureAfter: 'Sampling chooses locations',
    example: ['A 5 μm pixel and 10-bit recording', '5 μm = 0.005 mm, so the sample rate is 200 samples/mm and Nyquist is 100 cycles/mm. If the analogue span is 1.023 V across 1023 intervals, the interval is 1 mV and interior rounding error is at most 0.5 mV.'],
    practice: ['A 130 cycles/mm cosine is point-sampled at 200 samples/mm. What apparent frequency can it produce?', 'The cosine folds around 100 cycles/mm. The bin-equivalent frequency is |130 − 200| = 70 cycles/mm. The phase of a general pattern also matters.'],
    check: ['Which change reduces aliasing when reducing an image to half its width?', ['Double the number of output codes', 'Sharpen edges after reducing width', 'Low-pass the image before reducing width'], 2, 'Low-pass filtering reduces frequencies that the coarser sample grid would fold into the retained band.'],
    sources: [s.formation, s.mit, s.processing],
  }),
  lesson({
    id: 'color-and-channels', title: 'Colour, channels and linear light',
    intuition: 'A preview averages a black pixel and a white one, yet the result looks too dark. Find out which numbers represent light and which numbers only tell the display what to show.',
    summary: 'Choose a channel representation and decode display values before linear-light arithmetic.',
    prerequisites: ['digital-image-formation'],
    concepts: [
      ['Identify channel order and encoding', 'Red, green and blue (RGB) form a three-channel colour representation. OpenCV commonly loads colour images in blue, green, red (BGR) order. A raw colour filter array often measures only one band at each photosite. Demosaicing estimates the missing channels from neighbours. Channel order, spectral sensitivity, white balance and transfer function are separate properties.'],
      ['Decode before mixing light', 'Standard RGB (sRGB) uses a piecewise nonlinear transfer function. Its normalized code 0.5 decodes to about 0.214 in linear light. A luminance calculation for linear sRGB uses weights 0.2126, 0.7152 and 0.0722 on R, G and B. OpenCV’s standard grayscale conversion uses 0.299, 0.587 and 0.114 on R, G and B. With encoded bytes as input it gives a grayscale code for processing. Quantitative radiometry still needs sensor calibration.'],
      ['Choose colour features with failure cases', 'Hue, saturation and value (HSV) separate an angular hue from saturation and a brightness-like value. Hue wraps across its endpoint and is unstable near gray. Record which conversion and numeric range you used. A green-looking patch can change colour under different illumination or white balance.'],
    ],
    example: ['Average a black and white sample', 'Average linear intensities 0 and 1 to obtain 0.5. Encoding 0.5 linear as sRGB gives about 0.735 or code 188 out of 255. Averaging the two encoded byte values gives about 128, which decodes to about 0.216 linear.'],
    questions: [
      ['What BGR tuple does OpenCV use for a pure red 8-bit pixel at full scale?', 'In blue, green, red order, the tuple is (0, 0, 255).'],
      ['What RGB tuple should a display API get for an OpenCV BGR pixel (0, 0, 255)?', 'In red, green, blue order, the tuple is (255, 0, 0). Channel reordering leaves the transfer function unchanged.'],
    ],
    check: ['Which preparation makes an average represent mean linear intensity for sRGB pixels?', ['Apply the sRGB decoding function', 'Reverse the order of the pixels', 'Convert the RGB order to BGR'], 0, 'Decoding maps nonlinear code values into linear light. Channel reordering changes layout only.'],
    sources: [s.formation, s.codecs, s.colour, s.luminance],
  }),
];

export const fidelity = [
  lesson({
    id: 'histograms-and-contrast', title: 'Histograms, contrast and dynamic range',
    intuition: 'A display stretch makes the dark part of a basin image easier to see. Some brighter readings merge at the maximum code, so the stretched copy loses differences that the original still contains.',
    summary: 'Read a histogram, forecast clipping and preserve an acquisition branch for measurement.',
    prerequisites: ['sampling-and-quantization', 'color-and-channels'],
    concepts: [
      ['A histogram counts codes', 'A histogram groups values into bins and counts how many pixels land in each bin. Counts sum to the number of included pixels. A histogram discards spatial positions. A view with two uniform regions can have the same histogram as a checkerboard using the same counts.'],
      ['Contrast maps available codes', m`For an 8-bit display stretch, $I'=\operatorname{clip}(\operatorname{round}(g(I-I_0)),0,255)$. Here $I$ and $I_0$ are input and black-point codes, $g$ is gain in output codes per input code and $I'$ is the display code. Histogram equalisation uses a cumulative count to spread occupied levels. Contrast-limited adaptive histogram equalisation uses local tiles and limits amplification. Use both as display transforms here. The mapping varies by image and, for the adaptive method, by location, so equal output codes can come from different raw inputs.`],
      ['Dynamic range belongs to the acquisition', 'Specify the largest usable signal and the smallest reliably measurable signal in the same linear units and under the same exposure. For a signal-to-noise scale, a full usable signal of 20,000 electrons and a 5-electron RMS read noise give a ratio of 4,000 under that noise-floor convention. Eight-bit output supplies 256 codes. Dynamic range also depends on sensor physics, noise and the chosen detectability criterion.'],
    ],
    example: ['Clipped stretch', 'At black point 40 and gain 3, input codes 20, 100 and 150 map to 0, 180 and 255. The last input would map to 330 before clipping. Store the original codes and camera metadata.'],
    questions: [
      ['A histogram bin counts 12 pixels in a 40-pixel region. What proportion belongs to that bin?', 'The proportion is 12/40 = 0.30.'],
      ['Can a histogram that counts 12 pixels in one bin establish whether those pixels touch?', 'No. It stores counts and discards pixel locations, which are necessary to check adjacency.'],
    ],
    check: ['Two separate raw intensities map to 255 after stretching. Which record can still distinguish them?', ['The stretched display histogram', 'The saved unsaturated raw image', 'The average of the stretched values'], 1, 'Clipping merges different input codes. The preserved acquisition can retain their ordering.'],
    lab: 'histogram',
    labPrompt: 'Raise display gain to its maximum. Compare the output counts with the input and note which samples are clipped.',
    labModelNote: 'The input is a fixed set of synthetic byte values. A clipping count tracks values pushed past the output range before rounding.',
    sources: [s.processing, s.histogram],
  }),
  lesson({
    id: 'image-noise', title: 'Noise, bias and repeated frames',
    intuition: 'Photographs of a stable patch can still produce different brightness codes. Ask which changes average out and which shift every reading by the same amount.',
    summary: 'Identify common image noise models and predict when averaging will improve a reading.',
    prerequisites: ['digital-image-formation'],
    concepts: [
      ['Identify the noise mechanism', '**Shot noise** comes from random differences in how many photons arrive during an exposure. Even when the scene is steady, repeated exposures can collect different counts. In a simple Poisson model of collected signal electrons with mean μ, the standard deviation is √μ electrons. Read noise is added by the electronics and is often approximated locally as zero-mean Gaussian. Impulse corruption replaces isolated values with unusually low or high codes. Fixed-pattern bias repeats across frames.'],
      ['Averages need independent evidence', 'Averaging N registered exposures of a stable scene with independent noise reduces the standard deviation by a factor of √N. Fixed offsets survive averaging. Registration error mixes scene locations and can create blur. Estimate noise on a flat, stable region and use dark or flat reference frames to investigate structured bias.'],
      ['Inspect the image and the residual', 'Random variation, bias and real scene detail can coexist. Report residual error against a reference or repeatable target, alongside visual quality. Near clipping, the distribution of recorded codes is asymmetric even when the pre-clipping noise was symmetric.'],
    ],
    example: ['Average four independent exposures', 'A stable patch has a standard deviation of 12 codes per exposure. An average of four aligned exposures has a predicted 12/√4 = 6 codes. A fixed +3-code offset remains +3 codes in the average.'],
    practice: ['Under a Poisson model, compare standard deviation for mean signals of 100 and 400 electrons.', 'The predictions are √100 = 10 electrons and √400 = 20 electrons. The relative standard deviation drops from 10% to 5%.'],
    check: ['Which error remains after averaging many independent aligned frames acquired with the same camera settings?', ['Zero-mean random read noise at full strength', 'Independent shot noise at full strength', 'A fixed offset on one sensor column'], 2, 'The shared offset adds the same amount in every frame and survives division by the frame count.'],
    lab: 'noise',
    labPrompt: 'Move strength from zero to the upper end in each noise mode. Compare the mean, root-mean-square error and median.',
    labModelNote: 'The lab isolates two synthetic noise mechanisms on a constant image. Shot noise and fixed-pattern bias need separate models.',
    sources: [s.formation, s.photography],
  }),
  lesson({
    id: 'image-compression', title: 'Compression and measurement artifacts',
    intuition: 'A smaller image file can look fine while a thin edge changes shape. Decide whether a person needs a preview or the measurements need the original pixel values.',
    summary: 'Choose image storage based on whether code values and fine structures must survive decoding.',
    prerequisites: ['sampling-and-quantization', 'color-and-channels'],
    concepts: [
      ['Separate lossless and lossy coding', 'Lossless compression reconstructs the encoded pixel array exactly. Typical lossy Joint Photographic Experts Group (JPEG) coding transforms blocks with a discrete cosine transform (DCT), quantises the coefficients and codes the result. Chroma subsampling can discard spatial colour detail. The encoder settings shape the resulting rate and error.'],
      ['Recognise errors that matter to vision', 'Coarse quantisation can create block boundaries, ringing near sharp edges and loss of fine features. Re-encoding can change the error again. Compare measurement outputs as well as image similarity. For an edge detector, run a known-edge target through the full encode and decode path and compare misses and false detections.'],
      ['Preserve the acquisition path', 'A lossless container retains the pixels delivered to it. If the camera already clipped, applied an unknown transfer or transmitted only lossy data, saving the decoded image losslessly preserves that processed result. Record the bit depth, encoding and codec path.'],
    ],
    example: ['Calculate a simple compression ratio', 'A 640 × 480 grayscale image uses 307,200 bytes at eight bits per pixel before headers. A 32,000-byte encoded file gives about 9.6:1 relative to that raw array. Fidelity requires a separate comparison.'],
    practice: ['A faint 2-pixel line disappears after a lossy recording. What evidence would help distinguish optical blur from coding loss?', 'Keep a pre-encode frame from the same exposure or a controlled target capture. Compare the line response before and after coding with identical decoding, alignment and scaling.'],
    check: ['Which validation answers whether compression preserves a basin mask measurement?', ['Measure the encoded file size alone', 'Compare mask error against saved known truth', 'Compare the file extension across cameras'], 1, 'Run the same task on encoded and retained reference data to quantify how the compression affects the decision.'],
    sources: [s.jpeg, s.processing, s.photography],
  }),
];
