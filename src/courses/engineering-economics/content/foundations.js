import { checks } from './assessments.js';
import { practice, reading } from './lesson.js';
import { davis, georgia, nist, nptel } from './sources.js';

export const decision = [
  reading('frame-an-engineering-decision', 'Decide what the investment must do', 6,
    'Say what the equipment needs to deliver and whose costs you will count.', {
      intuition: 'Two vans cost different amounts to hire. Before you compare the prices, you check that both can carry everything you have to move. A price only means something once the job is clear.',
      figureAfter: 'Two pumps can have different jobs',
      conceptFigures: {
        'Choose whose costs you can see': 'whose-costs',
        'From requirements to a dated ledger': 'quotes-to-dates',
      },
    }, [
      ['Two pumps can have different jobs', 'The Amberwater station must deliver water even when one pump is under maintenance. A low quote with no backup cannot answer the same service need as a complete arrangement. Write down how much water the station must deliver, how often the pumps must be available and the conditions they must work in before comparing costs.'],
      ['Choose whose costs you can see', 'A station operator sees equipment, energy, staff time and disposal. A neighbouring customer may bear the cost of an interruption. That choice of whose costs and benefits to count is the **perspective**. Record effects outside that perspective, such as the customer’s interruption, so the decision maker can decide how to account for them and who bears them.'],
      ['From requirements to a dated ledger', 'Compare a small number of feasible options, including continued operation where it is feasible. Each option has costs at different dates and may deliver value at different dates. The next lessons trace the boundary and write those events in a ledger.'],
    ]),
  practice({
    id: 'decision-boundary', title: 'Define feasible and comparable alternatives', minutes: 16,
    figureAfter: 'Filter for feasibility before ranking',
    conceptFigures: {
      'Set the boundary and perspective': 'one-saving-once',
      'Write a base case and common horizon': 'same-years',
    },
    summary: 'State what each option must do, which option you will compare it with, whose costs count and how many years you will study.',
    prerequisites: ['frame-an-engineering-decision'],
    intuition: 'The least expensive pump at a supplier can cost more to own. It may also deliver a different amount of water under the same conditions. Those are different reasons to reconsider the first quote.',
    concepts: [
      ['Filter for feasibility before ranking', 'Specify capacity, service continuity, performance, safety and other constraints. A design that cannot meet a hard requirement is **infeasible**, so it does not enter this comparison. Document alternatives that fail and the condition that would make them feasible.\n\nFor options providing equivalent service, lower cost can be the right economic objective. If service differs, define an evidence-backed measure of incremental benefit or retain the effects separately.'],
      ['Set the boundary and perspective', 'A cash flow is a payment or receipt assigned to an owner and a date. The owner’s ledger and a society-wide benefit comparison are different perspectives. Decide who pays for energy, who bears the cost of an outage and who receives any money from selling the equipment at the end of the study. A saving counted twice, once as an avoided cost and again as an additional benefit, inflates the result.'],
      ['Write a base case and common horizon', 'Use a feasible base case as the reference. Keeping the old equipment can still require maintenance and replacement. The study period is how long the decision needs service. It can differ from the design life of the asset. Compare the same service, study dates, purchasing-power basis and responsibilities.'],
    ],
    examples: [['Eliminate a cheaper but infeasible arrangement', 'The station requires 20 litres per second (L/s) during maintenance. A single pump delivers that rate in normal use and zero while removed for repair. An arrangement with one available standby can preserve the required flow. The first option cannot enter this cost ranking unless the design or requirement changes.']],
    questions: [['Whose fuel and maintenance costs belong in the station operator’s ledger when a contractor supplies fixed-price pumping?', 'Include what the operator pays and retains. The contractor’s own expenses are not extra operator payments if they are accounted for in the fixed price. State other perspectives separately.'], ['When does keeping the old installation make a useful base case?', 'When it can serve the requirement over the horizon with a defensible maintenance or replacement plan. Otherwise use another feasible reference and record why doing nothing is infeasible.']],
    sources: [davis('Economic comparison of alternatives'), georgia('Outcomes 1–3'), nist('Chapter 2 · study scope')],
  }),
  practice({
    id: 'cash-flow-ledger', title: 'Put amounts at the dates they occur', minutes: 17, markdown: true,
    intuition: 'A bank statement lists each payment beside its date. The total alone would not tell you whether you could pay the rent on the first of the month. A cash-flow ledger is that kind of statement, written for the future.',
    figureAfter: 'Separate simultaneous costs first',
    conceptFigures: {
      'Set the clock to zero': 'one-instant',
      'Choose what plus and minus mean': 'two-sign-conventions',
    },
    prerequisites: ['decision-boundary'],
    summary: 'Put each payment and receipt at the date it occurs and use signs consistently.',
    knowledgeCheck: checks.timing,
    concepts: [
      ['Set the clock to zero', 'Time zero is the date to which the analysis refers. An immediate purchase is at zero. Unless stated otherwise, a yearly operating payment falls at the end of its service year. A payment at the beginning of the second year is at the same instant as the end of the first year. Setting the clock before assigning numbers prevents discounting a time-zero item.'],
      ['Choose what plus and minus mean', 'For net value, receipts and savings relative to a base case are positive, payments negative. A **positive-cost ledger** uses positive amounts for payments and negative amounts for credits. Buying equipment adds to cost and selling it reduces cost. Name the convention whenever you share or compare a ledger.'],
      ['Separate simultaneous costs first', 'Two events at the same time can be added for valuation. Preserve their individual entries for reproduction and scenario changes. A repair and a service payment in year six may use the same discount factor and still have independent sources. Review [Units and scale](#course/applied-engineering-mathematics/units-and-scaling) if a ledger mixes individual units and thousands.'],
    ],
    examples: [['Put a purchase, service and resale on one timeline', 'Pay 50 now and 4 at the end of each of the next two years. Receive 6 from selling the unit at the end of year two. The signed cash-flow ledger is −50, −4 and +2. At year two, add the service payment of −4 and the sale receipt of +6 to get +2. Keep both entries in the ledger so you can change each amount on its own.']],
    questions: [['A contract bills 9 at the start of each of three service years. Which dates have payments?', 'Times 0, 1 and 2. Time 3 marks the end of the last year, so there is no fourth payment.'], ['How would the example look as a positive-cost ledger?', 'Time-zero cost 50, year-one cost 4, and year-two net cost −2. The cost convention reverses all signs, including the credit.']],
    sources: [davis('Equivalence of cash flows'), georgia('Outcomes 3–5, single payments'), nptel('Week 1 · cash flow diagrams')],
  }),
  practice({
    id: 'cost-boundaries-and-estimates', title: 'Estimate the costs that change with the decision', minutes: 20,
    intuition: 'You already hold a concert ticket that you cannot return, and you feel ill. What you paid for it is gone whether you go or stay. What still matters is how the evening would be, and what someone would give you for the ticket.',
    figureAfter: 'Distinguish fixed, variable and incremental effects',
    conceptFigures: {
      'Estimate quantity and unit price separately': 'area-of-a-cost',
      'Exclude sunk costs and recognise opportunity costs': 'sunk-and-forgone',
    },
    prerequisites: ['cash-flow-ledger'],
    summary: 'Identify which costs change with the decision and explain how you estimated them.',
    concepts: [
      ['Estimate quantity and unit price separately', 'A quantity estimate might be pump run-hours or energy per cubic metre. A price estimate might come from a tariff or contractor quotation. Record the units, base date and range of each input. For equipment, also record its **duty**, the work asked of it, such as the flow a pump must deliver and for how many hours. Comparing with a similar project gives a quick estimate. Listing the parts and tasks one by one can reveal things the earlier project left out.'],
      ['Distinguish fixed, variable and incremental effects', 'Within a range, fixed cost is independent of production. Variable cost changes with volume or activity. Fixed does not mean common across choices. An insurance premium can be fixed within each design and still differ between them. An **incremental cost** is the cost difference between options. If both have the same payment on the same date, that common payment cancels when you subtract one ledger from the other.'],
      ['Exclude sunk costs and recognise opportunity costs', 'Money already spent and unrecoverable cannot change with the current decision. The original price of an existing pump is sunk. Keeping the pump means giving up the amount someone would pay for it today. That forgone receipt is an **opportunity cost**. An internal engineering team assigned to a migration also gives up other uses of its time.'],
      ['Check estimates against observations', 'State how far the design has been worked out and what evidence was used. Test whether price, quantity, schedule or missing work is responsible for the uncertainty. A **contingency** is money set aside for named uncertainties. It cannot silently replace a range or hide a design that does not work.'],
    ],
    examples: [['Find the decision cost of an existing pump', 'A pump originally cost 75. An overhaul of 12 can keep it running one more year, and its immediate resale offer is 25. The old 75 cannot be changed now. Keeping the pump starts by giving up 25, then adds the overhaul at its planned date. Later resale is a separate receipt.']],
    questions: [['A service costs 3 per month plus 0.04 for each of 500 measured runs. What total cost does this volume produce for one month?', 'The charge is 3 + 0.04 × 500 = 23. The base charge is fixed for this month and the run charge varies with volume.'], ['What evidence would improve a quote based solely on annual run-hours?', 'Measure or estimate power at representative flow and **head** as well as hours. Head is the energy the pump adds per unit weight of water, usually expressed in metres. Translate that duty into energy and use the rate structure that actually applies.']],
    sources: [georgia('Engineering costs and estimating'), davis('Selection of alternatives'), nist('Chapters 2 and 4 · scope and cost inputs')],
  }),
];

