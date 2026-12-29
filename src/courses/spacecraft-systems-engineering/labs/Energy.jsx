import React, { useState } from 'react';
import {
  Arrow, DualStage, HaloLabel, Lab, PlotStage, Schematic, Slider, Trace, eclipseIntervals, fixed, format, percent, tone,
} from './LabParts.jsx';
import { energyTimeline } from './models.js';

const periodMin = 95.6;
const orbits = 3;
const watts = format('W');
const efficiency = 0.9;
const chargePercent = soc => soc >= 0.9995 && soc < 1 - 1e-12 ? '<100%' : percent(soc);

function Block({ x, y, w, h = 40, title, value, stroke }) {
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="5" fill={tone.card} stroke={stroke} strokeWidth="1.8" />
    <HaloLabel x={x + w / 2} y={y + 16} size={12.5} weight={700} fill={tone.ink} halo={tone.card}>{title}</HaloLabel>
    {value && <HaloLabel x={x + w / 2} y={y + 31} size={11} weight={500} mono fill={tone.muted} halo={tone.card}>{value}</HaloLabel>}
  </g>;
}

function flowWidth(power, scale) {
  return power > 0 ? 1.5 + 6 * Math.sqrt(Math.min(1, power / scale)) : 0;
}

function PowerFlow({ arrayPowerW, sunLoadW, eclipseLoadW, capacityWh, nominal }) {
  const net = arrayPowerW - sunLoadW;
  const chargeW = net > 0 ? net * efficiency : 0;
  const sunDrawW = net < 0 ? -net / efficiency : 0;
  const eclipseDrawW = eclipseLoadW / efficiency;
  const scale = Math.max(80, arrayPowerW, sunLoadW, eclipseDrawW);
  const shunting = nominal.shuntedWhByOrbit.at(-1) > 1e-9;
  return <Schematic width={320} height={256}
    label={`Power flow: array ${fixed(arrayPowerW, 0)} W to the bus, ${fixed(sunLoadW, 0)} W to loads in sunlight, battery ${chargeW > 0 ? 'charging at ' + fixed(chargeW, 1) + ' W if space permits' : sunDrawW > 0 ? 'supplying the difference' : 'idle'} and supplying ${fixed(eclipseDrawW, 1)} W in eclipse`}>
    <HaloLabel x={12} y={20} anchor="start" size={11} weight={600} mono fill={tone.signal}>SUNLIGHT</HaloLabel>
    <HaloLabel x={12} y={240} anchor="start" size={11} weight={600} mono fill={tone.blue}>ECLIPSE</HaloLabel>
    <line x1={10} x2={310} y1={128} y2={128} stroke={tone.grid} strokeDasharray="3 3" />

    <Block x={10} y={34} w={82} title="Array" value={watts(arrayPowerW)} stroke={tone.lime} />
    <Block x={119} y={86} w={82} h={84} title="Bus" stroke={tone.lime} />
    <Block x={228} y={34} w={82} title="Loads" value={watts(sunLoadW)} stroke={tone.lime} />
    <Block x={228} y={186} w={82} title="Loads" value={watts(eclipseLoadW)} stroke={tone.lime} />
    <Block x={10} y={186} w={82} title="Battery" value={fixed(capacityWh, 0) + ' Wh'} stroke={tone.blue} />

    {arrayPowerW > 0 && <Arrow x1={92} y1={54} x2={130} y2={92} color={tone.lime} head={12} width={flowWidth(arrayPowerW, scale)} />}
    <Arrow x1={190} y1={92} x2={228} y2={54} color={tone.lime} head={12} width={flowWidth(sunLoadW, scale)} />
    {eclipseLoadW > 0 && <Arrow x1={190} y1={164} x2={228} y2={202} color={tone.lime} head={12} width={flowWidth(eclipseLoadW, scale)} />}
    {chargeW > 0 && <Arrow x1={130} y1={160} x2={92} y2={196} color={tone.lime} head={12} width={flowWidth(chargeW, scale)} />}
    {sunDrawW > 0 && <Arrow x1={70} y1={186} x2={124} y2={140} color={tone.lime} head={12} width={flowWidth(sunDrawW, scale)} />}
    {eclipseDrawW > 0 && <Arrow x1={92} y1={218} x2={130} y2={168} color={tone.lime} head={12} width={flowWidth(eclipseDrawW, scale)} dashed="6 4" />}

    <HaloLabel x={160} y={124} size={11} mono fill={tone.ink}>{chargeW > 0 ? '+' + fixed(chargeW, 1) + ' W' : sunDrawW > 0 ? '−' + fixed(sunDrawW, 1) + ' W' : '0 W'}</HaloLabel>
    <HaloLabel x={160} y={139} size={10.6} weight={500} fill={tone.muted}>{sunDrawW > 0 ? "from battery" : chargeW > 0 ? "to battery" : "balanced"}</HaloLabel>
    <HaloLabel x={104} y={246} size={11} mono fill={tone.blue}>{(eclipseDrawW ? '−' : '') + fixed(eclipseDrawW, 1) + ' W'}</HaloLabel>
    {shunting && <>
      <Arrow x1={160} y1={86} x2={160} y2={50} color={tone.muted} width={1.6} dashed="3 3" />
      <HaloLabel x={160} y={40} size={10.5} weight={600} fill={tone.muted}>Not used</HaloLabel>
    </>}
  </Schematic>;
}

