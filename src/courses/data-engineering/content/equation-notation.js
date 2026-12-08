export default {
  "de-event-time": {
    "T": "Width of one event-time bucket in seconds.",
    "W": "Watermark timestamp in seconds.",
    "M": "Largest event timestamp received so far, in seconds.",
    "D": "Delay in seconds subtracted from the most recent maximum event timestamp."
  },
  "de-transforms": {
    "T_K": "Temperature value expressed in kelvins.",
  },
  "de-dimensional": {
    "\\barx": "Combined mean over all input buckets, in kelvins.",
    "i": "Index identifying a bucket included in the combined mean.",
  },
  "de-platforms": {
    "N": "Number of stations sending records.",
    "r": "Average record rate per station, in records per second.",
    "s": "Payload size per record in bytes.",
  },
  "de-reliability": {
    "f_on": "Fraction of eligible outputs delivered and validated by their deadline.",
    "n_on": "Count of eligible validated outputs delivered by their deadline.",
    "n_due": "Count of eligible outputs due during the period.",
  },
};
