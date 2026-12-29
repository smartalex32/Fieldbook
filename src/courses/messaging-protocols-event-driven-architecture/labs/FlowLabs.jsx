import React, { useState } from 'react';
import {
  Arrow, c, Cell, ChipToggle, ControlGroup, Curve, Drawing, FigurePlot, Head, integer, Label, LaneLab, LanePlayback, Note, Outcome, PlotStage, Pointer, Segmented, Slider, StagePair, tone, useMoments,
} from './kit.jsx';
import { backpressureHistory, batchPlan, recoveryPlan, repairPlan } from './models.js';

export function ReplayLab() {
  const [start, setStart] = useState(1300);
  const [retained, setRetained] = useState(400);
  const plan = repairPlan({ start, retained });
  return <LaneLab caption="Positions 1,300 to 1,500 were calculated wrongly, which is 201 records. The end is 1,600, the position of the next record to be written. The live group stays there and is not affected.">
    <PlotStage formula="bad range 1,300 to 1,500" status={!plan.repaired ? 'Nothing repaired' : plan.expired ? 'Part is gone' : plan.skipped ? 'Part is skipped' : 'Repaired'} tone={plan.expired || !plan.repaired ? 'danger' : plan.skipped ? 'signal' : 'success'}>
      <Drawing maxWidth={640} height={226} label={`The log keeps positions ${plan.floor} to 1599. The new group reads from ${plan.from}. It repairs ${plan.repaired} of 201 bad records. ${plan.expired} are deleted and ${plan.skipped} are skipped.`}>
        {width => {
          const px = value => 16 + (value - 1000) * (width - 32) / 600;
          const strip = (from, to, y, h, colour, rest) => to > from && <rect x={px(from)} y={y} width={px(to) - px(from)} height={h} fill={colour} stroke={colour} strokeWidth="1.6" {...rest} />;
          const early = px(plan.from) < 80;
          return <>
            <Label x={px(1400.5)} y={18} size={13} tone={tone.fault}>wrong results</Label>
            <path d={`M${px(1300)} 34v-8H${px(1501)}v8`} fill="none" stroke={tone.fault} strokeWidth="2" />
            {strip(1000, plan.floor, 42, 34, tone.machine, { fillOpacity: 0.04, strokeDasharray: '4 3' })}
            {strip(plan.floor, 1600, 42, 34, tone.stored, { fillOpacity: 0.14 })}
            {strip(Math.max(1300, plan.floor), 1501, 42, 34, tone.fault, { fillOpacity: 0.22 })}
            {plan.floor > 1090 && <Label x={px((1000 + plan.floor) / 2)} y={64} size={13} halo="none">deleted</Label>}
            {[1000, 1200, 1400, 1600].map(tick => <Note key={tick} x={px(tick)} y={94} mono anchor={tick === 1000 ? 'start' : tick === 1600 ? 'end' : 'middle'}>{integer(tick)}</Note>)}
            {strip(plan.from, 1600, 110, 26, tone.ack, { fillOpacity: 0.16 })}
            {strip(Math.max(1300, plan.from), Math.max(1501, plan.from), 110, 26, tone.ack, { fillOpacity: 0.3 })}
            <Label x={early ? px(plan.from) + 8 : px(1592)} y={128} anchor={early ? 'start' : 'end'} size={13} halo="none">{px(1600) - px(plan.from) > 90 ? 'read again' : ''}</Label>
            <Pointer x={px(plan.from) + 1} y={138} up length={18} tone={tone.ack} label={`starts at ${integer(plan.from)}`} anchor={early ? 'start' : px(plan.from) > width - 80 ? 'end' : 'middle'} dx={early ? -6 : px(plan.from) > width - 80 ? 8 : 0} />
            <Label x={16} y={204} anchor="start" size={13} tone={plan.repaired === plan.total ? tone.ack : tone.fault}>{`${plan.repaired} of ${plan.total} bad records can be repaired`}</Label>
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="The replay">
      <Slider name="New group starts at" value={start} min={1000} max={1590} step={10} format={integer} onChange={setStart} />
      <Slider name="Records kept in the log" value={retained} min={100} max={600} step={50} format={integer} onChange={setRetained} />
    </ControlGroup>
    <Outcome items={[['Records read again', integer(plan.read)], ['Bad records deleted', plan.expired], ['Bad records skipped', plan.skipped]]}>
      {plan.expired ? `The log now begins at ${integer(plan.floor)}. The ${plan.expired} bad records before that need another source, such as an archive.${plan.skipped ? ` The late start leaves another ${plan.skipped} in place.` : ''}`
        : plan.skipped ? `The group starts too late and leaves ${plan.skipped} wrong results in place.`
          : start < 1300 && plan.from < 1300 ? `The whole range is repaired. ${integer(1300 - plan.from)} good records before it are also calculated again.` : 'The whole range is repaired, and no record before it is read.'}
    </Outcome>
  </LaneLab>;
}

const flowPolicies = [['drop', 'Drop'], ['throttle', 'Slow the sender'], ['log', 'Keep in a log']];
const seconds = Array.from({ length: 31 }, (_, index) => index);

export function BackpressureLab() {
  const [policy, setPolicy] = useState('drop');
  const [disconnect, setDisconnect] = useState(false);
  const [producerRate, setProducer] = useState(120);
  const [consumerRate, setConsumer] = useState(80);
  const { rows } = backpressureHistory({ policy, scenario: disconnect ? 'disconnect' : 'mismatch', producerRate, consumerRate, cap: 200, offSeconds: 6, retained: 2000 });
  const clock = useMoments(seconds, { rate: 3, initial: 8 });
  const second = Math.floor(clock.time + 1e-6);
  const row = rows[second];
  const sum = key => rows.slice(0, second + 1).reduce((total, entry) => total + entry[key], 0);
  const log = policy === 'log';
  const limit = log ? 2000 : 200;
  const [lost, heldBack] = [sum('dropped'), sum('throttled')];
  const top = log ? 2400 : 240;
  const full = row.depth >= limit || (log && row.dropped > 0);
  return <LaneLab caption={`${log ? 'The log keeps the newest 2,000 records.' : 'The queue holds 200 messages.'} The rates are steady, and all arrivals of one second are counted before the work of that second. With the disconnection, the consumer is away from second 5 to second 11.`}>
    <PlotStage formula={`${producerRate} in, ${row.offline ? 0 : consumerRate} out each second`} status={row.offline ? 'Consumer away' : full ? 'Full' : row.depth ? 'Backlog' : 'Keeping up'} tone={full ? 'danger' : row.offline || row.depth ? 'signal' : 'success'}>
      <Drawing maxWidth={680} height={312} label={`After ${second} s, ${row.depth} messages wait. ${lost} are lost and ${heldBack} are held back at the sender.`}>
        {width => {
          const x = 52;
          return <>
            <Arrow x1={8} y1={36} x2={52} y2={36} color={tone.message} width={2.6} /><Label x={30} y={24} size={13} mono>{producerRate - row.throttled}</Label>
            <rect x="58" y="20" width={width - 180} height="32" rx="3" fill="none" stroke={tone.machine} strokeWidth="1.8" /><rect x="59" y="21" width={(width - 182) * Math.min(1, row.depth / limit)} height="30" fill={full ? tone.limit : tone.stored} fillOpacity=".35" />
            <Label x={58 + (width - 180) / 2} y={41} size={13}>{integer(row.depth)} wait</Label>
            <Arrow x1={width - 118} y1={36} x2={width - 76} y2={36} color={row.offline ? tone.fault : tone.work} width={2.6} dashed={row.offline ? '4 4' : undefined} />
            <Cell x={width - 72} y={20} w={64} h={32} tone={row.offline ? tone.fault : tone.work} dash={row.offline ? '4 3' : undefined}>{row.offline ? 'away' : `${row.delivered}/s`}</Cell>
            <Label x={58} y={74} anchor="start" size={13} tone={row.dropped ? tone.fault : c.muted}>{log ? `${integer(row.dropped)} deleted unread` : policy === 'drop' ? `${row.dropped} dropped in this second` : `${row.throttled} held back by the sender`}</Label>
            <FigurePlot x={x} y={116} w={width - x - 14} h={138} xDomain={[0, 30]} yDomain={[0, top]} xTicks={[0, 5, 10, 15, 20, 25, 30]} yTicks={log ? [[0, '0'], [1000, '1,000'], [2000, '2,000']] : [0, 100, 200]} xLabel="time (s)" yLabel="messages waiting">
              {(px, py) => <>
                {disconnect && <rect x={px(5)} y={116} width={px(11) - px(5)} height="138" fill={tone.fault} fillOpacity=".08" />}
                <path d={`M${px(0)} ${py(limit)}H${px(30)}`} stroke={tone.limit} strokeWidth="2" strokeDasharray="6 4" />
                <Curve px={px} py={py} points={rows.map(({ t, depth }) => [t, depth])} tone={tone.machine} width={1.4} dash="2 4" />
                {second > 0 && <Curve px={px} py={py} points={rows.slice(0, second + 1).map(({ t, depth }) => [t, depth])} tone={tone.stored} width={3} />}
                <circle cx={px(second)} cy={py(row.depth)} r="5" fill={tone.stored} stroke={c.plot} strokeWidth="1.6" />
              </>}
            </FigurePlot>
          </>;
        }}
      </Drawing>
    </PlotStage>
    <LanePlayback clock={clock} stepLabel="Next second" readout={`${second} s`} />
    <ControlGroup title="The rates and the rule">
      <Slider name="Producer rate" value={producerRate} min={20} max={200} step={10} format={value => value + ' messages/s'} onChange={setProducer} />
      <Slider name="Consumer rate" value={consumerRate} min={20} max={200} step={10} format={value => value + ' messages/s'} onChange={setConsumer} />
      <Segmented label="When the store is full" value={policy} onChange={setPolicy} options={flowPolicies} />
      <ChipToggle label="Disconnect the consumer for 6 s" checked={disconnect} onChange={setDisconnect} />
    </ControlGroup>
    <Outcome quiet={clock.playing} items={[['Waiting', integer(row.depth)], ['Lost so far', integer(lost)], ['Held back so far', integer(heldBack)], ['Delivered so far', integer(sum('delivered'))]]}>
      {row.offline ? !full ? 'Nobody takes messages out, so the backlog grows by everything that arrives.' : policy === 'drop' ? 'The consumer is away and the queue is full. Every new message is lost.' : policy === 'throttle' ? 'The consumer is away and the queue is full. The sender has to keep every new message back.' : 'The consumer is away and the log has reached its limit. The oldest records disappear unread.'
        : producerRate > consumerRate ? full ? policy === 'drop' ? `The queue is full. ${producerRate - consumerRate} messages are lost every second.` : policy === 'throttle' ? `The queue is full. The sender has to keep ${producerRate - consumerRate} messages back every second.` : `The log has reached its limit. The backlog stays level, and ${producerRate - consumerRate} old records disappear unread every second.`
          : `The backlog grows by ${producerRate - consumerRate} every second.`
          : row.depth ? producerRate === consumerRate ? 'Both rates are equal, so the backlog stays as it is.' : `The consumer has ${consumerRate - producerRate} messages a second to spare, and the backlog shrinks by that amount.` : 'The consumer keeps up, and nothing waits.'}
    </Outcome>
  </LaneLab>;
}

export function BatchLab() {
  const [batch, setBatch] = useState(1);
  const [lingerMs, setLinger] = useState(500);
  const [copies, setCopies] = useState(1);
  const plan = batchPlan({ batch, lingerMs, copies });
  const kbit = plan.bitRate / 1000;
  const over = kbit > 1000;
  return <LaneLab caption="120 readings of 200 B arrive each second, one every 8.3 ms. Each batch adds a 40 B header, and other overhead is left out. A batch leaves when it is full or when the longest wait is over.">
    <StagePair>
      <PlotStage formula={`${plan.size} in a batch`} status={`${plan.bytesEach.toFixed(1)} B each`} tone="primary">
        <Drawing maxWidth={420} height={252} label={`A batch of ${plan.size} readings carries ${Math.round(plan.bytesEach * plan.size)} bytes. The oldest reading waits ${Math.round(plan.oldestWaitMs)} ms.`}>
          {width => {
            const [columns, rows] = [10, 5];
            const w = (width - 16) / columns;
            return <>
              <Head x={8} y={16}>One batch</Head>
              <rect x="8" y="26" width={w - 3} height="20" fill={tone.limit} fillOpacity=".45" stroke={tone.limit} /><Note x={w + 14} y={41} anchor="start">one 40 B header</Note>
              {Array.from({ length: rows * columns }, (_, index) => index < plan.size && <rect key={index} x={8 + index % columns * w} y={54 + Math.floor(index / columns) * 24} width={w - 3} height="20" fill={tone.message} fillOpacity=".25" stroke={tone.message} />)}
              <Note x={8} y={190} anchor="start">Wait of the oldest reading</Note>
              <rect x="8" y="200" width={width - 16} height="16" fill="none" stroke={tone.machine} /><rect x="8" y="200" width={Math.max(2, (width - 16) * plan.oldestWaitMs / 500)} height="16" fill={tone.limit} fillOpacity=".5" />
              <Note x={8} y={234} anchor="start" mono>0</Note><Note x={width - 8} y={234} anchor="end" mono>500 ms</Note>
            </>;
          }}
        </Drawing>
      </PlotStage>
      <PlotStage formula="the slow link" status={over ? 'Too much' : 'Fits'} tone={over ? 'danger' : 'success'}>
        <Drawing maxWidth={420} height={252} label={`The link carries ${Math.round(kbit)} of 1000 kbit/s.`}>
          {width => {
            const py = value => 226 - value * 200 / 1200;
            const wide = Math.min(86, (width - 100) / 2);
            const single = batchPlan({ batch: 1, lingerMs, copies });
            const bar = (x, value, name, colour) => <g><rect x={x} y={py(value)} width={wide} height={226 - py(value)} fill={colour} fillOpacity=".3" stroke={colour} strokeWidth="1.8" /><Label x={x + wide / 2} y={py(value) + (value > 890 && value <= 1000 ? 19 : -8)} size={13} mono>{Math.round(value)}</Label><Note x={x + wide / 2} y={244}>{name}</Note></g>;
            return <>
              {[0, 500, 1000].map(tick => <g key={tick}><path d={`M46 ${py(tick)}H${width - 8}`} stroke={tick === 1000 ? tone.limit : c.grid} strokeWidth={tick === 1000 ? 2 : 1.2} strokeDasharray={tick === 1000 ? '6 4' : undefined} /><Note x={40} y={py(tick) + 5} anchor="end" mono>{tick}</Note></g>)}
              <Note x={8} y={14} anchor="start">kbit/s</Note>
              {bar(56, single.bitRate / 1000, 'one by one', tone.machine)}{bar(70 + wide, kbit, 'in batches', over ? tone.fault : tone.message)}
            </>;
          }}
        </Drawing>
      </PlotStage>
    </StagePair>
    <ControlGroup title="The sender">
      <Slider name="Readings in a full batch" value={batch} min={1} max={50} onChange={setBatch} />
      <Slider name="Longest wait" value={lingerMs} min={0} max={500} step={25} format={value => value + ' ms'} onChange={setLinger} />
      <Slider name="Copies over this link" value={copies} min={1} max={5} onChange={setCopies} />
    </ControlGroup>
    <Outcome items={[['Bytes per reading', plan.bytesEach.toFixed(1)], ['Oldest reading waits', Math.round(plan.oldestWaitMs) + ' ms'], ['On the link', Math.round(kbit) + ' kbit/s']]}>
      {plan.size < batch ? `The wait ends before the batch is full, so it leaves with ${plan.size} ${plan.size === 1 ? 'reading' : 'readings'}.`
        : plan.size === 1 ? 'Every reading pays for its own header and leaves at once.' : `${plan.size} readings share one header. Without batches the link would carry ${integer(Math.round(batchPlan({ batch: 1, lingerMs, copies }).bitRate / 1000))} kbit/s.`}
    </Outcome>
  </LaneLab>;
}

const duration = seconds => seconds === null ? 'never' : seconds === 0 ? 'nothing to drain' : seconds < 3600 * 2 ? (seconds / 60).toFixed(1) + ' min' : (seconds / 3600).toFixed(1) + ' h';

export function RecoveryLab() {
  const [outageHours, setOutage] = useState(6);
  const [bufferHours, setBuffer] = useState(12);
  const [linkKbps, setLink] = useState(1000);
  const plan = recoveryPlan({ outageHours, bufferHours, linkKbps });
  const end = Math.max(8, Math.min(48, Math.ceil(plan.series.at(-1).hour)));
  const top = Math.max(1, Math.ceil(plan.capacity / 1e6), Math.ceil(plan.stored / 1e6));
  const lost = plan.lost + plan.lostAfterReconnect;
  const never = plan.spare <= 0 && (plan.stored > 0 || plan.spare < 0);
  const step = end > 24 ? 12 : end > 12 ? 6 : 2;
  const middle = top > 5 ? Math.round(top / 2) : null;
  return <LaneLab caption="120 readings of 200 B arrive each second, during the outage and after it. The disk is measured in hours of that traffic. When it is full, new readings are lost. Losses after the outage are counted up to the right-hand end of the chart.">
    <PlotStage formula={`${outageHours} h outage`} status={never ? 'Never catches up' : lost ? 'Readings lost' : 'Complete'} tone={never || lost ? 'danger' : 'success'}>
      <Drawing maxWidth={680} height={328} label={`${integer(plan.stored)} readings are stored when the link returns. ${plan.lostAfterReconnect ? `${integer(lost)} are lost in total.` : `${integer(plan.lost)} did not fit.`} The link carries ${Math.round(plan.linkRate)} readings a second.`}>
        {width => {
          const scale = (width - 24) / 1250;
          const used = Math.min(plan.linkRate, 120);
          return <>
            <FigurePlot x={44} y={34} w={width - 60} h={156} xDomain={[0, end]} yDomain={[0, top * 1.12]} xTicks={Array.from({ length: Math.floor(end / step) + 1 }, (_, index) => index * step)} yTicks={[0, ...(middle ? [middle] : []), top]} xLabel="hours since the link failed" yLabel="stored readings (millions)">
              {(px, py) => <>
                {outageHours > 0 && <rect x={px(0)} y="34" width={px(outageHours) - px(0)} height="156" fill={tone.fault} fillOpacity=".08" />}
                <path d={`M${px(0)} ${py(plan.capacity / 1e6)}H${px(end)}`} stroke={tone.limit} strokeWidth="2" strokeDasharray="6 4" />
                <Curve px={px} py={py} points={plan.series.filter(({ hour }) => hour <= end).map(({ hour, backlog }) => [hour, backlog / 1e6])} tone={tone.stored} width={3} />
                {plan.lost > 0 && <path d={`M${px(bufferHours)} ${py(plan.capacity / 1e6)}H${px(outageHours)}`} stroke={tone.fault} strokeWidth="4" />}
              </>}
            </FigurePlot>
            <Head x={12} y={262}>Link afterwards, readings/s</Head>
            <rect x="12" y="272" width={1250 * scale} height="26" fill="none" stroke={tone.machine} strokeDasharray="3 3" />
            <rect x="12" y="272" width={used * scale} height="26" fill={tone.work} fillOpacity=".4" stroke={tone.work} />{plan.spare > 0 && <rect x={12 + 120 * scale} y="272" width={plan.spare * scale} height="26" fill={tone.stored} fillOpacity=".3" stroke={tone.stored} />}
            <path d={`M${12 + 120 * scale} 268v34`} stroke={tone.limit} strokeWidth="2.4" />
            <Label x={12} y={318} anchor="start" size={13} tone={tone.work}>{plan.spare < 0 ? `carries ${Math.round(plan.linkRate)} of 120 live` : 'live: 120'}</Label><Label x={width - 12} y={318} anchor="end" size={13} tone={plan.spare > 0 ? tone.stored : tone.fault}>{plan.spare > 0 ? `for the backlog: ${Math.round(plan.spare)}` : plan.spare === 0 ? 'nothing to spare' : `${Math.round(-plan.spare)} too few`}</Label>
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="The outage, the disk and the link">
      <Slider name="Outage" value={outageHours} min={0} max={24} format={value => value + ' h'} onChange={setOutage} />
      <Slider name="Disk holds" value={bufferHours} min={0} max={24} format={value => value + ' h'} onChange={setBuffer} />
      <Slider name="Link after the outage" value={linkKbps} min={0} max={2000} step={25} format={value => integer(value) + ' kbit/s'} onChange={setLink} />
    </ControlGroup>
    <Outcome items={[['Stored at the end of the outage', integer(plan.stored)], ['Disk used', `${integer(plan.storedBytes / 1e6)} MB`], ['Lost', integer(lost)], ['Time to drain', duration(never ? null : plan.drainSeconds)]]}>
      {never ? plan.spare === 0 ? 'The link carries exactly what arrives, so the backlog never gets smaller.'
        : bufferHours ? 'The link carries less than what arrives, so the backlog keeps growing until the disk is full.'
          : `There is no disk, and the link is too slow. ${Math.round(-plan.spare)} readings are lost every second even after the outage.`
        : lost ? `${bufferHours ? `The disk was full after ${bufferHours} h.` : 'There is no room on the disk.'}${plan.lost ? ' The thick part of the limit line marks the time in which every new reading was lost.' : ''}`
          : plan.stored === 0 ? 'Nothing had to be stored.' : `The link has ${integer(Math.round(plan.spare))} readings a second to spare. The backlog is gone after ${duration(plan.drainSeconds)}.`}
    </Outcome>
  </LaneLab>;
}
