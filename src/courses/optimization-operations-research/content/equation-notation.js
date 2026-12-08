export default {
  "graphical-lp": {
    "x": "Number of inspection batches in the worked formulation.",
    "y": "Number of repair batches in the worked formulation.",
    "k": "Level of the objective on one contour."
  },
  "linear-solvers": {
    "x": "Number of inspection batches.",
    "y": "Number of repair batches.",
    "s_1": "Unused operator capacity, in hours.",
    "s_2": "Unused instrument capacity, in hours.",
    "s": "Distance from the active boundary in the scalar barrier example.",
    "τ": "Weight on the logarithmic barrier."
  },
  "duality": {
    "p_1": "Shadow price for the operator or instrument constraint, in objective units per hour.",
    "p_2": "Shadow price for the operator or instrument constraint, in objective units per hour.",
    "p": "Vector of nonnegative dual prices.",
    "c": "Objective coefficient vector.",
    "A": "Matrix of constraint coefficients.",
    "x": "Primal decision vector.",
    "b": "Vector of resource capacities.",
    "T": "Vector or matrix transpose."
  },
  "sensitivity": {
    "x": "Number of inspection batches.",
    "y": "Number of repair batches.",
    "b_2": "Available instrument capacity, in hours.",
    "Δv": "Change in the optimal objective while the active set remains valid.",
    "p_i": "Local objective value of one additional unit of resource i.",
    "Δb_i": "Change in the capacity of resource i.",
    "b_i": "Capacity of resource i."
  },
  "integer-models": {
    "i": "Depot index.",
    "z_i": "Binary indicator that depot i is open.",
    "q_i": "Shipment from depot i, in tonnes.",
    "F_i": "Fixed opening cost for depot i.",
    "c_i": "Variable shipment cost per tonne.",
    "U_i": "Valid upper bound on shipment from depot i, in tonnes.",
    "M": "Linking bound chosen to dominate the maximum feasible shipment."
  },
  "branch-and-bound": {
    "x": "Decision variable constrained to integer values in the original model.",
    "y": "Decision variable constrained to integer values in the original model.",
    "G": "Absolute optimality gap in objective units, the upper bound minus the lower bound.",
    "U": "Upper bound on the optimal objective, supplied by a bound for maximization or a feasible incumbent for minimization.",
    "L": "Lower bound on the optimal objective, supplied by a feasible incumbent for maximization or a bound for minimization."
  },
  "transport-assignment": {
    "i": "Origin or supplier index.",
    "j": "Destination or customer index.",
    "x_ij": "Shipment from origin i to destination j, in tonnes.",
    "s_i": "Available supply at origin i, in tonnes.",
    "d_j": "Demand at destination j, in tonnes.",
    "c_ij": "Unit cost of shipping on lane i to j, in credits per tonne."
  },
  "resource-scheduling": {
    "C_max": "Schedule makespan, the latest finish time.",
    "C": "Completion time when used in the makespan notation.",
    "i": "Activity index.",
    "m": "Number of identical rooms or resources.",
    "s_i": "Start time of activity i.",
    "d_i": "Duration of activity i.",
    "r_i": "Earliest release time of activity i.",
    "H": "End of the available scheduling horizon.",
    "j": "Index of the successor activity in a precedence constraint."
  },
  "dynamic-programming": {
    "V_t": "Minimum future cost from state s at time t.",
    "s": "State, such as currently stored energy.",
    "a": "Candidate action.",
    "A_t": "Feasible action set for the state at time t.",
    "c_t": "Cost charged for the selected state and action at time t.",
    "V_t+1": "Minimum future cost beginning at the next stage.",
    "T_t": "Transition rule giving the next state.",
    "η_c": "Charging efficiency.",
    "η_d": "Discharging efficiency.",
    "t": "Discrete decision stage.",
    "P_c": "Charging or delivered discharge power.",
    "P_d": "Charging or delivered discharge power.",
    "Δt": "Duration of one stage.",
    "V_H": "Terminal cost at the end of the planning horizon."
  },
  "convexity": {
    "f": "Objective function whose convexity is being tested.",
    "x": "Candidate points or individual decision coordinates, depending on the formula.",
    "y": "Candidate points or individual decision coordinates, depending on the formula.",
    "A": "Coefficient matrix of the linear equality constraints.",
    "b": "Right-hand side of the linear equalities.",
    "v": "Direction used to test the Hessian quadratic form.",
    "v_1": "Component of the test direction with the indicated index.",
    "v_2": "Component of the test direction with the indicated index.",
    "H": "Hessian matrix of objective second derivatives.",
    "H_f": "Hessian matrix of objective second derivatives.",
    "t": "Interpolation weight selecting a point on the line segment, between zero and one.",
    "T": "Vector or matrix transpose.",
    "g_i": "Function defining inequality constraint i, required to be no greater than zero."
  },
  "gradient-search": {
    "x_k": "Decision vector at iteration k.",
    "x_k+1": "Candidate decision vector for the next iteration.",
    "f": "Objective function being minimized.",
    "F": "Objective function being minimized.",
    "x": "Coordinates of the candidate in the worked two-dimensional example.",
    "y": "Coordinates of the candidate in the worked two-dimensional example.",
    "F_x": "Partial derivative of the objective with respect to the indicated coordinate.",
    "F_y": "Partial derivative of the objective with respect to the indicated coordinate.",
    "α": "Positive step size."
  },
  "lagrange-kkt": {
    "f": "Objective function to minimize.",
    "g": "Inequality constraint function, written to be no greater than zero.",
    "g_i": "Inequality constraint function, written to be no greater than zero.",
    "g′": "Derivative of the scalar constraint function.",
    "h_j": "Equality constraint function, whose required value is zero.",
    "L": "Lagrangian, the objective plus weighted constraint functions.",
    "λ": "Nonnegative multiplier for the indicated inequality constraint.",
    "λ_i": "Nonnegative multiplier for the indicated inequality constraint.",
    "ν": "Unrestricted multiplier for the indicated equality constraint.",
    "ν_j": "Unrestricted multiplier for the indicated equality constraint.",
    "i": "Index over the corresponding family of constraints.",
    "j": "Index over the corresponding family of constraints.",
    "x": "Decision coordinates.",
    "y": "Decision coordinates."
  },
  "stochastic-robust": {
    "C": "Cost of the first-stage decision.",
    "p_s": "Probability of scenario s.",
    "x": "First-stage choice made before the scenario is observed.",
    "y_s": "Scenario-dependent recourse decision.",
    "Q_s": "Optimized recourse cost in scenario s under first-stage choice x.",
    "s": "Scenario index."
  },
  "queues-monte-carlo": {
    "λ": "Arrival rate, in jobs per unit time.",
    "μ": "Service rate, equal to reciprocal mean service time.",
    "ρ": "Utilization in the single-server model, arrival rate divided by service rate.",
    "W": "Steady mean total time in the system.",
    "W_q": "Steady mean waiting time before service.",
    "L": "Steady mean number of jobs in the system.",
    "b_i": "Service start time for job i.",
    "a_i": "Arrival time of job i.",
    "d_i−1": "Departure time of the preceding job.",
    "d_i": "Departure time of job i.",
    "s_i": "Service duration for job i.",
    "i": "Job index in the discrete-event trace."
  },
  "heuristic-search": {
    "Δ": "Increase in the objective caused by the candidate move.",
    "e": "Base of the natural exponential.",
    "T": "Positive search temperature controlling acceptance of moves that worsen the objective."
  },
  "formulation": {
    "x": "Count of inspection batches.",
    "y": "Count of repair batches."
  },
  "feasibility": {
    "x": "Count of inspection batches.",
    "y": "Count of repair batches."
  },
  "network-flow": {
    "i": "Network node index used to identify the start and end of a directed arc.",
    "j": "Network node index used to identify the start and end of a directed arc.",
    "f_ij": "Flow on the arc in the direction indicated by its subscripts.",
    "f_ji": "Flow on the arc in the direction indicated by its subscripts.",
    "u_ij": "Capacity of the directed arc from i to j."
  },
  "tournament-scheduling": {
    "i": "Team index selecting the matchup.",
    "j": "Team index selecting the matchup.",
    "t": "Period of play.",
    "r": "Court index.",
    "x_ijtr": "Binary variable indicating whether teams i and j play in period t on court r."
  },
  "pareto-tradeoffs": {
    "w": "Weight assigned to cost in the scalar score, with the remaining weight assigned to emissions.",
    "c": "Cost coordinate in the trade-off comparison.",
    "e": "Emissions coordinate in the trade-off comparison."
  },
  "solver-selection": {
    "n": "Input size used to express algorithm growth.",
    "O": "Big-O notation for upper bounding growth as input size increases."
  }
};
