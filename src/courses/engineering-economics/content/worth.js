import { checks } from './assessments.js';
import { practice, reading } from './lesson.js';
import { davis, georgia, nist, nptel } from './sources.js';

export const measures = [
  reading('make-a-fair-comparison', 'Give competing proposals one basis', 6,
    'Decide how to compare projects of different size and timing.', {
      intuition: 'One job pays you back by Friday. Another takes a year and leaves you much better off. Asking only which is quicker would hide the difference that matters.',
      figureAfter: 'Compare the benefit of choosing',
      conceptFigures: {
        'Clarify which choices can coexist': 'one-slot',
      },
    }, [
      ['Compare the benefit of choosing', 'One proposal pays back quickly. Another saves more over the complete life of the station. A measure is only useful when it matches the question. Ask how much value the project creates at the chosen rate before comparing shortcuts.'],
      ['Clarify which choices can coexist', 'A station can install only one pump design in a particular position. Those projects are mutually exclusive. Independent projects can coexist if funds and people allow. Ranking all projects as if independent misses interaction, shared resources and budgets.'],
      ['Move from cash flows to worth and time', 'The next lessons use one date to measure total value, convert it to a yearly amount, and then read the rate and recovery measures in context. A convincing comparison preserves the common service requirement while its calculation changes.'],
    ], ['price-basis-and-rates']),
  practice({
    id: 'net-present-value-and-annual-worth', title: 'Compare total and equivalent annual value', minutes: 22,
    intuition: 'To compare a car bought outright with one paid for monthly, you would turn both into one figure. It could be a total in today’s money or an equal amount each year. Both figures describe the same payments.',
    figureAfter: 'Sum values at one date',
    conceptFigures: {
      'Express an equivalent uniform amount': 'steady-equivalent',
      'Know what ranking the arithmetic supports': 'budget-changes-choice',
    },
    prerequisites: ['make-a-fair-comparison', 'uniform-and-changing-series'],
    summary: 'Find a plan’s net present value (NPV) and the steady yearly amount worth the same, then compare the rankings.',
    lab: 'npv-build', labPrompt: 'Read the three steps that lead to 11.56. Raise the rate until the running total ends below zero. Then set the rate to 0% and check that the steps are simply −100, +60 and +60.',
    labModelNote: 'The project has one payment now and two equal year-end receipts.',
    concepts: [
      ['Sum values at one date', String.raw`A purchase now and a receipt next year can go in the same total after you discount both to the same date. Net present value (NPV) adds the signed value of each cash flow \(C_t\) in year \(t\) from zero through horizon \(n\). For constant effective rate \(i\), \[\mathrm{NPV}=\sum_{t=0}^{n}\frac{C_t}{(1+i)^t}.\] Year-zero costs are undiscounted.

A positive incremental NPV creates value relative to the defined base case at the chosen rate. A negative one consumes value. Discounting each ledger separately and then taking the difference gives the same result as discounting the incremental ledger.`],
      ['Express an equivalent uniform amount', 'The equivalent annual value is a payment of the same amount at every year end that reproduces the same present value over the same number of years. Divide present value by the ordinary-annuity factor. The result has units of money per year and serves as a comparison measure. Actual amounts may differ each year.'],
      ['Know what ranking the arithmetic supports', 'At the same discount rate and horizon, each NPV is multiplied by the same positive conversion factor, so annual value and present value give the same order. For a cost-only ledger, prefer the smaller positive present cost among service-equivalent options. For an investment with both receipts and payments, prefer higher comparable net value if the choices are mutually exclusive.\n\nDependencies and budget limits may change which combinations are feasible.'],
    ],
    examples: [['Value a two-year investment', 'Pay 100 now and receive 60 at each of the next two year ends. At 5%, NPV is −100 + 60/1.05 + 60/1.05² = 11.56. Divide by the two-period annuity factor of about 1.8594 for an equivalent annual net value of about 6.22.']],
    questions: [['A project’s annual cost is 10 at year end for two years and its initial cost is 6. What is its positive present cost at 0%?', 'Add the three undiscounted costs, 6 + 10 + 10 = 26. Its equivalent annual cost is 13 over the two-year horizon.'], ['Why can a higher NPV option still be outside the decision?', 'The comparison cannot override a binding constraint such as service, financing or project dependencies. Feasibility is checked first.']],
    equationNotation: { NPV: 'Net present value expressed in currency units.', C_t: 'Signed cash flow in year t.', t: 'Year counted from the base date.', n: 'Last year of the common study period.', i: 'Effective annual discount rate as a decimal.' },
    sources: [davis('Present and annual worth'), georgia('Outcomes 6–7 and worth analysis'), nist('Chapters 5–7 · present worth and comparison')],
  }),
  practice({
    id: 'internal-rate-of-return', title: 'When does net present value reach zero?', minutes: 22,
    intuition: 'Suppose you borrow to buy a machine that earns money. At a low interest rate you come out ahead, and at a high one you lose. Somewhere in between is the rate at which you only just break even.',
    figureAfter: 'Expect ambiguity with later obligations',
    conceptFigures: {
      'Read the zero as a condition': 'falling-profile',
      'Compare incremental cash flows': 'small-or-large',
    },
    prerequisites: ['net-present-value-and-annual-worth'],
    summary: 'Find rates that make an investment break even in present-value terms. Explain why one ledger can give more than one rate.',
    lab: 'return-profile', labPrompt: 'Compare the two cash-flow cases. For the one with a closing obligation, move the rate to each ringed crossing and check that NPV is zero. Then read NPV at 15%.',
    labModelNote: 'The model looks for crossings between 0% and 40%. A curve that only touches zero, or crosses outside that range, needs a separate check.',
    knowledgeCheck: checks.roots,
    concepts: [
      ['Read the zero as a condition', 'An internal rate of return (IRR) is a rate at which the signed cash-flow ledger has zero present value. A typical investment pays once at the start and receives positive amounts later.\n\nPlot net present value (NPV) against the discount rate to get the **NPV profile**. For that pattern of payments, the curve falls as the rate rises. A positive crossing has the familiar interpretation if the project has one and the required rate is defined consistently.'],
      ['Expect ambiguity with later obligations', 'An investment can receive a benefit and then have a large disposal obligation. Each extra change between paying and receiving allows more than one crossing, or none in the range considered. A solver started at one guess can find one crossing and miss another.\n\nInspect the profile and compute NPV at the declared rate before making a decision. At a proposed crossing, calculate how far the remaining net value is from zero. Compare that difference with the error you agreed to allow.'],
      ['Compare incremental cash flows', 'A small investment can have a higher stand-alone percentage return than a large investment that creates more money at the hurdle rate. Evaluate the increment from the feasible base or from the preferred lower-investment alternative. The incremental NPV provides the decision measure when the aim is to maximise value. Use an incremental IRR only when the incremental cash-flow shape makes its interpretation clear.'],
    ],
    examples: [['Find two roots on one profile', 'The signed ledger at times 0, 1 and 2 is −100, +230, −132. At 10%, the last terms are approximately +209.09 and −109.09. At 20% they are +191.67 and −91.67. Both rates give zero. The signed NPV at 15% is about +0.189. The decision depends on the chosen rate and service boundary.']],
    questions: [['Two cash-flow signs change twice. Does that prove there are two usable IRRs?', 'No. Multiple sign changes make multiple roots possible. Some roots may be repeated, outside the rate range or absent. Check the actual profile.'], ['Why should two investments with different scales be compared using a common discount rate?', 'The common rate gives a value to each dated cash flow on one policy basis. Higher percentage return may have applied to much less capital.']],
    sources: [davis('Rate of return and invalid methods'), georgia('Economic worth and rate of return'), nptel('Week 3 · methods of comparison')],
  }),
  practice({
    id: 'benefit-cost-and-break-even', title: 'Use ratio and recovery measures with care', minutes: 19,
    intuition: 'A cake stall pays 50 for its pitch before it sells anything. Each cake then brings in a little more than its ingredients cost. The useful question is how many cakes cover the pitch.',
    figureAfter: 'Break-even means equal outcomes under a parameter change',
    conceptFigures: {
      'Declare how benefits and costs are classified': 'ratio-or-amount',
      'Find when cumulative net cash flow first recovers': 'running-balance',
    },
    prerequisites: ['internal-rate-of-return'],
    summary: 'Calculate benefits per unit of cost, the sales needed to cover costs and the time it takes to recover a payment.',
    lab: 'break-even', labPrompt: 'Set the sales to 10 and check that revenue and cost are equal. Then raise the cost to make a unit until it passes the sale price. What happens to the meeting point?',
    labModelNote: 'Price and unit cost are the same at every volume, and there is no limit on capacity.',
    concepts: [
      ['Declare how benefits and costs are classified', 'A **benefit-cost ratio** divides the present value of benefits by the present value of costs. A ratio above one with a positive denominator means counted benefits exceed counted costs.\n\nMoving an avoided cost between numerator and denominator can change the ratio while net benefit stays the same. Use consistent categories, dates and perspective. For exclusive projects, compare net or incremental benefits rather than ranking by a raw ratio.'],
      ['Find when cumulative net cash flow first recovers', 'Start with the signed incremental ledger relative to the base case. Keep a running balance as each receipt or payment comes due. Include costs that arrive after the initial purchase.\n\nSimple payback is the first date on which the undiscounted cumulative balance reaches zero or more. Discounted payback first expresses each dated net amount at time zero, then applies the same test.\n\nWith year-end dating, check the balance at each year end. Report no payback within the stated horizon if its balance never recovers. Amounts after first recovery affect net value and can reverse the balance.'],
      ['Break-even means equal outcomes under a parameter change', String.raw`For constant sale price \(p\), variable cost \(v\) per unit, and fixed cost \(K\) per period, margin is \((p-v)q-K\) at quantity \(q\). If the contribution \(p-v\) is positive, the break-even quantity is \(K/(p-v)\). If the contribution is zero or negative and the fixed cost is positive, selling more cannot recover it in this model. Check capacity and other constraints before interpreting the crossing.`],
    ],
    examples: [
      ['Compare a ratio with absolute value', 'At the evaluation date a small project has present benefit 15 and cost 10. A larger exclusive option has benefit 120 and cost 100. The ratios are 1.5 and 1.2, but the net values are 5 and 20. The larger option adds more value if both can be funded and supply the required service.'],
      ['Include an interim cost in payback', 'A signed ledger from year zero through year four is −100, +70, −30, +40 and +30, with year-end amounts after the initial payment. Cumulative balances are −100, −30, −60, −20 and +10. Simple payback occurs at year four. Discounts at 5% give cumulative balances of −100, −33.33, −60.54, −25.99 and −1.31, so discounted payback is outside the four-year study.'],
    ],
    questions: [['A process has fixed cost 50, earns 9 per unit and incurs 4 variable cost per unit. How many units cover fixed cost?', 'Each unit contributes 5. The zero-margin volume is 50 / 5 = 10 units, under the assumed constant cost and price.'], ['Can a project with a payback of two years have negative NPV over five years?', 'Yes. Large later costs or a higher discount rate can outweigh the receipts used for the first recovery. Evaluate the full ledger.']],
    equationNotation: { p: 'Sale price per unit.', v: 'Variable cost per unit.', K: 'Fixed cost in one period.', q: 'Units in that period.' },
    sources: [davis('Benefit-cost, break-even and scenario analysis'), georgia('Economic worth outcomes'), nist('§6.4, pp. 86–87 · simple and discounted payback')],
  }),
];
