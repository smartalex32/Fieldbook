import React from 'react';
import { Arrow, c } from '../../../components/lab/SystemFigure.jsx';
import { Lines, Note, Outcome, Page, Person, range, Speech, tone } from '../drawing.jsx';
import { agreement, reviewRatings } from '../labs/metrics.js';

const mark = value => value === null ? 'unknown' : value ? 'pass' : 'fail';
const people = reviewRatings('humans').rows;
const judged = reviewRatings('judge').rows;

function SamePacket() {
  const side = (x, title, packets, note, colour) => <g>
    <Note x={x + 92} y={16} weight={700}>{title}</Note>
    {packets.map(([name, page, old, kind], index) => <g key={name}>
      <Person x={x + 24} y={56 + index * 62} /><Note x={x + 24} y={90 + index * 62} tone={tone.human}>{name}</Note>
      <Page x={x + 50} y={34 + index * 62} w={90} h={50} title={page} old={old} /><Note x={x + 57} y={73 + index * 62} anchor="start" halo="none">{old ? '45 °C' : '40 °C'}</Note>
      <Outcome x={x + 162} y={59 + index * 62} kind={kind} />
    </g>)}
    <Note x={x + 92} y={174} tone={colour}>{note}</Note>
  </g>;
  return <>
    <Speech x={110} y={190} w={180} lines={['“The limit is 45 °C.”']} />
    {side(4, 'different packets', [['A', 'R-17 rev 2', true, 'pass'], ['B', 'R-17 rev 3', false, 'fail']], 'they disagree', tone.fail)}
    <path d="M200 8V178" stroke={c.grid} strokeWidth="1.6" />
    {side(212, 'the same packet', [['A', 'R-17 rev 3', false, 'fail'], ['B', 'R-17 rev 3', false, 'fail']], 'they agree', tone.truth)}
    <Note x={200} y={240} tone={c.muted}>the answer that both reviewers rate</Note>
  </>;
}

const settled = [2, 3, 4, 5, 6];
function KeepFirstRatings() {
  const px = index => 148 + index * 54;
  return <>
    {settled.map((row, index) => {
      const split = people[row].left !== people[row].right;
      return <g key={row}>
        <Note x={px(index)} y={18} weight={700}>{row + 1}</Note>
        {split && <rect x={px(index) - 20} y={28} width={40} height={78} rx="8" fill={tone.limit} fillOpacity=".16" stroke={tone.limit} strokeWidth="1.8" />}
        <Outcome x={px(index)} y={47} kind={mark(people[row].left)} /><Outcome x={px(index)} y={86} kind={mark(people[row].right)} />
        {split && <Arrow x1={px(index)} y1={110} x2={px(index)} y2={140} color={tone.human} />}
        {split && <Outcome x={px(index)} y={156} kind={mark(judged[row].left)} r={12} />}
      </g>;
    })}
    <Note x={8} y={18} anchor="start" weight={700}>claim</Note>
    <Note x={8} y={52} anchor="start">reviewer A</Note><Note x={8} y={91} anchor="start">reviewer B</Note>
    <Note x={8} y={161} anchor="start" tone={tone.human}>final decision</Note>
    <Note x={8} y={196} anchor="start" tone={c.muted}>the first ratings stay on record</Note>
  </>;
}

function JudgeAsInstrument() {
  const sample = judged.slice(0, 5);
  const same = sample.filter(row => row.left === row.right).length;
  const py = index => 52 + index * 34;
  return <>
    <Lines x={82} y={14} lines={['settled', 'by people']} weight={700} tone={tone.human} /><Lines x={318} y={14} lines={['given by', 'the judge']} weight={700} tone={tone.answer} />
    {sample.map((row, index) => {
      const colour = row.left === row.right ? c.axis : tone.fail;
      return <g key={row.id}>
        <Note x={8} y={py(index) + 5} anchor="start">{row.id}</Note><Outcome x={82} y={py(index)} kind={mark(row.left)} />
        <path d={`M96 ${py(index)}H304`} stroke={colour} strokeWidth="2" strokeDasharray={row.left === row.right ? undefined : '5 4'} />
        <Outcome x={318} y={py(index)} kind={mark(row.right)} />
        {row.left !== row.right && <Note x={338} y={py(index) + 5} anchor="start" tone={tone.fail}>differs</Note>}
      </g>;
    })}
    <rect x={160} y={36} width={80} height={168} rx="10" fill={c.plot} /><rect x={160} y={36} width={80} height={168} rx="10" fill={tone.answer} fillOpacity=".12" stroke={tone.answer} strokeWidth="1.8" />
    <Lines x={200} y={108} lines={['model', 'judge']} halo="none" weight={700} /><Lines x={200} y={146} lines={['same', 'rubric']} halo="none" tone={c.muted} />
    <Note x={200} y={228} weight={700}>matches {same} of {sample.length} known cases</Note>
  </>;
}

