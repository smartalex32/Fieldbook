/** Title and caption of every drawing. The drawings live in ../figures. All Alder values are invented. */
export const diagrams = {
  'three-ways-to-prepare': ['Three ways to spend the evening before', 'Each choice uses a different amount of staff time. None is right or wrong until you say what the team is trying to achieve. The hours are invented and return later in the course.'],
  'frame-a-risk-decision': ['From heavy demand to a repeated run', 'The pumps feed a test tank. When demand is heavy the flow may stop, and then the run has to be done again on another day. Each step may lead to the next. None of them has to.'],
  'varies-or-unknown': ['Two reasons for not being sure', 'Demand moves about from shift to shift, however well you measure it. Pump behaviour under heavy load is only a gap in the records, and a test could fill it. The points are invented.'],

  'identify-and-record-risks': ['What crosses the edge of the loop', 'The dashed line is the boundary. Two pumps look like a spare for each other, but the arrow at the top shows one electrical feed that both need.'],
  'one-sentence-three-parts': ['One sentence with four parts', 'The underlined parts name the condition, the event, its effect on the loop and the consequence. Each part can be checked against different records.'],
  'fact-cause-unknown': ['Keep what was seen apart from what is suspected', 'A solid border is something recorded. A dashed or dotted border still needs work. The last line says what will make the team look again. The entries are invented.'],

  'likelihood-consequence-and-calibration': ['Eight interrupted shifts out of 200', 'Each square is one shift. The share is the filled squares divided by all of them, so a missing shift would change the answer.'],
  'rare-and-large': ['Two risks with nearly the same average', 'The bars show how much is lost if the event happens. The thick marks show the average over all shifts, which is almost equal. Only one of the two can cost a whole day.'],
  'forecast-against-outcome': ['Were the forecasts about right?', 'A point on the dashed line means that events happened as often as forecast. The 10% group is close. The 30% group is well above the line, although it holds only 20 shifts.'],

  'matrix-as-router': ['A matrix tells you who should look', 'Each cell names an action. A is rare but severe, and B is medium on both. They land on the same action, which says nothing about which is worse. The rules are an example.'],
  'ordinal-risk-matrices': ['New labels change the winner', 'Nothing about risks A and B has changed. Only the code for the highest severity went from 3 to 5, and the larger product moved from B to A.'],
  'one-cell-two-risks': ['One cell can hold very different risks', 'Both points sit in the same medium band for chance and loss. One loses about twenty times as much bench time on average.'],

  'choose-chance-consequence': ['What you choose, what happens and what it costs', 'A square is a choice that somebody makes. A circle is something nobody controls. The end of the path records what it cost. The same shapes are used in every tree in this course.'],
  'structure-a-decision': ['The order decides what you can use', 'If the load is seen before the setup is picked, the pick can depend on it. If the setup is picked first, the same information arrives too late.'],
  'full-alternatives': ['Compare plans that reach the end', 'Each row runs from today to the finished run. Preparation has to end before the last moment to change, so a good idea that needs longer is not a real alternative. Times are illustrative.'],

  'conditional-probability-and-dependence': ['One hundred shifts in two groups', 'Filled squares are interrupted shifts. Divide by the group you are asking about: 30 for high load, 70 for ordinary load, or 100 for all shifts.'],
  'paths-as-areas': ['Multiply along a path, then add the paths', 'The width is how common each load is. The filled height is how often that load ends in an interruption. The filled area is the share of all shifts, so the two areas can be added.'],
  'failures-cluster': ['A shared condition makes failures arrive together', 'Crosses are failures. Most fall in the shaded shifts, so A and B often fail on the same day even though neither causes the other. The record is invented.'],

  'expected-value-and-tail-risk': ['The average spreads the loss over every shift', 'Two shifts lost 10 hours and eight lost nothing. Level that out and each shift carries 2 hours. No single shift actually lost 2 hours.'],
  'average-hides-tail': ['The lower average has the worse surprise', 'The height of each bar is a chance. Option A usually loses nothing, but 5% of the time it lands deep in the shaded part. Option B always loses 2 hours and never gets there.'],
  'hour-that-hurts-more': ['When the ninth hour costs more than the first', 'The solid line treats every hour alike, so an average works well. The dashed line jumps at 8 hours. An average of hours hides that jump, so state it as a separate limit. The curves are invented.'],

  'decision-tree-rollback': ['The Alder tree with its averages filled in', 'Squares are choices and circles are chance. The thick path inspects first, then keeps standard on an ordinary day and reinforced on a high-load day. All hours after “inspect” include the 8 spent looking.'],
  'average-or-choose': ['Two rules for working backwards', 'You cannot pick the load, so a circle takes the average of its branches. You can pick the setup, so a square keeps the better branch and drops the other.'],
  'price-of-knowing': ['What the answer is worth, and what it costs', 'Knowing the load would save 9.1 hours on average. Looking costs 8, so inspecting still comes out 1.1 hours ahead of the best guess.'],

  'three-possible-losses': ['Three losses and their chances', 'Every window ends in exactly one of the three, so the chances add up to 100%. The worst loss is also the rarest.'],
  'prepare-a-sampling-model': ['A random number picks a loss', 'Drop a number anywhere on the line. The coloured part it lands in is the loss. Longer parts are hit more often, and each length is the chance of that loss.'],
  'climb-to-percentile': ['Climb the steps until you reach the share', 'The line adds up the chances from the smallest loss. Go up to 10% or 90%, then read the loss below. P90 is only 4 h, although 12 h can still happen.'],

  'monte-carlo-replay': ['Short runs wander and long runs settle', 'Three runs of the same model with different seeds. Early on, one unlucky window moves the share a lot. By 2,000 windows all three are close to 5%.'],
  'count-to-ninetieth': ['Line them up and count', 'These are the 20 losses from seed 37, sorted. The 18th is 90% of the way along. None of the 20 was a 12 h loss, although the model allows one.'],
  'more-draws-wrong-model': ['A long run of the wrong model is still wrong', 'The simulation settles neatly on the 5% it was given. Suppose the real loop loses 12 h twice as often. More draws make the answer steadier. They do not move it towards the truth.'],

  'fault-to-top-event': ['From one pump to a lost run', 'The failure mode belongs to one item. The top event belongs to the whole loop. The team wants to prevent the event in the middle.'],
  'prepare-mitigation-analysis': ['Which failures stop the water?', 'Losing one pump changes nothing for the test tank. Losing both pumps stops it. So does losing the feed, although both pumps are in good order.'],
  'two-places-to-act': ['Two changes act in different places', 'The dashed rings show what is changed. Better pumps still share one feed. A split feed still relies on the same pumps.'],

  'fault-trees-and-common-causes': ['Two ways to lose circulation', 'The upper gate needs at least one input. The lower gate, marked &, needs both. The two paths never count the same shift twice, so 2.00% and 0.98% add up to 2.98%.'],
  'ten-thousand-shifts': ['The same sum with whole shifts', 'Take the 200 feed losses out first. Only the 9,800 shifts left can be stopped by the pumps alone. The third square is slightly rounded up: 98 shifts, drawn as 100.'],
  'wrong-product': ['Multiplying each pump’s total gives nonsense', 'The lower bar treats one feed loss as if it struck each pump on a different day. Its answer is below the 2% that the feed causes alone, which cannot be right.'],

  'failure-modes-and-effects': ['Read each fault upwards', 'Start at the bottom with one way an item can fail. The same question at each step is what the level above now cannot do. The first fault is absorbed and the second is not.'],
  'alarm-then-flow': ['A fast alarm is only the start', 'The alarm sounds within a second. The run survives only if the water is moving again before the amber mark. Here it takes 11 minutes against a limit of 8. The times are invented.'],
  'same-number-two-dangers': ['The same product for two very different faults', 'Both rows multiply to 36. One could lose the test bench and the other needs a mop. Read the severity on its own before looking at the product. The ranks are examples.'],
  'row-meets-record': ['The table meets the log', 'The table says what to look for before anything goes wrong. The log shows what happened. What is learnt goes back into the table. The entries are invented.'],

  'weighted-trade-studies': ['Put hours and percentages on the same scale', 'Agree the best and worst ends first. Then each measurement becomes a value between 1 and 0. Better pumps are good on labour, and split feed is good on risk. The percentages are rounded.'],
  'stacked-score': ['Where the score comes from', 'Each part is a weight times a value. Better pumps win at these weights because their labour value is so much higher. Change the weights and the parts change size.'],
  'limit-before-score': ['Check the limit before any score', 'The current pumps fall in the shaded part, so they are out whatever they score. Only the two that pass go on to be compared.'],

  'what-each-change-removes': ['Each change shrinks a different part', 'Better pumps shrink the upper part. A split feed shrinks the lower part, which is the larger one, and cuts more of the total. The dashed line is the 2.5% limit.'],
  'mitigation-comparison-and-sensitivity': ['The weight where the choice flips', 'Each line is one option’s score as the weight on risk grows. To the left of the ring better pumps score higher. To the right split feed does.'],
  'estimate-crosses-limit': ['The estimate can decide the matter', 'The shaded band is the range the records allow. Better pumps start it within the limit and leave it above. Split feed stays below throughout, so it is the only one that passes across the whole range.'],
};
