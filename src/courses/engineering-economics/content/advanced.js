import { checks } from './assessments.js';
import { practice, reading } from './lesson.js';
import { davis, georgia, nist, nptel } from './sources.js';

export const accounting = [
  reading('connect-assets-to-cash', 'Separate the asset ledger from cash', 6,
    'Explain why a book amount may change when no money moves.', [
      ['Buying and using an asset are different events', 'The station pays at the purchase date. Accounting may allocate the asset cost across later periods of use. That allocation changes the book amount each period. It does not repeat the purchase payment.'],
      ['Accounting can still change a later payment', 'Some tax regimes permit a deduction that reduces taxes paid. A cost allocation affects the economic cash ledger only through an actual cash effect, such as the timing of tax, sale or settlement.'],
      ['Name the assumptions before doing the arithmetic', 'A book allocation might depend on estimated life and residual value. An eligible tax deduction is governed by different rules. The practice uses hypothetical schedules so that learners can see the link without assuming a particular regime.'],
    ], ['economic-life']),
  practice({
    id: 'depreciation-and-book-value', title: 'Trace depreciation and carrying amount', minutes: 19, illustration: true,
    prerequisites: ['connect-assets-to-cash', 'keeping-or-replacing'],
    summary: 'Compare allocation schedules and distinguish carrying amount from market value and payments.',
    concepts: [
      ['Allocate a historical cost over periods of benefit', String.raw`A straight-line illustration uses initial book cost \(B_0\), book residual \(S\) and a life of \(n\) periods. Per-period depreciation is \(D=(B_0-S)/n\). The carrying amount after \(t\) periods in that schedule is \(B_0-tD\). The convention assumes a full allocation period and a set residual floor.`],
      ['Declining balance changes the time profile', 'A declining-balance illustration multiplies the opening book amount by a chosen fraction in each period. It allocates more early and less later. A floor prevents allocating below the residual value under the stated policy. Other conventions can use usage or change the method near retirement. Compare the schedule rather than treating a single percentage as a universal rule.'],
      ['Separate book, market and tax bases', 'Market value comes from expected proceeds at a date. Book amount comes from recorded cost and allocated depreciation, adjusted under the accounting policy. Tax basis may follow a different regime. The defender choice uses current opportunity and later proceeds. A tax study starts from the applicable tax deductions, which may differ from financial reporting.'],
    ],
    examples: [['Allocate 100 to a residual of 10', 'Over ten years, straight-line depreciation is (100 − 10)/10 = 9 yearly. After three years the carrying amount is 73. With a hypothetical 20% declining-balance method and no floor reached, the first two allocations are 20 and 16. After two years the book amount is 64. Neither schedule predicts the sale offer.']],
    questions: [['A piece of equipment has a book amount of 25. What is the best evidence for its current market value?', 'Recent comparable sale evidence or a credible buyer quote, adjusted for relevant condition and removal costs. The book amount alone does not establish an opportunity cost.'], ['Why keep depreciation out of a pre-tax cash-flow sum?', 'The acquisition or financing cash flow is already tracked at its date. Periodic book allocations are noncash and would count that expense again.']],
    equationNotation: { B_0: 'Opening book cost in currency units.', S: 'Residual used in the accounting illustration.', n: 'Number of allocation periods.', D: 'Annual depreciation in this straight-line illustration.', t: 'Elapsed allocation periods.' },
    sources: [davis('Taxes and depreciation'), georgia('Depreciation and income taxes'), nptel('Week 5 · depreciation')],
  }),
  practice({
    id: 'tax-cash-flow', title: 'Convert a hypothetical deduction into cash effects', minutes: 21,
    prerequisites: ['depreciation-and-book-value', 'price-basis-and-rates'],
    summary: 'Build a simple after-tax operating ledger and identify assumptions about deductions and timing.',
    concepts: [
      ['Calculate tax from the taxable amount', String.raw`In the exercise, positive operating cash savings \(X\) before depreciation are taxable. Eligible depreciation \(D\) reduces that base. At constant hypothetical tax rate \(\tau\), the cash after tax is \[X-\tau(X-D)=X(1-\tau)+\tau D.\] The term \(\tau D\) is the cash effect of a usable deduction under the stated assumptions. Depreciation itself is a bookkeeping entry.`],
      ['Check that the deduction is usable', 'The simple formula assumes enough taxable income to use the deduction in that year and applies one rate. When deductions are limited, taxable income is low or relief can only be used later, the cash effect and timing change. Treat the initial capital payment, sale proceeds and any associated tax as separate dated lines. This exercise does not prescribe tax treatment.'],
      ['Keep the tax ledger and inflation basis consistent', 'If taxable amounts and deductions come from nominal accounting values, calculate the nominal tax first. To express it in base-date purchasing power, deflate the cash tax by the assumed general price factor. A nominal deduction schedule from original cost does not necessarily rise with future general prices. Match the after-tax discount policy to the converted amounts.'],
    ],
    examples: [['Find the cash effect of an allowance', 'Operating cash savings are 80, eligible depreciation is 30 and the hypothetical rate is 25%. Taxable savings are 50. Cash tax is 12.50, leaving 67.50 in after-tax cash. Compared with the same situation without a deduction, the annual saving is 7.50.']],
    questions: [['What stays in the economic ledger when the project has both a year-zero equipment payment and year-one depreciation?', 'Keep the equipment payment as a real cash line. Record cash tax computed with the allowable deduction in year one. Do not subtract depreciation again from that year’s cash.'], ['The company cannot use a hypothetical deduction until year three. Is a year-one benefit justified?', 'No. Place the benefit when it actually affects tax cash flows, if eligible, and discount from that date.']],
    equationNotation: { X: 'Operating cash savings before tax in currency units.', D: 'Usable tax deduction for the year.', '\\tau': 'Hypothetical tax rate as a decimal.' },
    sources: [davis('After-tax analysis and inflation'), georgia('Outcome 8 · after-tax cash flows')],
  }),
];

