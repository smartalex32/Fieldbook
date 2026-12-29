export default {
  "sample-and-read-spectra": {
    "f_Nyquist": "Nyquist frequency, half the sampling rate in hertz.",
    "N": "Number of uniformly spaced samples.",
    "f_s": "Sample rate in hertz.",
    "Δf": "Frequency-bin spacing in hertz."
  },
  "compare-models-and-experiments": {
    "n": "Number of valid observation–forecast pairs.",
    "MAE": "Mean absolute error. Here it is the average absolute residual, in kelvins.",
    "i": "Index identifying one observation–forecast pair.",
    "e": "Residual, or observed outcome minus fitted value.",
    "y": "Observed outcome in its measurement units.",
    "\\hat y": "Fitted or predicted value in the same units as the outcome."
  },
  "show-uncertainty": {
    "n": "Number of independent forecast errors used to estimate the offset.",
    "σ": "Known standard deviation of independent Gaussian calibration errors, in kelvins.",
    "h_mean": "Pointwise 95% interval half-width for the estimated mean, in kelvins.",
    "h_pred": "Pointwise 95% prediction interval half-width for an individual observation, in kelvins.",
  },
  "missing-outliers-and-normalization": {
    "n_valid": "Count of eligible observations that pass the quality rule.",
    "n_scheduled": "Count of eligible observations expected under the schedule.",
    "μ": "Reference mean in the same physical units as the outcome.",
    "σ": "Nonzero reference standard deviation in the same physical units as the outcome.",
  },
  "distribution-displays": {
    "n": "Total number of observations in the histogram.",
    "w_j": "Width of bin j, in kelvins.",
    "n_j": "Number of observations in bin j.",
    "h_j": "Density height of bin j, in inverse kelvins. Its area is the fraction of observations in the bin.",
  },
};
