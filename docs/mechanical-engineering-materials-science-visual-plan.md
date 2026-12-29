# Mechanical Engineering & Materials Science · visual and language plan

47 lessons. Drawings 14 → 98. Lessons with a lab 9 → 18.

## Visible errors and mismatches

The reproductions below describe the original source at `ea3499c7`. Use `git show ea3499c7:src/courses/mechanical-engineering-materials-science/path` for those line numbers. The status at the start of each item records this correction pass. The rest of the plan describes future work.

- **Corrected.** The specimen and current reading use carried stress. The curve labels its last intact value and still excludes unloading once broken. [`labs/models.js:25`](../src/courses/mechanical-engineering-materials-science/labs/models.js#L25) · [`labs/SolidLabs.jsx:69`](../src/courses/mechanical-engineering-materials-science/labs/SolidLabs.jsx#L69) · [`labs/SolidLabs.jsx:158`](../src/courses/mechanical-engineering-materials-science/labs/SolidLabs.jsx#L158) · [`labs/SolidLabs.jsx:181`](../src/courses/mechanical-engineering-materials-science/labs/SolidLabs.jsx#L181)
  - Before — `labs/SolidLabs.jsx:66–71` and `labs/models.js:42–46` show broken halves with no force arrows but describe the specimen as carrying stress. At A36 fracture strain 0.24 the fit returns 0.85×450=382.5 MPa. Label this the last intact reading. After separation show zero load and hide unloading.
  - Check — At fracture the curve retains 382.5 MPa for A36. Both steel and alumina carry 0 MPa after separation.
- **Corrected.** Named the ferrite formed before pearlite and the mass basis. [`content/materials.js:169`](../src/courses/mechanical-engineering-materials-science/content/materials.js#L169)
  - Before — `materials.js:169` calls 49% the ferrite fraction. As calculated at line 124, (0.76−0.40)/(0.76−0.022)=0.488 is the ferrite formed **before** pearlite. Pearlite contains additional ferrite. Say “49% proeutectoid ferrite and 51% coarse pearlite by mass”.
  - Check — The lever rule gives 48.8% before pearlite forms.
- **Corrected.** Defined the quote’s separate tooling charge, specified the first cheaper part and added the material switch. [`content/service.js:155`](../src/courses/mechanical-engineering-materials-science/content/service.js#L155) · [`content/service.js:160`](../src/courses/mechanical-engineering-materials-science/content/service.js#L160) · [`content/solid-mechanics.js:167`](../src/courses/mechanical-engineering-materials-science/content/solid-mechanics.js#L167)
  - Before — `service.js:155` says machining needs no tooling. The cost model sets fixed tooling cost to zero, since 50N has no intercept. Limit that assumption to this quotation. `solid-mechanics.js:148,166–167` starts on aluminium while working steel. At 5% the two model readings are 305.03 and 383.51 MPa. Tell readers to switch material.
  - Check — At 888 parts machining costs 44,400 against 44,440 for casting. At 889 it costs 44,450 against 44,445. Switching to steel holds strain at 5%.
- **Corrected.** Gave two loads for the same glass and geometry. [`labs/FailureLabs.jsx:260`](../src/courses/mechanical-engineering-materials-science/labs/FailureLabs.jsx#L260)
  - Before — `labs/FailureLabs.jsx:260` gives one unconditional comparison for metals and glass. At 10 MPa with Y=1, the glass preset gives (0.75/10)²/π=1.79 mm, above a millimetre. State the load and geometry. At 150 MPa the same calculation gives 0.0080 mm.
  - Check — Using the glass preset at Y = 1 gives 1.79 mm at 10 MPa and 0.00796 mm at 150 MPa.
- **Corrected.** Distinguished the uniform bar, signed result and absolute plot. [`labs/SelectionLabs.jsx:201`](../src/courses/mechanical-engineering-materials-science/labs/SelectionLabs.jsx#L201) · [`labs/SelectionLabs.jsx:233`](../src/courses/mechanical-engineering-materials-science/labs/SelectionLabs.jsx#L233)
  - Before — `labs/SelectionLabs.jsx:201,233–237`. At end ratio 1 the bar has uniform stress 10000/1000=10 MPa and one element already gives 0.050 mm, so remove the claim of missing the peak in this case. At ratio 0.5 the initial signed tip error is 100(0.066667/0.069315−1)≈−3.82%. The plotted magnitude is +3.82%. Label the header “Signed error” and put absolute value bars on the plotted formula.
  - Check — The uniform bar reads 0.0500 mm. The tapered bar starts with a negative signed error and a positive plotted distance from zero.
- **Reviewed.** The current request works. Reserve snapping for the future exercise. [`content/solid-mechanics.js:101`](../src/courses/mechanical-engineering-materials-science/content/solid-mechanics.js#L101) · [`labs/SolidLabs.jsx:159`](../src/courses/mechanical-engineering-materials-science/labs/SolidLabs.jsx#L159)
  - Before — `labs/SolidLabs.jsx:108–115`. The A36 curve contains the proof point but the control advances in 0.1 percentage points. 0.325/0.1=3.25 steps. The published request to compare the reported point is possible. For the new prompt below add a snap to the proof point.
  - Check — The A36 metric already reports 0.325% without moving the slider.
- Scored items. No incorrect key established. In particular `assessments.js:153` asks for the earlier ferrite specifically. Keep it.

## Sequence and shared parts

At 2 show a signed turn before equilibrium. Bring the triangle from 4 back at 9. At 7 define a cycle before resonance. At 16 rotate an actual face before doubling angles. Let 18 supply the rectangle for 19. At 24 separate fracture from yielding before forecasting life at 26. At 31 distinguish a phase from a layered mixture. At 44 solve the shared joint by hand before matrix notation. Share load arrows and support glyphs, strain grid, specimen and gauge, section dimensions, signed plots, crack tips and log axes. Retain sectionProperties, beamResponse, tensileState and parisCycles. Draw deflections magnified.

## Public evidence and limits

- 1–22, 34–42, 47. [ASTM A36/A36M scope](https://store.astm.org/a0036_a0036m-19.html) covers structural shapes, plates and bars. The [MIT structural steel table](https://web.mit.edu/1.51/www/html/properties.html) lists 36 ksi and 58–80 ksi, approximately 248 and 400–552 MPa. This does not certify the example tube. Could not confirm the full thickness-dependent table behind `solid-mechanics.js:120`. Use 250 MPa and 400–550 MPa only as example assumptions pending a product-specific reference.
- 19–27. [ASTM E399](https://store.astm.org/e0399-22.html) explicitly conditions a valid plane-strain result on the test. [ASTM E647](https://store.astm.org/e0647-24.html) covers fatigue crack growth rates. Neither supplies the example toughness or Paris fit.
- 28–32. [Cambridge lever rule](https://www.doitpoms.ac.uk/tlplib/phase-diagrams/lever.php) confirms opposite-arm weighting. Compositions and temperatures are rounded teaching diagram readings, not independently measured here.
- 1–47. Treat all other preset properties, fatigue curves, crack constants, creep fit, corrosion rates, safety factors and application limits as illustrative. No supplier, code compliance, test certificate or allowable service life verified.

## Drawing and interaction contract

Read with the [course plan](mechanical-engineering-materials-science-course-plan.md) and [visual guide](visualization-design-language.md). Line notes point into [content](../src/courses/mechanical-engineering-materials-science/content) at `ea3499c7` unless a sibling path is given. Keep order, routes, IDs, choices and scoring. Use each opening to lead into the existing example, merging equivalent sentences. Insert the line edit before the named idea. Spell out abbreviations again on direct entry.

Insert each drawing immediately after the quoted heading’s explanation. Keep preserves the subject and key. Replace redraws under that key. Use the object names, quantities and units below as direct labels. Put working in the text equivalent and the finding in the caption. Introduce any extra numbers beside the figure as assumed examples. Use a local diagram catalogue and subject parts as in Photonics and SAR. Use StaticFigure, FigureKit and theme tokens, solid main strokes, dashed comparisons and distinct markers. Keep prose outside the artwork.

Use LabBench and one pure calculation for geometry, plot and reading. Parentheses give defaults where ranges appear. Show the first case paused with its comparison visible, fixed scales and named units. Keep model precision until display. The quoted action is the prompt. Where no lab appears the fixed views teach the comparison. For implementation, check the cases below, extremes, zero and coincident marks, step, reset and reduced motion. At 320 and 375 px stack object, trace, controls and reading. Retain the deciding tick. Check touch, keyboard, zoom, focus return and 200% text there and at 1280 px in both themes. These are future checks. This plan uses source inspection and calculations only.

## Statics and load paths

### 1. How a structure holds still · `statics-introduction`

Where does your weight go when you stand on a shelf?

`introductions.js:8` Trace a load before naming the path. “A load path follows each push down to the ground.”

- Add `shelf-path` after “A load needs a path”. Symmetric shelf section, 600/2=300 N through each bracket. The wall takes both.
- Add `shelf-free` after “Drawing a body free”. Remove wall, retain arrows 300+300−600=0 N. Supports become forces.

### 2. Equilibrium and free-body diagrams · `equilibrium-and-free-bodies`

Which end of a plank takes more weight?

`loads.js:14` Distinguish the two support symbols. “A roller can push square to its track. A pin can push sideways too.”

- Keep `equilibrium-and-free-bodies` after “Cut the body free”. Pin A, roller B, span 4 m, 6 kN down 1.5 m from A. Long arm to B takes less.
- Add `plank-turn` after “Balance forces and moments”. Moment arms, B=6×1.5/4=2.25 kN, A=3.75. Closer support carries more.

**Add lab** Load position x 0–4 (1.5 m). “Move to 3 m. Which reaction grows?” Slide arrow, B=6x/4, A=6−B, pair 3.75/2.25→1.5/4.5 kN. Weightless simple span.

### 3. Structural loads, load paths and safety factors · `structural-loads-and-safety`

How much floor rests on one beam?

`loads.js:58` Separate dead and live loads before factors. “Dead load stays in place. People and furniture add live load.”

- Add `strip-width` after “Kinds of load and the load path”. Hatch a 3×1 m floor strip. Dead 1.5×3=4.5 kN per metre.
- Add `line-load` after “Combine loads, then keep a margin”. Stack arrows 4.5+2×3=10.5 kN/m before factors. Width turns area load into line load.

### 4. Trusses and internal forces · `trusses-and-internal-forces`

Why does a roof triangle need a bottom tie?

`loads.js:107` Explain the sign of a member force. “Imagine each bar pulling away from the joint. A negative answer means it pushes.”

- Keep `trusses-and-internal-forces` after “Why truss members carry only axial force”. Draw 4 m base, 1.5 m rise, half triangle √(4+2.25)=2.5 m. Sloping members carry force along their length.
- Add `apex-cut` after “The method of joints”. Apex load 12 kN, slopes each 6/0.6=10 kN compression. Horizontal component 10×0.8=8 kN needs tie tension.

## Inertial and dynamic loads

### 5. When the load moves or shakes · `dynamics-introduction`

Why does a lift feel heavier as it starts upwards?

`introductions.js:18` Separate weight from extra tension. “The rope must support the weight and change the speed.”

- Add `lift-start` after “Acceleration adds load”. Tension 5305 versus weight 4905 N. Extra 400/500=0.8 m/s² up.
- Add `repeated-lift` after “Sudden and repeated loads”. Plot three 400 N extra pulses spaced 2 s. Repetition rate 1/2=0.5 Hz.

### 6. Inertial loads and rotating parts · `inertial-and-rotating-loads`

Why does a washing machine shake harder on fast spin?

`loads.js:150` Locate the mass offset before angular speed. “Unbalance means the centre of mass lies off the spin axis.”

- Add `cable-load` after “Newton’s law with moving parts”. Draw 500 kg block, 500(9.81+0.8)=5305 N up. Extra 400 N accelerates.
- Add `eccentric-spin` after “Rotating unbalance”. Plan, 2 kg at 0.05 m. 2×0.05×(2π×1500/60)²=2467 N inward, at 3000 rpm 9870 N. Speed counts twice.

**Add lab** Spin 0–3000 (1500 rpm). “Double the speed and compare bearing loads.” Rotate radial arrow with force trace F=0.1ω² with ω=2π rpm/60, 2467→9870 N amplitude. Rigid rotor, no mount dynamics.

### 7. Impact, sudden loads and resonance · `impact-and-vibration`

Why does dropping a toolbox dent a shelf?

`loads.js:190` Qualify the factor of two. “Here the load arrives all at once and stays. Assume a spring with no damping.”

- Add `step-sag` after “A suddenly applied load doubles the deflection”. Plot first peak 2×2=4 mm against 2 mm static. Sudden loading overshoots.
- Add `drop-gap` after “A falling weight and the impact factor”. Dimension 50 mm free fall and 2(1+√51)=16.28 mm spring travel. These are separate distances.

**Add lab** Drop h 0–50 (10 mm). “Reduce the gap to zero. Does the peak equal the gentle deflection?” Trace peak d=2(1+√(1+h)) mm for h in mm, 8.63→4 mm. Massless linear beam, no rebound.

## Stress and strain

### 8. From force and stretch to material properties · `stress-and-strain-introduction`

Why can a thin strap break under the same weight?

`introductions.js:27` Give strain a denominator. “Strain compares the extra length with the length before pulling.”

- Add `strap-sections` after “Compare by stress and strain”. Shade 400 and 200 mm². 8000/area gives 20 and 40 MPa. Less area doubles stress.
- Add `strap-slopes` after “One graph, many properties”. Plot two straight starts at 0.1% strain, 200 and 69 MPa. Slope measures stiffness.

### 9. Normal stress and strain · `normal-stress-and-strain`

How much does the tie stretch between two pencil marks?

`solid-mechanics.js:18` Locate the original gauge. “Gauge length is the starting distance between the marks.”

- Add `tie-stress` after “Stress is force per area”. Section 8 kN over 400 mm², 8000/400=20 MPa. Spread arrows evenly away from ends.
- Add `gauge-marks` after “Strain is relative stretch”. Magnify 100→100.01 mm. 0.01/100=0.0001 strain. Units cancel.

### 10. Hooke’s law, Young’s modulus and Poisson’s ratio · `hookes-law-and-elastic-constants`

Will a stronger bar also stretch less?

`solid-mechanics.js:62` Explain the minus sign in transverse strain. “Poisson’s ratio compares sideways narrowing with lengthwise stretch.”

- Add `equal-pulls` after “Young’s modulus links stress and strain”. Two 2 m bars at 20 MPa. Extension 2000×20/E gives 0.20 and 0.580 mm at 200000 and 69000 MPa. Steel stretches less.
- Add `poisson-grid` after “Poisson’s ratio and the shear modulus”. Distort square, +0.1% axial gives −0.3×0.1%=−0.03% lateral. Narrowing has opposite sign.

### 11. The tensile test and the stress–strain curve · `tensile-test-and-stress-strain-curve`

How can a testing machine tell when metal starts to stay bent or stretched?

`solid-mechanics.js:110` Distinguish total strain from the proof offset. “Draw a parallel line starting at 0.2% strain. Its crossing defines the proof stress.”

- Add `coupon-grips` after “What the test does”. Mark 100 mm² and 25 kN, 25000/100=250 MPa. Use original area.
- Keep `tensile-test-and-stress-strain-curve` after “Read the curve”. Zoom first 0.5%. 250/200000+0.002=0.00325. Proof point lies beyond the offset.
- Add `curve-work` after “Stiffness, strength, ductility and toughness”. Shade triangle to 100 MPa at 0.0005. ½×100×0.0005=0.025 MJ/m³ for linearised start. Area counts energy.

**Reuse `stress-strain`** A36 first, existing material menu, strain 0 to fracture (0.002), true overlay on, enable offset and unloading. Use 0.025 percentage point increments on A36 or the exact snap described above. “Move to 0.325%. Where does unloading meet the axis?” Follow gauge and intercept. Solve ε=σ/E+0.002(σ/Y)^n with n=ln[(εu−U/E)/0.002]/ln(U/Y), proof Y, peak U at εu. At 0.002 and 0.00325 get 223.87 and 250 MPa, set ε−σ/E=0.000881 and 0.002. Synthetic linear decline to 0.85U at break. Brittle preset linear only.

### 12. Yield, strain hardening, unloading and necking · `yield-hardening-and-necking`

How much longer is a stretched strip after release?

`solid-mechanics.js:161` Define the local narrowing. “A neck is a short region that narrows faster than the rest.”

- Add `set-intercept` after “Elastic recovery and permanent set”. Draw unloading from (5%,383.5 MPa). Residual 5−100×383.5/200000=4.808%. Only part recovers.
- Add `neck-cut` after “True stress, true strain and necking”. Mark same force 10 kN on 100→80 mm² sections. 100→125 MPa locally. Original area hides narrowing.

**Reuse `stress-strain`** Use 11 with 6061-T6 at 5%, both overlays on. “Switch to A36 without moving strain. Which keeps more stretch?” Set 5−100×305.03/69000=4.558% versus 4.808%. True coordinates ln(1+ε), σ(1+ε) only while uniform and volume conserved.

## Shear, torsion and combined loading

### 13. Sliding, twisting and mixed loading · `shear-torsion-combined-introduction`

Why do scissors slide their blades past each other?

`introductions.js:36` Distinguish shear from normal pull. “Shear acts along the cut.”

- Add `blade-plane` after “Not all stress pulls”. Opposed tangential arrows 1000/20=50 MPa on 20 mm². Faces slide.
- Add `stress-tile` after “Many stresses at one point”. Square with 80 MPa normal and 40 MPa tangent, √(80²+40²)=89.4 MPa traction. Both act on one face.

### 14. Shear stress, bolts and bearing · `shear-stress-and-connections`

Why sandwich a lug between two plates?

`solid-mechanics.js:208` Identify projected bearing area. “Bearing pressure uses the bolt’s shadow on the hole wall.”

- Add `bolt-planes` after “Shear stress acts along the surface”. Section 12 mm bolt, one then two cut lines. 15000/(π×6²)=132.6 MPa halves to 66.3.
- Add `bolt-shadow` after “Bearing stress”. Highlight 12×8=96 mm², 15000/96=156.25 MPa. Bearing uses another area.

### 15. Torsion of circular shafts · `torsion-of-circular-shafts`

Where does a drive shaft feel the most shear?

`solid-mechanics.js:240` Explain the polar second moment. “J measures how far area lies from the spin axis.”

- Add `shaft-radius` after “The torsion formula”. Circle, centre 0 and rim 95.5×0.02/(2.513×10⁻⁷)=7.60 MPa. Stress grows linearly.
- Add `hollow-core` after “Hollow shafts and limits of the formula”. Remove half-diameter core. Area loss ½²=25%, J loss ½⁴=6.25%. Rim does most work.

### 16. Combined stress, Mohr’s circle and yield criteria · `combined-stress-and-yield-criteria`

Can turning a cut remove shear?

`solid-mechanics.js:287` Connect a principal plane to the absence of shear. “A principal plane carries only a perpendicular push or pull.”

- Keep `combined-stress-and-yield-criteria` after “Stress depends on the plane you cut”. Pair element and circle, centre (80−20)/2=30 MPa, radius √4100=64.03. Extremes 94.03 and −34.03.
- Add `yield-marker` after “Comparing with yield”. Von Mises bar √(80²+20²+1600+3×40²)=114.89 MPa against 250. Combined stress sets the screen.

**Reuse `mohr`** σx,σy ±150 (80,−20 MPa), τ ±100 (40 MPa), θ ±90 (0°). “Turn to 45°. How far does the dot turn?” Rotate ((x−y)/2,τ) by −2θ about circle centre in upward shear coordinates. (80,40)→(70,−50) MPa. Plane stress only, no unique axis at radius zero.

## Beams and columns

### 17. Bending, sag and buckling · `beams-and-columns-introduction`

Why is a shelf stiffer on edge?

`introductions.js:45` Locate the neutral line. “The neutral line neither stretches nor shortens.”

- Add `shelf-fibres` after “Where a beam is stressed most”. Bent grid, top −0.1%, middle 0, bottom +0.1%. Opposite faces change differently.
- Add `edge-turn` after “Shape counts as much as material”. Rotate 100×200 rectangle. Depth doubles at fixed area, bending inertia ×2²=4.

### 18. Read slopes and areas in a beam diagram · `slopes-and-areas-in-beam-diagrams`

What does the area under a load drawing mean?

`bridges.js:14` Explain the sign before integrating. “Count rectangles below zero as negative.”

- Add `area-step` after “A signed area records a change”. Shade 3.75 kN×1.5 m=5.625 kN·m. Area changes moment.
- Add `jump-step` after “A jump marks a concentrated load”. Vertical step 3.75−6=−2.25 kN at 1.5 m. A point force jumps shear.

### 19. Shear force and bending moment diagrams · `shear-and-moment-diagrams`

Where will the plank bend hardest?

`beams-and-failure.js:15` Make internal force visible. “Imagine sawing through it. Draw what the missing half did.”

- Add `cut-result` after “Cut the beam and read the cut”. Isolate 1 m of left span. 3.75×1=3.75 kN·m balances reaction. Show cut couple.
- Keep `shear-and-moment-diagrams` after “Build a diagram from the left”. Align load, shear and moment. Peak 3.75×1.5=5.625 then −2.25×2.5 returns to zero.

### 20. Bending stress and section shape · `bending-stress-and-section-shape`

Why move material into two flanges?

`beams-and-failure.js:59` Explain the squared distance in I. “I weights each patch of area by the square of its distance from the middle line.”

- Add `stress-wedge` after “Strain varies linearly across the depth”. At 25 kN·m draw ±25×10⁶/666667=±37.5 MPa across 200 mm, zero midway. Faces govern.
- Keep `bending-stress-and-section-shape` after “The second moment of area”. Rectangle 100×200, I=100×200³/12=66.67 million mm⁴. Equal patches at 80 and 40 mm contribute 4 to 1.

### 21. Beam deflection and stiffness · `beam-deflection`

Can a beam stay strong but sag too far?

`beams-and-failure.js:103` Explain curvature before the differential equation. “Curvature tells how quickly the slope turns as you move along the beam.”

- Add `bend-slope` after “Moment makes curvature”. Tangents 1 m apart at 10000/(200×10⁹×0.00002)=0.0025 per metre. Show local turn magnified.
- Keep `beam-deflection` after “Standard cases”. Simply supported centre load, 10×4/4=10 kN·m, sag 3.33 mm for I=2×10⁻⁵ m⁴. Mark centre maximum.

**Reuse `beam`** Steel wide flange first, retain material, square, box, support and load menus. Span 1–6 (4 m), load 2–40 (10 kN), point fraction 0.1–0.9 (0.5), probe 0–1 (0.5). “Halve span and watch centre sag.” Integrate EI w″=−M for positive sag displacement with zero end displacement or fixed root and slope. Centre PL³/(48EI), I=2.04967×10⁻⁵, gives 3.253→0.407 mm. Keep elastic and small-slope warnings.

### 22. Column buckling · `column-buckling`

Why does a long ruler bow when pushed end to end?

`beams-and-failure.js:152` Give effective length a physical comparison. “Effective length is the length of a pinned column with the same buckling load.”

- Keep `column-buckling` after “Failure by instability”. Show pinned first mode and dashed axis. 3/0.03884≈77 slenderness. A sideways shape becomes possible.
- Add `column-race` after “Which limit governs”. Plot π²EI/L² 629→157 kN for 3→6 m against 250×1900=475 kN. Lower limit changes.

**Add lab** Pinned length 2–6 (3 m). “Double length. Which line now sits lower?” Trace both limits above using E=200 GPa, I=2.866×10⁻⁶ m⁴. Ideal straight member, ignore residual stress and inelastic buckling.

## Fracture, fatigue and creep

### 23. Failure that depends on time and flaws · `fracture-fatigue-creep-introduction`

Why can a scratched bracket break early?

`introductions.js:54` Explain local concentration before fracture. “A flaw interrupts the path through which the metal carries load.”

- Add `flaw-path` after “A small flaw can win”. Draw lines crowding at notch, 3×50=150 MPa example peak. Local load rises.
- Add `cycle-time` after “Repetition and heat”. Pair repeated peaks 2/s×60=120 cycles with constant hold for 60 s. Count cycles and time separately.

### 24. Stress concentration and brittle fracture · `stress-concentration-and-fracture`

Does a tiny crack matter at a modest load?

`beams-and-failure.js:203` Fix the crack length convention. “Measure an edge crack from the free edge to the tip.”

- Add `hole-rim` after “Notches raise local stress”. Wide sheet, round hole, rim peak about 3×50=150 MPa. Finite hole raises stress.
- Keep `stress-concentration-and-fracture` after “A crack concentrates stress”. Draw edge length 5 mm and central total 2×5=10 mm. Both use a=5 mm in their own formula.
- Add `critical-mark` after “Fracture toughness and critical crack length”. Plot K against a. Crossing (30/168)²/π=10.15 mm. Longer reaches the limit.

**Reuse `fracture`** 6061 first (30), steel (50), alumina (4) or glass (0.75 MPa√m), σ 10–400 (150 MPa), a 0.1–30 (5 mm), Y 1 or 1.12 (edge). “Double a to 10 mm. Does the tip value double?” Plot K=Yσ√(πa) using metres, 21.06→29.78 MPa√m against 30. Constant geometry, small plastic zone.

### 25. Fatigue life and S–N curves · `fatigue-life-and-sn-curves`

Why can a paper clip snap after many bends?

`beams-and-failure.js:247` Distinguish range from amplitude. “Amplitude is half the gap between highest and lowest stress.”

- Add `cycle-gap` after “Cycles, amplitude and the S–N curve”. Sine +150 to −150 MPa. Range 300, amplitude 150. Count a whole return.
- Keep `fatigue-life-and-sn-curves` after “Endurance limit, mean stress and notches”. Log axes, join 405 at 10³ to 180 MPa at 10⁶, flat thereafter. Model knee is 0.4×450.
- Add `life-slices` after “Variable loading and Miner’s rule”. Shade 300000/1000000+50000/200000=0.55 damage. Different blocks add in this rule.

**Reuse `fatigue`** Steel first or aluminium, amplitude 10–300 (150 MPa), mean 0–270 or 180 (0 MPa), Kf 1–4 (1). “Raise Kf to 1.5. Where does the marker meet the curve?” S=Kf A/(1−mean/U), 150→225 MPa, below knee→1.49×10⁵ cycles by log interpolation. Aluminium joins (10³,279) to (5×10⁸,93), U=310 versus 450 MPa steel. Stop if mean+Kf A reaches proof 276 or 250 respectively. No scatter.

### 26. Fatigue crack growth and damage tolerance · `crack-growth-and-damage-tolerance`

When could a crack reach a worrying length?

`beams-and-failure.js:298` Introduce the growth integral by counting. “Count the cycles for small increases in crack length, then add them.”

- Add `growth-rate` after “Cracks grow a little each cycle”. Plot rate against range on log axes. Doubling ΔK gives 2³=8 times growth. Larger cracks accelerate.
- Add `end-crack` after “Cycles to grow from a0 to ac”. Edge crack 1→(50/168)²/π=28.2 mm at 150 MPa. Last millimetres take fewer cycles.

**Reuse `fracture`** Growth mode, steel, Y as 24, start 0.2–10 (1 mm), range D 20–300 (100 MPa), progress 0–100 (start, show full trace). “Raise D to 150. Which end mark stops growth?” End b=min(0.05,(50/YD)²/π) m. N=2(a₀^(−½)−b^(−½))/(6.9×10⁻¹²(YD√π)³), 50 mm cap at 1.01×10⁶→28.2 mm at 2.82×10⁵ cycles. Stop immediately if b≤a₀. Zero minimum stress, steady growth only.

### 27. Creep and stress relaxation · `creep-and-relaxation`

Why does a hot pipe sag slowly?

`beams-and-failure.js:338` Separate stress relaxation from creep. “Under a fixed stretch the pull can fade. That is relaxation.”

- Add `creep-traces` after “Three stages and relaxation”. Pair constant stress and constant strain tests over 100 h. Illustrate 1→2% strain versus 100→60 MPa. Different constraints change the trace.
- Add `hot-life` after “Time–temperature trade-off”. Draw equal-parameter points 800(20+3)=18400 and 750 K, 10^(18400/750−20)≈34145 h. Small cooling gives large extrapolation.

## From atoms to microstructure

### 28. Why materials behave as they do · `atoms-to-microstructure-introduction`

Why can two steel blades wear differently?

`introductions.js:63` Define a grain before microstructure. “A grain is a patch of crystal with one orientation.”

- Add `grain-count` after “Structure sets property”. Tile 100 µm width with 2×50 or 10×10 µm grains. More boundaries interrupt slip.
- Add `cool-map` after “Maps of what forms”. Draw two cooling tracks over 100 K at 1 and 10 K/s, 100 versus 10 s. Transformations get different times.

### 29. Bonding and crystal structures · `bonding-and-crystal-structures`

How much matter fits in a tiny crystal cube?

`materials.js:19` Explain shared sites before counting atoms. “Count only the share of a corner atom inside the cube.”

- Keep `bonding-and-crystal-structures` after “Atoms pack in repeating cells”. Explode body-centred and face-centred cubes, 8/8+1=2 and 8/8+6/2=4. Shared faces count half.
- Add `iron-cell` after “Density from the lattice”. Mark α iron edge 0.2866 nm. 2×55.85/(6.022×10²³×2.354×10⁻²³)=7.88 g/cm³. Cell volume sets density.

### 30. Defects, slip and strengthening · `defects-slip-and-strengthening`

Why does rolling metal make further bending harder?

`materials.js:64` Make the dislocation concrete. “A dislocation is a line where the usual stacking goes wrong.”

- Keep `defects-slip-and-strengthening` after “Dislocations let planes slide one row at a time”. Three lattice snapshots, extra half-plane advances one 0.25 nm spacing twice. 0.5 nm travel needs local rearrangement.
- Add `grain-barrier` after “Four ways to strengthen a metal”. Plot 100+0.6/√d in metres. 50→10 µm gives 185→290 MPa. Smaller grains impede slip here.

### 31. Phase diagrams and the lever rule · `phase-diagrams-and-microstructure`

What freezes first in a drop of solder?

`materials.js:109` Read endpoints before applying the lever rule. “A tie line joins the two compositions present at one temperature.”

- Keep `phase-diagrams-and-microstructure` after “A tie line gives compositions and a lever gives amounts”. Mark 18.3,40,61.9 wt% tin just above 183 °C. Opposite arm gives 21.9/43.6=50.2% alpha.
- Add `solder-islands` after “Two diagrams to know”. Hatch primary alpha and striped mixture below 183 °C. Total alpha (97.8−40)/79.5=72.7%. Some is inside stripes.

**Add lab** Tin 18.3–61.9 (40 wt%). “Move to 50. Which region grows?” Sliding fulcrum, primary alpha (61.9−x)/43.6 falls 50.2→27.3%, rest liquid. Equilibrium just above eutectic.

### 32. Heat treatment and microstructure in steel · `steel-heat-treatment`

Why does a thick shaft harden unevenly?

`materials.js:155` Distinguish pearlite from a phase. “Pearlite contains layers of ferrite and iron carbide.”

- Add `pearlite-fields` after “Cooling rate chooses the structure”. Sketch light grains beside lamellae. (0.76−0.4)/0.738=48.8% prior ferrite by mass. Pearlite also contains ferrite.
- Add `quench-section` after “Thick parts do not quench evenly”. Cut 40 mm rod, assumed 5 mm hard rim leaves 40−10=30 mm core. Surface cools first.

## Material families

### 33. Metals, polymers, ceramics and composites · `material-classes-introduction`

Why choose a different material for a handle and its blade?

`introductions.js:72` Give the family comparison a basis. “Families group materials by what holds them together.”

- Add `handle-cut` after “Four families, four personalities”. Draw blade, polymer grip, ceramic insert and fibre handle, 2 phases in composite versus 1 ideal glass phase. Interfaces change behaviour.
- Add `mass-cubes` after “Compare per kilogram”. Equal 1 L blocks, 7850×0.001=7.85 versus 2.70 kg. Equal size differs in mass.

### 34. Metals and alloys · `metals-and-alloys`

Is an aluminium tie lighter once it is stiff enough?

`materials.js:201` Explain the word specific. “Specific stiffness divides stiffness of the material by density.”

- Add `tie-areas` after “Compare per unit mass”. Equal AE=80 MN, steel 400 and aluminium 80×10⁶/69000=1159 mm². Aluminium must widen.
- Add `tie-masses` after “Treat the table as typical, not guaranteed”. Draw equal lengths, 7850×0.0004×2=6.28 and 2700×0.001159×2=6.26 kg. Little saving here.

### 35. Polymers and viscoelastic behaviour · `polymers-and-viscoelasticity`

Why does a plastic clip lose grip?

`materials.js:240` Connect glass transition to chain motion. “Near the glass transition, sections of chain can move more easily.”

- Add `chain-links` after “Long chains and three families”. Draw two sliding chains and two joined by three crosslinks. Links restrict sliding.
- Add `clip-force` after “Viscoelastic response”. Plot exp(−500/1000)=0.607 of original force. Gap stays fixed as force falls.

**Add lab** Hold 0–3000 (500 h). “Move to 1000 h. How much force remains?” Shorten arrows on fixed gap as exp(−t/1000), 60.7→36.8%. Single relaxation time, constant temperature.

### 36. Ceramics and glasses · `ceramics-and-glasses`

Why does a chipped cup break more easily?

`materials.js:279` Locate the crack tip. “Opening a flaw concentrates the pull at its tip.”

- Add `ceramic-flaws` after “Flaws set the strength”. Magnify 30 and 100 µm flaws. 4/(1.12√(πa)) using metres gives 368 and 201 MPa. Long flaw lowers threshold.
- Add `crack-faces` after “Loaded in compression or cooled quickly”. Draw +100 MPa opening and −100 closing. Same magnitude, opposite effect on faces.

### 37. Composites and the rule of mixtures · `composites`

Why does a fishing rod bend differently across its fibres?

`materials.js:318` Interpret fibre fraction geometrically. “Volume fraction measures how much space the fibres occupy.”

- Add `fibre-cut` after “Strong fibres in a light matrix”. Section with 6 of 10 equal area strips fibre, 60% through full length. Surrounding matrix joins them.
- Add `fibre-axes` after “Rule of mixtures”. Along 0.6×230+0.4×3.5=139.4 GPa. Across ideal series 1/(0.6/230+0.4/3.5)=8.55 GPa. Direction matters.

**Add lab** Fibre share 0–80 (60%). “Reduce to 40%. Which stiffness falls more in GPa?” Update strips and paired arrows by both rules, 139.4→94.1 and 8.55→5.77. Ideal bounds, perfect bonding.

## Selection, manufacturing and service

### 38. Choosing and protecting a material · `selection-and-service-introduction`

Which lightweight rail survives a wet site?

`introductions.js:81` Separate hard limits from preferences. “A requirement can rule a material out before ranking.”

- Add `rail-gate` after “A requirement becomes a ranking”. Mass scale 29 and 44.7 kg against 35. Margins +6 and −9.7 kg. One fails.
- Add `service-loss` after “The part must last”. Plate 10−2×0.1×25=5 mm. Ageing can undo an initial pass.

### 39. Thermal expansion and thermal stress · `thermal-expansion-and-stress`

Why leave gaps between rails?

`service.js:19` Make the constraint explicit before the stress sign. “Restraint means the ends cannot move apart freely.”

- Add `rail-gap` after “Free expansion”. Dimension 30 m steel, 12×10⁻⁶×30×40=14.4 mm extra. Show enlarged gap.
- Add `rail-clamp` after “Restraint turns strain into stress”. Fixed ends, −200000×0.00048=−96 MPa. Expansion becomes compression.

**Add lab** Heating 0–60 (40 K), free first or fixed. “Lock both ends. What replaces the 14.4 mm movement?” Switch ΔL=αLΔT to σ=−EαΔT. (14.4 mm,0)→(0,−96 MPa). No buckling or yielding.

### 40. Corrosion and material degradation · `corrosion-and-degradation`

Why does a rusty plate thin from both sides?

`service.js:59` Identify where metal is lost. “The anode is where metal atoms leave as ions.”

- Add `wet-cell` after “The corrosion cell”. Section under droplet, iron releases 2 electrons per Fe²⁺. Trace electrons through metal, ions in water.
- Add `loss-faces` after “Defences and their limits”. Hatched losses 0.1×25=2.5 mm each. Need 6+5=11 mm initially. Both faces count.

### 41. Material selection and performance indices · `material-selection-indices`

Which shape makes aluminium save weight?

`service.js:102` Explain why an index depends on shape. “An index combines properties that matter for one job.”

- Add `shape-index` after “Turn a requirement into an index”. Scale similar section sides by 2. Area ×4 and inertia ×16. Stiffness rises faster than mass.
- Add `rank-line` after “Read the chart and rank”. Log E against density. Beam indices √(200×10⁹)/7850=57 and √(69×10⁹)/2700=97. Points above line rank higher.

**Reuse `ashby`** Beam first, tie or plate, strength tie or beam. Guide 0–100 (40% of best). “Switch from beam to tie. What happens to aluminium mass?” Rotate guide and update steel-relative mass Isteel/IAl, I=E^p/ρ with p=½,1,⅓ respectively or strength powers 1,⅔. 0.588→0.997. Ideal geometry only, strength bases differ.

### 42. Manufacturing processes and material properties · `manufacturing-processes`

When is a casting tool worth buying?

`service.js:154` Separate up-front and marginal costs. “Tooling is the up-front cost of making the tool for this shape.”

- Add `stock-cut` after “Process families”. Outline 2 kg part inside 5 kg stock. 5/2=2.5 bought per kilogram kept. Cuttings cost money.
- Add `cost-cross` after “Cost and volume”. Plot 50N and 40000+5N. 40000/45=888.89. Casting first wins at 889.

**Add lab** Batch 1–2000 (500). “Try 888 and 889. Which line is lower?” Move cost cursor, machining minus casting 45N−40000=−17500, −40, +5. No scrap or maintenance.

## Analysis and validation

### 43. Trusting a structural calculation · `analysis-and-validation-introduction`

How can you trust a prediction of shelf sag?

`introductions.js:90` Explain a support as a modelling choice. “A support is a choice about what can move.”

- Add `support-choice` after “A model is a set of choices”. One span L, midpoint P, pin and roller versus fixed ends. PL³/(48EI) versus PL³/(192EI), fourfold difference.
- Add `dial-check` after “Evidence earns trust”. Overlay 6.8 predicted and 7.0 mm observed on dial. 0.2 mm gap needs uncertainty.

### 44. From springs to a mesh · `from-springs-to-a-mesh`

Do two springs share one stretch?

`bridges.js:32` Give each equation a joint. “Each joint needs its own force balance.”

- Add `joint-motion` after “Two segments share a joint”. Draw displacements 0,0.1,0.2 mm. Differences 0.1 each, middle position shared.
- Add `fixed-spring` after “Pin down the known positions”. Anchor left, k=80 kN/mm each, 8/80=0.1 mm per spring. Without anchor translation is free.

### 45. Finite element analysis fundamentals · `finite-element-fundamentals`

Will dividing a bar into more pieces improve the answer?

`service.js:200` Explain stress recovery without matrix language. “Recover stress by dividing the force by each element’s chosen area.”

- Keep `finite-element-fundamentals` after “Cut the structure into elements”. Two 1 m elements, 8 kN, nodal movements 0,0.1,0.2 mm from 8000/(8×10⁷)=0.0001 m each. Joint stays continuous.
- Add `taper-error` after “Refinement and convergence”. 1 m taper 1000→500 mm². One midpoint 750 gives 10000/750=13.33 MPa, root 10. Sampling location matters.

**Reuse `fem`** Elements 1–32 (1), end ratio r 0.2–1 (0.5), F 2–20 (10 kN). “Double the mesh count. Follow tip error.” Sum FL/(nEA_mid) with linear area, E=200 GPa. Magnify stepped solution 0.06667→0.06857 mm versus FL ln(1/r)/(EA₀(1−r))=0.06931. Use uniform limit at r=1. Axial only.

### 46. Verification, validation and margins of safety · `verification-and-validation-of-structures`

Does a finer mesh prove the supports are right?

`service.js:250` Separate agreement with maths from agreement with tests. “Verification checks the calculation. Validation compares with a real test.”

- Add `mesh-triplet` after “Estimate the order of convergence”. Plot 6.40,6.71,6.79 mm for h,h/2,h/4. Difference ratio 0.31/0.08=3.875. Steps shrink.
- Add `margin-span` after “Margin of safety”. Demand 100 versus allowable 120 MPa. 120/100−1=0.20. Margin depends on the chosen limit.

### 47. Review a workshop hoist beam · `hoist-beam-design-review`

Which beam should the workshop investigate further?

`service.js:297` Keep the two kinds of load visible. “Apply the same lift and include each beam’s own weight.”

- Add `hoist-sections` after “The case”. Draw A/B 100²−90²=1900 and C 120²−104²=3584 mm² with 6131 N centre arrow. C puts more metal farther out.
- Add `hoist-limits` after “The checks”. Align mass 44.7,15.4,29.0 kg at 35 and sag 6.3,17.7,6.8 mm at 3000/360=8.33. Only C clears both.
- Add `hoist-detail` after “What a pass does not show”. Magnify trolley contact and end joint. Mid-span lift moment 6131×3/4=4598 N·m falls to zero at ends. Local contact still needs checking.
