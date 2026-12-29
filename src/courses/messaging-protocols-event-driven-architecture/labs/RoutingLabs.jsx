import React, { useState } from 'react';
import {
  c, Cell, ChipToggle, ControlGroup, Cross, Drawing, Head, Label, LaneLab, Note, Outcome, PlotStage, Rule, Segmented, Select, Slider, Tick, tone,
} from './kit.jsx';
import { compareLevels, fanoutHistory, partitionScenario, publishReading, routeMessage, routingMessages, routingModels } from './models.js';

const list = (items, name = 'none') => items.length ? items.join(', ') : name;

const most = 8;

export function FanoutLab() {
  const [messages, setMessages] = useState(() => publishReading([], { workers: 2, archiveShares: false }));
  const [workers, setWorkers] = useState(2);
  const [archiveShares, setShares] = useState(false);
  const published = messages.length;
  const { receivers, alertQueue } = fanoutHistory(messages, { workers, archiveShares });
  const copies = receivers.reduce((sum, { received }) => sum + received.length, 0);
  const archive = receivers.find(({ name }) => name === 'Archive');
  return <LaneLab caption="Every receiver keeps up and nothing fails, so no reading is sent twice. A change below applies only to the readings you publish afterwards. The workers take turns in a fixed order here. A real broker offers work to whoever is ready.">
    <PlotStage formula={`${published} published`} status={archive.received.length === published ? 'Archive has everything' : 'Archive has gaps'} tone={archive.received.length === published ? 'success' : 'danger'}>
      <Drawing maxWidth={560} height={312} label={receivers.map(({ name, received }) => `${name} received ${list(received)}.`).join(' ')}>
        {width => {
          const left = 82;
          const size = Math.min(30, (width - left - 10) / most);
          const rows = [...receivers.filter(({ shares }) => !shares), ...receivers.filter(({ shares }) => shares)];
          const firstShared = rows.findIndex(({ shares }) => shares);
          const y = index => 74 + index * 34 + (index >= firstShared ? 14 : 0);
          return <>
            <Head x={8} y={18}>Published</Head>
            {Array.from({ length: most }, (_, index) => <Cell key={index} x={left + index * size} y={2} w={size - 4} h={26} mono tone={index < published ? tone.message : tone.machine} strong={index === published - 1} dash={index < published ? undefined : '3 4'}>{index < published ? index + 1 : undefined}</Cell>)}
            <Rule y={40} x2={width - 8} /><Note x={8} y={60} anchor="start">A copy each</Note>
            {rows.map(({ name, received, shares, gone }, index) => <g key={name}>
              <Label x={8} y={y(index) + 17} anchor="start" size={13} weight={gone ? 500 : 700} tone={gone ? c.muted : c.ink}>{name}</Label>
              {Array.from({ length: most }, (_, item) => <Cell key={item} x={left + item * size} y={y(index)} w={size - 4} h={26} mono tone={received.includes(item + 1) ? shares ? tone.work : tone.stored : tone.machine} strong={item === published - 1 && received.includes(item + 1)} dash={received.includes(item + 1) ? undefined : '2 5'}>{received.includes(item + 1) ? item + 1 : undefined}</Cell>)}
            </g>)}
            <path d={`M8 ${y(firstShared) - 7}H${width - 8}`} stroke={tone.limit} strokeWidth="1.8" strokeDasharray="5 4" />
            <Label x={8} y={y(rows.length) + 8} anchor="start" size={13} tone={tone.limit}>Below the line: one shared queue</Label>
          </>;
        }}
      </Drawing>
    </PlotStage>
    <div className="lane-actions">
      <button type="button" className="button" disabled={published === most} onClick={() => setMessages(publishReading(messages, { workers, archiveShares }))}>Publish a reading</button>
      <button type="button" className="button" disabled={published === 0} onClick={() => setMessages([])}>Clear</button>
    </div>
    <ControlGroup title="The receivers">
      <Slider name="Alert workers" value={workers} min={1} max={4} onChange={setWorkers} />
      <ChipToggle label="Put the archive on the alert queue" checked={archiveShares} onChange={setShares} />
    </ControlGroup>
    <Outcome items={[['Copies made', copies], ['Archive received', `${archive.received.length} of ${published}`], ['Taking turns on the alert queue', alertQueue.length]]}>
      {published === 0 ? 'Publish a reading to see who receives it.' : archiveShares
        ? 'The archive now competes for work. From now on, a reading that an alert worker takes never reaches it.'
        : `${archive.received.length < published ? 'From now on, each' : 'Each'} reading gives three copies: forecast, archive and one alert worker. ${workers === 1 ? 'The only alert worker takes every new one.' : 'More alert workers divide the same copies.'}`}
    </Outcome>
  </LaneLab>;
}

