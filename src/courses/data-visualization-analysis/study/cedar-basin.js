export const studyVersion = 'cedar-basin-v1';

// One row per scheduled station-hour. The schedule includes unavailable observations.
const stations = [
  ['V1', 'Valley', 'Open', [18, 19, 20, 21, 21, 20], [1, 1, 2, 3, 3, 2]],
  ['V2', 'Valley', 'Shade', [17, 18, 19, null, 20, 19], [1, 2, 2, 3, 4, 2]],
  ['R1', 'Ridge', 'Open', [22, 24, 26, 35, null, 24], [2, 3, 5, 4, null, 4]],
  ['R2', 'Ridge', 'Shade', [20, 22, 23, 25, 24, 22], [2, 3, 4, 5, 5, 3]],
];

export const observations = stations.flatMap(([station, terrain, exposure, temperatures, winds]) =>
  temperatures.map((temperatureC, index) => {
    const hour = index + 1;
    const quality = station === 'R1' && hour === 4 ? 'suspect'
      : station === 'R1' && hour === 5 ? 'absent'
        : temperatureC === null ? 'blank' : 'valid';
    return { id: station + '/' + hour, station, terrain, exposure, hour, temperatureC, windMs: winds[index], quality };
  }),
);

// A separate historical extract aggregated by terrain and exposure.
export const shadeGroups = [
  { terrain: 'Valley', exposure: 'Open', count: 80, meanC: 18 },
  { terrain: 'Valley', exposure: 'Shade', count: 20, meanC: 16 },
  { terrain: 'Ridge', exposure: 'Open', count: 20, meanC: 28 },
  { terrain: 'Ridge', exposure: 'Shade', count: 80, meanC: 26 },
];

// Cases are aligned at matching station, valid hour and fixed forecast lead.
export const forecasts = [
  ['V1', 'Calm', 19, 18, 17],
  ['V2', 'Calm', 20, 21, 22],
  ['R1', 'Calm', 22, 21, 20],
  ['R2', 'Calm', 24, 25, 26],
  ['V1', 'Windy', 21, 17, 20],
  ['V2', 'Windy', 20, 24, 21],
  ['R1', 'Windy', 25, 21, 24],
  ['R2', 'Windy', 23, 27, 24],
].map(([station, regime, observedC, baselineC, candidateC], index) =>
  ({ id: 'F' + (index + 1), caseNumber: index + 1, station, regime, forecastValidHour: 100 + index, observedC, baselineC, candidateC }),
);

// Local east/north metres at cell centres, at observation hour 3 and a common height.
export const grid = [0, 100, 200].flatMap(northM => [0, 100, 200].map(eastM => ({
  hour: 3,
  eastM,
  northM,
  temperatureC: eastM === 200 && northM === 200 ? null : 18 + 0.02 * eastM + 0.01 * northM,
  eastWindMs: 3,
  northWindMs: 4,
})));