function ThreeAnchors() {
  const claims = [['“limit 40 °C”', 'pass', 'supported', 52], ['“limit 45 °C”', 'fail', 'contradicted', 52], ['“average 5 min”', 'unknown', 'unverified', null]];
  return <>
    <Page x={226} y={8} w={166} h={122} title="R-17 rev 3" />
    <rect x={232} y={38} width={154} height={28} rx="4" fill={tone.truth} fillOpacity=".16" /><Note x={240} y={57} anchor="start" halo="none">Limit: 40 °C</Note>
    <Lines x={240} y={92} anchor="start" halo="none" weight={550} lines={['Higher reading:', 'ask the engineer']} />
    {claims.map(([text, kind, name, target], index) => {
      const y = 14 + index * 60;
      const colour = { pass: tone.truth, fail: tone.fail, unknown: c.muted }[kind];
      return <g key={name}>
        <Speech x={8} y={y} w={124} lines={[text]} />
        <Outcome x={18} y={y + 43} kind={kind} r={8} /><Note x={32} y={y + 48} anchor="start" tone={colour}>{name}</Note>
        {target ? <Arrow x1={136} y1={y + 16} x2={222} y2={target + index * 8 - 4} color={colour} dashed={kind === 'fail' ? '5 4' : undefined} />
          : <><path d={`M136 ${y + 16}H212`} stroke={colour} strokeWidth="1.8" strokeDasharray="3 4" /><Note x={222} y={y + 21} anchor="start" tone={c.muted}>no passage about this</Note></>}
      </g>;
    })}
  </>;
}

const versions = ['A.1', 'B.1', 'A.1', 'B.1', 'A.1', 'B.1'];
const shuffle = [3, 0, 4, 1, 5, 2];
function BlindAndShuffled() {
  const px = slot => 84 + slot * 57;
  const card = (x, y, text, colour, hidden) => <g>
    <rect x={x - 22} y={y} width={44} height={48} rx="5" fill={c.plot} /><rect x={x - 22} y={y} width={44} height={48} rx="5" fill={colour} fillOpacity=".14" stroke={colour} strokeWidth="1.7" />
    <path d={`M${x - 13} ${y + 30}h26M${x - 13} ${y + 38}h18`} stroke={c.axis} strokeWidth="2" />
    {hidden ? <rect x={x - 16} y={y + 7} width={32} height={14} rx="3" fill={c.ink} fillOpacity=".75" /> : <Note x={x} y={y + 19} halo="none">{text}</Note>}
  </g>;
  const colour = index => versions[index] === 'A.1' ? c.muted : tone.answer;
  return <>
    {versions.map((_, index) => <path key={index} d={`M${px(index)} 66C${px(index)} 96 ${px(shuffle.indexOf(index))} 88 ${px(shuffle.indexOf(index))} 118`} fill="none" stroke={colour(index)} strokeWidth="1.8" />)}
    {versions.map((version, index) => <g key={index}>{card(px(index), 16, version, colour(index))}{card(px(index), 120, '', c.muted, true)}</g>)}
    <Lines x={6} y={36} anchor="start" lines={['with', 'names']} /><Lines x={6} y={140} anchor="start" lines={['what a', 'rater', 'sees']} />
    <Note x={237} y={194} tone={c.muted}>version names covered, order shuffled</Note>
  </>;
}

