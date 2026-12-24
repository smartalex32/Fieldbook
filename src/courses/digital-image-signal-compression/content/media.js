import { sources } from './sources.js';

export default [
  {
    id: 'why-pictures-compress', title: 'Why pictures compress', intro: true, minutes: 5,
    summary: 'Recognise repeating structure within an image and across frames.',
    intuition: 'A flip book draws a whole new page for every moment, although most of each page stays the same. If you described it to a friend, you would describe the first page once and then say only what moved.',
    figureAfter: 'Look beside a pixel and a frame',
    conceptFigures: {
      'Plan for the reader as well as the file size': 'seek-cost',
    },
    concepts: [
      { title: 'Look beside a pixel and a frame', text: 'In a photo of a workshop, neighbouring pixels in a painted wall often look alike. A video is a series of still pictures called **frames**. The background may stay much the same while a trolley moves.\n\nA format can exploit both kinds of repetition if the decoder can rebuild the picture from the information it receives.' },
      { title: 'Plan for the reader as well as the file size', text: 'A still preview should open on the viewer’s device.\n\nA recording may also need to seek to a particular second.\n\nThe encoder’s prediction and block boundaries affect both how small the record gets and how easy it is to display later.' },
    ],
    questions: [], sources: [sources.stanford, sources.av1],
  },
  {
    id: 'jpeg-transform-pipeline', title: 'Follow a baseline JPEG block', minutes: 23,
    summary: 'Explain which stages reorganise samples and which stages can discard image information.',
    intuition: 'Sorting a drawer before you pack it makes it easy to see what can be left behind. A JPEG encoder first sorts a small square of the picture into smooth and fine patterns. Only then does it round the ones you would hardly miss.',
    figureAfter: 'Transform each block and quantise the coefficients',
    conceptFigures: {
      'Prepare the components and partition into squares': 'luma-and-chroma',
      'Reorder to make small detail cheap to represent': 'zigzag-scan',
    },
    prerequisites: ['why-pictures-compress', 'coefficient-quantisation', 'runs-and-dictionaries'],
    concepts: [
      { title: 'Prepare the components and partition into squares', text: 'The Joint Photographic Experts Group (JPEG) format commonly splits a picture into three parts. **Luma** carries brightness, and two **chroma** parts carry colour differences.\n\n**Chroma subsampling** stores the colour components at lower resolution, which discards some colour detail before encoding.\n\nThe simplest and most widely read kind of JPEG is called **baseline**. With 8-bit samples it subtracts 128 from each one, so that mid-grey becomes 0. It then works in 8 by 8 blocks for each component.' },
      { title: 'Transform each block and quantise the coefficients', text: 'Applying a one-dimensional discrete cosine transform (DCT) along the rows and then down the columns gives a two-dimensional transform. Its patterns are patches with waves in both directions.\n\nThe top-left coefficient represents the constant pattern. Moving across columns and down rows increases horizontal and vertical spatial frequency.\n\nA table gives the rounding step for each position, so fine patterns can be rounded harder than smooth ones.' },
      { title: 'Reorder to make small detail cheap to represent', text: 'The JPEG zigzag scan orders coefficients roughly from low to high frequencies.\n\nBaseline entropy coding represents the difference from the previous block’s constant coefficient and uses run information for zeros in the other coefficients.\n\nThe decoder reverses these lossless coding steps before multiplying by the step table and applying the inverse DCT. That reverses the arrangement and preserves the earlier rounding decision.' },
    ],
    examples: [{ title: 'Check a flat block numerically', text: 'Every sample in an 8 by 8 grey block is 140. After subtracting 128 it is a flat 12. With orthonormal scaling the constant coefficient is 8 × 12 = 96, and the other coefficients are zero. A step of 20 makes the constant index 5. Inversely scaling its reconstructed value 100 gives 12.5 before the level offset and final integer rounding.' }],
    lab: 'jpeg-block', labPrompt: 'Choose Flat 140 at step 20 and follow the worked example through the four stages. Then choose Edge and raise the step. Find the first stage that changes a number for good.',
    labModelNote: 'One 8 × 8 grey block passes through the level shift, cosine transform, rounding and zigzag scan. The step grows from the constant term to the finest pattern by a simple rule made for this lab, not by a published JPEG table. Final bit coding is not modelled.',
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
    intuition: 'A mechanic listens to where a rattle comes from before opening the engine. Marks left by compression also give away their cause. Look at where they sit: on a regular grid, beside an edge or where a texture used to be.',
    figureAfter: 'Look at an edge and a boundary separately',
    conceptFigures: {
      'Identify the detail that vanished': 'lost-detail',
      'Compare with legitimate magnification and shared scales': 'shared-scale',
    },
    prerequisites: ['jpeg-transform-pipeline', 'rate-distortion-and-metrics'],
    concepts: [
      { title: 'Look at an edge and a boundary separately', text: 'An **artefact** is a mark that the processing added and the scene never had. **Blocking** appears when neighbouring blocks no longer join smoothly.\n\n**Ringing** appears as ripple near a sharp edge when a limited set of basis patterns approximates its abrupt change.\n\nOne appears at the grid over many regions. The other follows strong scene edges, even within a block.' },
      { title: 'Identify the detail that vanished', text: 'Coarse quantisation can zero small high-frequency terms. Fine textures may then smooth out.\n\nA gentle gradient may become steps called **bands** when reconstructed levels fail to vary smoothly.\n\nChroma subsampling can blur colour boundaries without changing grey levels in the same way.' },
      { title: 'Compare with legitimate magnification and shared scales', text: 'Keep input and output on the same grey scale and use a separate fixed scale for the error image. Otherwise an automatic display stretch can make tiny differences look as severe as large ones.\n\nInspect the full image at its expected use size and critical regions at an explicitly labelled scale.' },
    ],
    lab: 'image-rate', labOptions: { images: ['Edge across blocks', 'Gentle slope', 'Fine detail', 'Faint point source'], initialImage: 'Edge across blocks', initialStep: 36 },
    labPrompt: 'Start at step 36 on Edge across blocks. Compare the edges in the reconstruction and fixed-scale error map. Then switch to Gentle slope, raise the step to 64 and look at row 16. The decoded curve should jump at columns 8, 16 and 24, where blocks meet.',
    labModelNote: 'Both the cosine and Haar models partition the image into independent 8 × 8 grey blocks. No chroma subsampling or deblocking filter is modelled.',
    questions: [{ prompt: 'A reconstructed smooth wall has discontinuities at regular eight-pixel boundaries. Which mechanism does that pattern support?', answer: 'Independent block reconstruction can introduce blocking at the 8 × 8 grid. Ringing follows sharp edges. Compare the reconstruction error at grid boundaries with nearby interior values to test this diagnosis.' }],
    sources: [sources.stanford, sources.ssim],
  },
  {
    id: 'image-format-design', title: 'Compare image format contracts', minutes: 20,
    summary: 'Choose a format family by fidelity, interoperability and delivery needs.',
    intuition: 'A removal firm, a courier and a postcard all carry things, with different promises. Image formats differ in the same way, so ask what each one promises to deliver before you compare sizes.',
    figureAfter: 'Lossless image formats have transformation stages too',
    conceptFigures: {
      'Formats expose different choices': 'progressive',
      'Test the workflow that will use the deliverable': 'equal-test',
    },
    prerequisites: ['jpeg-transform-pipeline', 'recognising-artefacts', 'predictive-residuals'],
    concepts: [
      { title: 'Lossless image formats have transformation stages too', text: 'Portable Network Graphics (PNG) can predict each pixel from neighbours that the decoder already has. This step is called a **filter**. It makes patterns easier to code, while the decoder reverses it and restores the stored samples.\n\nThe compressed payload uses DEFLATE.\n\nAn exact pixel round trip is a different requirement from preserving every byte of an imported file.' },
      { title: 'Formats expose different choices', text: 'JPEG 2000, from the Joint Photographic Experts Group (JPEG), uses wavelets and offers a path that loses nothing. Its data can be ordered so that a reader can refine the quality as additional coded data arrives.\n\nBaseline JPEG uses block cosine transforms and quantisation.\n\nJPEG XL includes lossless coding and a mode that can reconstruct an existing JPEG file exactly after lossless transcoding, which means changing the packing without decoding to pixels.\n\nAV1 Image File Format (AVIF) stores pictures coded with the AOMedia Video 1 (AV1) video codec inside a standard file layout.' },
      { title: 'Test the workflow that will use the deliverable', text: 'List what the reader needs: colour channels, bits per sample, metadata such as time and place, and which programs must open the file. Add whether it should show a rough picture early, and how long it may take.\n\nEncode a representative set, then exercise the real decoders.\n\nEven a format with a lossless mode needs checks that the chosen encoder used it and preserved the information your workflow reads.' },
    ],
    lab: 'row-filter', labPrompt: 'Start with Smooth gradient and switch the prediction between Nothing and Left. Compare the bits per pixel. Then choose Fine detail and compare the five predictions. Which two tie for the fewest bits, and why?',
    labModelNote: 'The five predictions are the filter types that PNG defines. The lab uses one type for the whole picture and counts entropy with each byte coded alone. PNG keeps each difference within one byte, so −170 is stored as 86, and the decoder still gets the exact pixel back. A PNG encoder can change the filter on every row and also searches for repeats.',
    questions: [{ prompt: 'A training slide contains narrow coloured text and must be read by a known PNG decoder. Which test establishes exact restoration of its pixel samples?', answer: 'Decode the PNG with the target reader and compare every expected channel value of every pixel. Matching the file extension or viewing the slide at a small scale cannot establish equality.' }],
    sources: [sources.png, sources.deflate, sources.jpeg2000, sources.jpegXL, sources.avif],
  },
  {
    id: 'predictive-video', title: 'Predict moving blocks from decoded frames', minutes: 24,
    summary: 'Trace an interframe prediction and explain the costs of references and motion search.',
    intuition: 'To tell someone how a chessboard changed, you say “the knight moved two up and one across”. You do not describe the whole board again. Video does this with blocks of the picture.',
    figureAfter: 'Move the block you already have',
    conceptFigures: {
      'Search for a cheap predictor': 'search-scores',
      'Keep references reproducible and set entry points': 'mismatch-spreads',
    },
    prerequisites: ['why-pictures-compress', 'predictive-residuals', 'jpeg-transform-pipeline'],
    concepts: [
      { title: 'Move the block you already have', text: '**Interframe prediction** finds an area in a **reference frame**, one that is already decoded, that resembles a target block. A **motion vector** tells the decoder where to read the predictor relative to the target.\n\nSend the vector, the reference choice and a coded residual.\n\nThe vector optimises coding for that block. It is not necessarily the physical object’s velocity.' },
      { title: 'Search for a cheap predictor', text: '**Motion estimation** is the encoder’s search.\n\nStart with a short candidate list and score each one by the **sum of absolute differences**: subtract pixel by pixel, drop the signs and add up. A lower score is a better match.\n\nA production encoder may also charge for vector and residual bits, search smaller blocks, use subpixel interpolation to test shifts between pixel positions, or select a prediction from the current frame instead.\n\n**Motion compensation** is the step that builds the prediction from the chosen area. Encoder and decoder both do it.' },
      { title: 'Keep references reproducible and set entry points', text: 'Future predictions reference decoded frames, including any in-loop filtering the format requires.\n\nIn-loop filtering smooths a decoded frame before it becomes a reference. If the encoder and decoder disagree there, errors can propagate.\n\nIndependent access points are pictures that decode without earlier frames. They reduce the number of preceding frames needed after seeking, while more frequent independent pictures can increase rate.\n\nMoving Picture Experts Group (MPEG) video, H.264 Advanced Video Coding and AOMedia Video 1 (AV1) offer different coding tools built around this mix of prediction and transform coding.' },
    ],
    examples: [{ title: 'Compare two candidates', text: 'For a target block [3, 8, 5], candidate A [3, 7, 4] has absolute error sum 2 and candidate B [5, 8, 5] also has sum 2. A and B may need different vector bits and leave different residual distributions. Equal matching score does not prove equal stored rate.' }],
    lab: 'motion', labPrompt: 'Increase the scene shift, then change the candidate shift until the residual returns to zero for a clean block. Turn on occlusion and repeat the search.',
    labModelNote: 'This bounded one-dimensional full-pixel search uses a single decoded reference and one block. Brightness changes or occlusion can leave residuals even at the correct shift.',
    questions: [{ prompt: 'The decoder has a quantised reference, while the encoder predicts from the original reference. What consistency problem can occur?', answer: 'The two predictors can differ. Even an exactly transmitted residual then leads to different reconstructed pictures. Use the same decoded reference state in the encoder and decoder.' }],
    sources: [sources.stanford, sources.av1],
  },
];
