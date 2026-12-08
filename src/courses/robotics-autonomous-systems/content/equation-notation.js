export default {
  "frames-and-transforms": {
    "p_A": "The point's position vector expressed in frame A or B, in metres.",
    "p_B": "The point's position vector expressed in frame A or B, in metres.",
    "R_AB": "Rotation that maps components from frame B to A.",
    "R_BA": "Inverse rotation that maps components from frame A to B.",
    "t_AB": "Translation from the origin of A to the origin of B, expressed in A.",
    "t_BA": "Translation from the origin of B to the origin of A, expressed in B.",
    "T_AC": "Pose transform from frame C to frame A.",
    "T_AB": "Pose transform from frame B to frame A.",
    "T_BC": "Pose transform from frame C to frame B.",
    "T": "Transpose, used to write a column or invert a rotation.",
    "x": "Cartesian coordinate component of the point in the indicated frame, in metres.",
    "y": "Cartesian coordinate component of the point in the indicated frame, in metres."
  },
  "actuators-and-sensors": {
    "N": "Gear reduction ratio, input angular speed divided by output angular speed.",
    "ω_m": "Motor or output shaft angular speed, in rad/s.",
    "ω_o": "Motor or output shaft angular speed, in rad/s.",
    "τ_m": "Motor or output shaft torque, in N·m.",
    "τ_o": "Motor or output shaft torque, in N·m."
  },
  "forward-kinematics": {
    "x": "Desired axis component of the computed tip position, in metres.",
    "y": "Desired axis component of the computed tip position, in metres.",
    "L_1": "Length of the indicated arm link, in metres.",
    "L_2": "Length of the indicated arm link, in metres.",
    "q_1": "Shoulder angle relative to the base x axis.",
    "q_2": "Elbow angle relative to the first link."
  },
  "denavit-hartenberg": {
    "A_i": "Pose transform between adjacent link frames in the standard DH convention.",
    "R_z": "Rotation about the indicated local axis.",
    "R_x": "Rotation about the indicated local axis.",
    "T_z": "Translation along the indicated local axis.",
    "T_x": "Translation along the indicated local axis.",
    "θ_i": "Joint angle about the local z axis.",
    "d_i": "Link or joint offset along the local z axis, in metres.",
    "a_i": "Link length measured along the local x axis, in metres.",
    "α_i": "Link twist about the local x axis."
  },
  "inverse-kinematics": {
    "ρ": "Distance from the shoulder pivot to the goal, in metres.",
    "x": "Coordinate of the requested tool point, in metres.",
    "y": "Coordinate of the requested tool point, in metres.",
    "c": "Cosine of the elbow angle as computed from the link lengths and goal radius.",
    "L_1": "Length of the first or second link, in metres.",
    "L_2": "Length of the first or second link, in metres.",
    "q_1": "Shoulder angle relative to the base x axis.",
    "q_2": "Elbow angle relative to the first link."
  },
  "jacobians-and-singularities": {
    "q": "Vector of joint angles.",
    "L_1": "Length of the indicated arm link, in metres.",
    "L_2": "Length of the indicated arm link, in metres.",
    "q_1": "Shoulder angle relative to the base x axis.",
    "q_2": "Elbow angle relative to the first link.",
    "T": "Transpose of the vector or matrix.",
    "δ": "Small or virtual displacement of the following coordinate.",
    "p": "Tool position, in metres.",
    "J": "Position Jacobian mapping joint motion to tool motion at the current pose.",
    "F": "Tool force, in newtons.",
    "F_ext": "External force applied at the tool, in newtons.",
    "τ": "Generalized joint torque, in N·m for these rotary joints.",
    "v_d": "Desired tool velocity, in m/s.",
    "λ": "Damping factor penalizing large joint rates."
  },
  "robot-dynamics": {
    "m": "Probe mass, in kilograms.",
    "r": "Perpendicular distance from pivot to the point mass, in metres.",
    "α": "Angular acceleration, in rad/s².",
    "I": "Moment of inertia of the point probe about the pivot, in kg·m².",
    "q": "Joint angle vector.",
    "\\dotq": "Joint angular velocity vector, in rad/s.",
    "\\ddotq": "Joint angular acceleration vector, in rad/s².",
    "M": "Joint-space inertia matrix.",
    "C": "Matrix giving velocity-dependent torque when multiplied by the joint rate.",
    "g": "Gravity torque vector in the full equation.",
    "J": "Tool velocity Jacobian.",
    "T": "Matrix transpose.",
    "τ": "Total joint actuator torque, in N·m.",
    "τ_f": "Friction torque, in N·m.",
    "F": "Applied tool force, in newtons."
  },
  "manipulator-control": {
    "K_p": "Proportional gain mapping joint position error to correction torque.",
    "q_d": "Desired joint angle or joint angle vector.",
    "q": "Measured joint angle or joint angle vector.",
    "K_d": "Derivative gain mapping joint velocity error to correction torque.",
    "\\dotq_d": "Desired joint velocity, in rad/s.",
    "\\dotq": "Measured joint velocity, in rad/s.",
    "τ": "Requested joint actuator torque.",
    "τ_ff": "Feedforward joint torque from a reference motion or model."
  },
  "locomotion": {
    "r": "Wheel rolling radius, in metres.",
    "\\dotφ_R": "Angular speed of the right or left wheel, in rad/s.",
    "\\dotφ_L": "Angular speed of the right or left wheel, in rad/s.",
    "ω": "Yaw rate, in rad/s.",
    "\\dotθ": "Yaw rate, in rad/s.",
    "b": "Lateral distance between wheels, in metres.",
    "\\dotx": "World-axis component of chassis velocity, in m/s.",
    "\\doty": "World-axis component of chassis velocity, in m/s.",
    "θ": "Vehicle heading, in radians.",
    "v": "Forward speed of the chassis, in m/s."
  },
  "wheel-odometry": {
    "Δs": "Estimated forward travel of the chassis centre, in metres.",
    "Δs_R": "Travel inferred from the right or left wheel over the interval, in metres.",
    "Δs_L": "Travel inferred from the right or left wheel over the interval, in metres.",
    "Δθ": "Heading change over the interval, in radians.",
    "b": "Wheel track width, in metres.",
    "θ": "Initial heading at the start of the interval.",
    "Δx": "Position change in the world x or y direction, in metres.",
    "Δy": "Position change in the world x or y direction, in metres."
  },
  "vision-and-perception": {
    "X": "Point coordinate along the camera x, y or depth axis, in camera-space length units.",
    "Y": "Point coordinate along the camera x, y or depth axis, in camera-space length units.",
    "Z": "Point coordinate along the camera x, y or depth axis, in camera-space length units.",
    "u": "Projected horizontal or vertical image coordinate, in pixels.",
    "v": "Projected horizontal or vertical image coordinate, in pixels.",
    "f_x": "Focal length in pixels along the indicated image axis.",
    "f_y": "Focal length in pixels along the indicated image axis.",
    "c_x": "Principal-point coordinate along the indicated image axis, in pixels.",
    "c_y": "Principal-point coordinate along the indicated image axis, in pixels."
  },
  "localization": {
    "L_i": "Likelihood of the observed measurement given the indicated candidate pose.",
    "L_j": "Likelihood of the observed measurement given the indicated candidate pose.",
    "p": "Probability or likelihood, as determined by its arguments.",
    "z": "Current observation.",
    "x_i": "Candidate robot pose i.",
    "j": "Index over the candidate poses in the normalization sum.",
    "p_i": "Prior probability of the indicated pose.",
    "p_j": "Prior probability of the indicated pose."
  },
  "sensor-fusion": {
    "\\hatx": "Fused state estimate.",
    "x_1": "Predicted estimate, or the first of two independent estimates.",
    "x_2": "Second estimate, taken from the measurement in the worked prediction update.",
    "P_1": "Error variance of estimate 1 or 2, in squared state units.",
    "P_2": "Error variance of estimate 1 or 2, in squared state units.",
    "P": "Fused estimate variance, in squared state units.",
    "x_prev": "Previous state estimate.",
    "P_prev": "Previous state error variance.",
    "Q": "Variance added by the prediction model, in squared state units.",
    "S": "Innovation variance, in squared measurement units.",
    "e": "Innovation, observed value minus predicted value.",
    "u": "Known state change applied in the prediction."
  },
  "occupancy-mapping": {
    "e": "Base of the natural exponential.",
    "l": "Log odds of occupancy.",
    "ℓ": "Log odds of occupancy.",
    "p": "Probability that a grid cell is occupied.",
    "l_t": "Grid cell log odds after receiving the current observation.",
    "ℓ_t": "Grid cell log odds after receiving the current observation.",
    "l_t−1": "Log odds before the current update.",
    "ℓ_t−1": "Log odds before the current update.",
    "z_t": "Sensor observation at time t used for the update.",
    "l_0": "Prior log odds of occupancy.",
    "ℓ_0": "Prior log odds of occupancy."
  },
  "graph-search": {
    "f": "Estimated total cost of a solution via a node.",
    "n": "Candidate search node.",
    "g": "Cost already accumulated from the start to the node.",
    "h": "Estimated cost from a node to the goal.",
    "goal": "Target node of the search.",
    "c": "Edge cost between the indicated nodes."
  },
  "sampling-planners": {
    "p": "Probability that one independent draw lands in the stated region.",
    "n": "Number of independent draws."
  },
  "trajectory-planning": {
    "u": "Elapsed fraction of the commanded move duration.",
    "T": "Planned move duration, in seconds.",
    "t": "Elapsed time, in seconds.",
    "s": "Dimensionless path progress.",
    "p": "Geometric path point as a function of path progress.",
    "D": "Travel distance for the move, in metres.",
    "v": "Cartesian tool velocity, in metres per second.",
    "a": "Cartesian tool acceleration, in metres per second squared.",
    "v_max": "Maximum permitted speed, in m/s.",
    "a_max": "Maximum permitted acceleration magnitude, in m/s²."
  },
  "obstacle-avoidance": {
    "y_l": "Lateral body-frame coordinate of the lookahead point, in metres.",
    "y_ℓ": "Lateral body-frame coordinate of the lookahead point, in metres.",
    "x_l": "Forward body-frame coordinate of the lookahead point, in metres.",
    "x_ℓ": "Forward body-frame coordinate of the lookahead point, in metres.",
    "ω": "Nominal yaw-rate request, in rad/s.",
    "t_d": "Delay before braking begins, in seconds.",
    "a": "Available positive braking deceleration magnitude, in m/s².",
    "d": "Distance needed to stop, in metres.",
    "v": "Speed before braking, in m/s.",
    "κ": "Signed curvature of the nominal path, in reciprocal metres."
  },
  "verification-and-validation": {
    "p": "Per-trial probability of the event under the stated independent trial model.",
    "p_U": "One-sided upper confidence bound on the event probability."
  }
};
