import React, { useState } from 'react';
import { Axes, Legend, Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import { renderCart, staleAfterMs } from './models.js';

const ms = value => value + ' ms';
const metres = value => value.toFixed(3) + ' m';

export default function LatencyLab() {
  const [delayMs, setDelay] = useState(120);
  const [variationMs, setVariation] = useState(20);
  const [burstLoss, setBurstLoss] = useState(false);
  const [renderMs, setRender] = useState(450);
  const model = renderCart({ delayMs, variationMs, burstLoss, renderMs });
  const lost = model.packets.filter(packet => packet.arrivalMs === null).length;

  return (
    <div className="extra-lab">
      <div className="lab-controls">
        <Slider name="Base one-way delay" value={delayMs} min={0} max={250} step={10} format={ms} onChange={setDelay} />
        <Slider name="Delay variation amplitude" value={variationMs} min={0} max={120} step={10} format={ms} onChange={setVariation} />
        <Slider name="Render time" value={renderMs} min={0} max={1200} step={10} format={ms} onChange={setRender} />
        <label>
          <input type="checkbox" checked={burstLoss} onChange={event => setBurstLoss(event.target.checked)} />
          {' '}Drop three consecutive packets
        </label>
      </div>
      <Axes label="Send and arrival times for cart position packets" square xLabel="Elapsed wall time (ms)"
        yLabel="Packet stages" xDomain={[0, 1400]} yDomain={[0, 3]} xTicks={[0, 350, 700, 1050, 1400]} yTicks={[]}>
        {(x, y) => (
          <>
            <path d={`M${x(renderMs)} ${y(2.75)}V${y(0.25)}`} stroke={color.muted} strokeDasharray="4 4" />
            {model.packets.map(({ sampleMs, arrivalMs }) => (
              <g key={sampleMs}>
                <circle cx={x(sampleMs)} cy={y(2)} r="3" fill={color.lime} />
                {arrivalMs !== null && (
                  <>
                    <path d={`M${x(sampleMs)} ${y(2)}L${x(arrivalMs)} ${y(1)}`} stroke={color.muted} opacity="0.55" />
                    <rect x={x(arrivalMs) - 3} y={y(1) - 3} width="6" height="6" fill={color.teal} />
                  </>
                )}
              </g>
            ))}
            <text x={x(0)} y={y(2.2)}>Sample</text>
            <text x={x(0)} y={y(0.75)}>Arrival</text>
          </>
        )}
      </Axes>
      <Legend items={[[ 'Sample (circle)', color.lime ], [ 'Arrival (square)', color.teal ], [ 'Render cursor', color.muted ]]} />
      <div aria-live="polite">
        <Metrics items={[
          ['Cart position at render time', metres(model.truth)],
          ['Packets omitted in this trace', lost],
          ['Obsolete arrivals by render time', model.obsoleteArrivals],
          ...(model.latest ? [
            ['Newest available sample', ms(model.latest.sampleMs)],
            ['One-way latency for that sample', ms(model.latest.arrivalMs - model.latest.sampleMs)],
            ['Age at render time', ms(model.ageMs)],
            ['Freshness policy', model.stale ? 'Stale' : 'Within ' + ms(staleAfterMs)],
            ['Held position / absolute error', metres(model.held) + ' / ' + metres(Math.abs(model.truth - model.held))],
            ['Projected position / absolute error', metres(model.projected) + ' / ' + metres(Math.abs(model.truth - model.projected))],
          ] : [['Display estimate', 'Awaiting the first sample']]),
        ]} />
      </div>
      <p className="lab-caption">One accelerating cart and shared clocks at 1:1 pacing. Each sample is sent when it is taken. Delay alternates above and below
        the baseline, floored at zero. Positions remain visible for comparison after the 300 ms freshness limit.</p>
    </div>
  );
}
