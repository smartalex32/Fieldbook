export default {
  "cidr-and-subnetting": {
    "N": "Number of IPv4 addresses in the prefix block.",
    "p": "Prefix length in bits."
  },
  "latency-and-capacity": {
    "T_s": "Time to serialise the packet onto the link, in seconds.",
    "T_p": "Time for the signal to propagate along the link, in seconds.",
    "T_q": "Time waiting to be served, in seconds.",
    "T_f": "Time spent in device processing, in seconds.",
    "L": "Length of the packet in bits.",
    "C": "Link capacity in bits per second.",
    "d": "Distance the signal propagates, in metres.",
    "v": "Propagation speed in metres per second.",
    "D": "Measured delivery rate at the specified layer, in bits per second.",
    "G": "Useful unique application data delivered per second.",
    "T_o": "Observation interval in seconds.",
    "T_rtt": "Round-trip interval in seconds.",
    "W": "In-flight window size in bytes."
  },
  "congestion-and-loss": {
    "T_fill": "Time until the queue reaches capacity, in seconds.",
    "A": "Offered arrival rate in bits per second.",
    "C": "Service capacity in bits per second.",
    "B": "Capacity of the queue in bits.",
    "Q": "Work already in the queue at the start, in bits.",
    "n_l": "Number of packets lost during the observation window.",
    "n_s": "Number of packets sent during the observation window."
  }
};
