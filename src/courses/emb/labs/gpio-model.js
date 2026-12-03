export const referenceVolts = 3.3;

// Ideal endpoint-scaled floor quantizer on the slider's 0.01 V grid.
export function quantize(volts, bits) {
  const maxCode = 2 ** bits - 1;
  const stepVolts = referenceVolts / maxCode;
  const centivolts = Math.round(volts * 100);
  const code = Math.floor(centivolts * maxCode / Math.round(referenceVolts * 100));
  const reconstructedVolts = code * stepVolts;
  return { code, stepVolts, reconstructedVolts, errorVolts: reconstructedVolts - volts };
}

// One active-high virtual pin. ARR is an exclusive period count, unlike STM32 ARR.
export function gpioPwm({ modeBit, outputBit, periodTicks, compareTicks }) {
  const highTicks = Math.min(compareTicks, periodTicks);
  const points = [[0, Number(highTicks > 0)]];
  for (let cycle = 0; cycle < 2; cycle++) {
    const start = cycle * periodTicks;
    if (highTicks > 0 && highTicks < periodTicks) {
      if (cycle > 0) points.push([start, 0], [start, 1]);
      points.push([start + highTicks, 1], [start + highTicks, 0]);
    }
  }
  points.push([periodTicks * 2, Number(highTicks === periodTicks)]);
  return {
    ledOn: modeBit && outputBit,
    duty: highTicks / periodTicks,
    highTicks,
    points,
  };
}
