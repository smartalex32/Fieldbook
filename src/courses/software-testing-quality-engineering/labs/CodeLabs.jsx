import React, { useState } from 'react';
import { Actions, Bench, Result } from '../../../components/lab/Bench.jsx';
import { ChipToggle, ControlGroup, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Cross, Drawing, Label, Tick } from '../../../components/lab/SystemFigure.jsx';
import { Select } from '../../../components/lab/SystemPlot.jsx';
import { Arrow, Cell, tone } from '../parts.jsx';
import { toggled } from './DesignLabs.jsx';
import { contractResult, freshness, generatedRun, inputKinds, labelParsers, labelResults, labelRules, labelTests, providerReplies, shrinkLabel } from './models.js';

export function ParserInputs() {
  const [parser, setParser] = useState('plus');
  const [kinds, setKinds] = useState(['round']);
  const [cuts, setCuts] = useState(0);
  const change = action => value => { action(value); setCuts(0); };
  const runs = Object.keys(inputKinds).filter(kind => kinds.includes(kind)).map(kind => ({ kind, results: generatedRun(kind, parser) }));
  const first = runs.flatMap(run => run.results).find(result => result.fails);
  const chain = first ? shrinkLabel(first.text, parser) : [];
  const shown = chain[Math.min(cuts, chain.length - 1)];
  const done = first && cuts >= chain.length - 1;
  const onlyRandom = first && runs.every(run => run.kind === 'random' || !run.results.some(result => result.fails));
  const failures = runs.reduce((sum, run) => sum + run.results.filter(result => result.fails).length, 0);
  return <Bench caption="Each dot is one generated label. An unchanged label must give its number back. A changed label must be refused. The random changes leave most labels as they are.">
    <PlotStage formula={labelParsers[parser].name.toLowerCase()} status={first ? 'Fault found' : runs.length ? 'All pass' : 'No inputs'} tone={first ? 'danger' : runs.length ? 'success' : 'warning'}>
      <Drawing height={296} maxWidth={620} label={runs.map(({ kind, results }) => `${inputKinds[kind].name}: ${results.filter(result => result.fails).length} of 40 wrong`).join('. ') || 'No inputs are generated.'}>
        {width => <>
          {Object.entries(inputKinds).map(([kind, { name }], row) => { const y = 10 + row * 46; const run = runs.find(item => item.kind === kind); const gap = (width * 0.9 - 114) / 20; return <g key={kind}><Label x={width * 0.05} y={y + 21} anchor="start" size={13} weight={600} tone={run ? c.ink : c.muted}>{name}</Label>
            {Array.from({ length: 40 }, (_, index) => <circle key={index} cx={width * 0.05 + 114 + index % 20 * gap + gap / 2} cy={y + 9 + Math.floor(index / 20) * 15} r={Math.min(5, gap / 2 - 0.6)} fill={!run ? 'none' : run.results[index].fails ? tone.fail : tone.pass} stroke={run ? 'none' : c.grid} strokeWidth="1.3" />)}</g>; })}
          <path d={`M8 242H${width - 8}`} stroke={c.line} />{first ? <><Label x={width * 0.05} y={272} anchor="start" size={13} weight={600}>wrongly accepted</Label><Cell x={width * 0.05 + 120} y={252} w={Math.min(136, width * 0.9 - 120)} h={32} tone={tone.fail} strong mono>{shown}</Cell></> : <Label x={width * 0.05} y={272} anchor="start" size={13} weight={500}>{runs.length ? 'no failing input so far' : 'select a kind of input'}</Label>}
        </>}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Parser and inputs">
      <Select name="Parser" value={parser} onChange={change(setParser)} options={Object.entries(labelParsers).map(([id, item]) => [id, item.name])} />
      {Object.entries(inputKinds).map(([kind, { name }]) => <ChipToggle key={kind} label={name} checked={kinds.includes(kind)} onChange={on => change(setKinds)(toggled(kinds, kind, on))} />)}
    </ControlGroup>
    <Actions><button type="button" className="button" aria-disabled={!first || done} onClick={() => first && !done && setCuts(cuts + 1)}>Shrink the failing input</button></Actions>
    <Result items={[['Inputs tried', String(runs.length * 40)], ['Wrong answers', String(failures)], ['Input to keep', first ? shown : 'none']]}>
      {!runs.length ? 'Nothing has been tried, so nothing has been shown.'
        : first ? done ? 'This is the shortest label that still fails. Keep it as a test that always runs.' : onlyRandom ? `Only ${failures} of the 40 random labels find the fault, so a single example could easily miss it. Shrink the failing label to see what matters.` : 'The parser accepts a label that it should refuse. Shrink it to see what matters.'
          : parser === 'right' ? kinds.length === 5 ? 'The correct parser passes all five kinds of input.' : 'Nothing is wrong with these inputs. The kinds that are switched off remain open.' : 'Everything passes, and the parser still has a fault. These inputs never touch it.'}
    </Result>
  </Bench>;
}

