/** Title and caption of every drawing. The drawings live in ../figures. All station values are invented. */
export const diagrams = {
  'digital-engineering': ['One station and the records about it', 'A promise, a setting and a test result all describe ST-01. Because they are linked, a repairer who finds the 30 s setting can see why it was chosen and what was tested.'],
  'copies-or-links': ['A copied value has to be chased', 'The deadline has just been changed to 20 s. Where it was copied, somebody must find every copy. Where it is held once, each document shows the value from its source.'],
  'model-inside-practice': ['The system model is one part of the picture', 'The inner frame holds the promise, the design, the calculation and the check. Digital engineering also connects software releases, test logs and repairs, which live outside the system model.'],

  'model-abstraction': ['Keep only what the question needs', 'To ask how long a report can take, the model keeps the sampling clock and the 5 s that follow a sample. Everything else about the station is left out on purpose.'],
  'three-kinds-of-model': ['Three models of the same station', 'The first says who holds the reports. The second gives a formula for power. The third plays out an outage and shows reports piling up, then clearing. The curve is a sketch.'],
  'detail-that-matters': ['Add detail where it can settle the choice', 'Each dot is an estimate and each line is its likely range. The rough ranges overlap, so either design could be faster. Measuring the send time narrows the ranges and separates them. The numbers are an invented example.'],

  'system-context': ['What is inside the station and what is not', 'The frame marks what this team designs. The stream, the service and the operator are outside it. IF-02 is the agreed exchange that crosses the frame on its way to the service.'],
  'closed-and-open-box': ['The same station closed and open', 'With the box closed you can only state what goes in and comes out. Open it and you can say which part does each job. A required outcome belongs to the closed view.'],
  'report-use-case': ['The usual path and a way back', 'The solid line is the ordinary story of one report. The dashed branch covers a lost receipt. The report is kept and sent again, so the story can still reach its end.'],

  'when-the-clock-starts': ['The start of the clock changes the answer', 'The water crosses just after a sample, so the station does not notice for almost 30 s. A test that starts at the next sample records 5 s and misses that wait.'],
  'requirements-and-traceability': ['From a need to a measured result', 'Follow the arrows to see what each record adds. The design branch says how the requirement is meant to be met. The lower branch says how it is checked and what happened. The arrows show the order of review.'],
  'claim-and-measurement': ['Saying it should is different from seeing it did', 'The design claim can be written before anything is built. The measurement needs a real run, and it speaks only for the version that was timed.'],

  'sysml-versions': ['A kind, a role and a real unit', 'The kind describes any controller. The role is the place it fills in this station. CTRL-01 is the actual unit fitted there, and two lists point to it by the same number.'],
  'version-one-blocks': ['Parts of a station in SysML v1', 'Each box is a kind of thing. The filled diamond marks the whole, and the name on each line is the role that part plays inside it.'],
  'version-two-text': ['The same idea as text in SysML v2', 'Lines with def describe kinds. The middle line uses one of those kinds to fill a role inside Station.'],
  'lost-in-migration': ['A picture can survive while a meaning is lost', 'Both boxes came through the import. The link that said the controller meets R-17 did not. Comparing how the diagrams look would miss it.'],

  'kinds-and-roles': ['Kinds above, roles below', 'A level sensor and a rain gauge are both kinds of sensor. In ST-01 each fills its own role, and the number under a role says how many the station has.'],
  'structure-and-interfaces': ['What moves between the parts', 'Arrows show direction and the labels show units. Levels arrive in metres and rainfall in millimetres. The dashed amber line is the power supply to the controller. Only the modem crosses the dashed frame.'],
  'unit-mismatch': ['A connected line can still carry a mistake', 'The sender means 720 mm. The receiver expects metres and reads 720 m. The connection works perfectly, and the value is wrong by a factor of 1000.'],

  'job-into-actions': ['One job broken into five', 'Each small job is named by what it does. Together they make up the whole. Which part of the station does each one is decided later.'],
  'functions-and-activities': ['Two samples end early and one becomes a report', 'The first two samples are below the reporting level, so the routine stops. The third is above it and goes down the longer path. Diamonds are decisions. The words on the first arrow name what it carries. The copy is cleared only after the receipt.'],
  'who-does-what': ['Each action has one owner', 'Follow the thin arrows from left to right as time passes. Every row belongs to one part. The controller appears three times because it keeps the copy until the end.'],

  'same-event-three-states': ['The same receipt means different things', 'The event is identical in each row. What happens depends on the state the station is in when it arrives.'],
  'state-machines': ['Three states and what moves between them', 'On each solid arrow the first line is the event and the second is what the station does. Square brackets hold a condition that must be true. The dashed loop is a receipt for a different report. It changes nothing, so M-1 stays safe.'],
  'record-kept': ['The copy outlives the broken link', 'Time runs from the first send to the receipt. The link goes down in the middle, and the station keeps its copy throughout. The lengths are not to scale.'],

  'sequence-and-viewpoints': ['The receipt comes after the record is saved', 'Time runs down the page. The service saves M-1 first and answers second. The controller clears its own copy only when the answer arrives.'],
  'two-views': ['Two people need two views', 'A repair team cares about parts and plugs. An operator cares about when things happened. A viewpoint is the agreed rule for what each kind of view must show.'],
  'views-disagree': ['Two views tell different stories', 'The contract says save, then send the receipt. The operations view shows them the other way round. The order matters most when something fails between the two steps.'],

  'constraints-and-budgets': ['One period goes into both sums', 'The 30 s setting feeds the timing sum and the power sum. Baseline A uses all of its time limit and keeps 0.15 W of its power budget.'],
  'wait-for-sample': ['The wait depends on when the water rises', 'Samples are 30 s apart. A crossing just after a sample waits nearly the whole gap. One just before a sample waits almost no time. The peak of the line is the value to compare with the limit.'],
  'energy-each-cycle': ['Sampling twice as often costs twice the extra power', 'Each burst adds the same 6 J. With a burst every 15 s the average rises to 1.20 W, which is over the budget. Burst height and width are illustrative.'],

  'trade-studies': ['Two limits leave two candidates', 'Each dot is a sample period at the 35 s deadline with 6 J per cycle. Filled dots meet both limits. Short periods use too much power, and the 40 s period is too slow.'],
  'limits-that-do-not-meet': ['When two limits leave no room', 'At a 20 s deadline and 6 J, the two bars never overlap, so no sample period can work. Halving the energy moves the lower bar far enough to open a gap that works.'],
  'one-second-slip': ['One second decides between two designs', 'Both designs meet the 20 s limit when the work after a sample takes 5 s. If it takes 6 s, only the 10 s period still does. That makes the 5 s figure worth measuring.'],

  'digital-thread-and-twins': ['A thread from the approval to the stream', 'Each link joins one record to the next, with its version. Someone standing at the station can follow it back to the approved requirement and across to the test.'],
  'who-owns-which': ['Two records can disagree and both be right', 'The design says what the period should become. The install record says what the station is running today. Each owns a different question, and the difference between them is work to do.'],
  'twin-and-simulation': ['One follows a real station and one does not', 'The twin takes updates from an installed station and says how old they are. The simulation runs rules on an invented event and needs no station at all.'],

  'model-exchange': ['Send a value out and read it back', 'The value changes from seconds to milliseconds and back again. The test passes because the name, the version and the length of time all return unchanged.'],
  'same-element-two-versions': ['One name, several versions', 'P-03 keeps its name while its value changes from version to version. A release that asks for the latest value would get a different answer tomorrow. Name the exact version instead. The commit numbers are invented.'],
  'fifteen-of-what': ['A bare number has two readings', 'Read as milliseconds, 15 makes the station sample a thousand times too often. The individual samples would be too close together to draw, so they appear as a solid bar.'],
  'swapped-ends': ['The count is right and the links are wrong', 'Each side has two links, so counting them finds nothing. After the import, each test is attached to the other requirement.'],

  'verification-and-validation': ['Did it meet the rule, and does it help?', 'A stopwatch can show that the receipt met its limit. Only an operator can show whether the message leads to the right action in time.'],
  'model-against-station': ['Check the model against measurements', 'The timing model assumes that everything after a sample takes 5 s at most. One of eight invented runs took 5.4 s. The sum in the model is still correct, but its assumption does not hold for the station.'],
  'result-belongs-to-build': ['A result fits only what was tested', 'RUN-17A was measured on baseline A. It stays true for A and says nothing certain about a design with a different period or build. RUN-17B is just as limited.'],

  'adoption-and-change': ['The proposal wins on time and loses on power', 'Each pair compares baseline A with a 15 s period at the same 6 J. The amber mark is the limit that applies, and it moves to 20 s for the proposal. Reviewing only the timing would miss the second pair.'],
  'missing-link': ['A missing link hides a real effect', 'The review follows the links it is given. Without the lower one, the owner of the power sum is never asked, although the sum still depends on the changed value.'],
};
