export default {
  'image-acquisition': {
    title: 'What does a camera record?',
    summary: 'Follow light from the basin to a picture made of stored numbers.',
    preparation: 'Start with a familiar camera, rows and columns, and basic arithmetic. The practice lessons add array indexing and sample pitch.',
    concepts: [
      ['Light reaches the detector', 'Sunlight reflected from the basin passes through the camera optics. A detector gathers light over an exposure and the camera converts the response to a stored code. A bright code can come from the object, a change in lighting or a change in exposure.'],
      ['The picture has a grid and a scale of codes', 'The grid determines where the camera records a sample. The available codes determine which levels it can store. A smaller pixel and a wider range of codes change different parts of that record.'],
    ],
  },
  'image-fidelity': {
    title: 'What can change between capture and display?',
    summary: 'Look for clipping, variation and coding artifacts before trusting a visible difference.',
    preparation: 'Bring pixels, codes and exposure from Digital image acquisition. You will use counts, percentages and simple averages.',
    concepts: [
      ['Similar scenes can produce different codes', 'A camera recording the same basin twice can show a small spread of values even when the basin is stable. A histogram counts how often each band of codes occurs while dropping their locations. Comparing repeated captures helps distinguish variation from a persistent feature.'],
      ['A readable preview can lose distinctions', 'A contrast stretch helps an operator see a region but can merge different bright codes at the display ceiling. Lossy compression can also change local details. Keep the original image and its metadata if the decision depends on a quantitative comparison.'],
    ],
  },
  'image-operators': {
    title: 'What can neighbouring pixels tell us?',
    summary: 'Use a local patch to understand smoothing and edge evidence before applying an image filter.',
    preparation: 'Read a small pixel array and remember the difference between recorded values and a display transform. Review signals and weights before the frequency lesson.',
    concepts: [
      ['A neighbourhood supplies context', 'A single bright spot could be noise or a small target. Compare it with nearby pixels to see whether it is isolated. A weighted neighbourhood can smooth local variation or highlight a sharp change, depending on the chosen weights.'],
      ['The same rule meets different evidence at an edge', 'At the image boundary the neighbourhood can extend beyond the recorded array. The missing positions need a stated rule. Later lessons also describe a pattern by its repetition across the whole image, which helps explain what a smoothing rule keeps.'],
    ],
  },
  'image-regions': {
    title: 'From pixels to regions',
    summary: 'Follow an inclusion rule from a pixel decision to a counted object.',
    preparation: 'Use histograms and spatial operators to reason about contrast before deciding which pixels belong to a region.',
    concepts: [
      ['A mask records a decision', 'A mask assigns each location to the selected region or to its background. A single brightness cutoff can separate two regions under controlled lighting. A shadow may make the same surface cross that cutoff, so inspect the decision against a reference mask.'],
      ['A region depends on the rule for neighbours', 'Two selected pixels that only touch at a corner count as connected under one convention and separate under another. Filling small gaps or removing small marks can improve a useful mask while also changing the area you would report.'],
    ],
  },
  'calibrated-views': {
    title: 'From a point in space to a pixel',
    summary: 'Distinguish camera position and image mapping before aligning images.',
    preparation: 'Bring rows and columns from acquisition. Review [homogeneous transforms](#course/coordinate-systems-transformations/homogeneous-transforms) before the matrix exercises if frames are unfamiliar.',
    concepts: [
      ['A camera view depends on where it sits', 'The same marker appears in a different location when the camera moves or turns. Describe first where the marker is relative to the camera, then describe how the optics and sensor map that point to a pixel. Calibration estimates the parameters of that mapping.'],
      ['Align using features you can see in both images', 'A corner can give you a likely correspondence between frames. Repeated objects can yield plausible but incorrect candidates. A registration model should explain several matches and leave evidence you can check before using the aligned image for measurement.'],
    ],
  },
  'multiple-views': {
    title: 'What does a second view add?',
    summary: 'Separate the clues supplied by a change in viewpoint from those supplied by a change over time.',
    preparation: 'Bring camera frames, projection and feature matching from the previous unit. Ratios and vectors support the depth and motion calculations.',
    concepts: [
      ['Viewpoint makes nearby points shift more', 'Hold a thumb up and alternate which eye is open. The thumb shifts against the background. If a stereo pair has calibrated geometry and both images show the same point, that shift can constrain depth. A repeated pattern can obscure which points correspond.'],
      ['A short image sequence has its own ambiguity', 'A moving patch can be tracked when distinct texture shifts together. Along a straight edge, only motion across the edge changes the local appearance. More views, independent texture or a known scale can add evidence the original images lack.'],
    ],
  },
  'learning-from-images': {
    title: 'What should a vision model predict?',
    summary: 'Choose an output and its labels before selecting a learned model.',
    preparation: 'Bring arrays, spatial filters and masks from the earlier units. The code examples add Python tensor shapes and labelled examples.',
    concepts: [
      ['Different outputs answer different questions', 'A category label can say a frame contains vegetation. A box can mark roughly where it is. A mask assigns pixels and can support an area estimate after checking scale and validity. The label format has to match the claim.'],
      ['Examples shape what the model uses', 'A learned filter can respond to useful texture or to a coincidence in its training images, such as a bright marker appearing in every positive frame. Split by independent sites or captures and hold some examples out so evaluation can reveal these shortcuts.'],
    ],
  },
  'vision-assurance': {
    title: 'When is a vision result usable?',
    summary: 'Trace a monitoring decision from capture through reference evidence and timing.',
    preparation: 'Bring masks, predicted scores and independent capture groups. Review [supervised evaluation](#course/ai-ml/foundations-sup-eval) if operating thresholds or held-out sets are new.',
    concepts: [
      ['Separate output from the claim about it', 'A model can mark an area that looks plausible. Independent labels can establish overlap, while surveyed geometry establishes area. Ask which evidence supports each part of the decision and whether a new lighting condition changes it.'],
      ['Include failures and late results', 'A monitor needs a rule for a blocked view, a stale reference or an estimate that takes too long. Report the proportion of usable frames and measure age at delivery. The unit turns those concerns into explicit checks and an abstention rule.'],
    ],
  },
};
