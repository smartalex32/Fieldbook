export const pagesLocalAssessment = {
  id: 'pages-local-check',
  title: 'Verify the local Pages stack',
  description: 'Check the browser, project network and persistence separately.',
  questions: [
    {
      id: 'published-port', lessonId: 'network-traffic',
      prompt: 'Pages responds at 127.0.0.1:8080. What still needs a separate check?',
      choices: ['Whether the published port works from this host', 'Whether Pages can reach the renderer over the project network', 'Whether Pages can return any HTTP response'],
      correct: 1, explanation: 'The host request exercises the published port. A request from Pages to the renderer tests the separate internal path.',
    },
    {
      id: 'volume-life', lessonId: 'persistent-data',
      prompt: 'A cache marker must survive replacement of the renderer container. Where should it live?',
      choices: ['In the project’s named volume', 'In the container writable layer', 'In a shell variable of the running container'],
      correct: 0, explanation: 'A named volume has a lifecycle separate from the individual container. Mount the same volume into the new renderer.',
    },
    {
      id: 'startup', lessonId: 'compose-a-stack',
      prompt: 'The renderer process exists but cannot accept useful requests. Which observation would establish readiness?',
      choices: ['Both image pulls completed', 'The container has a name', 'A health check exercises the renderer and returns the expected result'],
      correct: 2, explanation: 'A readiness check should exercise the working behavior the dependent service needs.',
    },
  ],
};

export const pagesPlacementAssessment = {
  id: 'pages-placement-check',
  title: 'Check Pages placement and readiness',
  description: 'Use status and events to decide whether to investigate placement or the running process.',
  questions: [
    {
      id: 'accepted-pending', lessonId: 'scheduling',
      prompt: 'The Pages Deployment requests one replica. The Pod has no node assigned and reports FailedScheduling with insufficient CPU. Two eligible nodes each have 400 m free, and the Pod requests 650 m. What happened?',
      choices: ['The API rejected the declaration', 'The declaration was accepted and neither node can fit the Pod', 'The application readiness probe failed'],
      correct: 1, explanation: 'A Pod requires its full request on a single eligible node. The aggregate 800 m across both nodes cannot satisfy placement.',
    },
    {
      id: 'started-unready', lessonId: 'pods-and-probes',
      prompt: 'The Pages Pod is assigned to a node and is Running, but Ready is false after an HTTP readiness probe failed. Which step is still unresolved?',
      choices: ['Making the running instance ready to receive requests', 'Finding a node for the Pod', 'Storing the Deployment declaration'],
      correct: 0, explanation: 'The Pod has been scheduled and its process has started. The probe failure calls for checking the application and probe configuration before counting this replica as ready.',
    },
  ],
};

export const pagesCapstone = {
  id: 'pages-release-recovery',
  title: 'Release and recover Pages',
  description: 'Use the Pages exercises as evidence for a deployment decision.',
  task: 'The Pages pilot has one host, can recover overnight, and can lose up to four hours of records. Treat the exercise’s volume marker as a synthetic persistent record. Extend your recorded image and response checks into a release and recovery runbook.',
  criteria: [
    'Record the image ID, configuration and post-release checks for the front end and renderer. For a registry deployment, record the published digest.',
    'Name a backup location outside the exercise host and describe how you will recover and verify the synthetic volume marker within the stated targets.',
    'Trace how a failed release is detected and which rollback or restore action fits each failure.',
  ],
  questions: [
    {
      id: 'release-evidence', lessonId: 'deployments-and-rollouts',
      prompt: 'Which observation best supports accepting an updated release?',
      choices: ['The new image was pushed', 'Updated instances became ready and the smoke check exercised the release version', 'The deployment command exited successfully'],
      correct: 1, explanation: 'Registry and command success are intermediate steps. Readiness and a smoke check supply evidence about the running service.',
    },
    {
      id: 'recovery-evidence', lessonId: 'recovery-and-availability',
      prompt: 'Which result shows that both recovery targets are achievable?',
      choices: ['The job log shows a backup was scheduled', 'The source volume contains the marker', 'A timed restore on a replacement host meets both targets'],
      correct: 2, explanation: 'Measuring elapsed recovery time and the age of the restored data exercises the two targets independently.',
    },
  ],
};
