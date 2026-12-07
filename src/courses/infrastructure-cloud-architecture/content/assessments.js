import { question } from './lesson.js';

function review(id, title, ...items) {
  return {
    id: id + '-review',
    title,
    questions: items.map(([itemId, ...fields]) => question(itemId, ...fields)),
  };
}

export const assessments = {
  'host-and-site': review('host-and-site', 'Review hosts and facilities',
    ['survivor', 'virtualisation-and-placement', 'Two 64 GB hosts reserve 8 GB each for their platform. The protected VMs need 52 GB total. Which placement meets the stated memory limit after one host fails?',
      ['Spread VMs so each host uses 60 GB of guest memory', 'Reserve 52 GB of guest memory on either surviving host and verify the other resources', 'Count both hosts’ memory after one fails'], 1, 'One host has 56 GB available for guests. Capacity for the other dependencies also has to survive.'],
    ['facility-path', 'data-centre-dependencies', 'The two hosts use independent rack feeds but share a single cooling system. What could prevent the proposed one-host recovery?',
      ['The common cooling failure could make both hosts unusable', 'The virtual machines use virtual interfaces', 'Peak VM memory is 52 GB'], 0, 'The hosts can still share a facility failure despite the separate rack feeds.'],
  ),
  'data-infrastructure': review('data-infrastructure', 'Review data infrastructure',
    ['archive-shape', 'storage-interfaces', 'Completed tile data is immutable and addressed by dataset version and tile key. What pairing suits a bulk archive with independently tested recovery?',
      ['Shared raw block access for every client and no retained copies', 'A cache with expiry and no origin', 'Object storage for the serving interface and an independent versioned recovery copy'], 2, 'The key-addressed interface fits the consumer and the copy supports recovery from live-data loss.'],
    ['path-limit', 'storage-performance', 'A network file store transfers 25 kB per operation and completes 4,000 operations/s before another limit. What is its byte rate?',
      ['10 MB/s', '100 MB/s', '1,000 MB/s'], 1, 'The product is 100,000 kB/s, or 100 MB/s using decimal units.'],
  ),
  'service-and-traffic': review('service-and-traffic', 'Review cloud services and traffic',
    ['same-scope', 'regions-zones', 'A managed platform places workers in two zones but the only key service endpoint is zonal. What is the next architectural check?',
      ['Verify the key path during zone loss and whether an independent approved endpoint is available', 'Treat all managed dependencies as global', 'Migrate the runtime first and leave the key dependency untested'], 0, 'The service boundary and compute spread leave the key path as a separate dependency.'],
    ['two-authorisations', 'delivery-and-identity', 'The load balancer reaches the application after a route fix. Reading an object still fails with a permission denial. Which check follows?',
      ['Change the public DNS record immediately', 'Verify the application principal, its object permission and any resource policy', 'Scale up frontend workers'], 1, 'A reachable application can still be denied at the archive’s authorisation boundary.'],
  ),
  'deploy-and-scale': review('deploy-and-scale', 'Review deployment and scaling',
    ['ready-vs-target', 'elastic-compute', 'Arrival rises to 150 jobs/s. Two ready workers each serve 50 jobs/s for the 20 s before replacements are ready. How many jobs queue under the simplified model?',
      ['50 jobs', '3,000 jobs', '1,000 jobs'], 2, 'The initial deficit is 50 jobs/s for 20 s.'],
    ['rebuild', 'delivery-environments', 'Staging passed with a specific image digest. Which production cutover keeps evidence and capacity aligned?',
      ['Promote that digest, confirm compatible state and measure ready capacity before retiring old workers', 'Rebuild a mutable tag and remove old workers immediately', 'Apply the infrastructure plan and infer application readiness from success'], 0, 'Inspect the planned change, verify the same artifact, and check capacity and correctness on the new deployment.'],
  ),
  'reliable-operation': review('reliable-operation', 'Review reliable operation',
    ['pool-shortfall', 'ha-and-failure-domains', 'Of three pools at 40 requests/s each, one fails during 90 requests/s of demand. What should monitoring expose?',
      ['At least a 10 requests/s deficit if demand stays unchanged and there is no alternate capacity', '30 requests/s spare because normal capacity is 120 requests/s', 'No deficit because two pools survive'], 0, 'Surviving capacity is 80 requests/s. Track actual outcomes and queue growth during the disruption.'],
    ['freshness', 'recovery-objectives', 'Operations verifies a fresh application path 65 minutes after loss using data from 40 minutes before loss. RTO is 90 minutes and RPO is 30 minutes. How does the drill score?',
      ['Both pass', 'RTO passes and RPO misses', 'RPO passes and RTO misses'], 1, '65 minutes meets the time objective. Data 40 minutes old exceeds the point objective.'],
  ),
  'location-and-economics': review('location-and-economics', 'Review location and economics',
    ['latency-ledger', 'specialised-compute', 'A cloud GPU takes 12 min after transferring 120 GB of derived data at 0.8 Gbit/s. A local worker completes in 25 min. Which meets a 30 min deadline under these simplified estimates?',
      ['Both', 'Cloud only', 'Local only'], 2, 'Cloud transfer takes 1,200 s or 20 min. Including execution, the cloud option takes 32 min before other overhead.'],
    ['derivatives', 'restricted-and-hybrid', 'The local scheduler passes only derived inputs to burst workers, but logs contain unapproved raw values. What change makes the cost comparison relevant to a feasible hybrid design?',
      ['Eliminate or retain those raw log fields inside the approved perimeter and verify the export', 'Add a second remote log copy', 'Choose a lower price region and keep the data flow the same'], 0, 'Treat logs as data with location requirements and screen placement before optimising cost.'],
  ),
  'architecture-study': review('architecture-study', 'Review the Alder Basin decision',
    ['offline-peak', 'architecture-decision', 'Full peak service becomes mandatory while the WAN is down. How many of the required 12 slots can the existing local hybrid site provide?',
      ['4 slots', '8 slots', '12 slots'], 1, 'The site can sustain eight slots. WAN loss removes the cloud slots, so four peak slots are missing.'],
    ['cost-tie', 'architecture-decision', 'At 60 h of burst, hybrid costs 2,156 cr with 2,000 GB of charged transfer. With the same 0.08 cr/GB rate, how much additional transfer ties the 2,500 cr owned candidate?',
      ['2,000 GB', '6,300 GB', '4,300 GB'], 2, 'Divide the 344 cr difference by 0.08 cr/GB. Total transfer at the tie is 6,300 GB.'],
  ),
};

