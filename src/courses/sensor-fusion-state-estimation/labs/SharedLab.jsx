import React, { useState } from 'react';
import { rotateCovariance } from './covariance.js';
import { sharedStations } from './fusion.js';
import { angleText, Arrow, c, ControlGroup, Drawing, Ellipse, inUnit, Lab, Label, Legend, Metrics, PlotStage, Slider, StagePair, tone } from './LabParts.jsx';

const own = [6.25, 0, 0.64];
const widest = ([xx, xy, yy]) => Math.sqrt((xx + yy + Math.hypot(xx - yy, 2 * xy)) / 2);

function Plot({ label, note, shapes }) {
  return <Drawing height={270} maxWidth={440} label={label}>
    {width => {
      const [cx, cy] = [width / 2, 122];
      const s = Math.min(width - 24, 224) / 12.6;
      return <>
        <Arrow x1={cx - 6.2 * s} y1={cy} x2={cx + 6.5 * s} y2={cy} width={1.3} /><Arrow x1={cx} y1={cy + 6.2 * s} x2={cx} y2={cy - 6.5 * s} width={1.3} />
        {shapes.map(([covariance, color, dash, thick], k) => <Ellipse key={k} cx={cx} cy={cy} covariance={covariance} scale={s} color={color} dash={dash} width={thick ?? 2.6} fill={0.07} />)}
        <Label x={cx + 6.2 * s} y={cy + 18} anchor="end" size={13} tone={c.muted}>east</Label><Label x={width / 2} y={258} size={13}>{note}</Label>
      </>;
    }}
  </Drawing>;
}

export default function SharedLab() {
  const [sharedSpread, setSharedSpread] = useState(1.5);
  const [angle, setAngle] = useState(90);
  const [omega, setOmega] = useState(0.5);
  const { stations, claimed, actual, cautious } = sharedStations({ sharedSpread, first: own, second: rotateCovariance(own, angle * Math.PI / 180), omega });
  const short = widest(actual) / widest(claimed);
  return <Lab caption="Both stations began with the same shared estimate and then added a sensor of their own. Treating their reports as independent counts the shared part twice, so the claimed ellipse is smaller than the real error. The solid line for the real error belongs to that answer. Covariance intersection does not need to know what was shared, and it pays with a larger ellipse.">
    <StagePair>
      <PlotStage formula="what each station reports"><Plot label="95% ellipses reported by two stations" note="both include the shared estimate" shapes={[[stations[0], tone.before, '7 4'], [stations[1], tone.reading, '2 4']]} /></PlotStage>
      <PlotStage formula="what the centre makes of it" status={short > 1.05 ? 'claim is too small' : 'little was shared'} tone={short > 1.05 ? 'danger' : 'success'}><Plot label={`The combined claim is ${widest(claimed).toFixed(2)} metres and the real spread is ${widest(actual).toFixed(2)} metres.`} note="all three are 95% ellipses" shapes={[[cautious, tone.after, undefined, 3], [actual, c.ink, undefined, 2], [claimed, tone.fault, '4 3']]} /></PlotStage>
    </StagePair>
    <Legend items={[['Station 1', tone.before, 'dashed'], ['Station 2', tone.reading, 'dashed'], ['Claimed as independent', tone.fault, 'dashed'], ['Real error of that answer', c.ink], ['Covariance intersection', tone.after]]} />
    <ControlGroup title="Stations and blend">
      <Slider name="Shared spread" value={sharedSpread} min={0.5} max={6} step={0.5} onChange={setSharedSpread} format={inUnit('m', 1)} />
      <Slider name="Station 2 view angle" value={angle} min={0} max={90} step={15} onChange={setAngle} format={angleText} />
      <Slider name="Blend weight" value={omega} min={0} max={1} step={0.1} onChange={setOmega} format={value => value.toFixed(1)} />
    </ControlGroup>
    <Metrics items={[['Largest spread claimed', inUnit('m')(widest(claimed))], ['Largest spread in reality', inUnit('m')(widest(actual))], ['Covariance intersection', inUnit('m')(widest(cautious))]]} />
  </Lab>;
}
