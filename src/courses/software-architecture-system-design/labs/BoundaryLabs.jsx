import React, { useState } from 'react';
import {
  Arrow, c, Cell, ControlGroup, Cross, Device, Drawing, Label, LaneLab, LanePlayback, Lanes, lanesHeight, Note, Outcome, PlotStage, Rule, Segmented, Select, Slider, tone, useMoments,
} from './kit.jsx';
import { bookingRace, changeRequests, changeTrace, moduleDesigns, raceTiming, repeatRequest } from './models.js';

const partNames = { web: 'Web form', kiosk: 'Kiosk', reminders: 'Reminders', availability: 'Availability', reporting: 'Reporting' };
const designNames = [['copies', 'Copied rules'], ['module', 'One owner'], ['table', 'Owner, open table']];
const list = names => names.length ? names.map(name => partNames[name]).join(', ') : 'none';

export function ChangeLab() {
  const [change, setChange] = useState('closure');
  const [design, setDesign] = useState('copies');
  const { edits, checks } = changeTrace(design, change);
  const parts = moduleDesigns[design];
  const state = name => edits.includes(name) ? 'edit' : checks.includes(name) ? 'test' : 'same';
  const colour = { edit: tone.limit, test: tone.request, same: tone.rest };
  return <LaneLab caption="An arrow points to what a part must know. “Edit” means that its code changes. “Test” means that its code stays, but it now gets another answer.">
    <ControlGroup title="The change and the design">
      <Select name="Requested change" value={change} onChange={setChange} options={Object.entries(changeRequests)} />
      <Segmented label="Design" value={design} onChange={setDesign} options={designNames} />
    </ControlGroup>
    <PlotStage formula={designNames.find(([id]) => id === design)[1].toLowerCase()} status={edits.length === 1 ? 'One edit' : `${edits.length} edits`} tone={edits.length === 1 ? 'success' : 'signal'}>
      <Drawing maxWidth={560} height={262} label={`${designNames.find(([id]) => id === design)[1]}. To edit: ${list(edits)}. To test: ${list(checks)}.`}>
        {width => {
          const w = Math.min(120, (width - 32) / 3);
          const x = index => 8 + index * (width - 16 - w) / 2;
          const box = { web: [x(0), 10], kiosk: [x(1), 10], reminders: [x(2), 10], availability: [Math.min(x(1) - 8, x(2) - 44 - w), 112], reporting: [x(2), 112] };
          const table = [x(1) + w / 2, 214];
          const drawPart = name => { const [left, top] = box[name]; const now = state(name); return <g key={name}><Cell x={left} y={top} w={name === 'availability' ? w + 16 : w} h={34} tone={now === 'same' ? tone.part : colour[now]} strong={now !== 'same'}>{partNames[name]}</Cell>{now !== 'same' && <Label x={left + w / 2 + (name === 'availability' ? 8 : 0)} y={top + 50} size={13} tone={colour[now]}>{now}</Label>}</g>; };
          return <>
            {Object.entries(parts).map(([name, { knows, uses }]) => {
              const [left, top] = box[name];
              const active = edits.includes(name);
              if (uses) { const [ax, ay] = box.availability; if (name === 'reporting') return <Arrow key={name} x1={left - 2} y1={top + 17} x2={ax + w + 19} y2={ay + 17} color={tone.rest} />; const index = ['web', 'kiosk', 'reminders'].indexOf(name); return <Arrow key={name} x1={left + w / 2 + (index === 2 ? -26 : 26)} y1={top + 37} x2={ax + (w + 16) / 2 + (index - 1) * w * 0.4 + (index === 1 ? 26 : 0)} y2={ay - 3} color={checks.includes(name) || (change === 'answer' && active) ? tone.request : tone.rest} />; }
              if (!knows.includes('table')) return null;
              const from = name === 'availability' ? [left + (left < x(1) - 8 ? w - 6 : (w + 16) / 2 - 30), top + 37] : [left + w / 2 + (name === 'reporting' ? 0 : name === 'reminders' ? 34 : 24), top + 37];
              return <Arrow key={name} x1={from[0]} y1={from[1]} x2={table[0] + ({ web: -24, kiosk: 0, reminders: 18, reporting: 26, availability: -8 })[name]} y2={table[1] - (name === 'reporting' ? 12 : 22)} color={change === 'table' && active ? tone.limit : tone.rest} dashed="5 4" />;
            })}
            <Device kind="database" x={table[0]} y={table[1]} tone={tone.stored} /><Label x={table[0] - 26} y={table[1] + 5} anchor="end" size={13}>{change === 'table' ? 'new layout' : 'hours table'}</Label>
            {Object.keys(parts).map(drawPart)}
          </>;
        }}
      </Drawing>
    </PlotStage>
    <Outcome items={[['To edit', list(edits)], ['To test', list(checks)]]}>{explainChange(design, change)}</Outcome>
  </LaneLab>;
}

