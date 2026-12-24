import { lesson, m } from './lesson.js';
import { source as s } from './sources.js';

export const operators = [
  lesson({
    id: 'spatial-kernels', title: 'Correlation, convolution and borders',
    intuition: 'A filter compares pixels to the left and right of an edge. Flip its weights and the response changes sign. Check the convention before reading the result as an edge direction.',
    summary: 'Compute a kernel response and reproduce its orientation and boundary handling.',
    prerequisites: ['image-noise'],
    concepts: [
      ['Compute one neighbourhood first', m`A **kernel** is a grid of weights. For centred **correlation**, place those weights over a neighbourhood. Multiply each weight by the pixel under it and add the results. In symbols, correlation computes $J[r,c]=\sum_{i,j}h[i,j]I[r+i,c+j]$, where $(r,c)$ is the output row and column, and $(i,j)$ are signed row and column offsets in pixels. The kernel weights $h$ determine the gain from input intensity $I$ to response $J$.

True **convolution** uses $I[r-i,c-j]$. Equivalently, rotate the centred kernel 180 degrees before correlation.`],
      ['Name the boundary policy', 'A kernel overlaps unknown samples near an image edge. Zero padding inserts zeros. Replication copies the nearest edge value. Reflection mirrors the picture, and you have to say whether the edge pixel itself is repeated. Any of these can create a change in brightness that is not in the scene.\n\n A symmetric kernel gives the same result in convolution and correlation when centred, while an asymmetric derivative can reverse sign.'],
      ['Keep signed intermediate values', 'OpenCV filter2D computes correlation. Store the result in a floating-point array, which can hold negative values and fractions.\n\nTo implement centred convolution, flip both axes of the kernel before passing it. The **anchor** is the kernel cell that sits on the output pixel. If it is not in the middle, it has to move with the flip as well. Clipping for display is a separate step.'],
    ],
    figureAfter: 'Compute one neighbourhood first',
    conceptFigures: { 'Name the boundary policy': 'border-rules', 'Keep signed intermediate values': 'signed-response' },
    example: ['Read an asymmetric kernel', m`For the neighbourhood [20, 40, 70] and weights [−1, 0, +1], correlation gives −20 + 70 = 50 codes. Convolution with that kernel gives −50 codes.

~~~python
import cv2 as cv
import numpy as np

row = np.array([[20, 40, 70]], dtype=np.float32)
h = np.array([[-1, 0, 1]], dtype=np.float32)
corr = cv.filter2D(row, -1, h, borderType=cv.BORDER_CONSTANT)
conv = cv.filter2D(row, -1, h[:, ::-1], borderType=cv.BORDER_CONSTANT)
assert (corr[0, 1], conv[0, 1]) == (50, -50)
~~~`],
    questions: [
      ['For input [20, 40, 70], what is the first-pixel correlation with kernel [−1, 0, +1] using zero padding?', 'The left neighbour becomes zero. The sum is −0 + 0(20) + 40 = 40 codes.'],
      ['For input [20, 40, 70], what is the first-pixel correlation with kernel [−1, 0, +1] using edge replication?', 'The left neighbour repeats the first value, 20. The sum is −20 + 0(20) + 40 = 20 codes.'],
    ],
    check: ['Which kernel response changes sign when its orientation is flipped?', ['A centred [1, 2, 1] average', 'A centred [−1, 0, 1] difference', 'A centred [0, 1, 0] identity'], 1, 'Flipping the derivative reverses its two nonzero weights. The other kernels are symmetric.'],
    lab: 'kernels', labPrompt: 'Toggle correlation and convolution on the rising edge, then switch the border at the leftmost column.',
    labModelNote: 'The picture is 12 × 9 pixels with one step in brightness and one bright pixel. The response keeps its sign and is not clipped.',
    sources: [s.processing, s.filter, s.mit],
  }),
  lesson({
    id: 'smoothing-and-sharpening', title: 'Gaussian smoothing, median filters and sharpening',
    intuition: 'One unusually bright pixel interrupts a row of dark pixels. Compare a filter that averages the values with one that picks the middle value.',
    summary: 'Select a filter for the corruption mechanism and estimate its effect on edge measurements.',
    prerequisites: ['spatial-kernels', 'image-noise'],
    concepts: [
      ['Average with a declared scale', 'A Gaussian blur weights nearby samples with a bell-shaped function. Its standard deviation σ, in pixels, controls spread. The weights are scaled so that they add up to one, which keeps the overall brightness. The same result can be computed quickly as one horizontal pass and one vertical pass.\n\nA wider blur removes more of the fine variation and makes edges broader.'],
      ['Reject outliers with a median', 'Sort the intensities in a neighbourhood and take the middle value. A median filter is not a weighted sum. It can remove isolated impulses when ordinary samples outnumber the impulses in the window. It can also erase thin real structures. Gaussian averaging can spread an impulse across its neighbours.'],
      ['Sharpen by adding a residual', m`**Unsharp masking** adds back some of the detail removed by a blur. First subtract the blurred image from the original to obtain that detail. The sharpened image is $J=I+\alpha(I-G_\sigma*I)$, where $\alpha$ is the strength, $G_\sigma$ is the Gaussian kernel and $*$ means convolution. Input $I$ and output $J$ use the same intensity units.

The added detail can boost edges, noise and halos. Assess any change in measured edge location separately from apparent sharpness.`],
    ],
    figureAfter: 'Average with a declared scale',
    conceptFigures: { 'Reject outliers with a median': 'mean-or-median', 'Sharpen by adding a residual': 'unsharp-steps' },
    example: ['Compare filters on one impulse', 'A patch [20, 20, 200] has median 20. A three-tap Gaussian approximation [1, 2, 1]/4 gives (20 + 40 + 200)/4 = 65 at the centre. Both are plausible operators with different responses.'],
    practice: ['A pixel is 100 codes and its Gaussian estimate is 80. Find the unsharp output for strength 1.5.', 'The residual is 20 codes, so 100 + 1.5 × 20 = 130 codes before output clipping.'],
    check: ['Which filter is a reasonable first candidate for isolated high-valued impulses on a flat field?', ['A small median', 'A wide unsharp mask', 'A first difference'], 0, 'The median replaces a lone outlier with a typical neighbour when most samples represent the background.'],
    lab: 'kernels', labOptions: { initialFilter: 'gaussian' },
    labPrompt: 'Compare Gaussian, median and sharpening on the bright pixel at column 3. Then move to column 6 and compare them at the edge.',
    labModelNote: 'The finite Gaussian approximation is a fixed 3 × 3 binomial kernel. The sharpening option adds a fixed blur residual.',
    sources: [s.processing, s.filter],
  }),
  lesson({
    id: 'sobel-and-canny', title: 'Sobel gradients and Canny edges',
    intuition: 'A boundary may appear several pixels wide after blur. First estimate how the brightness changes, then choose which pixels represent the edge and how to join them.',
    summary: 'Explain why gradient magnitude, edge thinning and hysteresis give different edge evidence.',
    prerequisites: ['spatial-kernels', 'smoothing-and-sharpening'],
    concepts: [
      ['Estimate a directional change', m`A **gradient** is the rate at which brightness changes from pixel to pixel, with a direction. The Sobel operator estimates it with one smoothed difference along each axis. Let $G_x,G_y$ be signed responses to horizontal and vertical changes, in codes multiplied by weights.

The gradient magnitude $\sqrt{G_x^2+G_y^2}$ measures strength. Its direction is **normal** to the local edge, which means at a right angle to it. Keep signed values through this calculation.`],
      ['Thin the edge and retain continuity', 'The Canny detector works in steps. It smooths the picture to reduce noise and estimates the gradient. **Non-maximum suppression** then compares each pixel with its neighbours across the edge and keeps only the strongest.\n\nTwo thresholds sort the remaining pixels into strong, weak and rejected ones. **Hysteresis** keeps a weak pixel if a chain of weak pixels joins it to a strong one. Reducing thresholds can keep more true boundaries and more clutter.'],
      ['Edges support further inference', 'A shadow, a reflection and a material boundary can all yield edges. A detected edge can be broken or displaced by blur and thresholding. Compare detections with a labelled boundary using a declared spatial tolerance.'],
    ],
    figureAfter: 'Estimate a directional change',
    conceptFigures: { 'Thin the edge and retain continuity': 'canny-steps', 'Edges support further inference': 'three-kinds-of-edge' },
    example: ['Compute one magnitude', m`At one pixel, $G_x=30$ and $G_y=40$ in code-weight units, so the magnitude is 50. A magnitude threshold of 45 retains it before any thinning.

~~~python
import cv2 as cv
import numpy as np

image = np.pad(np.full((32, 16), 180, np.uint8), ((0, 0), (16, 0)))
gx = cv.Sobel(image, cv.CV_32F, 1, 0, ksize=3)
smoothed = cv.GaussianBlur(image, (5, 5), 1)
edges = cv.Canny(smoothed, 40, 100, L2gradient=True)
assert gx[16, 16] == 720
assert np.count_nonzero(edges[16]) == 1
~~~`],
    practice: ['A weak candidate connects to a strong edge through two other weak candidates. What happens under hysteresis?', 'The connected chain survives as long as each candidate clears the lower threshold and the declared neighbourhood connects them to the strong edge. An isolated weak candidate is dropped.'],
    check: ['What does non-maximum suppression along a gradient direction accomplish?', ['It equalises all code values', 'It thins broad gradient ridges', 'It connects every weak candidate'], 1, 'Suppression removes candidates below their neighbours across the edge, reducing the ridge to a thin response.'],
    lab: 'edges-and-morphology', labPrompt: 'Raise the Sobel cutoff above the step response and watch the detected pixels disappear. Lower it again and thin the edge.',
    labModelNote: 'The browser grid thresholds an unnormalised Sobel magnitude. The Python example runs the full Canny edge detector.',
    sources: [s.filter, s.imgproc, s.features],
  }),
  lesson({
    id: 'spatial-frequency', title: 'The two-dimensional Fourier transform',
    intuition: 'A picture of vertical stripes repeats from left to right. Its spectrum shows the direction and rate of that repetition.',
    summary: 'Locate spatial frequencies and connect spectrum multiplication to image filtering.',
    prerequisites: ['spatial-kernels', 'sampling-and-quantization'],
    concepts: [
      ['Identify the direction of repetition', 'An image with vertical stripes varies across the columns of each row and stays constant down each column. The **spectrum** of a picture shows which stripe patterns it contains and how strong each one is. Vertical stripes give two bright peaks on the row for zero vertical frequency, one on each side of the centre.\n\nDiagonal stripes have frequency components along both axes. On the pixel grid, spatial frequency is counted in cycles per pixel. The pixel pitch converts it to cycles per millimetre.'],
      ['Use the transform and its phase together', m`The 2-D discrete Fourier transform (DFT) describes a grid of pixels as a sum of waves. Each wave has a complex number that holds its size and its shift. On an $H$-row, $W$-column array, bin indices $(k_y,k_x)$ correspond to wrapped frequencies $(k_y/H,k_x/W)$ cycles per pixel. The coefficient for zero frequency is called **DC**. In NumPy it is the sum of all samples. For display, shift the spectrum so that DC is in the centre.

The **magnitude** of a coefficient is the strength of its wave. The **phase** is its shift and decides where things appear.`],
      ['Match boundary conditions when filtering', 'Multiplying the spectra of a picture and a kernel has the same effect as filtering, except that the picture is treated as if its opposite edges were joined. This is called circular convolution.\n\nTo get ordinary convolution, add zeros first. Each side needs at least the picture length plus the kernel length minus one. Then crop the result to the part you need. Cutting off high frequencies abruptly can cause ringing around edges.'],
    ],
    figureAfter: 'Identify the direction of repetition',
    conceptFigures: { 'Use the transform and its phase together': 'phase-places-detail', 'Match boundary conditions when filtering': 'circular-wrap' },
    example: ['Find the stripe peaks', m`On a 16 × 16 image of a cosine with four periods across the width, column bins +4 and −4 have frequency ±0.25 cycles/pixel and the row bin is zero.

~~~python
import numpy as np

row = np.cos(2 * np.pi * 4 * np.arange(16) / 16)
image = np.tile(row, (16, 1))
spectrum = np.fft.fftshift(np.fft.fft2(image))
assert set(map(tuple, np.argwhere(abs(spectrum) > 100))) == {(8, 4), (8, 12)}
~~~`],
    practice: ['What padding size is sufficient for full linear convolution of a 12 × 16 image and a 3 × 5 kernel?', 'Pad to at least (12 + 3 − 1) × (16 + 5 − 1) = 14 × 20. Choose the crop and kernel origin for the desired output coordinates.'],
    check: ['Where are the shifted peaks for a pure sinusoid whose brightness varies only by row?', ['On the zero vertical-frequency row', 'At DC only', 'On the zero horizontal-frequency column'], 2, 'Only the vertical frequency is nonzero because columns share the same intensity within each row.'],
    lab: 'stripe-spectrum',
    labPrompt: 'Raise the cycles down to 3 and watch the bright dots turn. Then lower the filter limit until the stripes disappear.',
    labModelNote: 'The picture is 16 × 16 pixels and holds a whole number of cycles, so each stripe pattern gives exactly one pair of dots. The filter keeps or removes the pair completely.',
    sources: [s.processing, s.fft, s.mit],
  }),
  lesson({
    id: 'restoration-and-enhancement', title: 'Restoration and enhancement',
    intuition: 'A blurry measurement image can be sharpened for a quick look. To estimate what the camera would have recorded without blur, you also need a model of how the blur happened.',
    summary: 'Choose a degradation model and evaluate a restored image against the intended measurement.',
    prerequisites: ['spatial-frequency', 'histograms-and-contrast', 'image-noise'],
    concepts: [
      ['State the target of the operation', 'Enhancement changes appearance for a task or reader, for example through display contrast. Restoration estimates the picture before it was damaged. It needs a **degradation model**, a description of what happened to the picture, such as a known blur followed by noise. The estimate can be no better than that model.'],
      ['Inverting weak frequencies magnifies noise', m`Suppose the blur is the same everywhere in the picture. Then $Y=HX+N$ in the frequency domain, where $X,Y,N$ are true image, observation and noise coefficients in matching transform units and $H$ is the share of each frequency that survives the blur.

Dividing by a small $H$ magnifies the noise. A **regularised** inverse holds back where $H$ is small. It can use $H^*/(|H|^2+\lambda)$ with $\lambda>0$. Here $H^*$ is the complex conjugate of $H$, which equals $H$ when the blur is symmetric. A larger $\lambda$ gives less noise and leaves more blur.`],
      ['Validate against a known target', 'The **point-spread response** is the picture the camera makes of a tiny point of light. Measure it, or simulate a blur whose original you know. Compare an unchanged baseline, restoration, and enhanced preview against edge displacement or calibrated region error. Report artifacts, assumptions and handling for saturated or occluded pixels.'],
    ],
    figureAfter: 'State the target of the operation',
    conceptFigures: { 'Inverting weak frequencies magnifies noise': 'inverse-gain', 'Validate against a known target': 'edge-position-error' },
    example: ['A weak transfer value', 'At a frequency where the real transfer gain is 0.1, direct inverse filtering multiplies noise by 10. With λ = 0.04, the regularised factor is 0.1/(0.01 + 0.04) = 2. The corresponding signal at that frequency is also attenuated relative to perfect recovery.'],
    practice: ['Set the transfer value to exactly zero. What can the regularised inverse say about the original coefficient?', 'Its gain is zero at that bin. The observation carries no signal through that transfer value. Other constraints or a prior could supply an estimate, whose uncertainty and assumptions need recording.'],
    check: ['A restored boundary looks sharper and shifts two pixels on a calibration target. Which evidence answers whether it improved edge metrology?', ['The change in local contrast alone', 'The position error relative to target truth', 'The overall display brightness alone'], 1, 'Compare the before and after positions to the known boundary, including uncertainty and tolerance.'],
    lab: 'deblur',
    labPrompt: 'Lower λ to 0 and look at the restored row. Raise it one step at a time until the restored error is smallest. Then raise the noise to 0.04 and find the best λ again.',
    labModelNote: 'The blur is a Gaussian that wraps around at the ends of a 64-pixel row, and the restoration knows its width exactly. A real blur has to be measured.',
    sources: [s.processing, s.photography, s.fft],
  }),
];
