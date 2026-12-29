import React, { useState } from 'react';
import { ControlGroup, Drawing, FigurePlot, Lab, PlotStage, Slider, StagePair } from '../../../components/lab/LabParts.jsx';
import { c, Line } from '../figures/parts.jsx';
import { FluxPlot } from '../figures/exposure.jsx';
import { particleExposure } from './solar.js';

const count = value => value.toLocaleString('en-GB');

export default function ExposureTimeLab() {
  const [seconds, setSeconds] = useState(60);
  const exposure = particleExposure(seconds);
  const { strongSeconds, end, strong, weak, total } = exposure;
  const result = weak === 0 ? 'Only the first spell contributes.' : weak === strong
    ? 'Both spells contribute equally. The weaker spell lasts four times as long.'
    : weak < strong ? 'The first spell still contributes more particles.' : 'The weaker spell now contributes more particles.';
  return <Lab caption={`${count(strong)} + ${count(weak)} = ${count(total)} particles/cm². ${result} The detector faces the same way throughout. Each rate stays constant during its spell.`}>
    <StagePair>
      <PlotStage formula="Rate at the detector" status={`${end} s in all`}>
        <Drawing height={230} maxWidth={490} label={`200 particles per cm² per second for 30 seconds, then 50 for ${seconds} seconds.`}>
          {width => <FluxPlot exposure={exposure} width={width} />}
        </Drawing>
      </PlotStage>
      <PlotStage formula="Particles so far" status={`${count(total)} per cm²`} statusLive>
        <Drawing height={230} maxWidth={490} label={`After 30 seconds the fluence is 6,000 particles per cm². The second spell adds ${count(weak)} per cm².`}>
          {width => <FigurePlot x={53} y={36} w={width - 75} h={140} xDomain={[0, 210]} yDomain={[0, 16000]}
            xTicks={[0, 30, 90, 150, 210]} yTicks={[0, 6000, 12000, 15000]} yLabel="Fluence (particles per cm²)" xLabel="Time (s)">
            {(px, py) => <>
              <Line d={`M${px(0)} ${py(0)}L${px(strongSeconds)} ${py(strong)}`} color={c.primary} width={3} />
              {weak > 0 && <Line d={`M${px(strongSeconds)} ${py(strong)}L${px(end)} ${py(total)}`} color={c.secondary} width={3} />}
              <Line d={`M${px(end)} ${py(total)}V${py(0)}`} dash="4 4" />
              <circle cx={px(end)} cy={py(total)} r="5" fill={weak ? c.secondary : c.primary} />
            </>}
          </FigurePlot>}
        </Drawing>
      </PlotStage>
    </StagePair>
    <ControlGroup title="Exposure">
      <Slider name="Weaker spell" min={0} max={180} step={5} value={seconds} onChange={setSeconds} format={value => value + ' s'} />
    </ControlGroup>
  </Lab>;
}