const routeNames = { tide: 'Tide level', salinity: 'Raw salinity', flood: 'Flood alert', heartbeat: 'Heartbeat' };
const plainPattern = pattern => pattern.replace(/^\$share\/[^/]+\//, '');

export function RoutingLab() {
  const [model, setModel] = useState('mqtt');
  const [message, setMessage] = useState('flood');
  const [chosen, setChosen] = useState('Dashboard');
  const result = routeMessage(model, message);
  const row = result.rows.find(({ subscriber }) => subscriber === chosen);
  const compared = compareLevels(model, row.pattern, result.topic);
  const separator = model === 'mqtt' ? '/' : '.';
  return <LaneLab caption="In MQTT, the filter of the two alert workers starts with $share/alerts/, which makes them share. The drawing leaves out that prefix. Worker A always gets the shared copy here. Access rules are not part of the lab.">
    <ControlGroup title="Publish">
      <Select name="Routing model" value={model} onChange={setModel} options={Object.entries(routingModels).map(([id, { label }]) => [id, label])} />
      <Select name="Published message" value={message} onChange={setMessage} options={routingMessages.map(id => [id, routeNames[id]])} />
      <Select name="Subscriber to inspect" value={chosen} onChange={setChosen} options={result.rows.map(({ subscriber }) => [subscriber, subscriber])} />
    </ControlGroup>
    <PlotStage formula={result.topic} status={`${result.deliveries} ${result.deliveries === 1 ? 'copy' : 'copies'}`} tone={result.deliveries ? 'success' : 'danger'}>
      <Drawing maxWidth={560} height={356} label={`${result.rows.map(({ subscriber, status }) => `${subscriber}: ${status.toLowerCase()}.`).join(' ')} ${chosen} compares ${compared.rows.length} levels and ${compared.matches ? 'matches' : 'does not match'}.`}>
        {width => {
          const cells = compared.rows.length;
          const w = Math.min(104, (width - 16) / Math.max(4, cells) - 4);
          return <>
            {result.rows.map(({ subscriber, pattern, status, matched }, index) => {
              const y = 4 + index * 32;
              const got = status === 'DELIVERED';
              return <g key={subscriber}>
                {subscriber === chosen && <rect x="2" y={y} width={width - 4} height="30" rx="5" fill={tone.work} fillOpacity=".1" stroke={tone.work} strokeWidth="1.6" />}
                <Label x={8} y={y + 20} anchor="start" size={13} weight={got ? 700 : 550} tone={got ? c.ink : c.muted}>{subscriber.replace('Operations monitor', 'Monitor').replace('Quality control', 'Quality')}</Label>
                <Label x={Math.min(width - 156, 200)} y={y + 20} anchor="start" size={13} mono weight={500} tone={got ? c.ink : c.muted}>{plainPattern(pattern)}</Label>
                {got ? <Tick x={width - 14} y={y + 15} /> : matched ? <Note x={width - 14} y={y + 19}>–</Note> : <Cross x={width - 14} y={y + 15} size={5} />}
              </g>;
            })}
            <Rule y={206} x2={width - 8} />
            <Head y={228}>{chosen}, level by level</Head>
            {compared.rows.map(({ part, level, wildcard, fits }, index) => {
              const x = 8 + index * (w + 4);
              const colour = !fits ? tone.fault : wildcard ? tone.limit : tone.ack;
              const parts = (level ?? '').split(separator);
              const long = parts.length > 1;
              const span = long || (part === '#' || part === '>') ? width - 8 - x : w;
              return <g key={index}>
                <Cell x={x} y={240} w={span} h={30} tone={colour} strong mono dash={part === undefined ? '3 4' : undefined}>{part}</Cell>
                <Cell x={x} y={278} w={span} h={30} tone={level === undefined ? tone.machine : tone.message} dash={level === undefined ? '3 4' : undefined}>{long ? parts.join(separator) : (level ?? '').replace('station-', 'stn-')}</Cell>
              </g>;
            })}
            <Label x={8} y={334} anchor="start" size={13} tone={compared.matches ? tone.ack : tone.fault}>{compared.matches ? 'Every level fits.' : `Level ${compared.rows.length} differs, so the search stops.`}</Label>
          </>;
        }}
      </Drawing>
    </PlotStage>
    <Outcome items={[['Copies delivered', result.deliveries], ['Filters that match', result.rows.filter(({ matched }) => matched).length]]}>
      {result.mode === 'None' ? 'No filter matches this route.' : result.rows.some(({ matched, group }) => matched && group)
        ? 'Both alert workers match, but they share one copy. A dash marks the worker that is not served this time.' : 'Every matching subscriber gets its own copy.'}
    </Outcome>
  </LaneLab>;
}

export function PartitionLab() {
  const [partitions, setPartitions] = useState(6);
  const [consumers, setConsumers] = useState(4);
  const [keyStrategy, setKey] = useState('station');
  const [failFirst, setFail] = useState(false);
  const result = partitionScenario({ partitions, consumers, keyStrategy, failFirst });
  const spare = result.consumers.filter(({ status }) => status !== 'ACTIVE');
  const unread = result.consumers.filter(({ status, messages }) => status === 'ACTIVE' && messages === 0).length;
  const longest = Math.max(...result.perPartition);
  return <LaneLab caption="Six stations send 44 records in total. The number in a block is the station and its width is the number of records. The hash is a teaching example, and real clients may place the same keys differently.">
    <PlotStage formula={`44 records, ${partitions} ${partitions === 1 ? 'partition' : 'partitions'}`} status={result.active === 0 ? 'Nobody reads' : failFirst ? 'C1 has failed' : result.idle ? `${result.idle} idle` : 'Every worker has a partition'} tone={result.active === 0 ? 'danger' : failFirst || result.idle ? 'signal' : 'success'}>
      <Drawing maxWidth={620} height={308} label={result.consumers.map(({ name, partitions: owned, messages, status }) => `${name} is ${status.toLowerCase()}, owns ${list(owned.map(item => 'P' + item))} and reads ${messages} records.`).join(' ')}>
        {width => {
          const unit = (width - 104) / longest;
          return <>
            <Note x={36} y={16} anchor="start">Partition</Note><Note x={width - 26} y={16}>Owner</Note>
            {result.segments.map((runs, index) => {
              const y = 26 + index * 28;
              const owner = result.consumers.find(({ partitions: owned }) => owned.includes(index));
              let x = 36;
              return <g key={index}>
                <Label x={30} y={y + 17} anchor="end" size={13} weight={700}>P{index}</Label>
                {runs.map(({ station, count }) => { const left = x; x += count * unit; const split = result.stationPartitions[station].length > 1; return <Cell key={station} x={left} y={y} w={count * unit} h={24} tone={split ? tone.fault : tone.stored}>{Number(station.slice(-2))}</Cell>; })}
                {!runs.length && <Note x={42} y={y + 17} anchor="start">empty</Note>}
                <Cell x={width - 46} y={y} w={40} h={24} tone={owner ? tone.work : tone.fault} dash={owner ? undefined : '4 3'}>{owner?.name ?? 'none'}</Cell>
              </g>;
            })}
            <Label x={8} y={274} anchor="start" size={13}>{spare.length ? 'No partition:' : 'Every worker owns a partition.'}</Label>
            {spare.map(({ name, status }, index) => <Cell key={name} x={8 + index * Math.min(44, (width - 16) / 8)} y={282} w={Math.min(40, (width - 16) / 8 - 3)} h={24} tone={status === 'OFFLINE' ? tone.fault : tone.machine} dash="4 3">{name}</Cell>)}
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="The topic and the group">
      <Slider name="Partitions" value={partitions} min={1} max={8} onChange={setPartitions} />
      <Slider name="Workers in the group" value={consumers} min={1} max={8} onChange={setConsumers} />
      <Segmented label="Where a record goes" value={keyStrategy} onChange={setKey} options={[['station', 'By station'], ['roundRobin', 'Take turns']]} />
      <ChipToggle label="Worker C1 fails" checked={failFirst} onChange={setFail} />
    </ControlGroup>
    <Outcome items={[['Workers with a partition', result.active], ['Stations kept together', `${result.orderedStations} of 6`], ['Most records for one worker', result.busiest]]}>
      {result.active === 0 ? 'The only worker has failed. The records stay in the partitions until somebody reads them.'
        : (failFirst ? (result.active === 1 ? 'C1 has failed, and the remaining worker has taken over its partitions. ' : 'C1 has failed, and the other workers have taken over its partitions. ') : '') + (keyStrategy === 'station' ? 'Every station stays on one partition, so its order can be kept. ' + (result.active === 1 ? 'One worker has to do all the work.' : 'The load is uneven, because some stations send more.')
          : partitions === 1 ? 'With one partition, taking turns changes nothing.' : 'The partitions fill evenly, but the records of one station are spread over several of them. Their order is no longer kept in one place.')
          + (unread ? ` ${unread} of the workers ${unread === 1 ? 'has a partition' : 'have partitions'} with nothing to read.` : '')}
    </Outcome>
  </LaneLab>;
}

