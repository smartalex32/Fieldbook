import { lesson } from './lesson.js';
import { chapter, sources } from './sources.js';

export const accounting = [
  lesson({
    id: 'energy-power',
    title: 'Energy, power and a load profile',
    summary: 'Size a supply for the rate of use and the amount used over time.',
    outcome: 'Calculate total energy and identify the largest recorded mean power in a load trace.',
    intuition: 'A research station runs instruments all day and starts a water treatment process after lunch. Its supply must support that busy interval, and its energy source must cover the whole day.',
    figureAfter: 'Read a load trace',
    relevance: 'For a DC meter refresher, see [Current, resistance and power](#course/electrical-engineering-fundamentals/current-resistance-power).',
    concepts: [
      ['Energy accumulates, power measures rate', String.raw`A pump’s power tells you how fast it uses energy while running. Its energy use also depends on how long it runs. A short burst can call for a large supply even when it uses little total energy.

Energy is transferred as electrical work, heat or other forms. One watt (W) is one joule per second. A kilowatt (kW) is 1000 W. At constant power, energy is $E=P\Delta t$, where $E$ is in kWh when $P$ is in kW and $\Delta t$ is in hours. One kWh equals 3.6 MJ. At a DC terminal, $P=VI$ with volts and amperes giving watts. Use the product at each instant if the voltage or current varies.`],
      ['Read a load trace', String.raw`Each block represents its interval-mean power. The sum $E=\sum_i P_i\Delta t_i$ gives total energy if each block covers its stated duration. The highest block mean is a lower bound on the true peak inside the recording window. A smaller averaging interval or a separate peak measurement matters for equipment ratings.`],
      ['Draw the meter boundary', 'Distinguish AC load, DC production and stored energy. An auxiliary heater inside a plant consumes part of its output before the export meter. Use the same timestamps, sign convention and units before combining meter streams. Mark missing intervals explicitly and investigate clock changes and resets. A blank row can represent a failed logger.'],
    ],
    example: ['Eight station intervals', 'At 00:00, 03:00, 06:00, 09:00, 12:00, 15:00, 18:00 and 21:00 the load is 2, 2, 3, 4, 3, 4, 3 and 2 kW. Each runs for 3 h. The total is 3 × 23 = 69 kWh and the largest mean is 4 kW. The daily mean is 69/24 = 2.875 kW.'],
    practice: [['A 500 W pump operates for 36 min. How much energy does it use?', '0.5 kW × 0.6 h = 0.30 kWh, or 1.08 MJ.']],
    check: ['A 2 kW heater runs for 15 min. What does the meter add?', ['8 kWh', '0.5 kWh', '2 kWh'], 1, 'Fifteen minutes equals one quarter hour. Multiply power by operating time.'],
    sources: [chapter(1, 'energy'), sources.syllabus],
  }),
  lesson({
    id: 'conversion-limits',
    title: 'Conversion chains and thermodynamic limits',
    summary: 'Follow useful output and losses through a chain and bound a heat engine.',
    outcome: 'Compute chain efficiency and distinguish reversible work limits from equipment performance.',
    prerequisites: ['energy-power'],
    figureAfter: 'Follow the conversion chain',
    concepts: [
      ['Track energy in every form', String.raw`The first law says energy is conserved. Count the energy that comes in, the energy that goes out, and any change in what the device stores. At steady state a device receiving 100 kW and delivering 80 kW of electrical power must send the remaining 20 kW elsewhere, often as heat. Conduction transfers heat through matter, convection exchanges heat with a moving fluid and radiation transfers it electromagnetically. Define useful output before assigning $\eta=E_{\mathrm{useful}}/E_{\mathrm{in}}$.`],
      ['Follow the conversion chain', 'Draw three arrows across the whole plant boundary. In the figure, 100 kW heat enters and 31.5 kW of useful electricity and 68.5 kW of rejected heat leave. The 35 kW shaft transfer connects the engine and generator inside the boundary. The two devices reject 65 and 3.5 kW respectively, which sum to the outgoing heat arrow. Efficiencies multiply for successive stages when the measured output of each stage is the entire input to the next. Auxiliary loads, energy drawn from a second source, or an inventory change require separate terms. Insulation can reduce heat loss. Useful heat recovery can improve total utilisation when a nearby process actually needs the heat.'],
      ['Apply the second law', String.raw`For a cyclic engine between reservoirs at absolute temperatures $T_h$ and $T_c$ measured from absolute zero ($T$ in kelvin = reading in °C + 273.15), the reversible Carnot ceiling is $\eta_C=1-T_c/T_h$. Carnot assumes no irreversible entropy production. Heat exchangers need temperature differences, and turbines and pumps dissipate work. Heat pumps move heat in the other direction using work. Heating coefficient of performance (COP) is delivered heat divided by work input. The useful output is heat in this denominator convention. A heat pump delivering 12 kW of heat with 4 kW of electrical input draws the other 8 kW from outdoors and has a COP of 3. Compare that with a heat engine, whose work output is a fraction of its incoming heat.`],
    ],
    example: ['Heat, shaft and generator', 'A 100 kW heat stream drives a 35%-efficient engine at fixed operating conditions. A 90%-efficient generator delivers 31.5 kW. At 600 K hot and 300 K cold, a reversible engine could deliver at most 50 kW of shaft work from that input. The 90% generator lowers even that ideal engine case to 45 kW electrical.'],
    practice: [['A heat pump supplies 9 kWh of heat from 3 kWh of electricity. Find the heat moved from outdoors.', 'For a steady balance with no other flows, 9 − 3 = 6 kWh comes from outdoors. Heating COP is 3.']],
    check: ['An engine works between 500 K and 300 K. What is its reversible ceiling?', ['60%', '25%', '40%'], 2, 'Use absolute temperatures. The ratio 300/500 is the reversible rejected fraction.'],
    sources: [chapter(6, 'solar thermal and heat engines'), sources.syllabus],
  }),
  lesson({
    id: 'resource-performance',
    title: 'Capacity factor, variability and net energy',
    summary: 'Interpret production against nameplate, outage time, area and energy investment.',
    outcome: 'Choose a metric and reporting boundary for a resource comparison.',
    prerequisites: ['conversion-limits'],
    concepts: [
      ['Capacity factor and availability', String.raw`A turbine that could run all year may still generate far less than its rated power for much of the year. Availability measures time ready to run. Capacity factor compares energy actually produced with energy from running at full rated power for the whole period.

Capacity factor is $E_{\mathrm{net}}/(P_{\mathrm{rated}}\Delta t)$ for a chosen meter boundary, nameplate and period. Time-based availability is the fraction of time equipment is able to run under the adopted outage definition. A turbine can be mechanically available during calm weather and still deliver zero. Curtailment is output deliberately withheld from available production due to an operating constraint or decision. Record how these events are classified.`],
      ['Variability and density', 'A time distribution tells how often a resource reaches each level. A chronology tells when it happens and whether two resources or the load change together. Neither annual energy nor a histogram encodes consecutive shortages. Resource power density can mean incident W/m² normal to the flux, average project W/m² of land, or power per mass for a device. Land-area metrics need an explicit footprint and spacing boundary.'],
      ['Net energy and developable potential', 'Energy return on investment (EROI) divides lifetime delivered energy by the energy invested to make it available. Compare consistent delivered and invested energy bases and include agreed stages such as manufacturing, transport and operation. Gross physical potential shrinks after siting, technology, cost and social constraints; an energy-rich resource may yield little feasible output.'],
    ],
    example: ['Audit a one-year wind report', 'A 1 MW turbine exports 2190 MWh over 8760 h and was available for 8322 h. Capacity factor is 25%; availability is 95%. If its project boundary is 100,000 m², average exported power density is 250,000 W / 100,000 m² = 2.5 W/m².'],
    practice: [['Lifetime exported electricity is 120 GWh and the stated comparable energy investment is 15 GWh. What can you report?', 'EROI is 8 on that basis. Record storage, replacements, upstream energy basis and operating lifetime before comparing with another estimate.']],
    check: ['A working turbine delivers zero during calm conditions. Which metric must reflect this zero?', ['Time-based equipment availability', 'Capacity factor for the interval', 'Nameplate rating'], 1, 'Energy delivered is zero in the interval while the turbine remains capable of operating in suitable wind.'],
    sources: [chapter(1, 'capacity factors'), sources.resource, sources.eroi],
  }),
];

