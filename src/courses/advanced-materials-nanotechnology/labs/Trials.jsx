import React, { useState } from 'react';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { Lab, PlotStage, Schematic, Select, format } from './LabParts.jsx';
import { Convention, Tiles, HeatPaths } from '../figures/carbon.jsx';
import { FilterPlot } from '../figures/manufacturing.jsx';
import { Mass, Years, BreakEven } from '../figures/service.jsx';
import { electrodeCapacity, panelEnergy, filterTest, filmStrip, sheetConvention, supportLoss } from './models.js';

function Trial({ tone, status, title, height, metrics, scope, children, controls, headers, rows }) {
  const reading = metrics.map((pair) => pair.join(' ')).join('. ');
  return (
    <Lab {...{ metrics, scope, controls, headers, rows }}>
      <PlotStage formula={title} tone={tone} status={status ?? metrics.at(-1).join(' · ')}>
        <Schematic width={400} height={height} label={title + '. ' + reading + '. ' + scope}>
          {children}
        </Schematic>
      </PlotStage>
    </Lab>
  );
}

export function Thickness() {
  const [t, set] = useState(0.335);
  const { modulus, strength } = sheetConvention(t);
  return (
    <Trial
      title="Same sheet and load"
      height={305}
      controls={
        <Slider
          name="Reporting thickness"
          min={0.3}
          max={0.6}
          step={0.005}
          value={t}
          onChange={set}
          format={format('nm', 3)}
        />
      }
      metrics={[
        ['Sheet stiffness', '340 N/m'],
        ['Breaking stress', format('GPa')(strength)],
        ['Equivalent modulus', format('GPa')(modulus)],
      ]}
      scope="Each bar starts at zero. Dashed marks keep the original 0.335 nm result in view. Dividing the same force per width by a larger thickness gives a smaller value in pascals. The sheet has not changed."
      headers={['Thickness (nm)', 'Modulus (GPa)', 'Breaking stress (GPa)']}
      rows={[...new Set([0.335, t, 0.5])].map((v) => {
        const r = sheetConvention(v);
        return [v.toFixed(3), r.modulus.toFixed(3), r.strength.toFixed(3)];
      })}
    >
      <Convention thickness={t} />
    </Trial>
  );
}

export function Squares() {
  const [length, setLength] = useState(30),
    [width, setWidth] = useState(10);
  const { squares, resistance } = filmStrip(length, width);
  return (
    <Trial
      title="Uniform film · 30 Ω per square"
      height={258}
      controls={
        <>
          <Slider name="Film length" min={10} max={60} value={length} onChange={setLength} format={format('mm')} />
          <Slider name="Film width" min={5} max={20} value={width} onChange={setWidth} format={format('mm')} />
        </>
      }
      metrics={[
        ['Squares', squares.toFixed(3)],
        ['Resistance', format('Ω', 2)(resistance)],
      ]}
      scope="Divide length by width to count squares. Each whole square contributes 30 Ω in series. A partial square contributes the same fraction of 30 Ω. The contacts cover the full ends and add no resistance."
      headers={['Length (mm)', 'Width (mm)', 'Squares', 'Resistance (Ω)']}
      rows={[[length, width, squares.toFixed(5), resistance.toFixed(4)]]}
    >
      <Tiles length={length} width={width} />
    </Trial>
  );
}

export function Supports() {
  const [count, set] = useState(2);
  const r = supportLoss(count);
  return (
    <Trial
      title="Heat through parallel paths"
      height={289}
      controls={<Slider name="Number of supports" min={0} max={4} value={count} onChange={set} />}
      metrics={[
        ['Insulation', '0.40 W'],
        ['Supports', format('W', 2)(r.supports)],
        ['Total loss', format('W', 2)(r.total)],
      ]}
      scope={
        (count < 2 ? 'The insulation carries more heat.' : 'The supports together carry more heat.') +
        ' At this fixed temperature difference of 20 K, each support adds 0.30 W. The calculation omits changes in contact and compression.'
      }
      headers={['Supports', 'Insulation (W)', 'Supports (W)', 'Total (W)']}
      rows={[0, 1, 2, 3, 4].map((n) => {
        const v = supportLoss(n);
        return [n, '0.40', v.supports.toFixed(2), v.total.toFixed(2)];
      })}
    >
      <HeatPaths count={count} />
    </Trial>
  );
}

