import { item } from './lesson.js';

const review = (id, title, questions, revision = 1) => ({ id, title, questions, minutes: 8, revision });
const check = (id, title, questions) => ({ id, title, questions });

export const checks = {
  timing: check('cash-timing-check', 'Check the timing of a payment', [
    item('beginning', 'cash-flow-ledger', 'A yearly service contract collects a payment at the beginning of the first year. Where does that payment belong on the ledger?',
      ['At time zero', 'At the end of year one', 'At the end of year two'], 0, 'The beginning of the first service year is the reference date. A year-end payment would occur one year later.'),
  ]),
  roots: check('return-roots-check', 'Check what a return root means', [
    item('ambiguous', 'internal-rate-of-return', 'A cash-flow profile crosses zero at 10% and 20%. The project is evaluated at 15%. Which calculation directly evaluates the project?',
      ['Average the two return roots', 'Take the larger root as the discount rate', 'Compute net present value at 15%'], 2, 'Each root sets present value to zero at a different rate. The declared discount rate gives the present value used for the decision.'),
  ]),
  defender: check('defender-cost-check', 'Check the defender cost', [
    item('opportunity', 'keeping-or-replacing', 'Keeping a machine another year means giving up a possible sale today. Which amount represents the machine at the start of that year?',
      ['The original invoice price', 'The obtainable market value today', 'The expected sale price next year'], 1, 'The amount forgone now is its current market value. Discount the later resale and operating costs to compare the choices.'),
  ]),
  sensitivity: check('switch-check', 'Check the switching point', [
    item('switch', 'sensitivity-and-switching', 'A cost difference crosses zero at an energy price multiplier of 0.60. What has the analysis established?',
      ['Both alternatives have the same modelled cost at 0.60', 'The multiplier has a 60% chance of being reached', 'Both alternatives have zero remaining cost at 0.60'], 0, 'The crossing is where the two costs are equal under the stated assumptions. It assigns no probability and says nothing about their absolute costs.'),
  ]),
};

