import React, { useId, useMemo, useState } from 'react';
import { compileFrontEnd } from '../calx/frontend.js';
import { END, EPSILON, grammars, ll1Table, nonterminals, parseLL, parseLR, showProduction, slrAutomaton, terminals, tokenizeExpression } from '../calx/grammar.js';
import { tokenCategory } from '../calx/lexer.js';
import { treeRows } from '../calx/parser.js';
import { nodeText, tone, treeData } from '../figures/parts.jsx';
import { chips, column, note, program as code, sourceText, titled, tree } from './drawings.jsx';
import { CompilerLab, Diagnostics, Disclosure, Segmented, Select, SourceEditor, Table, useProgram, useSteps } from './LabParts.jsx';

const kindTone = kind => ({ keyword: tone.b, operator: tone.b, punctuation: tone.rest })[tokenCategory(kind)] ?? tone.a;
const short = text => text.length > 30 ? `${text.slice(0, 29)}…` : text;
const article = word => /^[aeiou]/.test(word) ? `an ${word}` : `a ${word}`;
/** Stretch of source text that starts at a line and column. */
const spanAt = (tokens, entry) => { const token = entry && tokens.find(({ line, col }) => line === entry.line && col === entry.col); return token ? [token.start, token.end] : null; };
/** The rules that are open at one step of the parse trace, outermost first. */
const openRules = (trace, index) => { const open = []; for (const { rule, depth } of trace.slice(0, index + 1)) { open.length = depth; open[depth] = rule; } return open.filter(Boolean); };

export function LexerParserLab({ initialPreset = 'precedence', initialView = 'tokens' }) {
  const { at, setIndex } = useSteps(0);
  const start = () => setIndex(0);
  const program = useProgram(initialPreset, start);
  const [view, setView] = useState(initialView);
  const result = useMemo(() => compileFrontEnd(program.source, program.inputs), [program.source, program.inputs]);
  const tokens = result.tokens.filter(({ kind }) => kind !== 'eof');
  const rows = treeRows(result.program);
  const entries = { tokens, trace: result.trace, ast: rows }[view];
  const steps = entries.map((entry, k) => ({ message: view === 'tokens'
    ? `Token ${k + 1} is “${short(entry.text)}”, ${article(tokenCategory(entry.kind))}. It starts at line ${entry.line}, column ${entry.col} and is ${entry.text.length} character${entry.text.length > 1 ? 's' : ''} long.`
    : view === 'trace' ? `Enter ${entry.rule} at depth ${entry.depth}. The next token is ${short(entry.token.replaceAll('`', ''))} at line ${entry.line}, column ${entry.col}.`
      : `${entry.role ? `${entry.role}: ` : ''}${short(entry.label)}, at depth ${entry.level} and line ${entry.line}.${entry.type && entry.type !== 'unknown' ? ` Its type is ${entry.type}.` : ''}` }));
  const index = Math.max(0, at(steps));
  const step = entries[index];
  const span = !step ? null : view === 'tokens' ? [step.start, step.end] : spanAt(result.tokens, step);
  const picture = view === 'tokens'
    ? titled('tokens', chips(tokens.map((token, k) => ({ v: token.text, tone: k === index ? tone.hold : kindTone(token.kind), strong: k === index })), { current: index, empty: 'none' }))
    : view === 'trace'
      ? titled('rules that are open, the newest last', tree(openRules(result.trace, index).reduceRight((kids, rule, k, all) => [{ v: rule, kids, tone: k === all.length - 1 ? tone.hold : tone.b, strong: k === all.length - 1, now: k === all.length - 1 }], [])[0] ?? { v: 'none', tone: tone.rest, dash: true }, { level: 38 }))
      : titled('syntax tree', tree(treeData(result.program, node => node === step?.node ? { strong: true, tone: tone.hold, now: true } : {})));
  const drawing = column([sourceText(program.source, { span, errors: result.errors }), picture]);
  const depth = Math.max(0, ...rows.map(({ level }) => level));
  const label = `Source text and ${view === 'tokens' ? (step ? `${tokens.length} token${tokens.length === 1 ? '' : 's'}. Token ${index + 1} is marked` : 'no tokens') : view === 'trace' ? `the open rules of the parser. The newest is ${step?.rule ?? 'none'}` : `a syntax tree with ${rows.length} node${rows.length === 1 ? '' : 's'} and depth ${depth}. The marked node is ${step ? short(step.label) : 'none'}`}.`;
  return <CompilerLab inset={0.04} title={{ tokens: 'Text into tokens', trace: 'The parser at work', ast: 'Syntax tree' }[view]} status={result.errors.length ? `${result.errors.length} error${result.errors.length > 1 ? 's' : ''}` : 'no errors'}
    label={label} picture={drawing} steps={steps} index={index} onStep={setIndex}
    legend={[...(view === 'trace' ? [] : [['Names and numbers', tone.a]]), [view === 'trace' ? 'Open rule' : 'Keywords and operators', tone.b], ['Looked at now', tone.hold], ...(result.errors.length ? [['Line with an error', tone.bad, 'band']] : [])]}
    metrics={[['Tokens', tokens.length], ['Tree nodes', rows.length], ['Tree depth', depth]]}
    details={<Disclosure summary="Open the token table">
      <Table caption="Tokens with their places" columns={['#', 'Class', 'Text', 'Line:column']} rows={tokens.map((token, k) => [k + 1, tokenCategory(token.kind), short(token.text), `${token.line}:${token.col}`])} />
    </Disclosure>}
    caption="The tokens, the rules and the tree all come from the text in the box. Change it and they are made again.">
    <Segmented label="View mode" value={view} options={[['tokens', 'Tokens'], ['trace', 'Parse trace'], ['ast', 'Syntax tree']]} onChange={value => { setView(value); start(); }} />
    <SourceEditor presetIds={['precedence', 'parenthesised', 'abs-branch', 'type-err', 'syntax-errors', 'factorial']} program={program} />
    <Diagnostics errors={result.errors} />
    {view === 'trace' && result.traceTruncated && <p>The trace holds the first 400 parser steps.</p>}
  </CompilerLab>;
}

