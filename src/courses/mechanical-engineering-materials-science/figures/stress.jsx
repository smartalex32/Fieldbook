import React from 'react';
import { impact, responseRatio, midspanShape } from '../labs/experiments.js';
import { tensileState, tensileCurve, strainEnergyDensity, planeStress } from '../labs/models.js';
import { materials } from '../content/materials-data.js';
import {
  arrow,
  blue,
  c,
  dot,
  drawing,
  grey,
  label,
  line,
  plate,
  repeat,
  span,
  teal,
  trace,
  warm,
  plot,
  pair,
  bars,
} from './parts.jsx';

export function fall(gap) {
  const travel = impact(gap);
  // The small central foot bears on the sagging shelf at a single point.
  const box = (base, colour, dash) =>
    line('M58 ' + (base - 8) + 'v-15h52v15H87l-3 8 -3 -8Z', colour, 2, dash);
  return (
    <>
      {label(84, 23, 'Before · gap ' + gap + ' mm', blue)}
      {box(146 - 1.7 * gap, blue)}
      {line('M24 146H144', blue, 3)}
      {gap > 0 && line('M119 ' + (146 - 1.7 * gap) + 'h12m-6 0V146h6', warm, 2)}
      <g opacity=".82">
        {line(
          trace(80, (t) => [24 + 120 * t, 146 + 1.7 * travel * midspanShape(t)]),
          teal,
          3,
          '5 3',
        )}
        {box(146 + 1.7 * travel, teal, '4 3')}
      </g>
      {line('M84 146H49m6 0v' + 1.7 * travel + 'h29', warm, 1.5)}
      {label(84, 199, 'First peak', teal)}
      {label(84, 221, 'Sag ' + travel.toFixed(2) + ' mm', warm)}
      {line('M202 40V178H370')}
      {label(286, 21, 'Peak travel (mm)')}
      {repeat(3, (i) => label(194, 183 - i * 69, 9 * i, grey, 'end'))}
      {line(
        trace(100, (t) => [202 + t * 168, 178 - (impact(50 * t) * 138) / 18]),
        blue,
        3,
      )}
      {line('M202 162.67H370', grey, 2, '5 4')}
      {dot(202 + gap * 3.36, 178 - (travel * 138) / 18, 5, warm)}
      {label(202, 201, '0')}
      {label(370, 201, '50')}
      {label(286, 222, 'Gap (mm)')}
    </>
  );
}
function stressPair() {
  return pair((j) => (
    <>
      {label(0, 22, j ? 'Turn 19.3°' : 'Start')}
      <g transform={'translate(0 107) rotate(' + (j ? -state.principalAngle : 0) + ')'}>
        {plate(-32, -32, 64, 64)}
        {repeat(2, (k) => {
          const q = k ? 1 : -1;
          return (
            <>
              {arrow(44 * q, 0, (j ? 80 : 75) * q, 0, warm)}
              {arrow(0, (j ? 64 : 57) * q, 0, 42 * q, blue)}
              {!j && (
                <>
                  {arrow(q * 36, q * 20, q * 36, -q * 20, teal, 2)}
                  {arrow(20 * q, q * 36, -20 * q, q * 36, teal, 2)}
                </>
              )}
            </>
          );
        })}
      </g>
      {label(0, 207, j ? 'Pull 94.0' : 'Pull 80', warm)}
      {label(0, 230, j ? 'Push 34.0' : 'Push 20', blue)}
      {label(0, 253, j ? 'No shear' : 'Shear 40', teal)}
    </>
  ));
}
function bolt(double) {
  const a = double ? 3 : 2;
  return (
    <>
      {label(0, 24, double ? 'Two cuts' : 'One cut')}
      {repeat(a, (i) => plate(i === 1 ? -36 : -79, 54 + i * 32, 115, 32, i === 1 ? teal : grey))}
      {plate(-14, 40, 28, 32 * a + 26, blue, 0.4)}
      {plate(-24, 34, 48, 12, blue, 0.6)}
      {repeat(a - 1, (i) => line('M-43 ' + (86 + i * 32) + 'h86', warm, 3, '6 4'))}
      {arrow(42, 102, 82, 102, teal)}
      {arrow(-40, 70, -(double ? 60 : 80), 70)}
      {double && arrow(-40, 134, -60, 134)}
      {label(0, 203, double ? '66.3 MPa' : '132.6 MPa')}
    </>
  );
}
const steel = materials.a36;
const state = planeStress(80, -20, 40);

