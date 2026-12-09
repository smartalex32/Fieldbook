// Table-driven parsing for small expression grammars: FIRST and FOLLOW sets, an LL(1) table and
// predictive parse, and SLR(1) tables built from LR(0) item sets with a shift-reduce parse.
// Grammars are fixed teaching fixtures. Learner input is a short token string.

export const grammarLimits = { tokens: 40, steps: 400 };

export const EPSILON = 'ε';
export const END = '$';

// Productions are [head, [symbols...]]. An empty body is epsilon.
export const grammars = {
  'expression-lr': {
    title: 'Left-recursive expression grammar',
    start: 'E',
    productions: [
      ['E', ['E', '+', 'T']], ['E', ['T']],
      ['T', ['T', '*', 'F']], ['T', ['F']],
      ['F', ['(', 'E', ')']], ['F', ['n']],
    ],
  },
  'expression-ll': {
    title: 'Expression grammar without left recursion',
    start: 'E',
    productions: [
      ['E', ['T', "E'"]], ["E'", ['+', 'T', "E'"]], ["E'", []],
      ['T', ['F', "T'"]], ["T'", ['*', 'F', "T'"]], ["T'", []],
      ['F', ['(', 'E', ')']], ['F', ['n']],
    ],
  },
  ambiguous: {
    title: 'Ambiguous expression grammar',
    start: 'E',
    productions: [
      ['E', ['E', '+', 'E']], ['E', ['E', '*', 'E']], ['E', ['(', 'E', ')']], ['E', ['n']],
    ],
  },
};

export function nonterminals(grammar) {
  return [...new Set(grammar.productions.map(([head]) => head))];
}

export function terminals(grammar) {
  const heads = new Set(nonterminals(grammar));
  const symbols = new Set();
  grammar.productions.forEach(([, body]) => body.forEach((symbol) => { if (!heads.has(symbol)) symbols.add(symbol); }));
  return [...symbols];
}

export function firstAndFollow(grammar) {
  const heads = new Set(nonterminals(grammar));
  const first = new Map([...heads].map((head) => [head, new Set()]));
  const follow = new Map([...heads].map((head) => [head, new Set()]));
  follow.get(grammar.start).add(END);
  const firstOfSequence = (symbols) => {
    const result = new Set();
    for (const symbol of symbols) {
      if (!heads.has(symbol)) { result.add(symbol); return result; }
      first.get(symbol).forEach((item) => { if (item !== EPSILON) result.add(item); });
      if (!first.get(symbol).has(EPSILON)) return result;
    }
    result.add(EPSILON);
    return result;
  };
  let changed = true;
  while (changed) {
    changed = false;
    for (const [head, body] of grammar.productions) {
      const before = first.get(head).size;
      firstOfSequence(body).forEach((item) => first.get(head).add(item));
      if (first.get(head).size !== before) changed = true;
    }
  }
  changed = true;
  while (changed) {
    changed = false;
    for (const [head, body] of grammar.productions) {
      body.forEach((symbol, index) => {
        if (!heads.has(symbol)) return;
        const target = follow.get(symbol);
        const before = target.size;
        const rest = firstOfSequence(body.slice(index + 1));
        rest.forEach((item) => { if (item !== EPSILON) target.add(item); });
        if (rest.has(EPSILON)) follow.get(head).forEach((item) => target.add(item));
        if (target.size !== before) changed = true;
      });
    }
  }
  return { first, follow, firstOfSequence };
}

export function ll1Table(grammar) {
  const { first, follow, firstOfSequence } = firstAndFollow(grammar);
  const table = new Map();
  const conflicts = [];
  grammar.productions.forEach(([head, body], index) => {
    const lookaheads = firstOfSequence(body);
    const targets = new Set([...lookaheads].filter((item) => item !== EPSILON));
    if (lookaheads.has(EPSILON)) follow.get(head).forEach((item) => targets.add(item));
    for (const terminal of targets) {
      const key = `${head} ${terminal}`;
      if (table.has(key) && table.get(key) !== index) conflicts.push({ head, terminal, productions: [table.get(key), index] });
      else table.set(key, index);
    }
  });
  return { table, conflicts, first, follow };
}

