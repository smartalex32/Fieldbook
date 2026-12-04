import React, { useState } from 'react';
import { Select, Toggle } from './controls.jsx';
import { sensorSchemaRead } from './models.js';

const versions = [['1', 'V1 · base fields'], ['2', 'V2 · adds quality']];

export default function SchemaLab() {
  const [writer, setWriter] = useState('1');
  const [reader, setReader] = useState('2');
  const [readerDefault, setReaderDefault] = useState(true);
  const { record, result } = sensorSchemaRead(Number(writer), Number(reader), readerDefault);

  return <div>
    <div className="sensor-controls">
      <Select name="Writer schema" value={writer} options={versions} onChange={setWriter} />
      <Select name="Reader schema" value={reader} options={versions} onChange={setReader} />
      {reader === '2' && <Toggle name="V2 reader defaults quality to unknown" checked={readerDefault} onChange={setReaderDefault} />}
    </div>
    <div aria-live="polite">
      <p><strong>{result}</strong></p>
      {record && <table className="sensor-lab-table">
        <caption>Decoded observation</caption>
        <thead><tr><th scope="col">Field</th><th scope="col">Value</th></tr></thead>
        <tbody>{Object.entries(record).map(([key, value]) => <tr key={key}>
          <th scope="row">{key}</th><td>{value}</td>
        </tr>)}</tbody>
      </table>}
    </div>
    <p className="sensor-lab-note">This is the single added-field case of Avro resolution. V2 writes a stored quality value. No binary decoding is involved.</p>
  </div>;
}
