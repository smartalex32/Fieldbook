import SignalDepths from './SignalDepths.jsx';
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
  repeat,
  plot,
  pair,
  trace,
  label,
  drawing,
  bars,
} from './parts.jsx';
import {
  energyBin,
  filmSpectrum,
  phasePattern,
  thermalScan,
  braggAngle,
  gaussian,
} from '../labs/models.js';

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
      {label(302, 20, 'Detector', teal)}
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
    'Synthetic traces on separate horizontal scales. A powder line at 44.67° measures a scattering angle. The film peak at 1580 inverse centimetres measures a change in light energy. Heights are relative to each maximum. The illustrative widths at half height are 0.40° and 10 cm⁻¹.',
    235,
    () =>
      pair((i) => (
        <>
          {label(0, 25, i ? 'Film N-04' : 'Powder A')}
          {line('M-73 55V155H78')}
          {line(
            trace(100, (t) => [-73 + 151 * t, 155 - 89 * gaussian((t - 0.5) * 8, 1)]),
            i ? teal : blue,
            3,
          )}
          {label(-85, 71, 1)}
          {label(-85, 160, 0)}
          {label(-76, 48, 'Relative signal', ink, 'start', 15)}
          {repeat(3, (j) => (
            <>
              {line('M' + (-73 + j * 75.5) + ' 155v5')}
              {label(
                -73 + j * 75.5,
                183,
                i ? 1540 + j * 40 : (43.07 + j * 1.6).toFixed(2),
                grey,
                'middle',
                14,
              )}
            </>
          ))}
          {label(2, 207, i ? 'Shift (cm⁻¹)' : 'Angle (°)')}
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
  'wave-sum': drawing(
    'Add the two arriving waves',
    'Choose a wavelength of 0.20 nm just for this picture. An extra 0.20 nm brings crest to crest. At 0.10 nm a crest meets a trough. Equal waves then cancel. The powder scan uses a different wavelength.',
    356,
    () =>
      repeat(2, (i) => (
        <g transform={'translate(0 ' + i * 175 + ')'}>
          {label(200, 22, i ? 'Half a wave extra · 0.10 nm' : 'One wave extra · 0.20 nm')}
          {repeat(3, (j) => {
            const y = 50 + 39 * j,
              color = [blue, teal, warm][j];
            return (
              <>
                {label(18, y + 5, ['Top', 'Lower', 'Sum'][j], color, 'start')}
                {line('M85 ' + y + 'H377', grey, 1, '3 4')}
                {line(
                  trace(150, (t) => [
                    85 + t * 292,
                    y - 15 * Math.sin(6 * Math.PI * t) * [1, i ? -1 : 1, i ? 0 : 2][j],
                  ]),
                  color,
                  2.6,
                )}
              </>
            );
          })}
        </g>
      )),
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
        {line('M140 336A48 48 0 0 0 136.4 317.8', warm)}
        {label(201, 329, '22.335°', warm)}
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
          {line('M114 72L' + x(-0.5) + ' ' + y(0.5), teal, 1.5)}
          {line('M316 72L' + x(0.2) + ' ' + y(0.5), blue, 1.5)}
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
  'bond-motion': drawing(
    'Two stretches of carbon dioxide',
    'The arrows show one instant of each vibration. In the symmetric stretch the oxygen atoms move apart together. In the asymmetric stretch the carbon moves against both oxygens. This example explains the rule and makes no claim about the film.',
    288,
    () =>
      repeat(2, (i) => (
        <g transform={'translate(0 ' + i * 142 + ')'}>
          {label(200, 24, i ? 'Asymmetric · infrared' : 'Symmetric · Raman')}
          {line('M125 82H180M220 82H275M125 90H180M220 90H275', grey, 3)}
          {repeat(3, (j) => {
            const x = 105 + j * 95;
            return (
              <>
                {dot(x, 86, 20, j === 1 ? blue : teal, c.plot)}
                {label(x, 92, j === 1 ? 'C' : 'O')}
                {i || j !== 1 ? arrow(x, 51, x + (i ? (j === 1 ? -52 : 25) : j ? 36 : -36), 51) : null}
              </>
            );
          })}
          {label(200, 131, i ? 'One lengthens, one shortens' : 'Both bonds lengthen')}
        </g>
      )),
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
    'Schematic section of E-17-A. The interaction volume crosses the boundary. Its thin surface strip and upper band mark the electron signals seen earlier. X-rays can escape from deeper. Depths are schematic. Tin and copper can both emit X-rays that reach the detector from this one beam position.',
    239,
    () => (
      <>
        {plate(19, 92, 362, 57, teal, 0.22)}
        {plate(19, 149, 362, 65, warm, 0.17)}
        <SignalDepths x={169} y={92} />
        {arrow(169, 28, 169, 92, blue)}
        {label(125, 25, 'Beam')}
        {plate(292, 33, 70, 21, grey, 0.3)}
        {label(325, 23, 'Detector')}
        {arrow(183, 120, 304, 55, teal)}
        {arrow(170, 163, 341, 55, warm)}
        {label(70, 124, 'Tin-rich')}
        {label(70, 187, 'Copper')}
      </>
    ),
  ),
  'element-lines': drawing(
    'Read the energies from E-17-A',
    'Selected copper and tin lines above a sloping background. The energies are rounded reference values. The widths, heights and background are illustrative.',
    244,
    () =>
      plot('X-ray energy (keV)', 'Relative signal', [0, 2, 4, 6, 8, 10], [0, 0.5, 1], (x, y) => {
        const peaks = [
          ['Cu', 0.93, 0.48],
          ['Sn', 3.44, 0.67],
          ['Cu', 8.05, 0.82],
        ];
        const base = (v) => 0.18 - 0.012 * v;
        return (
          <>
            {line(
              trace(500, (t) => [
                x(t * 10),
                y(peaks.reduce((s, [, e, a]) => s + a * gaussian(10 * t - e, 0.2), base(10 * t))),
              ]),
              blue,
              2.6,
            )}
            {line('M70 ' + y(base(0)) + 'L360 ' + y(base(10)), grey, 1.6, '4 4')}
            {repeat(3, (i) => {
              const [name, e, a] = peaks[i];
              return label(Math.max(111, x(e)), i === 2 ? 31 : y(base(e) + a) - 10, name + ' ' + e, blue);
            })}
            {label(242, 144, 'Background', grey)}
          </>
        );
      }),
  ),
  'overlap-count': drawing(
    'What the detector records',
    'The outline encloses the total in each synthetic bin. In bin 3, line A gives 30 counts, B gives 20 and the background gives 10. The observed 60 cannot tell you that split.',
    270,
    () => (
      <>
        {plot(
          'Energy bin (number)',
          'Counts in each bin',
          [1, 2, 3, 4, 5],
          [0, 20, 40, 60],
          (x, y) =>
            repeat(5, (i) => {
              const { a, b, background, total } = energyBin(i + 1),
                left = x(i + 1) - 15;
              return (
                <>
                  {plate(left, y(background), 30, y(0) - y(background), grey, 0.5)}
                  {plate(left, y(background + a), 30, y(background) - y(background + a), blue, 0.6)}
                  {plate(left, y(total), 30, y(background + a) - y(total), teal, 0.65)}
                  {plate(left, y(total), 30, y(0) - y(total), ink, 0)}
                </>
              );
            }),
          [0.5, 5.5],
        )}
        {label(72, 257, 'A', blue)}
        {label(154, 257, 'B', teal)}
        {label(293, 257, 'Background', grey)}
      </>
    ),
  ),
  'joint-cut': drawing(
    'Three ways to find copper and tin together',
    'The dashed footprint samples both elements in each section. Only the compound shows a new repeating arrangement here. The pattern illustrates order without specifying a chemical formula.',
    236,
    () => (
      <>
        {repeat(3, (i) => (
          <g transform={'translate(' + (71 + 129 * i) + ' 0)'}>
            {label(0, 24, ['Mixture', 'Layers', 'Compound'][i])}
            {arrow(0, 34, 0, 65, blue)}
            {plate(-56, 66, 112, 123, grey, 0.08)}
            {repeat(30, (j) =>
              dot(
                -40 + (j % 5) * 20,
                78 + Math.floor(j / 5) * 20,
                6,
                (i === 0 ? '101000111001110001001110001101'[j] === '1' : i === 1 ? j < 15 : j % 2)
                  ? teal
                  : warm,
              ),
            )}
            {line('M-31 68V187H31V68Z', blue, 2, '4 4')}
          </g>
        ))}
        {dot(106, 216, 6, warm)}
        {label(151, 222, 'Copper', warm)}
        {dot(240, 216, 6, teal)}
        {label(274, 222, 'Tin', teal)}
      </>
    ),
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
  'ramp-hold': drawing(
    'Stop the ramp and hold the temperature',
    'In this separate illustrative programme the temperature starts at 80 °C, rises by 40 °C in 80 seconds and stays at 120 °C for 40 seconds. N-04 continues heating instead.',
    241,
    () =>
      plot('Elapsed time (s)', 'Temperature (°C)', [0, 40, 80, 120], [80, 100, 120, 130], (x, y) => (
        <>
          {line('M70 178L' + x(80) + ' ' + y(120), blue, 3)}
          {line('M' + x(80) + ' ' + y(120) + 'H360', teal, 3)}
          {dot(70, 178)}
          {dot(x(80), y(120), 4, teal)}
          {label(99, 143, 'Start')}
          {label(149, 61, 'Ramp · 30 °C/min', blue)}
          {label(310, 61, 'Hold', teal)}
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
          {line('M78 76L92 91', grey, 1.5)}
          {label(108, 110, '10 mg')}
          {label(310, 96, '1 mg lost', warm)}
          {label(332, 125, '8.2 mg')}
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
