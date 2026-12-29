import React, { useState } from 'react';
import {
  Arrow, Bench, c, Cell, ChipToggle, ControlGroup, Cross, Drawing, Envelope, Head, KeyShape, Label, Note, plural, PlotStage, Result, Segmented, Slider, tone,
} from '../../../components/lab/SecurityBench.jsx';
import { backupState, counterHistory, migrationExposure, rewrapCost } from './toy-models.js';

const cutover = 11;
const keepDays = 14;

export function RotationLab() {
  const [day, setDay] = useState(11);
  const [destroyed, setDestroyed] = useState(26);
  const { backups, lost, needOld } = backupState({ day, cutover, destroyed, keepDays });
  const state = Object.fromEntries(backups.map(backup => [backup.made, backup]));
  const retired = day >= destroyed;
  const safe = cutover - 1 + keepDays;
  return <Bench caption="One backup is made each day and kept for 14 days. The number in a box is the day it was made.">
    <PlotStage formula={`day ${day}`} status={lost ? `${plural(lost, 'backup')} cannot be opened` : 'Every backup opens'} tone={lost ? 'danger' : 'success'}>
      <Drawing height={246} maxWidth={620} label={`On day ${day}, ${plural(needOld, 'kept backup')} ${needOld === 1 ? 'needs' : 'need'} version 3 and ${lost} cannot be opened.`}>
        {width => {
          const step = (width - 16) / 10;
          return <>
            <KeyShape x={30} y={24} tone={retired ? tone.idle : tone.sealed} />{retired && <Cross x={30} y={24} size={11} />}<Note x={54} y={29} anchor="start" tone={retired ? tone.bad : c.ink}>v3 {retired ? 'destroyed' : 'kept'}</Note>
            <KeyShape x={width / 2 + 24} y={24} tone={day >= cutover ? tone.key : tone.idle} hollow={day < cutover} /><Note x={width / 2 + 48} y={29} anchor="start" tone={c.ink}>v4 {day >= cutover ? 'in use' : 'not yet'}</Note>
            {Array.from({ length: 30 }, (_, index) => {
              const made = index + 1;
              const backup = state[made];
              const x = 8 + (index % 10) * step;
              const y = 58 + Math.floor(index / 10) * 58;
              const colour = !backup ? tone.idle : !backup.readable ? tone.bad : backup.version === 3 ? tone.sealed : tone.key;
              return <g key={made}>
                <Cell x={x + 1.5} y={y} w={step - 3} h={34} tone={colour} dash={backup ? undefined : '3 3'} strong={made === day}>{backup || made > day ? made : ''}</Cell>
                {backup && !backup.readable && <path d={`M${x + 4} ${y + 31}L${x + step - 4} ${y + 3}`} stroke={tone.bad} strokeWidth="2.2" />}
                {made === day && <path d={`M${x + step / 2} ${y + 36}l-5 8h10Z`} fill={c.ink} />}
                {made === destroyed && <path d={`M${x + 1} ${y - 4}h${step - 2}`} stroke={tone.bad} strokeWidth="3.4" />}
              </g>;
            })}
            <Note x={width / 2} y={234}>arrow: today · red bar: v3 is destroyed</Note>
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Plan">
      <Slider name="Day" min={1} max={30} value={day} onChange={setDay} />
      <Slider name="Destroy version 3 on day" min={cutover} max={30} value={destroyed} onChange={setDestroyed} />
    </ControlGroup>
    <Result items={[['Backups kept', backups.length], ['Need version 3', needOld], ['Cannot be opened', lost]]}>
      {lost ? `Version 3 is gone, but ${plural(lost, 'kept backup')} still ${lost === 1 ? 'needs' : 'need'} it. A backup without its key is only noise.` : needOld ? `Version 3 makes no new backups after day ${cutover - 1}. It is still needed to open ${plural(needOld, 'old one')}.` : destroyed < safe ? `No kept backup needs version 3 any more. But ${destroyed === safe - 1 ? `on day ${destroyed}` : `from day ${destroyed} to day ${safe - 1}`}, some copies could not be opened.` : `No kept backup needs version 3 any more. The last one left on day ${safe}.`}
    </Result>
  </Bench>;
}

const bytesText = bytes => (bytes === 0 ? '0 bytes' : bytes < 1e6 ? `${(bytes / 1e3).toLocaleString('en-GB')} KB` : bytes < 1e9 ? `${(bytes / 1e6).toLocaleString('en-GB', { maximumFractionDigits: 1 })} MB` : `${(bytes / 1e9).toLocaleString('en-GB', { maximumFractionDigits: 1 })} GB`);

export function RewrapLab() {
  const [change, setChange] = useState('kek');
  const [objects, setObjects] = useState(1000);
  const [megabytes, setMegabytes] = useState(5);
  const { keys, payload } = rewrapCost({ objects, megabytes, change });
  const all = change === 'dek';
  return <Bench caption="Invented sizes. On this scale each label is a thousand times the one before, because the two amounts are so far apart.">
    <PlotStage formula={`${objects.toLocaleString('en-GB')} objects of ${megabytes} MB`} status={`${bytesText(keys + payload)} written`} tone={all ? 'signal' : 'success'}>
      <Drawing height={300} maxWidth={560} label={`${bytesText(keys)} of wrapped keys and ${bytesText(payload)} of data are written again.`}>
        {width => {
          const gap = (width - 24) / 4;
          const log = bytes => 12 + Math.max(0, Math.log10(bytes) - 3) / 9 * (width - 28);
          const bar = (y, name, bytes, colour) => <g><Note x={12} y={y} anchor="start" tone={c.ink}>{name}: {bytesText(bytes)}</Note><rect x={12} y={y + 7} width={width - 28} height="16" fill={c.plot} stroke={c.grid} />{bytes > 0 && <rect x={12} y={y + 7} width={log(bytes) - 12} height="16" fill={colour} fillOpacity=".5" stroke={colour} />}</g>;
          return <>
            <KeyShape x={width / 2 - 62} y={20} tone={all ? tone.key : tone.limit} s={1.2} /><Note x={width / 2 - 36} y={25} anchor="start" tone={c.ink}>{all ? 'wrapping key' : 'new wrapping key'}</Note>
            {[0, 1, 2, 3].map(index => { const x = 12 + (index + 0.5) * gap; return <g key={index}>
              <Arrow x1={width / 2} y1={34} x2={x} y2={56} color={c.axis} />
              <Envelope x={x} y={76} w={48} h={32} tone={tone.limit} /><KeyShape x={x} y={84} s={0.62} tone={all ? tone.limit : tone.key} />
              <Cell x={x - 25} y={100} w={50} h={48} tone={all ? tone.limit : tone.sealed} strong={all}>{megabytes} MB</Cell></g>; })}
            <Note x={width / 2} y={168}>4 shown · amber is written again</Note>
            {bar(192, 'Wrapped keys', keys, tone.limit)}{bar(234, 'Data', payload, tone.limit)}
            {[3, 6, 9, 12].map((power, index) => <Note key={power} x={12 + index / 3 * (width - 28)} y={278} anchor={index === 0 ? 'start' : index === 3 ? 'end' : 'middle'}>{['1 KB', '1 MB', '1 GB', '1 TB'][index]}</Note>)}
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Change">
      <Segmented label="Which key is new" value={change} onChange={setChange} options={[['kek', 'Wrapping key'], ['dek', 'Data keys']]} />
      <Slider name="Objects" min={100} max={10000} step={100} value={objects} format={value => value.toLocaleString('en-GB')} onChange={setObjects} />
      <Slider name="Size of one object" min={1} max={50} value={megabytes} format={value => value + ' MB'} onChange={setMegabytes} />
    </ControlGroup>
    <Result items={[['Keys written', bytesText(keys)], ['Data written', bytesText(payload)]]}>
      {all ? 'New data keys mean that every object is opened and sealed again. This is needed when a data key may have leaked.' : 'Only the small wrapped keys change. The data stays as it is, still under the same data keys.'}
    </Result>
  </Bench>;
}

const block = 4;

export function CounterLab() {
  const [reserve, setReserve] = useState(false);
  const [snapshotAt, setSnapshotAt] = useState(4);
  const [after, setAfter] = useState(3);
  const before = 7;
  const { first, second, repeated } = counterHistory({ before, snapshotAt, after, block: reserve ? block : 0 });
  const skipped = reserve ? second[0] - before - 1 : 0;
  return <Bench caption="The box shows the number used for one message. Both rows belong to the same key.">
    <PlotStage formula="one key, one use per number" status={repeated.length ? `${plural(repeated.length, 'number')} used twice` : 'No number used twice'} tone={repeated.length ? 'danger' : 'success'}>
      <Drawing height={210} maxWidth={620} label={`Before the restore: 1 to ${before}. After it: ${second[0]} to ${second.at(-1)}. ${repeated.length} repeated.`}>
        {width => {
          const step = (width - 16) / 14;
          const x = value => 8 + (value - 1) * step;
          const row = (y, values) => values.map(value => <Cell key={value} x={x(value) + 1} y={y} w={step - 2} h={32} tone={repeated.includes(value) ? tone.bad : tone.sealed} strong={repeated.includes(value)}>{value}</Cell>);
          const cut = x(snapshotAt + 1);
          return <>
            {repeated.map(value => <path key={value} d={`M${x(value) + step / 2} 80V110`} stroke={tone.bad} strokeWidth="1.6" strokeDasharray="3 4" />)}
            <Head x={8} y={20}>First run</Head>{row(46, first)}
            <path d={`M${cut} 42V84`} stroke={tone.limit} strokeWidth="2.6" strokeDasharray="4 3" /><Note x={Math.min(width - 34, Math.max(38, cut))} y={37} tone={tone.limit}>snapshot</Note>
            {row(114, second)}<Head x={8} y={176}>After the restore</Head>
            {reserve && Array.from({ length: Math.ceil(before / block) }, (_, index) => <path key={index} d={`M${x(index * block + 1) + 2} 152v6h${block * step - 4}v-6`} fill="none" stroke={tone.good} strokeWidth="1.8" />)}
            <Note x={8} y={196} anchor="start" tone={reserve ? tone.good : c.muted}>{reserve ? `stored outside: reserved up to ${Math.ceil(before / block) * block}` : `the writer remembers only number ${snapshotAt}`}</Note>
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Restore">
      {!reserve && <Slider name="Snapshot taken after number" min={1} max={7} value={snapshotAt} onChange={setSnapshotAt} />}
      <Slider name="Messages after the restore" min={1} max={6} value={after} onChange={setAfter} />
      <ChipToggle label="Reserve numbers in advance" checked={reserve} onChange={setReserve} />
    </ControlGroup>
    <Result items={[['Continues at', second[0]], ['Used twice', repeated.length], ['Skipped', skipped]]}>
      {reserve ? `Blocks of four are recorded outside before they are used. After the restore the writer starts a new block. It wastes ${plural(skipped, 'number')} and repeats none.` : repeated.length ? 'The restored writer has forgotten its last messages and uses their numbers again. For GCM this breaks the protection.' : 'The snapshot is newer than the last message, so nothing was forgotten. You cannot count on that.'}
    </Result>
  </Bench>;
}

const firstYear = 2027;
const lastYear = 2075;

export function MigrationLab() {
  const [secretFor, setSecretFor] = useState(15);
  const [migration, setMigration] = useState(4);
  const [breakYear, setBreakYear] = useState(2040);
  const { lastOld, sensitiveUntil, exposed, safeBefore } = migrationExposure({ secretFor, migration, breakYear, start: firstYear });
  return <Bench caption="The year of the break is an assumption that you choose. Nobody can give a reliable date.">
    <PlotStage formula={`secret for ${plural(secretFor, 'year')}`} status={exposed ? `${plural(exposed, 'year')} exposed` : 'No exposure'} tone={exposed ? 'danger' : 'success'}>
      <Drawing height={226} maxWidth={620} label={`The last old record is made in ${lastOld} and stays sensitive until ${sensitiveUntil}. The assumed break is in ${breakYear}. ${plural(exposed, 'year')} ${exposed === 1 ? 'is' : 'are'} exposed.`}>
        {width => {
          const x = year => 14 + (year - firstYear) / (lastYear - firstYear) * (width - 28);
          const late = x(breakYear) > width - 90;
          const bar = (y, from, to, colour, strong) => to > from && <rect x={x(from)} y={y} width={x(to) - x(from)} height="24" fill={colour} fillOpacity={strong ? 0.5 : 0.22} stroke={colour} strokeWidth="1.8" />;
          return <>
            <Note x={14} y={50} anchor="start" tone={c.ink}>changing over, until {lastOld}</Note>{bar(58, firstYear, lastOld, tone.limit)}
            <Note x={14} y={108} anchor="start" tone={c.ink}>old records, secret until {sensitiveUntil}</Note>
            {bar(116, firstYear, Math.min(sensitiveUntil, breakYear), tone.sealed)}{bar(116, breakYear, sensitiveUntil, tone.bad, true)}
            {exposed > 0 && <Note x={x(breakYear) + (late ? -7 : 7)} y={158} anchor={late ? 'end' : 'start'} tone={tone.bad}>can be read</Note>}
            <path d={`M${x(breakYear)} 26V36M${x(breakYear)} 55V85M${x(breakYear)} 113V178`} stroke={tone.bad} strokeWidth="2.4" strokeDasharray="5 4" /><Label x={Math.max(76, Math.min(width - 76, x(breakYear)))} y={20} size={13} tone={tone.bad}>assumed break {breakYear}</Label>
            <path d={`M14 180H${width - 14}`} stroke={c.axis} strokeWidth="1.6" />
            {[2030, 2045, 2060, 2075].map(year => <g key={year}><path d={`M${x(year)} 176v8`} stroke={c.axis} /><Note x={x(year)} y={202} anchor={year === 2075 ? 'end' : 'middle'}>{year}</Note></g>)}
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Assumptions">
      <Slider name="Records stay secret for" min={1} max={30} value={secretFor} format={value => plural(value, 'year')} onChange={setSecretFor} />
      <Slider name="The change takes" min={0} max={15} value={migration} format={value => plural(value, 'year')} onChange={setMigration} />
      <Slider name="The old scheme breaks in" min={2030} max={2060} value={breakYear} onChange={setBreakYear} />
    </ControlGroup>
    <Result items={[['Last old record', lastOld], ['Sensitive until', sensitiveUntil], ['Years exposed', exposed]]}>
      {exposed ? `Anyone who recorded the old traffic could read it from ${breakYear}, while some of it still matters. ${safeBefore >= firstYear ? `The change would have to end by ${safeBefore}.` : 'Even a change today would come too late for some records.'}` : 'Under these assumptions the records lose their value before the old scheme breaks.'}
    </Result>
  </Bench>;
}
