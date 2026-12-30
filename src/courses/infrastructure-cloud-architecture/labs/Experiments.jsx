import React, { useState } from 'react';
import { PlotStage, ControlGroup } from '../../../components/lab/LabBench.jsx';
import { SystemLab, Select, Takeaway } from '../../../components/lab/SystemPlot.jsx';
import { Slider, Metrics } from '../../../components/lab/PlotKit.jsx';
import { TileRate, Guests } from '../figures/hosts.jsx';
import { Zones, Plan } from '../figures/cloud.jsx';
import { Pools } from '../figures/reliability.jsx';
import { Race, BufferPlot, Storm } from '../figures/economics.jsx';
import { tileRate, guestFit, zoneWork, reviewPlan, poolMargin, race, buffer, storm } from './models.js';

function Choice({ name, options, value, onChange }) {
  return <Select {...{ name, value, onChange }} options={options.map((s) => [s, s])} />;
}
function Experiment({ title, height, reading, items, note, controls, children }) {
  return (
    <SystemLab>
      <PlotStage formula={title} status={items[0].join(' · ')} statusLive>
        <svg
          viewBox={'0 0 400 ' + height}
          style={{ width: '100%', height: 'auto', maxWidth: 580, display: 'block', margin: 'auto' }}
          role="img"
          aria-label={reading}
        >
          {children}
        </svg>
      </PlotStage>
      <ControlGroup title="Change the conditions">{controls}</ControlGroup>
      <Metrics items={items} />
      <Takeaway>{reading}</Takeaway>
      <p className="lab-caption">{note}</p>
    </SystemLab>
  );
}
export function Tiles() {
  const [input, setInput] = useState(100),
    [processor, setProcessor] = useState(8);
  const data = tileRate(input, processor);
  const rateLabel = (rate) => rate + (rate === 1 ? ' tile/s' : ' tiles/s');
  return (
    <Experiment
      title="20 MB per tile"
      height={265}
      items={[
        ['Output', rateLabel(data.rate)],
        ['Input can feed', rateLabel(data.fromInput)],
        ['Limits meet', data.knee + ' MB/s'],
      ]}
      reading={
        input === data.knee
          ? 'The link and processor reach their limits together.'
          : input < data.knee
            ? 'The link limits output. The processor could handle more tiles.'
            : 'The processor limits output. A faster link alone cannot help.'
      }
      note="The moving dot shows output. At the processor limit the line levels out. The stages work steadily and independently, without startup or output delays."
      controls={
        <>
          <Slider name="Input (MB/s)" min={20} max={240} step={20} value={input} onChange={setInput} />
          <Slider name="Processor (tiles/s)" min={1} max={12} value={processor} onChange={setProcessor} />
        </>
      }
    >
      <TileRate data={data} />
    </Experiment>
  );
}
export function GuestsLab() {
  const [count, setCount] = useState(5),
    [platform, setPlatform] = useState(8);
  const data = guestFit(count, platform);
  return (
    <Experiment
      title="One surviving 64 GB host"
      height={219}
      items={[
        ['Memory balance', data.spare + ' GB'],
        ['Guests need', count * 12 + ' GB'],
        ['Available', 64 - platform + ' GB'],
      ]}
      reading={
        data.spare < 0
          ? 'Free ' + -data.spare + ' GB or place work elsewhere.'
          : data.spare === 0
            ? 'The guests fit exactly. No memory remains.'
            : 'All guests fit with ' + data.spare + ' GB to spare.'
      }
      note="Each guest takes 12 GB. Compare one fewer guest above with the selected count below. This checks memory alone. It cannot guarantee a restart."
      controls={
        <>
          <Slider name="Guests" min={1} max={6} value={count} onChange={setCount} />
          <Slider name="Platform (GB)" min={0} max={16} value={platform} onChange={setPlatform} />
        </>
      }
    >
      <Guests data={data} />
    </Experiment>
  );
}
export function ZonesLab() {
  const [lost, setLost] = useState('A'),
    [queue, setQueue] = useState('A only');
  const data = zoneWork(lost, queue === 'Survives either');
  return (
    <Experiment
      title="Six workers across two zones"
      height={253}
      items={[
        ['Taking jobs', data.working + ' of 6'],
        ['Live workers', data.live],
        ['Queue', data.reachable ? 'Reachable' : 'Unavailable'],
      ]}
      reading={
        data.reachable
          ? lost === 'None' ? 'All 6 workers have a path to the queue.' : 'All ' + data.live + ' surviving workers have a path to the queue.'
          : 'Three workers remain in B but none can take work. There is no second queue.'
      }
      note="The two-zone option represents a tested service that survives either loss. The drawing shows logical access, without replication delay or backlog."
      controls={
        <>
          <Choice name="Zone lost" options={['None', 'A', 'B']} value={lost} onChange={setLost} />
          <Choice name="Queue" options={['A only', 'Survives either']} value={queue} onChange={setQueue} />
        </>
      }
    >
      <Zones data={data} />
    </Experiment>
  );
}
export function PlanLab() {
  const [route, setRoute] = useState('New'),
    [volume, setVolume] = useState('Replace'),
    [copy, setCopy] = useState('No');
  const data = reviewPlan(route, volume === 'Replace', copy === 'Yes');
  return (
    <Experiment
      title="Where will the app read?"
      height={234}
      items={[
        ['Visible tiles', data.tiles + ' of 12'],
        ['Route', route],
        ['Volume', data.replace ? 'Replacement' : 'Original'],
        ['Verified copy', copy],
      ]}
      reading={
        'The ' +
        route.toLowerCase() +
        ' route reaches the app. ' +
        (!data.replace
          ? 'It still reads the original volume.'
          : data.tiles
            ? 'The replacement holds a verified copy. Before switching, check for tiles written since the copy, a tested way back and who approves the change.'
            : 'The replacement is empty. Stop and review the data plan.')
      }
      note="A solid line shows the proposed route. Either route works. A verified copy contains all twelve tiles. This previews a plan without executing it or predicting provider behaviour."
      controls={
        <>
          <Choice name="Route" options={['Old', 'New']} value={route} onChange={setRoute} />
          <Choice name="Volume" options={['Keep', 'Replace']} value={volume} onChange={setVolume} />
          <Choice name="Verified copy" options={['No', 'Yes']} value={copy} onChange={setCopy} />
        </>
      }
    >
      <Plan data={data} />
    </Experiment>
  );
}
export function PoolsLab() {
  const [n, setN] = useState(2),
    [loss, setLoss] = useState('Yes'),
    [demand, setDemand] = useState(90);
  const data = poolMargin(n, loss === 'Yes', demand);
  return (
    <Experiment
      title="60 requests/s per pool"
      height={219}
      items={[
        ['Margin', data.margin + ' requests/s'],
        ['Surviving pools', data.survivors],
        ['Capacity', data.capacity + ' requests/s'],
      ]}
      reading={
        data.margin < 0
          ? 'The available pools fall short by ' + -data.margin + ' requests/s.'
          : data.margin === 0
            ? 'The available pools just meet demand. No reserve remains.'
            : 'Capacity exceeds demand by ' + data.margin + ' requests/s.'
      }
      note="Traffic moves immediately to surviving pools. Their dependencies stay healthy and independent. A crossed place is lost."
      controls={
        <>
          <Slider name="Pools before loss" min={1} max={4} value={n} onChange={setN} />
          <Choice name="Lose one" options={['Yes', 'No']} value={loss} onChange={setLoss} />
          <Slider name="Demand (requests/s)" min={30} max={180} step={10} value={demand} onChange={setDemand} />
        </>
      }
    >
      <Pools data={data} />
    </Experiment>
  );
}
const minutes = (n) => Number(n.toFixed(2)) + ' min';
export function RaceLab() {
  const [rate, setRate] = useState(0.4),
    [wait, setWait] = useState(0);
  const data = race(rate, wait);
  return (
    <Experiment
      title="90 GB to send, 10 min to run"
      height={267}
      items={[
        ['Remote finish', minutes(data.finish)],
        ['Transfer', minutes(data.transfer)],
        ['Margin', minutes(data.margin)],
      ]}
      reading={
        data.margin < 0
          ? 'Remote finishes ' + minutes(-data.margin) + ' later than local.'
          : data.margin === 0
            ? 'Both finish at 35 minutes.'
            : 'A further ' + minutes(data.margin) + ' of waiting would bring the two finishes level.'
      }
      note="Only approved derived data can travel. Each byte has eight bits. The plot spans all settings, from zero to 75 minutes. Excludes output transfer and validation."
      controls={
        <>
          <Slider name="Link rate (Gbit/s)" min={0.3} max={1} step={0.1} value={rate} onChange={setRate} />
          <Slider name="Queue wait (min)" min={0} max={20} value={wait} onChange={setWait} />
        </>
      }
    >
      <Race data={data} />
    </Experiment>
  );
}
export function BufferLab() {
  const [duration, setDuration] = useState(180),
    [free, setFree] = useState(720);
  const data = buffer(duration, free);
  return (
    <Experiment
      title="4 MB per minute"
      height={263}
      items={[
        ['Space needed', data.needed + ' MB'],
        ['Full after', data.fills + ' min'],
        ['Shortfall', data.unmet + ' MB'],
      ]}
      reading={
        data.unmet
          ? 'The station needs another ' + data.unmet + ' MB. Plan what happens at the limit.'
          : data.needed === free
            ? 'The last reading fills the store exactly.'
            : 'The store still has ' + (free - data.needed) + ' MB free.'
      }
      note="The line measures demand, including data that would not fit. The dot marks the chosen outage. No compression or extra space for metadata. Raw readings must stay on site."
      controls={
        <>
          <Slider name="Outage (min)" min={0} max={300} step={10} value={duration} onChange={setDuration} />
          <Slider name="Free storage (MB)" min={400} max={1200} step={40} value={free} onChange={setFree} />
        </>
      }
    >
      <BufferPlot data={data} />
    </Experiment>
  );
}
export function StormLab() {
  const [design, setDesign] = useState('Hybrid'),
    [link, setLink] = useState('Down'),
    [defer, setDefer] = useState('Yes');
  const data = storm(design, link === 'Up', defer === 'Yes');
  return (
    <Experiment
      title="Four raw shares and eight tiles"
      height={269}
      items={[
        ['Location and timing', data.passes ? 'Pass' : 'Fail'],
        ['Link', link],
        ['Tiles may wait', defer],
        ['Reachable slots', data.reachable],
        ['Raw placement', data.localRaw ? 'Local' : 'Forbidden'],
        ['Unreachable slots', data.delayed],
      ]}
      reading={
        !data.localRaw
          ? 'Raw processing would leave the site. Reject this proposal.' +
            (data.delayed ? ' The link also cuts off all twelve slots.' : '')
          : !data.delayed
            ? 'All twelve slots are reachable and raw work stays local.'
            : data.passes
              ? 'Four tiles wait as allowed. All four raw shares stay local.'
              : 'Four tiles would wait but the deadline requires all eight immediately.'
      }
      note="Cylinders represent raw work and squares represent tile jobs. A cross marks a forbidden proposal or broken link. Backups still reach the second site over a separate link in this example. This test cannot predict waiting time or approve a real transfer."
      controls={
        <>
          <Choice name="Design" options={['Owned', 'Hybrid', 'Cloud']} value={design} onChange={setDesign} />
          <Choice name="Link" options={['Up', 'Down']} value={link} onChange={setLink} />
          <Choice name="Tiles may wait" options={['Yes', 'No']} value={defer} onChange={setDefer} />
        </>
      }
    >
      <Storm data={data} />
    </Experiment>
  );
}
