import { lesson, m } from './lesson.js';
import { source as s } from './sources.js';

export const acquisition = [
  lesson({
    id: 'digital-image-formation', title: 'From scene light to pixel values',
    summary: 'Trace a digital pixel from scene illumination through optics, exposure and encoding.',
    intuition: 'A basin camera reports a brighter patch at noon. The water may be unchanged. A measurement starts by asking where its numbers came from.',
    concepts: [
      ['Follow light through the camera', 'Light emitted or reflected by the scene enters the lens. The lens projects a slightly blurred picture onto the sensor. The sensor is a grid of **photosites**, small areas that collect light. Each one adds up the light that falls on it during the exposure time.\n\nThe collected charge is read, amplified and converted to a whole number called a **code**. The amount of amplification is the **gain**. A pixel is an element of the resulting digital grid.'],
      ['Record what the array represents', 'An image can store raw sensor codes, physical measurements from a calibrated camera or values prepared for a display. Record exposure, gain, encoding and any corrections with the array.\n\nA typical array indexes [row, column, channel]. Pixel coordinates (u, v) name column and row, with (0, 0) at the centre of the upper-left pixel.'],
      ['Define the measurement before processing', 'A preview can make a picture easier to see by changing its brightness and contrast. For a repeatable comparison, keep the original, the settings used to take it and the region of the picture that can be trusted. Also check how the camera responds to known amounts of light.\n\nA photosite that is full is called **saturated**. A saturated photosite or maximum output code provides limited evidence about the input beyond its ceiling.'],
    ],
    applications: 'Basin project, acquisition milestone. Start a ledger with frame ID, exposure, gain, code range and saturation flags. Keep a reference acquisition and a separate display copy. You will carry the original array through the measurements in later units.',
    figureAfter: 'Follow light through the camera',
    conceptFigures: { 'Record what the array represents': 'row-column-or-uv', 'Define the measurement before processing': 'exposure-ceiling' },
    example: ['Separate exposure from scene change', 'Suppose the camera is linear, so twice the light gives twice the code, and the reading taken in darkness has been subtracted. At fixed gain, 80 codes at 4 ms predicts 160 codes at 8 ms under the same light. If both readings are unsaturated, the ratio is consistent with an exposure change. Check the metadata before inferring a change in the basin.'],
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
      ['Sampling chooses locations', m`Pixel pitch $p$ is the distance between neighbouring samples, measured here in millimetres on the sensor. Along one axis, the sample rate is $1/p$ samples per millimetre.

The fineness of a stripe pattern is its **spatial frequency**, counted in cycles per millimetre. One cycle is a light stripe and a dark stripe. The finest pattern the grid can follow is the **Nyquist limit**, $1/(2p)$ cycles per millimetre, which allows two samples for each cycle.

Scene frequencies above the limit can appear as lower ones. This is called **aliasing**. A **low-pass filter** keeps slow changes and removes fine ones. Apply it before sampling, or before making a picture smaller.`],
      ['Quantisation chooses levels', m`**Quantisation** rounds each reading to one of a fixed set of levels. With $b$ bits there are $2^b$ levels. If they are spaced evenly from 0 to $S$ and include both ends, the step between them is $\Delta=S/(2^b-1)$ in input units. Round to the nearest code and clamp at the endpoints. A sample inside the range has at most half a step of rounding error.

More levels do not add spatial detail. Spatial resolution also depends on optics, pixel aperture and motion blur.`],
      ['Predict what resizing can recover', 'Before you make a picture smaller, average small groups of pixels or apply another low-pass filter. Detail that the new grid cannot follow then does less harm. Making a picture larger, called upsampling, estimates values between existing pixels. It cannot bring back detail that was lost or brightness that was clipped.'],
    ],
    figureAfter: 'Sampling chooses locations',
    conceptFigures: { 'Quantisation chooses levels': 'levels-on-a-ramp', 'Predict what resizing can recover': 'shrink-mesh' },
    example: ['A 5 μm pixel and 10-bit recording', '5 μm = 0.005 mm, so the sample rate is 200 samples/mm and Nyquist is 100 cycles/mm. If the analogue span is 1.023 V across 1023 intervals, the interval is 1 mV and interior rounding error is at most 0.5 mV.'],
    practice: ['A 130 cycles/mm cosine is point-sampled at 200 samples/mm. What apparent frequency can it produce?', 'The cosine folds around 100 cycles/mm. The bin-equivalent frequency is |130 − 200| = 70 cycles/mm. The phase of a general pattern also matters.'],
    check: ['Which change reduces aliasing when reducing an image to half its width?', ['Double the number of output codes', 'Sharpen edges after reducing width', 'Low-pass the image before reducing width'], 2, 'Low-pass filtering reduces frequencies that the coarser sample grid would fold into the retained band.'],
    lab: 'sampling-grid',
    labPrompt: 'Start with 130 cycles/mm and compare the two strips. Switch on the low-pass filter and see what the pixels store instead. Switch it off, set the stripes to 30 cycles/mm and compare 8 bits with 2.',
    labModelNote: 'The light is an exact cosine and each pixel reads it at one point. Real photosites average over their area, which lowers the contrast of fine stripes a little. The filter is a smooth mathematical curve and not a model of a particular part.',
    sources: [s.formation, s.mit, s.processing],
  }),
  lesson({
    id: 'color-and-channels', title: 'Colour, channels and linear light',
    intuition: 'A preview averages a black pixel and a white one, yet the result looks too dark. Find out which numbers represent light and which numbers only tell the display what to show.',
    summary: 'Choose a channel representation and decode display values before linear-light arithmetic.',
    prerequisites: ['digital-image-formation'],
    concepts: [
      ['Identify channel order and encoding', 'Red, green and blue (RGB) form a three-channel colour representation. OpenCV commonly loads colour images in blue, green, red (BGR) order. Most sensors have a pattern of colour filters, so each photosite measures only one of the three bands. **Demosaicing** estimates the two missing values from neighbours.\n\nFour properties are separate from one another. Channel order says which number comes first. Spectral sensitivity says which wavelengths each filter lets through. White balance scales the channels so that a white object looks white. The transfer function relates codes to light.'],
      ['Decode before mixing light', 'Standard RGB (sRGB) spaces its codes unevenly, so half the code is not half the light. Turning codes back into amounts of light is called decoding. On a scale from 0 to 1, code 0.5 decodes to about 0.214 in linear light. **Luminance** is a weighted sum of the three channels that follows how bright a colour looks. For linear sRGB the weights are 0.2126, 0.7152 and 0.0722 on R, G and B. A second set of three weights is easy to confuse with these. OpenCV’s standard grayscale conversion uses 0.299, 0.587 and 0.114 on R, G and B. With encoded bytes as input it gives a grayscale code for processing. Measuring real amounts of light still needs a calibrated sensor.'],
      ['Choose colour features with failure cases', 'Hue, saturation and value (HSV) separate an angular hue from saturation and a brightness-like value. Hue wraps across its endpoint and is unstable near gray. Record which conversion and numeric range you used. A green-looking patch can change colour under different illumination or white balance.'],
    ],
    figureAfter: 'Identify channel order and encoding',
    conceptFigures: { 'Identify channel order and encoding': 'channel-order', 'Decode before mixing light': 'mixing-light', 'Choose colour features with failure cases': 'hue-wheel' },
    example: ['Average a black and white sample', 'Average linear intensities 0 and 1 to obtain 0.5. Encoding 0.5 linear as sRGB gives about 0.735 or code 188 out of 255. Averaging the two encoded byte values gives about 128, which decodes to about 0.216 linear.'],
    questions: [
      ['What BGR tuple does OpenCV use for a pure red 8-bit pixel at full scale?', 'In blue, green, red order, the tuple is (0, 0, 255).'],
      ['What RGB tuple should a display API get for an OpenCV BGR pixel (0, 0, 255)?', 'In red, green, blue order, the tuple is (255, 0, 0). Channel reordering leaves the transfer function unchanged.'],
    ],
    check: ['Which preparation makes an average represent mean linear intensity for sRGB pixels?', ['Apply the sRGB decoding function', 'Reverse the order of the pixels', 'Convert the RGB order to BGR'], 0, 'Decoding maps nonlinear code values into linear light. Channel reordering changes layout only.'],
    lab: 'mix-light',
    labPrompt: 'Start with black and white and compare the two mixed squares. Then bring the pixels closer together and watch the difference shrink.',
    labModelNote: 'The lab uses the standard sRGB curve. The match between the board and the mean-light square also depends on your screen and on the page being shown at its normal size.',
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
      ['A histogram counts codes', 'A histogram groups values into bins and counts how many pixels land in each bin. The counts add up to the number of pixels included.\n\nA histogram discards spatial positions. A view with two uniform regions can have the same histogram as a checkerboard using the same counts.'],
      ['Contrast maps available codes', m`For an 8-bit display stretch, $I'=\operatorname{clip}(\operatorname{round}(g(I-I_0)),0,255)$. Here $I$ and $I_0$ are input and black-point codes, $g$ is gain in output codes per input code and $I'$ is the display code. Clip means that anything below 0 becomes 0 and anything above 255 becomes 255.

**Histogram equalisation** replaces each code by the share of pixels at or below it, so that crowded codes are spread apart. An adaptive version does this separately in small tiles and limits how much it amplifies. It is called contrast-limited adaptive histogram equalisation.

Use both only for display here. The mapping varies by image and, for the adaptive method, by location, so equal output codes can come from different raw inputs.`],
      ['Dynamic range belongs to the acquisition', '**Dynamic range** compares the largest signal a camera can use with the smallest one it can measure reliably. State both in the same units and for the same exposure. The light collected by a photosite is counted in electrons.\n\nSuppose a photosite can hold 20,000 electrons and the electronics add noise with a typical size of 5 electrons. That size is the root-mean-square (RMS) value. The ratio is 4,000 when the noise is taken as the smallest signal. Eight-bit output supplies 256 codes. Dynamic range also depends on sensor physics, noise and the chosen detectability criterion.'],
    ],
    figureAfter: 'A histogram counts codes',
    conceptFigures: { 'Contrast maps available codes': ['stretch-line', 'equalise'], 'Dynamic range belongs to the acquisition': 'dynamic-range' },
    example: ['Clipped stretch', 'At black point 40 and gain 3, input codes 20, 100 and 150 map to 0, 180 and 255. The last input would map to 330 before clipping. Store the original codes and camera metadata.'],
    questions: [
      ['A histogram bin counts 12 pixels in a 40-pixel region. What proportion belongs to that bin?', 'The proportion is 12/40 = 0.30.'],
      ['Can a histogram that counts 12 pixels in one bin establish whether those pixels touch?', 'No. It stores counts and discards pixel locations, which are necessary to check adjacency.'],
    ],
    check: ['Two separate raw intensities map to 255 after stretching. Which record can still distinguish them?', ['The stretched display histogram', 'The saved unsaturated raw image', 'The average of the stretched values'], 1, 'Clipping merges different input codes. The preserved acquisition can retain their ordering.'],
    lab: 'histogram',
    labPrompt: 'Raise display gain to its maximum. Compare the output counts with the input and note which samples are clipped.',
    labModelNote: 'The input is the invented basin picture with 24 × 16 pixels. A clipping count tracks values pushed past the output range before rounding.',
    sources: [s.processing, s.histogram],
  }),
  lesson({
    id: 'image-noise', title: 'Noise, bias and repeated frames',
    intuition: 'Photographs of a stable patch can still produce different brightness codes. Ask which changes average out and which shift every reading by the same amount.',
    summary: 'Identify common image noise models and predict when averaging will improve a reading.',
    prerequisites: ['digital-image-formation'],
    concepts: [
      ['Identify the noise mechanism', '**Shot noise** comes from random differences in how many photons arrive during an exposure. Even when the scene is steady, repeated exposures can collect different counts. The **Poisson model** describes such counts. If the mean is μ electrons, the standard deviation, a measure of the spread, is √μ electrons.\n\n**Read noise** is added by the electronics. It is often described by a bell-shaped Gaussian curve centred on zero. **Impulses** replace a few values with very low or very high codes. **Fixed-pattern bias** is the same in every frame.'],
      ['Averages need independent evidence', 'Suppose N exposures of a still scene are lined up exactly, and the noise in each is independent of the others. Averaging them divides the standard deviation by √N. Fixed offsets survive averaging. If the frames are not lined up, averaging mixes different places and blurs the picture.\n\n Estimate noise on a flat, stable region and use dark or flat reference frames to investigate structured bias.'],
      ['Inspect the image and the residual', 'Random variation, bias and real scene detail can coexist. The **residual** is the recorded picture minus a trusted reference. Report it along with how the picture looks.\n\n Near clipping, the distribution of recorded codes is asymmetric even when the pre-clipping noise was symmetric.'],
    ],
    figureAfter: 'Identify the noise mechanism',
    conceptFigures: { 'Averages need independent evidence': 'averaging-frames', 'Inspect the image and the residual': 'residual-image' },
    example: ['Average four independent exposures', 'A stable patch has a standard deviation of 12 codes per exposure. An average of four aligned exposures has a predicted 12/√4 = 6 codes. A fixed +3-code offset remains +3 codes in the average.'],
    practice: ['Under a Poisson model, compare standard deviation for mean signals of 100 and 400 electrons.', 'The predictions are √100 = 10 electrons and √400 = 20 electrons. The relative standard deviation drops from 10% to 5%.'],
    check: ['Which error remains after averaging many independent aligned frames acquired with the same camera settings?', ['Zero-mean random read noise at full strength', 'Independent shot noise at full strength', 'A fixed offset on one sensor column'], 2, 'The shared offset adds the same amount in every frame and survives division by the frame count.'],
    lab: 'noise',
    labPrompt: 'Move strength from zero to the upper end in each noise mode. Compare the mean, root-mean-square error and median. Then average more photographs, switch on the fixed column and see which error stays.',
    labModelNote: 'The lab adds two kinds of artificial noise to an even grey picture. Shot noise, which grows with the light, needs a separate model.',
    sources: [s.formation, s.photography],
  }),
  lesson({
    id: 'image-compression', title: 'Compression and measurement artifacts',
    intuition: 'A smaller image file can look fine while a thin edge changes shape. Decide whether a person needs a preview or the measurements need the original pixel values.',
    summary: 'Choose image storage based on whether code values and fine structures must survive decoding.',
    prerequisites: ['sampling-and-quantization', 'color-and-channels'],
    concepts: [
      ['Separate lossless and lossy coding', 'Lossless compression reconstructs the encoded pixel array exactly. Lossy compression gives up some accuracy for a smaller file.\n\nJPEG, named after the Joint Photographic Experts Group, is a common lossy method. It cuts the picture into 8 × 8 blocks and describes each block as a sum of wave patterns, using the discrete cosine transform (DCT). It then rounds the size of each wave. It may also store colour at a lower resolution than brightness, which is called chroma subsampling. The encoder settings decide the file size and the error.'],
      ['Recognise errors that matter to vision', 'Coarse rounding can make the block borders visible and remove fine features. It can also cause **ringing**, faint ripples beside a sharp edge. Saving the result again can change the error.\n\n Compare measurement outputs as well as image similarity. For an edge detector, run a known-edge target through the full encode and decode path and compare misses and false detections.'],
      ['Preserve the acquisition path', 'A lossless container retains the pixels delivered to it. If the camera already clipped, applied an unknown transfer or transmitted only lossy data, saving the decoded image losslessly preserves that processed result. Record the bit depth, the encoding and every program that coded or decoded the file.'],
    ],
    figureAfter: 'Separate lossless and lossy coding',
    conceptFigures: { 'Recognise errors that matter to vision': 'blocks-and-ringing', 'Preserve the acquisition path': 'what-each-save-keeps' },
    example: ['Calculate a simple compression ratio', 'A 640 × 480 grayscale image uses 307,200 bytes at eight bits per pixel before headers. A 32,000-byte encoded file gives about 9.6:1 relative to that raw array. Fidelity requires a separate comparison.'],
    practice: ['A faint 2-pixel line disappears after a lossy recording. What evidence would help distinguish optical blur from coding loss?', 'Keep a pre-encode frame from the same exposure or a controlled target capture. Compare the line response before and after coding with identical decoding, alignment and scaling.'],
    check: ['Which validation answers whether compression preserves a basin mask measurement?', ['Measure the encoded file size alone', 'Compare mask error against saved known truth', 'Compare the file extension across cameras'], 1, 'Run the same task on encoded and retained reference data to quantify how the compression affects the decision.'],
    lab: 'block-coding',
    labPrompt: 'Raise the rounding step slowly and count how many numbers remain. Watch the marker post, then switch the enlarged block to water. Note how many pixels change sides of a cutoff at 100.',
    labModelNote: 'The lab uses the same kind of block transform as JPEG with one simple rule for the rounding steps. JPEG uses tables of steps and packs the remaining numbers further.',
    sources: [s.jpeg, s.processing, s.photography],
  }),
];
