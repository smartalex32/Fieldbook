import assert from 'node:assert/strict';
import test from 'node:test';
import { annualEquivalent, annuityFactor, bookSchedule, bracketedReturns, breakEvenQuantity, changingSeries, coverService, dutyEnergy, dutyPumps, economicLife, energyMargin, lifeCycle, marginShift, migrationLedger, operatingLedger, paybackYear, presentValue, priceBasis, projects, pumpOptions, replacementStudy, retirementCost, runningBalance, scenarioSummary, switchingEnergyFactor, taxYear, timedAmounts, uniformReceipts } from '../src/courses/engineering-economics/labs/models.js';

function close(actual, expected, tolerance = 1e-6) {
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} differs from ${expected}`);
}

test('a zero rate and shifting a series earlier produce the stated timing equivalents', () => {
  const yearEnd = uniformReceipts(20, 6);
  const yearStart = uniformReceipts(20, 6, true);
  assert.deepEqual(yearEnd.map(row => row.year), [1, 2, 3, 4, 5, 6]);
  assert.deepEqual(yearStart.map(row => row.year), [0, 1, 2, 3, 4, 5]);
  close(presentValue(yearEnd, 0), 120);
  close(annuityFactor(0, 6), 6);
  close(presentValue(yearEnd, 0.05), 101.513841);
  close(presentValue(yearStart, 0.05), 106.589533);
  close(annualEquivalent(presentValue(yearEnd, 0.05), 0.05, 6), 20);
  close(annuityFactor(1e-13, 6), 6);
});

test('the closing-obligation ledger has two returns and a positive value between them', () => {
  const conventional = timedAmounts(projects.conventional.amounts);
  assert.equal(bracketedReturns(conventional, 0, 0.4).length, 1);
  const ledger = timedAmounts(projects.obligation.amounts);
  assert.deepEqual(bracketedReturns(ledger, 0, 0.4), [0.1, 0.2]);
  close(presentValue(ledger, 0.15), 0.1890359168);
  assert.ok(presentValue(ledger, 0.05) < 0);
  assert.ok(presentValue(ledger, 0.25) < 0);
  assert.deepEqual(bracketedReturns(timedAmounts([0, 0]), 0, 0.4), []);
});

test('renewals buy service after year six and terminal proceeds reduce present cost', () => {
  const short = operatingLedger(pumpOptions.standard, 6, 1);
  const longer = operatingLedger(pumpOptions.standard, 8, 1);
  assert.equal(short[0].amount, 90);
  assert.equal(short[6].renewal, 0);
  assert.equal(short[6].amount, 17);
  assert.equal(operatingLedger(pumpOptions.standard, 6, 0.5)[6].amount, 8);
  assert.equal(longer[6].renewal, 25);
  assert.equal(longer[8].residual, 5);
  assert.equal(longer[8].amount, 17);
  const { standard, efficient } = lifeCycle(8, 0.05, 1);
  close(standard.value, 247.461869);
  close(efficient.value, 232.145564);
  close(efficient.annual, 35.917983);
});

test('retention uses market opportunity cost and the crossover uses both cost ledgers', () => {
  const replacement = replacementStudy(0.05);
  close(replacement.challengerAnnual, 22.358488);
  close(replacement.years[0].marginal, 21.25);
  close(replacement.years[1].marginal, 24.95);
  assert.equal(replacement.firstReplacementYear, 2);
  const tie = replacementStudy(0);
  close(tie.years[0].marginal, tie.challengerAnnual);
  assert.equal(tie.firstReplacementYear, 2);
  for (const rate of [0, 0.05, 0.12]) {
    const crossover = switchingEnergyFactor(8, rate);
    close(energyMargin(8, rate, crossover), 0);
    assert.ok(energyMargin(8, rate, crossover - 0.1) < 0);
    assert.ok(energyMargin(8, rate, crossover + 0.1) > 0);
  }
  close(switchingEnergyFactor(8, 0.05), 0.6050389173);
  close(energyMargin(8, 0.05, 1), 15.316305);
});

test('signed interim costs change payback and complete dated ledgers change the annual comparison', () => {
  const payback = timedAmounts([-100, 70, -30, 40, 30]);
  assert.equal(presentValue(payback.slice(0, 4), 0), -20);
  assert.equal(presentValue(payback, 0), 10);
  close(presentValue(payback, 0.05), -1.309640);
  close(annualEquivalent(presentValue(timedAmounts([40, 8, -12]), 0.05), 0.05, 2), 19.756098);
  close(annualEquivalent(presentValue(timedAmounts([40, 8, 12, 0]), 0.05), 0.05, 3), 21.482950);
});

test('changing series match a hand calculation and never pay a negative amount', () => {
  close(presentValue(changingSeries({ first: 4, count: 3, pattern: 'add', step: 1 }), 0.1), 4 / 1.1 + 5 / 1.21 + 6 / 1.331);
  assert.deepEqual(changingSeries({ first: 4, count: 3, pattern: 'multiply', factor: 0.25 }).map(row => row.amount), [4, 5, 6.25]);
  assert.deepEqual(changingSeries({ first: 4, count: 3, pattern: 'same', step: 9, factor: 9 }).map(row => row.amount), [4, 4, 4]);
  assert.equal(changingSeries({ first: 1, count: 4, pattern: 'add', step: -0.5 }).at(-1).amount, 0);
});

test('current and constant money agree today for every rate, and mixing them does not', () => {
  close(priceBasis({ base: 100, years: 1, inflation: 0.03, nominal: 0.08 }).currentRoute, 95.37037);
  for (const inflation of [0, 0.03, 0.06]) for (const nominal of [0, 0.08, 0.12]) for (const years of [1, 5, 10]) {
    const { currentRoute, constantRoute, mixedRoute } = priceBasis({ base: 100, years, inflation, nominal });
    close(currentRoute, constantRoute);
    assert.equal(Math.abs(mixedRoute - currentRoute) < 1e-9, inflation === 0);
  }
});

test('running balances, payback and break-even follow the lesson examples', () => {
  const flows = [-100, 70, -30, 40, 30];
  assert.deepEqual(runningBalance(flows, 0).map(row => row.balance), [-100, -30, -60, -20, 10]);
  assert.equal(paybackYear(flows, 0), 4);
  assert.equal(paybackYear(flows, 0.05), null);
  close(runningBalance([-100, 60, 60], 0.05).at(-1).balance, 11.564626);
  assert.equal(breakEvenQuantity({ fixed: 50, price: 9, variable: 4 }), 10);
  assert.equal(breakEvenQuantity({ fixed: 50, price: 4, variable: 4 }), null);
  assert.equal(breakEvenQuantity({ fixed: 0, price: 1, variable: 4 }), 0);
});

test('service is covered for the whole study and unused years are credited once', () => {
  const pair = coverService({ life: 4, horizon: 8, price: 40, rate: 0.05, resell: true });
  assert.deepEqual([pair.buys, pair.unused], [[0, 4], 0]);
  close(pair.present, 72.908099);
  const long = coverService({ life: 10, horizon: 8, price: 80, rate: 0, resell: true });
  assert.deepEqual([long.unused, long.credit, long.present], [2, 16, 64]);
  for (let horizon = 1; horizon <= 12; horizon++) for (let life = 1; life <= 12; life++) {
    const { buys, unused } = coverService({ life, horizon, price: 1, rate: 0.05, resell: false });
    assert.equal(buys.length * life, horizon + unused);
    assert.ok(unused >= 0 && unused < life);
  }
});

test('the economic life is the lowest of the listed intervals and its parts add up', () => {
  const { options, best } = economicLife({ price: 60, resaleKept: 0.7, upkeep: 6, upkeepGrowth: 3, rate: 0.05 });
  assert.equal(best.years, 5);
  assert.ok(options.every(option => option.total >= best.total));
  for (const option of options) close(option.total, option.ownership + option.running);
  close(retirementCost({ price: 60, resaleKept: 0.7, upkeep: 6, upkeepGrowth: 3, rate: 0, years: 1 }).total, 24);
});

test('book schedules share out the cost once and stop at the residual', () => {
  const straight = bookSchedule({ cost: 100, residual: 10, life: 10, method: 'straight' });
  close(straight[3].amount, 73);
  close(straight.reduce((sum, row) => sum + row.allocation, 0), 90);
  const declining = bookSchedule({ cost: 100, residual: 10, life: 10, method: 'declining' });
  assert.deepEqual(declining.slice(0, 3).map(row => Math.round(row.amount * 100) / 100), [100, 80, 64]);
  assert.equal(bookSchedule({ cost: 100, residual: 40, life: 5, method: 'declining', fraction: 0.5 }).at(-1).amount, 40);
});

test('a deduction only saves tax on savings that exist', () => {
  assert.deepEqual(taxYear({ savings: 80, deduction: 30, rate: 0.25 }), { used: 30, unused: 0, taxable: 50, tax: 12.5, kept: 67.5, relief: 7.5 });
  assert.deepEqual(taxYear({ savings: 20, deduction: 30, rate: 0.25 }), { used: 20, unused: 10, taxable: 0, tax: 0, kept: 20, relief: 5 });
});

test('scenario averages, platform moves, pump duty and input shifts keep their stated values', () => {
  assert.deepEqual(scenarioSummary([[0.25, -4], [0.5, 12], [0.25, 28]].map(([probability, value]) => ({ probability, value }))), { mean: 12, lossProbability: 0.25 });
  const move = migrationLedger({ moveCost: 90, saving: 30, overlapCost: 20, overlapYears: 1, years: 4 });
  assert.deepEqual(move, [-90, 10, 30, 30, 30]);
  close(presentValue(timedAmounts(move), 0.05), -2.669104);
  assert.equal(dutyEnergy(dutyPumps.A, { full: 1000, low: 3000 }), 44000);
  assert.equal(dutyEnergy(dutyPumps.B, { full: 1000, low: 3000 }), 36500);
  assert.ok(dutyEnergy(dutyPumps.A, { full: 3000, low: 1000 }) < dutyEnergy(dutyPumps.B, { full: 3000, low: 1000 }));
  close(marginShift('energy', 0.2), 6 * 0.2 * annuityFactor(0.05, 8));
  assert.ok(replacementStudy(0.05, 110).challengerAnnual > replacementStudy(0.05).challengerAnnual);
});

test('the steps named in the lab prompts lead where the prompts say', () => {
  const scenario = (poor, good) => scenarioSummary([[0.25, poor], [0.75 - good, 12], [good, 28]].map(([probability, value]) => ({ probability, value }))).mean;
  close(scenario(-20, 0.5), 12);
  assert.ok(scenario(-30, 0.5) < 12, 'the slider minimum would leave the average out of reach');

  const machine = { price: 60, resaleKept: 0.7, upkeep: 6, upkeepGrowth: 4, rate: 0.05 };
  const { options, best } = economicLife(machine);
  assert.equal(best.years, 4);
  const allowed = options.filter(option => option.years <= 3);
  assert.equal(allowed.reduce((least, option) => option.total < least.total ? option : least).years, 3);

  const left = (method, life, year) => bookSchedule({ cost: 100, residual: 10, life, method })[year].amount;
  assert.notEqual(left('straight', 10, 2), left('straight', 6, 2));
  assert.equal(left('declining', 10, 2), left('declining', 6, 2));

  close(presentValue([changingSeries({ first: 4, count: 8, pattern: 'add', step: 1 })[7]], 0.05), 7.4452, 1e-4);
});
