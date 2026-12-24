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
    conceptFigures: {
      'Energy accumulates, power measures rate': 'two-loads',
      'Read a load trace': 'hidden-peak',
      'Draw the meter boundary': 'meter-boundary',
    },
    lab: 'load-day',
    labPrompt: 'Move the time of day through the treatment from 13:00 to 16:00. What happens to the slope of the meter line? Then halve the treatment power and double its time. Which numbers change and which stay the same?',
    labModelNote: 'The base load is flat. Real loads jump about inside every hour.',
    concepts: [
      ['Energy accumulates, power measures rate', String.raw`A pump’s power tells you how fast it uses energy while running. Its energy use also depends on how long it runs. A short burst can call for a large supply even when it uses little total energy.

**Energy** is the total amount used or delivered. **Power** is the rate, or how fast that happens. One watt (W) is one joule per second. A kilowatt (kW) is 1000 W. At constant power, energy is $E=P\Delta t$, where $E$ is in kWh when $P$ is in kW and $\Delta t$ is in hours. One kWh equals 3.6 MJ.

At a DC terminal, $P=VI$ with volts and amperes giving watts. Use the product at each instant if the voltage or current varies.`],
      ['Read a load trace', String.raw`A **load** is anything that uses electricity. A load trace is a record of its power through the day. Each block shows the mean power over its interval. The sum $E=\sum_i P_i\Delta t_i$ gives total energy if each block covers its stated duration. The true peak can be higher than the highest block, because a mean hides short bursts. A smaller averaging interval or a separate peak measurement matters for equipment ratings.`],
      ['Draw the meter boundary', 'A meter only counts what passes through it, so say where it sits. Direct current (DC) flows one way, as from a battery. Alternating current (AC) reverses many times a second, as in a wall socket. Keep AC load, DC production and stored energy apart. A heater inside a plant uses part of the output before the export meter sees it.\n\nBefore you combine meter readings, use the same timestamps, the same units and the same rule for which direction counts as positive. Mark missing intervals explicitly and investigate clock changes and resets. A blank row can represent a failed logger.'],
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
    intuition: 'Pour water through a chain of leaky buckets. Each bucket passes on most of what it gets, and what reaches the end is less than any single leak suggests. Energy conversion works the same way. Heat has one more rule: some of it must always be thrown away.',
    conceptFigures: {
      'Track energy in every form': 'steady-balance',
      'Apply the second law': ['carnot-curve', 'heat-pump-flows'],
    },
    lab: 'heat-machine',
    labPrompt: 'The lab opens on the worked example: 600 K, 300 K and 35% of the heat turned into work. Raise the hot side to 900 K. Then switch to the heat pump and raise the cold side, which is the outdoor air. Why does the heat pump like a small gap and the engine a large one?',
    labModelNote: 'Quality is the share of the reversible limit that the machine reaches. It is set by hand here. In a real machine it changes with size and conditions.',
    concepts: [
      ['Track energy in every form', String.raw`The first law says energy is conserved. Count the energy that comes in, the energy that goes out, and any change in what the device stores. **Steady state** means that nothing inside is filling up or running down. In that case a device receiving 100 kW and delivering 80 kW of electrical power must send the remaining 20 kW elsewhere, often as heat.

Heat moves in three ways: **conduction** through a material, **convection** with a moving fluid, and **radiation** as light or infrared. **Efficiency** is the useful output divided by the input. Decide what counts as useful before writing $\eta=E_{\mathrm{useful}}/E_{\mathrm{in}}$.`],
      ['Follow the conversion chain', 'Draw three arrows across the whole plant boundary. In the figure, 100 kW heat enters and 31.5 kW of useful electricity and 68.5 kW of rejected heat leave.\n\nThe 35 kW shaft transfer connects the engine and generator inside the boundary. The two devices reject 65 and 3.5 kW respectively, which sum to the outgoing heat arrow.\n\nYou can multiply the efficiencies of the stages when everything that leaves one stage enters the next. Count pumps, a second energy source or a change in stored energy separately. Insulation can reduce heat loss. Rejected heat can also be useful if a nearby process really needs it.'],
      ['Apply the second law', String.raw`A **heat engine** takes heat from something hot, turns part of it into work and passes the rest to something cold. The **second law** of thermodynamics says that some heat must always be passed on. For an engine that repeats its cycle between reservoirs at absolute temperatures $T_h$ and $T_c$ measured from absolute zero ($T$ in kelvin = reading in °C + 273.15), the best possible efficiency, called the **Carnot limit**, is $\eta_C=1-T_c/T_h$.

That limit belongs to a **reversible** engine, an ideal one with no friction and no wasted temperature difference. Real heat exchangers need temperature differences, and turbines and pumps dissipate work.

A **heat pump** runs the other way. It uses work to move heat from a cold place to a warm one. Its **coefficient of performance** (COP) is the heat delivered divided by the work put in. A heat pump delivering 12 kW of heat with 4 kW of electrical input draws the other 8 kW from outdoors and has a COP of 3. Compare that with a heat engine, whose work output is a fraction of its incoming heat.`],
    ],
    example: ['Heat, shaft and generator', 'A 100 kW heat stream drives a 35%-efficient engine at fixed operating conditions. A 90%-efficient generator delivers 31.5 kW. At 600 K hot and 300 K cold, a reversible engine could deliver at most 50 kW of shaft work from that input. The 90% generator lowers even that ideal engine case to 45 kW electrical.'],
    practice: [['A heat pump supplies 9 kWh of heat from 3 kWh of electricity. Find the heat moved from outdoors.', 'For a steady balance with no other flows, 9 − 3 = 6 kWh comes from outdoors. Heating COP is 3.']],
    check: ['An engine works between 500 K and 300 K. What is its best possible efficiency?', ['60%', '25%', '40%'], 2, 'Use absolute temperatures. The ratio 300/500 is the reversible rejected fraction.'],
    sources: [chapter(6, 'solar thermal and heat engines'), sources.syllabus],
  }),
  lesson({
    id: 'resource-performance',
    title: 'Capacity factor, variability and net energy',
    summary: 'Interpret production against nameplate, outage time, area and energy investment.',
    outcome: 'Choose a metric and reporting boundary for a resource comparison.',
    prerequisites: ['conversion-limits'],
    intuition: 'A shop can be open every day and still have few customers. A wind turbine can be ready every day and still meet little wind. To compare projects fairly, ask which of these a number describes.',
    conceptFigures: {
      'Capacity factor and availability': 'capacity-availability',
      'Variability and density': ['order-matters', 'power-density'],
      'Net energy and developable potential': ['energy-return', 'shrinking-potential'],
    },
    concepts: [
      ['Capacity factor and availability', String.raw`A turbine that could run all year may still generate far less than its rated power for much of the year. Availability measures time ready to run. Capacity factor compares energy actually produced with energy from running at full rated power for the whole period.

**Nameplate** means the rated power printed on the machine. Capacity factor is $E_{\mathrm{net}}/(P_{\mathrm{rated}}\Delta t)$ for a chosen meter, rating and period. **Availability** is the fraction of time that the equipment is able to run. A turbine can be ready in calm weather and still deliver zero. **Curtailment** is output that the plant could have made but was told to hold back. Record how these events are classified.`],
      ['Variability and density', 'A **distribution** tells how often a resource reaches each level. A **chronology** keeps the order of events. It tells when each level comes, and whether two resources or the load change together.\n\nAnnual energy and a distribution both hide how many bad hours come in a row.\n\n**Power density** can mean three things: power per square metre facing the flow, average power per square metre of land, or power per kilogram of a device. When it is about land, say which land is counted.'],
      ['Net energy and developable potential', 'Energy return on investment (EROI) divides lifetime delivered energy by the energy invested to make it available. Compare projects only when both counts use the same kind of energy and include the same stages, such as manufacturing, transport and operation.\n\nThe physical potential of a region also shrinks at each step. Some places cannot be built on, machines have limits, some sites cost too much and some are not wanted by the people nearby.'],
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
    intuition: 'Hold a torch straight above a table and it makes a small bright circle. Tilt the torch and the same light spreads into a longer, dimmer patch. A solar panel sees the Sun in the same way.',
    conceptFigures: {
      'Radiation received at a surface': 'three-sunlights',
      'The path through the sky': 'noon-heights',
      'From horizontal to plane of array': 'beam-spread',
    },
    lab: 'solar-geometry',
    labPrompt: 'At 45° north and an equinox noon, move the tilt from 30° to 45°. The panel now faces the Sun. Keep it there and move the solar time to 08:00, and then to midnight. Next, set the declination to −23.4° and find the best tilt for noon.',
    labModelNote: 'Tilt is towards the equator. The full beam is taken as equally strong at every hour. Sky light, shade and the air are left out.',
    concepts: [
      ['Radiation received at a surface', String.raw`**Irradiance** is the power of sunlight on each square metre (W/m²). **Irradiation** is that power added up over time (for example kWh/m²).

Sunlight arrives in two parts. **Direct normal irradiance** (DNI) is the beam from the Sun, measured on a surface that faces it squarely. **Diffuse horizontal irradiance** (DHI) is light scattered by the sky onto level ground. Together they make **global horizontal irradiance** (GHI), the total on level ground: $\mathrm{GHI}=\mathrm{DNI}\max(0,\cos z)+\mathrm{DHI}$, where $z$ is the angle between the Sun and straight up. The $\max$ keeps the beam at zero when the Sun is below the horizon.`],
      ['The path through the sky', String.raw`The Sun’s direction depends on where you are, the season and the time of day. The panel gets the strongest direct beam per square metre when it faces that beam squarely.

Three angles are enough. Latitude $\phi$ is positive north. **Declination** $\delta$ is the latitude where the Sun is straight overhead at noon, and it changes with the season. The **hour angle** $H=15^\circ(t_{\rm solar}-12)$ turns 15° each hour from **solar noon**, when the Sun is highest. With consistent angle units, $\cos z=\sin\phi\sin\delta+\cos\phi\cos\delta\cos H$.

**Elevation**, the height of the Sun above the horizon, is $90^\circ-z$. Convert clock time to apparent solar time using longitude and a small seasonal correction called the equation of time, or start with solar time as in the lab.`],
      ['From horizontal to plane of array', 'A panel’s **normal** is the direction that points straight out of its face. Multiply DNI by the cosine of the angle between the normal and the Sun. When the Sun is behind the panel or below the horizon, the beam is zero.\n\n**Plane-of-array** (POA) irradiance is the total on the tilted panel. It adds light from the sky and light reflected by the ground. The best tilt depends on seasonal weather, shade, how bright the ground is and when the energy is needed.'],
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
    intuition: 'A sunlit module delivers 9 A when the load holds it at 28 V and 7 A at 34 V. The first point yields 28 × 9 = 252 W, while the second yields 34 × 7 = 238 W. A higher voltage alone therefore tells us little about delivered power.',
    conceptFigures: {
      'Read the electrical endpoints': 'power-rectangle',
      'Separate photo-generated charge': 'cell-junction',
      'Track the moving peak': 'two-peaks',
    },
    lab: 'pv-curves',
    labPrompt: 'Start at 20 V and raise the voltage until the power stops growing. How much power do you lose if you go 5 V further? Then lower the irradiance, and after that raise the cell temperature. Which end of the current curve moves each time?',
    labModelNote: 'The curve has a smooth, invented knee. Voltage falls by 0.12 V for each °C, and current follows the light exactly. Real modules differ in detail.',
    concepts: [
      ['Read the electrical endpoints', String.raw`At one end of the current–voltage curve, voltage is zero. At the other end, current is zero. A module delivering power to a load operates between those ends.

Short-circuit current $I_{sc}$ occurs at zero terminal voltage. Open-circuit voltage $V_{oc}$ occurs at zero terminal current. Both endpoints deliver zero watts. Between them the product $P=VI$ rises and falls. The curve bends sharply at its **knee**, and the maximum power is near there. The **fill factor** $P_{\max}/(I_{sc}V_{oc})$ shows how much of the enclosing rectangle is useful.

Engineers model the curve with an equivalent circuit: a current source driven by light, a diode and two resistances. For the device physics behind the diode, see [Diodes, transistors and operating points](#course/electrical-engineering-fundamentals/diodes-transistors).`],
      ['Separate photo-generated charge', 'Light arrives in small packets called **photons**. A photon with enough energy can free an electron in the silicon and leave a gap, called a **hole**, that acts like a positive charge. A **junction** is where two differently treated layers of silicon meet. It has an electric field that helps to separate the electrons from the holes. Metal contacts then collect them and send the current through the outside circuit.\n\nThe **band gap** is the smallest energy that can free an electron. Photons with less energy are lost, and any extra energy becomes heat. Some electrons fall back into holes before they are collected, which is called **recombination**. A **tandem** cell stacks two materials so that each uses a different part of the light. It wastes less but is harder to make.'],
      ['Track the moving peak', String.raw`Higher irradiance usually raises the current made by light strongly and changes voltage more slowly. Higher cell temperature usually reduces silicon module voltage and peak power at fixed irradiance. An MPPT (maximum power point tracker) adjusts the converter operating voltage or current as conditions change. Compare the products across operating points to locate a peak.

If you use calculus, the slope is zero at a smooth peak, so $dP/dV=I+V(dI/dV)=0$. Partial shade can produce several peaks. A tracker that only climbs from where it stands can stop on a lower one.`],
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
    intuition: 'Batteries in a torch sit in a row so that their voltages add up. Solar modules are joined in rows for the same reason. After that, everything they make must fit through one inverter.',
    conceptFigures: {
      'Connect modules and manage mismatch': ['series-parallel', 'shaded-string'],
      'Collect heat directly or concentrate it': 'heat-routes',
    },
    lab: 'inverter-day',
    labPrompt: 'With 8 kW of panels and a 5 kW inverter, move the time to noon and see what is cut off. Then lower the inverter rating to 4 kW. How much of the day’s energy is lost? Is it as much as the drop in rating?',
    labModelNote: 'The Sun follows a smooth curve from 06:00 to 18:00. The inverter passes 96% at every load.',
    concepts: [
      ['Connect modules and manage mismatch', 'Modules joined end to end are in **series** and form a **string**. Their voltages add and they all carry the same current. Strings side by side are in **parallel**. Their currents add at a shared voltage.\n\nOne shaded module can hold back its whole string. A **bypass diode** gives the current a way round the shaded part, but the voltage of that part is lost. The power curve can then have more than one peak.\n\nAn inverter accepts only a range of voltages. Check the highest string voltage on the coldest day, the lowest on a hot day, and the current.'],
      ['Conversion to bus power', String.raw`An inverter converts direct current (DC) from the panels to alternating current (AC) for the electrical system. For one moment of operation, $P_{ac}=\min(P_{ac,\mathrm{rated}},\eta_{\mathrm{inv}}P_{dc})$, where $P_{dc}$ is the available DC power at the maximum power point.

**Clipping** is the output lost when the panels could supply more than the inverter’s rating. Balance of system (BOS) includes mounting, wiring, switches and safety breakers, monitoring and other supporting equipment.

To estimate energy, work through the changing sunlight, temperature and dirt hour by hour, and then add up the AC output. When you check a real plant against a model, use the same weather, times and capacity. The standard IEC 61724-1 describes classes of PV monitoring.`],
      ['Collect heat directly or concentrate it', 'Solar water or air heating delivers useful heat without an electrical conversion stage, and **passive design** uses the direction of a building, its windows and heavy walls that store warmth.\n\nConcentrating solar-thermal power (CSP) uses tracking mirrors and primarily DNI to heat a receiver. The heat can serve a load, feed hot storage, or drive a steam turbine. The receiver loses heat and the turbine passes some on, so less leaves as electricity. Compare the temperature that is needed, the cooling water and how clear the sky is.'],
    ],
    example: ['A small array at one instant', 'Six identical modules rated at 256 W DC at their nameplate reference condition (1,000 W/m² and 25 °C cell temperature) form two parallel strings of three. At the reference maximum power point of 32 V and 8 A per module, the array has 96 V and 16 A, or 1,536 W available DC. With 96% inverter efficiency and a 1400 W AC rating, unconstrained output is 1474.56 W, so the meter sees 1400 W under the model.'],
    applications: 'Preview the research-station example. The 09:00 block uses a PV output fraction of 0.75 with a rated DC power of 8 kW. It contributes 6 kW AC for 3 h, or 18 kWh. The fraction already represents AC bus output per kW of rated DC power. A further reduction for the inverter would count conversion twice.',
    practice: [['Can a solar thermal plant deliver electricity after sunset?', 'Yes if scheduled to draw from stored heat or another source. The receiver stops collecting beam energy, and inventory and plant limits determine the duration.']],
    check: ['What changes if a third identical string is put in parallel at the same operating point?', ['Voltage triples', 'Current increases by one string current', 'Each string loses its voltage'], 1, 'Parallel strings share voltage, and their currents add. Verify converter current and power limits.'],
    sources: [chapter(5, 'PV systems'), sources.pvwatts, sources.pvSpec, sources.csp],
  }),
];