export const reviews = {
  decision: review('decision-review', 'Review the decision and ledger', [
    item('feasible', 'decision-boundary', 'A cheaper backup pump cannot deliver the minimum flow during maintenance. Which step belongs before the cost ranking?',
      ['Reduce the backup requirement by the cost difference', 'Mark the proposal infeasible at the stated service requirement', 'Include its cost and rank it as if service were equal'], 1, 'Feasibility determines which options can enter the cost comparison at the stated service level.'),
    item('year-zero', 'cash-flow-ledger', 'Installation costs 50 now and 12 at the end of year one. Which ledger is correct with outflows negative?',
      ['Year 0 = 0, year 1 = −62', 'Year 0 = −12, year 1 = −50', 'Year 0 = −50, year 1 = −12'], 2, 'Record each amount at its payment date. Discount only the future instalment when finding its value at time zero.'),
    item('incremental', 'cost-boundaries-and-estimates', 'A shared monitoring subscription will cost 5 under either option. What changes if it is removed from both ledgers?',
      ['The absolute costs decrease by the same amount', 'The option with the smaller initial cost loses its advantage', 'Only the option with fewer alarms becomes cheaper'], 0, 'A common amount cancels in the difference when it has the same timing and price basis in both cases.'),
  ]),
  time: review('time-review', 'Review discounting and price bases', [
    item('discount', 'discount-and-compound', 'What is the time-zero value of 121 received after two years at an annual rate of 10%?',
      ['100', '110', '133.10'], 0, 'Divide by 1.10 twice. The resulting 100 compounds back to 121 after two years.'),
    item('annuity', 'uniform-and-changing-series', 'At a zero discount rate, what is the present value of six end-of-year payments of 20?',
      ['100', '120', '140'], 1, 'Each discount factor is one, so the present value is 6 × 20.'),
    item('price', 'price-basis-and-rates', 'You have cash flows in constant purchasing power. Which rate belongs in the discount calculation?',
      ['A nominal rate that includes the expected general price increase', 'The general inflation rate by itself', 'A real discount rate for the same purchasing-power basis'], 2, 'Discount the constant-dollar ledger with a real rate. A nominal rate goes with money amounts at their future dates.'),
  ]),
  measures: review('measures-review', 'Review measures of economic worth', [
    item('value', 'net-present-value-and-annual-worth', 'Two feasible and mutually exclusive projects evaluated at the same rate and horizon have NPVs of 12 and 18. Which adds more value for the stated objective?',
      ['The project with NPV 12', 'The project with NPV 18', 'Both projects add the same value'], 1, 'The two NPVs share a time and service basis. The difference is six units of present value.'),
    item('returns', 'internal-rate-of-return', 'When comparing two mutually exclusive investments with identical horizons, what can make a stand-alone IRR ranking misleading?',
      ['The projects have the same discount date', 'Both projects produce positive savings', 'The investments differ in scale and in the timing of returns'], 2, 'An IRR is a rate, so it need not order the projects by the amounts of present value they create.'),
    item('late', 'benefit-cost-and-break-even', 'At time zero the cost is 100. Net flows at year ends one to four are +70, −30, +40 and +30. When is first recovery with year-end dating and no discounting?',
      ['Year four, after the balance becomes positive', 'Year three, when gross receipts reach 110', 'Year two, after the second operating payment'], 0, 'Cumulative balances after each of the four years are −30, −60, −20 and +10. The interim cost counts in the net balance.'),
  ], 2),
  lifecycle: review('lifecycle-review', 'Review lifecycle costs', [
    item('reversal', 'build-life-cycle-cost', 'The asset’s resale value at the end of the study reduces the cost of ownership. How does it enter a positive cost ledger?',
      ['As an extra year-zero installation cost', 'As an undiscounted credit outside the study', 'As a negative cost at the terminal date'], 2, 'The resale creates an inflow at the study end. Subtract its discounted amount from the lifecycle cost.'),
    item('compare', 'build-life-cycle-cost', 'Subtract the two displayed equal-service lifecycle costs, 247.46 and 232.15 in present-value thousands. What saving do the displayed amounts give?',
      ['8.85', '15.31', '479.61'], 1, 'The rounded operands give 15.31. If you subtract the underlying amounts before rounding the saving, the result is 15.32.'),
    item('continuity', 'unequal-lives', 'A four-year unit must supply eight years of service. Buys cost 40 each in base-date purchasing power. Put the second buy at the end of year four. Which calculation uses the 5% real rate and includes both installations?',
      ['40 + 40/1.05⁴', '80/1.05⁴', '40 + 40/1.05⁸'], 0, 'The immediate amount is undiscounted. The renewal payment occurs at year four and uses the declared effective real rate with constant purchasing power.'),
  ], 2),
  replacement: review('replacement-review', 'Review replacement reasoning', [
    item('marginal', 'keeping-or-replacing', 'At 5%, a defender worth 25 today will be worth 19 in one year. Next-year operating cost is 14. What is its one-year marginal cost at year end?',
      ['20.00', '21.25', '26.25'], 1, 'Use 25 × 1.05 − 19 + 14 = 21.25. This includes the opportunity cost of holding capital.'),
    item('life', 'economic-life', 'A repeatable challenger has equivalent annual costs of 22, 20 and 23 for replacement after years two, three and four. Which interval gives its economic life among these choices?',
      ['Two years', 'Four years', 'Three years'], 2, 'The minimum equivalent annual cost is achieved by the three-year service interval under the model assumptions.'),
    item('exit', 'keeping-or-replacing', 'The current asset cannot satisfy the service requirement next year even though its marginal cost is low. How does this affect the decision?',
      ['The cheap retention year fails the service screen', 'The retention year beats replacement on its cost alone', 'The original purchase cost must be added before ranking'], 0, 'The defender must supply the required service. A cheap infeasible year does not enter the economic comparison.'),
  ]),
  accounting: review('accounting-review', 'Review depreciation and tax effects', [
    item('allocation', 'depreciation-and-book-value', 'A straight-line illustration allocates cost 50 down to a book residual of 5 over five years. What is the annual allocation?',
      ['9', '10', '11'], 0, 'The depreciable amount is 50 − 5 = 45. Allocate it across five equal periods.'),
    item('book', 'depreciation-and-book-value', 'The accounting ledger shows a carrying amount of 20 and an external buyer offers 13 at the same date. What does the offer measure?',
      ['Annual depreciation', 'An estimate of market resale proceeds', 'The carrying amount after one additional period'], 1, 'The offer provides market evidence at that date. The carrying amount follows the accounting schedule.'),
    item('tax', 'tax-cash-flow', 'In the classroom tax model a year produces cash savings of 80 and eligible depreciation of 30, with tax at 25%. What is cash savings after tax?',
      ['37.50', '57.50', '67.50'], 2, 'Tax applies to 80 − 30 = 50 and is 12.50. Deduct the tax from 80 cash savings.'),
  ]),
  uncertainty: review('uncertainty-review', 'Review sensitivity and scenarios', [
    item('coverage', 'sensitivity-and-switching', 'Why vary one input in a switching calculation?',
      ['To identify which assumption changes the preferred option', 'To estimate a probability without collecting more evidence', 'To replace uncertain inputs with one certain forecast'], 0, 'The calculation measures how the decision responds to that input, given the other assumptions.'),
    item('weights', 'scenario-economics', 'Two stated scenarios have NPV values 8 and −4 with probabilities 0.75 and 0.25. What is expected NPV?',
      ['3', '5', '6'], 1, 'The weighted value is 8 × 0.75 + (−4) × 0.25 = 5.'),
    item('states', 'scenario-economics', 'What assumption supports reporting an expected NPV from a finite scenario table?',
      ['All listed scenarios produce the same NPV', 'The two most likely scenarios always have equal probability', 'The mutually exclusive scenarios cover the possibilities and their probabilities sum to one'], 2, 'The expectation weights every member of a complete set once. Overlaps or missing probability mass change the interpretation.'),
  ]),
  evidence: review('evidence-review', 'Review an engineering recommendation', [
    item('energy', 'infrastructure-and-energy', 'What belongs beside a forecast of annual energy savings from a pump replacement?',
      ['The catalogue motor rating as the only service input', 'Metering or run-hour evidence matched to the required flow', 'The purchase prices rounded to the nearest thousand'], 1, 'A service-equivalent forecast needs actual duty and measured or tested energy for that work.'),
    item('software', 'software-investment', 'What evidence could disprove a projected saving from cheaper software infrastructure?',
      ['A higher count of source files in the migration branch', 'A lower proposed unit price for the new compute instance', 'A production load test showing extra capacity is needed at the same service objective'], 2, 'Total cost changes if the system needs more capacity to meet the same latency and reliability, even if the unit price is lower.'),
    item('review', 'investment-evidence', 'What makes a decision memo auditable?',
      ['An alternative, a reproducible ledger and evidence for the inputs that can change the decision', 'The final cost rounded to the same precision as other programmes', 'A recommendation and a table of vendor prices from different dates'], 0, 'A reviewer needs comparable inputs, traceable calculations and the conditions that could reverse the conclusion.'),
  ]),
};

