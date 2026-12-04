# Initial learning paths

After applying the platform migrations, run `npm run catalog:index` and `node server/cli/seed-paths.ts` with `DATABASE_URL` or `DATABASE_URL_FILE` set for the target deployment. Each missing seed starts published. Keep each `seedKey` stable so a rerun preserves curator edits and archival. An existing path that uses a seed's slug also takes precedence.

| Path | Sequence rationale |
| --- | --- |
| Software Architecture and Distributed Systems | Start with component boundaries and architectural tradeoffs. Add transport behavior and database transactions before studying replication, coordination and distributed failure. |
| Radar and Sensor Systems | Review transforms and uncertainty, then practice sampling and filtering. Study what a radar measures before examining its RF front end. Use those measurements and their uncertainties in estimation and fusion. |
| Modeling and Scientific Computing | Build and check models before choosing solvers. Learn concurrency and parallel execution before studying distributed memory, performance and reproducibility in HPC. |
| Infrastructure and Security | Start with network traffic and operating-system resources. Apply defensive concepts to those systems, then package applications and use pipeline controls to deliver them. |
| Applied Machine Learning | Prepare with linear algebra, calculus, probability and validation before tackling model training, evaluation and deployment. |

The sequences are suggested study orders. Catalog preparation links include optional references in both directions, such as Radar and RF, so the paths use the ordering that best serves each learning goal.
