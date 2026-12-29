import React, { useState } from 'react';
import {
  Action, Actions, Arrow, Bench, c, Cell, ChipToggle, ControlGroup, Drawing, Head, Label, Note, Padlock, Page, plural, PlotStage, Result, Segmented, Select, Strip, tone, Verdict,
} from '../../../components/lab/SecurityBench.jsx';
import { compareDigest, hashCases, sealStationMessage, shortTags, stationAad, tagMessages } from './crypto-fixtures.js';
import { encryptBlocks, thermometerPicture } from './toy-models.js';
import { cryptoUnavailable, useCalculation } from './use-calculation.js';

const pictures = [thermometerPicture(3), thermometerPicture(6)];
const toyKey = 64;
const modeText = {
  ecb: 'Equal squares stay equal, so the shape still shows. Only the grey levels have changed.',
  cbc: 'Each square is mixed with the sealed square before it. The shape is gone.',
  ctr: 'Each square is mixed with a new sealed number. The shape is gone.',
};

export function ModesLab() {
  const [mode, setMode] = useState('ecb');
  const [reuse, setReuse] = useState(false);
  const starts = mode === 'cbc' ? [17, reuse ? 17 : 90] : [0, reuse ? 0 : 120];
  const sealed = pictures.map((picture, index) => encryptBlocks(picture, mode, toyKey, starts[index]));
  const equal = sealed[0].map((value, index) => value === sealed[1][index]);
  const count = equal.filter(Boolean).length;
  const leaking = mode === 'ecb' || reuse;
  return <Bench caption="Each square is one block. Greys show the byte value, from black for 0 to white for 255.">
    <PlotStage formula={`${mode.toUpperCase()}, one key, two pictures`} status={leaking ? 'Something shows' : 'Looks like noise'} tone={leaking ? 'danger' : 'success'}>
      <Drawing height={width => Math.min(116, (width - 40) / 3) * 2.4 + 100} maxWidth={620} label={`Two pictures of a thermometer in ${mode.toUpperCase()} mode. ${count} of 120 squares are equal in the two sealed pictures.`}>
        {width => {
          const size = Math.min(116, (width - 40) / 3);
          const gap = (width - size * 3) / 4;
          const px = size / 10;
          const column = index => gap + index * (size + gap);
          const image = (values, x, y) => <g><rect x={x - 2} y={y - 2} width={size + 4} height={px * 12 + 4} fill="none" stroke={c.axis} />
            {values.map((value, index) => <rect key={index} x={x + (index % 10) * px} y={y + Math.floor(index / 10) * px} width={px + 0.3} height={px + 0.3} fill={`rgb(${value} ${value} ${value})`} />)}</g>;
          const second = 34 + px * 12 + 34;
          return <>
            <Note x={column(0) + size / 2} y={20}>picture 1</Note><Note x={column(1) + size / 2} y={20}>sealed 1</Note>
            <Note x={column(0) + size / 2} y={second - 10}>picture 2</Note><Note x={column(1) + size / 2} y={second - 10}>sealed 2</Note>
            {image(pictures[0], column(0), 34)}{image(sealed[0], column(1), 34)}{image(pictures[1], column(0), second)}{image(sealed[1], column(1), second)}
            <Note x={column(2) + size / 2} y={34 + px * 4 + 2}>equal</Note>
            <g transform={`translate(${column(2)} ${34 + px * 4 + 14})`}>
              {equal.map((same, index) => <rect key={index} x={(index % 10) * px + 0.5} y={Math.floor(index / 10) * px + 0.5} width={px - 1} height={px - 1} fill={same ? tone.bad : c.plot} fillOpacity={same ? 0.7 : 1} stroke={same ? tone.bad : c.grid} strokeWidth=".8" />)}
            </g>
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Mode">
      <Segmented label="How blocks are combined" value={mode} onChange={setMode} options={[['ecb', 'ECB'], ['cbc', 'CBC'], ['ctr', 'CTR']]} />
      {mode !== 'ecb' && <ChipToggle label={mode === 'ctr' ? 'Reuse the numbers' : 'Reuse the starting value'} checked={reuse} onChange={setReuse} />}
    </ControlGroup>
    <Result items={[['Equal squares', `${count} of 120`], ['Different greys in sealed 1', new Set(sealed[0]).size]]}>
      {modeText[mode]} {mode !== 'ecb' && (reuse ? mode === 'ctr' ? 'But the same numbers were used for both pictures. Every difference between the pictures now shows.' : 'But both pictures start the same way, so the sealed pictures agree up to the first difference.' : count ? `By chance, ${plural(count, 'square is', 'squares are')} still equal, because a toy block has only 256 values.` : 'No square is equal in the two sealed pictures.')}
    </Result>
  </Bench>;
}

const loadDigests = async () => {
  const results = await Promise.all(hashCases.map(({ input }) => compareDigest(input)));
  return Object.fromEntries(hashCases.map(({ id }, index) => [id, results[index]]));
};
const bitsOf = hex => [...hex].flatMap(digit => [8, 4, 2, 1].map(weight => Boolean(Number.parseInt(digit, 16) & weight)));

export function HashLab() {
  const [caseId, setCaseId] = useState('abc');
  const { value, failed } = useCalculation(loadDigests);
  const result = value?.[caseId];
  const bits = result && bitsOf(result.digestHex);
  const reference = result && bitsOf(value.abc.digestHex);
  const input = result?.inputHex.match(/../g) ?? [];
  return <Bench caption="Read the grid row by row. A filled square is a 1, an empty square is a 0.">
    <PlotStage formula="SHA-256" status={result ? caseId === 'abc' ? 'The digest of abc' : `${result.difference} of 256 bits differ` : failed ? 'Unavailable' : 'Calculating'} tone={!result || caseId === 'abc' ? 'primary' : 'signal'}>
      {result ? <Drawing height={370} maxWidth={440} label={`Digest of ${plural(input.length, 'byte')}. ${result.difference} of 256 bits differ from the digest of abc.`}>
        {width => {
          const size = Math.min(17, (width - 16) / 16);
          const left = (width - size * 16) / 2;
          return <>
            <Head x={8} y={20}>{input.length ? 'Bytes that go in' : 'No bytes go in'}</Head>
            {input.length > 0 && <Strip x={8} y={28} w={input.length * 34} h={26} values={input} tone={tone.open} mark={(_, index) => ({ strong: index > 2 })} />}
            <Head x={8} y={80}>256 bits come out</Head>
            {bits.map((bit, index) => {
              const changed = bit !== reference[index];
              return <rect key={index} x={left + (index % 16) * size + 1} y={90 + Math.floor(index / 16) * size + 1} width={size - 2} height={size - 2} rx="2" fill={changed ? tone.bad : tone.sealed} fillOpacity={bit ? 0.75 : 0.06} stroke={changed ? tone.bad : tone.sealed} strokeWidth={changed ? 1.6 : 0.8} />;
            })}
          </>;
        }}
      </Drawing> : <p>{failed ? cryptoUnavailable : 'Calculating…'}</p>}
    </PlotStage>
    <ControlGroup title="Input"><Select name="Text to hash" value={caseId} onChange={setCaseId} options={hashCases.map(({ id, label }) => [id, label])} /></ControlGroup>
    {result && <Result items={[['Bytes in', result.inputBytes], ['Bits out', result.digestBits], ['Bits that differ from abc', result.difference]]}>
      {caseId === 'abc' ? 'Three bytes give 256 bits. The same three bytes always give this same pattern.' : `The output is still 256 bits long. Red squares differ from the digest of abc.`}
    </Result>}
  </Bench>;
}

const tagStories = {
  sent: ['Untouched', 'Both tags are equal, so the collector accepts the message.'],
  changed: ['Reading changed', 'The collector calculates a different tag from the changed bytes. It refuses the message.'],
  old: ['Old copy', 'The tag fits, because the station really made this message earlier. Only the number 6 shows that it is old.'],
};

export function TagLab() {
  const [arrival, setArrival] = useState('sent');
  const { value, failed } = useCalculation(shortTags);
  const attached = value?.[arrival === 'old' ? 'old' : 'sent'];
  const calculated = value?.[arrival];
  const ok = arrival !== 'changed';
  return <Bench caption="The key is invented and never leaves the two ends. A real tag here has 32 bytes, and the drawing shows the first four.">
    <PlotStage formula="HMAC-SHA-256" status={failed ? 'Unavailable' : value ? ok ? 'Tag fits' : 'Tag does not fit' : 'Calculating'} tone={ok ? arrival === 'old' ? 'signal' : 'success' : 'danger'}>
      {value ? <Drawing height={292} maxWidth={440} label={`The message ${tagMessages[arrival]} arrives with tag ${attached.join(' ')}. The collector calculates ${calculated.join(' ')}. ${ok ? 'They are equal.' : 'They differ.'}`}>
        {width => {
          const left = width / 2 - 120;
          const row = (y, name, text, tag, colour, strong) => <g><Head x={left} y={y}>{name}</Head>
            <Cell x={left} y={y + 9} w={100} h={30} tone={strong ? tone.bad : tone.open} mono strong={strong}>{text}</Cell>
            <Strip x={left + 112} y={y + 9} w={128} h={30} values={tag} tone={colour} /></g>;
          return <>
            {row(20, arrival === 'old' ? 'Made by the station earlier' : 'Made by the station', tagMessages[arrival === 'old' ? 'old' : 'sent'], attached, tone.key)}
            <Arrow x1={left + 50} y1={64} x2={left + 50} y2={96} color={arrival === 'changed' ? tone.bad : tone.idle} /><Arrow x1={left + 176} y1={64} x2={left + 176} y2={96} color={tone.idle} />
            <Note x={left + 60} y={85} anchor="start" tone={arrival === 'changed' ? tone.bad : c.muted}>{arrival === 'changed' ? 'one digit altered' : arrival === 'old' ? 'sent again' : 'travels'}</Note>
            {row(114, 'Arrives at the collector', tagMessages[arrival], attached, tone.key, arrival === 'changed')}
            <Arrow x1={left + 50} y1={158} x2={left + 50} y2={196} color={tone.idle} /><Note x={left + 60} y={181} anchor="start">same secret key</Note>
            <Verdict x={left + 212} y={176} ok={ok} r={13} />
            {row(214, 'Calculated by the collector', tagMessages[arrival], calculated, ok ? tone.good : tone.bad)}
            <Note x={width / 2} y={280}>message on one side, tag on the other</Note>
          </>;
        }}
      </Drawing> : <p>{failed ? cryptoUnavailable : 'Calculating…'}</p>}
    </PlotStage>
    <ControlGroup title="On the way"><Segmented label="What arrives" value={arrival} onChange={setArrival} options={Object.entries(tagStories).map(([id, [name]]) => [id, name])} /></ControlGroup>
    <Result items={value && [['Tag on the message', attached.join(' ')], ['Tag calculated again', calculated.join(' ')]]}>{tagStories[arrival][1]}</Result>
  </Bench>;
}

const wrongAad = 'reading.v1|station=B|sequence=7';
const sealAndVerify = async () => {
  const verify = await sealStationMessage();
  const [matched, mismatched] = await Promise.all([verify(stationAad), verify(wrongAad)]);
  return { matched, mismatched };
};

export function MessageLab() {
  const [header, setHeader] = useState('matched');
  const [run, setRun] = useState(0);
  const { value, failed, pending } = useCalculation(sealAndVerify, run);
  const result = value?.[header];
  const same = header === 'matched';
  return <Bench caption="Both headers are checked against the same sealed record. Who may use the key, and whether a record is a repeat, are separate checks.">
    <PlotStage formula="AES-GCM" status={same ? 'Headers match' : 'Headers differ'} tone={same ? 'success' : 'danger'}>
      <Drawing height={264} maxWidth={440} label={`The record was sealed with the header for station A. The receiver uses the header for station ${same ? 'A' : 'B'}. ${result ? `${result.releasedBytes} plaintext bytes are released.` : ''}`}>
        {width => {
          const half = Math.min(150, width / 2 - 14);
          const left = width / 2 - half - 6;
          const right = width / 2 + 6;
          return <>
            <Page x={left} y={8} w={half} h={76} tone={tone.limit} title="Sealed with" lines={['station A', 'sequence 7']} />
            <Page x={right} y={8} w={half} h={76} tone={same ? tone.limit : tone.bad} strong={!same} title="Checked with" lines={[`station ${same ? 'A' : 'B'}`, 'sequence 7']} />
            <Verdict x={width / 2} y={46} ok={same} r={12} />
            <Note x={width / 2} y={106}>sealed: 5 bytes of text and a 16-byte tag</Note>
            {Array.from({ length: 21 }, (_, index) => { const step = (half * 2 + 12) / 21; return <rect key={index} x={left + index * step + 0.6} y={114} width={step - 1.2} height="26" rx="2" fill={index < 5 ? tone.sealed : tone.key} fillOpacity=".3" stroke={index < 5 ? tone.sealed : tone.key} />; })}
            <Arrow x1={width / 2} y1={146} x2={width / 2} y2={178} color={same ? tone.good : tone.bad} /><Padlock x={width / 2 + 24} y={160} open={same} tone={same ? tone.good : tone.bad} />
            <Note x={width / 2} y={198}>released to the program</Note>
            <Strip x={width / 2 - 75} y={208} w={150} h={32} values={same ? [...'294 K'] : Array(5).fill('')} tone={same ? tone.good : tone.idle} mark={() => (same ? {} : { dash: '4 3' })} />
            {!same && <Label x={width / 2} y={229} size={13}>nothing</Label>}
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Receiver"><Select name="Receiver header" value={header} onChange={setHeader} options={[['matched', 'Matched station A'], ['mismatched', 'Mismatched station B']]} /></ControlGroup>
    <Actions><Action primary aria-disabled={Boolean(pending)} onClick={() => { if (!pending) setRun(run + 1); }}>Seal and verify</Action></Actions>
    <p role="status" className="system-takeaway">{pending ? 'Making a key and checking the record.' : failed ? cryptoUnavailable : result.accepted ? 'Verified. The reading is released.' : 'Rejected. No plaintext released.'}</p>
    {result && <Result items={[['IV bytes', result.ivBytes], ['Sealed bytes including tag', result.sealedBytes], ['Released plaintext bytes', result.releasedBytes], ['Verified reading', result.reading ?? 'None']]}>
      {same ? 'The header is not secret, but it was part of the calculation. The same header opens the record.' : 'One letter in the header is different, so the tag does not fit. The library gives back nothing at all.'} “Seal and verify” repeats this with a new key.
    </Result>}
  </Bench>;
}
