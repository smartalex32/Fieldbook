# Coordinate Systems & Transformations · visual and language plan

14 lessons. Drawings 5 → 30. Lessons with a lab 9 → 12.

## Corrections made after the visual review

- **Corrected**. The concept, model note, worked example and Jacobian parameter use mathematical azimuth throughout. Original finding at `workflows.js:55` calls θ a bearing after `foundations.js:35` defines compass bearing clockwise from north. At 50 m, angle zero gives east (50,0) here but north (0,50) for the compass. Say “mathematical azimuth” throughout the example and use “increase azimuth by 0.01 rad”. The computed 50 sin(0.01)=0.499992 m north is correct.

**Scored items**. No incorrect key identified. Keep the explicit convention in questions.

## Sequence and shared geometry

Start from right triangles and signed coordinates. Give a dot product as a shadow before the basis columns in 4, work a two-step point map before multiplying transforms in 5. Reuse the same right-handed triad, ghost arrow, arc and orthographic camera. Teach half angles after the fixed axis. In 9 separate the surface normal from the radius before projecting onto it in 10. Use the same mast through 12–14. Angles below in degrees unless labelled. Positive rotations follow the right hand, column vectors, rightmost map first. View azimuth ±180° (38) changes only the camera in 3,6,12.

## Earth model and verification

For 9–11 share latitude φ ±90° (45), east longitude λ −180…179° (−90), ellipsoidal h −100…1000 m (120), +Y probe d 0–100 m (10), time 0–24 h (0,0,1). Use a=6378137 m, f=1/298.257223563, e²=f(2−f), N=a/√(1−e²sin²φ), r=(N+h)cosφ. Plot (r cosλ,r sinλ,(N(1−e²)+h)sinφ). Default (0,−4517675.732,4487433.262) m. Show a local magnifier for metres. At a pole longitude picks a tangent heading. No geoid lookup, datum transformation or Earth orientation corrections.