export const capstone = {
  id: 'alder-basin-deployment',
  title: 'Design Alder Basin’s deployment and recovery',
  description: 'Compare three deployment choices against capacity, residency and recovery requirements.',
  task: `Alder Basin must process restricted raw observations locally using four continuously reserved slots. Storms add eight independent derived-tile slots for up to 60 h per 720 h study period. The main site has eight slots today. Only two approved observatory sites may process or hold raw data, including logs and backups. Ingestion must continue locally during a wide-area link outage, while tile work may wait. For a primary site loss, the ingestion recovery time objective is 90 min and the recovery point objective is 30 min.

Compare an expanded 12-slot owned site, an all-public-cloud design, and an eight-slot owned site with four rented burst slots. Hybrid puts four tile slots on premises and four in the cloud. Assume 2,500 fictional credits per period for the owned expansion and 1,800 for the hybrid's owned sites. Each includes an approved recovery site with capacity for four ingestion slots and an independent copy of raw data. Cloud-only fixed services cost 240 credits and hybrid fixed cloud services cost 100 credits. Rented slots cost 0.40 credits per slot-h. Both cloud options assume the same 2,000 GB billable shared tile bundle at 0.08 credits per GB. If a design stages smaller bundles, recalculate its billable transfer. Treat each slot as equivalent in this fixture.

For the site-loss screen, restore 120 GB at 1.2 Gbit/s sustained, with 45 min fixed work including detection and verification. The copy interval is 20 min and a copy can take 5 min to become usable. Repeat the screen at 0.2 Gbit/s. Separately, assume raw input arrives at 4 MB/min during a 180 min WAN interruption. Specify the behaviour if the burst workers fail to launch or transfer cannot complete in time.

| Candidate | Raw placement and peak capacity | Recovery and WAN behaviour | Monthly total |
| --- | --- | --- | --- |
| Expanded owned | Fill in | Fill in | Fill in |
| Cloud only | Fill in | Fill in | Fill in |
| Hybrid | Fill in | Fill in | Fill in |

Submit a labelled topology with trust and failure boundaries, the filled ledger with units and calculations, a recommendation and a rehearsal plan. State what would reverse your decision.`,
  criteria: [
    'Trace all raw data, logs and backups to approved sites. Show the permitted derived path, identities, placement and each shared dependency. Flag the all-cloud placement conflict.',
    'Check all three candidates at 4-slot baseline and 12-slot peak. During WAN loss protect the four local ingestion slots, keep four tile slots local under hybrid, and show how remaining tile work waits. Budget at least 720 MB for the specified raw buffer before overhead.',
    'Show separate time and data-age estimates. Demonstrate 58.33 min and 25 min at the default restore setting and 125 min at the slower link. Define a timed restore drill with a known correct result and a missing-link case.',
    'Reconcile 2,500, 1,744 and 2,156 credits under the given inputs. Recommend a feasible candidate, show at least one reversal threshold, and list the quota, data movement and throughput evidence still needed.',
  ],
  questions: [
    question('placement', 'restricted-and-hybrid', 'Which workload may run on public cloud workers under the stated policy?',
      ['Raw ingestion and all raw backups', 'Only the approved derived tile workload', 'All workloads with a private IP address'], 1, 'Connectivity and device selection do not change the approved location of raw records.'),
    question('restore', 'recovery-objectives', 'What fails the recovery screen when the restore link drops to 0.2 Gbit/s and backups are unchanged?',
      ['Only the time objective', 'Only the point objective', 'Both objectives'], 0, '125 min exceeds 90 min while the usable copy age is still at most 25 min under the model.'),
    question('disconnection', 'architecture-decision', 'What is a credible hybrid response to a WAN outage?',
      ['Continue dispatching and mark unverified jobs complete', 'Move raw observations to an unapproved cloud endpoint', 'Continue local raw processing, bound waiting work and reconcile permitted exports after recovery'], 2,
      'This keeps mandatory ingestion within the approved boundary and makes delayed tile work explicit.'),
  ],
};
