export default {
  "energy-power": {
    "V": "Voltage, in volts.",
    "I": "Current, in amperes.",
    "i": "Index identifying one time interval in the energy sum.",
    "Δt_i": "Duration of time interval i.",
    "E": "Energy, in kWh when power is in kW and time in hours.",
    "P_i": "Mean power during interval i.",
    "P": "Power, or energy per time.",
    "Δt": "Duration over which power is integrated."
  },
  "conversion-limits": {
    "η": "Conversion efficiency, useful output energy divided by input energy.",
    "E_useful": "Useful energy output.",
    "E_in": "Energy supplied to the device.",
    "η_C": "Carnot efficiency, the reversible heat-engine upper bound for the two reservoir temperatures.",
    "T_c": "Absolute temperature of the cold or hot reservoir, in kelvins.",
    "T_h": "Absolute temperature of the cold or hot reservoir, in kelvins.",
    "T": "Absolute temperature, in kelvins."
  },
  "solar-resource": {
    "z": "Solar zenith angle measured from vertical.",
    "H": "Solar hour angle relative to local solar noon.",
    "t_solar": "Local solar time in hours.",
    "φ": "Site latitude.",
    "δ": "Solar declination.",
    "GHI": "Global horizontal irradiance, in W/m².",
    "DNI": "Direct normal irradiance, in W/m².",
    "DHI": "Diffuse horizontal irradiance, in W/m²."
  },
  "photovoltaic-curves": {
    "V": "Cell or module terminal voltage, in volts.",
    "I": "Cell or module output current, in amperes.",
    "P": "Electrical output power, in watts.",
    "I_sc": "Short-circuit current, in amperes.",
    "V_oc": "Open-circuit voltage, in volts.",
    "P_max": "Maximum electrical output power under the stated conditions, in watts.",
    "FF": "Photovoltaic fill factor, peak power divided by the product of short-circuit current and open-circuit voltage.",
    "F": "Photovoltaic fill factor, peak power divided by the product of short-circuit current and open-circuit voltage."
  },
  "solar-systems": {
    "P_ac": "AC power delivered by the inverter.",
    "P_ac,rated": "Rated maximum AC power.",
    "η_inv": "Inverter conversion efficiency as a dimensionless fraction.",
    "P_dc": "DC input power presented to the inverter."
  },
  "wind-resource": {
    "i": "Wind speed bin index.",
    "P": "Turbine power curve as a function of wind speed.",
    "v_i": "Representative wind speed for bin i, in m/s.",
    "p_i": "Probability of occurrence of wind speed bin i.",
    "F": "Cumulative distribution function of wind speed.",
    "v": "Wind speed, in m/s.",
    "c": "Weibull scale parameter, in m/s.",
    "k": "Dimensionless Weibull shape parameter."
  },
  "wind-turbines": {
    "A": "Area swept by the rotor, in m².",
    "π": "Ratio of a circle's circumference to its diameter.",
    "R": "Blade-tip radius, in metres.",
    "P_wind": "Kinetic power carried by undisturbed air through the swept area, in watts.",
    "ρ": "Air density, in kg/m³.",
    "λ": "Tip-speed ratio, blade-tip speed divided by free-stream wind speed.",
    "C_p": "Power coefficient, the fraction of undisturbed wind power extracted.",
    "ω": "Rotor angular speed, in rad/s.",
    "a": "Axial induction factor, the fractional decrease in air speed at the ideal disk.",
    "v": "Undisturbed wind speed, in m/s."
  },
  "hydropower": {
    "P": "Useful hydropower output, in watts.",
    "ρ": "Water density, in kg/m³.",
    "g": "Magnitude of gravitational acceleration, in m/s².",
    "Q": "Water volume flow rate, in m³/s.",
    "η": "Overall hydraulic-to-output efficiency.",
    "H": "Applicable hydraulic head, in metres.",
    "V": "Water volume, in m³."
  },
  "bioenergy": {
    "P_fuel": "Chemical energy flow in the fuel, in watts.",
    "LHV": "Lower heating value of the fuel, commonly given in J/kg.",
    "\\dotm": "Fuel mass flow rate, in kg/s when using J/kg."
  },
  "long-duration-storage": {
    "m": "Mass of the storage material, in kilograms.",
    "c_p": "Specific heat capacity, in J/(kg·K).",
    "ΔT": "Temperature difference across the usable storage range, in kelvins.",
    "ω": "Flywheel angular speed, in rad/s.",
    "E": "Stored energy, in joules in these formulas.",
    "J": "Flywheel moment of inertia, in kg·m².",
    "L": "Specific latent heat of the phase change, in J/kg."
  },
  "microgrid-dispatch": {
    "S_t+1": "Stored energy at the next time index.",
    "S_t": "Stored energy at the current time index.",
    "η_c": "Fraction of charging energy that reaches the store.",
    "C_t": "Energy supplied to charge the store in interval t.",
    "D_t": "Energy delivered from storage in interval t.",
    "η_d": "Fraction of energy withdrawn from storage that reaches the load.",
    "P_c": "Charging or delivered discharging power in the stated interval.",
    "P_d": "Charging or delivered discharging power in the stated interval.",
    "Δt": "Duration of the dispatch interval."
  },
  "resource-performance": {
    "E_net": "Delivered energy measured over the specified interval.",
    "E": "Delivered energy measured over the specified interval.",
    "P_rated": "Nameplate output power rating on the same boundary.",
    "Δt": "Duration of the measurement period.",
    "CF": "Capacity factor, delivered energy divided by nameplate power times period.",
    "C": "Letters in CF, the abbreviation for capacity factor.",
    "F": "Letters in CF, the abbreviation for capacity factor."
  },
  "battery-chemistry": {
    "V_nom": "Nominal cell or battery voltage, in volts.",
    "Q_Ah": "Rated charge capacity, in ampere-hours."
  },
  "battery-performance": {
    "η_d": "Fraction of withdrawn storage energy that is delivered at the output."
  },
  "forecasting-flexibility": {
    "L_t": "Load at time t, in kW in the example.",
    "P_PV,t": "Photovoltaic generation at time t, in kW.",
    "P_wind,t": "Wind generation at time t, in kW."
  },
  "pumped-gravity-fast-storage": {
    "V_start": "Water volume available at the start of the dispatch, in m³.",
    "V_min": "Minimum permitted reservoir volume, in m³."
  },
  "thermal-storage-services": {
    "E_sensible": "Stored energy from changing the material temperature, without a phase change.",
    "m": "Mass of the storage material, in kilograms.",
    "c_p": "Specific heat capacity, in kJ/(kg·K) when energy is in kJ.",
    "ΔT": "Temperature change, in kelvins.",
    "E_latent": "Stored energy associated with a phase transition.",
    "L": "Specific latent heat for the transition, in kJ/kg when energy is in kJ."
  },
  "storage-service-design": {
    "E_served": "Electrical energy delivered to critical loads during the outage, in kWh.",
    "P_load": "Critical load demand during the outage, in kW.",
    "t": "Outage duration, in hours.",
    "P_dis": "Maximum discharge power at the load boundary, in kW.",
    "η_d": "Fraction of stored energy withdrawn that can reach the load.",
    "S_0": "Internal energy initially available before the hold, in kWh."
  },
  "discounted-cost": {
    "r": "Discount rate per accounting period.",
    "L": "Discounted cost per delivered unit of energy, in credits/kWh.",
    "N": "Final period in the evaluation horizon.",
    "K_t": "Included cost incurred in period t.",
    "E_t": "Delivered energy credited in period t under the selected cost boundary."
  }
};
