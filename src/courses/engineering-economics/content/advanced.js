import { checks } from './assessments.js';
import { practice, reading } from './lesson.js';
import { davis, georgia, nist, nptel } from './sources.js';

export const accounting = [
  reading('connect-assets-to-cash', 'Separate the asset ledger from cash', 6,
    'Explain why the recorded value of equipment can change after the station has paid for it.', {
      intuition: 'You pay for a laptop once. If you then tell yourself that it costs a fifth of its price each year, no more money leaves your account. You have only spread the first payment over time.',
      figureAfter: 'Buying and using an asset are different events',
      conceptFigures: {
        'Accounting can still change a later payment': 'deduction-path',
      },
    }, [
      ['Buying and using an asset are different events', 'The station pays at the purchase date. Accounting may allocate the asset cost across later periods of use. Each allocation reduces the **book amount**, the value the station still records for the asset. The cash payment stays on the purchase date.'],
      ['Accounting can still change a later payment', 'Some tax regimes permit a deduction that reduces taxes paid. A cost allocation affects the economic cash ledger only through an actual cash effect, such as the timing of tax, sale or settlement.'],
      ['Name the assumptions before doing the arithmetic', 'A book allocation might depend on estimated life and residual value. An eligible tax deduction is governed by different rules. The practice uses hypothetical schedules so that learners can see the link without assuming a particular regime.'],
    ], ['economic-life']),
  practice({
    id: 'depreciation-and-book-value', title: 'Trace depreciation and carrying amount', minutes: 19,
    intuition: 'A household might say that a sofa has used up a tenth of its price each year. That is a rule for sharing out a past cost. It does not say what anyone would pay for the sofa today.',
    figureAfter: 'Allocate a historical cost over periods of benefit',
    conceptFigures: {
      'Declining balance changes the time profile': 'first-two-allocations',
      'Separate book, market and tax bases': 'three-values',
    },
    prerequisites: ['connect-assets-to-cash', 'keeping-or-replacing'],
    summary: 'Compare two ways to spread a purchase cost over time and see what the remaining amount in the accounts represents.',
    lab: 'book-value', labPrompt: 'Compare the two methods after two years. Move the year to read forward and find when the equal method falls below the percentage method. Go back to year 2, then shorten the life and see which method reacts.',
    labModelNote: 'Allocations are made once at the end of each full year. The percentage method stops at the residual.',
    concepts: [
      ['Allocate a historical cost over periods of benefit', String.raw`A straight-line illustration uses initial book cost \(B_0\), book residual \(S\) and a life of \(n\) periods. Per-period depreciation is \(D=(B_0-S)/n\). The carrying amount after \(t\) periods in that schedule is \(B_0-tD\).

The carrying amount is what remains in the accounts after subtracting the allocations so far. This schedule assumes full periods and stops at the residual amount, the value left in the accounts at the end.`],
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
    intuition: 'Suppose you pay a quarter of your earnings in tax, and a rule lets you leave 30 of them out. You do not receive 30. You pay a quarter of 30 less, which is 7.50.',
    figureAfter: 'Calculate tax from the taxable amount',
    conceptFigures: {
      'Check that the deduction is usable': 'deduction-late',
    },
    prerequisites: ['depreciation-and-book-value', 'price-basis-and-rates'],
    summary: 'Work out how a hypothetical deduction changes the cash left after tax and when that saving occurs.',
    lab: 'tax-year', labPrompt: 'Read what the deduction of 30 is worth at 25%. Set the tax rate to 0% and explain the change. Return the rate to 25%, then lower the savings until part of the deduction has no effect.',
    labModelNote: 'The project is the only income in the year, and an unused deduction is not carried forward.',
    concepts: [
      ['Calculate tax from the taxable amount', String.raw`In the exercise, positive operating cash savings \(X\) before depreciation are taxable. Eligible depreciation \(D\) reduces that base. At constant hypothetical tax rate \(\tau\), the cash after tax is \[X-\tau(X-D)=X(1-\tau)+\tau D.\] The term \(\tau D\) is the cash effect of a usable deduction under the stated assumptions. Depreciation itself is a bookkeeping entry.`],
      ['Check that the deduction is usable', 'The simple formula assumes enough taxable income to use the deduction in that year and applies one rate. When deductions are limited, taxable income is low or relief can only be used later, the cash effect and timing change. Treat the initial capital payment, sale proceeds and any associated tax as separate dated lines. This exercise does not prescribe tax treatment.'],
      ['Keep the tax ledger and inflation basis consistent', 'If taxable amounts and deductions come from nominal accounting values, calculate the nominal tax first. To express the cash tax in base-date purchasing power, divide by the assumed price multiplier from the base date to the tax date. A nominal deduction schedule from original cost does not necessarily rise with future general prices. Match the after-tax discount policy to the converted amounts.'],
    ],
    examples: [['Find the cash effect of an allowance', 'Operating cash savings are 80, eligible depreciation is 30 and the hypothetical rate is 25%. Taxable savings are 50. Cash tax is 12.50, leaving 67.50 in after-tax cash. Compared with the same situation without a deduction, the annual saving is 7.50.']],
    questions: [['What stays in the economic ledger when the project has both a year-zero equipment payment and year-one depreciation?', 'Keep the equipment payment as a real cash line. Record cash tax computed with the allowable deduction in year one. Do not subtract depreciation again from that year’s cash.'], ['The company cannot use a hypothetical deduction until year three. Is a year-one benefit justified?', 'No. Place the benefit when it actually affects tax cash flows, if eligible, and discount from that date.']],
    equationNotation: { X: 'Operating cash savings before tax in currency units.', D: 'Usable tax deduction for the year.', '\\tau': 'Hypothetical tax rate as a decimal.' },
    sources: [davis('After-tax analysis and inflation'), georgia('Outcome 8 · after-tax cash flows')],
  }),
];

export const uncertainty = [
  reading('test-what-could-change', 'Find what could change the choice', 6,
    'Separate assumptions that matter to the decision from those with little effect.', {
      intuition: 'Before a long drive you might check the fuel, the tyres and the weather. You would worry most about the one that could stop you from arriving. A cost comparison deserves the same check.',
      figureAfter: 'A spreadsheet total is a conditional result',
      conceptFigures: {
        'Learn where better evidence matters': 'near-or-far-switch',
      },
    }, [
      ['A spreadsheet total is a conditional result', 'Amberwater’s efficient pump looks cheaper at the base energy price. The ranking could change if the tariff falls, duty changes or the service plan ends early. Test those inputs before describing the result as stable.'],
      ['Questions about impact and likelihood differ', 'A change can move the result far without being likely. Conversely, a small but likely change may never reverse the decision. You can investigate the size of a change before assigning a probability.'],
      ['Learn where better evidence matters', 'A **switching point** is the input value where two options come out even. Compare a measurement or quote with that point to see how close the choice is to changing. If the observed range includes the switch, it may be useful to measure that input more carefully. If no feasible value changes the order, consider what else could still invalidate the choice.'],
    ], ['build-life-cycle-cost', 'tax-cash-flow']),
  practice({
    id: 'sensitivity-and-switching', title: 'Locate the value that reverses a ranking', minutes: 23,
    intuition: 'A bus pass is worth buying only if you travel often enough. Below some number of trips, single tickets cost less. Finding that number tells you more than asking whether the pass is good value.',
    figureAfter: 'Solve for equal value on one model basis',
    conceptFigures: {
      'Define the difference before varying an input': 'both-costs-at-three-prices',
      'Show how the search changes the decision': 'rate-moves-the-switch',
    },
    prerequisites: ['test-what-could-change', 'benefit-cost-and-break-even', 'build-life-cycle-cost'],
    summary: 'Change one input at a time and find where the two pump options cost the same.',
    knowledgeCheck: checks.sensitivity,
    lab: 'energy-switch', labPrompt: 'Read the margin at the baseline energy price. Move the multiplier through the switch. Change the real rate and record which direction the crossing moves.',
    labModelNote: 'The horizon is eight years. The multiplier applies equally to both energy cost ledgers, leaving duty, maintenance and service unchanged.',
    concepts: [
      ['Define the difference before varying an input', 'Subtract the efficient pump’s present cost from the standard pump’s present cost. The difference is the **margin**. If it is positive, the efficient pump costs less. Recompute the full comparison for each input setting. A difference that mixes positive costs with signed net values can reverse the apparent preference by mistake.'],
      ['Solve for equal value on one model basis', String.raw`In the lab the margin is \(M(x)=a+bx\), where \(x\) scales the annual energy price. The non-energy contribution is \(a\), and \(b\) is the present value of the energy saving at the base price. If \(b\ne0\), the switch is \(x=-a/b\).

Check whether it is inside the physically plausible range and verify the sign on either side. Curved models may have no crossing, one or several. Plot the margin over the whole range before you trust one precise answer.`],
      ['Show how the search changes the decision', 'Plot the cost difference against the energy price. If the plausible prices span the crossing, some prices favour one pump and some favour the other. Pair one-variable sensitivity with a joint scenario for variables that change together. A higher discount rate can change the weight of later savings or replacement payments without saying anything about their probability.'],
    ],
    examples: [['Use the energy switch at Amberwater', 'At 5%, the present-value margin is about 15.32 at the base energy price. Changing the multiplier by one changes the margin by about 38.78. The multiplier that brings the margin to zero is about 0.605. At 0.50 the margin is about −4.07, giving the standard pump the lower modelled cost.']],
    questions: [['The plausible energy multiplier lies between 0.80 and 1.10. What does a switch at 0.605 establish?', 'Within that range and with the other assumptions fixed, the energy multiplier alone does not reverse the efficient pump recommendation. Other changes can still matter.'], ['A different discount rate moves the switch. How should the result be reported?', 'Give the rate and price basis for each switch. Separate the required decision rate from illustrative sensitivity cases.']],
    equationNotation: { M: 'Present-value cost of the standard option minus that of the efficient option.', x: 'Energy-price multiplier, dimensionless.', a: 'Margin with the energy term removed.', b: 'Present-value energy-cost difference at the base price.' },
    sources: [nist('Chapter 8 · sensitivity and break-even'), davis('Sensitivity and break-even'), georgia('Economic comparison of alternatives')],
  }),
  practice({
    id: 'scenario-economics', title: 'Compare joint scenarios and their downside', minutes: 21,
    intuition: 'A wet summer changes several things at once for a farm: the crop, the pumping bill and the state of the tracks. Changing one of them on paper while the others stay dry describes a summer that could not happen.',
    figureAfter: 'Weight only a complete probability model',
    conceptFigures: {
      'Use coherent joint assumptions': 'moves-together',
      'A mean can hide service or downside concerns': 'mean-hides',
    },
    prerequisites: ['sensitivity-and-switching'],
    summary: 'Use supported probabilities to calculate an average value. Report how bad the unfavourable outcomes could be.',
    lab: 'scenario-mix', labPrompt: 'Read the average for the opening case. Set the poor year to −20, then raise the chance of a good year until the average returns to 12. What has changed for someone who cannot afford a loss?',
    labModelNote: 'The three outcomes cannot happen together and no other outcome is possible. The numbers are invented.',
    concepts: [
      ['Use coherent joint assumptions', 'A high-demand scenario can change energy use, staffing, capacity and downtime at the same time. Choose input values that can occur together. For example, a longer daily pumping schedule can increase energy use and leave less time for maintenance. An extreme value for each input is not automatically a coherent scenario, and one-at-a-time sensitivity does not show joint variation.'],
      ['Weight only a complete probability model', String.raw`Suppose only one scenario can happen and the list leaves no possibility out. The **expected value** of a worth measure is \(\mathbb E[V]=\sum_j p_j V_j\), where \(p_j\) and \(V_j\) are the probability and evaluated value of scenario \(j\). Use comparable price bases and dates across values. Probabilities should come from evidence, or from experts whose judgements you record. Without a defensible probability model, report each scenario and what drives it.`],
      ['A mean can hide service or downside concerns', 'A positive average can coexist with an unacceptable loss or a failure to provide service in one scenario. Report the range, downside probabilities if supported, and whether hard service constraints hold. Expected value is one decision measure. Its usefulness depends on the organisation’s objective and how it bears repeated or concentrated loss.'],
    ],
    examples: [['Compute the mean without inventing certainty', 'Three mutually exclusive outcomes have probabilities 0.25, 0.50 and 0.25, with net values −4, 12 and 28. Multiply each value by its probability and add the three results. The expected value is 0.25 × (−4) + 0.50 × 12 + 0.25 × 28 = −1 + 6 + 7 = 12 currency units. There is still a 0.25 probability of negative value under this model.']],
    questions: [['Three named scenarios have no justified weights. Can you average their costs and call it an expectation?', 'Only with an explicit equal-probability model justified by evidence. Otherwise report the individual results, range and switching assumptions.'], ['An alternative has higher expected value but misses the service constraint in the severe scenario. What should the report show?', 'State the infeasible scenario and the consequence. Apply the policy for service feasibility and uncertainty before recommending the higher average.']],
    equationNotation: { '\\mathbb E': 'Expected value, the average weighted by probability.', V: 'Net value under the decision model, in currency units.', p_j: 'Probability of scenario j.', V_j: 'Net value in scenario j.', j: 'Scenario index.' },
    sources: [davis('Probabilistic analysis and expected value'), nist('Chapter 8 · scenario and probabilistic approaches')],
  }),
];

export const evidence = [
  reading('make-the-evidence-reusable', 'Write a decision others can revisit', 6,
    'Write a recommendation a colleague can reproduce as prices, usage or requirements change.', {
      intuition: 'A recipe that says only “bake until done” helps nobody but its author. Written with amounts and times, it lets someone else bake the cake, or change it for eight people.',
      figureAfter: 'Name the evidence and the gaps',
      conceptFigures: {
        'Preserve the calculation': 'total-or-ledger',
      },
    }, [
      ['An engineering decision makes a service promise', 'An economic ranking applies under a particular duty, reliability and investment horizon. Operations, procurement and engineering need enough of the assumptions to judge when those conditions change.'],
      ['Name the evidence and the gaps', 'Measured duty and supplier quotes have dates and limits. A modelling assumption is another kind of input. Record which one drives the argument, which needs a better estimate and who can supply it.'],
      ['Preserve the calculation', 'A spreadsheet or small model that reproduces the dated ledger makes it possible to challenge an estimate without reconstructing the whole decision. Keep the selected result, close alternatives and a trigger for reconsideration together.'],
    ], ['scenario-economics', 'tax-cash-flow']),
  practice({
    id: 'infrastructure-and-energy', title: 'Compare energy and infrastructure service', minutes: 20,
    intuition: 'Two kettles both boil the water. The one that draws less power for the same time leaves a smaller bill. The comparison is fair only if both boil the same amount of water.',
    figureAfter: 'Model the delivered service first',
    conceptFigures: {
      'Apply the same boundary to energy systems': ['variable-duty', 'load-and-sun'],
    },
    prerequisites: ['make-the-evidence-reusable', 'build-life-cycle-cost'],
    summary: 'Compare the energy costs of equipment delivering the same flow, pressure and hours of service.',
    lab: 'pump-duty', labPrompt: 'Note which pump wins with 1,000 hours at full flow and 3,000 at low flow. Move hours from low flow to full flow until the other pump wins. Then change the price and check whether it can change the winner.',
    labModelNote: 'Each flow has one steady power, and the bill covers energy only.',
    concepts: [
      ['Model the delivered service first', 'For each pump, specify how much water moves per second and the **head**, the energy the pump adds per unit weight of water, usually expressed in metres. Record operating hours and when service must be available.\n\nTo estimate energy, use the power the pump draws while doing that work and the time it runs. Use delivered duty and representative electrical input at the relevant points on the operating curve.\n\nA utility may charge for the energy you use and, separately, for your highest power draw. Model those two charges on their own when both apply.'],
      ['Apply the same boundary to energy systems', 'In an energy investment, separate installed capacity, time-dependent generation, storage or replacement, and energy actually delivered to the required load. An energy cost per unit is comparable only with the same service assumptions.\n\nA discounted per-unit calculation divides present cost by discounted service units and requires an explicitly defined measurement of those units. Reliability and **curtailment**, when a generator is told to cut its output, can still decide whether an option is feasible.'],
      ['Include unpriced effects transparently', 'For public infrastructure, some benefits accrue to users or communities rather than the owner. State that perspective and keep quantified noncash benefits separate from the operator’s budget. Where an environmental or safety constraint is mandatory, apply it as a condition rather than trading it away using an unsubstantiated price.'],
    ],
    examples: [['Value measured run-hour savings', 'At the same flow and head, one pump draws 16 kilowatts (kW) and another draws 12 kW. Running for 4,000 hours per year saves 4 kW × 4,000 hours, or 16,000 kilowatt-hours (kWh) per year. At 0.15 currency units per kWh that is 2,400 yearly before other charges. If duty varies, estimate the energy at each operating point and weight it by operating hours.']],
    questions: [['Can generator A be treated as cheaper if its rated output is greater but it cannot supply required power during stored-energy shortages?', 'Check service hours, dispatch, energy delivery and backup capability first. A nameplate capacity comparison does not establish equivalent service.'], ['Where do replacement batteries and their eventual disposal enter the ledger?', 'As costs or credits at the expected replacement and disposal dates, together with the service boundary and the adopted acceptance criteria.']],
    sources: [nist('Chapters 4, 5 and 7 · energy inputs and project examples'), davis('Benefit-cost and economic comparison')],
  }),
  practice({
    id: 'software-investment', title: 'Price a software or infrastructure transition', minutes: 20,
    intuition: 'Moving house often means paying two rents for a month. If you compare only the old rent with the new one, the move looks cheaper than it is.',
    figureAfter: 'Value time and uncertainty explicitly',
    conceptFigures: {
      'Do not move cost across an invisible boundary': 'moved-cost',
      'Use workload and service measurements': 'peak-and-average',
    },
    prerequisites: ['infrastructure-and-energy', 'cost-boundaries-and-estimates', 'net-present-value-and-annual-worth'],
    summary: 'Compare what it costs to move to and run each platform under the same load and reliability requirements.',
    lab: 'platform-move', labPrompt: 'Follow the running total from the cost of moving to year four. Remove the overlap and read the result again. Then put the overlap back and find how many years the study needs before the move pays off.',
    labModelNote: 'Savings and overlap costs fall at the end of each year.',
    concepts: [
      ['Do not move cost across an invisible boundary', 'A software transition can shift costs from hardware to hosted consumption, from a team to a supplier, or from licences to internal maintenance. Include platform operation, monitoring, data movement, recovery drills and staff time. Track systems that overlap or are being retired. Otherwise the cost of keeping the old one ready, or of writing data to both, disappears from the forecast.'],
      ['Use workload and service measurements', 'Compare a defined mix of requests, storage size, availability and response time. Record how much capacity you reserve, how much you use on average and how much you need at peak times. A lower resource price cannot imply a lower service cost without evidence for the amount needed at matching load. Estimate both steady-state and migration-period demand.'],
      ['Value time and uncertainty explicitly', 'An earlier migration can start the savings sooner, but it may require extra staffing or risk a longer overlap. Delay pushes both transition payments and savings later. Compare dated ledgers before and after test evidence rather than hiding the schedule in one average. Treat migration risk as a scenario with a stated cost or service effect.'],
    ],
    examples: [['Check a four-year platform switch', 'An alternative saves 30 per year for four years after a 90 up-front migration cost. Dual operation adds 20 at the end of year one. At 5% effective, present savings are 30 × 3.54595 = 106.38. Dual operation costs 19.05 in present terms. Net value is roughly −2.67 even though the steady service is cheaper.']],
    questions: [['What annual saving would make that four-year exercise break even with the same schedule?', 'Divide the 109.05 present-value setup and overlap cost by 3.54595, about 30.75 per year. Test whether the workload can actually realise that saving.'], ['A low-cost platform doubles response time at peak load. What is the next analysis step?', 'Decide whether it satisfies the service requirement. If extra resources are needed, benchmark a feasible configuration and recost it before comparison.']],
    sources: [georgia('Engineering costs and estimating, present worth'), nist('Chapter 2, Table 2-1 · project scope and documentation')],
  }),
  practice({
    id: 'investment-evidence', title: 'Defend the recommendation with a ledger', minutes: 20,
    intuition: 'If you advise a friend to buy a certain car, they will ask how sure you are and what would change your mind. A good recommendation answers both before anyone asks.',
    figureAfter: 'Write a recommendation that says what it applies to',
    conceptFigures: {
      'Make the ledger reproducible': 'trace-one-number',
      'Add a validation plan and trigger': 'review-trigger',
    },
    prerequisites: ['software-investment', 'scenario-economics', 'economic-life'],
    summary: 'Use the dated costs to explain what you would choose, why and what would make you revisit it.',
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
