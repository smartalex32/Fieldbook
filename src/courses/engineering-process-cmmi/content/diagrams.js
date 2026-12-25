/** Title and caption of every drawing. The drawings live in ../figures. All Tarn records are invented. */
export const diagrams = {
  'follow-a-change': ['One small change and four people', 'The report shows 2.5 where the laboratory wants 2.50. Four people each do one part of the repair. The change can go wrong at every arrow between them.'],
  'trail-back': ['Follow the records backwards', 'Each record names something in the one before it, the request number or the version. Someone who asks about the live version later can walk back to the request that started it.'],

  'two-places-in-life': ['The same process at two stages', 'The arrows are the life of the software. Change review runs while it is being developed and again while it is in use. A failed check in use can send work back.'],
  'map-the-process': ['A request moves through decisions', 'A ready request brings its example to the developer, who makes candidate r21. If the review accepts it, the candidate moves to release with its check. If the review finds a problem, the candidate goes back to the developer.'],
  'stored-and-shown': ['Three results and where each one goes', 'The stored value must stay 2.496, and the report must show it with two decimals. The first try shows the right text but rounds the stored value as well, so it goes back. The last row is a fault found after release.'],

  'assign-process-ownership': ['One owner for the way of working', 'The process owner looks after the shared guide. The three changes each follow it, and each has its own people. A gap in the guide is a problem for the owner.'],
  'who-decides': ['Three roles in one case', 'One person may hold two roles where the rules allow it. The author and the reviewer must be different people, or nobody has looked at the work with fresh eyes.'],
  'find-the-approver': ['Can a newcomer find the answer?', 'The upper path uses the published guide. The lower one depends on an old conversation with somebody who has left. The names are invented.'],

  'nested-model': ['How the model is arranged', 'A domain holds Capability Areas. A Capability Area holds Practice Areas, and inside each of those the practices are grouped by level. Many topics belong to a core that every domain shares. This is a simplified sketch, not the official chart.'],
  'read-cmmi-claims': ['Two scales that answer different questions', 'Capability is read topic by topic, so the three columns can differ. Maturity is one step on one staircase, and reaching it depends on a set of topics. The column levels are invented.'],
  'sample-and-scope': ['A few releases are not the whole organisation', 'Each dot is a piece of work. The filled dots are the eight releases that Tarn examined. Their result describes those eight and leaves the others open.'],

  'fit-the-process-to-the-work': ['A mistake you can see and one you cannot', 'A misspelt word is easy to notice. A new way of rounding gives a number that looks just as good as the old one. The second change deserves a closer look.'],
  'same-core-two-lists': ['A short list and a long one', 'Both lists begin with the same two lines, because those always apply. The longer list adds what a change to a calculation needs.'],

  'library-shelf': ['Four kinds of process asset', 'The policy says what must be done and the procedure who does it. The guide helps to choose a checklist. All four need an owner and a version number.'],
  'tailor-a-project-process': ['One question picks the checklist', 'A change that touches no number or unit takes the routine list. If it grows later and touches one, it moves to the elevated list. The rule is Tarn’s own.'],
  'exception-in-time': ['An exception has a beginning and an end', 'The other channel was approved before it was used. The review and the check both came before the release. After release 43 the exception is over. The times are invented.'],
  'merge-request': ['Edits join the release line through a review', 'The upper line is the protected release branch. The lower line holds the proposed edits. They join it only through the review in the middle.'],

  'one-byte-different': ['A fingerprint of the package', 'The digest is computed from every byte. One changed byte gives a different digest, so a swapped or damaged package is noticed. The digests shown are shortened and invented.'],
  'trace-a-release-baseline': ['Verify the revision across the release records', 'The review decision and the automated check both name r43. The release record names r43 and the package digest. The older check on r42 and the newer edit r44 do not belong to this release.'],
  'keep-it-long-enough': ['The record must outlive the review', 'In this example the tool deletes check results after 30 days. The review comes on day 70. A copy that Tarn keeps for 90 days closes the gap.'],

  'check-process-quality': ['Two quality questions', 'The upper check looks at the product, and it is right. The lower one looks at the way the work was done, and nobody can show that the review took place.'],
  'own-way-to-report': ['The evaluator has their own way to report', 'The finding goes straight to the laboratory lead. The person whose release is being examined can answer it, but cannot remove it.'],
  'mend-and-prevent': ['Two repairs with two tests', 'Finding the lost file helps release 44. Changing the template helps later releases, and that shows only when their files are opened again.'],

  'ask-what-changed': ['More easy work in the second week', 'Each dot is a request, placed by how long it took. Both kinds take as long as before. More dots finish within a day because more of them are wording requests. The data are invented.'],
  'open-at-the-cut-off': ['Unfinished work at the moment of the report', 'Each dashed mark is one request’s own 24 hour deadline. Request 2 is long past it, so it is late although nobody has finished it. The deadline of request 3 is still to come, so list it separately. Leaving open requests out would hide the late one.'],

  'where-the-clock-starts': ['Two clocks on the same request', 'Measured from the merge, this request took minutes. Measured from the moment it was ready, it took four days. Nearly all of that was waiting. The times are invented.'],
  'define-a-useful-measure': ['Ten requests and one deadline', 'Each bar is the time since the request became ready. Seven end before the dashed line. Three do not, and one of those is still open. The lowest bar is only 6 hours old and is not counted yet.'],
  'seven-days-later': ['Not every release has been watched long enough', 'Each dot is a release and its bar shows how long it has been watched. Only three have their full seven days. The other five may still come back.'],

  'read-counts-before-percentages': ['Count first, then divide', 'Two groups of different size make up the total. Averaging the two rates treats ten requests as if they were as many as twenty.'],
  'same-widths': ['Two periods with equal shares', 'The width of a block is the share of requests, and its height is the part released on time. The widths match, so the totals differ only because the heights do.'],

  'compare-process-performance': ['Only the widths have moved', 'The heights stay at 90% and 50%. The dashed line is the total, and it rises because the tall block has become wider. Each width shows a number of requests.'],
  'two-ways-to-compare': ['The same data with and without the mix effect', 'The open points use the requests as they came. The filled points give every period the baseline shares. Only the pilot improves on both.'],
  'faster-and-more-rework': ['Look at the second measure too', 'Both kinds of request were released faster in the pilot. The number that needed rework went from three to four, out of thirty each time.'],

  'start-with-an-evidence-claim': ['From a vague sentence to one you can check', 'Every coloured part of the first sentence hides a question. The second sentence answers them, so two people would look for the same records.'],
  'records-agree': ['Do the records name the same version?', 'For release 41 all three records say r41. For release 42 the check ran on an older version. The check is real, but it belongs to something else.'],

  'before-the-release': ['The order matters', 'The upper release has its decision and its check in time. In the lower one the only decision found came after the release, so it could not have stopped anything. The question stays open until an earlier one turns up.'],
  'evaluate-an-evidence-sample': ['Three possible findings', 'A missing record and a record of a broken rule are not the same. The first needs a search. The second needs an answer.'],
  'the-easy-four': ['What an easy sample hides', 'The raised cards are the four releases whose records were easiest to find. Their marks are all ticks. The other four hold three open questions and one broken rule.'],

  'ordinary-weeks': ['Ordinary ups and downs, and one that is not', 'Each point is one week. The shaded band comes from the first twelve weeks and holds the usual scatter. The ringed week lies outside it, so it is worth asking what happened. The data are invented.'],
  'one-reviewer-queue': ['A possible cause to test', 'If only one person may review elevated work, requests wait for that person. A backup should shorten the queue. The numbers are invented, and a trial has to show whether it really does.'],
  'run-an-improvement-cycle': ['A pilot ends with a decision about the next cycle', 'Plan the backup review pilot and the rework limit. Run the trial. Check timing and rework. Use the results to decide whether to adopt the change or revise the next trial.'],
  'guide-in-force': ['Which guide applied at the time?', 'Version 4 starts with release 50 in this example. Earlier releases followed version 3, so keep it where people can read it.'],

  'write-a-bounded-finding': ['One word against eight marks', 'The headline hides half of the result. The eight marks are releases 41 to 48, grouped by finding.'],
  'who-by-when': ['Two actions with a name and an end', 'Each bar has an owner, a date and something to see at the end. The first can finish without waiting for the second. Names and dates are invented.'],
  'how-far-it-reaches': ['How far the evidence reaches', 'The review covers the small filled circle. The dashed circles are wider claims that somebody may want to make. They need evidence of their own.'],
};