export const uncertainty = [
  reading('test-what-could-change', 'Find what could change the choice', 6,
    'Separate assumptions that matter to the decision from those with little effect.', [
      ['A spreadsheet total is a conditional result', 'Amberwater’s efficient pump looks cheaper at the base energy price. The ranking could change if the tariff falls, duty changes or the service plan ends early. Test those inputs before describing the result as stable.'],
      ['Questions about impact and likelihood differ', 'A change can move the result far without being likely. Conversely, a small but likely change may never reverse the decision. You can investigate the size of a change before assigning a probability.'],
      ['Learn where better evidence matters', 'A switching point puts a measurement or quote in context. If the observed range includes the switch, it may be useful to measure that input more carefully. If no feasible value changes the order, consider what else could still invalidate the choice.'],
    ], ['build-life-cycle-cost', 'tax-cash-flow']),
  practice({
    id: 'sensitivity-and-switching', title: 'Locate the value that reverses a ranking', minutes: 23, illustration: true,
    prerequisites: ['test-what-could-change', 'benefit-cost-and-break-even', 'build-life-cycle-cost'],
    summary: 'Compare one-variable sensitivity, solve for a switch and interpret a signed decision margin.',
    knowledgeCheck: checks.sensitivity,
    lab: 'energy-switch', labPrompt: 'Read the margin at the baseline energy price. Move the multiplier through the switch. Change the real rate and record which direction the crossing moves.',
    labModelNote: 'The horizon is eight years. The multiplier applies equally to both energy cost ledgers, leaving duty, maintenance and service unchanged.',
    concepts: [
      ['Define the difference before varying an input', 'Take the standard pump present cost minus the efficient pump present cost. A positive margin means the efficient pump costs less. Recompute the full comparison for each input setting. A difference that mixes positive costs with signed net values can reverse the apparent preference by mistake.'],
      ['Solve for equal value on one model basis', String.raw`In the lab the margin is \(M(x)=a+bx\), where \(x\) scales the annual energy price. The non-energy contribution is \(a\), and \(b\) is the present value of the energy saving at the base price. If \(b\ne0\), the switch is \(x=-a/b\). Check whether it is inside the physically plausible range and verify the sign on either side. Curved models may have no crossing, one or several. Use bracketing or a profile before interpreting an apparently precise root.`],
      ['Show how the search changes the decision', 'A profile lets someone read a margin near zero and see where the input range leaves the conclusion uncertain. Pair one-variable sensitivity with a joint scenario for variables that change together. A higher discount rate can change the weight of later savings or replacement payments without saying anything about their probability.'],
    ],
    examples: [['Use the energy switch at Amberwater', 'At 5%, the present-value margin is about 15.32 at the base energy price. Changing the multiplier by one changes the margin by about 38.78. The multiplier that brings the margin to zero is about 0.605. At 0.50 the margin is about −4.07, giving the standard pump the lower modelled cost.']],
    questions: [['The plausible energy multiplier lies between 0.80 and 1.10. What does a switch at 0.605 establish?', 'Within that range and with the other assumptions fixed, the energy multiplier alone does not reverse the efficient pump recommendation. Other changes can still matter.'], ['A different discount rate moves the switch. How should the result be reported?', 'Give the rate and price basis for each switch. Separate the required decision rate from illustrative sensitivity cases.']],
    equationNotation: { M: 'Present-value cost of the standard option minus that of the efficient option.', x: 'Energy-price multiplier, dimensionless.', a: 'Margin with the energy term removed.', b: 'Present-value energy-cost difference at the base price.' },
    sources: [nist('Chapter 8 · sensitivity and break-even'), davis('Sensitivity and break-even'), georgia('Economic comparison of alternatives')],
  }),
  practice({
    id: 'scenario-economics', title: 'Compare joint scenarios and their downside', minutes: 21,
    prerequisites: ['sensitivity-and-switching'],
    summary: 'Calculate a scenario-weighted net value when probabilities are justified and report downside separately.',
    concepts: [
      ['Use coherent joint assumptions', 'A high-demand scenario can change energy use, staffing, capacity and downtime at the same time. Select values that describe one physically possible state. An extreme value for each input is not automatically a coherent scenario, and one-at-a-time sensitivity does not show joint variation.'],
      ['Weight only a complete probability model', String.raw`When scenarios are mutually exclusive and exhaustive, the expected value of a worth measure is \(\mathbb E[V]=\sum_j p_j V_j\), where \(p_j\) and \(V_j\) are the probability and evaluated value of scenario \(j\). Use comparable price bases and dates across values. Probabilities should reflect evidence or a stated elicitation. Without a defensible probability model, report each scenario and what drives it.`],
      ['A mean can hide service or downside concerns', 'A positive average can coexist with an unacceptable loss or a failure to provide service in one scenario. Report the range, downside probabilities if supported, and whether hard service constraints hold. Expected value is one decision measure. Its usefulness depends on the organisation’s objective and how it bears repeated or concentrated loss.'],
    ],
    examples: [['Compute the mean without inventing certainty', 'Three mutually exclusive outcomes have probabilities 0.25, 0.50 and 0.25, with net values −4, 12 and 28. The expectation is −1 + 6 + 7 = 12. There is still a 0.25 probability of negative value under this model.']],
    questions: [['Three named scenarios have no justified weights. Can you average their costs and call it an expectation?', 'Only with an explicit equal-probability model justified by evidence. Otherwise report the individual results, range and switching assumptions.'], ['An alternative has higher expected value but misses the service constraint in the severe scenario. What should the report show?', 'State the infeasible scenario and the consequence. Apply the policy for service feasibility and uncertainty before recommending the higher average.']],
    equationNotation: { V: 'Net value under the decision model, in currency units.', p_j: 'Probability of scenario j.', V_j: 'Net value in scenario j.', j: 'Scenario index.' },
    sources: [davis('Probabilistic analysis and expected value'), nist('Chapter 8 · scenario and probabilistic approaches')],
  }),
];

