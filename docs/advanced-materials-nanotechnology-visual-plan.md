# Advanced Materials & Nanotechnology · visual and language plan

33 lessons. Drawings 10 → 71. Lessons with a lab 7 → 13.

## Visible errors and mismatches

The reproductions below describe the original source at `ea3499c7`. Use `git show ea3499c7:src/courses/advanced-materials-nanotechnology/path` for those line numbers. The status at the start of each item records this correction pass. The rest of the plan describes future work.

- **Corrected.** Separated the area exposed now from the prediction and hid playback for an intact cube. [`labs/SurfaceScaling.jsx:71`](../src/courses/advanced-materials-nanotechnology/labs/SurfaceScaling.jsx#L71) · [`labs/SurfaceScaling.jsx:93`](../src/courses/advanced-materials-nanotechnology/labs/SurfaceScaling.jsx#L93) · [`labs/models.js:35`](../src/courses/advanced-materials-nanotechnology/labs/models.js#L35)
  - Before — `labs/SurfaceScaling.jsx:69–75,93–104`. At default n=1 the clock starts at its end, so status claims exposed cut faces despite 1³=1 intact piece. For n=2 at reset, “Pieces touching” accompanies the separated result 120000 nm². The exposed exterior is still 60000 nm². Give n=1 its own intact status and label the separated prediction throughout replay. Plot gain n under its own formula.
  - Check — At n = 2, reset exposes 60,000 nm² and a separation step exposes 120,000 nm². The predicted gain remains 2×.
- **Corrected.** The axis uses E/E₁. Stationary shading shows relative probability density alongside the moving real part. [`labs/Confinement.jsx:38`](../src/courses/advanced-materials-nanotechnology/labs/Confinement.jsx#L38) · [`labs/Confinement.jsx:81`](../src/courses/advanced-materials-nanotechnology/labs/Confinement.jsx#L81) · [`labs/models.js:42`](../src/courses/advanced-materials-nanotechnology/labs/models.js#L42)
  - Before — `labs/Confinement.jsx:21,38–46,80`. Energy marks stay 120 drawing units apart as the physical gap quadruples from 2 to 1 nm. Label the axis E/E₁ and distinguish the real part of a wave from probability. At phase π/2 the first drawn curve goes flat because cos(π/2)=0, yet the probability density of this stationary state is unchanged. Add a stationary squared envelope.
  - Check — Four phase steps reach 90°. The ground-state line goes flat while its density at the centre stays at its peak.
- **Corrected.** Both views now use the same count of oxygen groups. [`labs/StructureSketch.jsx:282`](../src/courses/advanced-materials-nanotechnology/labs/StructureSketch.jsx#L282)
  - Before — `labs/StructureSketch.jsx:36–37,282` draws four oxide groups in plan but five on the paired path. Use the same four sites or explicitly identify separate sketches. The counts are symbolic.
  - Check — Count four squares in each oxide view and one in each reduced view.
- **Corrected.** Marked the well width as schematic and directed readers to L. [`labs/Confinement.jsx:50`](../src/courses/advanced-materials-nanotechnology/labs/Confinement.jsx#L50)
  - Before — `labs/Confinement.jsx:17–21` also changes well width on a compressed scale. A 1 nm well spans 60 drawing units and 10000 nm spans 190. Label the horizontal drawing schematic. Use the labelled width for comparisons.
  - Check — Compare the labelled 1, 2 and 10,000 nm widths with the compressed schematic.
- Scoring. No wrong key established. The spectral width question at `carbon.js:59` agrees with Mak and colleagues.

## Sequence and shared parts

Introduce scale bars before lattice cells. At 5 show a string before the electron wave and distinguish phase from probability. At 8 keep electrical and thermal units on separate scales. At 10 separate model, measured tip load and inferred property. At 15 practise volume shares before voids. Reuse the actual station thresholds from 32 at 33. Share lattice coordinates, edge ownership, cube faces, contact strip, direction glyphs, property plots and test-condition labels. Use existing models.js. Keep magnification changes explicit.

## Public evidence and limits

- 1–8. [NIST SI definitions](https://www.nist.gov/si-redefinition/definitions-si-base-units) supports h and e. [NIST CODATA table](https://physics.nist.gov/cuu/Constants/Table/allascii.txt) gives the model electron mass 9.1093837139×10⁻³¹ kg. [Balandin et al.](https://arxiv.org/abs/0802.1367) report about 4840–5300 W/(m·K) near room temperature for suspended graphene. Do not transfer this value to film assemblies.
- 9–13. [Liu et al.](https://lsec.cc.ac.cn/~mpb/Liu07.pdf) distinguish the 110 and 121 GPa model directions. [Lee et al.](https://pubmed.ncbi.nlm.nih.gov/18635798/) give 340 and 42 N/m from indentation analysis. Did not independently confirm uncertainty decomposition or well diameters. [Mak et al.](https://arxiv.org/pdf/1004.0546) support a monolayer direct gap and roughly 50 meV peak width. [Bae et al.](https://arxiv.org/abs/0912.5485) report about 30 Ω per square at about 90% transparency. Could not confirm all four-layer and wavelength details against the final edition.
- 14–33. Moduli, alignment multipliers, process temperatures, optical responses, conditioning, cycle life and inventories below are teaching examples. No production predictions, exposure limits or supplier guarantees verified.

## Drawing and interaction contract

Read with the [course plan](advanced-materials-nanotechnology-course-plan.md) and [visual guide](visualization-design-language.md). Line notes point into [content](../src/courses/advanced-materials-nanotechnology/content) at `ea3499c7` unless a sibling path is given. Keep order, routes, IDs, choices and scoring. Use each opening to lead into the existing example, merging equivalent sentences. Insert the line edit before the named idea. Spell out abbreviations again on direct entry.

Insert each drawing immediately after the quoted heading’s explanation. Keep preserves the subject and key. Replace redraws under that key. Use the object names, quantities and units below as direct labels. Put working in the text equivalent and the finding in the caption. Introduce any extra numbers beside the figure as assumed examples. Use a local diagram catalogue and subject parts as in Photonics and SAR. Use StaticFigure, FigureKit and theme tokens, solid main strokes, dashed comparisons and distinct markers. Keep prose outside the artwork.

Use LabBench and one pure calculation for geometry, plot and reading. Parentheses give defaults where ranges appear. Show the first case paused with its comparison visible, fixed scales and named units. Keep model precision until display. The quoted action is the prompt. Where no lab appears the fixed views teach the comparison. For implementation, check the cases below, extremes, zero and coincident marks, step, reset and reduced motion. At 320 and 375 px stack object, trace, controls and reading. Retain the deciding tick. Check touch, keyboard, zoom, focus return and 200% text there and at 1280 px in both themes. These are future checks. This plan uses source inspection and calculations only.

## Atomic structure and scale

### 1. Why does the same element make different materials? · `from-atoms-to-instrument`

Which part of a seaside camera fails first in rain?

`foundations.js:10` State a measurable function. “Start with a job you can measure, such as letting light through.”

- Add `camera-cut` after “Start with the job”. Section through window, seal and housing. 88 of 100 rays pass, 88%. Window has its own job.
- Add `seam-leak` after “Leave room for processing”. Draw continuous seal then one 1 mm gap over 100 mm. 1% missing can open a through path.

### 2. Bonds, molecules and repeating crystals · `bonds-and-repeat-cells`

Why does a grain of salt keep a regular shape?

`foundations.js:27` Distinguish a repeat pattern from a molecule. “A repeat cell is a small pattern you can copy to fill space.”

- Add `molecule-bonds` after “What holds the atoms together?”. Bent water molecule, 2 H+1 O=3 atoms and two O–H links. A molecule has a boundary.
- Add `cell-shares` after “Count the share inside the block”. Face-centred cube, explode 8×⅛+6×½=4 atoms. Draw neighbours sharing the face.

**Reuse `atomic-structures`** Water first, simple, body-centred, face-centred cubic or graphene. “Switch to face-centred and count corners before faces.” Light sites as Σcount×share advances. Water 3 whole, face-centred 1→4, body-centred 1+1=2. Show molecule and complete count on entry. Ideal sites only.

### 3. Grains, defects and interfaces · `grains-defects-and-interfaces`

How can water get through a coating that looks solid?

`foundations.js:42` Explain orientation within a grain. “A grain is a region with one crystal orientation.”

- Keep `grains-defects-and-interfaces` after “Read the structure at more than one scale”. Magnify film, three rotated lattices crossing a line create 3−1=2 boundaries. Alignment changes there.
- Add `pore-chain` after “Useful and harmful boundaries”. Draw three isolated pores then three touching from top to substrate. Connected paths 0→1. Count alone misses leakage.

### 4. How small pieces expose more surface · `surface-area-at-small-scales`

Why does crushed ice melt faster under similar conditions?

`foundations.js:60` Distinguish exposed and geometric area. “Cutting creates new faces. They matter when the surroundings can reach them.”

- Add `cube-split` after “Cut the surface open”. Explode 100 nm cube into 2³=8 cubes, 50 nm side. Volume 8×50³=10⁶ nm³ unchanged.
- Add `area-scale` after “Area grows more slowly than volume”. Six faces ×100²=60000 nm² versus 8×6×50²=120000. Area doubles.
- Add `hidden-faces` after “Count accessible area”. Push two 50 nm cubes together. Hide 2×2500=5000 nm² at joint. Accessibility falls.

**Reuse `surface-scaling`** Edge L 10–10000 (100 nm), divisions n 1–6 (start 2), separation 0–100% (100). “Try one then two. Separate the pieces.” Exposed ratio 6n×10⁹/L per metre when apart, 6×10⁷→1.2×10⁸. Plot gain n. At contact label separated prediction separately. Smooth cubes only.

## Nanoscale properties

### 5. What changes when a layer gets thinner? · `why-scale-changes-properties`

Why use a thin sensing film?

`foundations.js:79` Relate distance to the surface. “A shorter route gives a particle less distance to travel to an edge.”

- Add `sensor-face` after “A sensor that sees its surroundings”. 10×10 grid, perimeter 100−8²=36 sites. Many touch surroundings.
- Add `edge-trip` after “A shorter trip to an edge”. Middle to face 100/2=50 versus 10/2=5 nm. Tenfold shorter trip.

### 6. Which waves fit in a narrow space? · `waves-and-energy-levels`

Which note fits a shorter guitar string?

`foundations.js:92` Define a node. “A node is a place where the wave stays at zero.”

- Keep `waves-and-energy-levels` after “Shorter spaces fit shorter waves”. Fixed ends 2 nm apart in analogy. First two wavelengths 2L/n=4 and 2 nm. Second adds one internal node.
- Add `level-rungs` after “From a wave pattern to allowed energies”. Tick marks at 1² and 2² in units of E₁. Gap 4−1=3. Electron energy follows its own rule.

### 7. Estimate an energy shift from confinement · `quantum-confinement`

Why does making a tiny light source smaller change its colour?

`foundations.js:108` Name what the well confines. “Confinement means limiting where a carrier can move. Here the walls cannot be crossed.”

- Add `well-shapes` after “Make a model of the narrow region”. Hard walls at 0 and 2 nm. Draw one and two arches and their squared magnitudes. Second has 2−1=1 internal zero.
- Add `well-spacing` after “Read the square dependence”. Plot 0.376/L² eV for L in nm. At 2 nm E₁=0.094 and E₂=0.376, difference 0.282. Halving L quadruples spacing.

**Reuse `confinement`** Width 1,1.5,2 (start),3,4,6,10,100,1000,10000 nm. Mass ratio r=1 first or 0.13. “Halve width to 1 nm. Read the gap.” En=h²n²/(8rmeL²), SI then divide by elementary charge for eV. Gap 0.282→1.128 eV. Link fixed log plot to normalised well and phase. One particle, no finite walls or optical prediction.

### 8. Follow heat and charge through a thin strip · `heat-and-charge-paths`

Why can a good conductor make a poor heat sink?

`foundations.js:129` Separate part and material properties. “Conductivity describes a material. Conductance includes the shape of this part.”

- Add `strip-path` after “Two ways to carry energy”. Section 10 mm by 2 mm² area. 2×10⁻⁶×0.01/(2×10⁻⁶)=0.01 Ω. Longer path resists more.
- Keep `heat-and-charge-paths` after “Both contacts belong in the path”. Mark both contacts, electrical 5+10+5=20 mΩ and thermal 50+500+50=600 K/W. Contacts matter differently.

**Reuse `transport`** Length L 2–20 (10 mm), contact multiplier c 0–5 (1). “Double the contact penalty. Which total rises more in percentage terms?” Series strips L+10c mΩ and 50L+100c K/W give 20→30 and 600→700. Fixed properties, no side loss.

## Carbon and layered materials

### 9. What kind of carbon sheet is it? · `which-carbon-did-you-test`

Would a coating made of flakes behave like one sheet?

`carbon.js:10` Name the layer being counted. “A monolayer is one layer of the repeating structure.”

- Add `sheet-stack` after “A sheet and a stack”. One honeycomb beside three, 3−1=2 gaps. Pull across gaps differs from pulling along a sheet.
- Add `flake-chain` after “Match the question to the sample”. Trace path through four overlapping flakes, three joins versus zero in one sheet. Test the actual film.

### 10. What a graphene strength test tells you · `graphene-mechanics-evidence`

Does a strong sheet guarantee a strong phone screen?

`carbon.js:21` Separate stiffness from strength. “Stiffness tells how much extra pull a small stretch takes. Strength concerns breaking.”

- Add `ideal-pull` after “An ideal sheet under pull”. Lattice with perpendicular test axes, 110 and 121 GPa model instabilities. Difference 11 GPa. Direction matters.
- Keep `graphene-mechanics-evidence` after “The tip and the rim set the loading”. Tip above clamped membrane. Draw diameters 1.0 and 1.5 µm, radii 0.5 and 0.75. Local loading differs from edge pull.
- Add `thickness-choice` after “Then test what you will actually build”. Same 340 N/m divided by 0.335 and 0.50 nm gives 1.015 and 0.680 TPa. Only reporting thickness changes.

**Add lab** Reporting thickness 0.30–0.60 (0.335 nm, step 0.005). “Choose 0.50 nm. Does the sheet stiffness move?” Keep membrane fixed, move equivalent modulus 340/t GPa and strength 42/t GPa, 125.37→84. Convention only, no change of specimen.

### 11. Carbon tubes, sheets and printable flakes · `carbon-forms-and-oxide`

Why can an ink spread well but conduct poorly?

`carbon.js:39` Explain topology before chirality. “Topology tells which sites connect, including across a rolled edge.”

- Add `wrap-seam` after “Same element, different topology”. Join two marked edges of one honeycomb. Two free side edges become zero along the seam. One wall results.
- Add `oxygen-groups` after “Modify the sheet for the process”. Compare four attached symbols with one remaining. 4−1=3 removed in sketch. Missing sites can remain.

**Reuse `carbon-forms`** Sheet first, stack, single-wall tube, oxide or reduced oxide. “Compare sheet with stack, then both oxides.” Redraw path with gaps=layers−1, 0→2. Use same four then one symbolic groups in both views. Categorical illustration, no conductivity inference.

### 12. Layers that insulate, switch or emit light · `layered-semiconductors`

Why does a single layer emit more light than a stack?

`carbon.js:54` Introduce the missing electron before recombination. “A hole is a missing electron. Recombination fills it.”

- Add `layer-sandwich` after “A short list for a detector”. Two sulfur planes around one molybdenum plane, 2+1=3 planes per layer. Mark layer boundary.
- Add `gap-arrows` after “Thickness can change how light is emitted”. Plot energy versus crystal momentum, direct vertical versus offset transition needing lattice motion. Mark monolayer peak near 1.90 eV with width 50/1000=0.050 eV in separate spectrum. Width differs from position.

### 13. What survives the step up to a sheet? · `from-flakes-to-film`

Will a longer transparent contact still carry current?

`carbon.js:69` Define one square of a strip. “A square is the strip width measured once along its length.”

- Keep `from-flakes-to-film` after “Scale changes the load and current paths”. Plan view transferred strip, trace around a tear. Crossing two overlaps adds 2 junctions. Layout changes the path.
- Add `sheet-squares` after “Film-scale electrical evidence”. Dimension 30×10 mm rectangle, 30/10=3 squares, 3×30=90 Ω. Full edges must contact.

**Add lab** Length 10–60 (30 mm), width 5–20 (10 mm). “Double width. Count the squares again.” Retile, R=30L/W gives 90→45 Ω. Uniform film, no contact resistance.

## Lightweight structural systems

### 14. Where should a lightweight part put its material? · `carrying-load-with-less-mass`

Why put fibres along a suitcase handle?

`carbon.js:85` Locate where the force enters. “Trace the pull from the grip to the attachments.”

- Add `handle-force` after “Follow the load”. Symmetric handle, 100/2=50 N per end. Load must reach both mounts.
- Add `matrix-transfer` after “Give each material a role”. Draw four aligned fibres embedded in resin, ideal equal share of 100 N fibre load gives 25 N each. Matrix transfers pull.

### 15. How a fibre and a matrix share load · `composite-load-sharing`

How much stiffness do fibres add when they point the wrong way?

`carbon.js:101` Interpret equal strain. “Equal strain means neighbouring strips stretch by the same fraction.”

- Keep `composite-load-sharing` after “Two load-sharing pictures”. Side by side versus end to end. At 40% fibre, 0.4×120+0.6×3=49.8 versus 1/(0.4/120+0.6/3)=4.918 GPa. Constraints matter.
- Add `solid-share` after “Work with a volume fraction”. Section of 100 units with 10 empty. 40% of 90=36 fibre, 54 matrix. Distinguish two denominators.
- Add `direction-loss` after “Orient the layers and protect them”. Mark 35 GPa floor against 49.8 and 48×0.375+1.8=19.8 GPa. Alignment can reverse the decision.

**Reuse `composite`** Solids fibre f 0–60 (40%), modulus E 50–1000 (120 GPa), alignment a axial 1 first, planar 0.375 or spatial 0.2, transfer t 0.2–1 (1), void v 0–10 (0%). “Choose planar, then transfer 0.60.” Rotate fibres and plot (1−v)(fEat+3(1−f)) with fractions. 49.8→19.8→12.6 GPa. Sensitivity only, no strength.

### 16. Keep heat in with a porous solid · `porous-aerogels`

Why does a bolt spoil an insulated panel?

`carbon.js:115` Define the solid skeleton. “A skeleton of solid material keeps the empty spaces apart.”

- Add `pore-web` after “Keep the skeleton while removing liquid”. Section 100 equal patches with 90 empty. 10% remains solid. Sketch connected struts.
- Add `bypass-heat` after “A fastener can bypass the insulator”. Parallel heat arrows 0.020×20=0.40 W and 2×0.015×20=0.60 W. Supports carry more.

**Add lab** Supports 0–4 (2). “Remove both in the model. Where did most heat pass?” Update parallel paths Q=20(0.020+0.015n), 1→0.40 W. Fixed temperatures and independent paths.

### 17. Design a durable alloy with several main elements · `multi-element-alloys`

Is a heavier hinge worthwhile if both survive rain?

`carbon.js:129` Distinguish composition from arrangement. “An alloy mixes elements. Their proportions alone cannot tell you the final structure.”

- Add `alloy-sites` after “Look beyond a dominant element”. Illustrative 5 elements with 4 sites each among 20. Each 20 atomic %. Map mixed versus clustered positions at identical count.
- Add `hinge-test` after “Write a comparison that can be tested”. Plot 48 and 56 g against 50 g after 100 cycles. Margins +2 and −6 g. Only reference clears both.

## Functional and responsive systems

### 18. Put the function where the instrument needs it · `surfaces-and-responsive-materials`

Why does a window look different when tilted?

`manufacturing.js:10` Give transmittance a denominator. “Transmission means the share of incoming light that gets through.”

- Add `window-angle` after “Start outside the window”. Draw normal and 30° rays, 90→82 of 100 pass at 550 nm. Angle matters.
- Add `response-latch` after “Some materials respond on purpose”. Two positions 0→2 mm under illustrative 20 K rise. Mean 0.1 mm/K over interval. Show direction of response.

### 19. Use a pattern to control waves · `photonic-and-metamaterials`

Will a tilted filter still block glare?

`manufacturing.js:21` Connect the band to the detector. “An operating band is the range of wavelengths the part should pass.”

- Keep `photonic-and-metamaterials` after “Two ways structure changes a wave”. Draw identical layer stack and oblique ray. Path through thickness d becomes d/cos30=1.155d for 30° internal angle. Phase conditions change.
- Add `filter-points` after “Test the surroundings of the wave”. Paired 470 and 550 nm points at external 0° and 30°. Glare 8→23%, 13 points above 10. Desired 90→82 clears 80.

**Add lab** External angle 0° first or 30°. “Tilt the window. Which limit fails?” Rotate ray, plot supplied pairs, minimum margins min(pass−80,10−glare)=+2→−13 points. Two observations only, no interpolation.

### 20. Design for motion, charge or repair · `materials-that-respond`

Does a closed crack mean a repaired part is strong again?

`manufacturing.js:37` Define recovery relative to the original. “Recovery compares the same test before damage and after repair.”

- Add `latch-motion` after “Heat can move a latch”. Example cold and warm strokes 1 and 3 mm. Travel 2 mm. Mark stops and direction.
- Add `repair-load` after “A repair has a finite supply”. Close crack beside bars 1.0/1.6=62.5%, target 0.75×1.6=1.2 units. Visible closure misses strength test.

### 21. Give a window a useful surface · `functional-coatings`

Which lens stays clear after cleaning?

`manufacturing.js:50` Locate the bonded interface. “Adhesion describes how well two surfaces stay joined.”

- Add `coating-peel` after “A joint is part of the coating”. Section, draw separation along one interface versus through one layer. Count 2 possible failure routes. Inspect both faces.
- Add `clean-pairs` after “Include the actual mess”. At 0 and 50 cycles join 94→76 and 90→88%. Falls 18 and 2 points. Only second stays over 85.

## Manufacturing and scale

### 22. Make the same structure more than once · `how-structure-gets-made`

Can a delicate film survive assembly?

`manufacturing.js:66` Say which feature must survive transfer. “Specify which feature must still work after transfer.”

- Add `transfer-tear` after “Decide which structure must survive”. Draw three tracks, one torn leaves 2/3 continuous. Image and electrical continuity answer different questions.
- Add `process-window` after “Give production a region to work in”. Temperature scale 100,120,180 °C. Direct route exceeds limit by 60 K. Cooler carrier transfer has room.

### 23. Grow a film and define where it belongs · `growth-patterning-and-films`

Why grow a film on a surface you later remove?

`manufacturing.js:78` Distinguish growth carrier and final support. “A carrier holds the film during growth. The final support receives it later.”

- Add `pattern-cut` after “Build up or take away”. Show continuous film, mask and two etched gaps leaving three stripes. Removal defines the trace.
- Keep `growth-patterning-and-films` after “Choose a growth method for the support”. Draw carrier peel and transfer. Support below 100 versus limit 120 °C gives over 20 K margin. Inspect tears afterwards.

### 24. Why build history matters in a printed bracket · `printing-and-part-quality`

Why test a printed part in two directions?

`manufacturing.js:92` Define build direction. “Build direction tells which way successive layers were added.”

- Add `print-slice` after “A geometric pass is only one measurement”. Draw ten 0.2 mm layers, total 2 mm. Correct height alone says little about bonding.
- Add `print-axes` after “Track direction and reheating”. Rotate coupon relative to layers, 55−38=17 GPa, 38/55=69%. Mark both loading axes. The service direction misses the 45 GPa limit by 7 GPa.

### 25. Disperse a filler and give it a load path · `dispersion-and-adhesion`

Why do identical-looking films give different meter readings?

`manufacturing.js:106` Explain connectivity before percolation. “A conducting path must reach both contacts.”

- Add `fill-cluster` after “Spread the filler through the part”. Equal 12 flakes, dispersed versus 3 clumps of 4. Same count, different connections.
- Add `film-spread` after “Ask for two kinds of evidence”. Dot plot 120,180,900 Ω. Range 780 Ω and median 180. Keep the high reading visible.

## Energy, degradation and lifecycle

### 26. Will the station still work after a season? · `materials-in-service`

Will the material still work next winter?

`service.js:10` Define the exposure history. “Conditioning means exposing the test part to specified surroundings before measuring it.”

- Add `season-record` after “Follow the station through a season”. Plot dry 180 and damp 225 Ω. Change +45 Ω. Label exposure between samples.
- Add `service-limit` after “Decide what end of life means”. Mark 20% example limit at 180×1.2=216 Ω. End point 9 Ω over. Define failure before testing.

### 27. From active material to a working battery · `nanostructured-energy-storage`

Does a better powder guarantee a longer-lasting battery?

`service.js:22` Identify the active mass. “Active material stores charge. Other parts add mass too.”

- Keep `nanostructured-energy-storage` after “Short paths and more exposed surface”. Compare particle radii 1 and 0.5 µm. Centre path halves, surface per volume 3/r doubles. Both effects matter.
- Add `electrode-mass` after “Use the right denominator”. Draw 0.8 g active plus 0.4 g other. 300×0.8=240 mAh, 240/1.2=200 mAh/g electrode. Denominator changes.

**Add lab** Extra mass 0–0.8 (0.4 g). “Double the extra mass. Does total charge change?” Stack mass and trace 240/(0.8+m) falling 200→150 mAh/g. Fixed active utilisation, no voltage or cell packaging.

### 28. Trace what humidity, heat and load change · `degradation-in-use`

How much did damp air change the film?

`service.js:37` Specify the baseline for drift. “Drift is the change from the starting reading under stated conditions.”

- Add `damp-contact` after “Give each change a physical cause”. Cutaway two terminals, 180 Ω film plus illustrative 2×22.5 Ω contacts gives 225 Ω. Total alone cannot identify cause.
- Add `drift-line` after “Condition the relevant assembly”. Points 180→225 Ω, 45/180=25%. Excess over 20% is five points.

### 29. Compare materials over the service they deliver · `life-cycle-and-release`

Which casing needs less energy over six years?

`service.js:50` Give both options the same service period. “Compare the same job over the same time.”

- Add `panel-timeline` after “Compare equal service”. Replace every 2 years. 6/2×18=54 MJ versus 42+6=48 MJ. Repairs count.
- Add `break-even` after “Plan for separation and uncertainty”. Mark 54−42=12 MJ repair allowance at equality. Above it ranking reverses.

**Add lab** Repair energy 0–20 (6 MJ). “Raise repairs to 12 then 15 MJ.” Show six-year strips, 42+R versus 54 gives 48,54,57. Partial inventory only.

## Material selection and qualification

### 30. What earns a place in the station design? · `making-a-defensible-choice`

Which candidate deserves a trial?

`service.js:67` Separate functions before ranking. “A requirement belongs to a particular part and test.”

- Add `job-section` after “Start with separate jobs”. Window, frame, cell. 1.92−1.80=0.12 Wh spare on cell. Capacity cannot rate window.
- Add `screen-mass` after “Screen, then qualify”. Mark 0.82 kg part at 24 GPa against 35. Shortfall 11 GPa. Remove before ranking mass.

### 31. Build evidence from coupons to production · `evidence-across-production-lots`

Do three good samples prove every batch is good?

`service.js:78` Distinguish a lot from a coupon. “A production lot is one batch made under recorded conditions.”

- Keep `evidence-across-production-lots` after “A small test can answer a small question well”. Dot per lot 42,46,49 GPa. Add ±1 GPa whiskers and mark 42−1=41 GPa as a simple lower screen. Span 7 GPa. One dot each cannot show spread within a lot.
- Add `coupon-full` after “Climb from simple to representative tests”. Three coupon outlines next to one assembled bracket, 3 coupon tests and 0 assembly tests reported. Missing evidence stays blank.

### 32. Apply the gates before ranking the candidates · `screen-material-options`

Should the lightest option always win?

`service.js:97` Locate the conservative input. “Use the lower supplied stiffness when that is what the requirement calls for.”

- Add `lower-dots` after “Use the conservative value where required”. Nominal→lower 50→40,70→60,32→24 GPa. Compare against 35. Polymer fails.
- Add `wet-switch` after “Expose sensitivity and trade-offs”. Wet retention 88,95,90%. Raising floor 85→90 removes laminate by 2 points. Keep failed stiffness marked.
- Add `index-tilt` after “A material index depends on the shape”. Log modulus against density, panel guide slope 3 versus tie 1. Laminate ∛40/1.55=2.21 versus 40/1.55=25.81 in respective plot units. Shape changes guide.

**Reuse `material-selection`** Mass cap 0.70–1.50 (1.15 kg), stiffness 10–80 (35 GPa), retention 75–100 (85%), panel first or tie. “Raise retention to 90 then 96%. Who remains?” Require all inclusive limits then sort by dry kg 1,1.10,0.82 in order above. 2→1→0 pass. Hide guide if none. Densities 1.55,2.70,1.20 g/cm³. Synthetic independent gates.

### 33. Defend a trial build and state what would change it · `defend-the-material-package`

What evidence would make you switch suppliers?

`service.js:111` Explain the condition for changing course. “A fallback is a second option you can use if the trial fails.”

- Add `window-trial` after “Give each function its own evidence”. Plot transmission and drift pairs (88,8),(91,24)% against 85 minimum and 20 maximum. Prototype misses by 4 points.
- Add `fallback-load` after “Set a gate that can overturn the choice”. Mark 1.10−1.00=0.10 kg cost of switching at 90% wet requirement. Metal clears by 5 points.
- Add `energy-trial` after “Plan the part after the trial”. Draw cell trace area 1.92 Wh versus 1.80, 6.7% spare. Leave powder-only cell result unknown. Compare finished cells.
