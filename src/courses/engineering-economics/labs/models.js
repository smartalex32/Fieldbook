// Cash flows are signed amounts in thousands. Time is in years and rates are effective annual decimals.
export function presentValue(ledger, rate) {
  return ledger.reduce((total, { year, amount }) => total + amount / (1 + rate) ** year, 0);
}

export function annuityFactor(rate, years) {
  return rate === 0 ? years : -Math.expm1(-years * Math.log1p(rate)) / rate;
}

export const annualEquivalent = (present, rate, years) => present / annuityFactor(rate, years);

export function uniformReceipts(amount, count, atStart = false) {
  return Array.from({ length: count }, (_, index) => ({ year: index + (atStart ? 0 : 1), amount }));
}

export const projects = {
  conventional: { label: 'Conventional cash flow', amounts: [-100, 40, 40, 40, 40] },
  obligation: { label: 'Cash flow with a closing obligation', amounts: [-100, 230, -132] },
};

export const timedAmounts = (amounts) => amounts.map((amount, year) => ({ year, amount }));

// Report the roots bracketed by sign changes and exact sampled zeros in a declared window.
// A tangent root between samples or a root outside the window requires a different check.
export function bracketedReturns(ledger, minimum, maximum, steps = 160) {
  if (ledger.length === 0 || ledger.every(({ amount }) => amount === 0)) return [];
  const roots = [];
  const closeToZero = value => Math.abs(value) < 1e-9;
  let left = minimum;
  let leftValue = presentValue(ledger, left);
  if (closeToZero(leftValue)) roots.push(left);
  for (let index = 1; index <= steps; index++) {
    const right = minimum + (maximum - minimum) * index / steps;
    const rightValue = presentValue(ledger, right);
    if (closeToZero(rightValue)) {
      roots.push(right);
    } else if (!closeToZero(leftValue) && Math.sign(rightValue) !== Math.sign(leftValue)) {
      let low = left;
      let high = right;
      for (let iteration = 0; iteration < 36; iteration++) {
        const middle = (low + high) / 2;
        if (Math.sign(presentValue(ledger, middle)) === Math.sign(leftValue)) low = middle;
        else high = middle;
      }
      roots.push((low + high) / 2);
    }
    left = right;
    leftValue = rightValue;
  }
  return roots;
}

export const pumpOptions = {
  standard: { label: 'Standard pump', install: 90, energy: 18, maintenance: 4, renewal: 25, residual: 5 },
  efficient: { label: 'Efficient pump', install: 115, energy: 12, maintenance: 5, renewal: 17, residual: 8 },
};

export function operatingLedger(option, horizon, energyFactor) {
  return Array.from({ length: horizon + 1 }, (_, year) => {
    const initial = year === 0 ? option.install : 0;
    const energy = year === 0 ? 0 : option.energy * energyFactor;
    const maintenance = year === 0 ? 0 : option.maintenance;
    // Renewal at the end of year six enables service beginning in year seven.
    const renewal = year === 6 && horizon > 6 ? option.renewal : 0;
    const residual = year === horizon ? option.residual : 0;
    return { year, initial, energy, maintenance, renewal, residual, amount: initial + energy + maintenance + renewal - residual };
  });
}

export function lifeCycle(horizon, rate, energyFactor) {
  return Object.fromEntries(Object.entries(pumpOptions).map(([key, option]) => {
    const ledger = operatingLedger(option, horizon, energyFactor);
    const value = presentValue(ledger, rate);
    return [key, { label: option.label, ledger, value, annual: annualEquivalent(value, rate, horizon) }];
  }));
}

export function energyMargin(horizon, rate, energyFactor) {
  const { standard, efficient } = lifeCycle(horizon, rate, energyFactor);
  return standard.value - efficient.value;
}

export function switchingEnergyFactor(horizon, rate) {
  const fixedMargin = energyMargin(horizon, rate, 0);
  const energySlope = (pumpOptions.standard.energy - pumpOptions.efficient.energy) * annuityFactor(rate, horizon);
  return -fixedMargin / energySlope;
}

const market = [25, 19, 13, 8, 4];
const operating = [14, 18, 22, 28];
const challengerAmounts = [70, 8, 8, 8, 8, -2];

export function replacementStudy(rate) {
  const years = operating.map((expense, index) => ({
    year: index + 1,
    marketStart: market[index],
    marketEnd: market[index + 1],
    expense,
    marginal: market[index] * (1 + rate) - market[index + 1] + expense,
  }));
  const challengerPresent = presentValue(timedAmounts(challengerAmounts), rate);
  const challengerAnnual = annualEquivalent(challengerPresent, rate, challengerAmounts.length - 1);
  return { years, challengerAnnual, firstReplacementYear: years.find(({ marginal }) => marginal > challengerAnnual)?.year ?? null };
}
