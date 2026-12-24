# Digital Image & Signal Compression course plan

## Audience and scope

STEM professionals who can read a graph, multiply and divide with units, and count frequencies in a short sequence. At entry, assume school algebra, powers of two, and familiarity with arrays and sampled images. Refresh logarithms and probability before entropy and explain weighted sums before transforms. Learners progress from reproducing exact samples to trading storage, error, decoding cost and scientific usability. Use international English, SI units where relevant, original benchmarks and synthetic samples. All preparation links are optional. Start the provided examples with the displayed defaults.

## Preparation by stage

| Skill | First use | Preparation |
| --- | --- | --- |
| Count bits and identify the sample unit | `sample-representation` | `why-keep-a-smaller-copy` and a byte ledger in the lesson |
| Normalise counts and interpret a logarithm | `entropy-and-prefix-codes` | `sample-representation`, [Mathematics · Exponentials and logarithms](#course/applied-engineering-mathematics/exponentials-and-logarithms) and [Communications · Measure uncertainty and information](#course/communications-engineering/entropy-and-information) |
| Track an interval and agreed stopping information | `arithmetic-coding` | `entropy-and-prefix-codes` with an explicit probability table |
| Read a sampled block and apply weighted sums | `cosines-and-wavelets` | `what-can-the-decoder-reconstruct`; [Computer Vision · Spatial sampling and quantisation](#course/computer-vision-image-processing/sampling-and-quantization) and [DSP · A spectrum from a short record](#course/digital-signal-processing/a-spectrum-from-a-short-record) |
| Distinguish error units and compute a maximum | `rate-distortion-and-metrics` | `coefficient-quantisation` with a worked error ledger |
| Follow prediction between frames | `predictive-video` | `predictive-residuals` and `jpeg-transform-pipeline` |
| Read a point array and a numerical workload ledger | `point-cloud-compression`, `compression-resource-budget` | [GIS · LiDAR and point clouds](#course/gis/gis-lidar-point-clouds), [HPC · Parallel I/O and scientific array formats](#course/hpc/hpc-parallel-io-formats), and [Software Performance · Reproducible benchmarks](#course/software-performance-engineering/reproducible-benchmarks) |

## Verified sources

Sources below were inspected on 8 December 2026. The foundational reference curricula are independent. Original exercises use small arrays and hand-checkable synthetic images. No source pictures, data or spec text are redistributed.

- Bernd Girod, Stanford University EE398A, *Image and Video Compression*, Winter 2011–12, [syllabus](https://web.stanford.edu/class/ee398a/) and [lecture outline](https://web.stanford.edu/class/ee398a/handouts/lectures/00-Introduction.pdf#page=10). Reference for lossless coding, quantisation, prediction, transforms, image formats and motion.
- Brandeis University, *Data Compression Course*, [syllabus](https://www.cs.brandeis.edu/~shapird/SyllabusCompression.pdf), lessons 1–12. Reference for canonical prefix codes, entropy, run lengths, dictionaries, arithmetic coding, prediction and JPEG.
- P. Deutsch, *DEFLATE Compressed Data Format Specification*, May 1996, [RFC 1951 §3.2](https://datatracker.ietf.org/doc/html/rfc1951#section-3.2). Reference for LZ77-style back-references and Huffman coding in actual streams.
- ITU-T and ISO/IEC, *Digital compression and coding of continuous-tone still images*, [T.81 (1992)](https://www.itu.int/rec/T-REC-T.81). Catalogue entry for baseline JPEG. The publicly accessible Stanford lectures supply the explanation of the transform pipeline.
- JPEG Committee, [JPEG 2000](https://jpeg.org/jpeg2000/) and [JPEG XL](https://jpeg.org/jpegxl/) overviews. These identify standard families and distinguish format features from encoder decisions.
- W3C, [Portable Network Graphics (PNG) Specification, Third Edition](https://www.w3.org/TR/png-3/), 24 June 2025, image data and filtering. A concrete reversible image pipeline.
- AOMedia, [AVIF v1.2.0](https://aomediacodec.github.io/av1-avif/v1.2.0.html), 16 October 2025, abstract and scope, and [AV1 Bitstream and Decoding Process Specification](https://aomediacodec.github.io/av1-spec/av1-spec.pdf), 8 January 2019, prediction and reconstruction semantics. Standards context for still images and video.
- Z. Wang, A. C. Bovik, H. R. Sheikh and E. P. Simoncelli, [*Image Quality Assessment: From Error Visibility to Structural Similarity*](https://eceweb.uwaterloo.ca/~z70wang/publications/ssim.html), *IEEE Transactions on Image Processing*, 13(4), pp. 600–612, April 2004. Compare error magnitude with structure-oriented quality measures.
- J.-M. Valin, K. Vos and T. B. Terriberry, [RFC 6716](https://datatracker.ietf.org/doc/html/rfc6716#section-2), September 2012, §2. Opus coding modes provide a concrete audio example.
- Lawrence Livermore National Laboratory, [zfp 1.0.1 Compression Modes](https://zfp.readthedocs.io/en/release1.0.1/modes.html) and [zfp and Derivatives](https://computing.llnl.gov/projects/zfp/zfp-and-derivatives). Error-controlled floating-point compression and the downstream effect of differencing.
- MPEG, [Point Cloud Compression](https://www.mpeg.org/standards/MPEG-I/point-cloud-compression/), Parts 5 and 9. Reference for video-based and geometry-based representations.

## Coverage map

| Reference | Topic | Lesson or disposition |
| --- | --- | --- |
| Stanford introductory outline §1, Brandeis 1 | Source representation, exact reconstruction and overhead | `sample-representation` |
| Brandeis 2–4, Stanford §1 | Entropy, Huffman and canonical code tables | `entropy-and-prefix-codes`. Shannon–Fano construction and proofs deferred. |
| Brandeis 5, Stanford §1 | Run length, Golomb and Rice codes | `runs-and-dictionaries`. Elias variants and historic fax profiles deferred. |
| Brandeis 6–7, RFC 1951 | LZ77 and LZ78 dictionary families | `runs-and-dictionaries`. LZSS flag layouts and complete LZW streams deferred. |
| Brandeis 8, Stanford §1 | Arithmetic coding | `arithmetic-coding`. Integer renormalisation and adaptive probability models deferred. |
| Brandeis 9–10, Stanford §1 | Delta coding, lossless and lossy prediction | `predictive-residuals`. Burrows–Wheeler pipelines deferred. |
| Brandeis 11, Stanford §§1–2 | Distortion, scalar and vector quantisation | `coefficient-quantisation`, `rate-distortion-and-metrics`. Lloyd optimisation and high-rate derivations deferred. |
| Stanford §2, Brandeis 12 | Orthonormal transforms, DCT and baseline JPEG | `cosines-and-wavelets`, `jpeg-transform-pipeline`. Karhunen–Loève transform named as a statistical alternative. |
| Stanford §3, JPEG Committee | Subbands, reversible 5/3 wavelets, JPEG 2000 and bit-plane refinement | `cosines-and-wavelets`, `image-format-design`. Deep EBCOT syntax deferred. |
| Stanford §4, AV1 | Motion estimation, prediction, hybrid coding, reference organisation | `predictive-video`. MPEG and H.264 heritage introduced alongside AV1. Normative stream syntax, subpixel filter tables and stereo payloads deferred. |
| W3C, JPEG Committee, AOMedia | PNG, JPEG XL and AVIF | `image-format-design` |
| Wang et al. | Pixel and structural quality | `rate-distortion-and-metrics`, `recognising-artefacts` |
| RFC 6716 | Speech prediction, audio transforms, perceptual coding and packet overhead | `audio-compression`, `compression-resource-budget` |
| LLNL | Scientific error contracts and downstream bias | `scientific-data-compression` |
| MPEG | Point geometry and attributes | `point-cloud-compression` |

## Outline

Each unit opens with a separate explanation-only lesson. Study time sums the lesson estimates plus 40 minutes for unit reviews and the capstone.

| Group / unit | Order, preparation and outcome | Planned media |
| --- | --- | --- |
| Foundations / Exact reconstruction | `why-keep-a-smaller-copy` introduces the archive and decoder contract. `sample-representation` builds the sample and byte ledger. `entropy-and-prefix-codes` uses its probability table to trace a prefix tree. `arithmetic-coding` uses that model for interval narrowing. `runs-and-dictionaries` returns to sequences and chooses exact representations. `predictive-residuals` reconstructs an array using signed residuals. The review compares actual stored size and reversible decoding. | 19 figures. Labs `prefix-tree`, `interval`, `exact-coding`, `residual-loop` |
| Applied / Spend bits where they matter | `what-can-the-decoder-reconstruct` separates transforms from irreversible choices. `cosines-and-wavelets` reads this model and compares a weighted sum and local averages. `coefficient-quantisation` uses transform coefficients and error units. `rate-distortion-and-metrics` compares bit rate and multiple error measures using those errors. The review selects an operating point from independent limits. | 13 figures. Labs `transform`, `quantiser`, `image-rate` |
| Applied / Pictures and moving scenes | `why-pictures-compress` introduces neighboring pixels and frames. `jpeg-transform-pipeline` applies the transform and quantiser to image blocks. `recognising-artefacts` connects the reconstructed image to failure mechanisms. `image-format-design` uses those mechanisms to choose compatible encoder and decoder features. `predictive-video` sends a previously introduced residual against a reference frame. The review chooses a practical representation for two clients. | 14 figures. Labs `jpeg-block`, `image-rate` reused, `row-filter`, `motion` |
| Advanced / Signals that support decisions | `when-a-small-error-matters` introduces a display archive and research archive. `audio-compression` applies prediction and error allocation to audio. `scientific-data-compression` defines a numerical error and downstream decision contract. `point-cloud-compression` applies that contract to spatial geometry and attribute values. `compression-resource-budget` combines accuracy with measured throughput and resource use. The review checks an end-to-end decision before the capstone. | 15 figures. Labs `audio-window`, `measurement`, `point-grid`, `transfer` |

## Labs and model contracts

- `exact-coding` compares byte-packed input and a two-bit fixed-width baseline with one-byte symbol plus one-byte run length, fixed-table Huffman payload and a bounded, declared literal/pair token scheme. A fixed external Huffman codebook is shown explicitly and its transmitted cost is discussed separately.
- `transform` switches between an eight-sample orthonormal DCT-II and multilevel orthonormal Haar. Changing the signal exposes the allocation of energy. The retained-coefficient control truncates the ordered coefficients, with inverse reconstruction a plot of input and reconstructed samples, and accessible per-sample values.
- `image-rate` compares a 32 × 32 synthetic greyscale raster with a reconstruction from 8 × 8 cosine or separable Haar blocks. A fixed-scale error raster and selectable scanline show local error. The rate–distortion plot uses fixed axes across all fixtures. Its operating-point tables include stored bytes and maximum pixel error for every step and transform. The rate comes from writing and decoding a four-byte educational header and coefficient stream. It includes no JPEG container or chroma and makes no claim about another codec's file size. Residual error and operating-point tables accompany the plot and raster. The teaching quantiser resolves signed coefficient ties away from zero and rounds clipped pixel ties upward. A tolerance of 1e-10 keeps floating-point round-off at a half level from making the tie depend on the operation order. The faint-source fixture also compares the background-subtracted aperture sum at the same pixel positions.
- `motion` compares a selected candidate displacement with the best displacement for a synthetic one-dimensional moving block, using decoder-available samples and sum of absolute differences. No interpolation, syntax or network loss is modelled.
- `measurement` applies a deterministic scalar quantiser to a synthetic temperature series and checks changes in threshold crossings and slope. This illustrates observable-specific validation. It makes no engineering guarantee for zfp or calibrated instruments.

- `prefix-tree` builds a Huffman tree from four counts and walks a stream of `ADBAC` bit by bit. It opens on counts 4, 2, 1 and 1 with three bits read.
- `interval` narrows an interval for a message of A and B and finds the shortest binary code for which every number that starts with its digits lies inside. It opens on `AB` with a share of 0.75 for A.
- `residual-loop` codes a synthetic warming record with a previous-sample predictor. It opens on a step of 0.4 °C with the closed loop. The open loop drifts by up to 1.3 °C at that step.
- `quantiser` rounds one value to a step, with an optional outermost level. It opens on the worked example, −11 with a step of 6.
- `jpeg-block` takes one 8 × 8 block through level shift, cosine transform, rounding and zigzag scan. The step grows as `base × (4 + row + column) / 4`, a rule made for this lab. It opens on the edge block at step 20.
- `row-filter` applies one of the five PNG filter types to a whole picture and reports byte entropy. The picture and chart show the true difference from −255 to 255, while entropy counts the stored bytes. It opens on the smooth gradient with the left neighbour.
- `audio-window` codes 64 samples in separate cosine windows of 8 to 64 samples. It opens on one window of 64 with a step of 20. Overlap and a hearing model are left out.
- `point-grid` snaps 52 synthetic points in a 1.6 m side view to a grid of 1 to 6 splits. It opens on three splits. The kinds of object no longer share a cell from five splits on.
- `transfer` compares sending a 120 MB array raw with encoding, sending and decoding it, in series or as eight overlapping chunks. It opens on the worked example at 60 MB/s.

The new models are in `labs/codec-models.js` and `labs/colour-model.js`.

Use labelled native controls, the shared lab kit and static figure wrappers, readouts in text, visible warning semantics, stable axes and no animation on input. All models have bounded input sizes and no asset fetches at interaction time.

## Symbols and limits

Use `N` for sample count, `B` for payload or stored bits as specified, `R` for bits per sample, `p` for probability, `x` for a reference sample and `x̂` for its reconstruction, `q` for a quantised index, `Δ` for quantiser step in the sample's units, `e` for signed error and `D` for distortion with a named metric. Use °C for the synthetic temperature values and °C/s for their finite differences. An apparent visual match cannot validate a measurement. The final brief compares a viewer copy and a quantitative archive using separate acceptance tests and retention decisions.

## Deferred depth

Full codec implementations and conformance, context-adaptive arithmetic and asymmetric numeral systems, entropy-constrained vector quantisation, lapped transform derivations, neural compression, stereo and broadcast workflows and field-calibrated point-cloud tolerances require further prerequisites or representative datasets. The course avoids platform-specific claims about decoder support and licensing.

## Design record

The [Gemini design](batch-11/visual-design.md#6-course-5--digital-image--signal-compression) sets the panel hierarchy, reusable plots, distinct line and point styles, deterministic inputs and equivalent tables. The implementation uses an actual byte stream for fair measured comparisons. It keeps the first transform experiment one-dimensional, uses separable Haar blocks in the image comparison, and teaches the contrast between perception and measurement with a threshold and slope audit. Chroma, structural similarity and standards-based wavelets are taught in the readings.

## Review record

Author is Codex/Sol. Source inspection and tests describe synthetic teaching models. Gemini independently reviewed the course against the two curricula and reproduced the numerical witnesses. The [review and disposition](batch-11/reviews/digital-image-signal-compression.md) describe the corrections. Human subject-matter expert approval is pending.

## December 2026 visual review

The course has 61 figures, up from 4, and 14 labs, up from 5. Every lesson and introduction has at least two figures and opens with an everyday example. Coded pictures, transforms, rounded values and timings are computed from the lab models. The field station with its lamp picture and temperature record is the running example. One colour keeps one meaning: blue for what was recorded, orange for what the receiver rebuilds, violet for patterns, predictions and codes, green for an exact match, red for errors and yellow for limits.

Dense paragraphs were divided and technical terms are explained where they first appear. The review record above describes the course before this change. Questions, answers and the capstone did not change.

A follow-up review corrected captions, drawings and labs. The interval lab now counts digits by the whole range of numbers that share them, so a narrow part that starts at 0 also needs many digits. The long-run example has two runs of 16, which lets run pairs beat two bits a letter. The artefacts lab has its own list of pictures with a gentle slope that shows blocking at step 64. The rate lab prompt states its limits, 400 bytes and 10 levels. The entropy lesson now works its sum term by term.