function explainChange(design, change) {
  if (change === 'reminder') return 'Only Reminders decides when to send. This change stays in one place in every design.';
  if (change === 'closure') return design === 'copies' ? 'Three parts hold the same rule. If one edit is forgotten, two screens disagree about 25 December.' : 'The rule changes once, in Availability. The callers keep their code but now get “closed” for that day.';
  if (change === 'table') return design === 'copies' ? 'Every part reads the table itself, so every part must learn the new layout.' : design === 'module' ? 'Nobody else knows the layout. The answers stay the same, so no caller notices.' : 'Reporting reads the table behind Availability’s back. Its imports look clean, yet it breaks.';
  return design === 'copies' ? 'Each part works the answer out for itself, so three parts have to learn the new one.' : 'A shared owner cannot hide this one. The meaning of the answer changes, so the screens and Reminders must know what to do with it.';
}

const losses = [['none', 'Nothing'], ['request', 'The request'], ['reply', 'The reply']];
export function RepeatLab() {
  const [lost, setLost] = useState('reply');
  const [key, setKey] = useState('same');
  const [room, setRoom] = useState('two');
  const run = repeatRequest({ lost, sameKey: key === 'same', anyRoom: room === 'any' });
  const clock = useMoments([0, 1, 3, 6, 7, 9], { rate: 1.6, initial: 3 });
  const now = clock.time;
  const stored = run.bookings.filter((_, index) => run.events.filter(({ kind }) => kind === 'stored')[index].at <= now);
  const done = run.messages.at(-1).arrive <= now;
  const wrong = stored.length > 1 || (done && run.reply === 'taken');
  const seen = run.messages.filter(({ from, arrive, lost: gone }) => from === 1 && !gone && arrive <= now).at(-1);
  return <LaneLab caption="The kiosk waits six seconds for an answer and then sends the request once more. Nobody else wants a room.">
    <PlotStage formula={room === 'any' ? 'any free room, 14:00' : 'Room 2, 14:00'} status={wrong ? stored.length > 1 ? 'Two bookings' : 'Wrong answer' : seen ? 'Reader knows' : 'No answer yet'} tone={wrong ? 'danger' : seen ? 'success' : 'signal'}>
      <Drawing maxWidth={640} height={256} label={`At ${now.toFixed(0)} s, ${stored.length} bookings are stored. The reader has ${seen ? `the answer ${seen.label}` : 'no answer'}.`}>
        {width => <>
          <Lanes lanes={[{ name: 'Kiosk' }, { name: 'Bookings' }]} x={70} w={width - 84} y={34} gap={88} foot={26} domain={[0, 10]} ticks={[0, 2, 4, 6, 8, 10]} unit="seconds" now={now} cursor
            messages={run.messages.map(({ from, at, arrive, label, lost: gone }) => ({ from, to: 1 - from, at, arrive, label, lost: gone, tone: from ? label === 'taken' ? tone.limit : tone.good : tone.request, along: 0.4, side: at >= 6 ? 'left' : 'right' }))}
            spans={run.repeated ? [{ lane: 0, from: 0, to: 6, tone: tone.limit, dash: '4 3', label: 'waits' }] : []}
            events={run.events.map(({ at, kind }) => ({ lane: 1, at, tone: kind === 'stored' ? tone.stored : kind === 'found' ? tone.good : tone.limit }))} />
          <Rule y={196} x2={width - 8} /><Label x={8} y={228} anchor="start" size={13} weight={700}>Stored</Label>
          {[0, 1].map(index => { const w = (width - 84) / 2; const entry = stored[index]; return <Cell key={index} x={70 + index * (w + 6)} y={208} w={w} h={32} tone={entry ? index ? tone.fault : tone.stored : tone.rest} strong={Boolean(entry)} dash={entry ? undefined : '3 4'}>{entry ? `${entry.id}: Room ${entry.room}` : ''}</Cell>; })}
        </>}
      </Drawing>
    </PlotStage>
    <LanePlayback clock={clock} readout={`${now.toFixed(1)} s`} />
    <ControlGroup title="The request and the fault">
      <Segmented label="What gets lost?" value={lost} onChange={setLost} options={losses} />
      <Segmented label="Key of the second request" value={key} onChange={setKey} options={[['same', 'Same key'], ['new', 'New key']]} />
      <Segmented label="The reader asks for" value={room} onChange={setRoom} options={[['two', 'Room 2'], ['any', 'Any free room']]} />
    </ControlGroup>
    <Outcome quiet={clock.playing} items={[['Bookings stored', stored.length], ['Reader was told', seen?.label ?? 'nothing yet']]}>{explainRepeat(run, now, done)}</Outcome>
  </LaneLab>;
}

function explainRepeat(run, now, done) {
  const last = run.events.filter(({ at }) => at <= now).at(-1);
  if (!last) return now < 6 ? 'Bookings has not heard anything yet.' : 'The second request is on its way.';
  if (last.kind === 'found') return 'Bookings finds K17 in its records and repeats the first answer. No second booking is made.';
  if (last.kind === 'taken') return 'To Bookings, K18 is a new request. It refuses, because Room 2 is taken. The reader does not learn that the room is theirs.';
  if (run.bookings.length === 2 && last.id === 'R402') return 'K18 looks like a new request, so Bookings gives the same reader a second room.';
  if (run.repeated && run.bookings.length === 1 && last.at > 5) return 'The first request never arrived. The second one makes the only booking.';
  return done ? 'One request, one booking and one answer.' : 'The booking is stored, but the kiosk does not know it.';
}

