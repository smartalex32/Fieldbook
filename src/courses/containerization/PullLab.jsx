import React, { useState } from 'react';
import { Metrics, Slider } from '../../components/lab/PlotKit.jsx';
import { estimatePull, layersMiB } from './models.js';

export default function PullLab() {
  const [cached, setCached] = useState(0);
  const [rate, setRate] = useState(30);
  const { remainingMiB, seconds } = estimatePull(cached, rate);

  return (
    <>
      <Slider name="Cached layers" value={cached} min={0} max={layersMiB.length} onChange={setCached} />
      <Slider name="Delivery rate" value={rate} min={5} max={60} step={5}
        format={value => `${value} MiB/s`} onChange={setRate} />
      <Metrics items={[
        ['Uncached transfer', `${remainingMiB} MiB`],
        ['Estimated transfer time', `${seconds.toFixed(1)} s`],
      ]} />
      <p>Cache the layers in order from base to application, at sizes of {layersMiB.join(', ')} MiB. This model divides uncached compressed size by a steady effective transfer rate. It omits connection setup, verification, parallel downloads and unpacking.</p>
    </>
  );
}
