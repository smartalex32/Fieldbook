import React, { useMemo, useState } from 'react';
import { formatBytecode } from '../calx/bytecode.js';
import { tokenCategory } from '../calx/lexer.js';
import { nodeText, small, tone, treeData, Arrow, c, Cross, Label, Mark, Note, Path, Slot } from '../figures/parts.jsx';
import { chips, column, flowGraph, program as code, sourceText, titled, tree } from './drawings.jsx';
import { CompilerLab, plainError, Segmented, Select, useSteps } from './LabParts.jsx';
import { arithmetic, inferencePrograms, inferenceSteps, stageNames, stagesOf } from './models.js';
import { presets } from '../calx/presets.js';

const minus = value => String(value).replace('-', '−');
const smallest = -2147483648;
const largest = 2147483647;

/** Number line between two whole numbers, with the exact result and the kept one. */
const closeUp = ({ exact, text, value, rounded }) => w => {
  const [low, high] = Number.isInteger(exact) ? [exact - 1, exact + 1] : [Math.floor(exact), Math.ceil(exact)];
  const x = v => 60 + (v - low) * (w - 120) / (high - low);
  const cut = !Number.isInteger(exact);
  const name = cut ? `${rounded ? '≈' : 'exact'} ${minus(text)}` : 'exact and kept';
  const half = name.length * 4 + 8;
  return { h: 126, el: <>
    <path d={`M10 70H${w - 10}`} stroke={c.axis} strokeWidth="2" />
    {[low, ...(cut ? [] : [exact]), high].map(v => <g key={v}><path d={`M${x(v)} 62V78`} stroke={c.axis} strokeWidth="2" /><Label x={x(v)} y={cut || v === exact ? 98 : 98} size={13} mono tone={v === value ? tone.good : c.muted}>{String(Math.abs(v)).length > 7 && v !== value ? '' : minus(v)}</Label></g>)}
    <circle cx={x(exact)} cy={70} r="6" fill={c.plot} stroke={tone.a} strokeWidth="3" />
    <Mark x={Math.max(half, Math.min(w - half, x(exact)))} y={cut ? 30 : 50} color={tone.a}>{name}</Mark>
    {cut && <>{Math.abs(x(exact) - x(value)) > 14 && <Path points={[[x(exact), 62], [x(exact), 44], [x(value), 44], [x(value), 60]]} color={tone.good} width={2.6} />}<circle cx={x(value)} cy={70} r="6" fill={tone.good} /></>}
    <Note x={w / 2} y={120}>{cut ? 'fraction dropped, towards zero' : 'the result fits, so nothing changes'}</Note>
  </> };
};
/** The whole range of an int as a band, with a result that falls outside it. */
const wholeRange = ({ exact, text, value }) => w => {
  const [left, right] = [w * 0.2, w * 0.8];
  const x = v => v === null ? 0 : v > largest ? w - 22 : v < smallest ? 22 : (left + right) / 2 + Math.sign(v) * Math.log2(1 + Math.abs(v)) / 31 * (right - left) / 2;
  const over = exact > largest;
  return { h: 150, el: <>
    <path d={`M6 70H${left}M${right} 70H${w - 6}`} stroke={c.axis} strokeWidth="2" strokeDasharray="3 4" />
    <rect x={left} y="60" width={right - left} height="20" rx="3" fill={tone.a} fillOpacity=".18" stroke={tone.a} strokeWidth="1.8" />
    <Mark x={(left + right) / 2} y={74.5}>int</Mark>
    <Note x={left} y={98} anchor="middle">smallest</Note><Note x={right} y={98} anchor="middle">largest</Note>
    <circle cx={x(exact)} cy={70} r="6" fill={c.plot} stroke={tone.bad} strokeWidth="3" />
    <Mark x={over ? w - 6 : 6} y={20} anchor={over ? 'end' : 'start'} color={tone.bad}>{`exact ${minus(text)}`}</Mark>
    {value === null ? <Cross x={x(exact)} y={42} /> : <><Path points={[[x(exact), 62], [x(exact), 40], [x(value), 40], [x(value), 58]]} color={tone.good} width={2.6} /><circle cx={x(value)} cy={70} r="6" fill={tone.good} /></>}
    <Mark x={w / 2} y={128} color={value === null ? tone.bad : tone.good}>{value === null ? 'trap: no result' : `kept ${minus(value)}`}</Mark>
  </> };
};
const noResult = w => ({ h: 90, el: <><Slot x={w / 2 - 70} y={18} w={140} h={34} tone={tone.bad} strong mono={false}>trap: no result</Slot><Note x={w / 2} y={78}>any number times 0 gives 0</Note></> });

