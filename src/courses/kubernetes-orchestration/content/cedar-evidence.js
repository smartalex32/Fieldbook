import { cedarLessons, cedarPromotionEndpoints, cedarReleases, cedarRequest, cedarResponses, cedarRestore } from '../cedar.js';

const minutesBetween = (start, end) => (Date.parse(end) - Date.parse(start)) / 60_000;
const utcTime = timestamp => `${timestamp.slice(11, 16)} UTC`;
const restoreAge = minutesBetween(cedarRestore.point, cedarRestore.failure);
const verificationTime = minutesBetween(cedarRestore.failure, cedarRestore.verified);

export const cedarRestoreRecord = [
  `**Example index restore, ${cedarRestore.failure.slice(0, 10)}.** Times use Coordinated Universal Time (UTC). The reply uses Hypertext Transfer Protocol (HTTP). The independent local backup store holds the application-consistent snapshot \`${cedarRestore.snapshot}\` at **${utcTime(cedarRestore.point)}**. The index volume fails at **${utcTime(cedarRestore.failure)}**. The data custodian restores the snapshot into a separate volume and compares the recovered index manifest and known record with the approved copy. The recovery reader mounts the restored claim read-only and serves it through the local route.`,
  `At **${utcTime(cedarRestore.verified)}**, the recorded \`${cedarRequest.target}\` returns HTTP ${cedarResponses.approved.status}, record \`${cedarResponses.approved.record}\` and index \`${cedarResponses.approved.index}\`, matching the approved manifest. The verified recovery point is **${restoreAge} min** before failure, inside the **${cedarRestore.maxAgeMinutes} min** data-loss bound. The elapsed time to verification is **${verificationTime} min**. Accept the model’s restore point and record the elapsed time separately.`,
].join('\n\n');

export const cedarPacket = [
  `| Claim | Evidence | Result | Still untested |
| --- | --- | --- | --- |
| Room | East has 750 mCPU and 768 MiB free | First copy fits | Actual node conditions |
| Rollout | 12 steps, at least three available | v2 replaces v1 | Shutdown delays |
| Request | CED-42 on index-042 | One reply passes | Other readers |
| Release repair | Restart exposes v2 fault | Revert restores three | Other settings |
| Worker repair | West-R takes C | Three ready on v1 | Site access |
| Restore | Copy age ${restoreAge} min | Within ${cedarRestore.maxAgeMinutes} min | Other records |`,
  '**Example release records.** The application programming interface (API) accepts changes. The edge serves secure Hypertext Transfer Protocol (HTTPS) requests. Start with three available v1 readers and the external uplink disconnected. The Kubernetes API, local edge, registry, Git mirror and independent storage stay reachable inside the site. Replay each case from its stated baseline.',
  `**Release records.** The local approved mirror is \`git.example.test/cedar/site\`. Record the baseline \`${cedarReleases.baseline.revision}\` (v1), candidate \`${cedarReleases.release.revision}\` (v2), and reviewed revert \`${cedarReleases.revert.revision}\` (v1). The revert uses the same pinned image as the baseline.`,
  `- v1 and rollback use \`${cedarReleases.baseline.image}\`.\n- The v2 release uses \`${cedarReleases.release.image}\`.`,
  '**Configuration.** Deployment `cedar/cedar` runs three Pods at 500 mCPU and 512 MiB each. Service `cedar/cedar` selects `app=cedar` and sends port 80 to `http` on 8080. The local Ingress rule attaches `/catalogue` to that Service. The namespaced delivery identity can patch the named Deployment from reviewed Git. Site administrators configure the edge and storage separately. The catalogue mounts the `cedar-reader` Secret as read-only files and has no mounted API token. The monitor can read Deployment status without reading Secret data.',
  `**Ordinary rollout.** In the ${cedarLessons.scheduling}, East starts at 750 mCPU / 768 MiB free and West at 500 mCPU / 1,024 MiB. Before this update, a temporary maintenance Pod on West requests 250 mCPU and 256 MiB. West then has 250 mCPU and 768 MiB free, so only East fits the first surge copy. In the ${cedarLessons.rollout}, keep one physical spare slot, zero allowed unavailable and readiness on. After 12 advances the ledger shows three available v2 replicas and zero old replicas, with a floor of three throughout. Reset, turn readiness off and advance three times. The candidate is unready and the three v1 copies still meet the floor. Withhold promotion in that contrast.`,
  `**Promotion observation.** At the settled v2 checkpoint the ready EndpointSlice addresses are ${cedarPromotionEndpoints.map(endpoint => '\`' + endpoint.address + '\`').join(', ')}. The recorded \`${cedarRequest.target}\` reaches \`${cedarPromotionEndpoints.at(-1).address}\` and returns HTTP ${cedarResponses.approved.status}, record \`${cedarResponses.approved.record}\` and index \`${cedarResponses.approved.index}\`. The ordinary update meets the model’s availability and sampled request criteria.`,
  `**Release repair.** Start in the ${cedarLessons.recovery} after a healthy v2 rollout.

1. Choose **Failed readiness** and inspect the evidence. The v2-c log shows that a setting added in v2 fails when a reader restarts. The other two v2 readers have not restarted yet.
2. Try **Add capacity**. Two readers still serve. Extra room cannot fix the setting.
3. Apply **Revert template** after checking compatibility. Record the reviewed revision and digest. All three v1 readers are ready. The request stays untested until **Verify request**.`,
  `**Worker repair.** Start from v1 before maintenance.

1. Choose **Lost worker**. West takes two copies offline. After the usual five-minute wait, B moves to East. Two readers serve and only 250 mCPU and 256 MiB remain.
2. Inspect the evidence and try **Revert template**. C still needs 500 mCPU and 512 MiB.
3. Choose **Add capacity**. Clean West-R takes C and can reach the shared index. All three readers are ready. The v1 revision and digest stay unchanged.`,
  `**Request witness.** After each matched repair, select **Approved index** and choose **Verify request**. Capture the EndpointSlice snapshot, the responding Pod address and the response to \`${cedarRequest.target}\`. ${cedarRequest.route} The record and version must match \`${cedarRequest.record}\` and \`${cedarRequest.index}\`. Replay either repair with **Stale index** and withhold acceptance. HTTP 200 with \`${cedarResponses.stale.index}\` fails even when all three endpoints are ready. A single request samples one backend. At the site, check each replica’s loaded version as well as the normal edge path.`,
  cedarRestoreRecord,
  '**Optional storage and user namespace details.** Assume the 10 gibibyte (GiB) claim `cedar-index` requests `ReadOnlyMany` and is bound to a site-local Network File System (NFS) volume. East, West and the clean West-R replacement can mount the same export concurrently. Storage remains reachable independently of either worker. Pods use the default host user namespace for compatibility with this NFS mount. The reader’s volume mount sets `readOnly: true`, and the export is read-only for the workers. An authorised data custodian prepares the approved index outside the reader mount.',
  '**Site checks.** During a controlled disconnect, record clean-worker pulls of both digests from the authenticated local registry, the actual mounts and file permissions from each eligible worker, and edge resolution, trust and routing. Exercise the backup capture and timed restore, verify the recovered content, and check local time, identity and the separate control-plane recovery procedure. Use site observations to sign off on release and recovery.',
].join('\n\n');
