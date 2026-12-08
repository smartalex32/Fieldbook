export default {
  "emb-gpio-adc-dac": {
    "V_in": "Analogue input voltage in volts.",
    "V_ref": "Reference or full-scale voltage in volts.",
    "N": "Converter resolution in bits.",
    "D": "Unsigned converter output code.",
    "\\hat V": "Reconstructed input voltage in volts.",
    "f_s": "Sample frequency in hertz.",
    "f_max": "Highest frequency in the input signal, in hertz."
  },
  "emb-timers-counters-pwm": {
    "f_PWM": "PWM output frequency in hertz.",
    "f_timer": "Timer input clock frequency in hertz.",
    "PSC": "Prescaler register value. Add one to obtain the clock divisor.",
    "ARR": "Auto-reload register value. Add one to obtain the number of counter ticks per period.",
    "CCR": "Compare register value giving the high-count threshold in the active-high example."
  },
  "emb-scheduling-rm-edf": {
    "i": "Index of a periodic task.",
    "D_i": "Relative deadline of task i, in the same time units as its period.",
    "T_i": "Period between releases of task i.",
    "C_i": "Execution demand of task i, in the same time units as its period.",
    "U": "Fraction of processor capacity demanded by all tasks in the long run.",
    "n": "Number of periodic tasks."
  },
  "emb-wcet-schedulability": {
    "R_i": "Iterated or converged worst-case response time of task i.",
    "R": "Length of the response-time analysis window.",
    "j": "Index of a higher-priority task.",
    "i": "Index of the task whose response time is being analysed.",
    "hp": "Set of tasks with higher priority than the indicated task.",
    "C_i": "Worst-case execution budget of task i.",
    "C_j": "Worst-case execution budget of task j.",
    "D_i": "Relative deadline of task i.",
    "T_j": "Period between releases of the higher-priority task j.",
    "k": "Iteration number in the response-time calculation."
  },
  "emb-power-low-power-modes": {
    "I_avg": "Time-weighted average current in amperes.",
    "I_k": "Battery current in state k, in amperes.",
    "t_k": "Time spent in state k each cycle, in seconds.",
    "k": "Index of a power state.",
    "T": "Duration of a repeating cycle in seconds.",
    "E": "Energy used in joules.",
    "V": "Battery voltage in volts.",
    "Q": "Charge drawn from the battery, in coulombs."
  },
  "emb-priority-inversion-jitter": {
    "J_j": "Maximum release jitter of higher-priority task j.",
    "R_i": "Response-time window for the task i being analysed.",
    "T_j": "Nominal release period of higher-priority task j.",
  },
};
