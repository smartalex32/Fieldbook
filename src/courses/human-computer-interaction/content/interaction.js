import { lesson } from './lesson.js';

export const interaction = [
  lesson('interaction-fitts-hick-laws', 'Target acquisition and choice',
    'Use Fitts’s law and the Hick–Hyman model to reason about different parts of an interaction.', {
      after: ['working-memory-cognitive-load', 'visual-hierarchy-color-type'],
      outcome: 'Compare two target geometries and distinguish movement difficulty from uncertainty about the action to take.',
      intuition: 'An OpenSky operator first decides which control fits the alert, then moves the pointer to it. Changing the number of choices and changing the width of a button affect different parts of that task.',
      refs: ['UX-02', 'UX-09', 'UX-14', 'UX-15'],
      lab: 'target-acquisition', labPrompt: 'Compare a 240 px reach with 24 px and 48 px targets. Then halve the distance or change the number of equally likely responses.',
      labModelNote: 'A one-dimensional model with illustrative coefficients, independent equal-probability cues and no measured learner data. The measured task would require randomised repetitions and error recording.',
      concepts: [
        ['Movement depends on distance and width', 'A small button far from the pointer usually takes longer to hit than a large button close by. Fitts’s law turns that comparison into a model you can test.\n\nThe Shannon formulation of Fitts’s law models mean movement time $MT = a + b\\log_2(1+D/W)$. $D$ is travel distance and $W$ is target width along the approach, both in the same units. The logarithm is the index of difficulty in bits. $a$ is an intercept in milliseconds and $b$ a slope in milliseconds per bit. Fit coefficients to comparable tasks and the tested device. Visual width may differ from the clickable footprint.'],
        ['Work the geometry before changing the choices', 'At $D=240$ CSS px and $W=24$ CSS px, difficulty is $\\log_2(11)\\approx3.46$ bits. Doubling width gives $\\log_2(6)\\approx2.58$. At an illustrative $b=100$ ms/bit, this is about 87 ms less movement time. Reading, deciding, correcting an error and confirming a consequential action each take time of their own.'],
        ['Count fair splits to understand one bit', 'Suppose each alert cue calls for exactly one known response. With two equally likely cues, one yes/no split identifies the response. That uncertainty is **one bit**. With four equally likely cues, one fair split narrows the options from four to two and another from two to one. That is two bits. In general the choice uncertainty, or **entropy**, is $H=\\log_2(n)$ bits for $n$ equally likely cues. The Hick–Hyman model estimates reaction time as $RT=c+dH$, with intercept $c$ in milliseconds and slope $d$ in milliseconds per bit, fitted to the cue and response task being studied. Going from two equally likely cues to four adds one bit, so the fitted change is $d$ milliseconds.'],
        ['Use the actual cue probabilities', 'If one of two cues occurs 75% of the time and the other 25%, the average uncertainty is lower. Give each cue probability $p_i$ and take the probability-weighted average of its information, $-\\log_2(p_i)$, omitting zero-probability cues. Here $H=-(0.75\\log_2(0.75)+0.25\\log_2(0.25))\\approx0.81$ bits. A labelled list, search or meaningful hierarchy can change the task. Use measured timings and errors to check whether this model transfers to the workstation.'],
      ],
      practice: [
        ['Which has the lower predicted difficulty, 120 px to a 24 px target or 240 px to a 48 px target?', 'They tie in this model. Both ratios equal 5, giving about 2.58 bits. Device ergonomics and interfering controls can still make one easier to use.'],
        ['A panel grows from four to eight equally likely cues with unchanged target geometry. How many bits of cue information does it add?', 'You need two fair binary choices to identify one of four possibilities and three for eight. The increase is one bit.'],
        ['A panel grows from four to eight equally likely cues with unchanged target geometry. Which modeled time changes?', 'The choice reaction time increases by the fitted slope for one additional bit. The movement model uses the same distance and width, so its movement time stays the same.'],
      ],
      check: ['Which observation would be needed to estimate the slope for the OpenSky workstation?', ['Multiple comparable movement times at varied D/W ratios with a known device', 'One task completion time including reading and diagnosis', 'The number of visible menu categories'], 0, 'A slope relates movement time to index of difficulty. Hold other task features stable and record errors.'],
    }),
  lesson('form-errors-and-feedback', 'Forms, errors and recovery',
    'Help operators complete a handoff and recover from invalid input or a failed save.', {
      after: ['interaction-fitts-hick-laws'], outcome: 'Specify field validation, persistent input and recovery across a form’s states.',
      refs: ['UX-04', 'UX-09', 'UX-16', 'UX-27'],
      lab: 'form-recovery', labPrompt: 'Submit both forms with “North 07” and an empty note. Compare the error, retained input and focus, then submit a corrected handoff.',
      labModelNote: 'Both prototypes require a station and note. Submission is local to the example and does not send or store a handoff.',
      concepts: [
        ['Distinguish slips from mistakes', 'A slip occurs when the intended action is appropriate but execution goes wrong, such as selecting North 08 next to North 07. A mistake follows an incorrect plan, such as treating the latest cached reading as fresh. Larger targets and spacing address some slips. Clear freshness context and action labels address the mistaken plan. Guide recovery and build in undo when restoration is possible.'],
        ['Describe the state and corrective action', 'Use persistent labels, format hints and explicit units. On submit, check each field. Show an error summary when useful and associate individual messages with their fields. “Enter a handoff note” identifies a fix. Keep valid inputs and move focus predictably to the first invalid field or summary. Distinguish an empty dataset from empty filter results, loading from disconnected, and invalid input from a service failure.'],
        ['Handle retries and uncertain outcomes', 'When Save times out, the app may not yet know whether the server stored the handoff. Tell the operator what is known and give them a safe way to check or retry.\n\nShow a pending indicator and guard against duplicate submissions. If the request times out, the server might already have saved the note. An implementation can reuse a submission identifier, check the existing result and let the user retry without losing text. Announce a short status, include the saved station and time, and expose whether revision is possible.'],
      ],
      practice: [['A save times out after a double-click. Write a recoverable response.', 'Keep the note and station. Announce “Save status unknown. Check or retry this handoff.” Use the same submission identifier on retry, then show confirmed status with the station.']],
      check: ['One of three fields is invalid. Which response supports correction?', ['Clear all fields and show a banner', 'Keep entries and associate the actionable error with the affected field', 'Disable the submit button silently'], 1, 'Preserving the input and identifying the field gives the operator a direct recovery path.'],
    }),
  lesson('responsive-input-and-motion', 'Responsive layouts, input and motion',
    'Protect reading order and task completion when space, input or motion preferences change.', {
      after: ['form-errors-and-feedback', 'visual-hierarchy-color-type'],
      outcome: 'Adapt one task across narrow and wide layouts and across mouse, keyboard and touch.',
      refs: ['UX-04', 'UX-11', 'UX-28'],
      lab: 'responsive-layout', labPrompt: 'At the narrow preview width, compare the fixed and adapting layouts. Expand station details using only the keyboard.',
      labModelNote: 'The lab changes the preview container width. Audit the implemented page at actual viewport widths, zoom levels and input devices.',
      concepts: [
        ['Reflow at a task boundary', 'A responsive layout rearranges content so people can still read it and finish the task as available space changes. Choose the breakpoint from the smallest width at which both columns stay usable. Keep DOM reading order and focus order aligned with the rendered sequence. Stack station status, action and optional history in that order, allowing labels and controls to wrap. Under WCAG 2.2 SC 1.4.10, most vertical-scrolling content must reflow at 320 CSS px without two-dimensional scrolling. Meaningful data tables and maps can qualify for an exception. Their surrounding controls should still reflow.'],
        ['Support input combinations', 'Hover can reveal supplemental information, while essential actions also need a persistent trigger and keyboard path. Touch has no stable hover and fingers can obscure small adjacent targets. Provide adequate hit areas and visible focus. A map may support pinch and drag, with buttons for zoom and a non-dragging alternative for the necessary task. Test on a hybrid device and with long translated strings.'],
        ['Use motion to preserve orientation', 'A brief transition can show where content entered or what changed. Motion can also divert attention or cause discomfort. Respect prefers-reduced-motion and preserve information and completion cues in an instant transition. Allow users to pause auto-updating content where applicable. Keep the live/stale distinction and time stamp visible in both modes.'],
      ],
      practice: [['The wide view shows a map sidebar before the current station in reading order. How should you order a narrow version?', 'Put the station summary and its task controls in a meaningful DOM sequence. Make the map a labelled secondary region or disclosure. Confirm tab order, focus visibility and the ability to complete the task without the map.']],
      check: ['Which responsive design still supports a touch-only operator?', ['An essential action in hover-only history', 'A labelled details disclosure and buttons for essential map actions', 'A handoff form with a fixed width and clipped submit control'], 1, 'Persistent native controls expose the same actions across input types.'],
    }),
];