const operands = [smallest, -7, -1, 0, 1, 2, 3, 7, 65536, largest].map(value => [String(value), minus(value)]);
export function ArithmeticLab({ initialLeft = largest, initialOperator = '+', initialRight = 1 }) {
  const [left, setLeft] = useState(String(initialLeft));
  const [op, setOp] = useState(initialOperator);
  const [right, setRight] = useState(String(initialRight));
  const sum = arithmetic(op, Number(left), Number(right));
  const { exact, text, value, reason, wrapped, cut, rounded } = sum;
  const line = `${minus(left)} ${{ '*': '×', '/': '÷', '-': '−' }[op] ?? op} ${minus(right)}`;
  const outcome = reason ? 'The program stops with a trap.' : wrapped ? `It goes round by whole turns of 2³² until it fits, so Calx returns ${minus(value)}.` : cut ? `Calx drops the fraction and returns ${minus(value)}.` : `Calx returns ${minus(value)}.`;
  const exactText = minus(text);
  return <CompilerLab title={line} status={reason ? 'trap' : wrapped ? 'wraps round' : cut ? 'cut to a whole number' : 'exact'} tone={reason ? 'rose' : 'primary'}
    label={`Number line for ${line}. ${outcome}`}
    picture={column([exact === null ? noResult : wrapped || reason ? wholeRange(sum) : closeUp(sum)])}
    said={`${exact === null ? 'There is no exact result.' : `The exact result is ${rounded ? 'about ' : ''}${exactText}.`} ${outcome}`}
    legend={exact === null ? [['No result', tone.bad]] : [[wrapped || reason ? 'Exact result, outside the range of an int' : 'Exact result', wrapped || reason ? tone.bad : tone.a, 'open'], ...(reason ? [] : [['What Calx keeps', tone.good, 'dot']])]}
    metrics={[['Exact result', `${rounded ? '≈ ' : ''}${exactText}`], ['Calx result', reason ? 'trap' : minus(value)]]}
    caption="Calx is the small language of this course. Its rule for every operation covers the awkward inputs too.">
    <Select name="First number" value={left} options={operands} onChange={setLeft} />
    <Segmented label="Operation" value={op} options={[['+', '+'], ['-', '−'], ['*', '×'], ['/', '÷']]} onChange={setOp} />
    <Select name="Second number" value={right} options={operands} onChange={setRight} />
  </CompilerLab>;
}

const stagePrograms = { 'const-fold': 'Small program', 'sum-loop': 'Sum loop, n = 5', 'type-err': 'Type error' };
const stageInputs = { 'sum-loop': { n: 5 } };
/** Row of stages. Later ones are dashed, and a failed one is crossed out. */
const strip = (stage, stoppedAt) => w => {
  const gap = (w - 36) / (stageNames.length - 1);
  return { h: 34, el: <>{stageNames.map((name, k) => { const x = 18 + k * gap; const bad = k === stoppedAt; const off = stoppedAt !== null && k > stoppedAt; return <g key={name}>
    {k < stageNames.length - 1 && <Arrow x1={x + 13} y1={17} x2={x + gap - 13} y2={17} color={off || bad ? tone.rest : c.axis} />}
    <Slot x={x - 12} y={4} w={24} h={26} tone={bad ? tone.bad : off ? tone.rest : k === stage ? tone.good : tone.a} strong={k === stage} dash={off || k > stage}>{k}</Slot>
  </g>; })}</> };
};
export function StagesLab({ initialStage = 1, initialPreset = 'const-fold' }) {
  const [preset, setPreset] = useState(initialPreset);
  const { at, setIndex } = useSteps(initialStage);
  const { source } = presets[preset];
  const built = useMemo(() => stagesOf(source, stageInputs[preset] ?? {}), [source, preset]);
  const { front, stoppedAt, module, optimised, compiled, run } = built;
  const followed = preset === 'const-fold';
  const tokens = front.tokens.filter(({ kind }) => kind !== 'eof');
  const main = compiled?.functions[compiled.main];
  const count = fn => fn.functions.reduce((sum, { blocks }) => sum + blocks.reduce((n, { instrs }) => n + instrs.length + 1, 0), 0);
  const messages = [
    `The source text is ${source.length} characters long. Nothing has a meaning yet.`,
    `The lexer cut the text into ${tokens.length} tokens and dropped the spaces.`,
    'The parser arranged the tokens in a tree. The tree shows what belongs to what.',
    front.ok ? 'The checker looked up every name and gave every value a type.' : `The checker stops here. ${plainError(front.errors[0])}`,
    module && `The tree became ${count(module)} plain instructions.${followed ? ' dead is still worked out.' : ''}`,
    optimised && `Now ${count(optimised)} instruction${count(optimised) > 1 ? 's are' : ' is'} left.${followed ? ' Nothing reads dead, so it has gone.' : ''}`,
    main && `${main.code.length} bytecode instructions for the machine in this course.`,
    run && `Running the bytecode returns ${run.result}.`,
  ];
  const steps = messages.slice(0, stoppedAt === null ? undefined : stoppedAt + 1).map(message => ({ message }));
  const index = at(steps);
  const deadLine = followed ? 2 : -1;
  const mark = text => followed && /dead/.test(text) ? tone.hold : undefined;
  const typed = new Map((front.checked?.walk ?? []).map(({ node, type }) => [node, type]));
  const inDead = node => followed && node.line === deadLine;
  const styled = types => node => ({ ...(types && ['int', 'bool', 'error'].includes(typed.get(node)) ? { v: `${nodeText(node)} : ${typed.get(node) === 'error' ? '! error' : typed.get(node)}` } : {}), ...(typed.get(node) === 'error' && types ? { tone: tone.bad, strong: true, now: true } : inDead(node) ? { tone: tone.hold } : {}) });
  const parts = [
    () => sourceText(source, { errors: [] }),
    () => chips(tokens.map(token => ({ v: token.text, tone: followed && token.line === deadLine ? tone.hold : ['keyword', 'operator'].includes(tokenCategory(token.kind)) ? tone.b : tokenCategory(token.kind) === 'punctuation' ? tone.rest : tone.a })), { rows: 9 }),
    () => tree(treeData(front.program, styled(false)), { rows: 22 }),
    () => tree(treeData(front.program, styled(true)), { rows: 22 }),
    () => flowGraph(module.functions[0], { mark }),
    () => flowGraph(optimised.functions[0], { mark }),
    () => code(main.code.map((instruction, address) => `${String(address).padStart(4, '0')} ${formatBytecode(instruction)}`), -1, { size: 20, mark }),
    () => chips([{ v: `returns ${run.result}`, tone: tone.good, strong: true }], { mono: false }),
  ];
  return <CompilerLab title={`${index}. ${stageNames[index]}`} status={stoppedAt !== null ? `stops at stage ${stoppedAt}` : `stage ${index} of 7`} tone={index === stoppedAt ? 'rose' : 'primary'}
    label={`Stage ${index}, ${stageNames[index]}. ${messages[index]}`} picture={column([strip(index, stoppedAt), parts[index]()])}
    steps={steps} index={index} onStep={setIndex}
    legend={[['Names and numbers', tone.a], ['Operators and control', tone.b], ...(followed ? [['Belongs to dead', tone.hold]] : []), ...(index === stoppedAt ? [['Error', tone.bad]] : [])]}
    caption="Each stage reads only what the stage before it wrote.">
    <Segmented label="Program" value={preset} options={Object.entries(stagePrograms)} onChange={setPreset} />
  </CompilerLab>;
}

