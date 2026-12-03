function item(id, lessonId, prompt, choices, correct, explanation) {
  return { id, lessonId, prompt, choices, correct, explanation };
}

export const checks = [
  item('point-or-displacement', 'coordinates-and-frames', 'Which quantity is unchanged by shifting only the origin of its frame?',
    ['The valve’s coordinates in the shifted frame', 'The displacement between two valves', 'The coordinates assigned to the old survey mark'], 1,
    'The same shift is subtracted from the two positions, so their difference remains the same.'),
  item('quadrant', 'cartesian-and-polar', 'Which signed mathematical azimuth describes a point 2 m west and 2 m north?',
    ['−45°', '45°', '135°'], 2, 'The radius points into quadrant II. Evaluate atan2(2, −2).'),
  item('zenith', 'cylindrical-and-spherical', 'A 7 m line of sight has elevation +90°. Which values describe it?',
    ['Horizontal radius 0 m, height 7 m', 'Horizontal radius 7 m, height 0 m', 'Horizontal radius 7 m, height 7 m'], 0,
    'At the zenith the whole slant range is along +z. Its ground projection has zero length.'),
  item('basis-column', 'basis-and-rotation', 'What is the first column of the rotation from body B components to world W components?',
    ['World +x expressed in B', 'Body +x expressed in W', 'The body origin expressed in W'], 1,
    'Multiplication by the source unit +x reads the first column. The origin is a separate translation.'),
  item('reverse-offset', 'homogeneous-transforms', 'How is the reverse offset formed from the forward rotation R and offset t?',
    ['Use −t', 'Use Rt', 'Use −Rᵀt'], 2, 'Undo the forward shift in destination axes, then express it in source axes using the transpose.'),
  item('moving-axis', 'euler-order-and-gimbal-lock', 'Which fixed-axis sequence reproduces intrinsic ZYX with successive angles (10°, 20°, 30°)?',
    ['XYZ with (30°, 20°, 10°)', 'XYZ with (10°, 20°, 30°)', 'ZYX with (10°, 20°, 30°)'], 0,
    'Reverse both the chronological sequence and the angle list to retain the same matrix product.'),
  item('rotation-axis', 'axis-angle', 'A vector points along the axis of a +60° turn. What is the result?',
    ['The vector tips 60°', 'The vector keeps its direction and magnitude', 'The vector shortens by a factor cos(60°)'], 1,
    'Only the perpendicular part turns. The vector is entirely along the axis.'),
  item('quaternion-sign', 'quaternions-and-slerp', 'Two unit quaternions have dot product −1. What is their physical orientation separation?',
    ['360°', '180°', '0°'], 2, 'They are negatives of each other and encode the same rotation.'),
  item('height-reference', 'geodetic-and-ecef', 'A compatible orthometric height is 30 m and geoid separation is −4 m. Which height goes into geodetic-to-ECEF?',
    ['26 m', '30 m', '34 m'], 0, 'The ellipsoidal height is approximately H + Ng = 30 − 4 = 26 m.'),
  item('down-sign', 'enu-and-ned', 'An ENU displacement is (4, −2, 1) m. What is its NED representation?',
    ['(−2, 4, 1) m', '(−2, 4, −1) m', '(4, −2, −1) m'], 1,
    'North comes first, east second, and down reverses the up sign.'),
  item('fixed-point-velocity', 'earth-rotation-and-epochs', 'Which term can make a fixed station have nonzero inertial velocity?',
    ['The derivative of the time-dependent rotation times the station position', 'The constant ellipsoidal height of the station', 'The product of rotation and the station’s zero Earth-fixed velocity'], 0,
    'A station fixed in terrestrial coordinates moves as the terrestrial axes rotate.'),
  item('pose-time', 'sensor-body-world-chains', 'Which mast pose should map a return collected before a mast turn?',
    ['The latest pose available after the turn', 'The pose nearest the file export time', 'The pose at the return’s acquisition time'], 2,
    'The geometry belongs to when the return was measured. Use an explicitly time-aligned pose.'),
  item('covariance-translation', 'covariance-through-transforms', 'How does an exactly known translation affect the positional covariance?',
    ['It leaves covariance unchanged', 'It increases each variance by the squared offset', 'It negates the cross-covariance terms'], 0,
    'Subtracting the translated mean from translated positions cancels a deterministic offset.'),
  item('precision-order', 'precision-and-diagnostics', 'Which processing order best preserves centimetre offsets near a 6.4 million metre ECEF coordinate?',
    ['Round both coordinates to binary32, then subtract', 'Subtract a nearby anchor at full precision, then convert the difference', 'Round the point to binary32 while retaining a full-precision anchor'], 1,
    'Once the point has been rounded at global scale its lost low bits cannot be recovered from the anchor.'),
];

function assessment(id, title, questions) {
  return { id, title, questions, description: 'This score covers the closed calculation and interpretation questions.' };
}