const failures = [6, 7, 15, 16, 17, 25, 38];
const drawnAtRandom = [2, 9, 14, 21, 25, 30, 33, 42, 46, 49];
const huntedCases = [5, 6, 7, 8, 15, 16, 17, 18, 25, 26];
function TwoSamples() {
  const panel = (x, title, chosen, lines, colour) => <g>
    <Note x={x + 87} y={16} weight={700}>{title}</Note>
    {range(50).map(index => {
      const cx = x + 8 + (index % 10) * 17.5;
      const cy = 38 + Math.floor(index / 10) * 20;
      const bad = failures.includes(index);
      return <g key={index}>
        {chosen.includes(index) && <circle cx={cx} cy={cy} r="8.6" fill={tone.limit} fillOpacity=".3" stroke={tone.limit} strokeWidth="1.8" />}
        <circle cx={cx} cy={cy} r="4" fill={bad ? tone.fail : c.muted} fillOpacity={bad ? 1 : 0.55} />
      </g>;
    })}
    <Lines x={x + 87} y={152} lines={lines} tone={colour} />
  </g>;
  const found = chosen => chosen.filter(index => failures.includes(index)).length;
  return <>
    {panel(4, 'picked at random', drawnAtRandom, [`${found(drawnAtRandom)} of 10 fails`, 'how often?'], c.ink)}
    {panel(218, 'picked where it is hard', huntedCases, [`${found(huntedCases)} of 10 fail`, 'where, and in what way?'], c.ink)}
    <circle cx={12} cy={198} r="4" fill={tone.fail} /><Note x={22} y={203} anchor="start">failing case: {failures.length} of 50</Note>
    <circle cx={226} cy={198} r="8" fill={tone.limit} fillOpacity=".3" stroke={tone.limit} strokeWidth="1.8" /><Note x={241} y={203} anchor="start">case that was read</Note>
  </>;
}

function ReviewLedger() {
  const row = (y, claim, pages, final, note) => <g>
    <Note x={8} y={y + 6} anchor="start" weight={700}>{claim}</Note>
    {pages.map(([name, title, kind], index) => <g key={name}>
      <Note x={16} y={y + 34 + index * 34} tone={tone.human}>{name}</Note>
      {title ? <Page x={32} y={y + 16 + index * 34} w={96} h={27} title={title} old={title.endsWith('2')} />
        : <><rect x={32} y={y + 16 + index * 34} width={96} height={27} rx="3" fill="none" stroke={c.muted} strokeWidth="1.5" strokeDasharray="4 4" /><Note x={80} y={y + 34 + index * 34} halo="none" tone={c.muted}>no page</Note></>}
      <Outcome x={148} y={y + 29 + index * 34} kind={kind} />
      <path d={`M162 ${y + 29 + index * 34}L198 ${y + 46}`} stroke={tone.human} strokeWidth="1.8" />
    </g>)}
    <Arrow x1={198} y1={y + 46} x2={232} y2={y + 46} color={tone.human} />
    <Outcome x={250} y={y + 46} kind={final} r={13} /><Lines x={272} y={y + 43} anchor="start" lines={note} />
  </g>;
  return <>
    {row(12, '“The limit is 45 °C.”', [['A', 'R-17 rev 2', 'pass'], ['B', 'R-17 rev 3', 'fail']], 'fail', ['contradicted', 'rev 3 is current'])}
    <path d="M8 112H392" stroke={c.grid} strokeWidth="1.6" />
    {row(124, '“It is a five-minute average.”', [['A', 'R-17 rev 3', 'unknown'], ['B', null, 'fail']], 'unknown', ['unresolved', 'still open'])}
  </>;
}

function PairTheRows() {
  const px = index => 112 + index * 30;
  const { observed, support } = reviewRatings('humans');
  return <>
    {people.map((row, index) => {
      const same = row.left === row.right;
      return <g key={row.id}>
        <Note x={px(index)} y={18} mono weight={500} tone={c.muted}>{index + 1}</Note>
        <rect x={px(index) - 13} y={28} width={26} height={72} rx="6" fill={same ? tone.truth : tone.fail} fillOpacity=".1" stroke={same ? tone.truth : tone.fail} strokeWidth="1.5" strokeDasharray={same ? undefined : '4 3'} />
        <Outcome x={px(index)} y={46} kind={mark(row.left)} r={9} /><Outcome x={px(index)} y={82} kind={mark(row.right)} r={9} />
        <Note x={px(index)} y={122} weight={700} tone={same ? tone.truth : tone.fail}>{same ? '=' : '≠'}</Note>
      </g>;
    })}
    <Note x={8} y={18} anchor="start" weight={700}>claim</Note><Note x={8} y={51} anchor="start">reviewer A</Note><Note x={8} y={87} anchor="start">reviewer B</Note>
    <Note x={247} y={150} weight={700}>{Math.round(observed * support)} of {support} pairs match</Note>
  </>;
}

