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

export function replacementStudy(rate, challengerPrice = challengerAmounts[0]) {
  const years = operating.map((expense, index) => ({
    year: index + 1,
    marketStart: market[index],
    marketEnd: market[index + 1],
    expense,
    marginal: market[index] * (1 + rate) - market[index + 1] + expense,
  }));
  const challengerPresent = presentValue(timedAmounts([challengerPrice, ...challengerAmounts.slice(1)]), rate);
  const challengerAnnual = annualEquivalent(challengerPresent, rate, challengerAmounts.length - 1);
  return { years, challengerAnnual, firstReplacementYear: years.find(({ marginal }) => marginal > challengerAnnual)?.year ?? null };
}

export const marketValues = market;

/** Each year's discounted amount and the running total up to and including that year. */
export function runningBalance(amounts, rate) {
  let balance = 0;
  return amounts.map((amount, year) => {
    const value = amount / (1 + rate) ** year;
    balance += value;
    return { year, amount, value, balance };
  });
}

/** First year whose running balance reaches zero or more after the start, or null within the ledger. */
export function paybackYear(amounts, rate) {
  return runningBalance(amounts, rate).find(({ year, balance }) => year > 0 && balance >= -1e-9)?.year ?? null;
}

/** Year-end payments that stay the same, change by a fixed amount or change by a fixed fraction. A payment never falls below zero. */
export function changingSeries({ first, count, pattern, step = 0, factor = 0 }) {
  return Array.from({ length: count }, (_, index) => {
    const amount = pattern === 'add' ? first + step * index : pattern === 'multiply' ? first * (1 + factor) ** index : first;
    return { year: index + 1, amount: Math.max(0, amount) };
  });
}

/** One future cost valued today by two matching routes and by a mismatched one. Rates are effective annual decimals. */
export function priceBasis({ base, years, inflation, nominal }) {
  const real = (1 + nominal) / (1 + inflation) - 1;
  const future = base * (1 + inflation) ** years;
  return {
    real, future,
    currentRoute: future / (1 + nominal) ** years,
    constantRoute: base / (1 + real) ** years,
    mixedRoute: base / (1 + nominal) ** years,
  };
}

/** Quantity at which contribution covers the fixed cost, or null when no volume can. */
export function breakEvenQuantity({ fixed, price, variable }) {
  if (fixed === 0) return 0;
  return price > variable ? fixed / (price - variable) : null;
}

/** Purchases needed to cover a study with units of one life. The last unit can have unused years, credited in proportion to its price. */
export function coverService({ life, horizon, price, rate, resell }) {
  const buys = Array.from({ length: Math.ceil(horizon / life) }, (_, index) => index * life);
  const unused = buys.length * life - horizon;
  const credit = resell ? price * unused / life : 0;
  const present = buys.reduce((total, year) => total + price / (1 + rate) ** year, 0) - credit / (1 + rate) ** horizon;
  return { buys, unused, credit, present, annual: annualEquivalent(present, rate, horizon) };
}

/** Annual cost of buying, keeping for `years` and selling, split into ownership and upkeep. Resale keeps a fixed share of its value each year. */
export function retirementCost({ price, resaleKept, upkeep, upkeepGrowth, rate, years }) {
  const ownership = annualEquivalent(price - price * resaleKept ** years / (1 + rate) ** years, rate, years);
  const payments = Array.from({ length: years }, (_, index) => ({ year: index + 1, amount: upkeep + upkeepGrowth * index }));
  const running = annualEquivalent(presentValue(payments, rate), rate, years);
  return { years, ownership, running, total: ownership + running };
}

export function economicLife(inputs, longest = 10) {
  const options = Array.from({ length: longest }, (_, index) => retirementCost({ ...inputs, years: index + 1 }));
  return { options, best: options.reduce((least, option) => option.total < least.total - 1e-9 ? option : least) };
}

/** Yearly book amounts, from the purchase to the end of the life. Declining balance stops at the residual. */
export function bookSchedule({ cost, residual, life, method, fraction = 0.2 }) {
  const book = [cost];
  for (let year = 1; year <= life; year++) {
    const opening = book.at(-1);
    book.push(method === 'straight' ? cost - (cost - residual) * year / life : Math.max(Math.min(residual, opening), opening * (1 - fraction)));
  }
  return book.map((amount, year) => ({ year, amount, allocation: year ? book[year - 1] - amount : 0 }));
}

/** One year of a hypothetical tax. The project is the only income, so a deduction above the savings has no effect that year. */
export function taxYear({ savings, deduction, rate }) {
  const used = Math.min(deduction, savings);
  const taxable = savings - used;
  const tax = taxable * rate;
  return { used, unused: deduction - used, taxable, tax, kept: savings - tax, relief: used * rate };
}

/** Mean of a complete set of { probability, value } outcomes, and the probability of a value below zero. */
export function scenarioSummary(outcomes) {
  return {
    mean: outcomes.reduce((total, { probability, value }) => total + probability * value, 0),
    lossProbability: outcomes.reduce((total, { probability, value }) => total + (value < 0 ? probability : 0), 0),
  };
}

/** Signed ledger of a platform move. Savings start in year one and each overlap year pays for both systems. */
export function migrationLedger({ moveCost, saving, overlapCost, overlapYears, years }) {
  return Array.from({ length: years + 1 }, (_, year) => year === 0 ? -moveCost : saving - (year <= overlapYears ? overlapCost : 0));
}

/** Change in the efficient pump's advantage when one input of the eight-year case moves by a fraction, at a 5% rate. */
export function marginShift(input, change) {
  const cost = option => presentValue(operatingLedger({ ...option, [input]: option[input] * (1 + change) }, 8, 1), 0.05);
  return cost(pumpOptions.standard) - cost(pumpOptions.efficient) - energyMargin(8, 0.05, 1);
}

/** Power in kilowatts that two invented pumps draw for the same two flows. */
export const dutyPumps = { A: { full: 14, low: 10 }, B: { full: 15.5, low: 7 } };
/** Yearly energy in kilowatt-hours, from power and hours at each flow. */
export const dutyEnergy = (power, hours) => power.full * hours.full + power.low * hours.low;
