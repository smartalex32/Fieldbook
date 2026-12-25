import React, { useState } from 'react';
import {
  Arrow, c, Cell, ChipToggle, ControlGroup, Cross, Drawing, Head, Label, LaneLab, LanePlayback, Lanes, Note, Outcome, PlotStage, Region, Segmented, Select, Slider, Tick, tone, useMoments,
} from './kit.jsx';
import { clockRuns, connectionAt, connectionParts, connectionRun, connectionStories, freshLimit, selectionCopies } from './models.js';
import { emptySelection, selectStation, stations, visibleStations } from './selection-model.js';

export function ClockLab() {
  const [clock, setClock] = useState('real');
  const [firstRun, setFirstRun] = useState(58);
  const [fixedAt, setFixedAt] = useState(60);
  const runs = clockRuns({ clock, firstRun, fixedAt });
  const passes = runs.filter(({ result }) => result === 'fresh').length;
  const same = passes === 0 || passes === runs.length;
  return <LaneLab caption={`The reading arrived at 12:00:00. It is fresh up to and including ${freshLimit} seconds. The same test runs five times, one second apart, and always expects “fresh”.`}>
    <PlotStage formula={clock === 'real' ? 'real clock' : 'fixed clock'} status={same ? passes ? 'Passes every time' : 'Fails every time' : 'Passes only sometimes'} tone={same ? passes ? 'success' : 'danger' : 'signal'}>
      <Drawing maxWidth={600} height={272} label={`${passes} of 5 runs pass. The clock tells the runs ${runs.map(({ age }) => age).join(', ')} seconds after the reading.`}>
        {width => {
          const px = value => 62 + (value - 48) * (width - 114) / 28;
          return <>
            <Head y={18}>Seconds since the reading</Head>
            <path d={`M${px(freshLimit)} 30V212`} stroke={tone.rest} strokeWidth="2.2" strokeDasharray="6 4" />
            {runs.map(({ ranAt, age, result }, index) => { const y = 46 + index * 36; const ok = result === 'fresh'; return <g key={index}>
              <Label x={8} y={y + 5} anchor="start" size={13}>run {index + 1}</Label><path d={`M${px(48)} ${y}H${px(76)}`} stroke={tone.rest} strokeWidth="1.6" />
              {clock === 'fixed' && <path d={`M${px(ranAt)} ${y - 7}v14`} stroke={tone.rest} strokeWidth="3" />}
              <circle cx={px(age)} cy={y} r="7" fill={ok ? tone.good : tone.fault} stroke={c.plot} strokeWidth="1.5" />
              {ok ? <Tick x={width - 20} y={y} /> : <Cross x={width - 20} y={y} />}</g>; })}
            {[50, 60, 70].map(value => <Note key={value} x={px(value)} y={230} mono>{value}</Note>)}
            <circle cx="15" cy="252" r="6" fill={tone.good} /><Label x={27} y={257} anchor="start" size={13}>what the clock says</Label>{clock === 'fixed' && <><path d={`M${width - 92} 245v14`} stroke={tone.rest} strokeWidth="3" /><Note x={width - 8} y={257} anchor="end">real time</Note></>}
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="The clock and the moment">
      <Segmented label="Clock given to the check" value={clock} onChange={setClock} options={[['real', 'Real clock'], ['fixed', 'Fixed clock']]} />
      <Slider name="First run starts after" value={firstRun} min={50} max={70} format={value => value + ' s'} onChange={setFirstRun} />
      {clock === 'fixed' && <Slider name="Fixed clock shows" value={fixedAt} min={50} max={70} format={value => value + ' s'} onChange={setFixedAt} />}
    </ControlGroup>
    <Outcome items={[['Runs that pass', `${passes} of 5`], ['The clock says', clock === 'fixed' ? `${fixedAt} s each time` : `${runs[0].age} to ${runs[4].age} s`]]}>
      {clock === 'fixed' ? `Every run hears ${fixedAt} seconds, whenever it starts. ${fixedAt <= freshLimit ? 'The result is always fresh.' : 'The result is always stale, so this test can check the other side of the limit.'}` : same ? passes ? 'All five runs happen to finish before the limit. A slower computer could change that.' : 'All five runs come too late. The rule is right, and yet the test fails.' : 'Nobody changed the code, and the test passes and fails. The result depends on when it runs.'}
    </Outcome>
  </LaneLab>;
}

const modeTone = { idle: tone.rest, connecting: tone.stored, ready: tone.good };
const eventNames = { open: 'Open', cancel: 'Cancel' };
export function ConnectionLab() {
  const [story, setStory] = useState('cancel');
  const [checkAttempt, setCheck] = useState(false);
  const [order, setOrder] = useState('save');
  const log = connectionRun({ story, checkAttempt, saveFirst: order === 'save' });
  const clock = useMoments([...new Set([0, ...log.flatMap(({ at }) => [at, at + 12]), 100])].sort((a, b) => a - b), { rate: 14, initial: 100 });
  const now = clock.time;
  const { mode, badge, real } = connectionAt(log, now);
  // A mode ends when the next one is saved.
  const saved = [{ mode: 'idle', at: 0 }, ...log.filter(({ savedAt }) => savedAt !== null).map(({ mode: next, savedAt }) => ({ mode: next, at: savedAt }))];
  const seen = [{ mode: 'idle', at: 0 }, ...log.filter(({ toldAt }) => toldAt !== null).map(({ badge: next, toldAt }) => ({ mode: next, at: toldAt + 6 }))];
  // Each strip lasts until the next mode. The label is left out where it does not fit.
  const strips = (list, truth) => list.flatMap(({ mode: name, at }, index) => connectionParts(log, { mode: name, from: at, to: list[index + 1]?.at ?? 100 })
    .map(({ from, to, wrong }) => ({ name, at: from, to: Math.min(now, to), colour: wrong || !truth(name, at) ? tone.fault : modeTone[name] }))).filter(({ at }) => at < now);
  const modeAt = at => saved.filter(entry => entry.at <= at).at(-1).mode;
  const wrongMode = mode === 'ready' && real !== 'ready';
  // The mode can be right in the end although it trusted a late answer for a while.
  const tooEarly = saved.flatMap(({ mode: name, at }, index) => connectionParts(log, { mode: name, from: at, to: saved[index + 1]?.at ?? 100 })).find(({ wrong }) => wrong);
  const lucky = now >= 100 && !wrongMode && Boolean(tooEarly);
  const wrongBadge = badge !== mode && now >= 100;
  const arrows = log.flatMap(({ at, kind, number, late, toldAt }) => [
    kind === 'success' ? { from: 1, to: 2, at: at - 5, arrive: at, label: `yes, ${number}`, tone: !late ? tone.good : checkAttempt ? tone.rest : tone.fault, dash: late && checkAttempt ? '4 4' : undefined, left: number === 1 } : { from: 0, to: 2, at: at - 4, arrive: at, label: kind === 'open' && story === 'again' ? `Open ${number}` : eventNames[kind], tone: kind === 'open' ? tone.call : tone.swap, above: kind === 'open' ? 11 : 27 },
    ...(toldAt === null ? [] : [{ from: 2, to: 3, at: toldAt, arrive: toldAt + 6, tone: tone.call }]),
  ]).filter(({ at }) => at <= now);
  return <LaneLab caption="The user opens and cancels. The network answers later, and it does not know about the cancel. The badge asks for the mode as soon as it hears of a change.">
    <PlotStage formula={connectionStories[story].name.toLowerCase()} status={wrongMode ? 'Ready is not true' : wrongBadge ? 'Badge is behind' : lucky ? 'Right only by luck' : `Mode: ${mode}`} tone={wrongMode || wrongBadge ? 'danger' : lucky ? 'signal' : 'success'}>
      <Drawing maxWidth={680} height={308} label={`The connection says ${mode} and the badge shows ${badge}. The connection is really ${real}.`}>
        {width => <><Lanes lanes={[{ name: 'User' }, { name: 'Network' }, { name: 'Mode' }, { name: 'Badge' }]} x={70} w={width - 80} y={44} gap={60} foot={16} domain={[0, 100]} now={now} cursor={now < 100}>
          {(px, laneY) => <>
            {arrows.map(({ from, to, at, arrive, label, tone: colour, dash, left, above }, index) => {
              const [top, low] = [laneY(from) + (from === 2 ? 11 : 0), laneY(to) - 11];
              const done = Math.min(1, (now - at) / (arrive - at));
              return <g key={index}>{done < 1 ? <path d={`M${px(at)} ${top}L${px(at + (arrive - at) * done)} ${top + (low - top) * done}`} stroke={colour} strokeWidth="2.4" /> : <Arrow x1={px(at)} y1={top} x2={px(arrive)} y2={low} color={colour} dashed={dash} />}
                {label && <Label x={px(at) + (above ? 0 : left ? 16 : 0)} y={laneY(from) - (above || 7)} anchor={above ? 'middle' : left ? 'end' : 'start'} size={13}>{label}</Label>}</g>;
            })}
            {[[strips(saved, name => name !== 'ready' || real === 'ready'), 2], [strips(seen, (name, at) => name === modeAt(at + 5)), 3]].map(([list, lane]) => list.map(({ name, at, to, colour }) => { const w = px(to) - px(at); return <Cell key={`${lane}:${at}`} x={px(at)} y={laneY(lane) - 10} w={Math.max(1, w - 1)} h={20} tone={colour} dash={colour === tone.rest ? '3 3' : undefined}>{w > (name === 'connecting' ? 78 : 40) ? name : undefined}</Cell>; }))}
          </>}
        </Lanes>
        {['idle', 'connecting', 'ready'].map((name, index) => <g key={name}><Cell x={[8, 66, 168][index]} y={258} w={18} h={14} tone={modeTone[name]} dash={name === 'idle' ? '3 3' : undefined} /><Label x={[31, 89, 191][index]} y={270} anchor="start" size={13}>{name}</Label></g>)}<Cell x={8} y={282} w={18} h={14} tone={tone.fault} /><Label x={31} y={294} anchor="start" size={13}>wrong at that moment</Label></>}
      </Drawing>
    </PlotStage>
    <LanePlayback clock={clock} readout={`${Math.round(now)}% of the story`} />
    <ControlGroup title="The story and the rules">
      <Select name="What happens" value={story} onChange={setStory} options={Object.entries(connectionStories).map(([id, { name }]) => [id, name])} />
      <Segmented label="A change is" value={order} onChange={setOrder} options={[['save', 'Saved, then told'], ['tell', 'Told, then saved']]} />
      <ChipToggle label="Check the attempt number" checked={checkAttempt} onChange={setCheck} />
    </ControlGroup>
    <Outcome quiet={clock.playing} items={[['Connection says', mode], ['Badge shows', badge], ['Really', real]]}>
      {wrongMode ? 'An answer to an old attempt was taken for a new one. The mode says ready, although nothing is connected.' : wrongBadge ? 'The badge asked before the new mode was saved, so it got the old one. Nobody tells it again.' : lucky ? `Right only by luck: from ${tooEarly.from}% to ${tooEarly.to}% of the story, the mode said ready on the word of attempt 1. Attempt 2 was still connecting.` : now >= 100 ? checkAttempt && story !== 'open' ? 'The late answer belongs to an attempt that is over, so it changes nothing.' : 'The badge and the connection agree.' : 'Step on to see the next event.'}
    </Outcome>
  </LaneLab>;
}

const startSelection = shared => ({ ...selectStation(emptySelection, { type: 'select', id: 'Hill' }), detailId: 'Hill', shared });
export function SelectionLab() {
  const [state, setState] = useState(startSelection(true));
  const act = action => setState(current => selectionCopies(current, action, selectStation));
  const visible = visibleStations(state);
  const detail = stations.find(({ id }) => id === state.detailId);
  const agree = state.selectedId === state.detailId;
  return <LaneLab caption="Hill’s reading is stale, and the other two stay fresh. Each change takes effect at once. A change of the design starts again with Hill selected.">
    <ControlGroup title="The design and the user">
      <Segmented label="Who keeps the selection?" value={state.shared ? 'one' : 'two'} onChange={value => setState(startSelection(value === 'one'))} options={[['one', 'One owner'], ['two', 'A copy in each']]} />
      <Select name="Station" value={state.selectedId} onChange={id => act({ type: 'select', id })} options={[['', 'Choose a station'], ...visible.map(({ id }) => [id, id])]} />
      <ChipToggle label="Fresh stations only" checked={state.freshOnly} onChange={freshOnly => act({ type: 'filter', freshOnly })} />
    </ControlGroup>
    <PlotStage formula={state.shared ? 'one owner' : 'two copies'} status={agree ? 'Both agree' : 'They disagree'} tone={agree ? 'success' : 'danger'}>
      <Drawing maxWidth={560} height={264} label={`The picker lists ${visible.map(({ id }) => id).join(', ')} with ${state.selectedId || 'nothing'} selected. The details show ${state.detailId || 'nothing'}.`}>
        {width => {
          const w = (width - 28) / 2; const right = 20 + w;
          const store = (x, wide, text, bad) => <Cell x={x} y={8} w={wide} h={34} tone={bad ? tone.fault : tone.stored} strong>{text || 'nothing'}</Cell>;
          return <>
            {state.shared ? <>{store(width / 2 - 70, 140, state.selectedId)}<Arrow x1={width / 2 - 34} y1={44} x2={8 + w / 2} y2={76} color={tone.good} /><Arrow x1={width / 2 + 34} y1={44} x2={right + w / 2} y2={76} color={tone.good} /></>
              : <>{store(8, w, state.selectedId)}{store(right, w, state.detailId, !agree)}<Arrow x1={8 + w / 2} y1={44} x2={8 + w / 2} y2={76} color={tone.good} /><Arrow x1={right + w / 2} y1={44} x2={right + w / 2} y2={76} color={agree ? tone.good : tone.fault} /></>}
            <Region x={8} y={88} w={w} h={164} label="picker" tone={tone.part} dash="0" /><Region x={right} y={88} w={w} h={164} label="details" tone={tone.part} dash="0" />
            {stations.map(({ id, fresh }, index) => { const shown = visible.some(station => station.id === id); const on = state.selectedId === id; return <Cell key={id} x={18} y={106 + index * 46} w={w - 20} h={36} tone={!shown ? tone.rest : on ? tone.good : tone.part} strong={on} dash={shown ? undefined : '3 4'} ink={shown ? c.ink : c.muted}>{shown ? `${id}, ${fresh ? 'fresh' : 'stale'}` : 'hidden'}</Cell>; })}
            {detail ? <><Label x={right + w / 2} y={150} size={16} weight={700}>{detail.id}</Label><Label x={right + w / 2} y={176} size={13}>{detail.fresh ? 'fresh' : 'stale'}</Label></> : <Note x={right + w / 2} y={164}>choose a station</Note>}
            {!agree && <Cross x={right + w / 2} y={206} size={9} />}
          </>;
        }}
      </Drawing>
    </PlotStage>
    <Outcome items={[['Picker', state.selectedId || 'nothing selected'], ['Details', state.detailId || 'nothing selected']]}>
      {!agree ? 'The filter cleared the picker’s copy. Nobody told the details, so they still show a station that is not selected.' : state.selectedId ? 'Both read the same station.' : state.freshOnly ? 'Hill is hidden, and the selection was cleared in the same step.' : 'Nothing is selected. The old selection does not come back by itself.'}
    </Outcome>
  </LaneLab>;
}