export function TypeScopeLab({ initialPreset = 'shadowing', initialView = 'scopes', initialStep = 0 }) {
  const { at, setIndex } = useSteps(initialStep);
  const program = useProgram(initialPreset, () => setIndex(0));
  const [view, setView] = useState(initialView);
  const result = useMemo(() => compileFrontEnd(program.source, program.inputs), [program.source, program.inputs]);
  const walk = result.checked?.walk ?? [];
  const steps = walk.map(({ label, line, col, type, found, owner, node }) => ({ message: `${short(label)}, at line ${line}, column ${col} of ${owner === null ? 'the program' : owner}, ${type === 'error' ? found ? `has type ${found}, but the code around it needs ${node.expectedType}.` : 'breaks a type rule.' : type === 'unknown' ? 'has no known type.' : `has type ${type}.`}` }));
  const index = Math.max(0, at(steps));
  const entry = walk[index];
  const types = new Map(walk.slice(0, index + 1).map(({ node, type, found }) => [node, type === 'error' && found ? `${found} !` : type]));
  const typed = treeData(result.program, node => {
    const type = types.get(node);
    const broken = type === 'error' || type?.endsWith('!');
    return { ...(type && !['unknown', 'none'].includes(type) ? { v: `${nodeText(node)} : ${type}` } : {}), ...(type === undefined ? { dash: true } : {}), ...(broken ? { tone: tone.bad } : {}), ...(node === entry?.node ? { strong: true, now: true, ...(broken ? {} : { tone: tone.hold }) } : {}) };
  });
  const scopes = entry ? entry.scopes.map((names, level) => titled(`${level ? `block ${level}` : entry.owner === null ? 'program' : `fn ${entry.owner}`}${level === entry.scopes.length - 1 ? ', searched first' : ''}`,
    chips(names.map(name => ({ v: name, tone: tone.a, strong: level === entry.scopes.length - 1 })), { empty: 'no names yet', rows: 3 }))).reverse() : [note('The checker did not run.')];
  const picture = column([sourceText(program.source, { span: spanAt(result.tokens, entry), errors: result.errors }), ...(view === 'scopes' ? scopes : [titled('types found so far', tree(typed))])]);
  const typeErrors = result.errors.filter(({ stage }) => stage === 'types').length;
  return <CompilerLab inset={0.04} title={view === 'scopes' ? 'Names in scope' : 'Types climb the tree'} status={entry ? `${entry.scopes.length} scope${entry.scopes.length > 1 ? 's' : ''} open` : 'not checked'}
    label={`Source text and ${view === 'scopes' ? `the open scopes: ${entry?.scopes.map((names, k) => `${k ? 'block' : 'outermost'} ${names.join(', ') || 'empty'}`).join('; ') ?? 'none'}` : `a syntax tree with the types found so far. ${steps[index]?.message ?? 'No types found.'}`}`}
    picture={picture} steps={steps} index={index} onStep={setIndex}
    legend={view === 'scopes' ? [['Name that can be used here', tone.a], ['Looked at now', tone.hold]] : [['Not checked yet', tone.a, 'dashed'], ['Looked at now', tone.hold], ['Breaks a rule', tone.bad]]}
    metrics={[['Nodes checked', `${walk.length ? index + 1 : 0} of ${walk.length}`], ['Type errors', typeErrors], ['Result type', result.checked?.resultType ?? 'not checked']]}
    details={result.checked && <Disclosure summary="Open the symbol table and the equations">
      <Table caption="Symbol table" columns={['Name', 'Owner', 'Kind', 'Scope depth', 'Slot', 'Type', 'Line']} rows={result.checked.symbols.map(symbol => [symbol.name, symbol.owner ?? 'program', symbol.kind, symbol.depth, symbol.slot, symbol.type, symbol.line])} />
      <Table caption="Type equations in the order they were made" columns={['Line:column', 'Equation']} rows={result.checked.constraints.map(({ line, col, text }) => [`${line}:${col}`, text])} />
      {result.checked.constraintsTruncated && <p>Only the first 400 equations are listed.</p>}
    </Disclosure>}
    caption="A name is looked up from the innermost scope outwards. The first match is used.">
    <Segmented label="Show" value={view} options={[['scopes', 'Scopes'], ['types', 'Typed tree']]} onChange={setView} />
    <SourceEditor presetIds={['shadowing', 'const-fold', 'inferred', 'type-err', 'unbound', 'missing-return', 'gcd']} program={program} />
    <Diagnostics errors={result.errors} ok="No name or type errors." />
  </CompilerLab>;
}

