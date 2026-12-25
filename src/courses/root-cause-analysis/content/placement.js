/** Opening example, drawings and extra labs of each lesson. The keys of `conceptFigures` are concept titles. */
export const placement = {
  'from-symptom-to-question': {
    intuition: 'You post a birthday card with a £20 note inside, and it arrives with a £10 note. Before you blame anyone, you would check two things. What did you put in, and what came out? Everything between those two points is where you look.',
    figureAfter: 'Start with the output that surprised you',
    conceptFigures: { 'Follow the evidence across a boundary': 'somewhere-in-between' },
  },
  'define-the-discrepancy': {
    intuition: '“The car is making a noise” is hard to act on. “It squeals when I brake below 20 miles an hour, and only on wet days” tells a mechanic where to start. A good description of a problem already rules things out.',
    figureAfter: 'Anchor the expectation',
    conceptFigures: { 'Specifically bound the affected records': 'checked-and-unknown', 'Use language you could test': 'label-or-statement' },
  },
  'contain-and-preserve': {
    intuition: 'A pipe bursts under the sink. You turn off the water first, because the floor is getting wet. Then you take a photograph before you mop up, because the puddle shows where the leak was.',
    figureAfter: 'Preserve evidence that recovery could erase',
    conceptFigures: { 'Name the immediate objective': 'warn-or-pause', 'Update the boundary as evidence improves': 'boundary-moves' },
  },
  'what-the-record-can-show': {
    intuition: 'The sender’s receipt says a parcel was posted on Monday. Your doorbell camera shows it arriving on Thursday. Neither is wrong. They saw different moments of the same journey.',
    figureAfter: 'A timeline starts with particular records',
    conceptFigures: { 'Clocks add a second uncertainty': 'sharp-but-wrong' },
  },
  'preserve-evidence': {
    intuition: 'A friend shows you a photo of a full car park. Is it from today? Who took it, and which car park is it? Without that history the photo proves very little, however sharp it is.',
    figureAfter: 'Record where the observation came from',
    conceptFigures: { 'Separate recorded events from inferred ones': 'logged-before-done', 'Evaluate a missing observation against coverage': 'silence-needs-cover' },
  },
  'bound-event-order': {
    intuition: 'Your kitchen clock and your phone disagree by a few minutes. The toast burned at 8:02 by one, and the doorbell rang at 8:04 by the other. You cannot say which came first until you know how wrong each clock can be.',
    figureAfter: 'Assign each record an interval',
    conceptFigures: { 'Compare the nearest interval endpoints': 'overlap-touch-apart', 'Order is one test of a causal account': 'first-is-not-cause' },
  },
  'compare-with-a-baseline': {
    intuition: 'Your cake sinks. This time you used new flour, a new tin and a different oven. Which one did it? To find out, bake the old recipe again and change one thing only.',
    figureAfter: 'Specify the comparison question first',
    conceptFigures: { 'Write down coupled changes': 'five-dials-turned', 'Compare across the operating range': 'alone-and-together' },
  },
  'make-room-for-alternatives': {
    intuition: 'The lights go out. It could be the bulb, the fuse or the whole street. If you decide it is the bulb, you may change three bulbs before you look out of the window.',
    figureAfter: 'Many mechanisms yield the same visible result',
    conceptFigures: { 'Start with the people who can expose interactions': 'who-sees-what' },
  },
  'use-five-whys': {
    intuition: 'You were late because you missed the bus. Why? You could not find your keys. Why? There is no fixed place for them. That last answer is something you can change, but check it. Perhaps the bus was early.',
    figureAfter: 'Ask for a mechanism at each transition',
    conceptFigures: { 'Allow more than one next question': 'why-branches', 'Translate human actions into testable conditions': 'forgot-to-condition' },
  },
  'build-a-fishbone': {
    intuition: 'When you lose your keys, you search room by room instead of running about at random. The rooms do not tell you where the keys are. They stop you from forgetting a place.',
    figureAfter: 'Put one measurable effect at the head',
    conceptFigures: { 'Keep ownership and evidentiary weight separate': 'crowded-branch', 'Promote a branch into a test': 'idea-to-test' },
  },
  'draw-a-causal-graph': {
    intuition: 'On hot days people buy more ice cream and more people get sunburnt. Ice cream does not burn anyone. The sun is behind both. Arrows on paper help you notice when two things only share a cause.',
    figureAfter: 'Give an arrow a testable meaning',
    conceptFigures: { 'Check for a common upstream factor': 'one-driver-two-effects', 'Draw a feedback process at successive times': 'loop-laid-out' },
  },
  'when-conditions-combine': {
    intuition: 'A flat tyre does not end your trip if there is a spare in the boot. A flat tyre and no spare does. An empty fuel tank ends it whatever the tyres are like.',
    figureAfter: 'A failed component may leave a healthy service',
    conceptFigures: { 'There can also be a separate route to failure': 'setting-reaches-both' },
  },
  'build-a-fault-tree': {
    intuition: 'You oversleep if your alarm fails and nobody wakes you. You also oversleep if you set the alarm for the wrong day. The small words “and” and “or” carry the whole explanation.',
    figureAfter: 'Use gates to make combinations inspectable',
    conceptFigures: { 'State the top event and boundary': 'before-nine', 'Use the tree for logic and return to dates for sequence': 'gate-ignores-order' },
  },
  'find-minimal-sets': {
    intuition: 'You keep one house key in your bag and a spare in your coat. If both hang on the same hook when you leave, one mistake loses both. Two keys only help when they are not lost together.',
    figureAfter: 'Test sufficiency and minimality separately',
    conceptFigures: { 'Preserve repeated identity across branches': 'one-service-two-branches', 'Use sets to choose useful comparisons': 'one-step-or-two' },
  },
  'identify-failed-barriers': {
    intuition: 'A smoke alarm with a dead battery is still on the ceiling. It looks like protection. The question is never whether a safeguard exists, but whether it would have worked this time.',
    figureAfter: 'Follow the route to an affected decision',
    conceptFigures: { 'Check actual coverage and independence': 'what-each-check-sees', 'Use failed barriers to choose separate interventions': 'two-repairs-two-places' },
  },
  'what-could-change-your-mind': {
    intuition: 'Is the milk off, or is it the coffee that tastes bad? Drinking the same cup again tells you nothing new. A sip of the milk on its own does, because the two ideas now predict different tastes.',
    figureAfter: 'A useful test creates a disagreement',
    conceptFigures: { 'Decide how each result would update the case': 'three-ways-to-update' },
  },
  'design-a-discriminator': {
    intuition: 'A lamp does not work. Put its bulb in a lamp that does work. If the bulb lights up, the bulb is fine. You knew what each answer would mean before you tried.',
    figureAfter: 'Turn a candidate into a bounded prediction',
    conceptFigures: { 'Keep the test conditions steady and verify the failure': 'fail-first' },
  },
  'isolate-a-software-change': {
    intuition: 'Two people leave lunch boxes in the office fridge, and both write only “Friday” on the lid. The second person opens the first box and finds the wrong lunch. Nothing is broken. The label is too short.',
    figureAfter: 'Probe intermediate values',
    conceptFigures: { 'Build the smallest case that preserves the mechanism': 'one-label-or-two', 'Vary direction to expose an order effect': 'order-decides' },
  },
  'reuse-the-method': {
    intuition: 'Once you have learnt to find a leak in a bicycle tube, you can find one in a garden hose. The parts are different. Fill it, look for bubbles and mark the spot still works.',
    figureAfter: 'Begin wherever a comparison fails',
    conceptFigures: { 'Trace units before comparing magnitudes': 'ten-millimetres-a-second', 'Count comparable groups and their shares': 'one-and-three' },
  },
  'trace-a-simulation-discrepancy': {
    intuition: 'A recipe in grams, read as ounces, gives a very strange cake. Measuring more carefully does not help. You are measuring the wrong thing very well.',
    figureAfter: 'Identify what is being compared',
    conceptFigures: { 'Start from dimensions and one known result': 'unit-lost-at-the-door', 'Change resolution independently of parameters': 'finer-still-wrong' },
  },
  'compare-performance-cohorts': {
    intuition: 'A café finds that its average order is served faster this week. But every single drink takes longer to make than it did. What changed is that fewer people ordered food.',
    figureAfter: 'Inspect the unit and mix of the statistic',
    conceptFigures: { 'Standardize to a shared mix for one comparison': 'same-mix-for-both', 'Use the comparison to target a mechanism': 'which-stage-grew' },
    lab: 'performance-mix',
    labPrompt: 'The lab opens with the numbers from the example. The mean falls from 72 ms to 52 ms. Set both sliders to 50% and read the two means again. Then set both to 80%. Finally find a pair of settings where the mean does not move at all.',
    labModelNote: 'Within each group every request is given the group’s mean time. The group means stay the same when the mix changes, which a busy real service may not respect.',
  },
  'diagnose-a-stalled-service': {
    intuition: 'The shop is open, the lights are on and the assistant says hello. But the till is broken and the line grows out of the door. “Are you open?” is the wrong question. “Is anyone being served?” is the right one.',
    figureAfter: 'Check queue balance before proposing an intervention',
    conceptFigures: { 'Match reported health to delivered work': 'healthy-and-idle', 'Test a reversible change in isolation': 'cap-two-cap-zero' },
    lab: 'queue-balance',
    labPrompt: 'The lab opens with no workers allowed. Read the health check and the queue after ten minutes. Allow two workers and check that the count still balances. Then allow one worker, and find the number of arrivals at which the queue stops growing.',
    labModelNote: 'Arrivals and finishes are counted in whole minutes, and arrivals come first. Each worker finishes two jobs a minute, a figure chosen for this example.',
  },
  'the-fix-is-a-new-hypothesis': {
    intuition: 'You tighten a dripping tap and the drip stops. Is it fixed? You will know tomorrow, and only if someone uses the tap in between.',
    figureAfter: 'A repaired output can be a short-lived result',
    conceptFigures: { 'Give each intervention a target': 'prevent-catch-limit' },
  },
  'choose-a-corrective-action': {
    intuition: 'To stop children from falling down the stairs, you can fit a gate at the top, listen for steps or put a soft mat at the bottom. Each one helps at a different moment, and each one has its own cost.',
    figureAfter: 'Describe what the action changes in the causal account',
    conceptFigures: { 'Compare feasible interventions and side effects': 'every-fix-has-a-price', 'Define action and evidence separately': 'installed-is-not-effective' },
  },
  'test-action-effectiveness': {
    intuition: 'You buy a new umbrella and stay dry for a week. If it did not rain, you have learnt nothing about the umbrella. Count the rainy days, not the days.',
    figureAfter: 'Choose the failure signal and denominator',
    conceptFigures: { 'State closure conditions before looking': 'enough-runs-low-enough-rate', 'Interpret observed rates with appropriate uncertainty': 'zero-is-not-never' },
  },
  'write-the-investigation-record': {
    intuition: 'You leave a note for the next person who will mend the boiler. “Fixed it” does not help them. What was wrong, how you know, what you changed and when to call again does.',
    figureAfter: 'Write bounded findings that stand alone',
    conceptFigures: { 'Describe impact and timeline before explaining the mechanism': 'story-with-gaps', 'Close, monitor or reopen based on the evidence': 'what-reopens-it' },
  },
};