export function Filter() {
  const [value, set] = useState('0');
  const angle = Number(value);
  const { desired, glare, margin } = filterTest(angle);
  return (
    <Trial
      title="Filled dots show this angle"
      tone={margin < 0 ? 'signal' : 'success'}
      status={margin < 0 ? 'Glare limit missed by ' + -margin + ' points' : 'Both limits met'}
      height={452}
      controls={
        <Select
          name="External angle"
          value={value}
          onChange={set}
          options={[
            ['0', '0°'],
            ['30', '30°'],
          ]}
        />
      }
      metrics={[
        ['Signal at 550 nm', desired + '%'],
        ['Glare at 470 nm', glare + '%'],
        ['Smaller margin', (margin > 0 ? '+' : '') + margin + ' points'],
      ]}
      scope={
        (margin < 0
          ? 'Glare exceeds its limit by ' + -margin + ' percentage points. The desired signal still passes.'
          : 'Both requirements are met. Glare has the smaller margin.') +
        ' Read the solid dots against the dashed ticks. Rings show the other measurement. These are teaching values at two external angles.'
      }
      headers={['External angle', '550 nm (%)', '470 nm (%)', 'Smaller margin (points)']}
      rows={[0, 30].map((a) => {
        const r = filterTest(a);
        return [a + '°', r.desired, r.glare, r.margin];
      })}
    >
      <FilterPlot angle={angle} />
    </Trial>
  );
}

export function Electrode() {
  const [extra, set] = useState(0.4);
  const r = electrodeCapacity(extra);
  return (
    <Trial
      title="Charge per gram of electrode"
      height={364}
      controls={
        <Slider name="Other mass" value={extra} min={0} max={0.8} step={0.05} onChange={set} format={format('g', 2)} />
      }
      metrics={[
        ['Electrode mass', format('g', 2)(r.total)],
        ['Total charge', r.charge + ' mAh'],
        ['Per gram', format('mAh/g', 2)(r.perGram)],
      ]}
      scope="The active 0.80 g stores 300 mAh per gram. Binder, conductor and collector add weight. They store no extra charge in this example. A cell comparison would also need voltage, the other electrode and packaging."
      headers={['Active mass (g)', 'Other mass (g)', 'Total mass (g)', 'Charge (mAh)', 'Electrode (mAh/g)']}
      rows={[[r.active, extra.toFixed(2), r.total.toFixed(2), r.charge, r.perGram.toFixed(4)]]}
    >
      <Mass extra={extra} curve />
    </Trial>
  );
}

export function Repairs() {
  const [repair, set] = useState(6);
  const { replacement, durable, saving } = panelEnergy(repair);
  const verdict =
    saving === 0
      ? 'Both use the same energy.'
      : (saving > 0 ? 'Keeping the panel' : 'Replacing panels') + ' saves ' + Math.abs(saving) + ' MJ.';
  return (
    <Trial
      title="Energy over six years"
      height={493}
      controls={<Slider name="Repair energy" value={repair} min={0} max={20} onChange={set} format={format('MJ')} />}
      metrics={[
        ['Replacement', replacement + ' MJ'],
        ['Keep and repair', durable + ' MJ'],
        ['Difference', Math.abs(saving) + ' MJ'],
      ]}
      scope={
        verdict +
        ' The strips show time in service. The graph counts only manufacture and repairs. The ring marks equal energy. The dot shows the current repair total.'
      }
      headers={['Repairs (MJ)', 'Replacement (MJ)', 'Keep (MJ)', 'Saving from keeping (MJ)']}
      rows={[[repair, replacement, durable, saving]]}
    >
      <Years repair={repair} />
      <g transform="translate(0 250)">
        <BreakEven repair={repair} />
      </g>
    </Trial>
  );
}