export const representationsCheck = assessment('representations-review', 'Interpret station coordinates', [
  item('reanchor-then-project', 'cartesian-and-polar', 'A return has radius 6 m and mathematical azimuth +90° in a frame aligned to the site. The sensor origin is (2, 3) m in the site. What is the site point?',
    ['(8, 3) m', '(2, 9) m', '(2, −3) m'], 1, 'The local return is (0, 6) m. Add the sensor origin in the parallel site axes.'),
  item('above-mast', 'cylindrical-and-spherical', 'Two returns point straight up with slant ranges 5 and 8 m. Which cylindrical entries differ?',
    ['Their heights', 'Their radii', 'Their azimuths'], 0, 'Both horizontal radii are zero. Their azimuths are unidentified and their heights are 5 and 8 m.'),
]);

export const rigidCheck = assessment('rigid-maps-review', 'Trace a rigid map', [
  item('recover-source', 'homogeneous-transforms', 'B-to-A actively maps components by +90° about z, then adds (2, 1, 0) m. What B point maps to (2, 4, 0) m in A?',
    ['(0, 3, 0) m', '(−3, 0, 0) m', '(3, 0, 0) m'], 2, 'Remove the offset to get (0, 3, 0) m, then turn by −90°.'),
  item('reject-reflection', 'basis-and-rotation', 'A proposed rigid rotation maps the axes (+x, +y, +z) to (+x, +y, −z). What decisive check rejects it?',
    ['The determinant is −1', 'The axes fail to be orthogonal', 'The axis lengths change'], 0, 'One sign change reverses handedness even though axes are still orthonormal.'),
]);

export const attitudeCheck = assessment('attitude-review', 'Compare attitudes and paths', [
  item('same-pose', 'euler-order-and-gimbal-lock', 'Which intrinsic ZYX tuple is equivalent to (70°, +90°, 50°)?',
    ['(20°, +90°, 20°)', '(45°, +90°, 25°)', '(70°, −90°, 50°)'], 1, 'At +90° pitch, retain yaw minus roll = 20°.'),
  item('shortest-arc', 'quaternions-and-slerp', 'A shortest fixed-axis interpolation runs from +160° to −140°. What is its yaw a quarter of the way through?',
    ['85°', '100°', '175°'], 2, 'The ending value is equivalent to +220°. The shortest turn is +60°, so a quarter adds 15°.'),
  item('stationary-axis', 'axis-angle', 'A library reports a rotation vector (0, −π/3, 0). Which probe is unchanged by the corresponding rotation?',
    ['(1, 0, 0)', '(0, 1, 0)', '(0, 0, 1)'], 1, 'The turning axis is along −y. Both directions along that line remain fixed.'),
]);

export const earthCheck = assessment('earth-frames-review', 'Align Earth reference frames', [
  item('at-anchor-height', 'geodetic-and-ecef', 'Two points on the WGS 84 prime meridian at the equator differ by +3 m ellipsoidal height. Which ECEF difference points from lower to higher?',
    ['(0, 0, 3) m', '(3, 0, 0) m', '(0, 3, 0) m'], 1, 'The ellipsoidal normal at the equator and prime meridian points along +X.'),
  item('anchor-at-height', 'enu-and-ned', 'At that same equator and prime-meridian anchor, what are the NED components of the +3 m ECEF X displacement?',
    ['(0, 0, −3) m', '(0, 3, 0) m', '(−3, 0, 0) m'], 0, 'At this anchor +X is local up and local down is −X.'),
  item('midlatitude-projection', 'enu-and-ned', 'At latitude 40° and longitude 75° W, what are the ENU components of a 10 m ECEF +Z displacement?',
    ['(0, 7.660, 6.428) m', '(7.660, 0, 6.428) m', '(0, 6.428, 7.660) m'], 0, 'East lies in the equatorial plane. The +Z projections onto north and up are cos 40° and sin 40° respectively.'),
  item('time-tag-transfer', 'earth-rotation-and-epochs', 'The same station is expressed twice in a celestial frame hours apart. What must be evaluated separately for the two positions?',
    ['The station ellipsoid semi-major axis', 'The definition of metre', 'The terrestrial-to-celestial rotation at each observation time'], 2,
    'The fixed station rotates in the celestial frame while the terrestrial frame co-rotates with it.'),
]);

export const sensorCheck = assessment('sensor-chain-review', 'Validate a time-aligned sensor chain', [
  item('direction-probe', 'sensor-body-world-chains', 'With a +90° body yaw and no mount rotation, what does the sensor +x ray become in station ENU?',
    ['+east', '+north', '−north'], 1, 'A yaw about up carries forward from east toward north. A ray direction does not pick up the mount offset.'),
  item('pose-mismatch', 'sensor-body-world-chains', 'Two independently calibrated measurements disagree only when the body is moving. Which evidence directly tests temporal alignment?',
    ['A static round trip at one frame pose', 'Position errors versus the printed precision of the station coordinates', 'Acquisition timestamps and pose samples on the same clock'], 2, 'A clock or interpolation error can cause motion-dependent residuals while producing a correct static map.'),
]);