function wholeCurve(material, area = false) {
  const ductile = material.ductile,
    end = material.fractureStrain * 100;
  return plot(
    'Strain (%)',
    ductile ? 'A36 · stress (MPa)' : 'Alumina · stress (MPa)',
    ductile ? [0, 8, 16, 24] : [0, 0.03, 0.06, 0.09],
    ductile ? [0, 250, 450, 550] : [0, 150, 300, 360],
    (x, y) => {
      const path =
        'M' +
        tensileCurve(material, 600)
          .map(([e, s]) => [x(100 * e), y(s)].join(' '))
          .join('L');
      const last = tensileState(material, material.fractureStrain);
      return (
        <>
          {area && <path d={path + 'V178H70Z'} fill={teal} opacity={0.22} />}
          {line(path, blue, 3)}
          {dot(x(end), y(last.stress), 5, warm)}
          {area ? (
            <>
              {label(
                ductile ? 212 : 266,
                ductile ? 145 : 143,
                strainEnergyDensity(material, material.fractureStrain).toFixed(ductile ? 1 : 2) + ' MJ/m³',
                teal,
              )}
              {label(282, 27, 'Break at ' + end.toFixed(ductile ? 0 : 3) + '%', warm)}
            </>
          ) : (
            <>
              {dot(x(0.325), y(250), 4, teal)}
              {label(132, 108, 'Proof 250', teal)}
              {dot(x(16), y(450), 4, blue)}
              {label(238, 31, 'Peak 450', blue)}
              {label(313, 103, 'Necking')}
              {label(334, 31, 'Break', warm)}
              {line('M348 35L359 76', warm)}
              {label(158, 149, 'Initial slope')}
              {arrow(106, 144, 73, 149, grey, 2)}
            </>
          )}
        </>
      );
    },
  );
}
export function recovery(strain, state, reload = false) {
  const end = strain * 100,
    kept = state.plasticStrain * 100,
    back = end - kept;
  const start = Math.max(0, kept - back * 0.7);
  const yMax = state.stress * 1.22;
  const a = 70 + (290 * (kept - start)) / (end - start);
  return (
    <>
      {plot(
        'Strain (%)',
        'Stress (MPa)',
        // The titanium preset can have less than 0.001% permanent strain.
        // Avoid a second tick on top of zero when the intercept is that close.
        a - 70 < 50
          ? [+start.toFixed(2), +end.toFixed(3)]
          : [+start.toFixed(2), +kept.toFixed(3), +end.toFixed(3)],
        [0, Math.round(state.stress), Math.ceil(yMax)],
        (x, y) => (
          <>
            {line('M360 ' + y(state.stress) + 'L' + a + ' 178', teal, 3)}
            {arrow(360, y(state.stress), a + 0.35 * (360 - a), 178 + 0.35 * (y(state.stress) - 178), teal)}
            {dot(a, 178, 5, teal)}
            {dot(360, y(state.stress), 5, blue)}
            {reload && (
              <>
                {line('M' + (a + 10) + ' 178L364 ' + (y(state.stress) + 6), warm, 3)}
                {arrow(a + 10, 178, 364 - 0.3 * (354 - a), 178 + 0.7 * (y(state.stress) - 172), warm)}
              </>
            )}
            {start > 0 && line('M83 184l6 -12M91 184l6 -12', grey)}
            {reload ? label(257, 98, 'Unload', teal) : (
              <>
                {label(156, 92, 'Stays ' + kept.toFixed(3) + '%', teal)}
                {arrow(156, 101, 85, 101, teal, 2)}
              </>
            )}
            {label(323, 143, reload ? 'Reload' : 'Release', reload ? warm : teal)}
          </>
        ),
      )}
      {span(a, 360, 277, back.toFixed(3) + ' points')}
      {label(200, 305, 'Springs back on release')}
    </>
  );
}
export default {
  'shaft-twist': drawing(
    'Follow a line on the shaft',
    'The dashed lines mark the original positions. The sloping stripe in the side view ends at the same height as the turned radius in the end view. The 95.5 N·m torque turns the free end by 0.23°, enlarged here. At the same angle a point farther from the axis travels farther.',
    247,
    () => (
      <>
        {plate(22, 44, 20, 126, grey, 0.5)}
        {plate(42, 64, 165, 86, blue)}
        {line('M42 107H207', grey, 2, '5 4')}
        {line('M42 107L207 80', teal, 4)}
        {dot(207, 80, 4, teal)}
        {line('M214 80H334', grey, 1.5, '3 5')}
        {dot(301, 107, 43, blue, c.plot)}
        {line('M301 107H344', grey, 2, '5 4')}
        {line('M301 107L334.47 80', teal, 3)}
        {dot(334.47, 80, 4, teal)}
        {line('M322 107A21 21 0 0 0 317.34 93.81', warm)}
        {line('M322 101L352 118H362', warm, 1.5)}
        {label(365, 137, '0.23°', warm)}
        {line('M240 96A62 62 0 0 0 270 160', warm, 3)}
        {arrow(263, 155, 274, 163)}
        {label(300, 31, 'Torque 95.5 N·m', warm)}
        {label(46, 27, 'Held')}
        {label(126, 183, 'Side view')}
        {label(301, 183, 'End view')}
        {span(42, 207, 221, '0.8 m')}
      </>
    ),
  ),
  'pressure-cuts': drawing(
    'Two cuts through a closed cylinder',
    'Left, look along the pipe after a lengthwise cut. Pressure lifts the half shell. Two wall edges carry hoop tension. Right, cut across the pipe. The whole ring carries the cap thrust. Radius 500 mm, thickness 6 mm, pressure 1.2 MPa. Wall thickness enlarged.',
    252,
    () => (
      <>
        {label(97, 24, 'Lengthwise')}
        {label(302, 24, 'Across')}
        {line('M27 139A70 70 0 0 1 167 139', blue, 10)}
        {line('M27 139H167', grey, 2, '5 5')}
        {arrow(27, 144, 27, 187)}
        {arrow(167, 144, 167, 187)}
        {repeat(3, (j) => arrow(66 + j * 31, 140, 66 + j * 31, 90, teal))}
        {line('M241 64H358V166H241', blue, 10)}
        {arrow(240, 64, 203, 64)}
        {arrow(240, 166, 203, 166)}
        {repeat(3, (j) => arrow(290, 87 + j * 27, 351, 87 + j * 27, teal))}
        {label(97, 218, 'Hoop 100 MPa', warm)}
        {label(302, 218, 'Axial 50 MPa', warm)}
      </>
    ),
  ),

  'reload-steel': drawing(
    'The next pull follows the unloading line',
    'First load A36 beyond the 250 MPa proof stress to 5%. Release to 4.808%. Reloading retraces the elastic path until plastic flow resumes near 383.5 MPa. The enlarged arrows are separated for clarity.',
    568,
    () => (
      <>
        {plot('First loading · strain (%)', 'Stress (MPa)', [0, 2, 5, 6], [0, 250, 450], (x, y) => (
          <>
            {line(
              trace(200, (t) => [x(6 * t), y(tensileState(steel, 0.06 * t).stress)]),
              blue,
              3,
            )}
            {dot(x(0.325), y(250), 4, teal)}
            {label(153, 128, 'Proof 250', teal)}
            {dot(x(5), y(383.5), 5, warm)}
            {label(256, 101, 'Reload yield ≈ 383.5', warm)}
          </>
        ))}
        <g transform="translate(0 249)">{recovery(0.05, tensileState(steel, 0.05), true)}</g>
      </>
    ),
  ),
  'shear-grid': drawing(
    'A right angle changes under shear',
    'The top moves right relative to the bottom. The angle between the upright dashed edge and the tilted edge is shear strain. Equal shear on the sides prevents free rotation.',
    235,
    () => (
      <>
        {line('M110 53H245V180H110Z', grey, 2, '5 4')}
        {line('M110 180L150 53H285L245 180Z', blue, 3)}
        {line('M110 105A75 75 0 0 1 132.5 108.5', warm, 3)}
        {label(51, 98, 'Angle', warm)}
        {arrow(154, 33, 274, 33)}
        {arrow(240, 200, 120, 200)}
        {arrow(129, 64, 99, 159)}
        {arrow(264, 168, 294, 73)}
      </>
    ),
  ),
  'fan-response': drawing(
    'When the fan matches its support',
    'For a 20 Hz support the 20 Hz fan gives a ratio of 1. Motion there is 1 divided by twice the damping ratio. It reaches 10 times the static movement at 5% damping and 2.5 times at 20%. The true peaks are just to the left.',
    244,
    () =>
      plot(
        'Drive ÷ natural frequency',
        'Motion ÷ static movement',
        [0, 0.5, 1, 1.5, 2],
        [0, 2.5, 5, 10, 12],
        (x, y) => (
          <>
            {line('M215 40V178', grey, 2, '4 4')}
            {repeat(2, (j) => {
              const z = j ? 0.2 : 0.05;
              return (
                <>
                  {line(
                    trace(400, (t) => [x(2 * t), y(responseRatio(2 * t, z))]),
                    j ? teal : blue,
                    3,
                    j ? '6 3' : null,
                  )}
                  {dot(215, y(0.5 / z), 4, j ? teal : blue)}
                </>
              );
            })}
            {label(140, 93, '5% · ×10', blue)}
            {label(303, 111, '20% · ×2.5', teal)}
            {label(283, 59, 'Fan 20 Hz')}
          </>
        ),
      ),
  ),

  'step-sag': drawing(
    'Release from first contact',
    'The dashed line marks the gentle 2 mm sag. Release the weight all at once and it travels twice as far before first coming to rest. One cycle returns it to its starting point.',
    242,
    () =>
      plot('Time (cycles)', 'Deflection (mm)', [0, 0.5, 1], [0, 2, 4], (x, y) => (
        <>
          {line('M70 ' + y(2) + 'H360', teal, 2, '6 5')}
          {line(
            trace(80, (t) => [x(t), y(2 - 2 * Math.cos(2 * Math.PI * t))]),
            blue,
            3,
          )}
          {dot(x(0.5), y(4))}
          {label(216, 91, 'First peak')}
          {label(213, 131, 'Gentle load', teal)}
        </>
      )),
  ),
  'drop-gap': drawing(
    'Fall before contact, then sag',
    'The box falls 50 mm before touching the shelf. The shelf then moves 2 × (1 + √51) = 16.28 mm at the centre. Solid outlines show release. The foot of the dashed box touches the dashed shelf at the first peak. The dashed graph line marks gentle loading.',
    239,
    () => fall(50),
  ),
  'strap-sections': drawing(
    'Looking along the pull',
    'Both straps carry 8000 N. Divide by the cut area. Halving the area doubles the stress from 20 to 40 megapascals (MPa).',
    196,
    () =>
      pair((i) => (
        <>
          {label(0, 24, '8000 N')}
          {plate(i ? -40 : -80, 47, i ? 80 : 160, 80, i ? teal : blue, 0.3)}
          {label(0, 93, i ? '200 mm²' : '400 mm²')}
          {label(0, 166, i ? '40 MPa' : '20 MPa')}
        </>
      )),
  ),
  'strap-slopes': drawing(
    'Follow the steel from first stretch to break',
    'On this teaching curve, the steep initial slope measures stiffness. The proof stress marks a practical yield level. After the peak at 16% the specimen narrows locally and breaks at 24%.',
    244,
    () => wholeCurve(steel),
  ),
  'tie-stress': drawing(
    'Cut through the bottom tie',
    'The dashed cut in the truss tie exposes 400 mm². Away from the joints, spread 8000 N evenly over that area to get 20 N/mm² or 20 MPa.',
    225,
    () => (
      <>
        {line('M64 108L200 24L336 108', grey, 4)}
        {line('M64 108H336', blue, 7)}
        {line('M195 91V130', warm, 3, '4 4')}
        {label(200, 80, 'Cut')}
        {plate(82, 144, 113, 60)}
        {repeat(4, (i) => arrow(195, 150 + i * 16, 250, 150 + i * 16, teal))}
        {arrow(82, 174, 18, 174)}
        {label(289, 181, '8 kN', teal)}
        {label(138, 180, '400 mm²')}
      </>
    ),
  ),
  'gauge-marks': drawing(
    'Follow two pencil marks',
    'The distance grows by 0.01 mm. Divide by the original 100 mm to get 0.0001 strain. Only the change is magnified.',
    216,
    () =>
      repeat(2, (i) => (
        <g transform={'translate(0 ' + i * 96 + ')'}>
          {plate(38, 58, 304 + 35 * i, 31)}
          {line('M87 51V96M' + (285 + i * 35) + ' 51V96', blue, 3)}
          {span(87, 285 + i * 35, 39, i ? '100.01 mm' : '100 mm')}
          {i === 1 && line('M285 -5V96', grey, 2, '5 4')}
        </g>
      )),
  ),
  'equal-pulls': drawing(
    'Two 2 m bars at 20 MPa',
    'Divide stress by modulus and multiply by 2000 mm. Steel extends 0.20 mm and aluminium 0.580 mm. The dashed line marks the original end. Extensions are magnified equally.',
    204,
    () =>
      repeat(2, (i) => (
        <g transform={'translate(0 ' + i * 98 + ')'}>
          {label(28, 27, i ? 'Aluminium' : 'Steel', grey, 'start')}
          {label(365, 27, i ? '0.580 mm' : '0.20 mm', undefined, 'end')}
          {plate(34, 50, 194, 26)}
          {plate(228, 50, i ? 87 : 30, 26, teal, 0.35)}
          {line('M228 36V88', grey, 2, '5 3')}
          {arrow(i ? 315 : 258, 63, i ? 370 : 313, 63)}
        </g>
      )),
  ),
  'poisson-grid': drawing(
    'A stretched square narrows',
    'The dashed square is the starting grid. With a Poisson ratio of 0.3, a lengthwise strain of +0.1% gives −0.03% across the bar. Both changes are enlarged 300 times.',
    232,
    () => (
      <>
        {line('M130 43H270V183H130Z', grey, 2, '5 4')}
        {repeat(5, (i) => (
          <>
            {line('M109 ' + (49.3 + 31.85 * i) + 'h182', blue)}
            {line('M' + (109 + 45.5 * i) + ' 49.3v127.4', blue)}
          </>
        ))}
        {arrow(109, 113, 40, 113)}
        {arrow(291, 113, 360, 113)}
        {label(200, 25, 'Length +0.1%')}
        {label(200, 215, 'Width −0.03%')}
      </>
    ),
  ),
  'coupon-grips': drawing(
    'Pull a test piece between grips',
    'The narrow section originally measures 100 mm². The grips transmit the same 25 kN through it. Engineering stress is 25 000 ÷ 100 = 250 MPa.',
    192,
    () => (
      <>
        {line(
          'M68 56H120Q136 76 151 76H249Q264 76 280 56H332V130H280Q264 110 249 110H151Q136 110 120 130H68Z',
          blue,
          2,
          undefined,
          c.surfaceMuted,
        )}
        {repeat(2, (i) => (
          <>
            {plate(i ? 299 : 54, 43, 47, 100, grey, 0.4)}
            {arrow(i ? 347 : 53, 93, i ? 391 : 9, 93)}
            {label(i ? 331 : 69, 26, '25 kN')}
          </>
        ))}
        {line('M200 75V111', teal, 5)}
        {line('M200 116V149')}
        {label(200, 173, 'Original cut 100 mm²', teal)}
      </>
    ),
  ),
  'tensile-test-and-stress-strain-curve': drawing(
    'The whole A36 test and the first 0.5% enlarged',
    'The dashed line starts at 0.2% strain. At 250 MPa add 250 ÷ 200 000 = 0.125% elastic strain. The crossing is at 0.325% total strain on the example steel curve.',
    507,
    () => (
      <>
        {wholeCurve(steel)}
        <g transform="translate(0 255)">
          {plot('Total strain (%)', 'Stress (MPa)', [0, 0.2, 0.325, 0.5], [0, 125, 250, 300], (x, y) => (
            <>
              {line(
                trace(120, (t) => [x(0.5 * t), y(tensileState(steel, 0.005 * t).stress)]),
                blue,
                3,
              )}
              {line(`M${x(0.2)} 178L${x(0.35)} 41`, warm, 2.5, '6 4')}
              {dot(x(0.325), y(250), 5, teal)}
              {line('M' + x(0.325) + ' ' + y(250) + 'V178', grey, 1.5, '3 5')}
              {label(177, 34, 'Steel', blue)}
              {label(323, 114, 'Proof', teal)}
              {label(154, 153, 'Offset', warm)}
            </>
          ))}
        </g>
      </>
    ),
  ),
  'curve-work': drawing(
    'Energy absorbed all the way to fracture',
    'The shaded area uses strain as a fraction. The strain at break measures ductility. Alumina needs a much wider magnification of strain. These teaching curves give 96.4 and 0.12 MJ/m³ respectively.',
    500,
    () => (
      <>
        {wholeCurve(steel, true)}
        <g transform="translate(0 249)">{wholeCurve(materials.alumina, true)}</g>
      </>
    ),
  ),
  'set-intercept': drawing(
    'Release the pull at 5% strain',
    'Only the end of the strain axis is shown. At 383.5 MPa the steel springs back by 0.192 percentage points and keeps 4.808% strain measured from zero.',
    321,
    () => recovery(0.05, tensileState(steel, 0.05)),
  ),
  'neck-cut': drawing(
    'Same pull through a smaller cut',
    'At 10 kN the original 100 mm² gives 100 MPa. The same force over the current 80 mm² gives an average of 125 MPa there. Stress within a neck can vary.',
    210,
    () =>
      repeat(2, (i) => (
        <g transform={'translate(0 ' + i * 97 + ')'}>
          {line(i ? 'M76 38H135Q200 48 265 38H324V88H265Q200 78 135 88H76Z' : 'M76 38H324V88H76Z', blue)}
          {line(i ? 'M200 43V83' : 'M200 38V88', teal, 5)}
          {arrow(76, 63, 13, 63)}
          {arrow(324, 63, 387, 63)}
          {label(50, 26, '10 kN')}
          {label(200, 26, i ? '80 mm²' : '100 mm²')}
          {label(267, 69, i ? '125 MPa' : '100 MPa')}
        </g>
      )),
  ),
  'blade-plane': drawing(
    'Sliding along a cut',
    'Opposite blade forces try to slide neighbouring pieces past one another. A 1000 N force along a cut of 20 mm² gives 50 MPa average shear.',
    204,
    () => (
      <>
        {plate(54, 87, 146, 28)}
        {plate(200, 87, 146, 28, teal)}
        {line('M135 25H190V85L135 61Z', grey, 2, undefined, c.surfaceMuted)}
        {line('M210 117L265 141V177H210Z', grey, 2, undefined, c.surfaceMuted)}
        {line('M200 32V170', warm, 2, '5 5')}
        {arrow(174, 31, 174, 79)}
        {arrow(226, 171, 226, 123)}
        {label(80, 56, '1000 N')}
        {label(316, 156, '1000 N')}
        {label(283, 65, 'Cut 20 mm²')}
      </>
    ),
  ),
  'stress-tile': drawing(
    'The same point seen on two cuts',
    'Stresses in MPa. Start with 80 pulling, 20 pressing on the other faces and 40 sliding. Turn anticlockwise by 19.3°. The shear disappears and only pull and push remain.',
    271,
    stressPair,
  ),
  'bolt-planes': drawing(
    'One bolt, one or two shear planes',
    'The dashed cuts pass through a 12 mm bolt. One cut takes 15 000 N over π × 6² mm². Two symmetric cuts share that load equally.',
    218,
    () => pair(bolt),
  ),
  'bolt-shadow': drawing(
    'Which area carries the bearing load?',
    'Look along the 15 kN push. Project the curved contact onto a flat rectangle. Diameter times thickness gives 12 × 8 = 96 mm² and 15 000 ÷ 96 = 156.25 MPa average bearing stress.',
    225,
    () => (
      <>
        {label(93, 25, 'Top view')}
        {plate(21, 47, 147, 126, grey)}
        {dot(111, 110, 45, grey, c.plot)}
        {dot(120, 110, 36, blue, c.surfaceMuted)}
        {arrow(26, 110, 109, 110)}
        {label(52, 78, '15 kN', warm)}
        {line('M179 110H228', grey)}
        {label(306, 25, 'Along the force')}
        {plate(244, 75, 108, 72, blue)}
        {span(244, 352, 182, '12 mm')}
        {label(299, 117, '8 mm')}
        {label(99, 201, 'Bolt on wall')}
      </>
    ),
  ),
  'shaft-radius': drawing(
    'Shear grows towards the rim',
    'At 95.5 N·m the rim stress is 95.5 × 0.02 ÷ (2.513 × 10⁻⁷) pascals, or 7.60 MPa. Arrows show tangential shear on the cut face.',
    232,
    () => (
      <>
        {dot(105, 116, 79, grey, c.plot)}
        {line('M105 116H184')}
        {repeat(5, (i) => arrow(105 + 19.75 * i, 116, 105 + 19.75 * i, 116 - 15 * i))}
        {dot(105, 116, 4)}
        {label(105, 148, 'Centre 0')}
        {label(106, 220, 'Radius 20 mm')}
        {line('M240 45V175H367')}
        {line('M240 175L367 45', blue, 3)}
        {label(304, 25, 'Shear (MPa)')}
        {label(240, 196, '0')}
        {label(367, 196, '20')}
        {label(216, 50, '7.60')}
        {label(300, 220, 'Radius (mm)')}
      </>
    ),
  ),
  'hollow-core': drawing(
    'Remove the middle half of the diameter',
    'Area depends on diameter squared, so the hole removes 25%. The polar second moment depends on diameter to the fourth power. Only 6.25% is lost.',
    208,
    () =>
      pair((i) => (
        <>
          {dot(0, 95, 65, blue, c.surfaceMuted)}
          {i === 1 && dot(0, 95, 32.5, teal, c.plot)}
          {span(-65, 65, 24, '40 mm')}
          {i === 1 && label(0, 101, '20 mm')}
          {label(0, 191, i ? '93.75% of J' : 'Full J')}
        </>
      )),
  ),
  'combined-stress-and-yield-criteria': drawing(
    'Turn the face and follow its marker',
    'All stresses in MPa. The radius from the centre at 30 to (80, 40) turns 38.7° clockwise to reach 94.0. The neighbouring face, at right angles, reaches −34.0. The physical element turns half as far anticlockwise.',
    488,
    () => (
      <>
        {stressPair()}
        <g transform="translate(0 260)">
          {label(27, 27, 'Shear (MPa)', grey, 'start')}
          {line('M35 115H380M164 43V190')}
          {dot(200, 115, state.radius * 1.2, blue, 'none')}
          {line('M200 115L260 67', warm, 3)}
          {dot(260, 67, 5, warm)}
          {line('M232 89.4A41 41 0 0 1 241 115', teal, 2)}
          {arrow(241, 105, 241, 115, teal, 2)}
          {label(318, 61, '(80, 40)', warm)}
          {label(320, 94, '38.7°', teal)}
          {dot(200, 115, 4)}
          {label(200, 141, '30')}
          {dot(200 - 1.2 * state.radius, 115, 5, teal)}
          {dot(200 + 1.2 * state.radius, 115, 5, teal)}
          {label(92, 142, '−34.0', teal)}
          {label(309, 142, '94.0', teal)}
          {label(200, 213, 'Normal stress (MPa)')}
        </g>
      </>
    ),
  ),
  'yield-marker': drawing(
    'Compare like with like',
    'The combined von Mises value is √(80² − 80 × (−20) + (−20)² + 3 × 40²) = 114.89 MPa. This is below the assumed 250 MPa yield stress for a ductile metal.',
    170,
    () =>
      bars(
        [
          ['von Mises', +state.vonMises.toFixed(2)],
          ['Example yield', 250],
        ],
        null,
        260,
        'MPa',
      ),
  ),
};
