import { cedarLessons } from '../cedar.js';

function check(id, lessonId, prompt, choices, correct, explanation) {
  return { id, lessonId, prompt, choices, correct, explanation };
}

export const openingCheck = {
  id: 'api-object-check',
  title: 'Check an object against its destination',
  questions: [
    check('namespace-and-context', 'read-api-objects',
      'The current context points to lab-east and the manifest names namespace cedar. Where does the request go?',
      ['The lab-east cluster, namespace cedar', 'The lab-east cluster, namespace default', 'The cedar cluster, namespace lab-east'],
      0, 'Context selects the target cluster. The manifest supplies the namespace in that cluster.'),
    check('object-matching', 'read-api-objects',
      'A selector requires app=cedar and tier=web. Which Pod matches?',
      ['app=cedar and tier=index', 'app=cedar and tier=web', 'app=map and tier=web'],
      1, 'Both conditions in this selector must hold.'),
    check('live-evidence', 'read-api-objects',
      'Which record can report that a submitted object is now ready?',
      ['The source file that names the object', 'The request that proposed the object', 'The latest observed status of the object'],
      2, 'Status reports controller observations. A manifest and write request each carry intended information.'),
  ],
};

export const assessments = {
  'desired-state': {
    id: 'check-desired-state', title: 'Review desired state and workloads',
    questions: [
      check('observe-binding', 'trace-control-plane', 'Which action records the selected worker for a new Pod?',
        ['Kubelet starts the process.', 'The scheduler records a binding.', 'The API client sets a Service port.'],
        1, 'Scheduling selects the worker and records the association through the API. Kubelet acts after it observes the assignment.'),
      check('repeat-comparison', 'reconcile-replicas', 'Three replicas are desired, two are ready and one is newly assigned. What is the next useful observation?',
        ['Whether a third Pod object exists', 'The identity of a new replica target', 'The startup state of the assigned Pod'],
        2, 'All three Pod objects exist. The assigned Pod still needs to start and pass readiness before all three are available.'),
      check('nightly-completion', 'choose-workload', 'Which controller creates a Job for an index rebuild every night?',
        ['CronJob', 'DaemonSet', 'Deployment'],
        0, 'CronJob makes Jobs according to a schedule. Each Job manages completing its work.'),
    ],
  },
  'placement-and-change': {
    id: 'check-placement-and-change', title: 'Review placement, surge and scaling',
    questions: [
      check('fit-one-node', 'schedule-a-pod', 'East has 800 mCPU and 256 MiB free. West has 400 mCPU and 1,024 MiB free. Where can a 500 mCPU, 512 MiB Pod fit?',
        ['East only', 'Neither node', 'West only'],
        1, 'East lacks memory by 256 MiB. West lacks CPU by 100 mCPU. Headroom must satisfy both requests on the same node.'),
      check('round-surge', 'roll-a-deployment', 'A Deployment targets three replicas with 25% surge. How many extra replicas does its surge budget allow?',
        ['Zero replicas', 'Two replicas', 'One replica'],
        2, 'Three × 25% = 0.75, which rounds up to one replica for surge.'),
      check('recommend-scale', 'scale-work-and-nodes', 'Three reporting Pods request equal amounts of CPU and average 80% utilisation. The target is 60%. What is the basic replica recommendation before other checks?',
        ['Four replicas', 'Three replicas', 'Five replicas'],
        0, 'Three × 80% ÷ 60% = 4. The ceiling leaves it at four replicas.'),
    ],
  },
  'access-and-data': {
    id: 'check-access-and-data', title: 'Review names, routes and storage',
    questions: [
      check('name-and-readiness', 'follow-a-service', 'DNS succeeds and two matching endpoint addresses are listed, both unready. Which check explains why ordinary Service forwarding has no backend?',
        ['Cluster DNS name resolution', 'Endpoint readiness filtering', 'Service selector matching'],
        1, 'The Service selector matched both Pods and DNS resolved. Neither endpoint qualifies as ready for forwarding.'),
      check('choose-route-owner', 'route-external-requests', 'What turns a stored Ingress rule into the configured edge proxy path?',
        ['An Ingress controller', 'The container runtime', 'A Pod readiness probe'],
        0, 'The controller implements accepted Ingress rules in the data plane.'),
      check('respect-volume-location', 'bind-persistent-data', 'A Pod must run in west and its bound volume attaches only in east. What explains the blocked placement?',
        ['The claim asks for excess capacity.', 'The Service selects the wrong port.', 'The required node and volume locations conflict.'],
        2, 'An otherwise matching bound claim still constrains location. The Pod and its volume must share a feasible topology.'),
    ],
  },
  'defensive-boundaries': {
    id: 'check-defensive-boundaries', revision: 2, title: 'Review credentials, identity and isolation',
    questions: [
      check('refresh-credential', 'deliver-settings-and-secrets', 'A Pod reads its Secret by environment variable. What is needed to pick up a changed value?',
        ['Restart or replace each affected container or Pod.', 'Wait for the existing variable to refresh.', 'Restart the Service with its current port.'],
        0, 'Kubernetes injects the Secret-backed environment at container startup. A subprocess restart inside that container can inherit the old value. Verify an authorised operation with the new credential.'),
      check('limit-a-grant', 'authorise-identities', 'Which binding grants the monitor Deployment read access in just cedar?',
        ['A ClusterRoleBinding granting a cluster-wide reader', 'A RoleBinding in cedar referencing a reader role', 'A RoleBinding in default referencing the cedar monitor'],
        1, 'A RoleBinding grants the referenced namespaced rights in its own namespace.'),
      check('allow-both-ends', 'isolate-pod-traffic', 'Isolated Cedar egress permits traffic to the indexer, but indexer ingress allows only a backup worker. What is the result for Cedar?',
        ['Allowed at both ends', 'Blocked at Cedar egress', 'Blocked at indexer ingress'],
        2, 'Both ends must allow the connection. The indexer does not allow the Cedar source.'),
    ],
  },
  'delivery-and-extensions': {
    id: 'check-delivery-and-extensions', title: 'Review package, operator and delivery ownership',
    questions: [
      check('review-render', 'package-a-release', 'Which output lets you check the backend port after applying site-specific chart values?',
        ['The chart package version', 'The chart dependency list', 'The rendered Service manifest'],
        2, 'The manifest shows the final targetPort after rendering the chart with the chosen values.'),
      check('separate-api-and-work', 'extend-with-operators', 'The API accepted a custom backup object. What evidence establishes a verified backup?',
        ['The verified operation result in status', 'The custom object’s requested schedule', 'The type registered by its definition'],
        0, 'The resource stores a request. The operator reports what happened, and the verification needs to exercise the backup.'),
      check('correct-owned-source', 'reconcile-from-git', 'Git owns a template that fails readiness. Which change persists through reconciliation?',
        ['A one-time edit to the live Deployment', 'A reviewed correction to the declared template', 'A manual restart using the same declared template'],
        1, 'A reviewed change to the source updates the target that the delivery controller pulls.'),
    ],
  },
  'recovery-and-site': {
    id: 'check-recovery-and-site', title: 'Review the diagnosis and site rehearsal',
    questions: [
      check('read-scheduling-event', 'read-cluster-evidence', 'A Pod has no node assignment and reports FailedScheduling. Which evidence should be read first?',
        ['Per-node requests and placement filters', 'The Pod’s previous application logs', 'The site’s incoming web certificate'],
        0, 'The failed boundary is before execution on a node. Check whether there is an eligible worker with room.'),
      check('cold-recovery', 'operate-a-restricted-site', 'Which exercise verifies the disconnected replacement path?',
        ['Read a cached result on an existing Pod.', 'View the central dashboard after reconnecting.', 'Start a replacement on a clean worker and read through the local route.'],
        2, 'A clean worker exercises the approved local image path, startup, storage and routing without relying on existing caches.'),
      check('verify-result', 'recover-a-release', 'The desired number is available again. What verifies that the catalogue recovered its data contract?',
        ['A recorded successful API apply', 'A representative read returning the approved index', 'A rising current replica count'],
        1, 'The application result tests what readers receive. Controller progress and replica availability support separate claims.'),
    ],
  },
};