export function RaceLab() {
  const [rule, setRule] = useState('check');
  const [gap, setGap] = useState(20);
  const run = bookingRace({ claim: rule === 'claim', gap });
  const end = 200;
  const { travel } = raceTiming;
  const moments = [...new Set([0, ...run.checks, run.checks[1] === 0 ? 0 : gap, ...run.saved.filter(Boolean), ...run.replies.map(at => at + travel), end])].sort((a, b) => a - b);
  const clock = useMoments(moments, { rate: 28, initial: run.saved[0] });
  const now = Math.min(clock.time, end);
  const active = run.saved.filter(at => at !== null && at <= now).length;
  const told = run.replies.map((at, index) => at + travel <= now ? run.results[index] : 'waiting');
  const message = (reader, at, back) => { const lane = reader ? 2 : 0; const bad = run.results[reader] === 'taken'; return back ? { from: 1, to: lane, at, arrive: at + travel, tone: bad ? tone.limit : tone.good, label: run.results[reader], along: 0.55 } : { from: lane, to: 1, at, arrive: at + travel, tone: tone.request, label: 'book', side: 'left', along: 0.3 }; };
  return <LaneLab caption="Both readers saw Room 2 as free. A request travels for 20 ms and a save takes 40 ms. The bars in the store lane show the time between looking and saving.">
    <PlotStage formula="Room 2, 14:00" status={active > 1 ? 'Double booking' : active === 1 ? 'One booking' : 'Still free'} tone={active > 1 ? 'danger' : active ? 'success' : 'primary'}>
      <Drawing maxWidth={680} height={280} label={`At ${Math.round(now)} ms the store holds ${active} active bookings. Reader A: ${told[0]}. Reader B: ${told[1]}.`}>
        {width => <>
          <Lanes lanes={[{ name: 'Reader A' }, { name: 'Store' }, { name: 'Reader B' }]} x={74} w={width - 88} y={26} gap={70} foot={24} domain={[0, end]} ticks={[0, 50, 100, 150, 200]} unit="milliseconds" now={now} cursor
            messages={[message(0, 0), message(0, run.replies[0], true), message(1, gap), message(1, run.replies[1], true)]}>
            {(px, laneY) => <>
              {[0, 1].map(index => { const from = run.checks[index]; const to = run.saved[index]; if (to === null || from >= now) return null; return <rect key={index} x={px(from)} y={laneY(1) + (index ? 1 : -10)} width={Math.max(1, px(Math.min(now, to)) - px(from))} height="9" fill={index && active > 1 ? tone.fault : tone.stored} fillOpacity=".55" stroke={index && active > 1 ? tone.fault : tone.stored} />; })}
              {run.waits && run.waits[0] < now && <rect x={px(run.waits[0])} y={laneY(1) + 1} width={Math.max(1, px(Math.min(now, run.waits[1])) - px(run.waits[0]))} height="9" fill={tone.limit} fillOpacity=".3" stroke={tone.limit} strokeDasharray="3 2" />}
            </>}
          </Lanes>
          <Label x={8} y={266} anchor="start" size={13} weight={700}>Room 2</Label>
          {[0, 1].map(index => { const w = (width - 88) / 2; const there = run.saved[index] !== null && run.saved[index] <= now; return <Cell key={index} x={74 + index * (w + 4)} y={246} w={w} h={30} tone={there ? active > 1 ? tone.fault : tone.stored : tone.rest} strong={there} dash={there ? undefined : '3 4'}>{there ? `${run.results[index]}: ${index ? 'B' : 'A'}` : ''}</Cell>; })}
        </>}
      </Drawing>
    </PlotStage>
    <LanePlayback clock={clock} readout={`${Math.round(now)} ms`} />
    <ControlGroup title="The rule and the second reader">
      <Segmented label="How the store decides" value={rule} onChange={setRule} options={[['check', 'Look, then save'], ['claim', 'One claim per slot']]} />
      <Slider name="Reader B is later by" value={gap} min={0} max={80} step={10} format={value => value + ' ms'} onChange={setGap} />
    </ControlGroup>
    <Outcome quiet={clock.playing} items={[['Active bookings', active], ['Reader A was told', told[0]], ['Reader B was told', told[1]]]}>
      {active > 1 ? 'B looked before A had saved. Both saw a free room, and both saves went through.' : rule === 'claim' ? run.waits ? 'B’s request has to wait until A’s claim is settled. Then it gets a clear “taken”.' : 'A had already finished when B arrived, so B is refused at once.' : run.active > 1 ? 'B will look before A’s booking is saved. Step on and see what happens.' : 'B arrives after A has saved, so this time the look is enough. Luck with timing is not a rule.'}
    </Outcome>
  </LaneLab>;
}
