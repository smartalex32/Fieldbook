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
  span,
  repeat,
  plot,
  pair,
  label,
  drawing,
} from './parts.jsx';
import { filmBand } from '../labs/models.js';
import { referenceLoadKn, retentionGate } from '../content/composite-case.js';

export function uncertainty({ reading, calibration, combined, centre, low, high }) {
  const y = 155 - 600 * calibration;
  const pos = (v) => 200 + 600 * (v - centre);
  return (
    <>
      {line('M92 155H164', blue, 5)}
      {line('M164 155V' + y, teal, 4)}
      {line('M92 155L164 ' + y, warm, 3, '6 4')}
      {calibration >= 0.02 && line('M154 155v-10h10', grey, 1.4)}
      {dot(164, y, 4, teal)}
      {label(115, 26, 'Film F-03', ink)}
      {label(128, 180, 'Reading ' + reading + ' µm', blue)}
      {label(184, 72, 'Calibration', teal, 'start')}
      {label(184, 94, calibration.toFixed(2) + ' µm', teal, 'start')}
      {label(184, 121, 'Combined', warm, 'start')}
      {label(184, 143, combined.toFixed(3) + ' µm', warm, 'start')}
      {plate(pos(low), 214, pos(high) - pos(low), 24, warm, 0.27)}
      {line('M32 226H368')}
      {line('M200 205V246', ink, 3)}
      {[3.93, centre, 4.43].map((v) => (
        <g key={v}>
          {line('M' + pos(v) + ' 227v17')}
          {label(pos(v), 265, v)}
        </g>
      ))}
      {label(200, 293, 'Corrected thickness (µm)')}
    </>
  );
}
function fixture(i) {
  return (
    <>
      {label(0, 23, i ? 'C-18 · Sound' : 'C-17 · Returned')}
      {plate(-69, 44, 138, 13, grey, 0.45)}
      {plate(-69, 139, 138, 13, grey, 0.45)}
      {plate(-38, 57, 76, 82, blue)}
      {repeat(6, (j) => line('M' + (-26 + 10 * j) + ' 59v78', blue, 1.3))}
      {arrow(0, 28, 0, 44)}
      {arrow(0, 170, 0, 152)}
      {label(0, 196, i ? '320 kN' : 'At least 288 kN')}
    </>
  );
}
function section(i) {
  return (
    <>
      {label(0, 23, i ? 'Tilted by 60°' : 'Square cut')}
      {line('M-57 44H57M-57 96H57', grey, 3)}
      {line(i ? 'M-45 44L45 96' : 'M0 44V96', warm, 4)}
      <ellipse
        cx="0"
        cy="151"
        rx={i ? 52 : 26}
        ry="26"
        stroke={warm}
        fill={warm}
        fillOpacity=".2"
        strokeWidth="2"
      />
      {span(i ? -52 : -26, i ? 52 : 26, 211, i ? '2d' : 'd')}
    </>
  );
}
const hits = [[9, 10], [15, 23, 24], [32], [3, 11, 12, 22], [19, 34]];
export default {
  'load-threshold': drawing(
    'Set the minimum before the test',
    'Schematic of matching compression fixtures. For this exercise, ' +
      retentionGate +
      '% of ' +
      referenceLoadKn +
      ' kN gives a minimum of ' +
      (referenceLoadKn * retentionGate) / 100 +
      ' kN. The returned plate still needs testing.',
    260,
    () => (
      <>
        {pair(fixture)}
        {plate(40, 222, 320, 14, grey)}
        {plate(40, 222, 288, 14, teal, 0.5)}
        {line('M328 211V245', warm, 3)}
        {label(40, 255, '0')}
        {label(215, 255, '90% of the reference')}
      </>
    ),
  ),
  'scale-ladder': drawing(
    'From plate thickness to film height',
    'Two schematic sections with different magnifications. The plate thickness is 25 million nanometres. Divide by the 0.8 nm step to get a ratio of about 31 million.',
    202,
    () =>
      pair((i) => (
        <>
          {label(0, 25, i ? 'N-04 · Film' : 'C-17 · Plate')}
          {i ? (
            <>
              {plate(-78, 119, 156, 35, grey)}
              {plate(0, 72, 78, 47, teal)}
              {line('M-42 72H0M-33 72V119M-39 119H-27', warm, 2.5)}
            </>
          ) : (
            <>
              {repeat(7, (j) => plate(-72, 42 + j * 16, 125, 16, j % 2 ? blue : grey))}
              {line('M60 42H76M68 42V154M60 154H76', warm, 2.5)}
            </>
          )}
          {label(0, 184, i ? 'Step 0.8 nm' : 'Thickness 25 mm')}
        </>
      )),
  ),
  'specimens-and-controls': drawing(
    'Trace both pieces to board E-17',
    'Schematic plan. The notch fixes the orientation. Photograph the intact board before cutting. Section the suspect joint E-17-A and unaffected joint E-17-B along the dashed lines. Keep a second suspect joint intact.',
    236,
    () => (
      <>
        {line('M35 49H66L76 62L86 49H365V171H35Z', teal, 2, undefined, c.surfaceMuted)}
        {label(74, 32, 'Notch')}
        {label(203, 32, 'Sections')}
        {label(319, 32, 'E-17')}
        {line('M113 155H86V184', ink, 1.5)}
        {dot(147, 155, 10, warm, 'none')}
        {line('M113 155H136')}
        {label(86, 189, 'Kept intact')}
        {pair(
          (i) => (
            <>
              {repeat(4, (j) => (
                <>
                  {line('M-49 ' + (71 + j * 25) + 'h46l16 9h30', teal, 3)}
                  {dot(45, 80 + j * 25, 6, grey, c.plot)}
                </>
              ))}
              {dot(45, 105, 13, i ? blue : warm, 'none')}
              {line('M21 105H69', warm, 2.4, '5 4')}
              {label(0, 220, i ? 'E-17-B · Unaffected' : 'E-17-A · Suspect')}
            </>
          ),
          178,
        )}
      </>
    ),
  ),
  'control-pair': drawing(
    'Could the resin supply the signal?',
    'Schematic sections. Of the two records, one is the joint and one is the resin blank. A signal in both leaves the resin as a possible source.',
    205,
    () =>
      pair((i) => (
        <>
          {label(0, 24, i ? 'Resin blank' : 'E-17-A')}
          {plate(-79, 53, 158, 111, teal)}
          {!i && (
            <>
              {plate(-79, 130, 158, 25, grey, 0.44)}
              {line('M-55 130Q-15 129 -15 91H15Q15 129 55 130Z', warm, 2, null, c.surfaceMuted)}
              {plate(-15, 53, 30, 38)}
            </>
          )}
          {arrow(51, 35, 51, 93, blue)}
          {dot(51, 100, 5, blue)}
          {label(0, 191, i ? 'Resin only' : 'Joint in resin')}
        </>
      )),
  ),
  'sample-map': drawing(
    'Change pieces as well as positions',
    'Synthetic sampling plan. Each outline is a film and each dot a reading. Three lots × two films × two positions give 12 readings. Twelve repeats at one spot would miss differences between lots.',
    230,
    () => (
      <>
        {repeat(3, (i) => (
          <g transform={'translate(' + (78 + 122 * i) + ' 0)'}>
            {label(0, 24, 'Lot ' + (i + 1))}
            {repeat(2, (j) => (
              <g transform={'translate(0 ' + (40 + j * 75) + ')'}>
                {plate(-48, 0, 96, 56, i === 1 ? teal : blue)}
                {dot(-32, 12, 5, warm)}
                {dot(0, 28, 5, blue)}
              </g>
            ))}
          </g>
        ))}
        {label(200, 208, 'One edge and one centre on each film')}
      </>
    ),
  ),
  'bias-scatter': drawing(
    'Does the group miss the reference?',
    'Illustrative readings on a 4.00 µm standard. The tight group averages 4.10 µm, a bias of +0.10 µm. The more scattered group averages 4.00 µm.',
    238,
    () => {
      const x = (value) => 200 + 740 * (value - 4);
      return (
        <>
          {label(200, 23, 'Readings on one standard')}
          {line('M52 178H348')}
          {[3.8, 3.9, 4, 4.1, 4.2].map((v) => (
            <g key={v}>
              {line('M' + x(v) + ' 177v6')}
              {label(x(v), 202, v)}
            </g>
          ))}
          {label(200, 226, 'Thickness (µm)')}
          {line('M' + x(4) + ' 39V178', grey, 2, '4 4')}
          {label(x(4), 48, 'Reference')}
          {repeat(2, (i) => (
            <>
              {label(55, i ? 124 : 84, i ? 'Spread out' : 'Biased', ink, 'start')}
              {repeat(5, (j) =>
                dot(x(i ? 4 + (j - 2) * 0.075 : 4.1 + (j - 2) * 0.018), i ? 153 : 80, 4.5, i ? teal : warm),
              )}
            </>
          ))}
        </>
      );
    },
  ),
  'resolution-pair': drawing(
    'Can you separate two points?',
    'The same two points form one patch in the first view. Enlarging that image doubles the blur too. Only the last view resolves the gap at the larger scale.',
    172,
    () =>
      repeat(3, (i) => (
        <g transform={'translate(' + (72 + i * 128) + ' 0)'}>
          {label(0, 25, ['Blurred', '2 × zoom', 'Finer detail'][i])}
          {plate(-58, 38, 116, 90, grey, 0.08)}
          {repeat(2, (j) =>
            repeat(18, (k) => (
              <circle
                cx={(j ? 1 : -1) * (i ? 16 : 8)}
                cy={83}
                r={(k + 1) * [1.1, 2.2, 0.58][i]}
                fill={blue}
                opacity={i === 2 ? 0.18 : 0.05}
              />
            )),
          )}
          {label(0, 154, i === 2 ? 'Two spots' : 'One patch')}
        </g>
      )),
  ),
  'error-legs': drawing(
    'Two contributions to one band',
    'A right triangle shows how independent contributions combine. The diagonal is √(0.12² + 0.05²) = 0.13 µm. The band runs from 4.05 to 4.31 µm.',
    304,
    () => uncertainty(filmBand(0.05)),
  ),
  'scale-zoom': drawing(
    'A longer bar can mean the same distance',
    'Schematic views of E-17-A. The 60 µm bar covers a quarter of the 240 µm field. Double the magnification and the same bar takes half the width of the cropped view.',
    215,
    () =>
      pair((i) => (
        <>
          {label(0, 25, i ? '2 × zoom' : 'Full field')}
          {plate(-80, 43, 160, 105, grey)}
          {dot(0, 95, i ? 40 : 20, blue, c.surfaceMuted)}
          {span(-80, i ? 0 : -40, 178, '60 µm')}
          {label(0, 205, i ? '120 µm wide' : '240 µm wide')}
        </>
      )),
  ),
  'signal-source': drawing(
    'One ridge under two lights',
    'Schematic section through the same ridge. Light from straight above leaves no shadow. Light from the left puts a shadow to the right. The material has stayed the same.',
    203,
    () =>
      pair((i) => (
        <>
          {label(0, 24, i ? 'Side light' : 'Top light')}
          {line('M-78 136H-20L0 91L20 136H78V162H-78Z', grey, 2, null, c.surfaceMuted)}
          {repeat(3, (j) => arrow((j - 1) * 32 - (i ? 47 : 0), 49, (j - 1) * 32, 85, warm, 2.5))}
          {i && line('M20 135H59', ink, 6)}
          {label(0, 190, i ? 'Long shadow' : 'No shadow')}
        </>
      )),
  ),
  'section-cut': drawing(
    'One round fibre, two outlines',
    'Schematic slices through a cylinder of diameter d. Tilt the cutting plane 60° away from a square cut. The longer diameter is d ÷ cos 60° = 2d. The fibre itself is unchanged.',
    225,
    () => pair(section),
  ),
  'point-mask': drawing(
    'Count the centres inside openings',
    'Synthetic example with five fields of 40 centres each. In F2 one opening misses every centre and two others catch three centres between them. The five tallies below show 12 hatched hits in all. The estimated section fraction is 12 ÷ 200 = 6%. The lab uses different fields.',
    432,
    () => (
      <>
        <g transform="translate(60 16)">
          {plate(0, 0, 125, 200, grey, 0.08)}
          {line(
            'M2 81L15 75L26 90L11 99L3 96Z M79 107L89 97L119 102L122 120L92 123L77 118Z M41 49L52 41L59 48L55 57L44 56Z',
            ink,
            1,
            null,
            ink,
          )}
          {repeat(4, (i) => line('M' + (25 + i * 25) + ' 0v200', grey, 1))}
          {repeat(7, (i) => line('M0 ' + (25 + i * 25) + 'h125', grey, 1))}
          {repeat(40, (i) =>
            dot(
              12.5 + (i % 5) * 25,
              12.5 + Math.floor(i / 5) * 25,
              hits[1].includes(i) ? 4 : 1.5,
              hits[1].includes(i) ? warm : grey,
            ),
          )}
          {line('M59 49H138M25 88H138M122 112L138 129', warm, 1.6)}
          {label(150, 18, 'Field F2', ink, 'start')}
          {['Missed', 'One hit', 'Two hits'].map((name, i) => (
            <g key={name}>{label(150, 54 + 40 * i, name, warm, 'start')}</g>
          ))}
        </g>
        <g transform="translate(0 230)">
          {repeat(5, (i) => (
            <g transform={'translate(' + (13 + 76 * i) + ' 38)'}>
              {label(34, -13, 'F' + (i + 1))}
              {plate(0, 0, 68, 110, grey, 0.06)}
              {repeat(40, (j) => (
                <g transform={'translate(' + (8 + (j % 5) * 13) + ' ' + (9 + Math.floor(j / 5) * 13) + ')'}>
                  {hits[i].includes(j) ? (
                    <>
                      {dot(0, 0, 5, warm, c.plot)}
                      {line('M-3 3L3 -3M-4 0L0 -4M0 4L4 0', warm, 1.6)}
                    </>
                  ) : (
                    dot(0, 0, 1.1, grey)
                  )}
                </g>
              ))}
              {label(34, 140, hits[i].length === 1 ? '1 hit' : hits[i].length + ' hits')}
            </g>
          ))}
        </g>
      </>
    ),
  ),
  'escape-section': drawing(
    'Two signals from one beam position',
    'Schematic section of E-17-A. Secondary electrons escape near the surface. Backscattered electrons can return from a wider region. The upper band shows where many backscattered electrons originate. X-rays can emerge from deeper in the interaction volume. Depths are schematic.',
    237,
    () => (
      <>
        {plate(27, 129, 346, 89, grey)}
        <SignalDepths x={200} y={129} />
        {arrow(200, 39, 200, 125)}
        {plate(46, 69, 50, 16, teal, 0.4)}
        {plate(284, 50, 56, 16, blue, 0.4)}
        {arrow(194, 132, 85, 87, teal)}
        {arrow(212, 151, 302, 67, blue)}
        {label(200, 26, 'Beam')}
        {label(72, 56, 'Secondary', teal)}
        {label(315, 37, 'Backscattered', blue)}
        {label(94, 192, 'E-17-A')}
        {line('M230 192L264 183')}
        {label(314, 173, 'Interaction')}
        {label(314, 194, 'volume')}
      </>
    ),
  ),
  'registered-patch': drawing(
    'Keep both landmarks in place',
    'Schematic views of the same 240 µm field in E-17-A. Ridge R1 is 36 µm across locally, or 15% of the field. Patch P1 spans 60 µm, or 25%. Only their contrast changes.',
    215,
    () =>
      pair((i) => (
        <>
          {label(0, 25, i ? 'Backscattered' : 'Secondary')}
          {plate(-80, 46, 160, 105, grey, 0.09)}
          {line('M-66 134L-42 58L-18 64L-42 140Z', i ? grey : teal, i ? 1.6 : 4)}
          <ellipse
            cx="35"
            cy="95"
            rx="20"
            ry="16"
            stroke={i ? blue : grey}
            fill={blue}
            fillOpacity={i ? 0.5 : 0.08}
            strokeWidth="2"
            strokeDasharray="4 3"
          />
          {label(-42, 107, 'R1')}
          {label(35, 100, 'P1')}
          {span(-80, -40, 181, '60 µm')}
          {label(16, 206, 'E-17-A')}
        </>
      )),
  ),
  'transmission-and-force-microscopy': drawing(
    'A path through the film and a path over it',
    'Schematic views of N-04. Two objects along the same electron path give one projected spot. The dashed line follows the tip point. Its side catches the step early, adding apparent width.',
    224,
    () =>
      pair((i) => (
        <>
          {label(0, 24, i ? 'Surface tip' : 'Transmission')}
          {i ? (
            <>
              {line('M-78 143H-15V110H78V190H-78Z', blue, 2, null, c.surfaceMuted)}
              {line('M-41 65H65V75H35L20 110L5 75H-41Z', grey, 2, null, c.surfaceMuted)}
              {line('M-78 143H-29.14L-15 110H20', teal, 3, '5 3')}
              {line('M-29.14 148V160M-15 148V160M-29.14 154H-15', warm)}
              {label(0, 176, 'Extra width from tip', warm, 'middle', 15)}
            </>
          ) : (
            <>
              {plate(-73, 75, 146, 78, teal)}
              {dot(0, 96, 11, grey)}
              {dot(0, 129, 11, grey)}
              {arrow(0, 38, 0, 174)}
              {line('M-70 182H70', grey, 4)}
              {dot(0, 182, 7, warm)}
            </>
          )}
          {label(0, 211, i ? 'Recorded height' : 'One spot')}
        </>
      )),
  ),
  'terrace-step': drawing(
    'Read neighbouring flat regions',
    'N-04 schematic profile. Subtract the mean support height of 0.4 nm from the mean terrace height of 1.2 nm. The step is 0.8 nm. A common zero offset cancels.',
    218,
    () => (
      <>
        {line('M63 42V176H362')}
        {line('M64 138h124v-76h174', blue, 3)}
        {label(200, 23, 'N-04 · Height (nm)')}
        {label(36, 67, '1.2')}
        {label(36, 143, '0.4')}
        {label(36, 181, '0')}
        {line('M64 62H188M188 138H362', grey, 1.5, '5 5')}
        {label(128, 121, 'Support')}
        {label(275, 49, 'Terrace')}
        {line('M224 62V138M218 62H230M218 138H230', warm, 3)}
        {label(286, 106, '0.8 nm', warm)}
        {label(206, 204, 'Position across the step')}
      </>
    ),
  ),
};
