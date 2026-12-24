import React, { useState } from 'react';
import { ChipToggle, ControlGroup, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { Arrow, c, Cross, Drawing, Label, Wire } from '../../../components/lab/SystemFigure.jsx';
import { Lines, Page, Person, tone } from '../parts.jsx';
import { Bench, Result } from './bench.jsx';
import { boardRace } from './models.js';

const actionA = ['read 7', 'save: if still 7', 'done', 'done'];

function actionB(checked, sameField, moment) {
  if (moment < 3) return moment === 1 ? 'read 7' : 'still has 7';
  if (moment === 3) return checked ? 'save: if still 7' : 'save';
  return checked ? sameField ? 'asks for review' : 'save: if still 8' : 'done';
}

function RaceDrawing({ checked, sameField, moment, race }) {
  const { record, event, lost } = race;
  const refused = event === 'refused';
  return <Drawing height={262} maxWidth={520} label={`Board revision ${record.revision}. Blank means ${record.blank}. Unit ${record.unit}. ${event}.`}>
    {width => {
      const mid = width / 2;
      const ax = Math.max(58, width * 0.17);
      const bx = width - ax;
      const worker = (x, name, colour, action, wants) => <g>
        <Person x={x} y={26} tone={colour} />
        <Lines x={x} y={58} lines={[name, action]} />
        <Label x={x} y={92} size={13} tone={colour}>{wants}</Label>
      </g>;
      const busyA = moment <= 2;
      return <>
        {worker(ax, 'Worker A', tone.first, checked || moment !== 2 ? actionA[moment - 1] : 'save', '“no reading”')}
        {worker(bx, 'Worker B', tone.second, actionB(checked, sameField, moment), sameField ? '“zero”' : '“mm”')}
        {moment === 1 ? <><Arrow x1={mid - 50} y1={134} x2={ax} y2={102} color={tone.saved} /><Arrow x1={mid + 50} y1={134} x2={bx} y2={102} color={tone.saved} /></>
          : busyA ? <Arrow x1={ax} y1={102} x2={mid - 50} y2={134} color={tone.first} width={3} />
            : refused ? <><Wire d={`M${bx} 102L${mid + 66} 125`} tone={tone.stop} width={3} dash="5 4" /><Cross x={mid + 56} y={126} /></>
              : event !== 'spread' && event !== 'review' && <Arrow x1={bx} y1={102} x2={mid + 50} y2={134} color={lost ? tone.stop : tone.second} width={3} />}
        <Page x={mid - 88} y={140} w={176} h={86} tone={tone.saved} strong title={'Board, revision ' + record.revision}
          lines={['blank means ' + record.blank, 'unit: ' + record.unit]} gap={20} />
        <Label x={mid} y={250} size={13} tone={lost ? tone.stop : event === 'review' ? tone.limit : c.muted}>{
          lost ? 'A’s “no reading” is gone' : event === 'review' ? 'B’s “zero” waits for a decision' : event === 'reapplied' ? 'both changes are there' : refused ? 'the board did not change' : event === 'saved' ? 'A’s change is in' : 'nobody has saved yet'}</Label>
      </>;
    }}
  </Drawing>;
}

const explanations = {
  read: 'Both workers hold a copy of revision 7. So far nothing can go wrong.',
  saved: 'A saves first, and the board moves to revision 8. B does not know this yet.',
  refused: 'B asks to save only if the board is still at 7. It is at 8, so the board refuses and tells B.',
  overwritten: 'B saves its whole copy of revision 7 with one edit. That puts the old values back and wipes out what A wrote.',
  spread: 'The next reader sees revision 9 and has no hint that anything was lost.',
  reapplied: 'B reads revision 8, adds its unit and saves again. Nothing is lost.',
  review: 'B reads revision 8 and sees that A gave the same field another meaning. That needs a decision, so B leaves a proposal.',
};

export default function BoardLab() {
  const [checked, setChecked] = useState(true);
  const [field, setField] = useState('blank');
  const [moment, setMoment] = useState(2);
  const sameField = field === 'blank';
  const race = boardRace({ checked, sameField, moment });
  return <Bench>
    <PlotStage formula="two workers, one record" status={race.lost ? 'An edit was lost' : race.event === 'refused' ? 'Save refused' : 'Nothing lost'} tone={race.lost ? 'danger' : race.event === 'refused' ? 'signal' : 'success'}>
      <RaceDrawing checked={checked} sameField={sameField} moment={moment} race={race} />
    </PlotStage>
    <ControlGroup title="The race">
      <Slider name="Moment" min={1} max={4} value={moment} format={value => value + ' of 4'} onChange={setMoment} />
      <ChipToggle label="Check the version when saving" checked={checked} onChange={setChecked} />
      <Segmented label="Worker B changes" value={field} onChange={setField} options={[['blank', 'The same field'], ['unit', 'Another field']]} />
    </ControlGroup>
    <Result items={[['Board revision', race.record.revision], ['Blank means', race.record.blank], ['Unit', race.record.unit]]}>{explanations[race.event]}</Result>
    <p className="lab-caption">A question mark means that the value has not been decided. Each save sends the whole record, as many simple stores do.</p>
  </Bench>;
}