export const capstone = {
  id: 'amberwater-pump-renewal',
  title: 'Recommend an Amberwater pump renewal',
  description: 'Compare two pumps that must deliver the same service. Show which evidence or changes in cost would lead you to choose the other pump.',
  minutes: 50,
  revision: 2,
  task: `Compare the standard and efficient pump cases in [Build a life-cycle ledger](#course/engineering-economics/build-life-cycle-cost). The station needs the same flow, head and availability from both designs. Initial costs at time zero are 90 and 115. Record annual base-date energy costs of 18 and 12, and maintenance of 4 and 5, at each year end. At the end of year six, renewal costs of 25 and 17 enable years seven and eight. Credits at the end of the eight-year study are 5 and 8. Money is in thousands of synthetic currency units. Use a constant-dollar ledger at 5% real and record any additional scope assumption.

Submit the ledger and the two present-value costs and equivalent annual costs. Compute the energy-price switching multiplier, then compare the decision at 0.50 and 1.00 times the base energy costs. Apply the multiplier to the two annual energy entries only. Repeat at a real discount rate you justify as a sensitivity case. Use the [switching experiment](#course/engineering-economics/sensitivity-and-switching) to check the crossing. Identify one service uncertainty, one price uncertainty and one measurement that could reduce uncertainty. State a condition that triggers a renewed trade study.

For self-review at 5% and the base price, the lifecycle costs are 247.46 and 232.15. Equivalent annual costs are about 38.29 and 35.92. The costs tie at an energy multiplier of about 0.605. At 0.50 the present costs are 189.29 and 193.37. A low-price scenario can support a different option if service stays equal. The scored questions check supporting concepts. Apply the project criteria to your complete financial comparison and evidence plan.`,
  criteria: [
    'Explain the feasibility and comparison boundary before ranking the alternatives.',
    'Show a dated ledger with signs, price basis and every required cost and credit.',
    'Report comparable present-value and annual costs and make the calculation reproducible.',
    'Show the switching value and distinguish a changed assumption from a forecast.',
    'Name measurement evidence and a condition that triggers a renewed decision.',
  ],
  questions: [
    item('same-service', 'decision-boundary', 'In the capstone, what would invalidate a cost-only comparison of the two proposals?',
      ['Both pumps have the same study period', 'One pump cannot supply the stated flow and availability', 'The pumps have different maintenance costs'], 1, 'The lower-cost alternative must provide the stated service before it is eligible for the economic ranking.'),
    item('price-direction', 'build-life-cycle-cost', 'For the standard pump, halve the energy price and end the study after the sixth service year. Keep the terminal credit of 5 at the new end date. What net cost belongs in year six before discounting?',
      ['33 from operation, renewal and the terminal credit', '18 from operation plus the terminal credit', '8 from operation less the terminal credit'], 2, 'Energy is 9 and maintenance is 4. Subtract the credit of 5. This renewal would buy service after year six, so omit it when service ends there.'),
    item('sample', 'investment-evidence', 'Which study evidence best supports the energy line in the ledger?',
      ['Metered input energy and delivered flow at representative duty points', 'Invoice values from the most recent maintenance visit', 'An average of all nameplate motor powers used by the station'], 0, 'Energy evidence should be measured at representative load while confirming equivalent delivered service.'),
  ],
};