export function GrammarLab({ initialGrammar = 'expression-ll', initialAlgorithm = 'll' }) {
  const [grammarId, setGrammarId] = useState(initialGrammar);
  const [algorithm, setAlgorithm] = useState(initialAlgorithm);
  const [text, setText] = useState('2 + 3 * 4');
  const { at, setIndex } = useSteps(0);
  const inputId = useId();
  const grammar = grammars[grammarId];
  const run = useMemo(() => {
    const { tokens, errors } = tokenizeExpression(text);
    return { tokens, errors, ...(errors.length ? { steps: [], conflicts: [], accepted: false } : algorithm === 'll' ? parseLL(grammar, tokens) : parseLR(grammar, tokens)) };
  }, [algorithm, grammar, text]);
  const down = algorithm === 'll';
  const rules = grammar.productions.map(showProduction);
  const heads = nonterminals(grammar);
  const steps = run.steps.map(({ action }) => ({ message: action.replace(/\.?$/, '.') }));
  const index = Math.max(0, at(steps));
  const step = run.steps[index];
  const reset = change => value => { change(value); setIndex(0); };
  const shown = [...run.tokens.map(({ symbol }) => symbol), END];
  const used = step ? rules.findIndex(rule => step.action.replace(/, go to.*$/, '').endsWith(` ${rule}`)) : -1;
  const gone = step ? shown.length - step.input.split(' ').length : 0;
  const stack = step ? step.stack.split(' ') : [];
  const top = down ? 0 : stack.length - 1;
  const conflicts = run.conflicts.slice(0, 4);
  const choice = kind => kind === 'acc' ? 'accept' : kind[0] === 's' ? `shift to state ${kind.slice(1)}` : `reduce by ${rules[kind.slice(1) - 1]}`;
  const picture = column([
    ...(step ? [
      titled('input, read from the left', chips(shown.map((v, k) => ({ v, tone: k < gone ? tone.rest : k === gone ? tone.hold : tone.a, strong: k === gone, dash: k < gone })), { current: gone, rows: 3 })),
      titled(down ? 'stack: still to find, the top at the left' : 'stack: found so far, the top at the right', chips(stack.map((v, k) => ({ v, tone: down ? heads.includes(v) ? tone.b : tone.a : /^\d+$/.test(v) ? tone.rest : heads.includes(v) ? tone.b : tone.a, strong: k === top })), { current: top, rows: 3 })),
    ] : conflicts.map(entry => titled(`${down ? entry.head : `state ${entry.state}`}, next token ${entry.terminal}: which one?`, chips((down ? entry.productions.map(p => rules[p]) : entry.kinds.map(choice)).map(v => ({ v, tone: tone.bad, strong: true })), { rows: 4 })))),
    titled('rules', code(rules, used)),
  ]);
  const table = useMemo(() => down ? ll1Table(grammar) : slrAutomaton(grammar), [down, grammar]);
  const terms = [...terminals(grammar), END];
  const verdict = run.accepted ? 'accepted' : run.conflicts.length ? 'table conflict' : 'rejected';
  return <CompilerLab inset={0.04} title={down ? 'Predict from the top down' : 'Shift and reduce from the bottom up'} status={verdict}
    label={step ? `Step ${index + 1}. Stack ${step.stack}. Remaining input ${step.input}. ${steps[index].message}` : run.conflicts.length ? `Table conflict. ${run.conflicts.length} ${run.conflicts.length === 1 ? 'cell has' : 'cells have'} more than one action.` : `Input rejected. ${run.errors.join(' ') || run.error}`}
    picture={picture} steps={steps} index={index} onStep={setIndex}
    said={step ? null : run.errors.join(' ') || run.error}
    legend={step ? [['Token', tone.a], ['Name of a rule', tone.b], ['Next token, or rule used now', tone.hold], down ? ['Already read', tone.rest, 'dashed'] : ['State number, or already read', tone.rest]] : [['More than one choice', tone.bad]]}
    metrics={[['Tokens', run.tokens.length], ['Steps', run.steps.length], down ? ['Filled table cells', table.table.size] : ['Parser states', table.states.length]]}
    details={<Disclosure summary="Open the parse table">
      {down ? <>
        <Table caption="FIRST and FOLLOW sets" columns={['Rule name', 'FIRST', 'FOLLOW']} rows={heads.map(head => [head, [...table.first.get(head)].join(' '), [...table.follow.get(head)].join(' ')])} />
        <Table caption="LL(1) table: rule number for each rule name and next token, counted from 0" columns={['', ...terms]} rows={heads.map(head => [head, ...terms.map(terminal => table.table.has(`${head} ${terminal}`) ? String(table.table.get(`${head} ${terminal}`)) : '')])} />
      </> : <>
        <Table caption="Action table (s: shift to a state, r: reduce by a rule counted from 1, acc: accept)" columns={['State', ...terms]} rows={table.states.map((_, state) => [state, ...terms.map(terminal => table.action.get(`${state} ${terminal}`)?.text ?? '')])} />
        <Table caption="LR(0) item sets" columns={['State', 'Items']} rows={table.states.map((items, state) => [state, items.map(table.describeItem).join('; ')])} />
      </>}
    </Disclosure>}
    caption={`${EPSILON} is an empty right-hand side. ${END} is the end of the input. Every number or name in the input becomes the token n.`}>
    <Select name="Grammar" value={grammarId} onChange={reset(setGrammarId)} options={Object.entries(grammars).map(([id, { title }]) => [id, title])} />
    <Segmented label="Parsing algorithm" value={algorithm} onChange={reset(setAlgorithm)} options={[['ll', 'LL(1), top-down'], ['lr', 'SLR(1), bottom-up']]} />
    <label className="compiler-field" htmlFor={inputId}><span>Input tokens</span><input id={inputId} value={text} maxLength={120} onChange={event => { setText(event.target.value); setIndex(0); }} /></label>
  </CompilerLab>;
}
