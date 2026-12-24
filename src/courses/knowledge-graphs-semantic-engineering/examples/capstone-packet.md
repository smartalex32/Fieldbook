## Station evidence packet v1

All records are synthetic. Use the station’s local calendar and the end of each named day. The evidence query files represent the current graph at the end of 10 May 2026. Keep the historical passages below in a separate ledger when you replay 6 May.

### Report versions for the same test

| Passage key | Test date | Recorded date | Supersedes | Transcribed passage |
| --- | --- | --- | --- | --- |
| Report17-v1#flow | 3 May 2026 | 4 May 2026 | — | Test17 on Pump17 measured 0.41 L/s at 12.0 V with a clean filter. |
| Report17#flow (passage B below) | 3 May 2026 | 10 May 2026 | Report17-v1#flow | Corrected measurement for Test17 on Pump17. Use passage B below. |

Select the report available by the audit cutoff, applying a supersession only after it was recorded. The correction replaces the earlier flow value for the same test and condition. Both passages remain in the archive.

### Equipment, inspection and identity

The test register ties Test17’s equipment tag to Pump17. Inspection INS-17-v1#serial recorded on 5 May 2026 reads “Equipment tag Pump17. Maker Northline. Serial P-017 read from the plate.” Use that inspection as the source for `serial-repair.ttl`. The release export initially omitted the serial.

| Retained source key | Recorded date | Submitted name | Station | Maker and model | Serial |
| --- | --- | --- | --- | --- | --- |
| IMPORT-17 | 5 May 2026 | Main loop pump | North Station | Northline CP-4 | P-017 |
| REG-A | 5 May 2026 | Main loop pump | North Station | Northline CP-4 | Missing |
| REG-B | 5 May 2026 | Main loop pump | North Station | Northline CP-4 | Missing |
| REG-B-CHECK | 7 May 2026 | Main loop pump | North Station | Northline CP-4 | P-022 verified for REG-B |

Compare IMPORT-17 against REG-A and REG-B as possible links for an additional maintenance import. Northline assigns one unique serial per pump within its maker register. Both candidates initially score 0.90 under the lesson’s weighted policy with threshold 0.80. The verified REG-B check supplies a conflict from 7 May. Keep the raw records and date the decisions. The core Test17 equipment tag already points to Pump17 and does not depend on either tentative maintenance link.

### Current retrieval pool at the end of 10 May 2026

Question: “Did the pump reach the minimum flow required by R-17?” The requirement concerns Pump17. Use the four passages below, the lexical counts and the stipulated current test-evidence link from A to B. The graph method seeds with A, the closest passage to query vector (1, 0), then follows the link to B. A lexical count is the number of different question words that also stand in the passage. It leaves out small words such as “the” and does not match “pump” with “Pump17”. Use cutoff two for all methods. The earlier Test17 report stays available for the historical audit outside this current retrieval pool.
