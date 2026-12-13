# Fieldbook course expectations

Write for someone with a STEM degree who is learning outside their specialty or returning to material they once knew. Take their ability to reason about a technical problem seriously. Assume that algebra, statistics, physics, programming and domain terminology may need a refresher when they first matter.

## Before the course

- State what learners will be able to do and label the difficulty at entry. Name any skills they need to begin in observable terms. “Multiply a small matrix by a vector” gives a learner a way to check readiness. “Know linear algebra” leaves the scope unclear.
- Label items **Required preparation**, **Optional refresher** or **Further study** in the overview. A course can skip foundation material when a named prerequisite teaches it. Link the smallest sufficient published lesson or sequence and accept equivalent knowledge. Require an entire course when its skills are used repeatedly and a shorter route would leave gaps.
- Place preparation where it first matters. If the opening is accessible and the math becomes necessary in a later unit, say so in the overview and link the preparation from the lesson that uses it. A short readiness question can help learners decide whether they need a refresher. State software and equipment setup alongside the exercises that use it.

## Plain English at every level

Apply this standard from the outline and first draft of every lesson, from introductions through advanced material. It applies to new courses and to lessons you add, revise or review in published courses. Use familiar words, short sentences and concrete verbs. Keep the technical terms learners need and define them in ordinary words when they first appear. Spell out each abbreviation at first use in each lesson.

Explain what the idea does and show it in a small example before adding formal detail. “Dependency injection means giving code something it needs from outside. A function that checks how old a reading is can receive the real clock in the app and a fixed clock in a test.” The lesson should give a reader with the stated preparation enough to understand the idea and follow the example before opening the references.

Write the explanation in your own words and preserve what the sources establish. Keep the assumptions, units, limits and trade-offs that affect the result. When you simplify a model for teaching, explain what you left out and when it matters. Cite the passages that support the claims.

## In each lesson

- Use the [visualisation design language](visualization-design-language.md) for new and revised diagrams, charts and labs. Explain what to look for and what the observation means. A learner should be able to follow the reasoning with motion paused and without relying on colour alone.
- Start with a concrete problem and explain the quantity, mechanism or decision the lesson addresses. Define symbols, units and conventions before learners have to use them. When a linked course uses different notation, show how the two match. Use short local refreshers for ideas that can be taught where they arise.
- Work through one complete example before asking learners to transfer the method. Show where the inputs come from, the intermediate steps a learner would have to reproduce, and what the result means. Reuse the same example across a difficult transition when it makes the connection easier to see.
- Keep the reasoning needed for required practice on the main path. Put proofs, specialised implementations and extra cases in clearly marked optional material. If a lab or tool is optional, provide enough worked evidence to follow the lesson without running it.
- Ask learners to apply the same reasoning to a fresh case. Explain the answer and its assumptions. A revealed answer should reinforce a method the lesson has already demonstrated.

## Before publication

Check every lesson when preparing a new course or reviewing a whole course. For other work on published courses, check every lesson you add, revise or review. Read each lesson with only its stated preparation. Check that you can explain the main idea, find the meaning of terms and abbreviations at first use, and follow the worked example or required task. Fix gaps during the same change. Record which courses and how many lessons you checked in the existing review notes or pull request.

Read the overview, first lesson, transitions into later units, and assessments as a qualified learner from another STEM discipline. For each required step, identify where the skill was taught, refreshed or named as preparation. Check that the linked lesson actually teaches that skill and that required dependencies have no cycles. Preserve existing course and lesson IDs when revising published content.

See the [authoring guide](authoring.md) for course fields and the [course agent brief](course-agent-brief.md) for the editorial rubric.
