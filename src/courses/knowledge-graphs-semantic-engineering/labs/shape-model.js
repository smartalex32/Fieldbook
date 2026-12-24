import { typesFromSubclasses } from './construction-model.js';

export const serialCases = {
  none: [], string: [{ value: 'P-017', type: 'string' }], integer: [{ value: 17, type: 'integer' }],
  two: [{ value: 'P-017', type: 'string' }, { value: 'P-022', type: 'string' }],
};

/**
 * Checks Pump17 against the serial shape. A target by class finds an instance through its recorded type
 * and the subclass links in the same file. Returns the records checked and one result per broken condition.
 */
export function releaseReport({ serial = 'none', atMostOne = false, target = 'name', subclassInFile = true } = {}) {
  const values = serialCases[serial];
  const types = typesFromSubclasses(subclassInFile ? [['CirculationPump', 'Pump']] : [], ['CirculationPump']);
  const focus = target === 'name' || types.includes('Pump') ? ['Pump17'] : [];
  const result = (component, value) => ({ focus: 'Pump17', path: 'serialNumber', component, ...(value !== undefined && { value }) });
  const results = focus.flatMap(() => [
    ...(values.length < 1 ? [result('minCount')] : []),
    ...(atMostOne && values.length > 1 ? [result('maxCount')] : []),
    ...values.filter(({ type }) => type !== 'string').map(({ value }) => result('datatype', value)),
  ]);
  return { values, focus, results, conforms: results.length === 0 };
}
