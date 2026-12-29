import React, { useState } from 'react';
import { ControlGroup, Curve, Drawing, FigurePlot, Lab, PlotStage, Slider, StagePair, samples } from '../../../components/lab/LabParts.jsx';
import { Arrow, c, Line, Mark, Sun } from '../figures/parts.jsx';
import { sunlight } from './solar.js';

const curve = samples(au => sunlight(au).irradiance, .5, 2, 150);
const show = (value, digits = 2) => value.toLocaleString('en-GB', { maximumFractionDigits: digits });

function Beam({ width, distanceAu, areaRatio }) {
  const x = d => 26 + (width - 54) * d / 2;
  const half = 31 * distanceAu;
  return <>
    <Mark x={width / 2} y={22}>Patch area · {show(areaRatio, 4)}×</Mark>
    <path d={`M26 103L${x(distanceAu)} ${103 - half}v${2 * half}Z`} fill={c.accent} fillOpacity=".12" />
    {[-1, -.5, 0, .5, 1].map(slope => <Arrow key={slope} x1={26} y1={103} x2={x(distanceAu)} y2={103 + slope * half} color={c.accent} head={8} width={1.8} />)}
    <Sun x={26} y={103} r={17} />
    <Line d={`M${x(distanceAu)} ${103 - half}v${2 * half}`} color={c.secondary} width={2.5} />
    <Line d={`M${x(distanceAu)} 93v20`} color={c.primary} width={7} />
    <Line d={`M26 181H${x(2)}`} />
    {[0, .5, 1, 1.5, 2].map(d => <g key={d}>
      <Line d={`M${x(d)} 177v9`} />
      <Mark x={x(d)} y={202} size={13}>{d}</Mark>
    </g>)}
    <Mark x={width / 2} y={223} size={13}>Distance from Sun (au)</Mark>
  </>;
}

export default function IrradianceLab() {
  const [distance, setDistance] = useState(1);
  const result = sunlight(distance);
  const power = show(result.irradiance, 0);
  const area = show(result.areaRatio, 4);
  const place = distance === 1 ? '1 astronomical unit' : distance + ' astronomical units';
  const spread = distance === 1 ? 'the reference area' : area + ' times the reference area';
  const reading = distance === 1
    ? 'At the reference distance each square metre receives 1,361 watts.'
    : `The beam covers ${area} times its area at 1 au. Divide 1,361 by ${area} to get about ${power} W/m².`;
  return <Lab caption={`The thick blue mark shows the same panel edge on. ${reading} The panel faces a steady Sun. The drawing enlarges the panel and beam width. This is incoming light before conversion to electricity.`}>
    <StagePair>
      <PlotStage formula="One beam" status={distance + ' au'}>
        <Drawing height={240} maxWidth={490} label={`At ${place} the beam covers ${spread}.`}>
          {width => <Beam width={width} {...result} />}
        </Drawing>
      </PlotStage>
      <PlotStage formula="Irradiance" status={power + ' W/m²'} statusLive>
        <Drawing height={240} maxWidth={490} label={`At ${place}, each square metre receives ${power} watts.`}>
          {width => <FigurePlot x={48} y={36} w={width - 74} h={149} xDomain={[.5, 2]} yDomain={[0, 5600]}
            xTicks={[.5, 1, 1.5, 2]} yTicks={[605, 1361, 2722, 4083, 5444]} xLabel="Distance from Sun (au)" yLabel="Irradiance (W/m²)">
            {(px, py) => <>
              <Curve px={px} py={py} points={curve} width={2.8} />
              <Line d={`M${px(.5)} ${py(result.irradiance)}H${px(distance)}V${py(0)}`} dash="4 4" color={c.secondary} />
              <circle cx={px(distance)} cy={py(result.irradiance)} r="5" fill={c.primary} stroke={c.plot} strokeWidth="1.5" />
            </>}
          </FigurePlot>}
        </Drawing>
      </PlotStage>
    </StagePair>
    <ControlGroup title="Panel position">
      <Slider name="Distance from Sun" min={.5} max={2} step={.05} value={distance} onChange={setDistance} format={value => value + ' au'} />
    </ControlGroup>
  </Lab>;
}
