import { textbook } from './sources.js';

export const observationsAndEstimates = {
  id: 'what-sensor-fusion-estimates',
  title: 'What sensor fusion estimates',
  summary: 'Distinguish a system’s state, what a sensor reports and what an estimate can infer.',
  intro: true,
  minutes: 6,
  figureAfter: 'A sensor reports one view of the state',
  intuition: 'You walk through a dark room that you know. You count your steps, and now and then you touch a wall. Neither tells you everything. Together they give you a good idea of where you are. Sensor fusion does the same with measurements.',
  conceptFigures: {
    'A state describes what matters now': 'state-on-rail',
    'An estimate draws the views together': 'evidence-together',
  },
  concepts: [
    { title: 'A state describes what matters now', text: 'A survey cart moves along a rail. Its position says where it is, and its velocity says how fast it moves and in which direction. Together those quantities describe enough of the cart’s motion to begin predicting its position a short time later. The collection of quantities selected to describe a system is called its state.' },
    { title: 'A sensor reports one view of the state', text: 'A camera near the rail can report the cart’s position. A wheel sensor can indicate its forward speed. They report readings with their own units, locations and times. If the wheel slips, the wheel still turns and the reported speed can differ from the cart’s motion. A measurement model describes how a possible cart state would produce each reading.' },
    { title: 'An estimate draws the views together', text: 'State estimation uses a model and the available readings to infer the quantities we care about. Sensor fusion brings evidence together across measurements or sources. The result includes an idea of how uncertain the estimate is. What we can infer depends on which parts of the state the available readings distinguish.' },
  ],
  questions: [],
  sources: [textbook('§§1.1 and 5.1')],
};

export const framesAndSpread = {
  id: 'frames-time-and-spread',
  title: 'Frames, clocks and uncertainty',
  summary: 'Recognise when observations refer to the same place and instant, and read the shape of their error.',
  intro: true,
  minutes: 7,
  prerequisites: ['what-sensor-fusion-estimates'],
  intuition: 'A friend phones and says, “The shop is on my left.” To use that, you need to know where your friend stands, which way they face, and whether they are still there.',
  conceptFigures: {
    'Numbers depend on where the axes point': 'cart-and-map',
    'A reading has an acquisition time': 'taken-then-arrived',
    'Uncertainty can have a direction': 'cloud-shapes',
  },
  concepts: [
    { title: 'Numbers depend on where the axes point', text: 'A camera on a cart might call the direction it faces forward. A survey map uses fixed directions. Both can describe the same marker with different numbers. A coordinate frame names a starting point and directions. A coordinate transform expresses a point using another frame.' },
    { title: 'A reading has an acquisition time', text: 'Acquisition is when the sensor takes the reading. Arrival is when another part of the system receives it. At arrival the cart may have moved. An epoch is the time to which an observation or estimate refers. Aligning observations starts by knowing the frame and epoch that belong to each reading.' },
    { title: 'Uncertainty can have a direction', text: 'Repeated readings at a fixed position may form a cloud of points. Variance measures spread in one quantity in squared units. Covariance describes how two quantities vary together. If east and north errors tend to grow together, the point cloud can stretch along a diagonal. That shape carries more information than a single accuracy number.' },
  ],
  questions: [],
  sources: [textbook('§§2.1 and 5.1')],
};

export const sameTimeEvidence = {
  id: 'how-readings-change-an-estimate',
  title: 'How new readings change an estimate',
  summary: 'See how a new reading changes what you thought before and why some readings carry more weight than others.',
  intro: true,
  minutes: 6,
  prerequisites: ['covariance-and-ellipses'],
  intuition: 'You think the bus comes in about ten minutes. Then a stranger says five, and the electronic board says seven. You trust the board more, so you change your mind mostly towards seven.',
  conceptFigures: {
    'Several states can explain one reading': 'reading-and-candidates',
    'New evidence changes what we believe': ['belief-narrows', 'shared-error'],
    'A weighted fit gives readings different influence': 'pull-of-two',
  },
  concepts: [
    { title: 'Several states can explain one reading', text: 'A sensor with a little error may report the same position for several nearby cart positions. A likelihood describes how plausible the observed reading is under each possible state. It treats the observed reading as fixed while the possible state varies.' },
    { title: 'New evidence changes what we believe', text: 'The prior expresses what is known before this reading. The posterior expresses what is supported after combining the prior with the likelihood. A precise, independent reading can narrow the range of plausible values. Two readings that share an error can move together, so their agreement may add less evidence.' },
    { title: 'A weighted fit gives readings different influence', text: 'A fit selects a state whose predicted readings agree with the observations under a stated rule. A discrepancy is the difference between a reading and its prediction. Weighted least squares uses squared discrepancies, with weights that reflect how uncertain the readings are and how their errors relate.' },
  ],
  questions: [],
  sources: [textbook('Chapters 2–3')],
};

