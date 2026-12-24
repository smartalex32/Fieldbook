import React, { useState } from 'react';
import { ChipToggle, ControlGroup, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Arrow, c, Cross, Drawing, Label, Tick } from '../../../components/lab/SystemFigure.jsx';
import { Cell, Head, Node, Note, tone } from '../parts.jsx';
import { Bench, plural, Result } from './bench.jsx';
import { releaseReport } from './shape-model.js';

const text = { minCount: 'too few values', maxCount: 'too many values', datatype: 'not a string' };

function ShapeDrawing({ target, atMostOne, subclassInFile, report }) {
  const checked = report.focus.length > 0;
  return <Drawing height={352} maxWidth={520} label={`${plural(report.focus.length, 'record')} checked, ${plural(report.results.length, 'result')}: ${report.results.map(({ component }) => text[component]).join(', ') || 'none'}`}>
    {width => {
      const right = width - 60;
      const byClass = target === 'class';
      return <>
        <Head x={4} y={16}>The shape</Head>
        <Cell x={4} y={24} w={width - 8} h={30} tone={tone.need}>{byClass ? 'check every Pump' : 'check Pump17'}</Cell>
        <Cell x={4} y={54} w={width - 8} h={30} tone={tone.need}>{atMostOne ? 'exactly 1 serial, a string' : '1 serial or more, a string'}</Cell>
        <Head x={4} y={112}>The file</Head>
        <Node kind="pump" x={right} y={148} label="Pump17" strong={checked} dash={checked ? undefined : '4 3'} />
        <Node kind="class" x={54} y={148} label="Circ. pump" /><Arrow x1={right - 47} y1={148} x2={104} y2={148} color={c.muted} />
        {byClass && <><Node kind="class" x={54} y={208} label="Pump" /><Arrow x1={54} y1={166} x2={54} y2={190} color={subclassInFile ? c.ink : c.axis} dashed={subclassInFile ? undefined : '3 3'} />
          {!subclassInFile && <Cross x={54} y={178} />}<Label x={66} y={183} anchor="start" size={13}>{subclassInFile ? 'subclass of' : 'not in the file'}</Label></>}
        {report.values.length ? report.values.map(({ value, type }, index) => {
          const y = 208 + index * 34;
          const bad = report.results.some(result => result.value === value || result.component === 'maxCount');
          return <g key={value}>{index === 0 && <Arrow x1={right} y1={166} x2={right} y2={190} color={c.ink} />}<Node kind="value" x={right} y={y} label={type === 'string' ? `"${value}"` : String(value)} w={76} tone={bad ? tone.stop : tone.thing} /></g>;
        }) : <><Arrow x1={right} y1={166} x2={right} y2={190} color={c.axis} dashed="3 3" /><Node kind="value" x={right} y={208} label="nothing" w={76} dash="4 3" tone={checked ? tone.stop : c.axis} /></>}
        <Head x={4} y={284}>The report: {plural(report.focus.length, 'record')} checked</Head>
        {!checked ? <Cell x={4} y={294} w={width - 8} h={44} tone={tone.stop} dash="5 4">conforms, but nothing was tested</Cell>
          : report.conforms ? <><Cell x={4} y={294} w={width - 8} h={44} tone={tone.test}>conforms</Cell><Tick x={24} y={316} /></>
            : report.results.map(({ component }) => <g key={component}><Cell x={4} y={294} w={width - 8} h={44} tone={tone.stop} /><Cross x={24} y={316} /><Label x={42} y={312} anchor="start" size={13}>Pump17, serialNumber</Label><Note x={42} y={330} anchor="start">{component}: {text[component]}</Note></g>)}
      </>;
    }}
  </Drawing>;
}

function explain({ report, serial, atMostOne, target }) {
  if (!report.focus.length) return 'The file does not say that a circulation pump is a pump. The shape finds no record, so nothing can fail. Always look at the number checked.';
  const found = target === 'class' ? 'The subclass link leads the shape to Pump17. ' : '';
  if (serial === 'none') return found + 'There is no value, so the minimum of one is not met. The report names the record and the field to repair.';
  if (serial === 'integer') return found + 'One value is there, so the count is fine. But 17 is a number and the shape wants text.';
  if (serial === 'two') return found + (atMostOne ? 'Both values are strings, but only one is allowed. The shape cannot tell which one is right.' : 'Two strings meet “one or more”. If the release needs one serial, the shape has to say so.');
  return found + 'One string is there, so the file conforms. That does not prove that the serial is on the real pump.';
}

export default function ShapeLab() {
  const [serial, setSerial] = useState('none');
  const [atMostOne, setAtMostOne] = useState(false);
  const [target, setTarget] = useState('name');
  const [subclassInFile, setSubclassInFile] = useState(true);
  const report = releaseReport({ serial, atMostOne, target, subclassInFile });
  const vacuous = !report.focus.length;
  return <Bench>
    <PlotStage formula="shape, file and report" status={vacuous ? 'nothing checked' : report.conforms ? 'conforms' : 'fails'} tone={vacuous ? 'primary' : report.conforms ? 'success' : 'danger'}>
      <ShapeDrawing target={target} atMostOne={atMostOne} subclassInFile={subclassInFile} report={report} />
    </PlotStage>
    <ControlGroup title="File and shape">
      <Segmented label="Serial in the file" value={serial} onChange={setSerial} options={[['none', 'Nothing'], ['string', '"P-017"'], ['integer', '17'], ['two', 'Two strings']]} />
      <ChipToggle label="Allow at most one serial" checked={atMostOne} onChange={setAtMostOne} />
      <Segmented label="Choose records" value={target} onChange={setTarget} options={[['name', 'By name'], ['class', 'By class Pump']]} />
      {target === 'class' && <ChipToggle label="Subclass link is in the file" checked={subclassInFile} onChange={setSubclassInFile} />}
    </ControlGroup>
    <Result items={[['Records checked', report.focus.length], ['Results in the report', report.results.length]]}>{explain({ report, serial, atMostOne, target })}</Result>
  </Bench>;
}
