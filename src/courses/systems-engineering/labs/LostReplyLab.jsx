import React, { useState } from 'react';
import { Ladder, ladderHeight } from '../../../components/lab/SystemFigure.jsx';
import { ControlGroup, Drawing, Page, plural, PlotStage, ProjectLab, Segmented, Steps, tone } from './parts.jsx';
import { exchangeOutcome, returnExchange } from './models.js';

const describe = ({ from, id, lost, known }, index) => from === 'kiosk'
  ? { from: 0, to: 1, tone: tone.need, lost, label: `post ${id}${index ? ', second try' : ''}` }
  : { from: 1, to: 0, tone: tone.proof, lost, label: known ? 'already posted' : 'posted' };

const outcomes = {
  first: 'The first try worked, so no repeat was needed.',
  safe: 'One book, one posted return. The repeat was safe.',
  luck: 'One posted return, but only by luck. The kiosk could not know that the request was lost. Had the reply been lost, the new identifier would have posted the book twice.',
  twice: 'One book now has two posted returns. The second identifier hid the repeat from the catalogue.',
};

export default function LostReplyLab() {
  const [loss, setLoss] = useState('reply');
  const [keepId, setKeepId] = useState('same');
  const [step, setStep] = useState(2);
  const steps = returnExchange({ loss, keepId: keepId === 'same' });
  const now = steps[step - 1];
  const change = set => value => { set(value); setStep(Math.min(step, 2)); };
  const done = step === steps.length;
  const count = now.posted.length;
  const result = !done ? now.waiting && now.lost ? 'The kiosk hears nothing. It cannot tell a lost request from a lost reply, so the return stays waiting.' : 'The kiosk is still waiting for an answer.'
    : outcomes[exchangeOutcome({ loss, keepId: keepId === 'same' })];
  return <ProjectLab result={result} items={[['Kiosk record', now.waiting ? 'Waiting' : 'Posted'], ['Posted returns for this book', String(count)], ['Identifiers the catalogue saved', now.posted.join(', ') || 'none']]}
    caption="Time runs down the picture. Faint arrows are still to come. The kiosk and the catalogue each see only the messages that reach them.">
    <PlotStage formula="One book, B6" status={count > 1 ? 'posted twice' : undefined} tone="danger">
      <Drawing height={ladderHeight(steps.length, { step: 46 }) + 74} maxWidth={560} label={`${plural(step, 'message')} so far. ${steps.slice(0, step).map(describe).map(({ from, label, lost }) => `${from ? 'Catalogue' : 'Kiosk'}: ${label}${lost ? ', lost' : ''}`).join('. ')}. The catalogue holds ${plural(count, 'posted return')}.`}>{width => {
        const top = ladderHeight(steps.length, { step: 46 }) + 8;
        const [left, right] = [width * 0.24, width * 0.76];
        const w = Math.min(130, width * 0.45);
        return <><Ladder actors={[{ x: left, label: 'Kiosk' }, { x: right, label: 'Catalogue' }]} step={46} messages={steps.map(describe)} reached={step} active={step - 1} ghost />
          <Page x={left - w / 2} y={top} w={w} h={56} color={now.waiting ? tone.limit : tone.proof} title="kiosk record" lines={[`${now.id} ${now.waiting ? 'waiting' : 'posted'}`]} />
          <Page x={right - w / 2} y={top} w={w} h={56} color={count > 1 ? tone.fault : count ? tone.proof : tone.frame} strong={count > 1} title="posted returns" lines={[now.posted.map(id => `${id}: B6`).join(', ') || 'none']} /></>;
      }}</Drawing>
      <Steps step={step} first={1} count={steps.length} onStep={setStep} />
    </PlotStage>
    <ControlGroup title="What happens">
      <Segmented label="First try" value={loss} onChange={change(setLoss)} options={[['none', 'Nothing lost'], ['request', 'Request lost'], ['reply', 'Reply lost']]} />
      {loss !== 'none' && <Segmented label="Second try uses" value={keepId} onChange={change(setKeepId)} options={[['same', 'Same identifier'], ['new', 'New identifier']]} />}
    </ControlGroup>
  </ProjectLab>;
}
