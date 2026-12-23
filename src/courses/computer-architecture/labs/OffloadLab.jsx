import React, { useState } from 'react';
import { LabInstrument, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { Arrow, Box, c } from '../../../components/lab/SystemFigure.jsx';
import { axisLine, Note } from '../figures/parts.jsx';
import { tone } from '../tones.js';
import { count, DataDisclosure, DataTable, decimal, PaddedDrawing, Toggle } from './LabControls.jsx';
import { breakEvenWork, offload } from './performance.js';

const milliseconds = seconds => `${decimal(1000 * seconds)} ms`;
const maxData = 4;

function OffloadDrawing({ result, data, unified, sentence }) {
  const { host, accelerator, copy, compute, access } = result;
  const longest = 1000 * Math.max(host, accelerator);
  const step = [5, 10, 20, 50, 100].find(size => longest / size <= 4) ?? 100;
  const end = Math.max(longest, step);
  return <PaddedDrawing height={330} maxWidth={620} label={sentence}>
    {width => {
      const x = ms => ms * (width - 14) / end;
      const memory = (left, w, name, full) => <g>
        <rect x={left} y="62" width={w} height="46" rx="4" fill={tone.store} fillOpacity=".06" stroke={tone.store} strokeWidth="1.8" />
        {full && <rect x={left + 3} y="65" width={(w - 6) * data / maxData} height="40" rx="2" fill={tone.store} fillOpacity=".4" />}
        <Note x={left + w / 2} y={90} halo="none">{name}</Note>
      </g>;
      const third = width * 0.36;
      const barsTop = 146;
      const bar = (y, from, to, fill, h = 24) => to > from && <rect x={x(1000 * from)} y={y} width={Math.max(1, x(1000 * (to - from)))} height={h} fill={fill} fillOpacity=".45" stroke={fill} strokeWidth="1.5" />;
      return <>
        <Box x={0} y={4} w={third} h={34} lines={['host']} tone={tone.logic} size={13} />
        <Box x={width - third} y={4} w={third} h={34} lines={['accelerator']} tone={tone.value} size={13} />
        {unified ? <>{memory(0, width, `shared memory, ${decimal(data)} GB`, true)}<Arrow x1={third / 2} y1={60} x2={third / 2} y2={40} color={tone.store} /><Arrow x1={width - third / 2} y1={60} x2={width - third / 2} y2={40} color={tone.store} /></>
          : <>{memory(0, third, `${decimal(data)} GB`, true)}{memory(width - third, third, 'its copy', true)}
            <Arrow x1={third / 2} y1={60} x2={third / 2} y2={40} color={tone.store} /><Arrow x1={width - third / 2} y1={60} x2={width - third / 2} y2={40} color={tone.store} />
            <Arrow x1={third + 3} y1={85} x2={width - third - 3} y2={85} color={tone.wait} width={2 + 5 * data / maxData} head={11} /><Note x={width / 2} y={70} tone={tone.wait}>copy</Note></>}
        <Note x={0} y={barsTop - 6} anchor="start">{`Host: ${milliseconds(host)}`}</Note>{bar(barsTop, 0, host, tone.logic)}
        <Note x={0} y={barsTop + 50} anchor="start">{`Accelerator: ${milliseconds(accelerator)}`}</Note>
        {bar(barsTop + 57, 0, copy, tone.wait, 48)}{bar(barsTop + 57, accelerator - Math.max(compute, access), accelerator - Math.max(compute, access) + compute, tone.logic, 23)}{bar(barsTop + 82, accelerator - Math.max(compute, access), accelerator - Math.max(compute, access) + access, tone.store, 23)}
        <line x1={x(1000 * accelerator)} x2={x(1000 * accelerator)} y1={barsTop + 54} y2={barsTop + 109} stroke={c.ink} strokeWidth="2" />
        <line x1={x(1000 * host)} x2={x(1000 * host)} y1={barsTop - 3} y2={barsTop + 27} stroke={c.ink} strokeWidth="2" />
        {axisLine({ x, y: barsTop + 124, from: 0, to: end, ticks: Array.from({ length: Math.floor(end / step) + 1 }, (_, i) => i * step), unit: 'milliseconds' })}
      </>;
    }}
  </PaddedDrawing>;
}

export default function OffloadLab() {
  const [work, setWork] = useState(4);
  const [data, setData] = useState(2);
  const [unified, setUnified] = useState(false);
  const parameters = {
    work: work * 1e9, bytes: data * 1e9, hostRate: 50e9, acceleratorRate: 2000e9,
    linkBytesPerSecond: 16e9, accessBytesPerSecond: (unified ? 100 : 500) * 1e9, launchSeconds: 20e-6, unified,
  };
  const result = offload(parameters);
  const threshold = breakEvenWork({ ...parameters, bytesPerOperation: data / work });
  const faster = result.worthwhile ? 'Accelerator' : 'Host';
  const sentence = `The ${faster.toLowerCase()} is faster. Of the accelerator's ${milliseconds(result.accelerator)}, ${unified ? 'none is' : `${milliseconds(result.copy)} ${result.copy === 0 ? 'is' : 'are'}`} spent on copying.`;
  return <LabInstrument className="arch-lab">
    <PlotStage formula={`${decimal(work)} GFLOP, ${decimal(data)} GB`} status={`${faster} is faster`} tone={result.worthwhile ? 'success' : 'signal'}><OffloadDrawing {...{ result, data, unified, sentence }} /></PlotStage>
    <p role="status">{sentence}</p>
    <Legend items={[['Calculate', tone.logic], ['Read the data', tone.store], ...(unified ? [] : [['Copy over the link', tone.wait]])]} />
    <Toggle label="Unified memory" checked={unified} onChange={setUnified} />
    <div className="arch-controls">
      <Slider name="Kernel work" min={0.5} max={12} step={0.5} value={work} onChange={setWork} format={count('GFLOP')} />
      <Slider name="Data moved" min={0.2} max={maxData} step={0.2} value={data} onChange={setData} format={count('GB')} />
    </div>
    <Metrics items={[['Host time', milliseconds(result.host)], ['Accelerator time', milliseconds(result.accelerator)], ['Accelerator speedup', decimal(result.speedup) + '×']]} />
    <DataDisclosure summary="See each part of the accelerator time">
      <DataTable label="Offload cost components" headers={['Component', 'Duration']} rows={[
        ['Launch', milliseconds(parameters.launchSeconds)], ['Link copy at 16 GB/s', milliseconds(result.copy)], ['Compute at 2000 GFLOP/s', milliseconds(result.compute)],
        [`Data access at ${parameters.accessBytesPerSecond / 1e9} GB/s`, milliseconds(result.access)],
        ['Smallest job that gains, at the same bytes per operation', Number.isFinite(threshold) ? decimal(threshold / 1e9, 4) + ' GFLOP' : 'None'],
      ]} />
    </DataDisclosure>
  </LabInstrument>;
}