export const evidence = [
  reading('make-the-evidence-reusable', 'Write a decision others can revisit', 6,
    'Turn the calculation into a traceable engineering recommendation.', [
      ['An engineering decision makes a service promise', 'An economic ranking applies under a particular duty, reliability and investment horizon. Operations, procurement and engineering need enough of the assumptions to judge when those conditions change.'],
      ['Name the evidence and the gaps', 'Measured duty and supplier quotes have dates and limits. A modelling assumption is another kind of input. Record which one drives the argument, which needs a better estimate and who can supply it.'],
      ['Preserve the calculation', 'A spreadsheet or small model that reproduces the dated ledger makes it possible to challenge an estimate without reconstructing the whole decision. Keep the selected result, close alternatives and a trigger for reconsideration together.'],
    ], ['scenario-economics', 'tax-cash-flow']),
  practice({
    id: 'infrastructure-and-energy', title: 'Compare energy and infrastructure service', minutes: 20,
    prerequisites: ['make-the-evidence-reusable', 'build-life-cycle-cost'],
    summary: 'Translate duty and energy evidence into service-equivalent cost and benefit estimates.',
    concepts: [
      ['Model the delivered service first', 'For pumping, define flow, head, operating hours and availability. Peak power ratings alone do not give energy consumption. Use delivered duty and representative electrical input at the relevant points on the operating curve. Model utility demand charges and consumption charges separately when the rates depend on different drivers.'],
      ['Apply the same boundary to energy systems', 'In an energy investment, separate installed capacity, time-dependent generation, storage or replacement, and energy actually delivered to the required load. An energy cost per unit is comparable only with the same service assumptions. A discounted per-unit calculation divides present cost by discounted service units and requires an explicitly defined measurement of those units. Reliability and curtailment can still change the feasibility screen.'],
      ['Include unpriced effects transparently', 'For public infrastructure, some benefits accrue to users or communities rather than the owner. State that perspective and keep quantified noncash benefits separate from the operator’s budget. Where an environmental or safety constraint is mandatory, apply it as a condition rather than trading it away using an unsubstantiated price.'],
    ],
    examples: [['Value measured run-hour savings', 'At matched flow and head, one pump draws 16 kW and another 12 kW. With 4,000 hours at that duty, the difference is 16,000 kWh a year. At 0.15 currency units per kWh that is 2,400 yearly before other charges. If duty varies, estimate the energy at each operating point and weight it by operating hours.']],
    questions: [['Can generator A be treated as cheaper if its rated output is greater but it cannot supply required power during stored-energy shortages?', 'Check service hours, dispatch, energy delivery and backup capability first. A nameplate capacity comparison does not establish equivalent service.'], ['Where do replacement batteries and their eventual disposal enter the ledger?', 'As costs or credits at the expected replacement and disposal dates, together with the service boundary and the adopted acceptance criteria.']],
    sources: [nist('Chapters 4, 5 and 7 · energy inputs and project examples'), davis('Benefit-cost and economic comparison')],
  }),
  practice({
    id: 'software-investment', title: 'Price a software or infrastructure transition', minutes: 20,
    prerequisites: ['infrastructure-and-energy', 'cost-boundaries-and-estimates', 'net-present-value-and-annual-worth'],
    summary: 'Estimate migration and operation for software alternatives measured against the same workload and reliability.',
    concepts: [
      ['Do not move cost across an invisible boundary', 'A software transition can shift costs from hardware to hosted consumption, from a team to a supplier, or from licences to internal maintenance. Include platform operation, monitoring, data movement, recovery drills and staff time. Track retiring and overlapping systems so that standby operation or dual writes do not disappear from the forecast.'],
      ['Use workload and service measurements', 'Compare a defined transaction mix, storage scale, availability and latency objective. Distinguish provisioned capacity, average use and peak provision. A lower resource price cannot imply a lower service cost without evidence for the amount needed at matching load. Estimate both steady-state and migration-period demand.'],
      ['Value time and uncertainty explicitly', 'An earlier migration can start the savings sooner, but it may require extra staffing or risk a longer overlap. Delay pushes both transition payments and savings later. Compare dated ledgers before and after test evidence rather than hiding the schedule in one average. Treat migration risk as a scenario with a stated cost or service effect.'],
    ],
    examples: [['Check a four-year platform switch', 'An alternative saves 30 per year for four years after a 90 up-front migration cost. Dual operation adds 20 at the end of year one. At 5% effective, present savings are 30 × 3.54595 = 106.38. Dual operation costs 19.05 in present terms. Net value is roughly −2.67 even though the steady service is cheaper.']],
    questions: [['What annual saving would make that four-year exercise break even with the same schedule?', 'Divide the 109.05 present-value setup and overlap cost by 3.54595, about 30.75 per year. Test whether the workload can actually realise that saving.'], ['A low-cost platform doubles response time at peak load. What is the next analysis step?', 'Decide whether it satisfies the service requirement. If extra resources are needed, benchmark a feasible configuration and recost it before comparison.']],
    sources: [georgia('Engineering costs and estimating, present worth'), nist('Chapters 2 and 9 · scope and evidence reporting')],
  }),
  practice({
    id: 'investment-evidence', title: 'Defend the recommendation with a ledger', minutes: 20,
    prerequisites: ['software-investment', 'scenario-economics', 'economic-life'],
    summary: 'Write a defensible recommendation with auditable inputs, decision boundaries and checks.',
    concepts: [
      ['Write a recommendation that says what it applies to', 'Name the feasible option, service obligation, horizon, rate and price basis. Give the signed difference from the base case, the reason the difference matters and what could reverse it. If a feasible option is too close on cost to distinguish, explain the other criterion or the evidence needed.'],
      ['Make the ledger reproducible', 'For every cost driver record quantity, units, unit price, timing, source and whether it is measured, estimated or assumed. Show the discount calculation on at least one dated entry and retain the rest in a table. Report precision with the estimates it rests on. A result displayed to the cent can still be uncertain by thousands.'],
      ['Add a validation plan and trigger', 'Identify a switching value or scenario where the comparison changes. Choose a measurement or test that addresses a sensitive input. Say when to revisit the decision, who owns the estimate, and what counts as evidence. Check the decision after conditions or requirements shift.'],
    ],
    examples: [['Tie a recommendation to one observation', 'The fictional operator selects the efficient pump at the base price and observes that the decision switches near 60.5% of that price under the model. The recommendation includes representative load metering and a review if tariff and duty evidence move the combined forecast near the switch or if service capacity changes.']],
    questions: [['What should be written next to a cost figure based on an unverified vendor claim?', 'Give the supplier and date, define the claim and units, identify what is assumed, and name an acceptance test or independent quote that would corroborate it.'], ['Why record the option that narrowly lost?', 'Its estimate and assumptions help a future reviewer recover the trade when demand, prices or feasibility change. A near tie may warrant better evidence before funding.']],
    sources: [nist('Chapter 2, Table 2-1 · documentation, and chapter 8 · uncertainty'), georgia('Structured economic decision-making'), davis('Selection of alternatives')],
  }),
];
