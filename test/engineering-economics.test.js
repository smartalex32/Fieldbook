import assert from 'node:assert/strict';
import test from 'node:test';
import { annualEquivalent, annuityFactor, bracketedReturns, energyMargin, lifeCycle, operatingLedger, presentValue, projects, pumpOptions, replacementStudy, switchingEnergyFactor, timedAmounts, uniformReceipts } from '../src/courses/engineering-economics/labs/models.js';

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