export const delivery = [
  lesson('design-systems-tokens', 'Design tokens, components and governance',
    'Specify reusable decisions and component states that design and engineering can maintain together.', {
      after: ['visual-hierarchy-color-type', 'responsive-input-and-motion'],
      outcome: 'Define a token chain and a multi-state station status component with an owner and release rule.',
      refs: ['UX-04', 'UX-10', 'UX-20'],
      illustration: true,
      concepts: [
        ['Name decisions by role', 'A name such as “stale label” describes the role a colour serves. The light and dark themes can give that name different values while the badge uses the same role.\n\nA design token is a named reusable design value. A primitive such as amber-700 supplies a palette value. A semantic token such as status-stale-text names a role and can resolve differently in light and dark themes. A component token can name a contract such as station-banner-gap when the component needs independent control. Check the actual text/surface pair across modes, including hover and focus.'],
        ['Specify variants, content and states', 'A component packages visuals and behaviour. A variant is a supported option such as compact or standard. Status can be current, stale or unknown while interaction state can be idle, pending or failed. Document legal combinations and what content and accessible name each requires. Avoid encoding all possibilities into a page-specific component with no clear contract.'],
        ['Maintain a design system as a shared interface', 'Define which library owns names and values, who reviews changes, and which stable names dependents import. Publish a migration and changelog for breaking changes. Review requests against multiple use cases and run component examples in both themes, narrow and wide, keyboard-only and with extreme copy. In Figma, use component properties for supported configuration and variables for reusable values and modes.'],
      ],
      practice: [['A team requests a new raw orange for the “Stale” badge on the dark dashboard. How would you handle it?', 'Check the stale text/surface pair and status semantics, then update the stale-role mapping for the dark mode if the improvement holds for existing consumers. Publish the token change with examples and regression checks.']],
      check: ['A component should keep its name while the dark-mode palette changes. Which dependency supports that?', ['A raw hex value in every instance', 'A semantic token with a theme value', 'A new component name for every palette value'], 1, 'A semantic name exposes the role and allows theme-specific values behind the same contract.'],
    }),
  lesson('wireframing-prototyping-figma', 'Wireframes, interactive prototypes and handoff',
    'Make a simple version of the interface to test one question, then show what the real interface needs to do.', {
      after: ['information-architecture-nav', 'design-systems-tokens'],
      outcome: 'Create a three-screen prototype brief and a versioned handoff contract.',
      refs: ['UX-03', 'UX-10', 'UX-11', 'UX-20', 'UX-21', 'UX-22'],
      illustration: true,
      concepts: [
        ['Pick fidelity for the question', 'A wireframe describes structure. A prototype simulates behaviour to answer a design question. Use rough shapes and real station labels to test navigation. Use realistic delays, invalid inputs and missing data when testing recovery. If an operator simulates a backend response during a session (Wizard of Oz), document which behaviours were simulated and keep the protocol consistent.'],
        ['Make three connected states in Figma', 'Create overview, station detail and handoff frames. Use vertical Auto Layout for the content stack and nested wrapping rows for actions. Test a long station name and both widths. Bind stale text and surface variables to the badge and create variants for current, stale and unknown. Link Stations → North 07 → Handoff, then add an invalid submission and a visible saved result. A tool-agnostic equivalent is a set of linked HTML views or a paper storyboard.'],
        ['Handoff includes behaviour and evidence', 'Share a versioned frame link, token identities and supported modes. Dev Mode inspection can reveal spacing, variable references and component properties. Supply the required semantics, keyboard sequence, focus after errors, data contract, boundary states and acceptance IDs alongside it. Translate wrap and shrink intentions into CSS, use native HTML for interactions and verify actual behaviour against the handoff.'],
      ],
      practice: [['Review a prototype in which “Submit” always opens a success screen. What should you add before evaluating handoff recovery?', 'Add a missing-note path, retain the station, show an actionable field error and allow resubmission. Document simulated saving and use an implemented slice for real focus and announcement tests.']],
      check: ['Which evidence can a linked mock-up provide directly?', ['Screen-reader compatibility with every browser', 'A verified server retry contract', 'Whether participants can follow the candidate station-to-handoff path in the simulated task'], 2, 'A prototype can evaluate the flow it simulates. Production semantics and service behaviour need their own evidence.'],
    }),
  lesson('accessibility-wcag-audit', 'Accessible implementation and WCAG 2.2',
    'Audit semantics, contrast, target size, keyboard behaviour and status messages in an implemented slice.', {
      after: ['design-systems-tokens', 'wireframing-prototyping-figma'],
      outcome: 'Report individual WCAG criteria with reproducible evidence and scope.',
      minutes: 25, refs: ['UX-04', 'UX-05', 'UX-19', 'UX-27'],
      lab: 'accessibility', labPrompt: 'Compare the two palettes and target sizes. Open station details by keyboard, press Escape and check return focus. Then trigger a status update.',
      labModelNote: 'The contrast calculation uses opaque sRGB values. Native focus and the polite live region are real browser behaviours. Check announcements with the target assistive technology.',
      concepts: [
        ['Build on native semantics', 'WCAG 2.2 is a W3C Recommendation organised under perceivable, operable, understandable and robust. Level AA covers all Level A and AA criteria. WCAG 3.0 is a Working Draft. Use labels, headings, landmarks, links and buttons whose native semantics communicate structure and behaviour. ARIA can supply missing semantics or announce status. Keyboard input and focus still need to work.'],
        ['Read the refresh control and status markup', [
          'The lab includes a refresh control and an area for its response. Read the two elements before trying the keyboard path in the lab.',
          '',
          '```html',
          '<button type="button">Refresh view</button>',
          '<p role="status"></p>',
          '```',
          '',
          'The button’s inner text gives it a visible label and accessible name. The native button can receive focus and be activated with Enter or Space. The `type="button"` attribute keeps it from submitting a surrounding form. The empty paragraph is present before refresh. Its `role="status"` lets assistive technology announce a later update politely. The lab fills it with the refresh result after activation. Try the supplied lab in the browser with Tab and Enter. Inspecting the markup with developer tools and checking speech output with a screen reader are optional extensions.',
        ].join('\n')],
        ['Check the interaction in use', 'Tab through the task, activate controls and check that focus is visible (2.4.7), can leave each control (2.1.2) and is not entirely hidden by author-created content (2.4.11 AA). Modal dialogs should have a name, intentional initial focus, an Escape or close path and return focus. Check the actual keyboard path and screen-reader output on named browser/AT combinations. For 2.5.8, the minimum is 24 by 24 CSS px or an applicable exception such as spacing under the specified geometry. Focus Appearance 2.4.13 is AAA.'],
        ['Measure the contrast pair', 'Try the same task with the keyboard alone. Every needed control must be reachable, show focus and let the reader move on.\n\nFor opaque sRGB, normalise each channel to 0–1. Linearise $c$ as $c/12.92$ if $c\\le0.04045$, otherwise as $((c+0.055)/1.055)^{2.4}$. Relative luminance is $0.2126R+0.7152G+0.0722B$ from the linear components. Contrast is $(L_{lighter}+0.05)/(L_{darker}+0.05)$. In 1.4.3, normal text requires 4.5:1, and large text requires 3:1 (at least 18 pt or 14 pt bold by the definition). Under 1.4.11, visual information required to identify applicable controls, states and graphical objects needs 3:1 against adjacent colours, subject to exceptions. Evaluate unrounded results and rendered backgrounds.'],
        ['Record evidence at criterion level', 'For OpenSky, list page and state, version, viewport, input method, applicable criterion, observed result and a reproduction. Automated tests help check markup and some colour pairs. Manual interaction and assistive technology tests cover more behaviours, and inclusive user research helps find barriers outside the checked criteria. Conformance applies to full pages and complete processes subject to the standard’s requirements.'],
      ],
      practice: [
        ['What contrast finding should you record for normal text at #666666 on #222222, with a ratio of about 2.77:1?', 'The normal-text pair fails the contrast check in 1.4.3. Adjust the palette and retest that state.'],
        ['What finding applies if an author-created sticky panel completely obscures a keyboard-focused control?', 'Record a 2.4.11 focus-not-obscured failure. After adjusting the layout, retest keyboard operation through the whole task.'],
      ],
      check: ['A test tool finds no automatically detectable issues. What does that establish?', ['Every Level AA criterion passes', 'Keyboard and screen-reader use have been demonstrated', 'The tool found no failures within the scope of the checks it ran'], 2, 'Full conformance requires criterion-level evidence across the applicable pages, states and processes.'],
    }),
];
