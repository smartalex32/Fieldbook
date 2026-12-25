import { checks } from './assessments.js';
import { practice, reading } from './lesson.js';
import { davis, georgia, nist, nptel } from './sources.js';

export const lifecycle = [
  reading('costs-across-service-life', 'Follow costs after the purchase', 6,
    'Identify what you pay to install, run and retire equipment.', {
      intuition: 'A cheap printer with expensive ink can cost more over three years than a dearer one. The price on the box is only the first payment.',
      figureAfter: 'Service creates costs over time',
      conceptFigures: {
        'Separate what you use from what you eventually sell': 'credit-at-the-end',
      },
    }, [
      ['Service creates costs over time', 'A cheaper pump can consume more energy throughout its life. It can also require a different renewal schedule. Looking only at the initial quote leaves the operator with no way to see those costs in the decision.'],
      ['Separate what you use from what you eventually sell', 'Installation, energy, maintenance, replacements and disposal can all require payments. An end-of-study asset may still have value. Enter expected sale receipts as credits on their expected dates and explain the estimate.'],
      ['Keep the service horizon in view', 'A short-lived asset still needs a plan for the remaining service years. At the end of the study, the two options may have different remaining value. A common time boundary makes those differences visible.'],
    ], ['net-present-value-and-annual-worth']),
  practice({
    id: 'build-life-cycle-cost', title: 'Build a life-cycle ledger', minutes: 24,
    intuition: 'Imagine writing down every payment a car will cause until the day you sell it: the purchase, fuel, servicing, new tyres and the sale itself. A life-cycle ledger does the same for a pump.',
    figureAfter: 'Build a complete list of relevant costs',
    conceptFigures: {
      'Match rates, cash-flow dates and scope': 'present-cost-stacks',
      'Connect the number to physical evidence': 'rated-or-measured',
    },
    prerequisites: ['costs-across-service-life', 'cost-boundaries-and-estimates', 'price-basis-and-rates'],
    summary: 'Put purchase, operating, replacement and end-of-study amounts on the same timeline to compare two pumps.',
    lab: 'pump-life-cycle', labPrompt: 'Set the study to eight years and 5%. Compare both present-value costs. Reduce the study period to six years and inspect how the year-six renewal and terminal credit change.',
    labModelNote: 'Both options supply the same service. The year-six renewal enables service from year seven onward. The exercise holds each terminal credit fixed across the selectable study periods.',
    concepts: [
      ['Build a complete list of relevant costs', 'Life cycle cost is the present value of owning, operating and ending an option over the agreed study period. Include initial work, dated repairs and replacements, operating costs and disposal. Subtract receipts the chosen owner would get at the end of the study, such as money from selling the pump. These are **terminal credits**.\n\nTotal cost of ownership also requires a boundary and may be stated as undiscounted currency. For an economic comparison, state explicitly which total you time-adjusted.'],
      ['Match rates, cash-flow dates and scope', 'If every amount uses the purchasing power of the base date, discount with an effective real rate, which leaves out general inflation. Apply the same time convention to each option. For equivalent service, compare positive present-value costs directly. A cost reducing the base case appears once as a saving in an incremental ledger. Check date and sign when a model unexpectedly favours a project with a large terminal receipt.'],
      ['Connect the number to physical evidence', 'Estimated energy varies with duty points, run hours, power draw and rate structure. Confirm system sizing and maintenance assumptions before valuing rates or prices. Separate rated efficiency from measured efficiency at the required service. Include contingency only for the inputs and effects it represents.'],
    ],
    examples: [['Evaluate the eight-year Amberwater case', 'The standard pump costs 90 now, 18 in annual energy and 4 in annual maintenance. A renewal of 25 in year six enables service from year seven, and its final credit is 5. Use an effective real rate of 5% per year. In the same currency units, add 90 now, the present value of eight annual payments of 22, and 25 / 1.05⁶ for the renewal. Subtract 5 / 1.05⁸ for the sale credit. The standard pump’s present cost is about 247.46. For the efficient pump, use 115 now, annual energy of 12 and maintenance of 5, a year-six renewal of 17 and a sale credit of 8 at year eight. That gives a present cost of about 232.15. The efficient design costs more up front and less over this horizon. The difference from unrounded values is about 15.32.']],
    questions: [['Why is the year-six renewal omitted from the example when the study ends at year six?', 'In this example it buys service from year seven. With the service ending at year six, that specific renewal is not needed. A project with a fixed contractual obligation could have a different timing rule.'], ['A terminal credit increases from 5 to 8 in year eight. How much does this reduce the time-zero cost at 5%?', 'The three-unit increase in receipts lowers cost by 3 / 1.05⁸, or about 2.03.']],
    sources: [nist('Chapters 4–5 · relevant costs and discounted lifecycle cost'), davis('Present and annual worth'), georgia('Engineering costs and estimating')],
  }),
  practice({
    id: 'unequal-lives', title: 'Compare unequal lives on a common service term', minutes: 20,
    intuition: 'One pair of boots lasts two winters and another lasts five. To compare their prices you first ask how many winters you need to cover, then count how many pairs that takes.',
    figureAfter: 'Use horizon-specific replacement and terminal values',
    conceptFigures: {
      'Check what repeatability means': 'repeat-cycles',
      'Keep stranded and reusable assets distinct': 'remaining-life',
    },
    prerequisites: ['build-life-cycle-cost', 'net-present-value-and-annual-worth'],
    summary: 'Compare options that wear out on different dates by checking what it takes to deliver the same years of service.',
    lab: 'study-window', labPrompt: 'Compare the two units over eight years. Extend the service to nine years and see which unit needs another purchase. Then credit the years left over and check whether the choice changes.',
    labModelNote: 'Replacements cost the same as the first purchase. Crediting unused years in proportion to the price is one simple assumption, and a real buyer may pay less.',
    concepts: [
      ['Use horizon-specific replacement and terminal values', 'For a fixed eight-year study, a four-year unit needs a second unit or an alternative service plan. A ten-year unit has remaining service value at the end. Put replacements and residual values at the dates the decisions imply. The least common multiple of lives is only one possible horizon. It may be impractical or beyond reliable forecasts.'],
      ['Check what repeatability means', 'Equivalent annual cost over a single life can compare alternatives with different service lives if each repeats on materially the same terms, including replacements, performance and real costs. It expresses the repeating annual burden.\n\nFor a project with a set end date, the last cycle may be shorter. Replacement costs or performance may also change in later cycles. In either case, use the actual study period and replacement plan.'],
      ['Keep stranded and reusable assets distinct', 'Terminal value can be resale, reuse, avoided replacement or a documented remaining service benefit appropriate to the perspective. Do not assign a positive credit merely because accounting book value remains. Some assets carry net removal costs. Record the method and test a lower terminal value if the sale market or remaining service is uncertain.'],
    ],
    examples: [['Reinstate service at year four', 'An asset costs 40 and runs four years. Another identical asset costs 40 at the end of year four and carries service through year eight. Ignoring all operation and residual costs, the eight-year present cost at 5% is 40 + 40/1.05⁴ ≈ 72.91. Using only the initial purchase understates the cost of eight years of service.']],
    questions: [['When is comparing annual values computed over unequal individual lives defensible?', 'When the alternatives provide equal service and the model can justify repeated cycles on equivalent terms, or other assumptions that make the annual figures comparable. A finite commitment is better compared over its own horizon.'], ['An alternative has useful life remaining but must be removed at project end. What is a defensible terminal entry?', 'Use the market or reuse proceeds net of removal or the expected disposal cost. Remaining life alone is insufficient evidence for a credit.']],
    sources: [davis('Annual worth and replacement'), nptel('Weeks 3–4 · comparison and replacement'), nist('Chapters 2 and 5 · study period and residual value')],
  }),
];