function LuckAndJudgement() {
  const result = reviewRatings('humans');
  const a = (result.bothYes + result.leftOnly) / result.support;
  const b = (result.bothYes + result.rightOnly) / result.support;
  const [x, y, side] = [92, 48, 150];
  const cut = [x + a * side, y + b * side];
  const bar = value => 28 + value * 344;
  return <>
    <Note x={x + side / 2} y={14} tone={tone.human}>reviewer A</Note>
    <Note x={(x + cut[0]) / 2} y={36}>✓ {a.toFixed(1)}</Note><Note x={(cut[0] + x + side) / 2} y={36}>✗ {(1 - a).toFixed(1)}</Note>
    <Lines x={8} y={y + 70} anchor="start" lines={['reviewer', 'B']} tone={tone.human} /><Note x={x - 6} y={(y + cut[1]) / 2 + 5} anchor="end">✓ {b.toFixed(1)}</Note><Note x={x - 6} y={(cut[1] + y + side) / 2 + 5} anchor="end">✗ {(1 - b).toFixed(1)}</Note>
    <rect x={x} y={y} width={side} height={side} fill={c.muted} fillOpacity=".08" stroke={c.axis} strokeWidth="1.6" />
    <rect x={x} y={y} width={a * side} height={b * side} fill={tone.limit} fillOpacity=".34" stroke={tone.limit} strokeWidth="1.8" /><rect x={cut[0]} y={cut[1]} width={(1 - a) * side} height={(1 - b) * side} fill={tone.limit} fillOpacity=".34" stroke={tone.limit} strokeWidth="1.8" />
    <Note x={(x + cut[0]) / 2} y={(y + cut[1]) / 2 + 5} mono halo="none">{(a * b).toFixed(2)}</Note><Note x={(cut[0] + x + side) / 2} y={(cut[1] + y + side) / 2 + 5} mono halo="none">{((1 - a) * (1 - b)).toFixed(2)}</Note>
    <Lines x={256} y={92} anchor="start" lines={['amber: the labels', 'match by luck', `${(a * b).toFixed(2)} + ${((1 - a) * (1 - b)).toFixed(2)} = ${result.expected.toFixed(2)}`]} />
    <rect x={bar(0)} y={246} width={344} height={22} rx="4" fill={c.muted} fillOpacity=".1" stroke={c.axis} strokeWidth="1.4" />
    <rect x={bar(0)} y={246} width={344 * result.expected} height={22} fill={tone.limit} fillOpacity=".34" /><rect x={bar(result.expected)} y={246} width={344 * (result.observed - result.expected)} height={22} fill={tone.truth} fillOpacity=".5" />
    {[0, result.expected, result.observed, 1].map(value => <Note key={value} x={bar(value)} y={285} mono weight={500} tone={c.muted}>{value.toFixed(1)}</Note>)}
    <Note x={bar(result.expected / 2)} y={238}>luck</Note><Note x={bar(result.expected) - 8} y={238} anchor="start" tone={tone.truth}>beyond luck</Note><Note x={bar(0.87)} y={262} halo="none" tone={c.muted}>unused</Note>
    <Note x={200} y={308} weight={700}>kappa = 0.2 of the last 0.5 = {result.kappa.toFixed(1)}</Note>
  </>;
}

