import React, { useState } from 'react';
import {
  Arrow, Bench, c, Cell, ChipToggle, ControlGroup, Disc, Drawing, Head, Intruder, KeyShape, Label, Note, Page, Person, plural, PlotStage, Result, Segmented, Select, Slider,
  tone, Verdict,
} from '../../../components/lab/SecurityBench.jsx';
import { signedRecords, verifyDeliveries } from './crypto-fixtures.js';
import { toyAgreement } from './models.js';
import { curve, curvePoints, curveWalk, passwordCost, swappedAgreement } from './toy-models.js';
import { cryptoUnavailable, useCalculation } from './use-calculation.js';

const unit = 16;

export function PasswordLab() {
  const [memory, setMemory] = useState(64);
  const [logins, setLogins] = useState(10);
  const [serverMemory, setServerMemory] = useState('1024');
  const seconds = memory / 256;
  const room = Number(serverMemory);
  const { needed, fits, guessesPerDay } = passwordCost({ memory, seconds, logins, serverMemory: room });
  const running = Math.min(fits, logins);
  const waiting = logins - running;
  const perCheck = memory / unit;
  return <Bench caption="An invented server. A check takes a quarter of a second for each 64 MiB, and a guesser has the same machine.">
    <PlotStage formula={`${logins} × ${memory} MiB`} status={waiting ? `${waiting} must wait` : 'All fit'} tone={waiting ? 'danger' : 'success'}>
      <Drawing height={width => 60 + room / unit / 16 * Math.min(26, (width - 20) / 16) + (waiting ? 34 + Math.ceil(waiting / Math.floor((width - 16) / 26)) * 26 : 16)} maxWidth={440} label={`${running} of ${logins} password checks fit in ${room} MiB.`}>
        {width => {
          const size = Math.min(26, (width - 20) / 16);
          const left = (width - size * 16) / 2;
          const units = room / unit;
          const bottom = 34 + units / 16 * size;
          const perRow = Math.floor((width - 16) / 26);
          return <>
            <Head x={left} y={20}>Memory of the server, 16 MiB each</Head>
            {Array.from({ length: units }, (_, index) => {
              const check = Math.floor(index / perCheck);
              const used = check < running;
              return <g key={index}><rect x={left + (index % 16) * size + 0.8} y={30 + Math.floor(index / 16) * size + 0.8} width={size - 1.6} height={size - 1.6} rx="2" fill={used ? tone.sealed : c.plot} fillOpacity={used ? check % 2 ? 0.2 : 0.5 : 1} stroke={used ? tone.sealed : c.grid} />
                {used && index % perCheck === 0 && size > 15 && (size > 18 || perCheck > 1 || index % 16 === 0 || (check === running - 1 && index % 16 > 1)) && <Label x={left + (index % 16 + 0.5) * size} y={30 + (Math.floor(index / 16) + 0.5) * size + 5} size={13} weight={650}>{check + 1}</Label>}</g>;
            })}
            {waiting > 0 && <><Note x={left} y={bottom + 22} anchor="start" tone={tone.bad}>no room yet</Note>
              {Array.from({ length: waiting }, (_, index) => <Disc key={index} x={20 + (index % perRow) * 26} y={bottom + 42 + Math.floor(index / perRow) * 26} r={11.5} tone={tone.bad}>{running + index + 1}</Disc>)}</>}
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Load">
      <Slider name="Memory for one check" min={16} max={256} step={16} value={memory} format={value => value + ' MiB'} onChange={setMemory} />
      <Slider name="Logins at once" min={1} max={40} value={logins} onChange={setLogins} />
      <Select name="Server memory" value={serverMemory} onChange={setServerMemory} options={[['512', '512 MiB'], ['1024', '1,024 MiB'], ['2048', '2,048 MiB']]} />
    </ControlGroup>
    <Result items={[['Memory needed', `${needed.toLocaleString('en-GB')} MiB`], ['Time for one check', `${seconds.toFixed(2)} s`], ['Guesses a day', Math.round(guessesPerDay).toLocaleString('en-GB')]]}>
      {waiting ? `${plural(waiting, 'person has', 'people have')} to wait. The setting is hard on a guesser, and on your own server too.` : needed === room ? 'The server is exactly full. One more login, or more memory for each check, would make someone wait.' : fits === logins ? `All checks fit, and ${(room - needed).toLocaleString('en-GB')} MiB is left. That is too little for one more check.` : `There is room for ${plural(fits - logins, 'more check')}. More memory for each check would slow a guesser further.`}
    </Result>
  </Bench>;
}

const points = curvePoints();
const name = point => (point ? `(${point.join(', ')})` : 'the zero');

export function CurveLab() {
  const [steps, setSteps] = useState(5);
  const walk = curveWalk(steps);
  const here = walk.at(-1);
  return <Bench caption="Whole-number points only. The lines join one stop to the next and are not part of the curve.">
    <PlotStage formula={`${steps} × G`} status={here ? `At ${name(here)}` : 'Back at the zero'} tone={here ? 'primary' : 'success'}>
      <Drawing height={width => Math.min(300, width - 46) + 62} maxWidth={420} label={`After ${plural(steps, 'step')} the walk is at ${name(here)}.`}>
        {width => {
          const side = Math.min(300, width - 46);
          const step = side / 10.6;
          const left = (width - side) / 2 + 12;
          const top = 36;
          const at = ([x, y]) => [left + x * step, top + (10 - y) * step];
          const zero = [left + 10 * step - 4, 18];
          const path = [null, ...walk].map((point, index) => (index ? 'L' : 'M') + (point ? at(point) : zero).join(' ')).join('');
          return <>
            {Array.from({ length: 11 }, (_, value) => <g key={value}><path d={`M${at([value, 0])}V${top}M${at([0, value])}H${left + 10 * step}`} stroke={c.grid} />
              {value % 2 === 0 && <><Note x={at([value, 0])[0]} y={top + 10 * step + 22} mono>{value}</Note><Note x={left - 12} y={at([0, value])[1] + 5} anchor="end" mono>{value}</Note></>}</g>)}
            <path d={path} fill="none" stroke={tone.key} strokeWidth="1.6" strokeOpacity=".8" />
            {points.map(point => { const visit = walk.findIndex(stop => stop && stop[0] === point[0] && stop[1] === point[1]); const [x, y] = at(point); return visit < 0 ? <circle key={point.join()} cx={x} cy={y} r="4.5" fill={c.plot} stroke={c.axis} strokeWidth="1.8" /> : <Disc key={point.join()} x={x} y={y} r={11} tone={visit === walk.length - 1 ? tone.good : tone.key} strong={visit === walk.length - 1}>{visit + 1}</Disc>; })}
            <Disc x={zero[0]} y={zero[1]} r={11} tone={here ? tone.idle : tone.good} strong={!here}>0</Disc><Note x={zero[0] - 18} y={23} anchor="end">the zero, off the grid</Note>
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Private number"><Slider name="Steps" min={1} max={curve.order} value={steps} onChange={setSteps} /></ControlGroup>
    <Result items={[['Public point', name(here)], ['Points visited', `${walk.filter(Boolean).length} of ${points.length}`]]}>
      {here ? 'The number of steps is the private key and the last point is the public key. With 13 stops, anyone can count back.' : 'Thirteen steps lead back to the zero, and the walk would repeat from there.'}
    </Result>
  </Bench>;
}

const middle = 13;

export function AgreementLab() {
  const [alice, setAlice] = useState(6);
  const [bob, setBob] = useState(15);
  const [swapped, setSwapped] = useState(false);
  const honest = toyAgreement(alice, bob);
  const attack = swappedAgreement(alice, bob, middle);
  const secretA = swapped ? attack.withAlice : honest.aliceShared;
  const secretB = swapped ? attack.withBob : honest.bobShared;
  return <Bench caption="Everything is calculated modulo 23 from the public number 5. A circle holds a private number and a square holds a public one.">
    <PlotStage formula="g = 5, p = 23" status={swapped ? 'Someone is in the middle' : 'Same secret on both sides'} tone={swapped ? 'danger' : 'success'}>
      <Drawing height={274} maxWidth={560} label={swapped ? `The middle sends ${attack.share} to both. It shares ${secretA} with Alice and ${secretB} with Bob.` : `Alice sends ${honest.alicePublic}, Bob sends ${honest.bobPublic}, and both reach ${secretA}.`}>
        {width => {
          const a = 44;
          const b = width - 44;
          const mid = width / 2;
          const wire = (y, from, to, value, colour) => <g><Arrow x1={from} y1={y} x2={to} y2={y} color={colour} /><Cell x={(from + to) / 2 - 17} y={y - 13} w={34} tone={colour} strong mono>{value}</Cell></g>;
          return <>
            <Person x={a} y={26} label="Alice" /><Person x={b} y={26} label="Bob" />
            <Disc x={a} y={82} r={16} tone={tone.key} strong>{alice}</Disc><Disc x={b} y={82} r={16} tone={tone.key} strong>{bob}</Disc>
            <Note x={mid} y={swapped ? 76 : 86}>{swapped ? `private number ${middle}` : 'kept private'}</Note>
            {swapped ? <>
              <Intruder x={mid} y={34} />
              {wire(114, a - 12, mid - 24, honest.alicePublic, tone.open)}{wire(114, b + 12, mid + 24, honest.bobPublic, tone.open)}
              {wire(154, mid - 24, a - 12, attack.share, tone.bad)}{wire(154, mid + 24, b + 12, attack.share, tone.bad)}
              <path d={`M${mid} 90V176`} stroke={tone.bad} strokeWidth="2" strokeDasharray="4 4" />
            </> : <>{wire(114, a, b, honest.alicePublic, tone.open)}{wire(154, b, a, honest.bobPublic, tone.open)}</>}
            <Note x={mid} y={192}>{swapped ? 'shared with the middle' : 'each raises what arrived'}</Note>
            <Arrow x1={a} y1={174} x2={a} y2={204} color={tone.key} /><Arrow x1={b} y1={174} x2={b} y2={204} color={tone.key} />
            <Disc x={a} y={226} r={18} tone={swapped ? tone.bad : tone.good} strong>{secretA}</Disc><Disc x={b} y={226} r={18} tone={swapped ? tone.bad : tone.good} strong>{secretB}</Disc>
            <path d={`M${a + 24} 226H${b - 24}`} stroke={swapped ? tone.bad : tone.good} strokeWidth="1.6" strokeDasharray="3 5" />
            {swapped && <Disc x={mid} y={226} r={18} tone={tone.bad} strong />}{swapped && <Label x={mid} y={231} size={13} halo="none">both</Label>}
            <Note x={a} y={264}>secret</Note><Note x={b} y={264}>secret</Note>
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Private numbers">
      <Slider name="Alice’s exponent" min={1} max={21} value={alice} onChange={setAlice} />
      <Slider name="Bob’s exponent" min={1} max={21} value={bob} onChange={setBob} />
      <ChipToggle label="Someone swaps the public values" checked={swapped} onChange={setSwapped} />
    </ControlGroup>
    <Result items={[['Alice’s public value', honest.alicePublic], ['Bob’s public value', honest.bobPublic], ['Alice’s secret', secretA], ['Bob’s secret', secretB]]}>
      {swapped ? `Alice and Bob each finish without an error, but each shares a secret with the person in the middle.${secretA === secretB ? ' With such small numbers the two secrets can be equal by chance.' : ''} Nothing in the calculation says who sent the ${attack.share}.` : `Both sides reach ${secretA}. ${secretA === honest.alicePublic || secretA === honest.bobPublic ? 'With such small numbers it happens to equal a value that was sent. In a large group you can ignore that chance.' : 'Neither side sent it. Only the squares ever crossed the network.'}`}
    </Result>
  </Bench>;
}

const deliveries = [['untouched', 'Untouched record'], ['changed', 'Changed reading'], ['spaces', 'Extra spaces'], ['stranger', 'Signed by another key']];

export function SignatureLab() {
  const [arrival, setArrival] = useState('untouched');
  const [last, setLast] = useState('6');
  const { value, failed } = useCalculation(verifyDeliveries);
  const verified = value?.[arrival];
  const fresh = Number(last) < 7;
  const stored = verified && fresh;
  const record = signedRecords[arrival] ?? signedRecords.untouched;
  const parts = record.split(/(?<=,)/);
  const why = !verified ? { changed: 'One digit is different, so the signature does not fit these bytes.', spaces: 'The meaning is the same, but the bytes are not. The signature covers bytes, so the check fails.', stranger: 'The bytes are right, but the signature was made with a key that is not registered for station A.' }[arrival]
    : fresh ? 'The signature fits, and 7 is higher than 6. The record is stored.' : 'The signature still fits, but number 7 is already stored. A good signature does not make a record new.';
  return <Bench caption="An invented record from station A. The signature was made over the untouched bytes.">
    <PlotStage formula="ECDSA P-256" status={failed ? 'Unavailable' : value ? stored ? 'Stored' : 'Refused' : 'Calculating'} tone={stored ? 'success' : value ? 'danger' : 'primary'}>
      {value ? <Drawing height={300} maxWidth={440} label={`${deliveries.find(([id]) => id === arrival)[1]}. The signature ${verified ? 'fits' : 'does not fit'}. ${stored ? 'The record is stored.' : 'The record is refused.'}`}>
        {width => {
          const w = Math.min(240, width - 16);
          const left = (width - w) / 2;
          return <>
            <Page x={left} y={8} w={w} h={92} tone={arrival === 'changed' || arrival === 'spaces' ? tone.bad : tone.open} title={`${new TextEncoder().encode(record).length} bytes arrive`} lines={parts} mono />
            <Arrow x1={width / 2} y1={104} x2={width / 2} y2={130} />
            <Cell x={left} y={134} w={w} h={42} tone={verified ? tone.good : tone.bad} /><KeyShape x={left + 26} y={154} s={0.9} hollow /><Label x={left + 50} y={160} anchor="start" size={13}>fits station A’s key?</Label><Verdict x={left + w - 20} y={155} ok={verified} />
            <Arrow x1={width / 2} y1={180} x2={width / 2} y2={204} color={verified ? tone.good : tone.idle} />
            <Cell x={left} y={208} w={w} h={34} tone={!verified ? tone.idle : fresh ? tone.good : tone.bad} dash={verified ? undefined : '4 3'} /><Label x={left + 12} y={230} anchor="start" size={13}>{verified ? `is 7 above ${last}?` : 'number is not looked at'}</Label>{verified && <Verdict x={left + w - 20} y={225} ok={fresh} />}
            <Arrow x1={width / 2} y1={246} x2={width / 2} y2={266} color={stored ? tone.good : tone.idle} />
            <Label x={width / 2} y={288} tone={stored ? tone.good : tone.bad}>{stored ? 'stored as A/7' : 'not stored'}</Label>
          </>;
        }}
      </Drawing> : <p>{failed ? cryptoUnavailable : 'Calculating…'}</p>}
    </PlotStage>
    <ControlGroup title="Delivery">
      <Select name="What arrives" value={arrival} onChange={setArrival} options={deliveries} />
      <Segmented label="Last stored number" value={last} onChange={setLast} options={[['6', '6'], ['7', '7']]} />
    </ControlGroup>
    {value && <Result items={[['Signature check', verified ? 'Fits' : 'Does not fit'], ['Record', stored ? 'Stored' : 'Refused']]}>{why}</Result>}
  </Bench>;
}
