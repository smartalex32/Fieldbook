# Batch 12 visual and lab design

Codex/Sol carries design and curriculum architecture for this batch while the existing Gemini and Claude workstreams are quota-limited. The course worktrees can adapt the interface to their instructional models. Record each adaptation and its verification in the course plan. Keep the persistent visual contract established for Batch 11. [Visual tokens and accessibility](../batch-11/visual-design.md#1-shared-visual-token-and-accessibility-contract-all-5-courses)

## Shared interaction decisions

- Use `StaticFigure` in the lesson that first needs the relationship. Use existing `LabCard` and PlotKit controls, metrics, legends and axes. Keep numerical models in pure course-owned modules and renderers lazy. Key labels, units and decision states stay visible without relying on color. Where a chart omits values, expose the underlying ledger, event trace or decision table in a disclosure with readable column headings.
- Put the task and initial conditions before the inputs. Show the outcome and then the supporting trace. Distinguish simulated time and state from observations, assumptions and intended production behavior. Use text and line styles to distinguish an observed path, a forecast and a rejected option. Use normal theme text for chart labels and reserve the lower-contrast chart tokens for graphical marks.
- Use native keyboard-operable inputs and deterministic stepping. Keep reset, selection changes and state transitions usable with touch and reduced motion. Review scrolled focus against the sticky headers, and exercise 320 px, 1,280 px, enlarged text and both themes. A dense table or topology can use a named keyboard-scrollable region, with the page width staying within the viewport.
- Start each lab from a named, original synthetic case. Explain model assumptions beside the experiment. Include an independent numerical witness or a trace with an expected interpretation. Select control limits deliberately. Open disclosures and check that boundary, missing and indeterminate results stay legible outside the chart.

## Kubernetes & Orchestration

A control-plane figure traces desired-state submission, persistence, observation and action as distinct paths. Show identity, networking and storage boundaries where they matter, using a caption to describe the request path. A cluster topology view keeps each node's allocatable resources and each Pod's requests visible. Scheduling should expose why a node was excluded and why a pending Pod stays pending. The scheduler uses requests in the teaching model and the runtime workload plot can show separate observed usage.

Use a stepper for reconciliation, rolling deployment and recovery. Show desired, available and unavailable replicas, last event and relevant constraints at every step. Have a genuine condition that blocks movement, such as insufficient capacity or a Pod failing readiness. Display the chosen control-plane and failure simplifications. Demonstrations run on synthetic state in the browser and use defensive configuration and recovery examples.

## Software Modernization

Place before and after dependency diagrams side by side at desktop widths and stack them in the same reading order on mobile. Annotate an ownership or compatibility boundary at the interface that moves. A migration lab should make traffic routing, contract overlap, verification, rollback and retirement criteria observable. Display compatibility or divergence in a table next to the selected migration phase.

Use Java and JavaScript/TypeScript cases with stable, synthetic business behavior. Treat feature flags, dual writes and reads, format migration, and contract revisions as separate mechanisms with their own risks. Show at least one case in which a failed comparison stops promotion and preserves the earlier path.

## Engineering Economics

Use a labelled cash-flow timeline, signed arrows and a beginning-versus-end timing witness. Show year-zero cost above or below zero according to the documented sign convention and expose the underlying ledger. A lifecycle comparison should show present-value cost, equivalent annual cost, and the terminal credit under the same horizon and price basis.

For sensitivity, plot the decision margin around zero and make the switching point visible in both the chart and table. Use discrete labelled scenarios where probabilities are unknown. Give users a cash-flow example with two IRR roots and a present-value profile that demonstrates why a single reported percentage may be misleading. Include a replacement decision with a defender's opportunity cost and operating cost trend.

## Risk Management & Decision Analysis

In a decision tree, use a word or symbol to distinguish decisions, chance branches and terminal consequences. Read out branch probabilities and the rolled-back value next to the node. Provide an expanded leaf table with the complete paths and probabilities. Expose assumed dependence and compare it with an independence baseline when it changes the result.

For trade studies, show raw criteria and normalized values with the weight sum. Move a weight and display where the ranking changes. For uncertainty sampling, use a bounded deterministic seed and a separate distribution chart and summary of central tendency and spread. Retain a deterministic fault-tree or FMEA witness in which a shared contributor makes a simple multiplication invalid.

## Root Cause Analysis

Separate timestamped observation, inferred sequence and causal hypothesis in the incident view. For event timelines, display both the reported time and known clock uncertainty when they matter. Label causally unverified links differently from evidence-backed ones, and provide a screen-reader-readable evidence table with test results and alternative explanations.

Use a diagnosis case that changes after a discriminator is applied. Make verification observable by comparing a corrective action with a baseline and monitoring window. Avoid declaring a unique root cause merely because a chain or diagram reaches its last box. Case evidence uses synthetic software, numerical and service records.
