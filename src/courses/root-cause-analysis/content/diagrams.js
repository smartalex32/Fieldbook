/** Title and caption of every drawing. The drawings live in ../figures. All Cedar values are invented. */
export const diagrams = {
  'from-symptom-to-question': ['What went in and what came out', 'Station A sent 23 and the report shows 23. Station B sent 31 and the report shows 23. The cross marks the row to investigate. The values are invented and return throughout the course.'],
  'somewhere-in-between': ['The places where a value can change', 'The value is right in the samples and wrong in the report. The record, the worker and the shelf where values are kept lie in between. None of them is to blame yet.'],

  'define-the-discrepancy': ['The gap between expected and seen', 'Both marks are for the same station, the same report and the same unit. The filled mark is the accepted sample. The open mark is what was published.'],
  'checked-and-unknown': ['What has been looked at so far', 'A solid cell was compared with its sample. A dashed cell was not. Finding one wrong row out of two says very little about the other eight.'],
  'label-or-statement': ['Two ways to describe one problem', 'The first sentence sounds like an answer, but nobody can look it up. The last two can each be checked in a record.'],

  'contain-and-preserve': ['A restart can remove the clue', 'The shelf holds the only sign of whose value was stored. A restart leaves it empty. A copy made beforehand keeps the evidence.'],
  'warn-or-pause': ['Hold the report before people rely on it', 'The report stops at a gate while row B is unexplained. The people who decide about the water are told, so that they do not wait for it or use an old one unknowingly.'],
  'boundary-moves': ['The doubtful runs change as you learn', 'Filled circles are in doubt. The group first grows, because the other runs have not been checked. It shrinks again when some of them prove to be right. Times and runs are invented.'],

  'what-the-record-can-show': ['Two honest records of one report', 'The writer logged when it sent the report. The reader logged when it arrived five seconds later. Neither record says what happened in between.'],
  'sharp-but-wrong': ['Fine marks do not make a clock right', 'The first clock shows thousandths of a second and is four seconds fast. The second shows whole seconds only and is right.'],

  'preserve-evidence': ['One record and its history', 'The record alone says that a value was found. The four notes around it let somebody else judge the record and find it again. The details are invented.'],
  'logged-before-done': ['An entry can come before the event', 'The program logged “ready to write”, and that was true. The write then failed, and nothing was logged about that. Look for a record from the receiving end.'],
  'silence-needs-cover': ['When silence counts as evidence', 'Each bar is a log entry. A quiet stretch means something only if the log was running, it covers this kind of event and its entries were kept. In the second row the log was off, and anything may have happened.'],

  'bound-event-order': ['One reading and its margin', 'The dot is what the clock said. The wide bar holds every time at which the event may really have happened. Its half width is the largest error of the clock.'],
  'overlap-touch-apart': ['The same two records with three margins', 'The readings stay at 12 s and 16 s. With a margin of 4 s the bars overlap. With 2 s they only touch at 14 s. With 1 s there is a gap, and the order is settled.'],
  'first-is-not-cause': ['Earlier does not mean responsible', 'The first alarm came one minute before the second. Both follow from the same change, and neither caused the other.'],

  'compare-with-a-baseline': ['Two runs that differ in one line', 'Samples, order and settings match, and only the outlined line differs. The different result therefore belongs to the new version, although not yet to one part of it.'],
  'five-dials-turned': ['Change one dial, not five', 'Each dial is something a release can change. When all five move together, the result cannot say which one mattered.'],
  'alone-and-together': ['A fault that needs company', 'Each station is right when it runs alone. The fault appears only when both are in one run. Two passing tests can miss it.'],

  'make-room-for-alternatives': ['Three routes to the same wrong number', 'Each row is a different story, and the cross marks where it goes wrong. All three end in 23. Looking earlier in the process tells them apart.'],
  'who-sees-what': ['Nobody sees the whole route', 'Each bracket shows the part one person knows well. A fault between two brackets may be a surprise to everyone.'],

  'use-five-whys': ['One problem and three answers', 'A tick means that a record supports the line, and the record is named on the right. The last answer is a change that the team can undo. The chain is only as good as its weakest arrow.'],
  'why-branches': ['One question with two answers', 'The wrong row was made, and then nobody noticed it. Each branch leads to a different repair.'],
  'forgot-to-condition': ['From a person to a condition', 'The preview told the reviewer that two rows had arrived, and that was true. It gave no sign that one of them was wrong. That can be changed.'],

  'build-a-fishbone': ['Places where the fault could start', 'The measured problem is at the head. Each bone is a part of the process, with one idea written as a question. No bone is marked as the answer.'],
  'crowded-branch': ['Many ideas are not much evidence', 'Six ideas on one bone show where people were thinking. The marks below the line show what has been found out, which is a different count.'],
  'idea-to-test': ['An idea grows into a check', 'The idea becomes useful when it predicts something you could see. The check then shows whether the prediction holds.'],

  'draw-a-causal-graph': ['What is known and what is only suspected', 'The list of changes confirms the solid arrows. The dashed arrows are ideas about which of the two changes spoilt the value. Each needs its own test.'],
  'one-driver-two-effects': ['One exercise behind two changes', 'The flood exercise brings more reports and more detailed logging at once. Extra reports are known to slow the system. What the logging adds is still a question.'],
  'loop-laid-out': ['A loop drawn along a line of time', 'Each round of retries makes the next queue longer. Laid out in time, the first delay is easy to find. The bars are invented and not to scale.'],

  'when-conditions-combine': ['One stopped worker, then two', 'With one worker blocked, the standby still makes the report. The report is lost only when both are out.'],
  'setting-reaches-both': ['One condition that is enough', 'A setting that is not valid stops both workers at the same moment. A spare worker protects against a broken worker, not against this.'],

  'build-a-fault-tree': ['The Cedar report as a fault tree', 'Read it upwards. Q and R meet in an AND gate, marked &, so both are needed. C joins at the OR gate, marked ≥1, and is enough by itself.'],
  'before-nine': ['The same fault before and after the deadline matters', 'In the first row the report had already gone out when the queue stopped. In the second it had not. Only the second belongs in this tree.'],
  'gate-ignores-order': ['Two orders, one answer', 'In both halves Q and R are true in the end, so the gate gives the same answer. An AND gate asks whether both conditions are true, not which came first. When the order matters, use a timeline.'],

  'find-minimal-sets': ['Which combinations are just enough', 'A filled circle is a condition that is true. A tick means that the set is enough for the failure. The second and third rows are also minimal, because nothing in them can be left out. The last row works only because of C.'],
  'one-service-two-branches': ['One outage reaches both workers', 'A stops only the primary and B stops only the standby. C is one store that both need. Count it once, although two arrows leave it.'],
  'one-step-or-two': ['How many barriers does each set get past?', 'A and B are both needed, in any order, to defeat the primary and the standby. C defeats both at once, which is why it deserves attention first.'],

  'identify-failed-barriers': ['How the fault reached a reader', 'The release started it and the short label let it go on. The gate was there, but with a hole in it. It could not see a wrong value.'],
  'what-each-check-sees': ['Two checks look at the same report', 'Counting rows finds nothing wrong, because there are two. Comparing the value with the sample finds the fault at once.'],
  'two-repairs-two-places': ['Two repairs at two places', 'The circles show where each repair works. The first removes this fault. The second would also catch faults that nobody has thought of yet.'],

  'what-could-change-your-mind': ['Where two explanations part ways', 'Both explain the 23 that is seen today. They predict different values for a run in which only the parser is new, so that run can choose between them.'],
  'three-ways-to-update': ['Three kinds of result', 'A result as predicted does not prove an idea, but keeps it alive. A result against it rules it out for this case. A missing record settles nothing.'],

  'design-a-discriminator': ['The prediction meets the result', 'Only the parser is new in this run. The idea predicted 23 for station B, and the run gave 31. The prediction was written down first, so there is no arguing afterwards.'],
  'fail-first': ['A test must be able to fail', 'The first test fails on the faulty build and passes on the repaired one. The second passes both times, so its pass says nothing about the repair.'],

  'isolate-a-software-change': ['The first place where the value is wrong', 'The numbers are the value for station B at each step. It is right until the worker asks the shelf. The search can stop looking further left.'],
  'one-label-or-two': ['What the label on the shelf says', 'With only a date on the label, station B finds the value that A put there. With date and station, each has its own place.'],
  'order-decides': ['Turn the order round', 'Whoever goes first fills the shelf, and both rows then show that value. The wrong row moves from B to A. A fault in the parser would not move.'],

  'reuse-the-method': ['One question in three systems', 'Each row compares what was expected with what was seen. The systems differ, but the first step is the same. The numbers return in the next lessons.'],
  'ten-millimetres-a-second': ['Follow the units along a ruler', 'A speed of 10 mm/s moves the mark 10 mm in each second. After two seconds it stands at 20 mm, which is 0.020 m.'],
  'one-and-three': ['Three heavy jobs pull the average up', 'The dashed line is the average of all four jobs. It lies nearer to 30 than to 10, because three of the four jobs take 30 ms.'],

  'trace-a-simulation-discrepancy': ['Which two results do not agree?', 'A hand calculation tests the program. An experiment tests the model behind it. A simulation can pass one comparison and fail the other.'],
  'unit-lost-at-the-door': ['The number passes, the unit does not', 'The input is 25 mm/s. The solver receives 25 and reads it as metres. After four seconds the answer is 1000 times too large.'],
  'finer-still-wrong': ['Smaller steps do not find a wrong unit', 'Every point sits at 100 m, whatever the time step. The result has settled, but not on 0.10 m. Each line on the scale is ten times the one below it.'],

  'compare-performance-cohorts': ['A better average from slower work', 'Each dot is one request in ten. In the new build both groups are 4 ms slower. The mean still falls from 72 to 52 ms, because most requests are now of the fast kind.'],
  'same-mix-for-both': ['Give both builds the same mix', 'The open circles are the means when half of the requests are fast and half are slow. The slowdown of 4 ms is now easy to see.'],
  'which-stage-grew': ['Find the stage that takes longer', 'The bars split one fast request into stages. Waiting and writing are unchanged. Reading takes 4 ms longer, so look there. The split is invented.'],

  'diagnose-a-stalled-service': ['The queue as a tank', 'Five jobs were waiting, forty came in and none went out. The count works out exactly, so no job was lost. The workers have stopped.'],
  'healthy-and-idle': ['Alive is not the same as working', 'The health check gets an answer every time. Meanwhile the number of waiting jobs climbs and no job is finished.'],
  'cap-two-cap-zero': ['The stop comes and goes with the setting', 'The same 40 jobs were replayed three times, and only the limit on workers was changed. The jobs finish with a limit of two and stop with a limit of zero.'],

  'the-fix-is-a-new-hypothesis': ['A quiet period is not a repair', 'After the restart only one station reported for two days, so nothing could be mixed up. The fault returned once two stations reported again. The restart did not touch its cause. The marks show a few chosen reports.'],
  'prevent-catch-limit': ['Three moments to act', 'The arrow is a fault on its way to doing harm. One action keeps it from starting, one notices it and one makes the damage smaller.'],

  'choose-a-corrective-action': ['Where each action works', 'The new label works at the shelf and the comparison works at the report. Going back to version 3 repairs neither place, but it keeps the harm small in the meantime.'],
  'every-fix-has-a-price': ['Three designs and their costs', 'The bars are rough guesses to show the trade. Both of the last two designs give the right report. They differ in what they cost.'],
  'installed-is-not-effective': ['In place on Monday, judged weeks later', 'Installing and testing show that the change was made. The runs that follow show whether the rule is met. At about 30 reports a day, 1,200 runs take about six weeks. The dates are invented.'],

  'test-action-effectiveness': ['Failures before and after the change', 'Both bars come from 1,200 runs of the same kind of work, so their heights can be compared. The rate falls from 2% to 0.5%, which is below the limit.'],
  'enough-runs-low-enough-rate': ['Four follow-ups and one rule', 'A follow-up may close the case only inside the shaded area. F3 lies inside, but it did a different kind of work, so it fails the rule for another reason.'],
  'zero-is-not-never': ['How easily a rare fault stays hidden', 'Suppose one run in 200 still fails. The curve is the chance that you see no fault at all. After 180 runs it is still about 41%.'],

  'story-with-gaps': ['A timeline that shows its gap', 'The dots are events with a record. The shaded stretch is a restart from which no copy of the shelf was kept. A reader needs to know that. The times are invented.'],
  'write-the-investigation-record': ['One finding taken apart', 'The dashed underlines divide the finding into three parts. Each part can be checked, and the note says what the test covered.'],
  'what-reopens-it': ['Closed, but not for ever', 'The case is closed because one follow-up, F1, met the rule. Any of the four events around it is a reason to look again. A mix-up is a row filled from another station’s slot. A wrong row with another cause counts towards the 1% limit.'],
};