export const solar = [
  lesson({
    id: 'solar-resource',
    title: 'Solar geometry and irradiance',
    summary: 'Project sunlight onto horizontal and tilted surfaces and integrate the incident resource.',
    outcome: 'Predict the noon and daily geometric effects of latitude, season and panel tilt.',
    prerequisites: ['resource-performance'],
    lab: 'solar-geometry',
    labPrompt: 'At 45° north and near the equinox, set tilt to 45° at solar noon. Compare horizontal and tilted beam fractions. Move Solar time to midnight to check the horizon limit.',
    labModelNote: 'Tilt is toward the equator. Declination and direct normal irradiance are held constant during a day. The model uses ideal geometry without diffuse light, shading, or atmospheric refraction.',
    concepts: [
      ['Radiation received at a surface', String.raw`Irradiance is power per area (W/m²). Irradiation is its time integral (for example kWh/m²). Direct normal irradiance (DNI) is the beam on a surface perpendicular to the rays. Diffuse horizontal irradiance (DHI) is scattered sky radiation on a horizontal surface. Global horizontal irradiance is $\mathrm{GHI}=\mathrm{DNI}\max(0,\cos z)+\mathrm{DHI}$, with $z$ the angle from vertical.`],
      ['The path through the sky', String.raw`The Sun’s direction depends on where you are, the season and the time of day. The panel gets the strongest direct beam per square metre when it faces that beam squarely.

Latitude $\phi$ is positive north, declination $\delta$ is the latitude of the subsolar point and hour angle $H=15^\circ(t_{\rm solar}-12)$ is positive after solar noon. With consistent angle units, $\cos z=\sin\phi\sin\delta+\cos\phi\cos\delta\cos H$. Elevation is $90^\circ-z$. Convert clock time to apparent solar time using longitude and the equation of time, or start with solar time as in the lab.`],
      ['From horizontal to plane of array', 'For a sunlit surface multiply DNI by the positive part of the dot product of sun direction and panel normal. At night the beam is zero even if the extrapolated dot product is positive. Plane-of-array (POA) irradiance also includes sky diffuse and ground-reflected contributions. A tilt optimum depends on seasonal weather, shading, albedo and the hours of demand.'],
    ],
    example: ['Equinox at 45° north', 'At solar noon the elevation is 45°. With DNI of 800 W/m², the horizontal beam is about 566 W/m². A 45° equator-facing panel receives 800 W/m² of beam because its normal points toward the Sun. If DHI is 100 W/m², GHI is about 666 W/m².'],
    practice: [['A plane receives a mean 500 W/m² for 3 h. Compute irradiation.', '0.50 kW/m² × 3 h = 1.50 kWh/m² over the stated interval.']],
    check: ['With DNI of 600 W/m², elevation 30° and DHI of 80 W/m², what is GHI?', ['380 W/m²', '680 W/m²', '300 W/m²'], 0, 'Horizontal beam is 600 × sin 30° = 300 W/m². Add the diffuse term.'],
    sources: [chapter(4, 'solar resource'), sources.solar, sources.pvwatts],
  }),
  lesson({
    id: 'photovoltaic-curves',
    title: 'PV junctions, I–V curves and maximum power',
    summary: 'Relate light, temperature and electrical load to the operating point of a solar module.',
    outcome: 'Locate maximum power and interpret changes in the short-circuit and open-circuit endpoints.',
    prerequisites: ['solar-resource'],
    lab: 'pv-curves',
    intuition: 'A sunlit module delivers 9 A when the load holds it at 28 V and 7 A at 34 V. The first point yields 28 × 9 = 252 W, while the second yields 34 × 7 = 238 W. A higher voltage alone therefore tells us little about delivered power.',
    labPrompt: 'Reduce Irradiance while keeping Cell temperature fixed. Then raise Cell temperature. Compare short-circuit current, open-circuit voltage and peak power.',
    labModelNote: 'The lab uses a synthetic smooth knee with current proportional to uniform illumination and a linear voltage temperature coefficient. Real modules have temperature- and irradiance-dependent parameters, wiring losses and mismatch.',
    concepts: [
      ['Read the electrical endpoints', String.raw`At one end of the current–voltage curve, voltage is zero. At the other end, current is zero. A module delivering power to a load operates between those ends.

Short-circuit current $I_{sc}$ occurs at zero terminal voltage. Open-circuit voltage $V_{oc}$ occurs at zero terminal current. Both endpoints deliver zero watts. Between them the product $P=VI$ rises and falls. The fill factor $P_{\max}/(I_{sc}V_{oc})$ shows how much of the enclosing rectangle is useful. An equivalent circuit uses a light-generated current source, diode, and series and shunt resistance to model the knee. For the device physics behind the diode, see [Diodes, transistors and operating points](#course/electrical-engineering-fundamentals/diodes-transistors).`],
      ['Separate photo-generated charge', 'A photon with sufficient energy can create an electron–hole pair in a semiconductor. A junction creates an internal field that helps separate carriers, and selective contacts collect current through an external circuit. Photons below the band gap pass through or are otherwise lost, and excess photon energy can become heat. Recombination and resistance further reduce useful output. Single-junction, thin-film and tandem designs trade spectrum use, fabrication and cost.'],
      ['Track the moving peak', String.raw`Higher irradiance usually raises photocurrent strongly and changes voltage more slowly. Higher cell temperature usually reduces silicon module voltage and peak power at fixed irradiance. An MPPT (maximum power point tracker) adjusts the converter operating voltage or current as conditions change. Compare the products across operating points to locate a peak. If you use calculus, a smooth interior peak has zero slope, so $dP/dV=I+V(dI/dV)=0$. Partial shade can produce multiple peaks; local gradient search can settle at the wrong peak.`],
    ],
    example: ['Select a measured point', 'A module has Isc = 10 A and Voc = 40 V. At 28 V it delivers 9 A (252 W), and at 34 V it delivers 7 A (238 W). Of those two points, the first is better. If an independent sweep confirms 252 W is the true maximum, fill factor is 252/400 = 0.63.'],
    practice: [['What happens to electrical power if you move from the knee all the way to open circuit?', 'Current falls to zero, so voltage can rise while electrical power falls to zero.']],
    check: ['Which observation is consistent with warmer crystalline silicon at equal irradiance?', ['Typically lower open-circuit voltage', 'Always twice the peak power', 'An unchanged I–V curve'], 0, 'Warmer cells typically lose voltage and maximum power at equal irradiance.'],
    sources: [sources.pv, sources.diode],
  }),
  lesson({
    id: 'solar-systems',
    title: 'PV arrays, inverters and solar heat',
    summary: 'Follow energy from the collector to the AC meter or thermal load.',
    outcome: 'Calculate array nameplate and constrained AC output, and explain when each solar pathway applies.',
    prerequisites: ['photovoltaic-curves', 'conversion-limits'],
    figureAfter: 'Conversion to bus power',
    concepts: [
      ['Connect modules and manage mismatch', 'Identical modules in series add voltage at the same string current. Parallel strings add current at their shared voltage. A shaded series module can constrain the string. A bypass diode can conduct around a shaded substring at the cost of its voltage contribution. This can create steps in I–V and multiple power maxima. Use cold open-circuit voltage, hot maximum-power voltage and current limits when selecting an inverter window.'],
      ['Conversion to bus power', String.raw`An inverter converts direct current (DC) from the panels to alternating current (AC) for the electrical system. For a simple operating snapshot, $P_{ac}=\min(P_{ac,\mathrm{rated}},\eta_{\mathrm{inv}}P_{dc})$, where $P_{dc}$ is the available DC power at the maximum power point. Clipping limits output when unconstrained AC potential exceeds the rating. Balance of system (BOS) includes mounting, wiring, switchgear, monitoring and other ancillary equipment. For energy estimates, apply time-varying irradiance, temperature and soiling before integrating AC output. Compare monitored and modelled power at matching weather, timestamps and capacity; IEC 61724-1 describes PV monitoring classes.`],
      ['Collect heat directly or concentrate it', 'Solar water or air heating delivers useful heat without an electrical conversion stage, and passive design uses building orientation, glazing and thermal mass. Concentrating solar-thermal power (CSP) uses tracking mirrors and primarily DNI to heat a receiver. The heat can serve a load, feed hot storage, or drive a steam turbine. Receiver loss and the power cycle reduce achievable electrical output. Compare demand temperature, cooling needs and beam climate.'],
    ],
    example: ['A small array at one instant', 'Six identical modules rated at 256 W DC at their nameplate reference condition (1,000 W/m² and 25 °C cell temperature) form two parallel strings of three. At the reference maximum power point of 32 V and 8 A per module, the array has 96 V and 16 A, or 1,536 W available DC. With 96% inverter efficiency and a 1400 W AC rating, unconstrained output is 1474.56 W, so the meter sees 1400 W under the model.'],
    applications: 'Preview the research-station fixture. The 09:00 block uses a PV output fraction of 0.75 with an 8 kW nameplate. It contributes 6 kW AC for 3 h, or 18 kWh. The fraction already represents AC bus output per kW of DC nameplate. An additional inverter derate would count conversion twice.',
    practice: [['Can a solar thermal plant deliver electricity after sunset?', 'Yes if scheduled to draw from stored heat or another source. The receiver stops collecting beam energy, and inventory and plant limits determine the duration.']],
    check: ['What changes if a third identical string is put in parallel at the same operating point?', ['Voltage triples', 'Current increases by one string current', 'Each string loses its voltage'], 1, 'Parallel strings share voltage, and their currents add. Verify converter current and power limits.'],
    sources: [chapter(5, 'PV systems'), sources.pvwatts, sources.pvSpec, sources.csp],
  }),
];
