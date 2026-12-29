import React, { useState } from 'react';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { Lab, PlotStage, Schematic, Select, format } from './LabParts.jsx';
import { Convention, Tiles, HeatPaths } from '../figures/carbon.jsx';
import { FilterPlot } from '../figures/manufacturing.jsx';
import { filterTest, filmStrip, sheetConvention, supportLoss } from './models.js';

function Trial({ title, height, metrics, scope, children, controls, headers, rows }) {
  const reading = metrics.map((pair) => pair.join(' ')).join('. ');
  return (
    <Lab {...{ metrics, scope, controls, headers, rows }}>
      <PlotStage formula={title} status={metrics.at(-1).join(' · ')}>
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
      height={285}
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
        ['Equivalent modulus', format('GPa', 2)(modulus)],
        ['Breaking stress', format('GPa', 2)(strength)],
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
      height={392}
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
        ' Read the solid dots against the dashed ticks. Rings show the other measurement. Only two angles were tested.'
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
