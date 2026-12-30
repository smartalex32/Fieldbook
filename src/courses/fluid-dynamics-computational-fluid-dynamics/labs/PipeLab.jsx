import React, { useId, useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import {
  Arrow, CfdLab, Chart, LogChart, Controls, DualStage, ExactValues, PlotLine, PlotStage, Schematic, SeriesKey, Tag, Takeaway, ink, samples,
} from './LabParts.jsx';
import { haalandFactor, pipeBudget, laminarSpeed, pipeFlow, pipe, water } from './flow-models.js';

const exact = 'Laminar · exact relation';
const correlation = 'Turbulent · Haaland estimate';
const gap = 'Transition · no single friction value';
function PipeBench({ regime, meanSpeed, diameterMm, pressureLoss, showCentre }) {
  const half = 2.4 * diameterMm;
  const mid = 183;
  const top = mid - half;
  const bottom = mid + half;
  const laminar = regime === 'Laminar';
  const transition = regime === 'Transition';
  const length = (f, smooth) => 88 * (smooth ? 1 - f*f : (1 - Math.abs(f)) ** (1/7));
  const lift = 62 * pressureLoss / (pressureLoss + 40);
  const mm = pressureLoss / (water.density * 9.81) * 1000;
  return <>
    <Schematic width={280} height={267} label={'Straight span between taps A and B, bore ' + diameterMm +
      ' mm. ' + (transition ? 'Two possible profiles and unknown pressure difference.' : regime + ' flow with higher pressure at A.')}>
      <Tag x={140} y={20}>{transition ? 'Tap difference unknown' : 'Δp ' + pressureLoss.toFixed(2) + ' Pa'}</Tag>
      <Tag x={140} y={41}>{transition ? 'Transition' : 'Column heights not to scale'}</Tag>
      <rect x="12" y={top} width="256" height={2*half} fill={ink.fluid} opacity=".09"/>
      <path d={'M12 '+top+'H268M12 '+bottom+'H268'} stroke={ink.text} strokeWidth="3"/>
      {[34,236].map((x,i) => {
        const level = 121 - (i ? 0 : lift);
        return <g key={x}>
          <path d={'M'+(x-6)+' 51V'+top+'h12V51'} stroke={ink.wall} fill="none" strokeWidth="2"/>
          {!transition && <>
            <rect x={x-5} y={level} width="10" height={top-level} fill={ink.fluid} opacity=".4"/>
            <path d={'M'+(x-9)+' '+level+'h18'} stroke={ink.fluid} strokeWidth="2"/>
          </>}
          <Tag x={x} y={255}>{i ? 'Tap B' : 'Tap A'}</Tag>
        </g>;
      })}
      {!transition && <>
        <path d={'M45 '+(121-lift)+'H226M211 121H226'} stroke={ink.wall} strokeDasharray="3 3"/>
        <Arrow x1={215} y1={121} x2={215} y2={121-lift} color={ink.limit} head={Math.min(6,lift/2)} doubleEnded />
      </>}
      <path d={'M85 '+top+'V'+bottom} stroke={ink.wall} strokeDasharray="3 3"/>
      {(transition ? [true,false] : [laminar]).map(smooth =>
        <polyline key={String(smooth)} points={samples(-1,1,51).map(f => [85+length(f,smooth),mid+f*half].join(',')).join(' ')}
          fill="none" stroke={smooth ? ink.reference : ink.model} strokeWidth="2.4"
          strokeDasharray={smooth ? undefined : '6 4'} opacity={transition ? .65 : 1}/>)}
      {!transition && samples(-.8,.8,2*Math.floor(half/10)+1).map(f =>
        <Arrow key={f} x1={85} x2={85+length(f,laminar)} y1={mid+f*half} y2={mid+f*half}
          color={laminar ? ink.reference : ink.model} width={1.6} head={5}/>)}
      <Arrow x1={18} x2={63} y1={mid} y2={mid} color={ink.fluid}/>
      <Arrow x1={254} x2={254} y1={top} y2={bottom} color={ink.text} doubleEnded head={6}/>
      <Tag x={138} y={255}>{'D = '+diameterMm+' mm'}</Tag>
    </Schematic>
    <p className="lab-caption">Flow from A to B. {transition ? 'The flow could take either shape or switch between them.' :
      'The difference is equivalent to '+mm.toFixed(2)+' mm of water. ' +
      (laminar ? (showCentre ? 'Centre speed is '+(2*meanSpeed).toFixed(3)+' m/s.' : 'The laminar profile is rounded.') : 'The flatter turbulent profile is a sketch.')}</p>
  </>;
}

function RegimeBand({ reynolds }) {
  // Equal distances for each range keep the narrow transition region legible.
  const position = reynolds < 2300 ? 15 + 90*reynolds/2300 :
    reynolds <= 4000 ? 105 + 90*(reynolds-2300)/1700 : 195 + 90*(reynolds-4000)/12000;
  return <Schematic width={300} height={133} label={'Reynolds number '+reynolds.toFixed(0)+' on three pipe flow ranges'}>
    {['Laminar','Transition','Turbulent'].map((name,i)=><g key={name}>
      <rect x={15+90*i} y="47" width="90" height="28" fill={[ink.reference,ink.limit,ink.model][i]} opacity=".3"/>
      <Tag x={60+90*i} y={27}>{name}</Tag>
    </g>)}
    <path d={'M'+position+' 36v46'} stroke={ink.text} strokeWidth="3"/>
    <Tag x={105} y={100}>2300</Tag><Tag x={195} y={100}>4000</Tag>
    <Tag x={150} y={125}>Re · ranges enlarged to fit</Tag>
  </Schematic>;
}

function Budget({ pressureLoss, budget }) {
  const start = 14 + 252 * (pressureLoss ?? 0) / budget.scale;
  return <PlotStage formula="Straight pipe + KρU²/2" status={budget.total === null ? 'TOTAL UNKNOWN' : budget.total.toFixed(2)+' Pa'}>
    <Schematic width={280} height={126} label="Straight pipe and fitting pressure losses on the same scale">
      <Tag x={14} y={22} anchor="start" fill={ink.reference}>Straight · {pressureLoss === null ? 'unknown' : pressureLoss.toFixed(2)+' Pa'}</Tag>
      <Tag x={14} y={45} anchor="start" fill={ink.model}>Fittings · {budget.fittings.toFixed(2)} Pa</Tag>
      <rect x={14} y={60} width={252} height={26} stroke={ink.wall} fill="none"/>
      <rect x={14} y={60} width={start-14} height={26} fill={ink.reference}/>
      <rect x={start} y={60} width={252 * budget.fittings / budget.scale} height={26} fill={ink.model}/>
      <Tag x={14} y={110} anchor="start">0</Tag><Tag x={266} y={110} anchor="end">{budget.scale.toFixed(2)} Pa</Tag>
    </Schematic>
  </PlotStage>;
}

export default function PipeLab({ view = 'similarity' }) {
  const losses = view === 'losses';
  const profile = view === 'profile';
  const [meanSpeed, setSpeed] = useState(losses ? 0.50 : 0.02);
  const [coefficient, setCoefficient] = useState(0);
  const [diameterMm, setDiameter] = useState(10);
  const [roughness, setRoughness] = useState(0.001);
  const { regime, reynolds, pressureLoss, friction } = pipeFlow(meanSpeed, roughness, diameterMm / 1000);
  const budget = pipeBudget(pressureLoss, meanSpeed, coefficient);
  const hatch = useId().replace(/:/g, '');
  const laminar = regime === 'Laminar';
  const transition = regime === 'Transition';
  const pressureText = pressureLoss === null ? 'Undetermined in transition' : pressureLoss.toFixed(2) + ' Pa';
  const flowText = friction === null ? 'Undetermined in transition' : friction.toFixed(4);
  const yMax = Math.max(0.10, Number((2 * meanSpeed).toFixed(2)));
  const pressureMax = Math.max(25, Math.ceil(pressureLoss / 25) * 25);
  const tone = transition ? 'signal' : laminar ? 'success' : 'primary';
  return <CfdLab>
    <DualStage>
      <PlotStage formula={losses ? 'Δp = f_D (L/D) ρU²/2' : profile && laminar ? 'Δp = 32 μ L U / D²' : 'Re = ρUD/μ'} status={regime.toUpperCase() + ' · Re ' + reynolds.toFixed(0)} tone={tone}>
        <PipeBench showCentre={profile} regime={regime} meanSpeed={meanSpeed} diameterMm={diameterMm} pressureLoss={pressureLoss} />
      </PlotStage>
      {!losses ? <PlotStage formula="Pipe flow ranges" status={regime.toUpperCase()} tone={tone}>
        <RegimeBand reynolds={reynolds}/>
      </PlotStage> : <PlotStage formula={laminar ? 'Darcy f = 64 / Re' : transition ? 'No unique Darcy factor' : 'Darcy f · Haaland estimate'} status={friction === null ? 'DARCY f UNKNOWN' : 'DARCY f ' + friction.toFixed(4)} tone={tone}>
        <LogChart label="Darcy friction factor across laminar, transition and turbulent Reynolds numbers"
          xLabel="Reynolds number" yLabel="Darcy factor" xDomain={[1.65, 4.25]} yDomain={[-1.8, 0.2]}
          xTicks={[[2,100],[3,1000],[4,"10,000"]]} yTicks={[[Math.log10(.03),.03],[-1,.1],[Math.log10(.3),.3],[0,1]]}>
          {(x, y, top, bottom) => {
            const transitionStart = x(Math.log10(2300));
            const transitionEnd = x(Math.log10(4000));
            return <>
              <defs><pattern id={hatch} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <line y2="7" stroke="var(--chart-warning)" strokeWidth="2" />
              </pattern></defs>
              <rect x={transitionStart} y={top} width={transitionEnd - transitionStart} height={bottom - top} fill={'url(#' + hatch + ')'} opacity="0.55" />
              <PlotLine name="Laminar factor" x={x} y={y} points={samples(1.7, Math.log10(2300), 32).map(log => [log, Math.log10(64) - log])} />
              <PlotLine name="Turbulent factor" tone="model" x={x} y={y} points={samples(Math.log10(4000), 4.25, 32).map(log => [log, Math.log10(haalandFactor(10 ** log, roughness))])} />
              <line x1={x(Math.log10(Math.max(reynolds, 45)))} x2={x(Math.log10(Math.max(reynolds, 45)))} y1={top} y2={bottom}
                stroke={ink.text} strokeOpacity="0.5" strokeDasharray="4 3" />
              {friction !== null && <circle data-reading="Darcy factor" cx={x(Math.log10(reynolds))} cy={y(Math.log10(friction))} r="5.5" fill="var(--text)" stroke={ink.plot} strokeWidth="2" />}
            </>;
          }}
        </LogChart>
        <SeriesKey entries={[[exact, 'reference'], [correlation, 'model'], [gap, 'hatched']]} />
        <p className="lab-caption">On each logarithmic axis equal full steps multiply by ten.</p>
      </PlotStage>}
    </DualStage>
    <Controls>
      <Slider name="Mean pipe speed (m/s)" min={0.01} max={0.8} step={0.01} value={meanSpeed}
        onChange={setSpeed} format={value => value.toFixed(2) + ' m/s'} />
      <Slider name="Bore diameter (mm)" min={5} max={20} step={1} value={diameterMm}
        onChange={setDiameter} format={value => value + ' mm'} />
      {losses && <Slider name="Relative roughness (dimensionless)" min={0} max={0.01} step={0.001} value={roughness}
        onChange={setRoughness} format={value => value.toFixed(3)} />}
      {losses && <Slider name="Combined fitting K" min={0} max={2} step={0.1} value={coefficient} onChange={setCoefficient} format={value=>value.toFixed(1)}/>}
    </Controls>
    <p className="cfd-status" data-warning={transition}>{regime}{transition ? ' · straight loss undetermined' : ''}</p>
    <Metrics items={[
      ['Reynolds number', reynolds.toFixed(0)],
      ...(losses ? [['Darcy friction factor', flowText], ['Fitting loss',budget.fittings.toFixed(2)+' Pa'], ['Total loss',budget.total === null ? 'Undetermined in transition' : budget.total.toFixed(2)+' Pa']] : []),
      [losses ? 'Straight loss' : 'Pressure loss', pressureText],
      ...(laminar && profile ? [['Centre speed', (2 * meanSpeed).toFixed(3) + ' m/s']] : []),
    ]} />
    {losses && <Budget pressureLoss={pressureLoss} budget={budget}/>}
    {!transition && <DualStage>
      {profile && laminar && <PlotStage formula="u = 2U (1 − r²/R²)" status={'CENTRE ' + (2 * meanSpeed).toFixed(3) + ' m/s'} tone="success">
        <Chart label="Exact parabolic pipe velocity profile" xLabel="Radius fraction r/R" yLabel="Speed (m/s)"
          xDomain={[0, 1]} yDomain={[0, yMax]} xTicks={[0, 0.25, 0.5, 0.75, 1]} yTicks={[0, yMax / 2, yMax].map(value => Number(value.toFixed(3)))} height={240}>
          {(x, y) => <>
            <PlotLine name="Poiseuille velocity" x={x} y={y}
              points={samples(0, 1, 41).map(fraction => [fraction, laminarSpeed(meanSpeed, fraction)])} />
            <PlotLine name="Mean speed" tone="limit" x={x} y={y} points={[[0, meanSpeed], [1, meanSpeed]]} width={1.6} />
          </>}
        </Chart>
        <SeriesKey entries={[['Exact laminar speed', 'reference'], ['Mean speed U', 'limit']]} />
      </PlotStage>}
      <PlotStage formula="p(x) falls linearly" status={'Δp ' + pressureText} tone={laminar ? "success" : "primary"}>
        <Chart label="Pipe pressure relative to the downstream tap" xLabel="Distance from tap A (m)" yLabel="Pressure above tap B (Pa)"
          xDomain={[0, pipe.tapSpan]} yDomain={[0, pressureMax]}
          xTicks={[0, 1, 2, 3]} yTicks={[0, pressureMax / 2, pressureMax]} height={240}>
          {(x, y) => <PlotLine tone={laminar ? "reference" : "model"} name={laminar ? "Poiseuille pressure" : "Haaland pressure"} x={x} y={y} points={[[0, pressureLoss], [pipe.tapSpan, 0]]} />}
        </Chart>
      </PlotStage>
    </DualStage>}
    <Takeaway>{transition ? 'The flow can switch between regimes. Reynolds number alone cannot fix the straight loss.' :
      losses ? 'Changing K changes only the fittings. The pressure line covers the straight span between the taps.' :
      profile && laminar ? 'The centre speed is twice U. At the same U, doubling the bore cuts the loss to a quarter.' :
      profile ? 'The flow is turbulent. The parabolic solution no longer applies.' :
      'At fixed water properties, doubling the speed or diameter doubles the Reynolds number.'}
      {transition && losses && ' The fitting term is known for the supplied K. The total is still unknown.'}</Takeaway>
    <p className="lab-caption">Water at 1000 kg/m³ and 0.001 Pa·s. The taps span {pipe.tapSpan} m of straight, fully developed flow. The profile shows shape only. Pressure and speed axes expand for large readings.
      {losses ? ' The budget adds fittings outside the taps at the same speed. Its scale stays fixed while K changes. Roughness affects the turbulent estimate only.' :
        ' Above Re 4000 the pressure line is an estimate for this example pipe.'}</p>
    <ExactValues label="Pipe readings" columns={['Quantity', 'Value', 'Evidence']}
      rows={[
        ['Reynolds number', reynolds.toFixed(2), 'Calculated from inputs'],
        ...(losses ? [['Darcy friction factor', flowText, laminar ? exact : transition ? gap : correlation], ['Fittings', budget.fittings.toFixed(2)+' Pa','Supplied K']] : []),
        [losses ? 'Straight loss' : 'Pressure loss', pressureText, laminar ? 'Laminar reference' : transition ? 'Unknown regime' : 'Turbulent estimate'],
        ...(laminar && profile ? [
          ['Pressure at 0 m', pressureText, 'Tap pressure relative to outlet'],
          ['Pressure at ' + pipe.tapSpan + ' m', '0 Pa', 'Outlet reference'],
          ...[0, 0.5, 1].map(fraction => ['Speed at r/R = ' + fraction, laminarSpeed(meanSpeed, fraction).toFixed(4) + ' m/s', 'Poiseuille reference']),
        ] : []),
      ]} />
  </CfdLab>;
}