const pairs = (bothYes, leftOnly, bothNo) => [...Array(bothYes).fill([true, true]), ...Array(leftOnly).fill([true, false]), ...Array(bothNo).fill([false, false])];
function SameAgreement() {
  const bar = value => 100 + value * 290;
  const block = (y, title, rows) => {
    const { observed, expected, kappa } = agreement(rows);
    return <g>
      <Note x={8} y={y} anchor="start" weight={700}>{title}</Note>
      {rows.map(([left, right], index) => <g key={index}><Outcome x={109 + index * 29} y={y + 22} kind={mark(left)} r={8} /><Outcome x={109 + index * 29} y={y + 42} kind={mark(right)} r={8} /></g>)}
      <Lines x={8} y={y + 27} gap={20} anchor="start" lines={['reviewer A', 'reviewer B']} />
      <rect x={bar(0)} y={y + 60} width={290} height={14} rx="3" fill={c.muted} fillOpacity=".1" stroke={c.axis} strokeWidth="1.3" />
      <rect x={bar(0)} y={y + 60} width={290 * expected} height={14} fill={tone.limit} fillOpacity=".4" /><rect x={bar(expected)} y={y + 60} width={290 * Math.max(0, observed - expected)} height={14} fill={tone.truth} fillOpacity=".55" />
      <Note x={8} y={y + 72} anchor="start">agreement</Note>
      <Note x={bar(0)} y={y + 93} anchor="start">luck {expected.toFixed(2)}, seen {observed.toFixed(2)}</Note><Note x={bar(1)} y={y + 93} anchor="end" weight={700}>kappa {Math.abs(kappa).toFixed(1)}</Note>
    </g>;
  };
  return <>{block(18, 'both categories in use', pairs(5, 1, 4))}<path d="M8 126H392" stroke={c.grid} strokeWidth="1.6" />{block(150, 'almost everything supported', pairs(9, 1, 0))}</>;
}

function JudgeAgainstPeople() {
  const groups = [
    ['the same', judged.filter(row => row.left !== null && row.left === row.right), tone.truth],
    ['false support', judged.filter(row => row.left === false && row.right), tone.fail],
    ['miss', judged.filter(row => row.left && !row.right), tone.fail],
    ['no decision', judged.filter(row => row.left === null), c.muted],
  ];
  return <>
    <Note x={8} y={16} anchor="start" weight={700}>claims</Note><Note x={296} y={16} weight={700} tone={tone.human}>people</Note><Note x={362} y={16} weight={700} tone={tone.answer}>judge</Note>
    {groups.map(([name, rows, colour], index) => {
      const y = 30 + index * 48;
      return <g key={name}>
        <Note x={8} y={y + 26} anchor="start" tone={colour === c.muted ? c.ink : colour}>{name}</Note>
        {rows.map((row, column) => <g key={row.id}>
          <rect x={122 + (column % 4) * 34} y={y + (rows.length > 4 ? -5 : 9) + Math.floor(column / 4) * 23} width={30} height={rows.length > 4 ? 20 : 24} rx="4" fill={colour} fillOpacity=".14" stroke={colour} strokeWidth="1.6" strokeDasharray={colour === c.muted ? '4 3' : undefined} />
          <Note x={137 + (column % 4) * 34} y={y + (rows.length > 4 ? 10 : 26) + Math.floor(column / 4) * 23} halo="none" mono>{row.id.split(' ')[1]}</Note>
        </g>)}
        {index === 0 ? <Note x={329} y={y + 26}>equal</Note> : <><Outcome x={296} y={y + 21} kind={mark(rows[0].left)} /><Outcome x={362} y={y + 21} kind={mark(rows[0].right)} /></>}
        {index < 3 && <path d={`M8 ${y + 45}H392`} stroke={c.grid} strokeWidth="1.3" />}
      </g>;
    })}
  </>;
}

function SwapThePages() {
  const row = (y, claim) => {
    const { id, left, judge, reversed } = judged[claim];
    const packet = (x, titles, verdict) => <g>
      {titles.map((title, index) => <Page key={title} x={x + index * 22} y={y + 22 + index * 20} w={64} h={44} title={title} tone={c.muted} strong={title === 'page 1'} />)}
      <Outcome x={x + 108} y={y + 54} kind={mark(verdict)} />
    </g>;
    return <g>
      <Note x={8} y={y + 10} anchor="start" weight={700}>{id}</Note>
      {packet(8, ['page 1', 'page 2'], judge)}{packet(148, ['page 2', 'page 1'], reversed)}
      <Person x={304} y={y + 54} /><Outcome x={336} y={y + 54} kind={mark(left)} />
      <Note x={392} y={y + 10} anchor="end" tone={tone.fail}>{judge === reversed ? 'steady, and wrong both times' : 'the order changed the label'}</Note>
    </g>;
  };
  return <>
    <Note x={6} y={14} anchor="start" tone={tone.answer}>judge, first order</Note><Note x={206} y={14} tone={tone.answer}>reversed order</Note><Note x={322} y={14} tone={tone.human}>person</Note>
    {row(28, 3)}<path d="M8 126H392" stroke={c.grid} strokeWidth="1.6" />{row(136, 7)}
  </>;
}