export const replacement = [
  reading('decide-when-to-replace', 'Buy another year of service or replace now?', 6,
    'List what it would cost to keep the old equipment for one more year or start using a replacement now.', {
      intuition: 'The question with an ageing car is rarely what you once paid for it. It is what another year will cost you, against selling it now and starting with another.',
      figureAfter: 'An old asset still has decision value',
      conceptFigures: {
        'A new purchase also consumes service resources over time': 'buy-a-year',
      },
    }, [
      ['An old asset still has decision value', 'If an operator keeps a working unit, it postpones selling that unit and commits to its next period of service. Its historical invoice cannot change. Its current market value and rising maintenance bill can matter to the decision today.'],
      ['A new purchase also consumes service resources over time', 'A replacement cost comparison includes future operating costs and eventual sale. Expressing that pattern as an annual cost makes it possible to compare a proposed extra year of old service with a reference annual cost for the replacement.'],
      ['The year-by-year comparison needs assumptions', 'As assets age, operating and opportunity costs can move in either direction. Check whether future replacements are likely to be repeatable and whether continued operation still meets the service requirement.'],
    ], ['unequal-lives', 'cost-boundaries-and-estimates']),
  practice({
    id: 'keeping-or-replacing', title: 'Value the next year of defender service', minutes: 22,
    intuition: 'If you keep an old car this year, you pay for its fuel and repairs. You also lose the money you could have had by selling it today, because next year it will fetch less.',
    figureAfter: 'Move the foregone receipt to the next year',
    conceptFigures: {
      'Compare under a repeatable-service assumption': 'against-the-challenger',
    },
    prerequisites: ['decide-when-to-replace', 'cost-boundaries-and-estimates', 'net-present-value-and-annual-worth'],
    summary: 'Compare the extra cost of keeping the current equipment for a year with the annual cost of a replacement you can buy again on similar terms.',
    knowledgeCheck: checks.defender,
    lab: 'defender-replacement', labPrompt: 'At 5%, compare the first two defender years with the challenger’s annual cost. Move the rate to 0% to find the first-year tie. Increase it again and explain how the first-year cost margin changes while the first strictly more expensive year stays the same.',
    labModelNote: 'Both assets meet the same service requirement. The challenger repeats at the same real costs. Defender operating costs and sale prices are synthetic and the marginal costs are increasing over the control range.',
    concepts: [
      ['Use the value you could obtain now', 'In replacement analysis, the **defender** is the equipment already in service and the **challenger** is the replacement you are considering. Keep the defender for one more year and you forgo its current resale receipt. You incur its next year of operation and receive a later market value. Historic purchase price and accounting depreciation do not supply the current market value.'],
      ['Move the foregone receipt to the next year', String.raw`Take current market value \(M_0\), the expected market value \(M_1\) in one year and operating expense \(O\) at the end of the next year. Express the cost of the retention year at its end. \[MC=M_0(1+i)-M_1+O.\] The first two terms include the market-value loss and the return forgone on capital for the year. If operating payments occur earlier, move them to the same date as well.`],
      ['Compare under a repeatable-service assumption', 'Compare marginal defender cost with the equivalent annual cost of an adequately sized, repeatable challenger. When defender marginal costs are increasing and further retention is feasible, the first year above challenger annual cost is the year to start replacement in this model.\n\nAt equality, the two choices cost the same for that comparison and the lab retains a feasible defender.\n\nIf the defender’s yearly costs go down again after rising, replacement prices change, or there is a fixed end date, compare complete dated policies.'],
    ],
    examples: [['Choose one more year, then replace', 'The current sale value is 25 currency units. It falls to 19 after one year and 13 after two years. Operating payments are 14 in the first year and 18 in the second, both at year end. At 5%, the 25 you give up by keeping the pump is worth 25 × 1.05 at the end of the first year. Subtract the sale value then and add that year’s operating payment. The first year costs 25 × 1.05 − 19 + 14 = 21.25. The second year costs 19 × 1.05 − 13 + 18 = 24.95. A challenger costing 70 now, 8 per year and returning 10 after five years has annual cost about 22.36. Keep the first projected year and replace before starting the second under these assumptions.']],
    questions: [['What does a first-year cost of 21.25 include beyond the six-unit drop in market value?', 'Operating cost of 14 and foregone interest of 1.25 on the 25 value tied up for the year.'], ['The defender will need a major repair next year but is cheap the following year. Why can the first crossing rule fail?', 'Marginal costs might fall again. Compare complete retain-and-replace schedules over the common service period rather than assuming all later years cost more.']],
    equationNotation: { MC: 'End-of-year marginal cost of keeping the defender through that year.', M_0: 'Market value at the start of the year.', M_1: 'Market value at the end of the year.', O: 'End-of-year operating expense.', i: 'Effective annual rate as a decimal.' },
    sources: [davis('Replacement analysis'), nptel('Week 4 · replacement and economic life'), georgia('Annual cash flow analysis')],
  }),
  practice({
    id: 'economic-life', title: 'Find the lowest-cost service interval', minutes: 18,
    intuition: 'Sell a van after one year and you lose most of its price in that year. Keep it for fifteen and the repairs take over. The cheapest time to change lies somewhere between.',
    figureAfter: 'Compare candidate retirement years',
    conceptFigures: {
      'See how early and late retirement trade off': 'owning-and-running',
      'Limit the interpretation to feasible policies': 'unsafe-years',
    },
    prerequisites: ['keeping-or-replacing', 'unequal-lives'],
    summary: 'Find which replacement interval has the lowest annual cost if the same service and prices apply each time.',
    lab: 'economic-life', labPrompt: 'Find the lowest bar and read which part is falling and which is rising. Raise the running cost added each year to 4 and see which way the best year moves. Then shorten the safe life to 3 years, which rules that year out.',
    labModelNote: 'Every cycle repeats at the same prices, and the rate is 5%. Resale keeps the same share of its value each year.',
    concepts: [
      ['Compare candidate retirement years', 'For each feasible replacement interval, build the complete ledger from new purchase to the expected retirement date. Include operating cost growth and the market value at that date. Convert present cost to equivalent annual cost over that interval. The interval with least annual cost is the **economic life** for a cycle that can be repeated. It may differ from physical life or accounting life.'],
      ['See how early and late retirement trade off', 'Early retirement spreads the purchase over fewer years and can recover more through sale. Later retirement spreads it over more service but can raise maintenance and energy or cut availability. An economic-life result is conditional on the service and cost trends. A repair that changes those trends can move the minimum.'],
      ['Limit the interpretation to feasible policies', 'If operation becomes unsafe or the design cannot meet service, exclude that interval. A fixed facility shutdown can make a shorter interval appropriate even if a longer recurring policy has lower annual cost. Under changing technology prices or a finite horizon, compare complete policies instead of extrapolating a recurring average.'],
    ],
    examples: [['Build comparable two-year and three-year cycles', 'Buy an asset for 40 at time zero. Operating costs at the end of years one, two and three are 8, 12 and 18. Sale after two years returns 24, so the two-year positive-cost ledger is 40, 8, −12. Sale after three returns 18 and gives 40, 8, 12, 0. At 5% the present costs are 36.73 and 58.50. Divide by the two- and three-payment annuity factors of about 1.8594 and 2.7232. The annual costs are 19.76 and 21.48. Among these two repeatable, service-equivalent options the two-year cycle costs less.']],
    questions: [['Which resale value belongs in a five-year cycle model if the asset can run seven years?', 'Use estimated resale at the end of year five, net of sale and removal costs where applicable. Value the actual policy and date.'], ['Why might a unit with longer physical life have a shorter economic service life?', 'Higher operating or lost-service costs can outweigh the benefit of spreading the purchase over more years.']],
    sources: [nptel('Week 4 · economic life'), davis('Economic life and replacement'), georgia('Annual cash flow analysis')],
  }),
];