export const evidenceCheck = assessment('uncertainty-and-diagnostics-review', 'Audit spatial uncertainty and precision', [
  item('range-scaling', 'covariance-through-transforms', 'For independent small bearing errors with the same angular standard deviation, what happens to transverse position variance when range doubles?',
    ['It stays constant', 'It doubles', 'It quadruples'], 2, 'The transverse derivative is proportional to range, and the variance scales with its square.'),
  item('landmark-test', 'precision-and-diagnostics', 'A pipeline passes its round trip, but both maps might use the wrong axes. Which test checks the physical convention?',
    ['Map a surveyed landmark and compare independent site coordinates', 'Execute more round trips using the same pair of maps', 'Reduce the display rounding of the inverse return'], 0, 'A separate surveyed reference tests the convention that the round-trip calculation can share.'),
]);

export const capstone = {
  ...assessment('water-weather-station-capstone', 'Audit a municipal station transform chain', [
    item('capstone-yaw', 'sensor-body-world-chains', 'With the capstone mount aligned and the body yaw +90°, where does the return (2, 1, 0) m land?',
      ['(9, 6, 2) m', '(11, 0, 2) m', '(11, 6, 2) m'], 0, 'The body point is (3, 1, 2) m. Yaw maps it to (−1, 3, 2) m and the world offset yields (9, 6, 2) m.'),
    item('capstone-earth', 'enu-and-ned', 'At the capstone anchor (0°, 0°), how are ECEF displacement components ordered from local (east, north, up)?',
      ['(east, north, up)', '(up, east, north)', '(north, up, east)'], 1, 'At the anchor, up is +X, east is +Y and north is +Z.'),
    item('capstone-covariance', 'covariance-through-transforms', 'With the capstone’s known +90° yaw, what are the world horizontal variances in east, north order?',
      ['(0.04, 0.01) m²', '(0.20, 0.10) m²', '(0.01, 0.04) m²'], 2, 'The mapping takes sensor y into west and x into north. Variances are squared standard deviations.'),
  ]),
  description: 'The score covers three closed geometry and covariance checks. Use the criteria to review your implementation, assumptions and evidence.',
  task: `Write a reproducible station calculation with code or a worksheet and a short transform audit.

Use the synthetic site anchor at latitude 0°, longitude 0° and WGS 84 ellipsoidal height 100 m. Treat the anchor and return as valid at the same coordinate epoch, labelled 2026.0. The acquisition is 30 s on a synthetic station clock. Assume the body pose is valid for that instant. The world axes are east, north and up. The sensor axes are aligned to the body with mount offset (1, 0, 2) m in body axes. The body world origin is (10, 3, 0) m and body yaw is +90°. Use the return (2, 1, 0) m in sensor axes. The independent horizontal sensor standard deviations are 0.20 m on x and 0.10 m on y. Assume the pose is exact for this baseline.

1. Compute the site return, its Earth-centred, Earth-fixed position, the world horizontal covariance and the inverse return in sensor coordinates.
2. Show an independent hand check for the origin and +x direction of each edge. Use a numerical position tolerance of 0.001 m for analytical fixtures.
3. Change body yaw to +89° and +91°. Report how much the site return moves either way from the baseline, and describe why the original covariance excludes this effect.
4. Repeat the Earth-frame check at the separate synthetic anchor latitude 40°, longitude 75° W and ellipsoidal height 100 m. For a 10 m ECEF +Z displacement, compare the ENU result with (0, 7.660444, 6.427876) m. Check the anchor ECEF independently and explain what axis mistakes this second case detects.
5. Convert the site return to north–east–down and give a failure example for a mixed frame, time or height reference. Explain what additional time and orientation data would be needed for a precise celestial conversion.`,
  criteria: [
    'The report names every edge direction, axis choice, height reference and time convention and preserves point versus direction semantics.',
    'The baseline site point (9, 6, 2) m maps to Earth-fixed (6 378 239, 9, 6) m and to local north–east–down (6, 9, −2) m. The inverse recovers (2, 1, 0) m to the stated tolerance.',
    'The rotated covariance is diagonal to rounding, with variances 0.01 and 0.04 m², and the audit gives the translation and axis probe evidence.',
    'Both ±1° yaw perturbations move the point about 0.055 m at its horizontal lever arm of √10 m. The report distinguishes that sensitivity from a probability model or a measured accuracy.',
    'The audit demonstrates at least one failed convention fixture and names the frame realisation, observation time scales and Earth orientation information needed for a precision celestial transform.',
  ],
};
