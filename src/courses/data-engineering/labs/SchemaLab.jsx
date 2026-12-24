import React, { useState } from 'react';
import { ChipToggle, ControlGroup, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Arrow, Cross, Drawing, Label } from '../../../components/lab/SystemFigure.jsx';
import { Cell, tone } from '../parts.jsx';
import { Bench, Result } from './bench.jsx';
import { sensorSchemaRead } from './models.js';

const written = { station_id: 'A', sequence: 1, temperature_k: 292, quality: 'calibrated' };
const names = Object.keys(written);
const versions = [['1', 'V1'], ['2', 'V2']];

function ReadDrawing({ writer, reader, record }) {
  return <Drawing height={266} maxWidth={560} label={record ? 'Reader receives ' + Object.entries(record).map(([name, value]) => name + ' ' + value).join(', ') : 'The read fails because quality is missing.'}>
    {width => {
      const w = Math.min(190, (width - 44) / 2);
      const right = width - w - 2;
      return <>
        <Label x={2 + w / 2} y={18} size={13} weight={700}>stored by V{writer}</Label>
        <Label x={right + w / 2} y={18} size={13} weight={700} tone={tone.lookup}>read by V{reader}</Label>
        {names.map((name, index) => {
          const y = 32 + index * 58;
          const isNew = name === 'quality';
          const inWriter = !isNew || writer === 2;
          const wanted = !isNew || reader === 2;
          const filled = isNew && !inWriter && record;
          const failed = isNew && wanted && !inWriter && !record;
          const field = (x, colour, value, options) => <>
            <Cell x={x} y={y} w={w} h={46} tone={colour} {...options} />
            <Label x={x + w / 2} y={y + 19} size={13} weight={500} halo="none">{name}</Label>
            <Label x={x + w / 2} y={y + 37} size={13} mono weight={700} halo="none">{value}</Label>
          </>;
          return <g key={name}>
            {inWriter ? field(2, tone.reading, written[name]) : wanted && <Cell x={2} y={y} w={w} h={46} tone={tone.rest} dash="4 3">not stored</Cell>}
            {inWriter && wanted && record && <Arrow x1={w + 6} y1={y + 23} x2={right - 3} y2={y + 23} />}
            {inWriter && !wanted && <Cell x={right} y={y} w={w} h={46} tone={tone.rest} dash="4 3">ignored</Cell>}
            {wanted && !failed && !record && <Cell x={right} y={y} w={w} h={46} tone={tone.rest} dash="4 3">not delivered</Cell>}
            {wanted && record && field(right, filled ? tone.good : tone.lookup, record[name], { strong: filled })}
            {failed && <><Cell x={right} y={y} w={w} h={46} tone={tone.stop} strong>no value</Cell><Cross x={(w + right) / 2 + 1} y={y + 23} /></>}
          </g>;
        })}
      </>;
    }}
  </Drawing>;
}

export default function SchemaLab() {
  const [writer, setWriter] = useState('1');
  const [reader, setReader] = useState('2');
  const [readerDefault, setReaderDefault] = useState(true);
  const { record, result } = sensorSchemaRead(Number(writer), Number(reader), readerDefault);
  const usesDefault = writer === '1' && reader === '2';
  return <Bench>
    <PlotStage formula="fields meet by name" status={record ? 'Read works' : 'Read fails'} tone={record ? 'success' : 'danger'}>
      <ReadDrawing writer={Number(writer)} reader={Number(reader)} record={record} />
    </PlotStage>
    <ControlGroup title="Versions">
      <Segmented label="Writer schema" value={writer} onChange={setWriter} options={versions} />
      <Segmented label="Reader schema" value={reader} onChange={setReader} options={versions} />
      {usesDefault && <ChipToggle label="Reader has a default: unknown" checked={readerDefault} onChange={setReaderDefault} />}
    </ControlGroup>
    <Result items={[['Direction', writer === reader ? 'Same version' : usesDefault ? 'Backward' : 'Forward'], ['Fields stored', writer === '1' ? 3 : 4], ['Fields read', record ? Object.keys(record).length : 'none']]}>
      {{
        'Base fields matched': 'Both sides know the same three fields.',
        'Writer-only field ignored': 'The old reader does not know the quality field and skips it.',
        'Stored value read': 'The new reader finds the quality value that was stored.',
        'Reader default used': 'The old record has no quality field, so the reader fills in its own default.',
        'Missing reader field with no default': 'The reader needs a quality value, the old record has none and there is no default.',
      }[result]}
    </Result>
    <p className="lab-caption">V2 adds one text field, quality. The other three fields are the same in both versions.</p>
  </Bench>;
}