export function tokenizeExpression(text) {
  const tokens = [];
  const errors = [];
  const source = String(text ?? '');
  let index = 0;
  while (index < source.length && tokens.length <= grammarLimits.tokens) {
    const ch = source[index];
    if (/\s/.test(ch)) { index += 1; continue; }
    if (/[0-9a-zA-Z_]/.test(ch)) {
      let end = index;
      while (end < source.length && /[0-9a-zA-Z_]/.test(source[end])) end += 1;
      tokens.push({ symbol: 'n', text: source.slice(index, end) });
      index = end;
      continue;
    }
    if ('+*()'.includes(ch)) { tokens.push({ symbol: ch, text: ch }); index += 1; continue; }
    errors.push(`Unexpected character ${ch} at position ${index + 1}. Use numbers, names, +, *, ( and ).`);
    index += 1;
  }
  if (tokens.length > grammarLimits.tokens) errors.push(`Use at most ${grammarLimits.tokens} tokens.`);
  return { tokens: tokens.slice(0, grammarLimits.tokens), errors };
}

const showProduction = ([head, body]) => `${head} → ${body.length ? body.join(' ') : EPSILON}`;
export { showProduction };

export function parseLL(grammar, input) {
  const { table, conflicts } = ll1Table(grammar);
  const heads = new Set(nonterminals(grammar));
  const tokens = [...input.map(({ symbol }) => symbol), END];
  const stack = [END, grammar.start];
  const steps = [];
  let position = 0;
  let accepted = false;
  let error = null;
  if (conflicts.length) {
    return { steps, accepted, conflicts, error: 'The grammar is not LL(1): some table cells hold more than one production.' };
  }
  while (steps.length < grammarLimits.steps) {
    const top = stack[stack.length - 1];
    const lookahead = tokens[position];
    const row = { stack: [...stack].reverse().join(' '), input: tokens.slice(position).join(' ') };
    if (top === END && lookahead === END) { steps.push({ ...row, action: 'Accept' }); accepted = true; break; }
    if (!heads.has(top)) {
      if (top === lookahead) { stack.pop(); position += 1; steps.push({ ...row, action: `Match ${top}` }); continue; }
      error = `Expected ${top} but found ${lookahead}.`;
      steps.push({ ...row, action: `Error: ${error}` });
      break;
    }
    const choice = table.get(`${top} ${lookahead}`);
    if (choice === undefined) {
      error = `No rule for ${top} when the next token is ${lookahead}.`;
      steps.push({ ...row, action: `Error: ${error}` });
      break;
    }
    const [, body] = grammar.productions[choice];
    stack.pop();
    for (let index = body.length - 1; index >= 0; index -= 1) stack.push(body[index]);
    steps.push({ ...row, action: `Predict ${showProduction(grammar.productions[choice])}` });
  }
  return { steps, accepted, conflicts, error };
}

// ---- SLR(1) ----------------------------------------------------------------------------

