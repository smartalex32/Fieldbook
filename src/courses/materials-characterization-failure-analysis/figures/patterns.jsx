import React from 'react';
import {
  c,
  blue,
  teal,
  grey,
  ink,
  warm,
  line,
  arrow,
  plate,
  dot,
  span,
  repeat,
  plot,
  pair,
  trace,
  label,
  drawing,
  bars,
} from './parts.jsx';
import { filmSpectrum, phasePattern, thermalScan, braggAngle, gaussian } from '../labs/models.js';

function scatter(degrees) {
  const a = (degrees * Math.PI) / 180,
    dy = 156 * Math.tan(a);
  const arc = (r, start, end) =>
    line(
      'M' +
        (200 + r * Math.cos(start)) +
        ' ' +
        (126 + r * Math.sin(start)) +
        'A' +
        r +
        ' ' +
        r +
        ' 0 0 1 ' +
        (200 + r * Math.cos(end)) +
        ' ' +
        (126 + r * Math.sin(end)),
      warm,
      2.5,
    );
  return (
    <>
      {line('M26 126H200', grey, 2)}
      {arrow(44, 126 - dy, 200, 126, blue)}
      {arrow(200, 126, 356, 126 - dy, teal)}
      {line('M200 126L356 ' + (126 + dy), blue, 2, '6 5')}
      {arc(55, -a, a)}
      {arc(77, Math.PI, Math.PI + a)}
      {dot(200, 126, 5, ink)}
      {plate(346, 116 - dy, 20, 20, teal, 0.35)}
      {label(71, 23, 'Incident', blue)}
      {label(327, 23, 'Detector', teal)}
      {label(78, 115, degrees + '°', warm)}
      {label(293, 132, (2 * degrees).toFixed(degrees === 30 ? 0 : 3) + '°', warm)}
      {label(111, 158, 'Plane')}
      {label(256, 225, 'Straight through', blue)}
    </>
  );
}
function offsetPaths() {
  return (
    <>
      {repeat(2, (i) => (
        <g transform={'translate(0 ' + 80 * i + ')'}>
          {line('M24 97H376')}
          {repeat(14, (j) => dot(37 + 25 * j, 97, 3, grey, c.plot))}
          {arrow(64, 18.48, 200, 97, blue)}
          {arrow(200, 97, 336, 18.48, blue)}
        </g>
      ))}
      {line('M200 97V177', grey, 2, '5 4')}
      {line('M165.359 157L200 97L234.641 157', teal, 2, '5 4')}
      {line('M165.359 157L200 177L234.641 157', warm, 5)}
      {line('M247 97A47 47 0 0 0 240.703 73.5', warm, 2)}
      {label(270, 79, '30°', warm)}
      {label(90, 151, '0.20 nm')}
      {line('M36 97V177M30 97H42M30 177H42', grey, 2)}
      {label(126, 201, '0.10 nm', warm)}
      {label(274, 201, '0.10 nm', warm)}
      {line('M138 185L174 162M262 185L226 162', warm, 1.5)}
    </>
  );
}
const { rows, selected } = filmSpectrum();
const phases = phasePattern({ mixture: 'both' }).lines;
const scan = thermalScan();
function profile(key, x, y, color, dash) {
  return (
    <>
      {line('M' + rows.map((row) => [x(row.x), y(row[key])].join(' ')).join('L'), color, 2.5, dash)}
      {repeat(rows.length, (i) => dot(x(rows[i].x), y(rows[i][key]), 4, color, dash ? c.plot : color))}
    </>
  );
}
function pairedHeat(i) {
  return (
    <g transform={'translate(0 ' + i * 105 + ')'}>
      {line('M57 33V98H365')}
      {line(i ? 'M57 55H365' : 'M57 98L211 43L365 98', i ? teal : blue, 3, i ? '6 4' : null)}
      {label(207, 24, i ? 'Mass (mg)' : 'Heat flow (mW)')}
      {label(35, i ? 60 : 48, i ? 10 : 6)}
      {label(35, 103, 0)}
      {repeat(3, (j) => dot(57 + 154 * j, i ? 55 : j === 1 ? 43 : 98, 4, i ? teal : blue))}
    </g>
  );
}
export default {
  'pattern-axes': drawing(
    'Check the quantity under each peak',
    'Synthetic traces on separate horizontal scales. A powder line at 44.67° measures a scattering angle. The film peak at 1580 inverse centimetres measures a change in light energy. Heights are relative to each maximum.',
    235,
    () =>
      pair((i) => (
        <>
          {label(0, 25, i ? 'Film N-04' : 'Powder A')}
          {line('M-73 48V155H78')}
          {line(
            trace(100, (t) => [-73 + 151 * t, 155 - 89 * gaussian((t - 0.5) * 8, 1)]),
            i ? teal : blue,
            3,
          )}
          {label(-85, 71, 1)}
          {label(-85, 160, 0)}
          {label(2, 53, i ? '1580' : '44.67')}
          {label(2, 185, i ? 'Shift (cm⁻¹)' : 'Angle (°)')}
          {label(0, 217, 'Relative signal')}
        </>
      )),
  ),
  'blank-gap': drawing(
    'Separate the film from its support',
    'At the same N-04 coordinate of 1580 cm⁻¹, subtract the matched bare support from the total. The difference of 0.50 signal units estimates the film contribution if both signals add and the support is unchanged.',
    218,
    () =>
      bars(
        [
          ['Film on support', selected.specimen],
          ['Bare support', selected.blank],
          ['Difference', selected.difference],
        ],
        null,
        0.8,
        'units',
      ),
  ),
  'crystal-planes-and-wave-paths': drawing(
    'Two extra lengths on the lower path',
    'Schematic of parallel incident and scattered rays. The dashed sloping lines meet the lower rays at right angles. Each highlighted length is 0.20 × sin 30° = 0.10 nm. Together they add 0.20 nm.',
    222,
    offsetPaths,
  ),
  'detector-arc': drawing(
    'Measure the change in direction',
    'Schematic. Measure 30° to the plane on the way in and 30° on the way out. The detector lies 60° from the dashed continuation of the incident beam.',
    240,
    () => scatter(30),
  ),
  'bragg-angle': drawing(
    'Locate the first-order powder line',
    'For a spacing of 0.2027 nm, half the wavelength divided by that spacing gives 0.07703 ÷ 0.2027 ≈ 0.38002. The plane angle is 22.335°. The detector reads twice that angle, 44.670°.',
    376,
    () => (
      <>
        {scatter(Number((braggAngle(0.2027) / 2).toFixed(3)))}
        {line('M92 336H264V265.3Z', blue, 2.5)}
        {line('M251 336v-13h13', grey, 1.6)}
        {label(147, 291, '0.2027 nm')}
        {label(323, 301, '0.07703 nm')}
        {label(164, 361, '22.335°')}
      </>
    ),
  ),
  'phase-lines': drawing(
    'Look for a line the candidates do not share',
    'Synthetic powder lines. The two candidates both have a line at 44.670°. Their second lines differ by 64.179 − 61.799 = 2.380°. The stick heights only mark positions.',
    241,
    () => (
      <>
        {repeat(2, (i) => (
          <g transform={'translate(0 ' + i * 92 + ')'}>
            {line('M60 79H367')}
            {label(31, 63, i ? 'B' : 'A')}
            {repeat(2, (j) => {
              const centre = phases[i * 2 + j].nominal,
                x = 60 + ((centre - 40) * 307) / 28;
              return (
                <>
                  {line('M' + x + ' 79V39', i ? teal : blue, 4)}
                  {label(x, 27, centre.toFixed(3), i ? teal : blue)}
                </>
              );
            })}
          </g>
        ))}
        {[40, 50, 60, 68].map((t) => (
          <g key={t}>{label(60 + ((t - 40) * 307) / 28, 195, t)}</g>
        ))}
        {label(211, 226, 'Scattering angle (°)')}
      </>
    ),
  ),
  'width-check': drawing(
    'Measure width halfway up the peak',
    'Both synthetic peaks stay centred on the same angle. The half-height points move from ±0.2° to ±0.5°, so the full width grows from 0.4° to 1.0°.',
    241,
    () =>
      plot('Angle from centre (°)', 'Relative signal', [-1, -0.5, 0, 0.5, 1], [0, 0.5, 1], (x, y) => (
        <>
          {line('M70 ' + y(0.5) + 'H360', grey, 1.6, '3 4')}
          {repeat(2, (i) => {
            const width = i ? 1 : 0.4,
              color = i ? teal : blue;
            return (
              <>
                {line(
                  trace(160, (t) => [x(t * 2 - 1), y(gaussian(t * 2 - 1, width))]),
                  color,
                  3,
                  i ? '7 4' : null,
                )}
                {dot(x(-width / 2), y(0.5), 5, color)}
                {dot(x(width / 2), y(0.5), 5, color)}
              </>
            );
          })}
          {label(114, 66, '1.0°', teal)}
          {label(316, 66, '0.4°', blue)}
        </>
      )),
  ),
  'photon-shift': drawing(
    'Follow energy into the film',
    'Schematic light paths at N-04. The unchanged light keeps its wavenumber. The lower-energy light gives a Raman shift of 19 000 − 17 420 = 1580 cm⁻¹.',
    213,
    () => (
      <>
        {plate(112, 137, 176, 36, grey)}
        {arrow(49, 53, 195, 137, blue)}
        {arrow(200, 137, 200, 53, teal)}
        {arrow(206, 137, 358, 53, warm)}
        {label(59, 20, 'Incoming', blue)}
        {label(59, 45, '19 000', blue)}
        {label(200, 18, 'Unchanged', teal)}
        {label(200, 43, '19 000', teal)}
        {label(337, 20, 'Energy lost', warm)}
        {label(337, 45, '17 420', warm)}
        {label(200, 161, 'N-04')}
        {label(200, 201, 'Wavenumbers (cm⁻¹)')}
      </>
    ),
  ),
  'blank-spectrum': drawing(
    'Read both traces at 1580 cm⁻¹',
    'These synthetic N-04 readings share one scale. The supported film reaches 0.70 while the blank reaches 0.20. Subtraction leaves 0.50 units under the matched-support assumption.',
    241,
    () =>
      plot('Raman shift (cm⁻¹)', 'Signal (units)', [1300, 1580, 1900], [0, 0.2, 0.5, 0.7], (x, y) => (
        <>
          {line('M' + x(1580) + ' 41V178', grey, 2, '3 4')}
          {profile('specimen', x, y, blue)}
          {profile('blank', x, y, teal, '6 4')}
          {label(128, 61, 'Film + support', blue)}
          {label(302, 114, 'Blank', teal)}
        </>
      )),
  ),
  'interaction-volume': drawing(
    'One beam spot reaches two layers',
    'Schematic section of E-17-A. The pear-shaped region crosses the boundary. Tin and copper can both emit X-rays that reach the detector from this one beam position.',
    239,
    () => (
      <>
        {plate(19, 92, 362, 57, teal, 0.22)}
        {plate(19, 149, 362, 65, warm, 0.17)}
        {line('M169 92C133 110 112 192 169 194S206 110 169 92Z', blue, 2, '5 4', c.surfaceMuted)}
        {arrow(169, 28, 169, 92, blue)}
        {label(125, 25, 'Beam')}
        {plate(292, 33, 70, 21, grey, 0.3)}
        {label(325, 23, 'Detector')}
        {arrow(183, 120, 304, 55, teal)}
        {arrow(170, 173, 341, 55, warm)}
        {label(70, 124, 'Tin-rich')}
        {label(70, 187, 'Copper')}
      </>
    ),
  ),
  'overlap-count': drawing(
    'One bin can include several sources',
    'Synthetic E-17-A example. The detector adds 30 counts from line A, 20 from line B and 10 background counts. The observed 60 alone cannot tell you that split.',
    244,
    () =>
      plot('Energy bin (number)', 'Counts in each bin', [1, 2, 3, 4, 5], [0, 20, 40, 60], (x, y) => (
        <>
          {line(
            trace(100, (t) => [x(1 + 4 * t), y(30 * gaussian(4 * t - 2, 1.35))]),
            blue,
            2.6,
          )}
          {line(
            trace(100, (t) => [x(1 + 4 * t), y(40 * gaussian(4 * t - 2.5, 1))]),
            teal,
            2.6,
            '6 4',
          )}
          {line('M70 ' + y(10) + 'H360', grey, 2, '3 5')}
          {dot(x(3), y(60), 5, warm)}
          {label(122, 63, 'Total at 3', warm)}
          {label(125, 119, 'A', blue)}
          {label(307, 103, 'B', teal)}
          {label(122, 147, 'Background', grey)}
        </>
      )),
  ),
  'joint-cut': drawing(
    'Two possible sources of the same elements',
    'Schematic E-17-A sections. The same probe footprint covers copper and tin in both cases. The two elemental signals cannot establish whether a single compound formed.',
    217,
    () =>
      pair((i) => (
        <>
          {label(0, 22, i ? 'Adjacent layers' : 'Mixed layer')}
          {plate(-75, 72, 150, 112, teal, 0.16)}
          {i
            ? plate(-75, 128, 150, 56, warm, 0.25)
            : repeat(24, (j) =>
                dot(
                  -60 + (j % 6) * 24,
                  87 + Math.floor(j / 6) * 27,
                  5,
                  (j + Math.floor(j / 6)) % 2 ? warm : teal,
                ),
              )}
          {line('M-43 75V181H43V75Z', blue, 2, '6 4')}
          {arrow(0, 31, 0, 69, blue)}
          {i && (
            <>
              {label(0, 110, 'Tin')}
              {label(0, 160, 'Copper')}
            </>
          )}
          {label(0, 210, 'Copper and tin')}
        </>
      )),
  ),
  'heat-ramp': drawing(
    'Give the temperature change a duration',
    'For this part of the N-04 heating programme, a rise of 40 °C at 30 °C per minute takes 40 ÷ 30 × 60 = 80 seconds.',
    241,
    () =>
      plot('Time from 80 °C (s)', 'Temperature (°C)', [0, 40, 80], [80, 100, 120], () => (
        <>
          {line('M70 178L360 41', blue, 3)}
          {label(155, 71, '30 °C/min', blue)}
          {dot(215, 109.5)}
        </>
      )),
  ),
  'two-signals': drawing(
    'Line up the two temperature scales',
    'First synthetic N-04 heating. At 100 °C the extra heat flow reaches 6 mW. The balance still reads 10 mg throughout this interval, so the change is zero.',
    267,
    () => (
      <>
        {line('M211 38V103M211 142V204', grey, 1.5, '4 5')}
        {pairedHeat(0)}
        {pairedHeat(1)}
        {repeat(3, (j) => label(57 + 154 * j, 227, 80 + 20 * j))}
        {label(211, 255, 'Temperature (°C)')}
      </>
    ),
  ),
  'twin-pans': drawing(
    'Compare heat entering two pans',
    'Schematic with absorption positive. Suppose the N-04 sample side needs 8 mW while the reference needs 2 mW. The extra input is 8 − 2 = +6 mW.',
    221,
    () =>
      pair((i) => (
        <>
          {label(0, 23, i ? 'Reference' : 'N-04')}
          {line('M-71 50L-55 89H55L71 50', grey, 4)}
          {!i && plate(-42, 65, 84, 21, teal, 0.5)}
          {arrow(0, 179, 0, i ? 159 : 99)}
          {label(48, 149, i ? '2 mW' : '8 mW', warm)}
          {line('M-74 181H74', warm, 3)}
          {label(0, 209, 'Heater')}
        </>
      )),
  ),
  'step-peak': drawing(
    'Check whether the trace returns',
    'Illustrative signals on the same time axis. The dashed step increases the baseline by 2 mW. The solid pulse rises by 6 mW and returns to its starting level.',
    241,
    () =>
      plot('Time (s)', 'Extra heat flow (mW)', [0, 40, 80], [0, 2, 4, 6], (x, y) => (
        <>
          {line('M70 178H168C209 178 201 132.33 239 ' + y(2) + 'H360', teal, 3, '5 4')}
          {line('M70 178L215 41L360 178', blue, 3)}
          {label(126, 66, 'Peak', blue)}
          {label(319, 115, 'Step', teal)}
        </>
      )),
  ),
  'thermal-area': drawing(
    'Replace each slope by its average height',
    'N-04 heats from 80 to 120 °C in two 40 s intervals. Each rectangle represents 3 mW × 40 s = 120 mJ. Together they give 240 mJ. Divide by 10 mg to get 24 J/g.',
    244,
    () =>
      plot('Time since 80 °C (s)', 'Corrected heat flow (mW)', [0, 40, 80], [0, 3, 6], (x, y) => (
        <>
          {repeat(2, (i) => plate(x(i * 40), y(3), 145, 68.5, i ? teal : blue, 0.23))}
          {line('M70 178L215 41L360 178', warm, 3)}
          {label(156, 154, '120 mJ')}
          {label(266, 154, '120 mJ')}
        </>
      )),
  ),
  'mass-steps': drawing(
    'Find the largest drop between readings',
    'In the first N-04 scan the steepest interval is 160 to 180 °C. The loss is 9.8 − 8.8 = 1.0 mg in 40 s. The average rate of loss is 0.025 mg/s.',
    240,
    () =>
      plot('Temperature (°C)', 'Mass remaining (mg)', [140, 160, 180, 200], [8, 8.8, 9.8, 10.5], (x, y) => (
        <>
          {line(
            'M' +
              scan.rows
                .slice(6, 10)
                .map((r) => x(r.tempC) + ' ' + y(r.massMg))
                .join('L'),
            blue,
            3,
          )}
          {line('M' + x(160) + ' ' + y(9.8) + 'L' + x(180) + ' ' + y(8.8), warm, 4)}
          {repeat(4, (i) => dot(x(140 + i * 20), y(scan.rows[6 + i].massMg)))}
          {label(109, 53, '10 mg')}
          {label(310, 96, '1 mg lost', warm)}
          {label(335, 143, '8.2 mg')}
        </>
      )),
  ),
  'residue-pair': drawing(
    'Reset the starting mass for the repeat',
    'Synthetic N-04 readings. The residue is 8.2 ÷ 10 = 82% of the starting mass. The first run lost 18%. On reheating the same 8.2 mg remains throughout.',
    228,
    () =>
      pair((i) => (
        <>
          {label(0, 23, i ? 'Start of repeat' : 'First start')}
          {plate(-57, 117, 114, 18, grey, 0.35)}
          {line('M-72 104L-61 117H61L72 104', grey, 2.5)}
          {plate(-49, i ? 51.4 : 37, 98, i ? 65.6 : 80, teal, 0.32)}
          {line('M-35 135V154H35V135')}
          {plate(-69, 154, 138, 48, grey)}
          {label(0, 184, i ? '8.2 mg' : '10.0 mg')}
        </>
      )),
  ),
};
