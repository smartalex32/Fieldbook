import React, { useState } from 'react';
import { Segmented } from '../../../components/lab/LabBench.jsx';

/** The query behind a lab and the data it runs on, in both languages. `project` builds the data for the current state. */
export default function QueryText({ query, project, note }) {
  const [language, setLanguage] = useState('sparql');
  return <details className="system-ledger">
    <summary>Fixed query example</summary>
    <div className="kg-code">
      <Segmented label="Query language" value={language} onChange={setLanguage} options={[['sparql', 'SPARQL 1.1'], ['cypher', 'Cypher 5']]} />
      <pre aria-label="Query">{query[language]}</pre>
      {note && <p>{note}</p>}
      <details>
        <summary>Runnable projection</summary>
        <p>{language === 'sparql' ? 'Save this as projection.ttl and run the query against that file as the default graph.' : 'Run this seed once in a disposable, empty Neo4j database, then run the query above.'}</p>
        <pre aria-label="Projection">{project(language)}</pre>
      </details>
    </div>
  </details>;
}