export const predictAndCorrect = {
  id: 'why-a-filter-predicts-and-corrects',
  title: 'Why a filter predicts and corrects',
  summary: 'Follow an estimate from one observation time to the next and see what prediction and correction each contribute.',
  intro: true,
  minutes: 6,
  prerequisites: ['weighted-least-squares'],
  figureAfter: 'Correction brings in the reading',
  intuition: 'You watch a cyclist ride behind a row of parked vans. You keep moving your eyes at the same pace, and when the cyclist appears in a gap you adjust. That is prediction and correction.',
  conceptFigures: {
    'The state changes while we wait': 'moves-while-waiting',
    'Missing data still leaves a prediction': 'missing-reading',
  },
  concepts: [
    { title: 'The state changes while we wait', text: 'The cart continues moving between camera frames. A motion model uses the latest estimated state and elapsed time to predict a new state. Uncertainty can grow because the last state was uncertain and the cart’s motion can differ from the model.' },
    { title: 'Correction brings in the reading', text: 'The observation model predicts what the sensor would read at the new time. The difference between the actual and predicted readings is called the innovation. A filter uses that discrepancy and the uncertainties in the model and the reading to update the estimate. The updated estimate becomes the starting point for the next prediction.' },
    { title: 'Missing data still leaves a prediction', text: 'While a reading is missing, the filter can continue from the motion model. This gives an estimate supported by older evidence. The accompanying uncertainty indicates how much trust the model puts in that prediction. Timing matters because the same discrepancy can mean something different at different instants.' },
  ],
  questions: [],
  sources: [textbook('Chapters 5–6')],
};

export const streamsAndOrigins = {
  id: 'what-makes-measurements-distinct',
  title: 'What makes measurements distinct',
  summary: 'Check where a reading came from and which object it describes before combining it with others.',
  intro: true,
  minutes: 6,
  prerequisites: ['measurement-timing'],
  intuition: 'Two friends tell you that a restaurant is good. If both read the same review, you have heard one opinion, not two.',
  conceptFigures: {
    'Distinct messages can share evidence': 'same-photo-twice',
    'A reading may have several possible sources': 'which-cart',
    'The interface determines what can be combined': 'what-crosses',
  },
  concepts: [
    { title: 'Distinct messages can share evidence', text: 'One system may send a camera reading and another may send an estimate that already used that camera. The messages are separate, but some of their evidence is the same. Reusing shared evidence as if it were independent can make reported uncertainty too small.' },
    { title: 'A reading may have several possible sources', text: 'A camera that sees two identical carts can return two positions without identifying which reading belongs to each cart. Association is the process of connecting an observation with the object or event that produced it. Several associations may remain plausible when the objects are close.' },
    { title: 'The interface determines what can be combined', text: 'A system can share raw readings, partially processed features or completed estimates. Each choice exposes different information about timing, uncertainty and where evidence came from. The next lessons treat that design choice and the uncertainty in association separately.' },
  ],
  questions: [],
  sources: [textbook('§§2.1–2.2 and 5.1')],
};

export const nonlinearShapes = {
  id: 'why-nonlinear-estimates-need-approximations',
  title: 'Why nonlinear estimates need approximations',
  summary: 'See how a curved measurement relationship can stretch a cloud of possible states or leave several possibilities.',
  intro: true,
  minutes: 7,
  prerequisites: ['kalman-filter'],
  intuition: 'On a short walk, the ground looks flat. On a long one, you notice hills. A straight line is a good stand-in for a curve only while you stay close to one point.',
  conceptFigures: {
    'A relationship can change its slope': 'range-slope',
    'A curved relationship can change the shape of uncertainty': ['curved-cloud', 'either-side'],
    'Filters keep different approximations': 'three-approximations',
  },
  concepts: [
    { title: 'A relationship can change its slope', text: 'A local slope describes how much a reading changes for a small change in one part of the state. In a linear model that relationship stays constant. A distance from a fixed beacon changes differently as the cart moves toward, beside or away from it. A straight-line approximation can be good over a small region and poor over a larger one.' },
    { title: 'A curved relationship can change the shape of uncertainty', text: 'Imagine many possible cart positions spread around the current estimate. Passing each position through a curved measurement model can squeeze one side of the output and stretch the other. A single distance can also fit positions on either side of the beacon. One bell-shaped summary can hide those distinct possibilities.' },
    { title: 'Filters keep different approximations', text: 'An extended Kalman filter uses local slopes to update its uncertainty. An unscented Kalman filter passes a small set of representative points through the nonlinear model and combines the results. A particle filter keeps weighted samples that can represent several plausible regions. This unit compares what those approximations preserve.' },
  ],
  questions: [],
  sources: [textbook('Chapters 7–11')],
};

export const believableUncertainty = {
  id: 'what-makes-an-estimate-believable',
  title: 'What makes an estimate believable',
  summary: 'Separate fit to available readings, agreement with independent references and consistency of uncertainty.',
  intro: true,
  minutes: 6,
  prerequisites: ['measurement-association', 'particle-filter'],
  intuition: 'One weather forecaster says “20 degrees, give or take 5”. Another says “20 degrees exactly”. If the day turns out at 23, both missed by the same amount, but only the first told you how far to trust the number.',
  conceptFigures: {
    'An estimate can agree with a faulty reading': 'drift-together',
    'Error and reported uncertainty answer different questions': 'error-and-band',
    'Evidence needs varied conditions': 'varied-conditions',
  },
  concepts: [
    { title: 'An estimate can agree with a faulty reading', text: 'A cart estimate can track a wheel sensor closely while both drift from the cart’s actual motion. An independent reference provides another way to compare the estimate with what happened. Comparing state errors requires the reference and estimate to describe the same time, frame and quantities.' },
    { title: 'Error and reported uncertainty answer different questions', text: 'An error shows how far an estimate was from a reference in one case. Reported uncertainty describes the size or shape of plausible errors under the model. Consistency asks whether observed errors behave as that description predicts over comparable observations or trials.' },
    { title: 'Evidence needs varied conditions', text: 'A filter that succeeds on a steady stretch may struggle when a reading is delayed, a wheel slips or a message is missing. Repeated trials across those conditions show where the reported uncertainty remains trustworthy. The final lessons turn these ideas into checks that can be repeated.' },
  ],
  questions: [],
  sources: [textbook('§§1.1, 6.3 and 17.1')],
};