export const capstone = {
  id: 'cedar-release-rehearsal',
  title: 'Qualify Cedar’s disconnected release',
  description: 'The six questions check decisions about running and recovering Cedar. Use the checklist to review what you designed and whether someone else could repeat your rehearsal.',
  task: [
    `Cedar serves a read-only approved index at a regional laboratory. Three copies must stay available during an ordinary update. Each new copy requests **500 mCPU and 512 MiB**. Open the ${cedarLessons.scheduling} and the ${cedarLessons.packet}. The update allows one surge copy and zero planned unavailable. The index restore point must be at most **10 min** before failure. The site loses its external link during the maintenance window.`,
    'Submit a short configuration and decision record. Identify the deployment template, internal Service and external route, the index claim, the identity that can apply the approved change, and the source of release and rollback artefacts. Describe which conditions and request results you will observe.',
    `Open Illustrations in each linked lesson to use its lab. Use the ${cedarLessons.rollout} to reproduce a successful update and a blocked readiness or placement case. Reproduce both faults in the ${cedarLessons.recovery} with the matching repairs and replay one with a stale response. Record the inputs and step sequence, observed revisions and counts, endpoint and request evidence, and your decisions. Use the packet’s timestamped restore witness for the synthetic data recovery and list checks still required at a real disconnected site.`,
  ].join('\n\n'),
  criteria: [
    'Give per-node headroom, identify a feasible surge node and show the availability floor in replicas.',
    'Trace the known Cedar request from edge listener to ready Pod. Compare the observed status, record and index version with the expected response.',
    'Name the approved revision and both pinned digests, the local sources, the least-privilege reader or writer and the Secret delivery path.',
    'Use the failing boundary, revision and ready endpoint set to distinguish template repair from restored capacity. Verify the normal request after each matched repair and explain the stale-response decision.',
    'Compare the verified restore point with the failure timestamp and the 10 min bound. Record elapsed time to verification and the remaining site checks.',
  ],
  questions: [
    check('compute-floor', 'roll-a-deployment', 'Three replicas are desired and zero can be unavailable during an ordinary update. What is the floor?', ['Two available', 'Three available', 'Four available'], 1, 'The floor is desired minus allowed unavailable, so 3 − 0 = 3.'),
    check('deny-ambiguous-fit', 'schedule-a-pod', 'West-only placement has 500 mCPU and 1,024 MiB free. A surge Pod requests 750 mCPU and 512 MiB. What follows?', ['West fits after adding memory headroom.', 'West fits using spare CPU on east.', 'West is short by 250 mCPU.'], 2, 'CPU must fit on the same worker. The shortfall is 750 − 500 = 250 mCPU.'),
    check('retain-healthy-old', 'recover-a-release', 'A v2 Pod is assigned and unready. Three v1 copies are available at the floor. What is the next safe release decision?', ['Hold the old copies and examine the v2 readiness cause.', 'Retire one old copy and report the v2 Pod as available.', 'Increase the desired count and mark the rollout verified.'], 0, 'Readiness is the failing boundary. Keeping the old copies preserves the floor while the defect or revert is reviewed.'),
    check('choose-version-owner', 'reconcile-from-git', 'Which action restores the approved desired template in a Git-owned release?', ['Edit only the live Deployment.', 'Apply a reviewed source revert.', 'Check only current resource usage.'], 1, 'The reviewed revert changes the version the delivery controller pulls.'),
    check('check-backup-bound', 'protect-stateful-data', 'Failure is at 10:12. The only verified recovery point is 10:00. Does the 10 min bound pass?', ['Yes, with two minutes of spare time.', 'Yes, when three Pods become ready.', 'No, the point is twelve minutes old.'], 2, '12 min of recoverable data age exceeds the allowed 10 min by 2 min.'),
    check('prove-request', 'rehearse-cedar', 'Which outcome verifies the restored Cedar user path?', ['A request through the normal local route returns the approved index.', 'An image shows up in the local registry catalogue.', 'A Deployment status shows three available copies.'], 0, 'The route and content check exercise what the normal reader experiences.'),
  ],
};
