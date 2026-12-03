import { BoostingLab, KernelLab, MixtureLab, ProjectionLab, TreeLab } from './ClassicalLabs.jsx';
import {
  CalibrationLab, CompressionLab, DensityLab, OptimizerLab, PolynomialLab, RidgeLab,
} from './FoundationLabs.jsx';

export default {
  'lab-svd-compression': CompressionLab,
  'lab-kl-mle-explorer': DensityLab,
  'lab-ridge-collinearity': RidgeLab,
  'lab-threshold-calibration': CalibrationLab,
  'lab-optimizer-ravine': OptimizerLab,
  'lab-polynomial-bias-variance': PolynomialLab,
  'lab-cart-depth-overfit': TreeLab,
  'lab-boosting-residuals': BoostingLab,
  'lab-rbf-svm-boundary': KernelLab,
  'lab-gmm-em-stepper': MixtureLab,
  'lab-pca-projection': ProjectionLab,
};
