// Two equal-area tanks connected by a linear flow element. All model quantities use SI units.
export const tankStepsSeconds = [0.25, 0.5, 1, 2, 4, 8];
export const tankHorizonSeconds = 24;
const areaSquareMetres = 1;
const conductanceSquareMetresPerSecond = 0.25;
const initialDepthA = 3;
const initialDepthB = 1;
const initialVolume = (initialDepthA + initialDepthB) * areaSquareMetres;

export function exactGapMetres(timeSeconds) {
  return (initialDepthA - initialDepthB) *
    Math.exp(-2 * conductanceSquareMetresPerSecond / areaSquareMetres * timeSeconds);
}

function advanceTank(depthMetres, signedInflow, durationSeconds) {
  return depthMetres + signedInflow * durationSeconds / areaSquareMetres;
}

export function runTwoTanks(stepSeconds = 1) {
  if (!tankStepsSeconds.includes(stepSeconds)) {
    throw new RangeError('Choose a supported communication step in seconds.');
  }

  const trace = [];
  let depthA = initialDepthA;
  let depthB = initialDepthB;
  const exchanges = tankHorizonSeconds / stepSeconds;
  for (let exchange = 0; exchange <= exchanges; exchange++) {
    const timeSeconds = exchange * stepSeconds;
    const gap = depthA - depthB;
    const exactGap = exactGapMetres(timeSeconds);
    const flow = conductanceSquareMetresPerSecond * gap;
    trace.push({
      timeSeconds,
      depthA,
      depthB,
      gap,
      exactGap,
      gapError: Math.abs(gap - exactGap),
      volumeDrift: (depthA + depthB) * areaSquareMetres - initialVolume,
      // Final state is recorded without advancing another interval.
      heldFlow: exchange < exchanges ? flow : null,
    });
    if (exchange === exchanges) break;
    depthA = advanceTank(depthA, -flow, stepSeconds);
    depthB = advanceTank(depthB, flow, stepSeconds);
  }
  return trace;
}

export function assessTwoTanks(trace) {
  return {
    maximumGapError: Math.max(...trace.map(row => row.gapError)),
    maximumVolumeDrift: Math.max(...trace.map(row => Math.abs(row.volumeDrift))),
    firstNegativeDepthTime: trace.find(row => row.depthA < 0 || row.depthB < 0)?.timeSeconds ?? null,
  };
}
