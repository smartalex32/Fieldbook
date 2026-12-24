import React, { useState } from 'react';
import { ControlGroup, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { c, Cross, Drawing, Label, Tick } from '../../../components/lab/SystemFigure.jsx';
import { Disc, Head, Page, tone } from '../parts.jsx';
import { Bench, plural, Result } from './bench.jsx';
import { readBlank } from './rule-models.js';

const written = { blank: '', stated: 'P-017', none: 'has none' };

function PumpPicture({ x, y, serial, fits, muted }) {
  const colour = fits ? tone.thing : c.axis;
  return <g>
    <circle cx={x} cy={y} r="22" fill={colour} fillOpacity={fits ? 0.18 : 0.04} stroke={colour} strokeWidth="2.2" strokeDasharray={fits ? undefined : '4 4'} />
    <path d={`M${x - 10} ${y - 15}L${x + 18} ${y}L${x - 10} ${y + 15}Z`} fill={colour} fillOpacity={fits ? 0.6 : 0.15} />
    <rect x={x - 29} y={y + 28} width="58" height="22" rx="2" fill={c.plot} stroke={serial ? colour : 'none'} strokeWidth="1.5" />
    <Label x={x} y={y + 44} size={13} halo="none" tone={fits ? c.ink : c.muted}>{serial ?? 'no serial'}</Label>
    {!muted && (fits ? <Tick x={x} y={y + 68} size={6} /> : <Cross x={x} y={y + 68} size={5} />)}
  </g>;
}

function BlankDrawing({ statement, reader, result }) {
  const archive = reader === 'archive';
  return <Drawing height={300} maxWidth={520} label={`File: ${written[statement] || 'blank'}. ${archive ? `${plural(result.worlds.filter(world => world.fits).length, 'possible pump')} fit. Does the pump have a serial? ${result.hasSerial}` : `${result.submitted} serials in the file. ${result.passes ? 'Pass' : 'Stop'}`}`}>
    {width => <>
      <Page x={4} y={10} w={width - 8} h={62} tone={archive ? tone.kind : tone.need} strong={!archive} title="File for Pump17" />
      <Label x={14} y={54} anchor="start" size={13}>serial:</Label>
      <rect x="62" y="40" width="104" height="20" fill="none" stroke={statement === 'blank' ? tone.stop : c.axis} strokeDasharray={statement === 'blank' ? '4 3' : undefined} />
      <Label x={114} y={54} size={13} halo="none">{written[statement]}</Label>
      <Head x={4} y={102}>{archive ? 'Which real pumps fit this file?' : 'The real pump is not consulted'}</Head>
      {result.worlds.map((world, index) => <PumpPicture key={world.id} x={width * (index + 0.5) / 3} y={138} serial={world.serial} fits={archive && world.fits} muted={!archive} />)}
      <rect x="4" y="226" width={width - 8} height="62" rx="6" fill={archive ? result.hasSerial === 'unknown' ? tone.derived : tone.test : result.passes ? tone.test : tone.stop} fillOpacity=".12"
        stroke={archive ? result.hasSerial === 'unknown' ? tone.derived : tone.test : result.passes ? tone.test : tone.stop} strokeWidth="1.8" />
      <Disc x={28} y={257} tone={archive ? tone.kind : result.passes ? tone.test : tone.stop}>{archive ? '?' : String(result.submitted)}</Disc>
      <Label x={48} y={252} anchor="start" size={13}>{archive ? 'Does the pump have a serial?' : 'serials in the file, 1 needed'}</Label>
      <Label x={48} y={272} anchor="start" size={13} weight={700}>{archive ? result.hasSerial : result.passes ? 'pass' : 'stop'}</Label>
    </>}
  </Drawing>;
}

const sentences = {
  archive: {
    blank: 'All three pumps fit the blank file, and they give different answers. So the archive answers “unknown”.',
    stated: 'Only one of these pumps fits, and it has a serial. The archive can answer “yes”.',
    none: 'The file now says that the pump has no serial number. That is a statement, so the archive can answer “no”.',
  },
  release: {
    blank: 'The check counts what was sent. It finds 0 serials and stops, although the real pump may well have one.',
    stated: 'The file holds one serial, so the check passes. It does not prove that the serial is on the right pump.',
    none: 'The check still finds 0 serials and stops. This time the reason is written in the file.',
  },
};

export default function BlankLab() {
  const [statement, setStatement] = useState('blank');
  const [reader, setReader] = useState('archive');
  const result = readBlank(statement);
  return <Bench>
    <PlotStage formula={reader === 'archive' ? 'what is true of the pump?' : 'is the file complete?'} status={reader === 'archive' ? result.hasSerial : result.passes ? 'pass' : 'stop'}
      tone={reader === 'release' ? result.passes ? 'success' : 'danger' : 'primary'}>
      <BlankDrawing statement={statement} reader={reader} result={result} />
    </PlotStage>
    <ControlGroup title="Read the file">
      <Segmented label="The file says" value={statement} onChange={setStatement} options={[['blank', 'Blank'], ['stated', 'Serial P-017'], ['none', 'Has no serial number']]} />
      <Segmented label="Who asks" value={reader} onChange={setReader} options={[['archive', 'Archive'], ['release', 'Release check']]} />
    </ControlGroup>
    <Result items={[['Archive: has a serial?', result.hasSerial], ['Release check', `${result.submitted} of 1 needed`]]}>{sentences[reader][statement]}</Result>
  </Bench>;
}
