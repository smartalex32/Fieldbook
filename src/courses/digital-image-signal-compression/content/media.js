import { sources } from './sources.js';

export default [
  {
    id: 'why-pictures-compress', title: 'Why pictures compress', intro: true, minutes: 5,
    summary: 'Recognise repeating structure within an image and across frames.',
    concepts: [
      { title: 'Look beside a pixel and a frame', text: 'In a photo of a workshop, neighbouring pixels in a painted wall often look alike. In a video, the background may stay much the same while a trolley moves. A format can exploit both kinds of repetition if the decoder can rebuild the picture from the information it receives.' },
      { title: 'Plan for the reader as well as the file size', text: 'A still preview should open on the viewer’s device. A recording may also need to seek to a particular second. The encoder’s prediction and block boundaries affect both how small the record gets and how easy it is to display later.' },
    ],
    questions: [], sources: [sources.stanford, sources.av1],
  },
  {
    id: 'jpeg-transform-pipeline', title: 'Follow a baseline JPEG block', minutes: 23, illustration: true,
    figureAfter: 'Transform each block and quantise the coefficients',
    summary: 'Explain which stages reorganise samples and which stages can discard image information.',
    prerequisites: ['why-pictures-compress', 'coefficient-quantisation', 'runs-and-dictionaries'],
    concepts: [
      { title: 'Prepare the components and partition into squares', text: 'The Joint Photographic Experts Group (JPEG) format commonly represents luma, a brightness component, and two chroma components that describe colour differences. This separates brightness-like information from colour differences. Chroma subsampling stores the colour components at lower resolution, which discards some colour detail before encoding. In a baseline 8-bit path, samples are level-shifted by subtracting 128, then processed in 8 by 8 blocks for each component.' },
      { title: 'Transform each block and quantise the coefficients', text: 'Applying a one-dimensional discrete cosine transform (DCT) across rows and columns gives a separable two-dimensional transform. The top-left coefficient represents the constant pattern. Moving across columns and down rows increases horizontal and vertical spatial frequency. A table gives quantisation steps by coefficient position.' },
      { title: 'Reorder to make small detail cheap to represent', text: 'The JPEG zigzag scan orders coefficients roughly from low to high frequencies. Baseline entropy coding represents the difference from the previous block’s constant coefficient and uses run information for zeros in the other coefficients. The decoder reverses these lossless coding steps before multiplying by the step table and applying the inverse DCT. That reverses the arrangement and preserves the earlier rounding decision.' },
    ],
    examples: [{ title: 'Check a flat block numerically', text: 'Every sample in an 8 by 8 grey block is 140. After subtracting 128 it is a flat 12. With orthonormal scaling the constant coefficient is 8 × 12 = 96, and the other coefficients are zero. A step of 20 makes the constant index 5. Inversely scaling its reconstructed value 100 gives 12.5 before the level offset and final integer rounding.' }],
    questions: [{ prompt: 'In an already prepared greyscale JPEG block, which stage deliberately combines nearby coefficient values?', answer: 'Quantisation combines them by mapping a range of input coefficients to one index. The DCT changes coordinates and the later entropy coding describes the indices.' }],
    knowledgeCheck: {
      id: 'jpeg-scan-check', title: 'Check the role of the zigzag scan', questions: [{
        id: 'order-and-loss', prompt: 'For a smooth block with many high-frequency coefficients quantised to zero, what does zigzag ordering do?',
        choices: ['Groups many zeros late in the scan', 'Restores the rounded coefficients', 'Reduces the number of block samples'], correct: 0,
        explanation: 'The scan visits roughly lower frequencies first. It reorders the indices so zero runs near the end are more likely.',
      }],
    },
    sources: [sources.stanford, sources.jpeg],
  },
  {
    id: 'recognising-artefacts', title: 'Diagnose why an image looks wrong', minutes: 20,
    summary: 'Tie blocking, ringing, smoothing and banding to distinct mechanisms.',
    prerequisites: ['jpeg-transform-pipeline', 'rate-distortion-and-metrics'],
    concepts: [
      { title: 'Look at an edge and a boundary separately', text: 'Blocking appears when neighbouring blocks no longer join smoothly. Ringing appears as ripple near a sharp edge when a limited set of basis patterns approximates its abrupt change. One appears at the grid over many regions. The other follows strong scene edges, even within a block.' },
      { title: 'Identify the detail that vanished', text: 'Coarse quantisation can zero small high-frequency terms. Fine textures may then smooth out. A gentle gradient may become steps called bands when reconstructed levels fail to vary smoothly. Chroma subsampling can blur colour boundaries without changing grey levels in the same way.' },
      { title: 'Compare with legitimate magnification and shared scales', text: 'Keep input and output on the same grey scale and use a separate fixed scale for the error image. Otherwise an automatic display stretch can make tiny differences look as severe as large ones. Inspect the full image at its expected use size and critical regions at an explicitly labelled scale.' },
    ],
    lab: 'image-rate', labOptions: { initialImage: 'Edge across blocks', initialStep: 36 },
    labPrompt: 'Start at step 36 on Edge across blocks. Compare the edges in the reconstruction and fixed-scale error map, then switch to Smooth gradient at the same step.',
    labModelNote: 'Both the cosine and Haar models partition the image into independent 8 × 8 grey blocks. No chroma subsampling or deblocking filter is modelled.',
    questions: [{ prompt: 'A reconstructed smooth wall has discontinuities at regular eight-pixel boundaries. Which mechanism does that pattern support?', answer: 'Independent block reconstruction can introduce blocking at the 8 × 8 grid. Ringing follows sharp edges. Compare the reconstruction error at grid boundaries with nearby interior values to test this diagnosis.' }],
    sources: [sources.stanford, sources.ssim],
  },
  {
    id: 'image-format-design', title: 'Compare image format contracts', minutes: 20,
    summary: 'Choose a format family by fidelity, interoperability and delivery needs.',
    prerequisites: ['jpeg-transform-pipeline', 'recognising-artefacts', 'predictive-residuals'],
    concepts: [
      { title: 'Lossless image formats have transformation stages too', text: 'Portable Network Graphics (PNG) can predict each row using available neighbours. The filter makes patterns easier to code, while the decoder reverses it and restores the stored samples. The compressed payload uses DEFLATE. An exact pixel round trip is a different requirement from preserving every byte of an imported file.' },
      { title: 'Formats expose different choices', text: 'JPEG 2000, from the Joint Photographic Experts Group (JPEG), uses wavelets and supports a reversible path. Its embedded representation can refine the quality as additional coded data arrives. Baseline JPEG uses block cosine transforms and quantisation. JPEG XL includes lossless coding and a mode that can reconstruct an existing JPEG file exactly after lossless transcoding. AV1 Image File Format (AVIF) stores image items coded with AOMedia Video 1 (AV1) in a specified container structure.' },
      { title: 'Test the workflow that will use the deliverable', text: 'List required channels, bit depth, metadata, decoder support, progressive viewing, interoperability and latency. Encode a representative set, then exercise the real decoders. Even a format with a lossless mode needs checks that the chosen encoder used it and preserved the information your workflow reads.' },
    ],
    questions: [{ prompt: 'A training slide contains narrow coloured text and must be read by a known PNG decoder. Which test establishes exact restoration of its pixel samples?', answer: 'Decode the PNG with the target reader and compare every expected channel value of every pixel. Matching the file extension or viewing the slide at a small scale cannot establish equality.' }],
    sources: [sources.png, sources.deflate, sources.jpeg2000, sources.jpegXL, sources.avif],
  },
  {
    id: 'predictive-video', title: 'Predict moving blocks from decoded frames', minutes: 24,
    summary: 'Trace an interframe prediction and explain the costs of references and motion search.',
    prerequisites: ['why-pictures-compress', 'predictive-residuals', 'jpeg-transform-pipeline'],
    concepts: [
      { title: 'Move the block you already have', text: 'Interframe prediction finds an area in a decoded reference frame that resembles a target block. A motion vector tells the decoder where to read the predictor relative to the target. Send the vector, the reference choice and a coded residual. The vector optimises coding for that block. It is not necessarily the physical object’s velocity.' },
      { title: 'Search for a cheap predictor', text: 'Motion estimation is the encoder’s search. Start with a short candidate list and compare sum of absolute differences. A production encoder may also charge for vector and residual bits, search smaller blocks, use subpixel interpolation to test shifts between pixel positions, or select a prediction from the current frame instead. Motion compensation is the decoder-visible construction of the prediction from the chosen data.' },
      { title: 'Keep references reproducible and set entry points', text: 'Future predictions reference decoded frames, including any in-loop filtering the format requires. In-loop filtering smooths a decoded frame before it becomes a reference. If the encoder and decoder disagree there, errors can propagate. Independent access points are pictures that decode without earlier frames. They reduce the number of preceding frames needed after seeking, while more frequent independent pictures can increase rate. Moving Picture Experts Group (MPEG) video, H.264 Advanced Video Coding and AOMedia Video 1 (AV1) offer different coding tools built around this hybrid pattern.' },
    ],
    examples: [{ title: 'Compare two candidates', text: 'For a target block [3, 8, 5], candidate A [3, 7, 4] has absolute error sum 2 and candidate B [5, 8, 5] also has sum 2. A and B may need different vector bits and leave different residual distributions. Equal matching score does not prove equal stored rate.' }],
    lab: 'motion', labPrompt: 'Increase the scene shift, then change the candidate shift until the residual returns to zero for a clean block. Turn on occlusion and repeat the search.',
    labModelNote: 'This bounded one-dimensional full-pixel search uses a single decoded reference and one block. Brightness changes or occlusion can leave residuals even at the correct shift.',
    questions: [{ prompt: 'The decoder has a quantised reference, while the encoder predicts from the original reference. What consistency problem can occur?', answer: 'The two predictors can differ. Even an exactly transmitted residual then leads to different reconstructed pictures. Use the same decoded reference state in the encoder and decoder.' }],
    sources: [sources.stanford, sources.av1],
  },
];
