// Coordinates use the course figure's 560 × 190 view box. Traces are schematic.
export const lessonTraces = {
  reflection: {
    horizontal: 'Horizontal distance', vertical: 'Height',
    paths: ['M80 65L490 61', 'M80 65L286 147L490 61'],
    labels: [[130, 52, 'Direct'], [285, 124, 'Water reflection'], [475, 45, 'Receiver']],
    points: [[80, 65], [490, 61]],
  },
  'beam-width': {
    horizontal: 'Distance', vertical: 'Height above beam center',
    paths: ['M85 94L455 67M85 94L455 121', 'M85 94L455 37M85 94L455 149'],
    labels: [[402, 88, 'Narrow beam'], [409, 55, 'Elevation fan']],
  },
  blanking: {
    horizontal: 'Time after first transmission', vertical: 'Receive availability',
    paths: ['M75 131H129V79H284V131H331V79H514', 'M249 61V114M367 61V114'],
    labels: [[125, 150, 'Blanked'], [283, 52, 'Next pulse'], [394, 144, 'Late echo']],
    points: [[367, 79]],
  },
  clutter: {
    horizontal: 'Range cell', vertical: 'Representative return power',
    paths: ['M75 123L106 111 138 126 167 114 198 129 229 112 257 127 287 119 318 130 347 111 377 122 406 118 437 129 468 113 505 121',
      'M75 134L106 128 138 137 167 121 198 130 229 119 257 48 287 133 318 138 347 128 377 122 406 72 437 128 468 137 505 129'],
    labels: [[217, 44, 'Rare spike'], [449, 106, 'Background']],
  },
  'clutter-edge': {
    horizontal: 'Range cell', vertical: 'Background power',
    paths: ['M74 132L108 125 141 130 175 118 208 129 243 126 276 62 310 50 344 66 377 53 411 71 446 55 480 63 514 49',
      'M177 108V94H379V108'],
    points: [[249, 124]],
    labels: [[180, 146, 'Low background'], [421, 90, 'High background'], [286, 89, 'Training window']],
  },
  gate: {
    horizontal: 'East residual', vertical: 'North residual',
    points: [[295, 95], [394, 95], [295, 63]],
    ellipses: [[295, 95, 125, 25]],
    labels: [[295, 141, 'Prediction'], [414, 84, 'Eligible'], [351, 50, 'Outside']],
  },
  bias: {
    horizontal: 'Reported range', vertical: 'Repeated observations',
    paths: ['M182 40V149', 'M350 40V149'],
    points: [[342, 69], [360, 82], [347, 101], [365, 114], [352, 132]],
    labels: [[182, 61, 'Surveyed truth'], [400, 56, 'Biased cluster']],
  },
  null: {
    horizontal: 'Angle from broadside', vertical: 'Relative receive response',
    paths: ['M75 142Q206 142 249 88Q298 10 343 77Q379 121 510 146',
      'M75 146Q206 142 242 75Q269 40 292 83Q316 118 332 145Q347 121 367 118Q392 109 510 148'],
    labels: [[246, 57, 'With null'], [364, 63, 'Unconstrained'], [352, 144, 'Null']],
  },
  coverage: {
    horizontal: 'Link budget improvement', vertical: 'Maximum range',
    paths: ['M80 139Q295 115 509 49', 'M80 102H509', 'M80 78H509'],
    labels: [[395, 42, 'Thermal limit'], [160, 97, 'Horizon cap'], [208, 72, 'Required coverage']],
  },
  coasting: {
    horizontal: 'Time', vertical: 'Along-channel position',
    paths: ['M90 129L210 106 335 75', 'M335 75L501 42'],
    points: [[90, 129], [210, 106], [335, 75]],
    labels: [[332, 101, 'Last observation'], [457, 63, 'Prediction']],
  },
  volume: {
    horizontal: 'Range', vertical: 'Vertical slice of beam',
    paths: ['M85 94L506 39M85 94L506 147', 'M376 55V132M432 48V139'],
    points: [[201, 94], [392, 71], [412, 82], [404, 102], [389, 115], [424, 120]],
    labels: [[202, 81, 'Point'], [407, 36, 'Sampled rain']],
  },
  wind: {
    horizontal: 'Horizontal offset', vertical: 'Height',
    paths: ['M258 148V40M258 148L325 40', 'M249 64H394M258 81V64'],
    labels: [[214, 58, 'Vertical'], [350, 54, 'Tilted'], [371, 86, 'Wind along look']],
    points: [[258, 147]],
  },
  'marine-horizon': {
    horizontal: 'Distance from antenna', vertical: 'Height',
    paths: ['M75 134Q296 139 511 166', 'M91 81Q286 90 500 112', 'M500 113V73'],
    points: [[91, 81], [500, 74], [500, 145]],
    labels: [[143, 72, 'Antenna'], [421, 74, 'High reflector'], [440, 145, 'Low reflector']],
  },
  duty: {
    horizontal: 'Time across scan', vertical: 'Relative RF output',
    paths: [
      'M74 80H88V48H101V80H148V48H161V80H208V48H221V80H268V48H281V80H328V48H341V80H388V48H401V80H448V48H461V80H507',
      'M74 137H208V105H221V137H268V105H281V137H507'],
    labels: [[427, 40, 'Transmit'], [368, 126, 'At one direction']],
  },
  'sar-ground': {
    horizontal: 'Horizontal ground distance', vertical: 'Height',
    paths: ['M118 45L306 144M118 45L411 144', 'M277 128L311 110M364 128L397 110'],
    points: [[118, 45], [306, 144], [411, 144]],
    labels: [[170, 36, 'Sensor'], [380, 94, 'Slant cells'], [269, 169, 'Near'], [433, 169, 'Far']],
  },
  altimeter: {
    horizontal: 'Two-way delay', vertical: 'Echo power',
    paths: ['M76 145H226C245 145 250 119 260 112C272 99 283 82 313 82Q431 80 510 102',
      'M76 145H159C214 145 234 128 260 112C290 93 326 82 383 82Q472 85 511 103'],
    points: [[260, 112]],
    labels: [[166, 110, 'Rougher sea'], [391, 71, 'Smoother sea'], [309, 131, 'Midpoint']],
  },
  'sample-spacing': {
    horizontal: 'Slant range', vertical: 'Uncompressed response',
    paths: ['M76 142H145L180 135 215 118 250 89 285 60 320 89 355 118 390 135 425 142H509'],
    points: [[145, 142], [180, 135], [215, 118], [250, 89], [285, 60], [320, 89], [355, 118], [390, 135], [425, 142]],
    labels: [[277, 49, 'Echo width'], [427, 117, 'Sample bins']],
  },
  'four-sample-spectrum': {
    horizontal: 'Candidate frequency (Hz)', vertical: 'Match magnitude',
    paths: ['M414 143V51'],
    points: [[114, 143], [214, 143], [314, 143], [414, 51]],
    labels: [[114, 165, '−500'], [214, 165, '−250'], [314, 165, '0'], [414, 165, '+250'], [414, 39, '4']],
  },
  compression: {
    horizontal: 'Delay', vertical: 'Envelope comparison',
    paths: ['M74 139H121V83H421V139H508',
      'M74 139H189Q203 130 214 139Q231 118 249 139Q267 130 282 47Q298 131 315 139Q333 119 350 139Q366 129 382 139H508'],
    labels: [[192, 74, 'Long chirp'], [345, 44, 'Compressed peak']],
  },
};