export const time = [
  reading('what-makes-cash-equivalent', 'Compare money at different dates', 6,
    'Use repeated growth to explain why a payment today and a payment later can be equivalent.', {
      intuition: 'A friend offers you 100 today or 100 in a year. Most people take it today, because they could put it in a savings account and have more by then. The date is part of what the money is worth.',
      figureAfter: 'One payment can buy two promises',
      conceptFigures: {
        'Growth uses the amount already accumulated': 'growth-on-growth',
        'Choose one date for every comparison': 'one-date',
      },
    }, [
      ['One payment can buy two promises', 'Putting 100 into a one-year plan at 5% produces 105. If these are your available choices and the promises are equally dependable, giving up 100 now has the same value as receiving 105 a year later. This equivalence is conditional on the rate and dates.'],
      ['Growth uses the amount already accumulated', 'At the end of the first year the new amount is 105. Applying the same factor again grows that full amount, giving 110.25. Repetition explains why a rate multiplied by the number of years gives a different result.'],
      ['Choose one date for every comparison', 'A ledger can contain many dates. Move each amount to a common comparison date with the same policy before adding. The next lessons start with one amount, then use the method for series and different price bases.'],
    ], ['cash-flow-ledger']),
  practice({
    id: 'discount-and-compound', title: 'Move one payment along the timeline', minutes: 19,
    intuition: 'Think of a savings account run forwards and then backwards. Forwards, 100 grows to 105 in a year at 5%. Backwards, a promise of 105 next year is worth 100 today.',
    figureAfter: 'Move forward by multiplying',
    conceptFigures: {
      'Move back by dividing': 'distance-shrinks',
      'Use the right date from the ledger': 'date-decides',
    },
    prerequisites: ['what-makes-cash-equivalent', 'cash-flow-ledger'],
    summary: 'Calculate what an amount grows to over time and what a later payment is worth today.',
    lab: 'discount-ledger', labPrompt: 'Set the rate to 5%. Read the first receipt and its value today. Then move the series from year end to year start and compare the sum.',
    labModelNote: 'Amounts are in thousands. The rate is an effective annual rate and stays constant across the six service periods.',
    concepts: [
      ['Move forward by multiplying', String.raw`At time zero, an amount \(P\) compounds for \(t\) equal periods at effective rate \(i\) to give \(F=P(1+i)^t\). The factor \(1+i\) includes the original amount. With an annual rate, \(t\) is measured in years. The calculation assumes the same rate is applied each period.`],
      ['Move back by dividing', String.raw`If you know the later amount, divide by the same factor. \[P=\frac{F}{(1+i)^t}\] Here F is the future amount and P is its value at the comparison date, both in the same currency units. The effective rate i is a decimal per period and t is the number of periods.

Working backward this way is **discounting**. A bigger positive rate or more time makes a fixed positive future receipt smaller at the reference date. Negative cash flows keep their sign, and a zero rate leaves every amount unchanged.`],
      ['Use the right date from the ledger', 'An amount dated today has exponent zero and its present value is its face amount. Discount each later transaction separately before summing. A payment that is six years from today does not use the same factor as one in year one.'],
    ],
    examples: [['Move 121 two years', 'At 10% effective per year, 121 at time 2 is 121 divided by 1.10 squared, which is 100 today. As a check, 100 grows first to 110 and then to 121.']],
    questions: [['What is the present value of an outflow of 110 at the end of one year and an immediate inflow of 25 at 10%?', 'The time-zero 25 stays 25. The delayed payment is −110 / 1.10 = −100, giving −75 net.'], ['What happens to the present value of 121 in two years if the rate is 0%?', 'The factor is one, so its present value is 121. Timing still belongs in the ledger because a subsequent comparison may use a nonzero rate.']],
    equationNotation: { P: 'Present value in currency units.', F: 'Amount at the future date in the same units.', i: 'Effective discount rate per period as a decimal.', t: 'Number of compounding periods.' },
    sources: [davis('The time value of money, equivalence of cash flows'), georgia('Single payments'), nist('§3.2.1 · single future amounts')],
  }),
  practice({
    id: 'uniform-and-changing-series', title: 'Value a sequence of repeated payments', minutes: 21,
    intuition: 'Rent is the same amount every month. A maintenance bill often creeps up as a machine ages. Both are a row of dated payments, so you can value them one at a time and add the results.',
    figureAfter: 'Start with the ledger',
    conceptFigures: {
      'Collect the repeated factors': 'one-step-earlier',
      'Build changing amounts before discounting': 'gradients',
    },
    prerequisites: ['discount-and-compound'],
    summary: 'Find the value today of payments that repeat or grow, and see what happens when they arrive earlier.',
    lab: 'changing-series', labPrompt: 'Start with the payment that grows by 1 each year. Read the value today of the last payment, then raise the rate and see which payments shrink most. Change the pattern to a percentage and compare the equal yearly payment.',
    labModelNote: 'Payments fall at the end of each of eight years. A payment that would drop below zero is held at zero.',
    concepts: [
      ['Start with the ledger', 'For example, a contract can pay 20 at the end of each of six years. A stream of equal end-of-period payments is an **ordinary annuity**. List the payments and discount each one from its own date. You can always audit the valuation against those rows. For a payment at the beginning of each period, every date moves one step earlier.'],
      ['Collect the repeated factors', String.raw`For a uniform end-of-period receipt \(A\) and \(n\) periods at constant rate \(i\), its present value is \[P=A\frac{1-(1+i)^{-n}}{i}\] for nonzero \(i\). Here P and A are in the same currency units, n is the number of payments and i is the effective rate per period as a decimal.

The fraction sums the factors that move each payment to today. It is called the **annuity factor**. At zero rate it becomes \(nA\). Move an otherwise identical series one period earlier by multiplying its present value by \(1+i\).`],
      ['Build changing amounts before discounting', 'A series that adds a fixed amount each period is called an **arithmetic gradient**. One that multiplies by a fixed factor is a **geometric gradient**. If maintenance starts at 4 and rises by 1 each year, three payments are 4, 5 and 6. If it rises by 25% of its previous amount, the three are 4, 5 and 6.25. The ledger method handles these patterns without memorising a second set of factors.'],
    ],
    examples: [['Compare six receipts', 'At 5%, six annual year-end receipts of 20 have present value about 101.51. Moving all six one year earlier gives about 106.59. The total face amount of each series is still 120.']],
    questions: [['At 10%, what is the present value of a three-year maintenance series of 4, 5 and 6 paid at year end?', 'Compute 4/1.10 + 5/1.10² + 6/1.10³, approximately 12.28.'], ['Which dates change if a three-year year-end service contract moves to beginning-of-year billing?', 'Dates 1, 2 and 3 become 0, 1 and 2. The new present value is the original value multiplied by 1 + the effective annual rate.']],
    equationNotation: { P: 'Present value in currency units.', A: 'Uniform payment at each period end in currency units.', n: 'Number of payments.', i: 'Effective rate per period as a decimal.' },
    sources: [georgia('Uniform and gradient series payments'), nptel('Week 2 · gradient series and interest factors'), nist('§3.2.2 · uniform amounts')],
  }),
  practice({
    id: 'price-basis-and-rates', title: 'Match rates to time units and purchasing power', minutes: 22,
    intuition: 'A shopping basket that costs 100 today may cost 103 next year with exactly the same food in it. More money changed hands, but you did not get more. This lesson keeps those two things apart.',
    figureAfter: 'Separate the meanings of nominal and real',
    conceptFigures: {
      'Turn a quoted rate into an effective one': 'split-year',
      'Separate the meanings of nominal and real': 'two-routes',
      'Treat real escalation and the hurdle rate explicitly': 'real-escalation',
    },
    prerequisites: ['discount-and-compound', 'uniform-and-changing-series'],
    summary: 'Calculate the rate that applies over a year, then match the rate to how your ledger handles inflation.',
    lab: 'price-basis', labPrompt: 'Leave the settings alone and check that the two solid lines meet at the same value today. Then raise the price rise and watch the dashed line miss. Set the price rise to 0% and see why the mistake is easy to overlook.',
    labModelNote: 'Prices and rates stay constant for the whole period, and the cost follows general prices exactly.',
    concepts: [
      ['Turn a quoted rate into an effective one', String.raw`A stated nominal annual rate \(j\) compounded \(m\) times per year applies \(j/m\) each subperiod under that quotation convention. The effective annual rate is \((1+j/m)^m-1\). A nominal 12% compounded monthly yields about 12.68% effective annually. Annual cash flows must use an effective annual rate.`],
      ['Separate the meanings of nominal and real', String.raw`If prices rise by 3%, something that costs 100 today costs 103 next year under the model. A **current-dollar** ledger records next year’s 103. A **constant-dollar** ledger records its equivalent in today’s purchasing power, 100.

If \(i_N\) is the effective nominal rate and \(f\) is the general price inflation rate, \[1+i_N=(1+i_R)(1+f)\] gives the consistent real rate \(i_R\). Use current amounts with \(i_N\) or constant amounts with \(i_R\).

The word nominal in the inflation comparison describes purchasing power, distinct from a quoted interest rate awaiting its compounding conversion.`],
      ['Treat real escalation and the hurdle rate explicitly', 'An input such as energy can change relative to general prices. In constant currency, model the relative change, and leave general inflation out of the ledger. An organisation may set a **hurdle rate**, the minimum return it wants an investment to earn. State its price basis, who approved it, and whether you are testing sensitivity or applying policy. The course rates are classroom assumptions.'],
    ],
    examples: [['Reconcile a one-year ledger', 'General prices rise 3% and the effective nominal annual rate is 8%. The real rate is 1.08/1.03 − 1, or about 4.85%. A cost of 100 in base-date terms is 103 next year in nominal terms. Discounting 103 at 8% and discounting 100 at the real rate both give about 95.37.']],
    questions: [['How would you model 2% real cost escalation over three years on a 100 base-date input?', 'Use 100 × 1.02³ = about 106.12 in base-date purchasing power in year three. Discount that amount using a consistent real rate.'], ['A quoted nominal rate is 8% compounded quarterly. What effective annual rate belongs with annual cash flows on that nominal basis?', 'Use (1 + 0.08/4)^4 − 1 ≈ 8.24%. If making a constant-dollar comparison, convert again using the inflation assumption.']],
    equationNotation: { j: 'Quoted nominal annual rate as a decimal.', m: 'Compounding periods per year.', i_N: 'Effective nominal annual rate.', i_R: 'Effective real annual rate.', f: 'General price inflation over a year.' },
    sources: [davis('Interest rates, inflation and MARR'), georgia('Nominal and effective rates, constant and actual dollars'), nist('Chapter 3 · constant and current dollars')],
  }),
];
