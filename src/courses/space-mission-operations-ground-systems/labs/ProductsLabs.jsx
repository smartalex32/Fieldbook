import React, { useState } from 'react';
import { CaseLab, Segmented } from './CaseLab.jsx';
import { Exchange } from '../figures/Products.jsx';
import { deliveryHistory } from './cases.js';

export function RetryLab({ initialReceipt }) {
  const [received, set] = useState(initialReceipt),
    [next, send] = useState('B');
  const { sends, stored } = deliveryHistory(received, next);
  return (
    <CaseLab
      title="Stored"
      reading={stored + ' of ' + sends.length + ' sent'}
      label={`Revisions sent: ${sends.join(', ')}`}
      height={264}
      controls={
        <>
          <Segmented
            label="First receipt"
            value={received}
            onChange={set}
            options={[
              [false, 'Lost'],
              [true, 'Received'],
            ]}
          />
          <Segmented
            label="Next revision"
            value={next}
            onChange={send}
            options={[
              ['B', 'B'],
              ['C', 'C'],
            ]}
          />
        </>
      }
      note={`One agency stores each revision once. ${next === 'C' ? (received ? 'C is a new publication.' : 'C is a new publication. Its receipt does not confirm B, so the archive still needs to check B.') : received ? 'The receipt cancels the retry.' : 'The retry gets a receipt for the existing copy.'}`}
    >
      {width => <Exchange width={width} received={received} next={next} />}
    </CaseLab>
  );
}