export function ControlledClock() {
  const [now, setNow] = useState(1050);
  const [inclusive, setInclusive] = useState(false);
  const [source, setSource] = useState('clock');
  const [setBack, setSetBack] = useState(false);
  const { shown, age, stale, wanted } = freshness({ now, setBack, source, inclusive });
  const right = stale === wanted;
  return <Bench caption="The reading was measured at 1000 s. The agreed rule says that it is stale when it is more than 60 s old.">
    <PlotStage formula={`${source === 'clock' ? 'clock' : 'timer'}: ${age} s ${inclusive ? '≥' : '>'} 60`} status={right ? 'As agreed' : 'Wrong label'} tone={right ? 'success' : 'danger'}>
      <Drawing height={width => width < 340 ? 234 : 200} maxWidth={620} label={`At ${now} seconds the program measures an age of ${age} seconds and says ${stale ? 'Stale' : 'Fresh'}. The agreed label is ${wanted ? 'Stale' : 'Fresh'}.`}>
        {width => {
          const x = second => 24 + (second - 1000) * (width - 48) / 90; const [agreedX, agreedY] = width < 340 ? [8, 192] : [width - 144, 152];
          return <>
            <rect x={x(1000)} y="60" width={x(1060) - x(1000)} height="18" fill={tone.pass} fillOpacity=".22" /><path d={`M${x(1000)} 69H${x(1090)}`} stroke={c.axis} strokeWidth="2" /><path d={`M${x(1060)} 46V92`} stroke={tone.limit} strokeWidth="2.4" /><Label x={x(1060)} y={38} size={13} tone={tone.limit}>1060</Label>
            <circle cx={x(1000)} cy="69" r="6" fill={tone.product} /><Label x={8} y={38} anchor="start" size={13}>measured</Label>
            <path d={`M${x(now)} 69V116`} stroke={tone.spec} strokeWidth="2" /><circle cx={x(now)} cy="69" r="7" fill={tone.spec} /><Label x={Math.min(width - 44, Math.max(44, x(now)))} y={132} size={13} tone={tone.spec}>{'now ' + now}</Label>
            {shown !== now && <><circle cx={x(shown)} cy="69" r="6" fill="none" stroke={tone.fail} strokeWidth="2.4" /><Label x={Math.max(48, x(shown))} y={108} size={13} tone={tone.fail}>{'clock ' + shown}</Label></>}
            <Label x={8} y={173} anchor="start" size={13} weight={500}>program</Label><Cell x={70} y={152} w={74} h={32} tone={right ? tone.pass : tone.fail} strong>{stale ? 'Stale' : 'Fresh'}</Cell><Label x={agreedX} y={agreedY + 21} anchor="start" size={13} weight={500}>agreed</Label><Cell x={agreedX + 62} y={agreedY} w={74} h={32} tone={tone.spec}>{wanted ? 'Stale' : 'Fresh'}</Cell>
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Clock and rule">
      <Slider name="Time now" value={now} min={1030} max={1090} step={1} format={value => value + ' s'} onChange={setNow} />
      <Segmented label="Stale when the age is" value={inclusive ? 'from' : 'above'} onChange={value => setInclusive(value === 'from')} options={[['above', '> 60 s'], ['from', '≥ 60 s']]} />
      <Segmented label="Measure age with" value={source} onChange={setSource} options={[['clock', 'Computer clock'], ['timer', 'Elapsed timer']]} />
      <ChipToggle label="Clock set back 30 s" checked={setBack} onChange={setSetBack} />
    </ControlGroup>
    <Result items={[['Real age', now - 1000 + ' s'], ['Age in the program', age + ' s'], ['Label', stale ? 'Stale' : 'Fresh']]}>
      {right ? age !== now - 1000 ? 'The label is still right, but the program already believes a wrong age.' : now === 1060 ? 'At exactly 60 s the reading is still fresh. One second more changes it.' : stale ? 'The reading is more than 60 s old, and the label says so.' : 'The reading is not older than 60 s.'
        : age !== now - 1000 ? 'The clock was set back, so an old reading looks new. A timer for elapsed time does not have this problem.' : 'The program uses ≥ and marks the reading one second too early.'}
    </Result>
  </Bench>;
}

export function TestFirst() {
  const [rule, setRule] = useState('fresh');
  const [chosen, setChosen] = useState([]);
  const results = labelResults(rule, chosen);
  const red = results.filter(result => !result.ok);
  const all = labelResults(rule, labelTests.map(({ id }) => id));
  return <Bench caption="One row for each test. The code line is what the program contains now.">
    <PlotStage formula={labelRules[rule].code} status={!results.length ? 'No tests yet' : red.length ? 'Red' : 'Green'} tone={!results.length ? 'warning' : red.length ? 'danger' : 'success'}>
      <Drawing height={166} maxWidth={560} label={results.map(result => `${result.name}: expected ${result.wanted}, got ${result.got}`).join('. ') || 'There are no tests yet.'}>
        {width => { const narrow = width < 340; const cell = narrow ? 68 : 76; const [wanted, got] = narrow ? [width - 134, width - 62] : [width * 0.5, width * 0.79]; return <>
          <Label x={wanted} y={18} size={13} weight={700}>expected</Label><Label x={got} y={18} size={13} weight={700}>got</Label>
          {labelTests.map((test, row) => { const result = results.find(({ id }) => id === test.id); const y = 30 + row * 45; return <g key={test.id}><Label x={8} y={y + 22} anchor="start" size={13} weight={600} tone={result ? c.ink : c.muted}>{narrow ? test.name.replace(' given', '') : test.name}</Label>{result ? <><Cell x={wanted - cell / 2} y={y} w={cell} h={34} tone={tone.spec}>{result.wanted}</Cell><Cell x={got - cell / 2} y={y} w={cell} h={34} tone={result.ok ? tone.pass : tone.fail} strong>{result.got}</Cell>{result.ok ? <Tick x={width - 17} y={y + 17} /> : <Cross x={width - 17} y={y + 17} size={5} />}</> : <path d={`M${wanted - cell / 2} ${y + 17}H${width - 8}`} stroke={c.axis} strokeDasharray="3 6" />}</g>; })}
        </>; }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Tests and code">
      {labelTests.map(test => <ChipToggle key={test.id} label={'Test: ' + test.name} checked={chosen.includes(test.id)} onChange={on => setChosen(toggled(chosen, test.id, on))} />)}
      <Select name="Code" value={rule} onChange={setRule} options={Object.entries(labelRules).map(([id, item]) => [id, item.code])} />
    </ControlGroup>
    <Result items={[['Tests', String(results.length)], ['Failing', String(red.length)], ['First failure', red.length ? `wanted ${red[0].wanted}, got ${red[0].got}` : 'none']]}>
      {!results.length ? 'Write a test first. Until then nobody can say what the code should do.'
        : red.length ? 'The test reaches the rule and reports the wrong label. This red shows what to change next.'
          : all.every(result => result.ok) ? results.length === 3 ? 'All three examples pass. Now the code can be tidied up while the tests stay green.' : 'Green. Add the remaining examples to protect them as well.'
            : 'Green, but only for the examples that you have written down. Which one is missing?'}
    </Result>
  </Bench>;
}

const checks = { shape: 'Depth is a number', known: 'Known depth and unit', exact: 'Exact list of fields' };

export function ContractCheck() {
  const [change, setChange] = useState('metres');
  const [active, setActive] = useState(['shape']);
  const { outcomes, stopped, shown, usable } = contractResult(change, active);
  const { reply } = providerReplies[change];
  const status = usable ? stopped ? 'Harmless, but blocked' : 'Safe' : stopped ? 'Stopped in time' : 'Fault goes live';
  return <Bench caption="The real water stands at 1200 mm in every case. The bar on the right shows what the unchanged dashboard draws.">
    <PlotStage formula={providerReplies[change].name.toLowerCase()} status={status} tone={usable !== stopped ? 'success' : 'danger'}>
      <Drawing height={236} maxWidth={600} label={`The provider sends ${JSON.stringify(reply)}. The dashboard shows ${shown}.`}>
        {width => <>
          <rect x="8" y="8" width={width < 340 ? 112 : 128} height="100" rx="7" fill={c.surface} stroke={tone.product} strokeWidth="1.8" /><Label x={18} y={27} anchor="start" size={13} weight={700} halo="none">reply</Label>{Object.entries(reply).map(([key, value], index) => <Label key={key} x={18} y={49 + index * 20} anchor="start" size={13} mono weight={500} halo="none">{key + ': ' + value}</Label>)}
          <Arrow x1={(width < 340 ? 112 : 128) + 12} y1={58} x2={width - 116} y2={58} color={stopped ? c.muted : tone.product} dashed={stopped ? '4 5' : undefined} />{stopped && <Cross x={width < 340 ? (width + 6) / 2 : (width + 18) / 2} y={58} size={8} />}
          <Label x={width - 60} y={20} size={13} weight={700}>dashboard</Label><rect x={width - 112} y="28" width="30" height="80" fill={c.surface} stroke={c.axis} strokeWidth="1.6" />{typeof reply.depth === 'number' && <rect x={width - 111} y={107 - reply.depth / 20} width="28" height={Math.max(1.5, reply.depth / 20)} fill={usable ? tone.pass : tone.fail} fillOpacity=".55" />}<Label x={width - 74} y={74} anchor="start" size={13} tone={usable ? tone.pass : tone.fail}>{shown}</Label>
          <path d={`M8 124H${width - 8}`} stroke={c.line} />{Object.entries(checks).map(([id, name], row) => { const y = 148 + row * 32; const on = active.includes(id); return <g key={id}><Label x={8} y={y + 5} anchor="start" size={13} weight={600} tone={on ? c.ink : c.muted}>{name}</Label>{on ? outcomes[id] ? <><Tick x={width - 66} y={y} /><Label x={width - 52} y={y + 5} anchor="start" size={13} tone={tone.pass}>passes</Label></> : <><Cross x={width - 66} y={y} /><Label x={width - 52} y={y + 5} anchor="start" size={13} tone={tone.fail}>stops</Label></> : <Label x={width - 72} y={y + 5} anchor="start" size={13} weight={500} tone={c.muted}>not used</Label>}</g>; })}
        </>}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Provider and checks">
      <Select name="Change in the provider" value={change} onChange={setChange} options={Object.entries(providerReplies).map(([id, item]) => [id, item.name])} />
      {Object.entries(checks).map(([id, name]) => <ChipToggle key={id} label={name} checked={active.includes(id)} onChange={on => setActive(toggled(active, id, on))} />)}
    </ControlGroup>
    <Result items={[['Real depth', '1200 mm'], ['Dashboard shows', shown], ['Release', stopped ? 'stopped' : 'goes ahead']]}>
      {!usable ? stopped ? 'The dashboard cannot use this reply, and a check stops the release.' : active.includes('shape') ? 'The value is still a number, so the check of the shape passes. The wrong depth reaches the operator.' : reply.depth === undefined ? 'No active check notices the change. The operator sees no depth at all.' : 'No active check notices the change. The wrong depth reaches the operator.'
        : stopped ? 'The dashboard ignores the extra field and works. The exact list blocks a change that harms nobody.' : 'The dashboard shows the real depth, and the release goes ahead.'}
    </Result>
  </Bench>;
}