export function InferenceLab({ initialPreset = 'inferred', initialStep = 0 }) {
  const [preset, setPreset] = useState(initialPreset);
  const { at, setIndex } = useSteps(initialStep);
  const { source } = inferencePrograms[preset];
  const { steps: all, variables, errors } = useMemo(() => inferenceSteps(source), [source]);
  const names = Object.fromEntries(variables.map(({ name, hint }) => [name, hint]));
  const say = name => names[name] ? `${name}, the type of ${names[name]},` : name;
  const steps = all.map(({ line, left, right, reason, clash, merged, text }) => ({ message: text ?? `Line ${line}, ${reason}: ${say(left)} must equal ${right}. ${clash ? 'Two different types can never be equal, so this is an error.' : merged ? 'Their groups become one.' : 'They are already in one group.'}` }));
  const index = at(steps);
  const { line, left, right, groups, clash } = all[index];
  const start = line ? source.split('\n').slice(0, line - 1).join('\n').length + (line > 1 ? 1 : 0) : 0;
  const span = line ? [start + source.split('\n')[line - 1].search(/\S/), start + source.split('\n')[line - 1].length] : null;
  const settled = groups.filter(group => group.some(name => !names[name]));
  const open = groups.filter(group => !group.some(name => !names[name]));
  const items = group => group.map(name => ({ v: names[name] ? `${name}: ${names[name]}` : name, tone: [left, right].includes(name) ? clash ? tone.bad : tone.hold : names[name] ? tone.a : tone.good, strong: !names[name] || [left, right].includes(name) }));
  const last = index === all.length - 1;
  const picture = column([
    sourceText(source, { span }),
    ...settled.map(group => titled(`known to be ${group.find(name => !names[name])}`, chips(items(group), { rows: 9 }))),
    ...(open.length ? [titled(last ? 'never settled' : 'not settled yet, one group per row', column(open.map(group => chips(items(group), { rows: 9 })), 6))] : []),
  ]);
  return <CompilerLab title={line ? `${left} = ${right}` : 'Nothing known yet'} status={`${open.length} open group${open.length === 1 ? '' : 's'}`} tone={clash ? 'rose' : 'primary'}
    label={`Groups of equal types: ${groups.map(group => group.map(name => names[name] ?? name).join(' = ')).join('; ')}.`}
    picture={picture} steps={steps} index={index} onStep={setIndex}
    legend={[['Type to find', tone.a], ['Known type', tone.good], [clash ? 'Clash' : 'In this equation', clash ? tone.bad : tone.hold]]}
    said={last ? (errors.length ? errors.map(plainError).join(' ') : 'Every type is settled, and the program passes.') : null}
    metrics={[['Equations used', `${index} of ${all.length - 1}`], ['Types to find', variables.length]]}
    caption="Every use of a value adds one equation. Equal types share a group, and one known member settles the whole group.">
    <Segmented label="Program" value={preset} options={Object.entries(inferencePrograms).map(([id, { title }]) => [id, title])} onChange={value => { setPreset(value); setIndex(0); }} />
  </CompilerLab>;
}