Checked numerical projections and rotation order with local functions. [NGA WGS 84](https://earth-info.nga.mil/?action=wgs84&dir=wgs84) gives nominal spin 7292115×10⁻¹¹ rad/s. Used the repository ellipsoid inputs for arithmetic. [ESA Navipedia, equations 3–6](https://gssc.esa.int/navipedia/index.php/Transformations_between_ECEF_and_ENU_coordinates) gives the tangent axes and normal convention. No external reference implementation or live time offsets checked.

## Drawing and reading contract

Read with the [course plan](coordinate-systems-transformations-course-plan.md) and [visual guide](visualization-design-language.md). Line anchors refer to [content](../src/courses/coordinate-systems-transformations/content) at `24f91c45`, starting at the relevant concept unless otherwise marked. Preserve order, routes, IDs including question and choice IDs, choices and keys. Keep a concrete opening where it already works. Use the leads below to shorten or replace it. Read each line note as words to give before the notation, then work the numbers beside the picture before generalising. Expand abbreviations on direct entry. Additional comparisons are illustrative inputs to introduce in the text.

Each bullet is one inline drawing immediately after the named concept. Keep retains the subject, replace retires the old drawing in that lesson. Use the short object names, units and values as direct labels. Put the arithmetic in the accessible description and the final observation in the caption. Follow Photonics and SAR with a local catalogue, reusable FigureKit parts in StaticFigure and pure models shared with LabBench. No sentences in boxes. Use ink labels, primary strokes, dashed comparisons with distinct markers and hatched limits. Start paused with the first case visible. Keep scales fixed, give keyboard step and reset, and expose exact readings in text. Only add controls for the experiments listed.

For implementation, check each pair before rounding, including ties, endpoints and missing values. At 320 and 375 px stack subject, comparison, controls and reading. Retain the deciding tick, move secondary labels into a key. Inspect both themes there and at 1280 px, 200% text, touch, keyboard, zoom and focus return. This is a source and calculation review. Rendering, test suites, external software and exhaustive assessment verification remain unchecked.

## Represent the same position

### 1. Coordinates, origins and frames · `coordinates-and-frames`

Two crews describe the same valve from different starting points.

`foundations.js:13` A frame supplies the zero point and positive directions. Write the frame name beside the numbers.

- Keep `coordinates-and-frames` after “A frame fixes what the numbers refer to”. Plan view site, mast, valve. East 14−10=4 m from mast, north 2 and height 1 unchanged. Only one origin coordinate changes.
- Add `point-pair` after “Points and directions behave differently”. Put arrows from valve to a point 2 m farther east. 16−14=6−4=2 m. Translating both ends preserves the arrow.

### 2. Cartesian and polar coordinates · `cartesian-and-polar`

`foundations.js:34` “Use both signs to find the quadrant. At the origin every direction reaches the same point.”

- Add `polar-shadow` after “Project the radius onto two axes”. Plot radius 8 m at 60°. Drop legs 8 cos60°=4 east and 8 sin60°=6.928 north. Projections recover the point.
- Add `north-arc` after “Compasses measure from north”. Two arcs to same ray, 90−60=30° clockwise from north. Same ray has different angle labels.

**Reuse `planar`**. Radius 0–10 m (8), azimuth ±180° (60). Update projections and inverse atan2(y,x), bearing (90−θ) modulo 360. “Turn to 135° then shrink to zero.” (4,6.928) becomes (−5.657,5.657), then (0,0) with both inverse angles undefined. Level plane only.

### 3. Cylindrical and spherical coordinates · `cylindrical-and-spherical`

How much of a sloping range lies along the ground?

`foundations.js:58` Use a right triangle twice. Elevation starts at the horizon.

- Add `ground-radius` after “Cylindrical coordinates keep the planar radius”. Draw vertical post at (6,8) m with ground radius √(36+64)=10 m. Change height 0→5. Foot stays put.
- Add `slant-range` after “Spherical coordinates use slant range”. Side view 10 m at 30°. Foot distance 10 cos30°=8.66 and rise 10 sin30°=5 m. Slant exceeds ground range.

**Reuse `spatial`**. Range 0–12 m (10), azimuth ±180° (35), elevation ±90° (30). Use foot radius in planar model and rise above. “Compare 0°,30°,90° then orbit the view.” Radius/rise (10,0),(8.66,5),(0,10) m. Last azimuth undefined, both angles undefined at zero range. Fixed viewing tilt.

## Map between frames

### 4. Basis changes and rotation matrices · `basis-and-rotation`

`foundations.js:83` “Either move the arrow or move the ruler. Point to what stayed put.”

- Add `basis-columns` after “Read each column as a basis direction”. B turned +90° in A. Unit steps (1,0)→(0,1) and (0,1)→(−1,0). Columns are the two images.
- Keep `basis-and-rotation` after “Track what moves”. Hold (2,1) m in A. Dot against B columns to get (1,−2). Beside it rotate the arrow to (−1,2) in A. The operations reverse each other.

**New lab**. Turn α ±180° (90), show R(±α)(2,1) using rows (cos,−sin),(sin,cos). “Turn to 0 then 180. When do both readings agree?” Above at 90, both (2,1) then (−2,−1). Aligned origins only.

### 5. Translation, composition and inverse · `homogeneous-transforms`

A camera sits away from the pivot. Does a sight direction get the same offset as the camera?

`foundations.js:126` The extra coordinate is a switch, one for a point and zero for a direction.

- Add `offset-switch` after “The offset belongs to the destination frame”. Rotate (2,0) by 90° to (0,2) then add 1×(5,0) or 0×(5,0) m. Only point reaches (5,2).
- Keep `homogeneous-transforms` after “Follow the frame labels from right to left”. Draw C origin 1 m along B x. In A, (5,0)+(0,1)=(5,1), ghost the wrong (6,0). Turn the offset too.
- Add `reverse-map` after “Reverse the translation in the reverse basis”. From (5,2) subtract (5,0) and turn −90° to (2,0). Reverse offset −Rᵀ(5,0)=(0,5). Undo in reverse order.

## Describe an attitude

### 6. Euler sequences and gimbal lock · `euler-order-and-gimbal-lock`

Turn a camera on its own hinge, then on a tripod. Which axis follows it?

`rotations.js:15` Intrinsic uses moving axes and extrinsic uses fixed axes. Say the chronological order aloud.

- Add `moving-turns` after “Moving axes and fixed axes use different products”. ZYX 90,90,0. Intrinsic +x→−z, fixed +x→+y. Tips differ by √(1+1)=√2. Order matters.
- Add `lock-axes` after “At gimbal lock two angles share an effect”. At pitch +90° superpose first and last axis lines. 40−15=60−35=25°. Two triples give one intrinsic pose.

**Reuse `rotation-order`**. ZYX default, XYZ or ZXZ, angles each ±180° (40,35,15). Multiply elementary right-hand rotations in listed order for intrinsic and reversed for fixed. Compare triads. “Set middle to 90 and add 20 to both outer angles.” Default x tips (0.628,0.527,−0.574) and (0.628,0.735,−0.258). Locked intrinsic stays −z, fixed y component 0.819→0.996. Rigid rotations only.

### 7. Axis-angle rotations · `axis-angle`

A hinge pin stays still while a door swings.

`rotations.js:38` Split the arrow into a part along the pin and a part across it before Rodrigues’ formula.

- Add `hinge-foot` after “The axis stays fixed”. Project (1,0,0) m on (1,1,0)/√2. Dot 1/√2 gives foot (0.5,0.5,0). Radius √0.5 m stays fixed.
- Keep `axis-angle` after “Rodrigues combines three geometric components”. Sweep perpendicular part by +90° to (0,0,−1/√2). Add foot to get (0.5,0.5,−0.707). Norm²=0.25+0.25+0.5=1. Length survives.

**New lab**. Angle ±180° (90). Tip equals foot+(0.5,−0.5,0)cosθ+(0,0,−1/√2)sinθ. “Turn back to zero then to 180. Does the foot move?” Tips above, (1,0,0), (0,1,0). Fixed unit axis only.

### 8. Quaternions and shortest-path interpolation · `quaternions-and-slerp`

A camera crosses the ±180° label. Should it turn nearly a full circle?

`rotations.js:63` Name scalar first. The stored angle is half the physical turn.

- Add `half-turn-code` after “Encode half the turn in four numbers”. Align physical 90° z arc with 45° quaternion arc. (cos45°,0,0,sin45°) has norm²=0.5+0.5=1. Components encode a turn.
- Add `yaw-crossing` after “SLERP follows the shorter arc at a steady rate”. From 170 to −170 mark 360−340=20° short route and 340° raw. Halfway headings 180° versus 0°. Endpoint labels can mislead.

**Reuse `interpolation`**. Yaws ±180° (170,−170), fraction u 0–1 (0.5), flip sign off. Align signs to nonnegative dot, Ω=acos(dot), weight endpoints by sin((1−u)Ω),sin(uΩ) over sinΩ. Normalise linear blend above dot 0.9995. “Flip sign then return to u=0.” Both signs give short x=−1 versus raw +1 midway. Both start at cos170°=−0.9848. Half-turn paths tie, no winding.

## Connect local and Earth frames

### 9. Geodetic coordinates, datums and ECEF · `geodetic-and-ecef`

Does a plumb height belong in a satellite coordinate calculation?

`earth.js:14` Introduce the reference ellipsoid as a smooth flattened globe. Name Earth-centred, Earth-fixed axes before ECEF.

- Keep `geodetic-and-ecef` after “The ellipsoid supplies a surface and a normal”. Exaggerate flattening, mark normal 45° and radius atan(4487348.409/4517590.879)=44.808°. Directions differ.
- Add `height-stack` after “A datum fixes the reference and a realisation makes it usable”. Stack 8 m orthometric and +12 m separation to give h≈20 m. Omitting separation loses 12 m.
- Add `equator-dot` after “Convert within one reference frame”. At 0°,0° mark X=6378137+20=6378157 m, Y=Z=0. Height follows the normal.

**Reuse `earth`**. “Go to 0°,0° and change height from zero to 20 m. Turn longitude to 90°.” X rises 6378137→6378157 m then Y carries 6378157 and X≈0. Keep reference surface fixed.

### 10. Local east–north–up and north–east–down · `enu-and-ned`

`earth.js:48` “Subtract the anchor first. Project the small arrow onto east, north and up.”

- Add `local-delta` after “Local coordinates start with a named anchor”. At equator and prime meridian subtract (a,0,0) from (a+2,4,6) m. Difference (2,4,6) is independent of Earth radius.
- Add `axis-swap` after “North–east–down reorders and reverses axes”. Draw local triad east +Y, north +Z, up +X. (4,6,2) becomes (6,4,−2) m north-east-down. Two changes preserve handedness.

**Reuse `earth`**. Project +Y probe to d(cosλ,−sinφ sinλ,cosφ sinλ). “Go to latitude zero and move longitude from 0 to 90.” Default (0,7.071,−7.071) m, then (10,0,0) and (0,0,10). Down becomes −10 m. This probe is a displacement.

### 11. Earth rotation, inertial frames and epochs · `earth-rotation-and-epochs`

A fixed station moves in a sky chart. Which clock reading belongs with it?

`earth.js:80` An epoch is the instant attached to coordinates. Set the toy axes equal at zero.

- Add `fixed-vs-sky` after “Name the celestial and terrestrial systems”. Equatorial point at zero then 1 h. Angle 3600×0.00007292115=0.262516 rad. Fixed longitude stays zero.
- Add `timing-arc` after “Position rotation depends on the observation time”. Mark 1 s arc 6378137×0.00007292115≈465 m at equator and 0 at pole. Radius sets timing sensitivity.

**Reuse `earth`**. Rotate fixed vector about +Z by 3600tω radians. “At zero latitude, longitude and height compare 0 and 6 h.” (6378137,0,0)→(−27429,6378078,0) m. Default station after 1 h has X≈1172388 m. Position only, uniform spin.

## Map civil sensor measurements

### 12. Sensor, body and world chains · `sensor-body-world-chains`

A mast turns while a sensor sees the same point in its own frame.

`workflows.js:15` Name the start and end of every edge. Use the same observation time.

- Add `mount-offset` after “Give each edge an owner and a timestamp policy”. Sensor (4,0,1)+(1,0,2)=(5,0,3) m in body at zero mount yaw. Sensor origin differs from body origin.
- Add `world-return` after “Compose the chain and keep rays distinct from points”. Turn by 90° then add (10,3,0). Tip (10,8,3), sensor (10,4,2), difference (0,4,1) m. Translation cancels.

**Reuse `station-chain`**. Mount and body yaw ±180° (0,90), body east 0–12 m (10), return x 0–8 m (4). Rotate then add each offset as above. “Set body yaw to zero. Which point stays fixed in body coordinates?” World tip (15,3,3) versus (10,8,3) m, body (5,0,3) both. Yaw only.

## Quantify and diagnose transform error

### 13. Transform covariance and account for pose error · `covariance-through-transforms`

Does turning the sensor change the size of its error cloud?

`workflows.js:41` Explain covariance as the tendency of two errors to move together. Use squared metres for its entries.

- Add `tilted-cloud` after “Rotate the covariance with the mean”. Rotate ellipse radii 2,1 m by 45°. Both variances (4+1)/2=2.5, cross term (4−1)/2=1.5 m². Axes change, shape stays.
- Add `bearing-fan` after “Linearise a range and azimuth report”. Draw eastward 50 m ray, radial spread 0.2 and transverse 50×0.01=0.5 m. Small angles can dominate at range.

**Reuse `uncertainty`**. Yaw ±180° (45), spreads 0.25–4 m (2,1). Rotate ellipse and compute R diag(σx²,σy²) Rᵀ. “Compare 0°,45°,90°, then equalise spreads.” Diagonals (4,1),(2.5,2.5),(1,4). Equal spreads give zero cross term. Known pose, independent inputs, no probability coverage promised.

### 14. Precision and transform diagnostics · `precision-and-diagnostics`

A survey point moves two centimetres. Why does the stored map show no change?

`workflows.js:90` Distinguish spacing of stored values from printed decimal places.

- Add `global-ticks` after “Protect small local differences before rounding”. At 6400000 m mark 2^(22−23)=0.5 m ticks and enlarged +0.02 m. Both positions round to one tick.
- Add `probe-turns` after “Probe conventions and singularities explicitly”. Apply +90° x then +90° z to +y for +z. Reverse for −x. Difference √2 exposes order mistakes.

**New lab**. Offset d 0–1 m (0.02). Plot fround(6400000+d)−6400000 versus fround(d). “Try 0.25 then 0.26.” Global results 0,0,0.5 m at default and trials, local ≈d. Nearest-even storage only.
