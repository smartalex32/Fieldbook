import React, { useState } from 'react';
import { ChipToggle, ControlGroup, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { Arrow, c, Cross, Drawing, Label } from '../../../components/lab/SystemFigure.jsx';
import { Lines, Page, tone } from '../parts.jsx';
import BackoffView from './BackoffView.jsx';
import { Bench, Result } from './bench.jsx';
import { recoverWrite } from './models.js';

function LadderDrawing({ lost, retry, stableKey, changed, wait, result }) {
  return <Drawing height={318} maxWidth={520} label={result.events.join(' ')}>
    {width => {
      const caller = 20;
      const store = width - 112;
      const mid = (caller + store) / 2;
      const again = 150 + wait * 9;
      const version = changed ? 'v5' : 'v4';
      const { outcome } = result;
      const duplicate = outcome === 'Duplicate effect';
      const conflict = outcome === 'Conflicting request';
      return <>
        <Label x={4} y={16} anchor="start" size={13} weight={700}>Worker</Label><Label x={store} y={16} size={13} weight={700}>Store</Label>
        <path d={`M${caller} 26V310`} stroke={tone.first} strokeWidth="2.4" /><path d={`M${store} 26V310`} stroke={tone.saved} strokeWidth="2.4" />
        <Label x={mid} y={42} size={13}>save v4, key 7</Label><Arrow x1={caller + 2} y1={50} x2={store - 4} y2={50} color={tone.first} width={2.4} />
        <Page x={store + 10} y={34} w={98} h={44} tone={outcome === 'Complete' ? tone.proof : tone.saved} strong title="key 7" lines={['fixture v4']} gap={16} />
        {lost ? <><path d={`M${store - 4} 92H${mid + 12}`} stroke={tone.stop} strokeWidth="2.4" strokeDasharray="5 4" /><Cross x={mid} y={92} size={6} /><Label x={mid} y={114} size={13} tone={tone.stop}>reply lost</Label></>
          : <><Label x={mid} y={84} size={13}>saved</Label><Arrow x1={store - 4} y1={92} x2={caller + 4} y2={92} color={tone.proof} width={2.4} /></>}
        {lost && !retry && <Lines x={caller + 12} y={156} anchor="start" lines={['worker stops,', 'checks the store']} tone={tone.limit} />}
        {lost && retry && <>
          {wait > 0 && <path d={`M${caller} 132V${132 + wait * 9}`} stroke={tone.limit} strokeWidth="9" />}
          <Label x={caller + 12} y={wait > 3 ? 132 + wait * 4.5 + 5 : 136} anchor="start" size={13} tone={tone.limit}>{wait ? `waits ${wait} s` : 'no wait'}</Label>
          <Label x={mid} y={again + 8} size={13}>save {version}, key {stableKey ? 7 : 8}</Label><Arrow x1={caller + 2} y1={again + 16} x2={store - 4} y2={again + 16} color={tone.first} width={2.4} />
          {duplicate && <Page x={store + 10} y={again - 4} w={98} h={44} tone={tone.stop} strong title="key 8" lines={['fixture ' + version]} gap={16} />}
          {!duplicate && <path d={`M${store} ${again + 16}H${store + 58}V${84}`} fill="none" stroke={conflict ? tone.stop : tone.proof} strokeWidth="2.4" strokeDasharray={conflict ? '5 4' : undefined} />}
          {!duplicate && <Lines x={store + 8} y={again + 34} anchor="start" lines={conflict ? ['key 7 is v4,', 'not v5'] : ['key 7 is', 'known']} tone={conflict ? tone.stop : tone.proof} />}
          <Label x={mid} y={again + 50} size={13} tone={conflict ? tone.stop : c.ink}>{conflict ? 'refused' : 'saved'}</Label>
          <Arrow x1={store - 4} y1={again + 58} x2={caller + 4} y2={again + 58} color={conflict ? tone.stop : tone.proof} width={2.4} />
        </>}
      </>;
    }}
  </Drawing>;
}

const explanations = {
  Complete: 'The store knows key 7. It returns the record it already has and creates nothing new.',
  'Duplicate effect': 'Key 8 is new to the store, so the retry counts as a new order. There are now two records for one piece of work.',
  'Conflicting request': 'Key 7 already stands for fixture v4. The store refuses to use it for v5, so nothing is overwritten.',
  'Held for reconciliation': 'The worker does not know whether the save worked. It does nothing more until someone has looked in the store. The record is there.',
};

function LostReplyView() {
  const [lost, setLost] = useState(true);
  const [stableKey, setKey] = useState(true);
  const [retry, setRetry] = useState(true);
  const [changed, setChanged] = useState(false);
  const [wait, setWait] = useState(3);
  const result = recoverWrite({ lostAcknowledgement: lost, stableKey, retryAllowed: retry, changedParameters: changed, retryWaitSeconds: wait });
  return <>
    <PlotStage formula="time runs downwards" status={result.outcome} tone={result.outcome === 'Complete' ? 'success' : result.outcome === 'Duplicate effect' ? 'danger' : 'signal'}>
      <LadderDrawing lost={lost} retry={retry} stableKey={stableKey} changed={changed} wait={wait} result={result} />
    </PlotStage>
    <ControlGroup title="What happens">
      <ChipToggle label="Lose the reply" checked={lost} onChange={setLost} />
      {lost && <ChipToggle label="Allow one retry" checked={retry} onChange={setRetry} />}
      {lost && retry && <>
        <ChipToggle label="Reuse the operation key" checked={stableKey} onChange={setKey} />
        <ChipToggle label="Change the fixture on retry" checked={changed} onChange={setChanged} />
        <Slider name="Wait before the retry" min={0} max={8} value={wait} format={value => value + ' s'} onChange={setWait} />
      </>}
    </ControlGroup>
    <Result items={[['Write attempts', result.attempts], ['Records in the store', result.effects], ['Outcome', result.outcome]]}>
      {lost ? explanations[result.outcome] : 'The reply arrives, so there is no reason to try again.'}
    </Result>
    <p className="lab-caption">This store remembers its keys and compares the content. Not every real store does either.</p>
  </>;
}

export default function RecoveryLab() {
  const [view, setView] = useState('reply');
  return <Bench>
    <Segmented label="What goes wrong" value={view} onChange={setView} options={[['reply', 'One lost reply'], ['failures', 'Several failures']]} />
    {view === 'reply' ? <LostReplyView /> : <BackoffView />}
  </Bench>;
}
