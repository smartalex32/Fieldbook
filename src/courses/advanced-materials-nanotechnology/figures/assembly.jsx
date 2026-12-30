import React from 'react';
import { arrow, bar, blue, c, dot, guide, ink, label, path, repeat, teal, warm } from './parts.jsx';

function Cell() {
  return (
    <>
      {label(200, 25, 'Discharge · electrons through load')}
      {path('M45 161V61H162l9 -10 13 20 13 -20 13 20 13 -20 13 10H360V161', ink, 2)}
      {arrow(72, 61, 133, 61)}
      {arrow(269, 61, 331, 61)}
      {bar(38, 136, 15, 164, ink)}
      {bar(53, 136, 273, 164, blue, 0.08)}
      {bar(314, 136, 40, 164, warm, 0.5)}
      {bar(354, 136, 12, 164, ink)}
      {label(103, 104, 'Collector')}
      {path('M88 110L51 137')}
      {label(261, 104, 'Electrolyte', blue)}
      {path('M261 110V147', blue)}
      {bar(53, 136, 112, 164, teal, 0.38)}
      {path(
        'M51 190H109V246H51M109 190L79 162M109 190L139 162M109 190L79 218M109 246L139 218M109 246L79 274M109 246L139 274',
        ink,
        5,
      )}
      {repeat(6, (i) => (
        <g transform={'translate(' + (79 + 60 * (i % 2)) + ' ' + (162 + Math.floor(i / 2) * 56) + ')'}>
          {dot(0, 0, teal, 23, c.plot)}
          {dot(0, 0, teal, 18)}
        </g>
      ))}
      {repeat(2, (i) => (
        <>
          {arrow(180, 181 + i * 80, 309, 181 + i * 80, blue)}
          {dot(226, 181 + i * 80, blue, 11, c.plot)}
          {label(226, 187 + i * 80, '+', blue)}
        </>
      ))}
      {label(241, 226, 'Lithium ions', blue)}
      {path('M79 296L63 318', teal)}
      {label(65, 339, 'Surface layer', teal)}
      {path('M155 290L180 318')}
      {label(183, 339, 'Particle')}
      {label(320, 339, 'Other electrode')}
      {path('M334 300V318')}
      {bar(31, 365, 18, 12, teal, 0.38)}
      {label(88, 378, 'Binder')}
      {path('M156 371H189', ink, 5)}
      {label(277, 378, 'Conducting additive')}
    </>
  );
}
function Corrosion() {
  return repeat(2, (i) => (
    <g transform={'translate(0 ' + i * 196 + ')'}>
      {label(200, 25, i ? 'Insulated joint · circuit open' : 'Touching · circuit complete')}
      {bar(31, 39, 338, 56, blue, 0.22)}
      {label(200, 79, 'Salt water', blue)}
      {!i && (
        <>
          {arrow(139, 72, 58, 72, blue)}
          {arrow(262, 72, 340, 72, blue)}
          {label(90, 58, '− ions', blue)}
          {label(309, 58, '+ ions', blue)}
        </>
      )}
      {bar(31, 95, i ? 159 : 169, 76, warm, 0.22)}
      {bar(i ? 210 : 200, 95, i ? 159 : 169, 76, teal, 0.24)}
      {label(123, 129, 'Aluminium')}
      {label(286, 129, 'Carbon composite')}
      {i ? (
        <>
          {bar(190, 95, 20, 76, ink)}
          {label(200, 187, 'Insulator')}
          {label(294, 152, 'No electron flow')}
        </>
      ) : (
        <>
          {path('M55 95l9 12 12 -12 13 9 10 -9', warm, 4)}
          {path('M64 108L49 119V163L64 174', warm, 1.6)}
          {label(87, 190, 'Corrosion', warm)}
          {arrow(90, 146, 310, 146, ink)}
          {label(199, 166, 'Electrons')}
        </>
      )}
    </g>
  ));
}
function Separate() {
  return repeat(2, (i) => (
    <g transform={'translate(' + (i * 196 + 2) + ' 0)'}>
      {label(98, 27, i ? 'Undo screws' : 'Bonded joint')}
      {arrow(98, 110, 98, 48, ink)}
      {bar(31, 113, 135, 16, blue)}
      {label(98, 151, 'Glass', blue)}
      {repeat(2, (j) => (
        <g transform={'translate(' + (19 + j * 123) + ' 0)'}>
          {bar(0, i ? 214 : 139, 36, 35, teal)}
          {i ? (
            <>
              {path('M26 51V99M16 51H36', ink, 4)}
              {guide('M26 104V215')}
            </>
          ) : (
            bar(12, 129, 12, 10, warm)
          )}
        </g>
      ))}
      {label(98, i ? 236 : 193, 'Frame', teal)}
      {label(98, 283, i ? 'Frame stays' : 'Both lift')}
    </g>
  ));
}
function Form() {
  return (
    <>
      {repeat(3, (i) => (
        <g transform={'translate(' + (i * 131 + 3) + ' 0)'}>
          {label(66, 26, ['Loose', 'Cured', 'Cut'][i])}
          {i > 0 && bar(18, 84, 96, 83, teal, 0.23)}
          {repeat(15, (j) => dot(28 + (j % 5) * 19, 98 + Math.floor(j / 5) * 24 + 6 * Math.sin(j), blue, 4))}
          {i === 2 && (
            <>
              {path('M34 48L74 101L87 84L57 48Z', ink, 2, undefined, ink)}
              {repeat(6, (j) => dot(85 + (j % 3) * 12, 43 + 30 * Math.sin(j * 2) ** 2, warm, 3))}
            </>
          )}
          {label(66, 196, ['Powder', 'In polymer', 'Dust released'][i])}
        </g>
      ))}
    </>
  );
}
export default {
  'cell-section': [
    400,
    Cell,
    'Where do electrons and ions travel?',
    'During discharge lithium ions travel through the electrolyte. Electrons leave active particles through a conducting network, enter the metal collector and pass through the external load to the other electrode. The thin rings represent surface layers.',
  ],
  galvanic: [
    403,
    Corrosion,
    'Break the electrical contact',
    'Electrons flow from aluminium into carbon. Ions move through the salt water to complete the circuit. The insert cuts the electron path and stops this galvanic couple if no other conducting connection remains.',
  ],
  separate: [
    301,
    Separate,
    'Can the window come out alone?',
    'In the bonded example the frame comes out with the glass. Releasing the screws in the second design leaves the frame in place for reuse.',
  ],
  'material-form': [
    220,
    Form,
    'Follow the filler through processing',
    'Loose powder becomes embedded in a solid. Cutting can release dust containing filler and polymer. Assess exposure again when the form changes.',
  ],
};
