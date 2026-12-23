import React from 'react';
import { ControlGroup, LabInstrument, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Drawing } from '../../../components/lab/SystemFigure.jsx';
import { Axis, Note, plot, tone } from '../figures/parts.jsx';
import { quantity, useSettings } from './controls.jsx';
import { cloudGb, localGb, monthlyCosts } from './fleet-model.js';

const maxPrice = 16;
const maxCost = 200;

function CostDrawing({ settings, costs }) {
  return <Drawing height={378} maxWidth={640} label={`At ${settings.price} units per gigabyte, the cloud design costs ${costs.cloud.toFixed(0)} and the local design ${costs.local.toFixed(0)} units a month. They cost the same at ${costs.breakEven.toFixed(2)} units per gigabyte.`}>
    {width => {
      const x = price => 44 + price * (width - 62) / maxPrice;
      const y = cost => 206 - cost * 172 / maxCost;
      const bar = cost => 14 + cost * (width - 80) / maxCost;
      const { price } = settings;
      const crosses = costs.breakEven <= maxPrice;
      const cloudWins = costs.cloud < costs.local;
      return <>
        <Note x={14} y={16} anchor="start">Cost a month (units)</Note>
        {[0, 100, 200].map(cost => <g key={cost}><path d={`M44 ${y(cost)}H${width - 18}`} stroke={cost ? c.grid : c.axis} /><Note x={38} y={y(cost) + 5} anchor="end" mono weight={500} tone={c.muted}>{cost}</Note></g>)}
        <path d={plot([[x(0), y(0)], [x(maxPrice), y(cloudGb * maxPrice)]])} stroke={tone.link} strokeWidth="3" /><path d={plot([[x(0), y(costs.fixed)], [x(maxPrice), y(costs.fixed + localGb * maxPrice)]])} stroke={tone.compute} strokeWidth="3" />
        {crosses && <><path d={`M${x(costs.breakEven)} ${y(cloudGb * costs.breakEven)}V206`} stroke={tone.wait} strokeWidth="2" strokeDasharray="5 4" /><circle cx={x(costs.breakEven)} cy={y(cloudGb * costs.breakEven)} r="6.5" fill={c.plot} stroke={tone.wait} strokeWidth="2.8" /></>}
        <path d={`M${x(price)} 30V206`} stroke={c.ink} strokeWidth="2" /><circle cx={x(price)} cy={y(costs.cloud)} r="5" fill={tone.link} /><circle cx={x(price)} cy={y(costs.local)} r="5" fill={tone.compute} />
        <Axis x={x} y={206} ticks={[0, 4, 8, 12, 16]} unit="link price (units per GB)" />
        <Note x={14} y={270} anchor="start">At this price, each month</Note>
        {[['Cloud', [[costs.cloud, tone.link]], costs.cloud], ['Local', [[costs.purchase, tone.compute], [settings.support, tone.idle], [localGb * price, tone.link]], costs.local]].map(([name, parts, total], row) => {
          let start = 0;
          const top = 280 + row * 44;
          const best = (row === 0) === cloudWins;
          return <g key={name}><Note x={14} y={top + 12} anchor="start" tone={best ? tone.decision : c.ink}>{best ? `${name}, cheaper` : name}</Note>
            {parts.map(([cost, color], index) => { const from = start; start += cost; return cost > 0 && <rect key={index} x={bar(from)} y={top + 18} width={bar(start) - bar(from)} height="18" fill={color} fillOpacity=".45" stroke={color} strokeWidth="1.3" />; })}
            <Note x={bar(total) + 7} y={top + 32} anchor="start">{total.toFixed(0)}</Note></g>;
        })}
      </>;
    }}
  </Drawing>;
}

export default function CostLab(options) {
  const [settings, set] = useSettings({ price: 8, upfront: 600, months: 36, support: 20 }, options);
  const costs = monthlyCosts(settings);
  const gap = costs.cloud - costs.local;
  return (
    <LabInstrument className="system-lab edge-lab">
      <PlotStage formula="recognise smoke in the cloud or on the gateway" status={gap >= 0 ? 'Local is cheaper' : 'Cloud is cheaper'} tone={gap >= 0 ? 'success' : 'primary'}>
        <CostDrawing settings={settings} costs={costs} />
      </PlotStage>
      <Legend items={[['Cloud design, link charges', tone.link], ['Local design, gateway', tone.compute], ['Site support', tone.idle, 'band'], ['Same cost', tone.wait, 'dot'], ['Your price', c.ink]]} />
      <ControlGroup title="What you are not sure about">
        <Slider name="Link price" value={settings.price} min={0} max={maxPrice} step={0.5} format={value => value + ' units/GB'} onChange={value => set('price', value)} />
        <Slider name="Extra purchase" value={settings.upfront} min={0} max={1200} step={60} format={value => value + ' units'} onChange={value => set('upfront', value)} />
        <Slider name="Service life" value={settings.months} min={12} max={60} step={6} format={value => value + ' months'} onChange={value => set('months', value)} />
        <Slider name="Monthly support" value={settings.support} min={0} max={60} step={2} format={value => value + ' units'} onChange={value => set('support', value)} />
      </ControlGroup>
      <div aria-live="polite">
        <p className="edge-event">{Math.abs(gap) < 0.5 ? 'Both designs cost almost the same.' : `The ${gap > 0 ? 'local' : 'cloud'} design saves ${Math.abs(gap).toFixed(1)} units a month.`}</p>
        <Metrics items={[['Same cost at', quantity(costs.breakEven, 'units/GB')], ['Gateway cost a month', quantity(costs.purchase, 'units', 1)], ['Data saved a month', quantity(cloudGb - localGb, 'GB', 2)]]} />
      </div>
      <p className="lab-caption">The cloud design sends every image of two cameras, 10.37 GB in 30 days. The local design sends results and one image an hour from each camera, 0.19 GB.</p>
    </LabInstrument>
  );
}
