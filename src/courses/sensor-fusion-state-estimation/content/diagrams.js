// Title and caption of each drawing, by figure ID.
export const diagrams = {
  'state-on-rail': ['Where it is and how fast it goes', 'The solid cart is at 3 m and moves forwards at 1 m/s. Those two numbers are its state. They are enough to expect it at 4 m one second later, where the faint cart is.'],
  'what-sensor-fusion-estimates': ['Two readings describe one cart', 'The camera above reports a position. The wheel sensor counts turns and reports a speed. The cart is really at 2 m, so the camera reading of 2.1 m has a small error.'],
  'evidence-together': ['An estimate uses both', 'The camera says where the cart is, but only every 2 s. The wheels report all the time, but small errors add up. The estimate follows the wheels and drifts away a little, until the next photo pulls it back. The shaded band shows how unsure it is. It widens between photos and narrows at each one.'],
  'cart-and-map': ['One marker, two sets of numbers', 'The cart faces north. It calls the marker “2 m ahead”. The map calls the same marker 1 m east and 3 m north. Neither is wrong. They measure from different places and along different directions.'],
  'taken-then-arrived': ['A photo describes the past', 'The camera took the photo at 10.0 s and the computer received it at 10.4 s. In between, the cart moved. The photo still describes 10.0 s.'],
  'cloud-shapes': ['The shape of repeated errors', 'Each dot is one reading of a cart that stands still at the centre. On the left, an east error says nothing about the north error. In the second cloud, a reading too far east is usually too far north as well.'],

  'wheel-offset': ['When a third number is needed', 'The cart drives at a steady 1.0 m/s, but the wheel sensor keeps reading about 0.2 m/s too high. If nobody knows this offset, it must join position and velocity in the state so that the filter can estimate it.'],
  'state-and-measurements': ['Write down what each sensor promises', 'A measurement contract lists what is reported, in which direction and unit, at what time, what reading to expect for a given state, and how much the readings scatter.'],
  'bias-and-scatter': ['Two kinds of error', 'The cart stands at a surveyed 2.0 m mark. Single readings scatter, and their average is 0.3 m too high. Scatter shrinks when you average. The offset stays.'],
  'two-states-one-reading': ['One reading, two possible carts', 'Both carts are at 3 m, so the camera reports 3 m for both. One moves forwards and the other backwards. One position reading cannot tell them apart.'],
  'speed-from-positions': ['A second position settles it', 'After the first reading the cart could be going either way. The next reading, 1 s later, is 1 m farther on. With the time gap known, two positions reveal the velocity.'],

  'named-frames': ['Two frames for one point', 'The axes at the map corner belong to the map. The axes on the cart belong to its camera. Both dashed lines end at the same marker. Its coordinates depend on which axes you use.'],
  'frames-and-transforms': ['Turn, then add', 'The camera faces north and sees a point 2 m forward and 1 m left. Turning the axes by 90° makes that (−1, 2) in map directions. Adding the camera’s place, (4, 2), gives (3, 4) m on the map.'],
  'pose-when-taken': ['Use the pose from the photo’s time', 'The cart drives east, and its camera looks out to the left. At 10.2 s the marker was straight in front of the camera. By the time the photo arrives, it has driven on. Using its new pose would move the marker on the map, although the marker never moved.'],

  'four-errors': ['Where the numbers in a covariance come from', 'The arrows are the four errors in the text. Squared lengths along each axis average to the two variances. Multiply the two parts of each arrow and average the results. Here they cancel, so the covariance is zero.'],
  'covariance-sign': ['Three signs, three shapes', 'When both errors tend to have the same sign, the covariance is positive and the cloud leans up. With opposite signs it is negative and the cloud leans down. With no pattern it is close to zero.'],
  'turned-ellipse': ['The long direction turns with the camera', 'The camera is less sure of distance than of sideways position. Facing east, its long direction lies along east. After a 45° turn, both map variances are equal, and only the covariance of 1.5 m² shows that the ellipse leans.'],
  'squared-slope': ['A short straight line in place of a curve', 'At 2 m the curve p² rises by 4 m² for each metre. For a step of 0.10 m the straight line predicts 0.40 m² and the curve gives 0.41 m². For a small step, the line is a good stand-in.'],
  'two-directions': ['Same distance, different meaning', 'Both arrows are 3.6 m long. The one along the ellipse ends inside the 95% contour. The one across it ends outside. An error of that size is much more surprising in the second direction.'],
  'how-much-inside': ['What a contour encloses', 'The dots are 100 simulated errors. The large contour is drawn to hold 95% of them on average. The small one marks one standard deviation in each direction and holds only about 39%, not the 68% you may know from a single axis.'],

  'reading-and-candidates': ['Which places explain the reading?', 'The camera reads 5 m. A cart at 5 m gives that reading most often. A cart at 4.2 m also gives it often, and a cart at 6.8 m hardly ever. These heights are the likelihood of each place.'],
  'belief-narrows': ['Before, reading, after', 'Before the reading, the cart is somewhere near 4 m. The reading says 6 m and is more precise, so the new estimate lands closer to it. The new curve is narrower than both of the others.'],
  'shared-error': ['Agreement can mislead', 'The upright mark at 3 m is the true position. In the top row each reading has its own error, so the errors partly cancel. In the bottom row both sensors used the same bent tape measure. They agree with each other, and both are wrong by almost the same amount.'],
  'pull-of-two': ['A precise reading pulls harder', 'The first reading scatters by 0.5 m and the second by 1 m. The first one gets four times the weight, so the fit settles at 2.8 m, much closer to it than to the second.'],

  'hundred-visits': ['Count the visits', 'Imagine 100 visits with the same chances as the example. The reader wrongly says B in 9 of the 90 visits to A. It rightly says B in 8 of the 10 visits to B. So when it says B, the cart is at B in 8 of 17 cases, or 47%.'],
  'which-summary': ['One number can miss the point', 'The cart is near −2 m or near +2 m. The highest peak, the mode, is near +2 m because that peak is narrower. The mean falls between the peaks, where the cart almost never is.'],
  'precision-weights': ['Weights add up', 'The weight of each curve is one divided by its variance. The prior weighs 1/2 and the reading 1/4. The result weighs 3/4, so its variance is 4/3 m², and it sits at 10 m, one third of the way from 9 to 12.'],

  'weighted-cost': ['Find the lowest point', 'For each trial position, square the misfit to both readings and add. With equal weights the lowest point is midway, at 12 m. When the first reading counts four times as much, the lowest point moves to 10.8 m.'],
  'shared-origin': ['One mistake in two readings', 'Both sensors measure from the same starting mark. If that mark is in the wrong place, both readings are wrong by the same distance. A covariance between them records this.'],
  'flat-direction': ['What the readings leave open', 'Seen from above. Cameras that report only east leave a whole strip of places that fit equally well. One north reading cuts the strip down to a small region.'],

  'moves-while-waiting': ['The cart does not wait', 'The camera saw the cart at 0 s. Until the next photo, the filter moves its estimate along using the last speed. The shaded band shows where the cart may be, and it grows with every second.'],
  'why-a-filter-predicts-and-corrects': ['Compare, then move part of the way', 'The filter expected a reading of 9 m and got 12 m. The difference of 3 m is the innovation. The filter trusts both sides to some degree, so it moves the estimate part of the way, here to 10 m.'],
  'missing-reading': ['A gap in the readings', 'The rings are readings. Without one at 3 s and 4 s, the estimate continues on the motion model alone and its band widens. The reading at 5 s narrows it again.'],

  'speed-times-gap': ['Two rows, two sentences', 'At 10 s the cart is at 5 m and moves at 2 m/s. Two seconds later it should be at 9 m, still moving at 2 m/s. The matrix F is only a compact way to write those two sentences.'],
  'spread-from-speed': ['An uncertain speed spreads out', 'The cart starts at 5 m, give or take 1 m. Its speed is 2 m/s, give or take 0.5. After 2 s the speed error has added 1 m² to the position variance, which grows from 1 to 2 m².'],
  'joint-shear': ['Prediction links position and velocity', 'At 10 s the two errors are unrelated. If the cart is really faster than estimated, by 12 s it is also farther along than estimated. The ellipse leans, and that lean is the cross term of 0.50 m²/s.'],
  'recursive-estimation': ['Predict, correct, repeat', 'Prediction moves the estimate to the time of the next reading. Correction uses the reading taken at that time. The result is all the filter needs to keep.'],
  'bay-to-bay': ['Add up every way to get there', 'The cart is at A with probability 0.6. Nine times out of ten it stays, which gives 0.54. It is at B with probability 0.4 and moves to A two times out of ten, which adds 0.08. So the next probability of A is 0.62. No reading has been used yet.'],
  'which-readings': ['Three ways to use the same readings', 'Filtering estimates the present from the readings so far. Prediction looks ahead. Smoothing goes back and improves an earlier moment with readings that came later.'],

  'one-number-cycle': ['One full step with one number', 'The estimate starts at 7 m. The move of 2 m carries it to 9 m and makes it less certain. The marker reading of 12 m then pulls it to 10 m and makes it more certain again.'],
  'innovation-spread': ['Is 3 m a lot?', 'The reading can differ from the prediction because the prediction is uncertain and because the sensor scatters. The two variances add to 6 m². A gap of 3 m is therefore quite ordinary.'],
  'gain-curve': ['The gain follows the sensor', 'The predicted variance is 2 m² throughout. A very good sensor gives a gain near 1, so the estimate moves to the reading. A poor sensor gives a gain near 0.'],
  'velocity-learns': ['A position reading corrects the speed', 'The prediction is a leaning ellipse: carts that are farther along are probably also faster. A reading 3 m ahead moves the position by 1 m, and along with it the velocity by 0.25 m/s.'],
  'what-is-left': ['Where the new variance comes from', 'A gain of 1/3 keeps 2/3 of the old error and lets in 1/3 of the sensor error. Variances use the squares of these shares. Together they give 1.33 m², less than the 2 m² before.'],

  'measurement-timing': ['The same events on two time lines', 'The camera took its reading at 5.0 s, before the wheel reading at 5.2 s. The wheel message was quicker and arrived first. The filter needs the order on the upper line.'],
  'stale-as-fresh': ['A small delay becomes a distance', 'A position reading is often called a fix. At 3 m/s, a fix that is 0.4 s old is 1.2 m behind the cart. Compared with the cart’s present position, a perfect reading looks 1.2 m wrong.'],
  'offset-and-skew': ['Two ways for a clock to be wrong', 'A clock with an offset is always ahead by the same amount, so one correction fixes it for good. A clock with skew runs too fast, so its error grows and one correction is soon out of date.'],
  'event-order': ['Follow the events in order', 'The arrows along the line predict across the time between events. At each circle the filter uses every reading taken at that moment. Where the photo is missing, the wheel reading is used by itself.'],
  'replay-late-fix': ['Go back and replay', 'The camera fix from 5.0 s arrives at 5.4 s. The filter returns to a saved estimate and works through the events again in the right order. Each reading is used once.'],

  'same-photo-twice': ['Two messages, one photo', 'The receiver gets the photo and also an estimate that was made from the same photo. Counting both as separate evidence would make the result look more certain than it is.'],
  'which-cart': ['Which reading belongs to which cart?', 'The camera reports two positions without names. Cart A could have caused either of them, and so could cart B. Deciding this is called association.'],
  'what-crosses': ['Three things a system can send', 'A photo keeps everything but takes a lot of space. A marker position is small and still describes one reading. A finished estimate is easy to use, but it hides the readings behind it.'],

  'fusion-architectures': ['Two places to put the estimator', 'In the upper system, every reading z travels to one estimator. In the lower system, each station runs its own filter and sends only its estimate x̂ and covariance P. The centre then has to ask whether the stations used the same evidence.'],
  'evidence-loop': ['An echo is not a second opinion', 'Station 2 receives an estimate and later sends it back. If station 1 treats it as new, it claims a smaller error. Repeat this, and both stations become very sure of something nobody measured again.'],
  'copy-not-new': ['One report, received twice', 'Both stations send the same 10 m estimate with a variance of 4 m². Treating them as independent halves the variance to 2 m² without any new evidence. Covariance intersection keeps 4 m².'],
  'covariance-intersection': ['Stay safe when the link is unknown', 'Each station is sure of one direction. If their errors were known to be independent, the small inner contour would be right. The solid contour is larger. It stays valid whatever the link between the two errors.'],

  'gate-by-spread': ['A gate measures in spreads', 'Both readings are 2 m from the prediction. In the first case the expected spread is only 0.2 m, so this reading very likely belongs to something else. In the second case it is well within reach.'],
  'empty-gate': ['When no reading fits', 'The only reading lies outside the gate, so the filter does not use it. The estimate stays at the prediction and keeps its spread. The next prediction starts from there and is less sure.'],
  'measurement-association': ['Matching one by one can clash', 'Costs are squared distances, because both spreads are 1 m. If each cart takes its nearest reading, both choose the one at 2 m. Deciding together gives A the reading at 2 m and B the one at 5 m, with a total cost of 8.'],
  'crossing-carts': ['When paths cross', 'Near the crossing, each reading fits both carts. Afterwards the positions are clear again, but the names may have been exchanged. A filter should record that doubt.'],

  'blended-matches': ['Blend instead of choosing', 'Two readings could belong to this cart, or it may have been missed. PDA gives each case a weight, 0.5, 0.3 and 0.2 in this example, and averages the three answers. Choosing one reading would move the estimate much farther, and perhaps the wrong way. JPDA shares out the weights for several carts together.'],

  'range-slope': ['The slope changes along the way', 'A beacon measures its distance to a passing cart. While the cart approaches, the distance falls. Right beside the beacon, a small move changes it hardly at all. Then it rises.'],
  'curved-cloud': ['Even steps go in, uneven steps come out', 'Seven evenly spaced positions pass through the curve p². Near zero the results crowd together. Farther out they spread apart. A symmetrical cloud becomes lopsided.'],
  'either-side': ['One distance, two places', 'The beacon reports 2 m. The cart can be on either side of it. The average of the two places is the beacon itself, which does not fit the reading at all.'],
  'three-approximations': ['Three ways to handle a curve', 'The extended filter replaces the curve with a line at one point. The unscented filter sends a few chosen points through the real curve. The particle filter sends many samples and gives each one a weight.'],

  'function-and-slope': ['The curve predicts, the slope corrects', 'The filter starts at 1 m and the curve predicts a reading of 1 m². The real reading is 4 m². The slope at 1 m tells the filter which way to move. The line alone would point to 2.5 m. The filter stops at 2.2 m because it also gives some weight to its starting estimate.'],
  'zero-slope': ['No slope, no correction', 'The estimate is at 0 m, where the curve is flat. A reading of 4 m² clearly points to −2 m or +2 m. The flat slope tells the filter that moving would change nothing, so it stays at 0 m.'],
  'line-of-sight': ['What a distance reading can sense', 'The cart is 5 m from the beacon. A move straight away from the beacon changes the reading fully. A move round the circle does not change it. The two slopes, 0.8 and 0.6, split the outward direction into east and north.'],
  'angle-wrap': ['The short way round', 'The two directions are 30° apart, but the numbers jump from +180° to −180° between them. Plain subtraction goes almost a whole turn. Adding 360°, or 2π in radians, gives the innovation the filter should use.'],
  'wrong-branch': ['Sure, and wrong', 'The cart is at −2 m, but the filter started on the other side. The reading fits both places. The filter moves to the nearer one and reports a small spread, because one bell cannot show two possibilities.'],

  'sigma-points': ['Three points stand for the whole bell', 'The centre point carries a weight of 2/3. The outer points lie √3 spreads away and carry 1/6 each. Their weighted mean is 1 m and their weighted variance is 1 m², the same as the bell.'],
  'sigma-through-curve': ['Send each point through the real curve', 'The far point produces a very large reading and the near point a small one. Their weighted average is 2 m². Squaring the centre alone gives 1 m² and misses the effect of the spread.'],
  'mirror-cancels': ['Opposite clues cancel', 'With the prior centred at 0 m, the two outer points give the same reading. One suggests a move to the left and the other a move to the right. The covariance adds these up to zero, so the mean does not move.'],

  'particles-weighted': ['A reading changes the weights', 'Three particles start with equal weight. The reading fits the outer two ten times better than the middle one, so their weights grow and its weight shrinks. No particle has moved.'],
  'effective-count': ['How many samples still count?', 'On paper both filters have ten particles. In the second one, a single particle carries 91% of the weight, so the estimate rests on little more than one sample.'],
  resampling: ['Copy the likely ones', 'Particles with a large weight are copied, and those with almost none are dropped. Eight go in and eight come out, all with equal weight. A place with no particle left cannot come back by copying.'],
  'between-peaks': ['Report both peaks', 'The bars show 1,200 weighted particles after a reading of 4 m². Almost all the weight lies near −2 m and +2 m. The mean is near 0 m, where the cart is very unlikely to be. The two sides are not exactly equal, because the samples are random.'],

  'drift-together': ['A good fit to a bad sensor', 'The estimate follows the wheel readings closely, so it looks convincing. Both move away from the real cart. Only an independent reference can show this.'],
  'error-and-band': ['Size of the error and size of the claim', 'Both filters made the same ten errors. The first one reports a band that contains them. The second one reports a band that is far too narrow. The errors are no worse, but the claim is false.'],
  'varied-conditions': ['Test where it is hard', 'The solid line is the real error and the dashed line is the bound the filter claims. During the wheel slip the error is larger than the claim. During the camera gap the error grows as well, but the filter says so.'],

  'same-size-errors': ['RMSE cannot see a false claim', 'The same 26 errors appear in both panels, so their root mean squared error is the same. The first 95% contour contains about as many as it should. The second leaves most of them outside.'],
  'two-questions': ['Two checks for two questions', 'NIS compares a reading with what the filter predicted, so it needs no truth. NEES compares the finished estimate with the truth. Both divide a squared error by the variance the filter claimed for it. Over many honest runs each averages about 1 here. A value above 3.84, such as the 4 in the lower row, should come up only about 5% of the time.'],
  'three-signs': ['Three signs of trouble', 'Each dot is an error, and the shaded band is two spreads wide on each side. On the left the errors do not average to zero. In the middle too many fall outside the band. On the right they stay inside, but each one follows the one before.'],
  'runs-not-steps': ['Ten moments are not ten trials', 'In one run each error grows out of the one before, so ten steps contain far less evidence than ten separate results. Repeat the run with new noise and compare the same moment each time.'],
};