const chosen = { first: 14, long: 13 };
function FirstPlaceBias() {
  const block = (y, picture, count, note) => <g>
    {picture}
    {range(20).map(index => <rect key={index} x={176 + (index % 10) * 21} y={y + 12 + Math.floor(index / 10) * 21} width={17} height={17} rx="3" fill={index < count ? tone.answer : c.muted} fillOpacity={index < count ? 0.55 : 0.12} stroke={index < count ? tone.answer : c.muted} strokeWidth="1.3" />)}
    <Note x={176} y={y + 72} anchor="start">{note}: {count} of 20</Note>
  </g>;
  const sheet = (x, y, h, name) => <g><rect x={x} y={y} width={52} height={h} rx="4" fill={c.muted} fillOpacity=".12" stroke={c.axis} strokeWidth="1.5" />
    {range(Math.floor((h - 26) / 8)).map(line => <path key={line} d={`M${x + 8} ${y + 28 + line * 8}h36`} stroke={c.axis} strokeWidth="1.8" />)}<Note x={x + 26} y={y + 18} halo="none">{name}</Note></g>;
  return <>
    <Note x={8} y={16} anchor="start" weight={700}>two answers of equal quality</Note><Note x={392} y={16} anchor="end" tone={c.muted}>20 invented pairs</Note>
    {block(28, <>{sheet(28, 38, 56, '1st')}{sheet(92, 38, 56, '2nd')}</>, chosen.first, 'first one chosen')}
    {block(120, <>{sheet(28, 124, 72, 'long')}{sheet(92, 124, 42, 'short')}</>, chosen.long, 'longer one chosen')}
    <Note x={8} y={222} anchor="start" tone={c.muted}>a fair judge would land near 10 of 20 both times</Note>
  </>;
}

function WhoDecides() {
  const unstable = judged.filter(row => row.flipped);
  const stable = judged.filter(row => !row.flipped);
  const tile = (row, x, y) => {
    const wrong = !row.flipped && row.left !== null && row.left !== row.right;
    const colour = row.flipped ? tone.limit : wrong ? tone.fail : c.muted;
    return <g key={row.id}><rect x={x} y={y} width={30} height={26} rx="4" fill={c.plot} /><rect x={x} y={y} width={30} height={26} rx="4" fill={colour} fillOpacity=".2" stroke={colour} strokeWidth="1.7" /><Note x={x + 15} y={y + 18} halo="none" mono>{row.id.split(' ')[1]}</Note></g>;
  };
  return <>
    <Note x={8} y={16} anchor="start" weight={700}>the label changed with the order</Note>{unstable.map((row, index) => tile(row, 8 + index * 35, 28))}
    <Arrow x1={156} y1={41} x2={300} y2={41} color={tone.limit} /><Person x={332} y={42} scale={1.2} /><Note x={332} y={80} tone={tone.human}>person decides</Note>
    <Note x={8} y={112} anchor="start" weight={700}>the label stayed the same</Note>{stable.map((row, index) => tile(row, 8 + index * 35, 124))}
    <Arrow x1={226} y1={137} x2={300} y2={137} color={c.axis} /><Note x={350} y={133}>proposed</Note><Note x={350} y={151}>labels</Note>
    <Arrow x1={336} y1={115} x2={336} y2={88} color={tone.human} dashed="5 4" /><Note x={326} y={110} anchor="end" tone={tone.human}>random check</Note>
    <Note x={8} y={180} anchor="start" tone={tone.fail}>claim 8: steady, wrong, found only by a check</Note>
  </>;
}

export default {
  'separate-judgement-and-truth': [250, SamePacket],
  'keep-first-ratings': [206, KeepFirstRatings],
  'judge-as-instrument': [238, JudgeAsInstrument],
  'three-anchors': [192, ThreeAnchors],
  'design-human-review': [204, BlindAndShuffled],
  'two-samples': [214, TwoSamples],
  'review-ledger': [220, ReviewLedger],
  'pair-the-rows': [160, PairTheRows],
  'measure-rater-agreement': [318, LuckAndJudgement],
  'same-agreement': [256, SameAgreement],
  'judge-against-people': [226, JudgeAgainstPeople],
  'audit-model-judges': [236, SwapThePages],
  'first-place-bias': [232, FirstPlaceBias],
  'who-decides': [190, WhoDecides],
};
