import React, { useId, useMemo, useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { tokenCategory } from '../calx/lexer.js';
import { children, describeNode, treeRows } from '../calx/parser.js';
import { compileFrontEnd } from '../calx/frontend.js';
import { interpret } from '../calx/interpret.js';
import { grammars, ll1Table, nonterminals, parseLL, parseLR, showProduction, slrAutomaton, terminals, tokenizeExpression, END, EPSILON } from '../calx/grammar.js';
import { Diagnostics, Disclosure, Listing, Picker, SourceEditor, Stepper, Table, useProgram } from './LabParts.jsx';

const badge = { int: 'INT', ident: 'IDENT', keyword: 'KW', operator: 'OP', punctuation: 'PUNCT', 'boolean literal': 'BOOL', 'integer literal': 'INT', identifier: 'IDENT' };

function SourceStrip({ source, start, end, label }) {
  const safeStart = Math.max(0, Math.min(start ?? 0, source.length));
  const safeEnd = Math.max(safeStart, Math.min(end ?? safeStart, source.length));
  return (
    <div className="compiler-scroll" role="region" aria-label={label} tabIndex={0}>
      <pre className="compiler-pre">
        {source.slice(0, safeStart)}
        <mark className="compiler-span">{source.slice(safeStart, safeEnd) || ' '}</mark>
        {source.slice(safeEnd)}
      </pre>
    </div>
  );
}

function treeLayout(root) {
  const nodes = [];
  let leaf = 0;
  const visit = (node, depth, parent) => {
    const entry = { node, depth, parent, label: describeNode(node), type: node.invalidType ? 'error' : node.ty };
    nodes.push(entry);
    const kids = children(node).map(([, child]) => child);
    if (!kids.length) {
      entry.x = leaf;
      leaf += 1;
    } else {
      const placed = kids.map((child) => visit(child, depth + 1, entry));
      entry.x = (placed[0].x + placed[placed.length - 1].x) / 2;
    }
    return entry;
  };
  visit(root, 0, null);
  return { nodes, leaves: leaf, depth: Math.max(...nodes.map(({ depth }) => depth)) };
}

function shortLabel(label) {
  return label.replace(/^Binary /, '').replace(/^Unary /, '').replace(/^Int /, '').replace(/^Bool /, '').replace(/^Name /, '').replace(/^Function /, 'fn ').replace('Expression statement', 'expr;');
}

function SyntaxTree({ root, activeIndex, activeNode }) {
  const id = useId();
  const { nodes, leaves, depth } = useMemo(() => treeLayout(root), [root]);
  if (nodes.length > 45 || leaves > 16) {
    return <p className="compiler-note">This tree has {nodes.length} nodes, too many to draw legibly. Use the step control and the text tree below.</p>;
  }
  const highlighted = activeNode ? nodes.findIndex(({ node }) => node === activeNode) : activeIndex;
  const width = 560;
  const height = 46 + depth * 50;
  const x = (value) => (leaves <= 1 ? width / 2 : 40 + value * ((width - 80) / (leaves - 1)));
  const y = (level) => 24 + level * 50;
  return (
    <svg className="compiler-diagram" viewBox={`0 0 ${width} ${height}`} role="img" aria-labelledby={id}>
      <title id={id}>{`Syntax tree with ${nodes.length} nodes and depth ${depth}. The highlighted node is ${nodes[highlighted]?.label ?? 'none'}.`}</title>
      {nodes.map((entry, index) => entry.parent && (
        <line key={`edge-${index}`} x1={x(entry.parent.x)} y1={y(entry.parent.depth) + 11} x2={x(entry.x)} y2={y(entry.depth) - 11} stroke="var(--chart-axis)" strokeWidth="1.5" />
      ))}
      {nodes.map((entry, index) => {
        const active = index === highlighted;
        const label = shortLabel(entry.label);
        const text = label.length > 14 ? `${label.slice(0, 13)}…` : label;
        const typeLabel = entry.type === 'error' ? '! error' : entry.type;
        const boxWidth = Math.max(26, Math.min(120, text.length * 8 + 12));
        return (
          <g key={`node-${index}`}>
            <rect x={x(entry.x) - boxWidth / 2} y={y(entry.depth) - 11} width={boxWidth} height="22" rx="4"
              fill={active ? 'var(--accent-soft)' : 'var(--surface)'} stroke={active ? 'var(--accent)' : 'var(--line-strong)'} strokeWidth={active ? 2.5 : 1} />
            <text x={x(entry.x)} y={y(entry.depth) + 4} textAnchor="middle">{text}</text>
            {entry.type && entry.type !== 'unknown' && entry.depth > 0 && (
              <text x={x(entry.x)} y={y(entry.depth) + 24} textAnchor="middle" className="compiler-muted-text" style={{ fontSize: 11 }}>{`: ${typeLabel}`}</text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

function maxDepth(rows) {
  return rows.reduce((deepest, { level }) => Math.max(deepest, level), 0);
}

export function LexerParserLab({ initialPreset = 'precedence', initialView = 'tokens' }) {
  const program = useProgram(initialPreset);
  const [view, setView] = useState(initialView);
  const [index, setIndex] = useState(0);
  const result = useMemo(() => compileFrontEnd(program.source, program.inputs), [program.source, program.inputs]);
  const tokens = result.tokens.filter(({ kind }) => kind !== 'eof');
  const rows = useMemo(() => treeRows(result.program), [result]);
  const steps = view === 'tokens' ? tokens : view === 'trace' ? result.trace : rows;
  const current = Math.min(index, Math.max(0, steps.length - 1));
  const step = steps[current];
  const status = result.errors.length ? `${result.errors.length} error${result.errors.length > 1 ? 's' : ''}` : 'No errors';
  const reset = (fn) => (value) => { fn(value); setIndex(0); };
  let span = null;
  if (view === 'tokens' && step) span = [step.start, step.end];
  if (view !== 'tokens' && step) {
    const token = result.tokens.find(({ line, col }) => line === step.line && col === step.col);
    if (token) span = [token.start, token.end];
  }
  return (
    <div className="compiler-lab">
      <SourceEditor presetIds={['precedence', 'parenthesised', 'abs-branch', 'type-err', 'syntax-errors', 'factorial']} program={{ ...program, choosePreset: reset(program.choosePreset), editSource: reset(program.editSource) }} />
      <div className="compiler-controls">
        <Picker label="View mode" value={view} onChange={reset(setView)}
          choices={[['tokens', 'Token stream and spans'], ['trace', 'Parse trace'], ['ast', 'Abstract syntax tree']]} />
      </div>
      {steps.length > 0 && <Stepper index={current} count={steps.length} onChange={setIndex} label={view === 'tokens' ? 'Token' : view === 'trace' ? 'Parse step' : 'Tree node'} unit={view === 'tokens' ? 'token' : view === 'trace' ? 'step' : 'node'} />}
      {span && <SourceStrip source={program.source} start={span[0]} end={span[1]} label="Source with the current span highlighted" />}
      <p aria-live="polite">
        {!step && 'Nothing to show for this view.'}
        {view === 'tokens' && step && `Token ${current + 1}: ${tokenCategory(step.kind)} \`${step.text}\` at line ${step.line}, column ${step.col}.`}
        {view === 'trace' && step && `${'· '.repeat(Math.max(0, step.depth - 1))}Enter ${step.rule}; next token ${step.token} at ${step.line}:${step.col}.`}
        {view === 'ast' && step && `${step.role ? `${step.role}: ` : ''}${step.label}${step.type ? ` has type ${step.type}` : ''} (depth ${step.level}, line ${step.line}).`}
      </p>
      {view === 'tokens' && (
        <ol className="compiler-chips" aria-label="Token stream">
          {tokens.map((token, position) => (
            <li key={position} data-active={position === current}>
              <small>{badge[tokenCategory(token.kind)] ?? 'KW'}</small>{token.text}
            </li>
          ))}
        </ol>
      )}
      {view === 'ast' && <SyntaxTree root={result.program} activeIndex={current} />}
      {view === 'trace' && <Listing label="Parse trace" lines={result.trace.map(({ rule, depth }) => `${'  '.repeat(Math.max(0, depth - 1))}${rule}`)} active={current} />}
      <Diagnostics errors={result.errors} />
      {view === 'trace' && result.traceTruncated && <p className="compiler-note">The trace shows the first 400 parser events.</p>}
      <Metrics items={[['Tokens scanned', tokens.length], ['AST nodes', rows.length], ['Max tree depth', maxDepth(rows)], ['Diagnostic status', status]]} />
      <Disclosure summary="Inspect token table and indented syntax tree">
        <Table caption="Tokens with source spans" columns={['#', 'Class', 'Text', 'Line:column']}
          rows={tokens.map((token, position) => [position + 1, tokenCategory(token.kind), token.text, `${token.line}:${token.col}`])} />
        <ol className="compiler-tree compiler-scroll" aria-label="Indented syntax tree">
          {rows.map((row, position) => (
            <li key={position} data-active={view === 'ast' && position === current}>{`${'  '.repeat(row.level)}${row.role ? `${row.role}: ` : ''}${row.label}${row.type && row.type !== 'unknown' ? ` : ${row.type}` : ''}`}</li>
          ))}
        </ol>
      </Disclosure>
    </div>
  );
}

export function TypeScopeLab({ initialPreset = 'shadowing' }) {
  const program = useProgram(initialPreset);
  const [index, setIndex] = useState(0);
  const result = useMemo(() => compileFrontEnd(program.source, program.inputs), [program.source, program.inputs]);
  const walk = result.checked?.walk ?? [];
  const current = Math.min(index, Math.max(0, walk.length - 1));
  const entry = walk[current];
  const typeErrors = result.errors.filter(({ stage }) => stage === 'types').length;
  const reset = (fn) => (value) => { fn(value); setIndex(0); };
  const lines = program.source.trimEnd().split(/\r\n|\r|\n/);
  return (
    <div className="compiler-lab">
      <SourceEditor presetIds={['shadowing', 'const-fold', 'inferred', 'type-err', 'unbound', 'missing-return', 'gcd']} program={{ ...program, choosePreset: reset(program.choosePreset), editSource: reset(program.editSource) }} />
      {walk.length > 0 && (
        <div className="compiler-stepper">
          <Slider name="Walk node index" min={1} max={walk.length} value={current + 1} onChange={(value) => setIndex(value - 1)} format={(value) => `Node #${value} of ${walk.length}`} />
          <div className="compiler-buttons">
            <button type="button" className="button" disabled={current <= 0} onClick={() => setIndex(current - 1)}>Previous node</button>
            <button type="button" className="button" disabled={current >= walk.length - 1} onClick={() => setIndex(current + 1)}>Next node</button>
          </div>
        </div>
      )}
      {!result.checked && <p>The program has syntax errors, so the checker did not run.</p>}
      {entry && (
        <div className="compiler-panels">
          <section aria-label="Source with the visited line highlighted">
            <h3>Visited node</h3>
            <p aria-live="polite">
              In {entry.owner === null ? 'the top level' : `function ${entry.owner}`}, <code>{entry.label}</code> at {entry.line}:{entry.col} has type{' '}
              <span className="compiler-badge" data-tone={['unknown', 'error'].includes(entry.type) ? 'error' : undefined}>{entry.type === 'error' ? 'Type error' : entry.type}</span>
            </p>
            <Listing label="Program lines" lines={lines} active={entry.line - 1} />
          </section>
          <section>
            <h3>Active lexical environments</h3>
            <Table caption="Scope chain, innermost last" columns={['Level', 'Scope', 'Names']}
              rows={entry.scopes.map((names, level) => [level, level === 0 ? (entry.owner === null ? 'Program' : `fn ${entry.owner}`) : 'Block', names.join(', ') || '—'])} />
          </section>
        </div>
      )}
      {entry && <SyntaxTree root={result.program} activeNode={entry.node} />}
      <Diagnostics errors={result.errors} ok="No name or type errors." />
      <Metrics items={[['Nodes checked', walk.length ? `${current + 1} / ${walk.length}` : '0'], ['Active scopes', entry ? entry.scopes.length : 0], ['Type errors', typeErrors], ['Result type', result.checked?.resultType ?? 'not checked']]} />
      {result.checked && (
        <Disclosure summary="Inspect symbol table and type rules applied">
          <Table caption="Symbol table" columns={['Identifier', 'Owner', 'Kind', 'Scope depth', 'Slot', 'Type', 'Line']}
            rows={result.checked.symbols.map((symbol) => [symbol.name, symbol.owner ?? 'top level', symbol.kind, symbol.depth, symbol.slot, symbol.type, symbol.line])} />
          <Table caption="Unification constraints in the order generated" columns={['Line:column', 'Constraint']}
            rows={result.checked.constraints.map(({ line, col, text }) => [`${line}:${col}`, text])} />
          {result.checked.signatures.length > 0 && <Table caption="Function signatures after inference" columns={['Function', 'Parameters', 'Result']}
            rows={result.checked.signatures.map(({ name, params, returns }) => [name, params.join(', ') || '—', returns])} />}
          {result.checked.constraintsTruncated && <p className="compiler-note">Only the first 400 constraints are listed.</p>}
        </Disclosure>
      )}
    </div>
  );
}

export function GrammarLab({ initialGrammar = 'expression-ll', initialAlgorithm = 'll' }) {
  const [grammarId, setGrammarId] = useState(initialGrammar);
  const [algorithm, setAlgorithm] = useState(initialAlgorithm);
  const [text, setText] = useState('2 + 3 * 4');
  const [index, setIndex] = useState(0);
  const inputId = useId();
  const grammar = grammars[grammarId];
  const { tokens, errors } = useMemo(() => tokenizeExpression(text), [text]);
  const run = useMemo(() => errors.length ? { steps: [], conflicts: [], accepted: false }
    : algorithm === 'll' ? parseLL(grammar, tokens) : parseLR(grammar, tokens), [algorithm, grammar, tokens, errors]);
  const current = Math.min(index, Math.max(0, run.steps.length - 1));
  const step = run.steps[current];
  const reset = (fn) => (value) => { fn(value); setIndex(0); };
  const conflictText = run.conflicts.length
    ? (algorithm === 'll'
      ? run.conflicts.slice(0, 4).map(({ head, terminal, productions }) => `${head} on ${terminal}: ${productions.map((p) => showProduction(grammar.productions[p])).join(' or ')}`)
      : run.conflicts.slice(0, 4).map(({ state, terminal, kinds }) => `state ${state} on ${terminal}: ${kinds.join(' or ')}`))
    : [];
  const ll = algorithm === 'll' ? ll1Table(grammar) : null;
  const lr = algorithm === 'lr' ? slrAutomaton(grammar) : null;
  const terms = [...terminals(grammar), END];
  return (
    <div className="compiler-lab">
      <div className="compiler-controls">
        <Picker label="Grammar" value={grammarId} onChange={reset(setGrammarId)} choices={Object.entries(grammars).map(([id, { title }]) => [id, title])} />
        <Picker label="Parsing algorithm" value={algorithm} onChange={reset(setAlgorithm)} choices={[['ll', 'LL(1) predictive (top-down)'], ['lr', 'SLR(1) shift-reduce (bottom-up)']]} />
        <label className="compiler-field" htmlFor={inputId}>
          <span>Input tokens (numbers or names become n)</span>
          <input id={inputId} value={text} maxLength={120} onChange={(event) => { setText(event.target.value); setIndex(0); }} />
        </label>
      </div>
      <Table caption="Productions" columns={['#', 'Rule']} rows={grammar.productions.map((production, position) => [algorithm === 'lr' ? position + 1 : position, showProduction(production)])} />
      {errors.length > 0 && <p className="compiler-diagnostics">{errors.join(' ')}</p>}
      {conflictText.length > 0 && (
        <div className="compiler-diagnostics" aria-live="polite">
          <p><span className="compiler-badge" data-tone="error">Conflict</span> {run.error}</p>
          <ul>{conflictText.map((line) => <li key={line}>{line}</li>)}</ul>
        </div>
      )}
      {run.steps.length > 0 && <Stepper index={current} count={run.steps.length} onChange={setIndex} label="Parse step" />}
      {step && (
        <Table caption={`Step ${current + 1} of ${run.steps.length}`} columns={['Stack', 'Remaining input', 'Action']} rows={[[step.stack, step.input, step.action]]} />
      )}
      <Metrics items={[['Tokens', tokens.length], ['Steps', run.steps.length], ['Result', run.accepted ? 'Accepted' : run.conflicts.length ? 'Table conflict' : 'Rejected'], algorithm === 'lr' ? ['LR(0) states', lr.states.length] : ['Table entries', ll.table.size]]} />
      <Disclosure summary="Inspect the full trace and parse table">
        <Table caption="Parse trace" columns={['Step', 'Stack', 'Remaining input', 'Action']} rows={run.steps.map((row, position) => [position + 1, row.stack, row.input, row.action])} />
        {ll && (
          <>
            <Table caption="FIRST and FOLLOW sets" columns={['Nonterminal', 'FIRST', 'FOLLOW']}
              rows={nonterminals(grammar).map((head) => [head, [...ll.first.get(head)].join(' '), [...ll.follow.get(head)].join(' ')])} />
            <Table caption="LL(1) table: production number for each nonterminal and lookahead" columns={['', ...terms]}
              rows={nonterminals(grammar).map((head) => [head, ...terms.map((terminal) => (ll.table.has(`${head} ${terminal}`) ? String(ll.table.get(`${head} ${terminal}`)) : ''))])} />
          </>
        )}
        {lr && (
          <>
            <Table caption="SLR(1) ACTION table (s = shift to state, r = reduce by rule, acc = accept)" columns={['State', ...terms]}
              rows={lr.states.map((_, state) => [state, ...terms.map((terminal) => lr.action.get(`${state} ${terminal}`)?.text ?? '')])} />
            <Table caption="LR(0) item sets" columns={['State', 'Items']}
              rows={lr.states.map((items, state) => [state, items.map(lr.describeItem).join('; ')])} />
          </>
        )}
      </Disclosure>
      <p className="compiler-note">The grammars are fixed teaching fixtures over n, +, *, ( and ). {EPSILON} marks an empty right-hand side and {END} marks the end of input.</p>
    </div>
  );
}

export function EvaluateLab({ initialPreset = 'factorial' }) {
  const program = useProgram(initialPreset);
  const [argument, setArgument] = useState(4);
  const [index, setIndex] = useState(0);
  const result = useMemo(() => compileFrontEnd(program.source, program.inputs), [program.source, program.inputs]);
  const inputs = Object.fromEntries(program.inputs.map((name) => [name, argument]));
  const run = useMemo(() => (result.ok ? interpret(result.program, { inputs, traceLimit: 200 }) : null), [result, argument]);
  const trace = run?.trace ?? [];
  const current = Math.min(index, Math.max(0, trace.length - 1));
  const step = trace[current];
  const reset = (fn) => (value) => { fn(value); setIndex(0); };
  return (
    <div className="compiler-lab">
      <SourceEditor presetIds={['factorial', 'abs-branch', 'short-circuit', 'trap-divide', 'sum-loop']} program={{ ...program, choosePreset: reset(program.choosePreset), editSource: reset(program.editSource) }} />
      {program.inputs.length > 0 && <Slider name={`Input ${program.inputs.join(', ')}`} min={-5} max={8} value={argument} onChange={reset(setArgument)} format={(value) => `${program.inputs[0]} = ${value}`} />}
      <Diagnostics errors={result.errors} ok="Checked. The interpreter walks the syntax tree." />
      {trace.length > 0 && <Stepper index={current} count={trace.length} onChange={setIndex} label="Evaluation" unit="result" />}
      {step && <p aria-live="polite">{`Call depth ${step.depth}: ${step.label} at ${step.line}:${step.col} evaluates to ${step.value}.`}</p>}
      {trace.length > 0 && <Listing label="Expression results in completion order" lines={trace.map(({ nesting, depth, label, value }) => `${'· '.repeat(depth)}${'  '.repeat(Math.max(0, nesting - 1))}${label} ⇒ ${value}`)} active={current} />}
      {run && <Metrics items={[['Evaluation steps', run.steps], ['Max call depth', run.maxDepth], ['Output', run.output.join(', ') || 'none'], ['Result', run.error ? 'Trap' : run.result]]} />}
      {run?.error && <p className="compiler-diagnostics"><span className="compiler-badge" data-tone="error">Trap</span> {run.error}</p>}
      {run?.traceTruncated && <p className="compiler-note">The trace shows the first 200 expression results. Read the result above for how the run ended.</p>}
    </div>
  );
}
