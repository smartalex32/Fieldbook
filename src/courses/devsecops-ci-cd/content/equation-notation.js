export default {
  "pipeline-graphs": {
    "T_crit": "Critical-path time in minutes.",
    "P": "One path of dependent pipeline jobs.",
    "j": "Index of a job on the path.",
    "t_j": "Duration of job j in minutes."
  },
  "deployment-recovery": {
    "e": "Combined error fraction over the two services.",
    "e_old": "Error fraction for the old service.",
    "e_new": "Error fraction for the new service.",
    "p": "Fraction of traffic directed to the new release."
  },
  "delivery-metrics": {
    "L": "Lead time from commit to production for one change.",
    "t_prod": "Timestamp of the production deployment.",
    "t_commit": "Timestamp of the commit.",
    "F": "Deployment frequency in deployments per day.",
    "N": "Total number of production deployments in the window.",
    "W": "Duration of the observation window in days.",
    "C": "Fraction of deployments classified as failures.",
    "N_fail": "Number of deployments classified as failures.",
    "R": "Fraction of deployments classified as rework.",
    "N_rework": "Number of deployments classified as rework."
  }
};
