import { parseArgs } from 'node:util';
import { inspectionReplay, replayCsv } from './cart.js';

const { values } = parseArgs({
  options: {
    'odometry-only': { type: 'boolean' },
    euler: { type: 'string' },
    bias: { type: 'string' },
    trace: { type: 'boolean' },
  },
});

const odometryBias = values.bias === undefined ? undefined : Number(values.bias);
if (values.bias !== undefined && (!values.bias.trim() || !Number.isFinite(odometryBias))) {
  throw new RangeError('Odometry bias must be finite (m/s).');
}

const { trace, metrics } = inspectionReplay({
  useFixes: !values['odometry-only'],
  odometryBias,
  eulerSubsteps: values.euler === undefined ? undefined : Number(values.euler),
});

console.log(values.trace ? replayCsv(trace) : JSON.stringify(metrics, null, 2));