export function slrAutomaton(grammar) {
  const augmentedStart = `${grammar.start}'`;
  const productions = [[augmentedStart, [grammar.start]], ...grammar.productions];
  const heads = new Set(productions.map(([head]) => head));
  const closure = (items) => {
    const result = [...items];
    const seen = new Set(result.map(([p, dot]) => `${p}.${dot}`));
    for (let index = 0; index < result.length; index += 1) {
      const [production, dot] = result[index];
      const symbol = productions[production][1][dot];
      if (!heads.has(symbol)) continue;
      productions.forEach(([head], candidate) => {
        if (head === symbol && !seen.has(`${candidate}.0`)) { seen.add(`${candidate}.0`); result.push([candidate, 0]); }
      });
    }
    return result.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  };
  const keyOf = (items) => items.map(([p, dot]) => `${p}.${dot}`).join(',');
  const states = [closure([[0, 0]])];
  const keys = new Map([[keyOf(states[0]), 0]]);
  const transitions = new Map();
  for (let index = 0; index < states.length && states.length < 60; index += 1) {
    const symbols = [...new Set(states[index].map(([p, dot]) => productions[p][1][dot]).filter(Boolean))];
    for (const symbol of symbols) {
      const moved = closure(states[index].filter(([p, dot]) => productions[p][1][dot] === symbol).map(([p, dot]) => [p, dot + 1]));
      const key = keyOf(moved);
      if (!keys.has(key)) { keys.set(key, states.length); states.push(moved); }
      transitions.set(`${index} ${symbol}`, keys.get(key));
    }
  }
  const { follow } = firstAndFollow(grammar);
  const action = new Map();
  const conflicts = [];
  const setAction = (state, terminal, value) => {
    const key = `${state} ${terminal}`;
    const existing = action.get(key);
    if (existing && existing.text !== value.text) {
      conflicts.push({ state, terminal, kinds: [existing.text, value.text] });
      return;
    }
    action.set(key, value);
  };
  states.forEach((items, state) => {
    for (const [production, dot] of items) {
      const [head, body] = productions[production];
      const symbol = body[dot];
      if (symbol !== undefined && !heads.has(symbol)) {
        setAction(state, symbol, { type: 'shift', target: transitions.get(`${state} ${symbol}`), text: `s${transitions.get(`${state} ${symbol}`)}` });
      } else if (symbol === undefined) {
        if (production === 0) setAction(state, END, { type: 'accept', text: 'acc' });
        else follow.get(head).forEach((terminal) => setAction(state, terminal, { type: 'reduce', production, text: `r${production}` }));
      }
    }
  });
  const describeItem = ([production, dot]) => {
    const [head, body] = productions[production];
    const symbols = [...body];
    symbols.splice(dot, 0, '•');
    return `${head} → ${symbols.join(' ')}`;
  };
  return { productions, states, transitions, action, conflicts, describeItem };
}

export function parseLR(grammar, input) {
  const automaton = slrAutomaton(grammar);
  const { productions, transitions, action, conflicts } = automaton;
  const tokens = [...input.map(({ symbol }) => symbol), END];
  const states = [0];
  const symbols = [];
  const steps = [];
  let position = 0;
  let accepted = false;
  let error = null;
  if (conflicts.length) {
    return { steps, accepted, conflicts, automaton, error: 'The grammar is not SLR(1): some table cells hold more than one action.' };
  }
  while (steps.length < grammarLimits.steps) {
    const state = states[states.length - 1];
    const lookahead = tokens[position];
    const entry = action.get(`${state} ${lookahead}`);
    const row = { stack: states.map((item, index) => (index ? `${symbols[index - 1]} ${item}` : String(item))).join(' '), input: tokens.slice(position).join(' ') };
    if (!entry) {
      error = `No action in state ${state} for ${lookahead}.`;
      steps.push({ ...row, action: `Error: ${error}` });
      break;
    }
    if (entry.type === 'accept') { steps.push({ ...row, action: 'Accept' }); accepted = true; break; }
    if (entry.type === 'shift') {
      states.push(entry.target);
      symbols.push(lookahead);
      position += 1;
      steps.push({ ...row, action: `Shift ${lookahead}, go to state ${entry.target}` });
      continue;
    }
    const [head, body] = productions[entry.production];
    states.splice(states.length - body.length, body.length);
    symbols.splice(symbols.length - body.length, body.length);
    const next = transitions.get(`${states[states.length - 1]} ${head}`);
    states.push(next);
    symbols.push(head);
    steps.push({ ...row, action: `Reduce by ${showProduction(productions[entry.production])}, go to state ${next}` });
  }
  return { steps, accepted, conflicts, automaton, error };
}
