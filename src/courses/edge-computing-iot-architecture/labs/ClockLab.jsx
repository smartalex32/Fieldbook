import React from 'react';
import { ControlGroup, LabInstrument, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { Arrow, c, Drawing, exchangeTone, Label } from '../../../components/lab/SystemFigure.jsx';
import { Axis, Note, tone } from '../figures/parts.jsx';
import { quantity, useSettings } from './controls.jsx';
import { clockExchange, serverPause } from './recovery-model.js';

const signed = value => `${value < -0.0005 ? '−' : '+'}${Math.abs(value).toFixed(2)} s`;
const reading = value => value.toFixed(2).replace('-', '−');

function ExchangeDrawing({ settings, result }) {
  const { out, back, ahead } = settings;
  const scale = 38;
  const top = 48;
  const height = top + 4.2 * scale;
  return <Drawing height={height + 122} maxWidth={560} label={`The estimated difference is ${signed(result.offset)}. The true difference is ${signed(ahead)}.`}>
    {width => {
      const left = width * 0.27;
      const right = width * 0.73;
      const y = second => top + second * scale;
      const error = second => width / 2 + second * (width - 60) / 2.4;
      const moment = (x, second, name, value, anchor) => <g><circle cx={x} cy={y(second)} r="4" fill={c.ink} /><Note x={x + (anchor === 'end' ? -8 : 8)} y={y(second) + 5} anchor={anchor}>{`${name} ${reading(value)}`}</Note></g>;
      const pauseGap = serverPause + 0.28;
      return <>
        <Label x={left} y={18}>Gateway</Label><Label x={right} y={18}>Time server</Label>
        <path d={`M${left} 28V${height}M${right} 28V${height}`} stroke={c.axis} strokeWidth="2" />
        <Arrow x1={left + 2} y1={y(0)} x2={right - 3} y2={y(out)} color={exchangeTone.request} width={2.6} />
        <Arrow x1={right - 2} y1={y(out + pauseGap)} x2={left + 3} y2={y(out + pauseGap + back)} color={exchangeTone.reply} width={2.6} />
        {moment(left, 0, 'T1', result.t1, 'end')}{moment(right, out, 'T2', result.t2, 'start')}{moment(right, out + pauseGap, 'T3', result.t3, 'start')}{moment(left, out + pauseGap + back, 'T4', result.t4, 'end')}
        <Note x={14} y={height + 24} anchor="start">Error of the estimate (s)</Note>
        <path d={`M${error(0)} ${height + 34}V${height + 74}`} stroke={tone.decision} strokeWidth="3" />
        {Math.abs(result.error) > 0.001 && <rect x={error(Math.min(0, result.error))} y={height + 46} width={Math.abs(error(result.error) - error(0))} height="16" fill={tone.fault} fillOpacity=".4" />}
        <circle cx={error(result.error)} cy={height + 54} r="8" fill={Math.abs(result.error) > 0.001 ? tone.fault : tone.decision} />
        <Axis x={error} y={height + 76} ticks={[-1, 0, 1]} format={value => String(value).replace('-', '−')} />
      </>;
    }}
  </Drawing>;
}

export default function ClockLab(options) {
  const [settings, set] = useSettings({ ahead: 4, out: 0.6, back: 0.6 }, options);
  const result = clockExchange(settings);
  const exact = Math.abs(result.error) < 0.001;
  return (
    <LabInstrument className="system-lab edge-lab">
      <PlotStage formula="each side reads its own clock (s)" status={exact ? 'Estimate is right' : `Off by ${Math.abs(result.error).toFixed(2)} s`} tone={exact ? 'success' : 'danger'}>
        <ExchangeDrawing settings={settings} result={result} />
      </PlotStage>
      <Legend items={[['Question', exchangeTone.request], ['Answer', exchangeTone.reply], ['No error', tone.decision], ['Error', tone.fault, 'band']]} />
      <ControlGroup title="Clocks and link">
        <Slider name="Server is ahead by" value={settings.ahead} min={-10} max={10} format={value => String(value).replace('-', '−') + ' s'} onChange={value => set('ahead', value)} />
        <Slider name="Way to the server" value={settings.out} min={0.2} max={1.8} step={0.1} format={value => value.toFixed(1) + ' s'} onChange={value => set('out', value)} />
        <Slider name="Way back" value={settings.back} min={0.2} max={1.8} step={0.1} format={value => value.toFixed(1) + ' s'} onChange={value => set('back', value)} />
      </ControlGroup>
      <div aria-live="polite">
        <p className="edge-event">{exact ? 'Both ways take equally long, so the estimate is exact. A slow link does no harm as long as it is equally slow both ways.' : `The way ${settings.out > settings.back ? 'to the server' : 'back'} takes longer. The estimate is wrong by half of the extra time.`}</p>
        <Metrics items={[['Estimated difference', signed(result.offset)], ['True difference', signed(settings.ahead)], ['Round trip', quantity(result.delay, 's')]]} />
      </div>
      <p className="lab-caption">A positive difference means that the server’s clock is ahead of the gateway’s. T1 is set to zero to keep the numbers short. The server’s pause of {serverPause} s is drawn longer than it is.</p>
    </LabInstrument>
  );
}
