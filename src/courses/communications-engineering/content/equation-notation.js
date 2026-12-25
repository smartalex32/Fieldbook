export default {
  "thermal-noise-and-budget": {
    "γ": "Signal-to-noise power ratio in the receiver band, a plain number without a unit.",
    "P_r": "Received signal power in watts.",
    "L_fs": "Free-space path loss in decibels.",
    "d": "Distance between the two antennas in metres.",
    "c": "Speed of the wave in a vacuum, 299,792,458 metres per second.",
    "N": "Thermal noise power at the receiver input, in watts.",
    "k_B": "Boltzmann’s constant, 1.380649 × 10⁻²³ joules per kelvin.",
    "T": "Temperature of the matched source in kelvins.",
    "B": "Noise-equivalent bandwidth in hertz.",
    "f_c": "Carrier frequency in hertz."
  },
  "bandwidth-and-capacity": {
    "R_b,ideal": "Ideal noiseless signalling bit rate in bits per second.",
    "M": "Number of distinct real signalling levels in the ideal noiseless model.",
    "C": "Shannon channel capacity in bits per second.",
    "B": "Channel bandwidth in hertz.",
    "γ": "In-band signal-to-noise power ratio on a linear scale.",
    "P_r": "Average received signal power in watts.",
    "R_b": "Bit rate in bits per second.",
    "E_b": "Received energy per bit in joules.",
    "N_0": "Noise power spectral density in watts per hertz."
  },
  "analog-modulation": {
    "Δf": "Peak frequency deviation, the farthest the frequency moves from the carrier, in hertz.",
    "f_m": "Frequency of the message tone in hertz.",
    "f_c": "Carrier frequency in hertz.",
  },
  "pulse-shaping-and-eyes": {
    "R_s": "Modulation symbol rate in symbols per second.",
  },
  "measuring-error": {
    "P_b": "Chance that one bit is decided wrongly, a number from 0 to 1.",
    "Q_G": "Upper-tail probability of a unit normal distribution, the chance that a bell-shaped random value lies above a given limit.",
    "E_b": "Received energy per bit in joules.",
    "N_0": "One-sided noise power density in watts per hertz.",
  },
  "hamming-block-codes": {
    "R_c": "Dimensionless code rate, data bits divided by transmitted coded bits.",
  },
  "ofdm-guard-and-overhead": {
    "T_u": "Useful length of one block in seconds, without the prefix.",
    "Δf": "Spacing between neighbouring tones in hertz.",
    "N_d": "Number of OFDM subcarriers carrying data.",
    "R_c": "Dimensionless coding rate, data bits divided by coded bits.",
    "T_CP": "Duration of the cyclic prefix in seconds.",
  },
  "digital-keying": {
    "T_s": "Length of one symbol in seconds.",
    "R_s": "Symbol rate, the number of symbols sent each second.",
    "R_b": "Transmitted bit rate in bits per second, counting every label bit.",
  },
  "constellations": {
    "E_s": "Average energy of one symbol. The course sets it to one unit so that the three schemes can be compared.",
  },
  "link-evaluation": {
    "p_upper": "One-sided upper confidence bound on the underlying failure probability.",
  },
};
