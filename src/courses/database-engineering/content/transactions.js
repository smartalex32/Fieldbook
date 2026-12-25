import { code, lesson, reference as ref } from './lesson.js';
import { writeSkewFixture } from './sql.js';

export const transactions = [
  lesson({
    id: 'db-acid-isolation-anomalies',
    title: 'Transactions and isolation anomalies',
    summary: 'Follow two overlapping updates and find out how both can pass a check that should keep a station reporting.',
    outcome: 'Distinguish lost update and write skew and predict the result of the coverage schedule.',
    minutes: 22,
    prerequisites: ['db-sql-joins-aggregates'],
    lab: 'lab-db-03',
    labPrompt: 'Press Next step until both operators have committed, and watch the two lamps. Then choose Serializable and compare the final number of reporting stations.',
    labModelNote: 'The steps always run in the same order here, so that both cases can be compared.',
    intuition: 'Two flatmates each look into the fridge, see no milk and buy some. Both decided sensibly, and now there is too much milk. If each sees two bottles and takes one away, there may be none. The trouble comes from acting on a view that is no longer true.\n\nTwo station operators want to pause reporting. Each sees two reporting stations, and each switches off a different one. Their steps can overlap even if each operator follows the procedure correctly.\n\n**Optional concurrency refresher.** Trace a smaller shared-state example in [Data races, deadlock and liveness](#course/concurrency-parallel-programming/conc-races-deadlocks-liveness). The station example applies the same idea of interleaving steps to transactions over database rows.',
    conceptFigures: {
      'Bundle a change and name its invariant': 'all-or-nothing',
      'Name the observation or conflict': ['read-anomalies', 'lost-update', 'write-skew'],
      'Read the engine’s guarantee': 'two-reads',
    },
    concepts: [
      ['Bundle a change and name its invariant', 'A transaction groups several statements so that they count as one change. An invariant is a rule that must always hold, such as “at least one station reports”.\n\nACID stands for atomicity, consistency, isolation and durability. Atomicity means either all changes take effect or none do. Consistency means a valid state remains valid when correctly implemented transactions preserve the intended invariants.\n\nIsolation controls interactions with concurrent work. Durability covers committed changes under the configured failure assumptions.\n\nA transaction cannot enforce an unstated rule.'],
      ['Name the observation or conflict', 'A dirty read sees uncommitted changes.\n\nA non-repeatable read sees a previously read row change after another commit.\n\nA phantom changes the set of rows matching a predicate.\n\nA lost update can occur when two clients read one counter then overwrite it from an old value. An atomic increment avoids this read–modify–write race for the simple counter.\n\nWrite skew affects a rule over multiple rows, with writers updating disjoint rows after reading overlapping facts.'],
      ['Read the engine’s guarantee', 'PostgreSQL Read Uncommitted behaves as Read Committed, which normally reads a new committed snapshot for each statement.\n\nRepeatable Read holds a snapshot across statements, prevents phantoms and still permits this write skew. A snapshot is the set of data versions visible at a point in transaction execution.\n\nSerializable guarantees the effect of a serial order for transactions that commit. One participant may have to retry.'],
    ],
    example: ['Reproduce coverage write skew in a scratch PostgreSQL database', 'Create the fixture once. In each of two sessions start a Repeatable Read transaction and run the count before either session updates. Both see 2. Run the guarded update for A in session 1 and B in session 2, then commit both. Count reporting stations from a new transaction and read 0. Reset both rows to TRUE. Repeat at SERIALIZABLE. One transaction should fail with SQLSTATE 40001 at a statement or commit. If you retry it, run the whole block again with a fresh snapshot at SERIALIZABLE. The guard sees the lone remaining reporting station and the UPDATE affects zero rows. The final count is 1.' + code('sql', writeSkewFixture) + code('sql', `
BEGIN ISOLATION LEVEL REPEATABLE READ;
SELECT COUNT(*) FROM station_coverage WHERE reporting;
-- After both reads, use 'A' in session 1 and 'B' in session 2.
UPDATE station_coverage
SET reporting = FALSE
WHERE station_id = 'A' AND reporting
  AND (SELECT COUNT(*) FROM station_coverage WHERE reporting) > 1;
COMMIT;`)],
    practice: ['Both operators wrote different rows. Why can row-level write conflict detection miss the problem?', 'Neither row is written by both transactions. The conflict is the shared coverage rule. Each read depended on the row changed by the other transaction. Any serial order would make the second operator see only one reporting station.'],
    check: ['Which choice protects this two-transaction PostgreSQL schedule when both enforce the same rule and retry correctly?', ['Read Committed with a separate count and update', 'Repeatable Read with a separate count and update', 'Serializable with a whole-transaction retry'], 2, 'Serializable rejects a conflicting schedule when both commits would have no valid serial order.'],
    sources: [ref('DB-06', 'Transaction Isolation', 'transaction-iso.html'), ref('DB-09', 'Snapshot isolation and write skew')],
  }),
  lesson({
    id: 'db-mvcc-locking-ssi',
    title: 'Row versions, locks and transaction retries',
    summary: 'Decide when a transaction can read a stable copy and retry on conflict, and when to make writers take turns.',
    outcome: 'Explain a visibility decision and outline a safe retry or locking strategy.',
    minutes: 20,
    prerequisites: ['db-acid-isolation-anomalies', 'db-storage-pages-btrees-lsm'],
    figureAfter: 'A snapshot selects visible versions',
    lab: 'lab-db-03',
    labOptions: { initialMode: 'serializable' },
    labPrompt: 'The lab opens in Serializable mode. Step past the rejected commit. Follow what the retry reads, and why one station keeps reporting.',
    labModelNote: 'The lab shows one rejection and one retry. It does not show how PostgreSQL detects the conflict.',
    intuition: 'A timetable is being changed while you read it. If the printer hangs the new one beside the old one, you can finish reading undisturbed. If two people want to change the same line, one of them has to wait. Databases use both methods.',
    conceptFigures: {
      'Locks protect conflicts and can deadlock': ['deadlock-cycle', 'guard-row'],
      'Resolve a dependency or retry the decision': 'retry-whole',
    },
    concepts: [
      ['A snapshot selects visible versions', 'Multiversion concurrency control (MVCC) keeps older copies of rows for readers that are still entitled to see them. A writer can make a new copy while a report reads the version visible when its snapshot began.\n\nA PostgreSQL UPDATE creates a new tuple version. System column xmin identifies the inserting transaction for a tuple version. xmax can encode a deleting or locking transaction, and visibility also depends on commit state and the reader’s snapshot. So comparing two transaction numbers does not tell you which version a reader sees.'],
      ['Locks protect conflicts and can deadlock', 'A lock reserves something so that others must wait. Under two-phase locking a transaction first only takes locks and later only releases them. Strict variants keep the locks for writing until the transaction ends.\n\nPostgreSQL combines version visibility with locks on writes and can explicitly lock rows with SELECT FOR UPDATE.\n\nLock a common region guard row before reading the coverage count at Read Committed, with all participants following the protocol. If there are several guard rows, lock them in the same order everywhere.\n\nA deadlock occurs when waiting forms a cycle, and the engine aborts a participant.\n\nRow locks on existing rows do not automatically protect future rows matching a predicate.'],
      ['Resolve a dependency or retry the decision', 'PostgreSQL Serializable Snapshot Isolation (SSI) tracks read–write dependencies and can abort a transaction when a dangerous pattern threatens serializability. Its predicate locks track these dependencies rather than blocking ordinary writes.\n\nOn serialization failure (40001), roll back and retry the whole decision with a fresh snapshot. Wait a little longer before each new try and set a limit on the number of tries.\n\nDo not send mail or call another service before the commit has succeeded, because a rollback cannot undo that. If the connection breaks and you do not know the outcome, an idempotency key helps. It is a unique name for the request, stored with the result, so that a repeat is recognised.'],
    ],
    example: ['Retry a pause request from the start', 'In the coverage scenario a retry reads 1, so the service declines the pause. Repeating only the UPDATE would reuse an obsolete decision. For downstream notification, insert a uniquely keyed delivery record in the same commit as the state change, then publish from that record through a process that tolerates repeat delivery.'],
    practice: ['Session 1 locks A then waits for B. Session 2 locks B then waits for A. What ordering prevents this cycle?', 'Acquire station locks in station_id order in both sessions. The second session can wait for A before acquiring B, so the first session can finish. Keep the wait and retry paths even with a consistent ordering convention.'],
    check: ['What should retry after 40001?', ['Only the failed statement', 'The transaction including the reads and decision', 'Only COMMIT'], 1, 'The prior snapshot and derived decision are no longer valid for the retry.'],
    sources: [ref('DB-04', 'lectures 18 and 20, Two-Phase Locking and MVCC'), ref('DB-06', 'Explicit Locking', 'explicit-locking.html'), ref('DB-06', 'System Columns', 'ddl-system-columns.html'), ref('DB-06', 'Serialization Failure Handling', 'mvcc-serialization-failure-handling.html')],
  }),
  lesson({
    id: 'db-wal-crash-recovery',
    title: 'Write-ahead logging and crash recovery',
    summary: 'Follow an update from a durable log entry to the stored page and see how it returns after a crash.',
    outcome: 'Identify which changes must survive a crash and separate log flush from page write.',
    minutes: 18,
    prerequisites: ['db-storage-pages-btrees-lsm', 'db-acid-isolation-anomalies'],
    figureAfter: 'The log becomes durable before the dependent page',
    intuition: 'A shopkeeper notes every sale on a paper roll at once and updates the big ledger in the evening. If the ledger is a few hours old when the lights go out, the roll shows what is missing. The roll must be written before the customer is told “done”.\n\nAn event commits while the page it changes is still in memory. A sudden restart must be able to restore the event.',
    conceptFigures: {
      'Redo restores changes and visibility rules govern what survives': 'redo-after-crash',
      'Separate failure scenarios': 'three-failures',
    },
    lab: 'lab-db-07',
    labPrompt: 'The lab opens just after the log was flushed for T1. Cut the power and read what comes back. Then move to the fourth moment, where T2 has only changed memory. Finally, go back to the second moment and tell T1 before its flush.',
    labModelNote: 'Compare what the clients were told with what the restart finds. A lost change is acceptable only if nobody was told that it was saved.',
    concepts: [
      ['The log becomes durable before the dependent page', 'Write-ahead logging (WAL) records changes before their data pages can reach durable storage.\n\nWith normal synchronous durable commit in PostgreSQL, the relevant log must be flushed before success is acknowledged.\n\nA dirty page is a changed cached page. It can lag the commit because restart can redo changes from WAL.\n\nA checkpoint bounds the usual restart work by establishing a recovery position. A storage device must honour flush requests for the promised durability.'],
      ['Redo restores changes and visibility rules govern what survives', 'The teaching algorithm ARIES (Algorithms for Recovery and Isolation Exploiting Semantics) analyses log and checkpoint information, repeats history using redo, then undoes loser transactions.\n\nPostgreSQL also replays physical changes, but does not run a general ARIES row-undo phase. Transaction commit state and multiversion visibility keep uncommitted row versions invisible.\n\nSQLite rollback journalling saves original pages before modifying the database file. In SQLite WAL mode, readers can use a committed WAL prefix and checkpoints propagate changed pages back into the main file.'],
      ['Separate failure scenarios', 'Crash recovery uses the local database and its log.\n\nLoss of the host or storage calls for a copy in a separate failure domain.\n\nA logical mistake that committed can be replayed faithfully by crash recovery and replication. Recovery to a point before it requires separate recovery history.'],
    ],
    example: ['Follow two interleaved writes', 'Update T1 at log position 20 and commit it durably at 30. T2 changes a page at 40 but has no durable commit when power fails. On restart with a valid WAL stream, T1 remains visible even if its page was never written. T2 remains invisible. In an ARIES-style design that may involve physical undo. PostgreSQL uses transaction state and cleanup of unneeded row versions.'],
    practice: ['A client timed out after sending COMMIT just before the server crashed. Does timeout establish that the reading was lost?', 'The commit could have been flushed even if the client never got its acknowledgement. Reconnect and check the stable event identity before retrying the insert.'],
    check: ['Why can a successful commit precede the table-page write?', ['The relevant commit and change records are already durable in the log', 'A checkpoint copies all table rows after each commit', 'Uncommitted pages are always kept off disk'], 0, 'The engine can redo a durable change on restart even while its data page lags.'],
    sources: [ref('DB-04', 'lectures 21–22, Logging and Recovery'), ref('DB-06', 'Write-Ahead Logging', 'wal-intro.html'), ref('DB-07', 'WAL operation', 'wal.html')],
  }),
];
