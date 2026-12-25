import React, { useState } from 'react';
import { c, ControlGroup, Curve, Drawing, FigurePlot, Guide, Key, Lab, Legend, Metrics, PlotStage, Slider, StagePair, tone } from './LabParts.jsx';
import { lockerEnergy } from './models.js';

const gj = value => value.toFixed(1) + ' GJ';
export default function LockerLab() {
  const [years, setYears] = useState(5);
  const [replaceUpstream, setReplaceUpstream] = useState(9);
  const [replaceSite, setReplaceSite] = useState(3);
  const [repairUpstream, setRepairUpstream] = useState(0);
  const inputs = { repairSite: 4.5, replaceSite, repairUpstream, replaceUpstream };
  const { repair, replace, level } = lockerEnergy(inputs);
  const [keep, swap] = [repair(years), replace(years)];
  const gap = keep - swap;
  const status = Math.abs(gap) < 0.005 ? 'the same total' : `${gap > 0 ? 'replacing' : 'repairing'} uses ${gj(Math.abs(gap))} less`;
  const bars = [['repair', repairUpstream, 4.5 * years, tone.work], ['replace', replaceUpstream, replaceSite * years, tone.private]];
  return <Lab caption="The first picture stacks electricity used elsewhere, to make and deliver parts, below electricity used at the library. The second follows both totals year by year. The lines start apart because of what happens elsewhere, and their slopes show the use at the library.">
    <StagePair>
      <PlotStage formula={`Total after ${years} ${years === 1 ? 'year' : 'years'}`} status={status}><Drawing height={280} maxWidth={460} label={`Repair ${gj(keep)} and replace ${gj(swap)} after ${years} years.`}>{width => <FigurePlot x={48} y={32} w={width - 62} h={206} xDomain={[0.4, 2.6]} yDomain={[0, 105]} xTicks={[[1, 'repair'], [2, 'replace']]} yTicks={[0, 25, 50, 75, 100]} yLabel="Electricity (GJ)">{(px, py) => bars.map(([name, upstream, site], k) => { const half = Math.min(44, (width - 62) / 6); return <g key={name}>{upstream > 0 && <rect x={px(k + 1) - half} y={py(upstream)} width={2 * half} height={py(0) - py(upstream)} fill={tone.harm} fillOpacity=".25" stroke={tone.harm} strokeWidth="1.8" />}<rect x={px(k + 1) - half} y={py(upstream + site)} width={2 * half} height={py(0) - py(site)} fill={tone.burden} fillOpacity=".3" stroke={tone.burden} strokeWidth="1.8" /></g>; })}</FigurePlot>}</Drawing><Key><Legend items={[['at the library', tone.burden], ['used elsewhere', tone.harm]]} /></Key></PlotStage>
      <PlotStage formula="Year by year" status={level === 'always' ? 'always equal' : level === null || level > 15 ? 'no meeting point here' : level === 0 ? 'level at the start' : `level after ${level.toFixed(1)} years`}><Drawing height={280} maxWidth={460} label={`Repair starts at ${gj(repairUpstream)} and replace at ${gj(replaceUpstream)}.`}>{width => <FigurePlot x={48} y={32} w={width - 66} h={190} xDomain={[0, 15]} yDomain={[0, 105]} xTicks={[0, 5, 10, 15]} yTicks={[0, 25, 50, 75, 100]} xLabel="Years in use" yLabel="Electricity (GJ)">{(px, py) => <><Guide d={`M${px(years)} ${py(0)}V${py(105)}`} /><Curve points={[[0, repair(0)], [15, repair(15)]]} px={px} py={py} tone={tone.work} /><Curve points={[[0, replace(0)], [15, replace(15)]]} px={px} py={py} tone={tone.private} dash="7 4" />{typeof level === 'number' && level <= 15 && <circle cx={px(level)} cy={py(repair(level))} r="6.5" fill={c.plot} stroke={tone.unknown} strokeWidth="2.6" />}</>}</FigurePlot>}</Drawing><Key><Legend items={[['repair', tone.work], ['replace, dashed', tone.private]]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Estimates"><Slider name="Years of service" min={1} max={15} value={years} onChange={setYears} /><Slider name="Making the new lockers" min={0} max={20} value={replaceUpstream} onChange={setReplaceUpstream} format={gj} /><Slider name="New lockers, use each year" min={1} max={5.5} step={0.5} value={replaceSite} onChange={setReplaceSite} format={gj} /><Slider name="Making repair parts" min={0} max={10} value={repairUpstream} onChange={setRepairUpstream} format={gj} /></ControlGroup>
    <Metrics items={[['Repair, total', gj(keep)], ['Replace, total', gj(swap)], ['Saved at the library', gj((4.5 - replaceSite) * years).replace('-', '−')]]} />
  </Lab>;
}