export default function Energy() {
  const [arrayPowerW, setArray] = useState(115);
  const [sunLoadW, setSun] = useState(53);
  const [eclipseLoadW, setEclipseLoad] = useState(48);
  const [capacityWh, setCapacity] = useState(120);
  const [eclipseMin, setEclipseMin] = useState(35.6);
  const params = { periodMin, eclipseMin, arrayPowerW, sunLoadW, eclipseLoadW, capacityWh, orbits };
  const nominal = energyTimeline(params);
  const low = energyTimeline({ ...params, chargeEfficiency: 0.85, dischargeEfficiency: 0.85 });
  const high = energyTimeline({ ...params, chargeEfficiency: 0.95, dischargeEfficiency: 0.95 });
  const asPercent = result => result.samples.map(([time, soc]) => [time, soc * 100]);
  const limitMet = !nominal.depleted && nominal.minSoc >= 0.70;
  const decision = nominal.depleted ? 'Battery supply exhausted' : nominal.minSoc < 0.70 ? 'Discharge limit exceeded' : 'Discharge limit met';
  const spare = nominal.shuntedWhByOrbit.at(-1) > 1e-9;
  const transitions = [
    ['Daylight end', nominal.sunEndSoc, periodMin - eclipseMin],
    ['Next sunrise', nominal.sunriseSoc, periodMin],
  ];
  const badge = 'Discharge ' + percent(nominal.maxDepthOfDischarge) + (nominal.depleted ? ' · DEPLETED' : limitMet ? ' · PASS' : ' · OVER 30%');
  return <Lab scope="Watch the battery through three orbits. The team aims to use at most 30% of a full charge."
    controls={<>
      <Slider name="Array power at the bus" min={0} max={150} value={arrayPowerW} onChange={setArray} format={watts} />
      <Slider name="Sunlit load" min={15} max={80} value={sunLoadW} onChange={setSun} format={watts} />
      <Slider name="Eclipse load" min={0} max={75} value={eclipseLoadW} onChange={setEclipseLoad} format={watts} />
      <Slider name="Nameplate capacity" min={35} max={200} value={capacityWh} onChange={setCapacity} format={format('Wh')} />
      <Slider name="Eclipse duration" min={0} max={45} step={0.1} value={eclipseMin} onChange={setEclipseMin} format={format('min', 1)} />
    </>}
    metrics={[
      ['Minimum charge', percent(nominal.minSoc), limitMet ? 'success' : 'danger'],
      ['Maximum depth of discharge', percent(nominal.maxDepthOfDischarge), limitMet ? 'success' : 'danger'],
      ['Unused array energy over three orbits', fixed(nominal.shuntedWh, 2) + ' Wh'],
      ['Recharge check', nominal.recharges ? 'At full charge at final sunlight exit' : 'Below full at final sunlight exit', nominal.recharges ? 'success' : 'signal'],
      ['Decision', decision, limitMet ? 'success' : 'danger'],
    ]}
    assumptions="Charge and discharge efficiencies are both 90% nominal. The band tests 85% and 95%. The model omits ageing, temperature and charge-rate limits. An exhausted result means some load was unserved."
    headers={['Stage', 'Nominal charge', '85% efficiency', '95% efficiency']}
    rows={[
      ...nominal.sunEndSoc.map((soc, index) => ['Sunlight exit ' + (index + 1), chargePercent(soc), chargePercent(low.sunEndSoc[index]), chargePercent(high.sunEndSoc[index])]),
      ...nominal.sunriseSoc.map((soc, index) => [(eclipseMin ? 'Sunrise after orbit ' : 'End of orbit ') + (index + 1), chargePercent(soc), chargePercent(low.sunriseSoc[index]), chargePercent(high.sunriseSoc[index])]),
      ['Minimum charge', percent(nominal.minSoc), percent(low.minSoc), percent(high.minSoc)],
      ['Final charge', percent(nominal.finalSoc), percent(low.finalSoc), percent(high.finalSoc)],
    ]}>
    <DualStage>
      <PlotStage formula="Stored share of full charge" status={badge} tone={limitMet ? 'success' : 'danger'}
        captionLeft="Amber sunlight · blue eclipse" captionRight={'Orbit ' + periodMin + ' min'}>
        <Trace label="Battery state of charge through three orbits, eclipse intervals and minimum charge limit" xLabel="Time (min)" yLabel="Charge (%)"
          xRange={[0, periodMin * orbits]} yRange={[0, 100]} xTicks={[0, 95.6, 191.2, 286.8]} yTicks={[0, 25, 50, 75, 100]}
          lines={[{ name: '90% efficiency', data: asPercent(nominal) }]}
          limits={[{ name: '70% minimum charge', value: 70 }]}
          band={{ label: '85–95% efficiency cases', lower: asPercent(low), upper: asPercent(high), tone: tone.teal }}
          overlay={(x, y) => transitions.map(([name, values, offset]) => values.map((value, i) =>
            <circle key={name + i} cx={x(i * periodMin + offset)} cy={y(value * 100)} r={3.5} fill={tone.blue} stroke={tone.plot} />))}
          orbits={{ periodMin, sunMin: periodMin - eclipseMin, count: orbits }}
          intervals={eclipseIntervals(periodMin, periodMin - eclipseMin, orbits)} intervalLabel="Eclipse intervals" />
        {transitions.map(([name, values], i) =>
          <div className="spacecraft-stage-foot" key={name}>
            {i && !eclipseMin ? 'Orbit end' : name}
            <div>{values.map(chargePercent).join(' / ')}</div>
          </div>)}
      </PlotStage>
      <PlotStage formula="Power in orbit 3" status={!nominal.recharges ? 'NOT FULLY RECHARGED' : spare ? 'SPARE ARRAY POWER' : 'NO SURPLUS'}
        tone={nominal.recharges ? 'primary' : 'signal'} captionLeft={eclipseMin > 0 ? '90% efficient in each direction' : 'No eclipse this orbit'}>
        <PowerFlow arrayPowerW={arrayPowerW} sunLoadW={sunLoadW} eclipseLoadW={eclipseMin > 0 ? eclipseLoadW : 0} capacityWh={capacityWh} nominal={nominal} />
      </PlotStage>
    </DualStage>
  </Lab>;
}
