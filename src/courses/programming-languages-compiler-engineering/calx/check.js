// Calx static checker. Resolves names through a stack of scopes, then infers types by unification.
// It annotates the syntax tree in place: names receive a slot, functions a frame size and
// every expression a resolved type in `ty`.

export const checkLimits = { constraints: 400, errors: 20 };

const INT = { tag: 'int' };
const BOOL = { tag: 'bool' };
const named = { int: INT, bool: BOOL };

function describeExpression(node) {
  switch (node.kind) {
    case 'Int': case 'Bool': return String(node.value);
    case 'Name': return node.name;
    case 'Unary': return `${node.op}…`;
    case 'Binary': return `… ${node.op} …`;
    case 'Call': return `${node.callee}(…)`;
    default: return node.kind;
  }
}

export function check(program, { inputs = [] } = {}) {
  const errors = [];
  const symbols = [];
  const constraints = [];
  const walk = [];
  let constraintsTruncated = false;
  let nextVariable = 0;
  const variables = [];
  const parent = new Map();

  const fail = (node, message, stage = 'names') => {
    if (errors.length < checkLimits.errors) errors.push({ stage, line: node.line, col: node.col, message });
  };

  // Type variables live in a union-find forest. `find` returns the representative type.
  const fresh = (hint) => { nextVariable += 1; variables.push({ name: `t${nextVariable}`, hint }); return { tag: 'var', id: nextVariable, hint }; };
  const find = (type) => {
    let current = type;
    while (current.tag === 'var' && parent.has(current.id)) current = parent.get(current.id);
    return current;
  };
  const show = (type) => {
    const resolved = find(type);
    return resolved.tag === 'var' ? `t${resolved.id}` : resolved.tag;
  };
  const unify = (left, right, node, reason) => {
    const a = find(left);
    const b = find(right);
    const entry = `${reason}: ${show(a)} = ${show(b)}`;
    if (constraints.length < checkLimits.constraints) constraints.push({ line: node.line, col: node.col, text: entry, reason, left: show(a), right: show(b) });
    else constraintsTruncated = true;
    if (a === b || (a.tag !== 'var' && a.tag === b.tag)) return true;
    if (a.tag === 'var') { parent.set(a.id, b); return true; }
    if (b.tag === 'var') { parent.set(b.id, a); return true; }
    node.invalidType = true;
    node.expectedType = b.tag;
    fail(node, `Type mismatch in ${reason}: expected ${b.tag}, found ${a.tag}.`, 'types');
    return false;
  };

  // Collect every function signature first so calls may refer to later or recursive functions.
  const functions = new Map();
  for (const fn of program.functions) {
    if (functions.has(fn.name)) {
      fail(fn, `Function \`${fn.name}\` is already declared at line ${functions.get(fn.name).node.line}.`);
      continue;
    }
    const params = fn.params.map((param) => (param.annotation ? named[param.annotation] : fresh(`${fn.name}.${param.name}`)));
    const returns = fn.returnType ? named[fn.returnType] : fresh(`${fn.name} result`);
    functions.set(fn.name, { node: fn, params, returns });
  }

  function checkBody(owner, params, statements, returns) {
    const scopes = [new Map()];
    let slots = 0;
    const declare = (node, name, { type, kind }) => {
      const scope = scopes[scopes.length - 1];
      if (scope.has(name)) {
        fail(node, `\`${name}\` is already declared in this scope at line ${scope.get(name).line}.`);
      }
      const symbol = { owner, name, kind, type, depth: scopes.length - 1, slot: slots++, line: node.line };
      scope.set(name, symbol);
      symbols.push(symbol);
      return symbol;
    };
    const lookup = (name) => {
      for (let index = scopes.length - 1; index >= 0; index -= 1) {
        if (scopes[index].has(name)) return scopes[index].get(name);
      }
      return null;
    };

    params.forEach(({ node, name, type, kind = 'parameter' }) => declare(node, name, { type, kind }));
    const record = (node, label) => {
      if (walk.length < checkLimits.constraints) {
        walk.push({ owner, label, line: node.line, col: node.col, node, scopes: scopes.map((scope) => [...scope.keys()]) });
      }
    };

    function expression(node) {
      let type;
      switch (node.kind) {
        case 'Int': type = INT; break;
        case 'Bool': type = BOOL; break;
        case 'Name': {
          const symbol = lookup(node.name);
          if (!symbol) {
            const where = owner === null ? 'the top-level program' : `function \`${owner}\`. Functions only see their own parameters and locals`;
            fail(node, `\`${node.name}\` is not declared in ${where}.`);
            type = fresh('unknown');
          } else {
            node.slot = symbol.slot;
            type = symbol.type;
          }
          break;
        }
        case 'Unary': {
          const operand = expression(node.operand);
          const expected = node.op === '!' ? BOOL : INT;
          unify(operand, expected, node.operand, `operand of unary ${node.op}`);
          type = expected;
          break;
        }
        case 'Binary': {
          const left = expression(node.left);
          const right = expression(node.right);
          if (['+', '-', '*', '/', '%'].includes(node.op)) {
            unify(left, INT, node.left, `left operand of ${node.op}`);
            unify(right, INT, node.right, `right operand of ${node.op}`);
            type = INT;
          } else if (['<', '<=', '>', '>='].includes(node.op)) {
            unify(left, INT, node.left, `left operand of ${node.op}`);
            unify(right, INT, node.right, `right operand of ${node.op}`);
            type = BOOL;
          } else if (node.op === '==' || node.op === '!=') {
            unify(right, left, node.right, `operands of ${node.op}`);
            type = BOOL;
          } else {
            unify(left, BOOL, node.left, `left operand of ${node.op}`);
            unify(right, BOOL, node.right, `right operand of ${node.op}`);
            type = BOOL;
          }
          break;
        }
        case 'Call': {
          const target = functions.get(node.callee);
          const args = node.args.map(expression);
          if (!target) {
            fail(node, `\`${node.callee}\` is not a declared function.`);
            type = fresh('unknown');
          } else {
            if (args.length !== target.params.length) {
              fail(node, `\`${node.callee}\` takes ${target.params.length} argument${target.params.length === 1 ? '' : 's'} but this call passes ${args.length}.`, 'types');
            }
            args.slice(0, target.params.length).forEach((arg, index) => {
              unify(arg, target.params[index], node.args[index], `argument ${index + 1} of ${node.callee}`);
            });
            type = target.returns;
          }
          break;
        }
        default:
          type = fresh('unknown');
      }
      node.type = type;
      record(node, null);
      return type;
    }

    // Returns true when every path through the statement ends in `return`.
    function statement(node) {
      switch (node.kind) {
        case 'Let': {
          const value = expression(node.init);
          const type = node.annotation ? named[node.annotation] : fresh(node.name);
          unify(value, type, node.init, `initialiser of ${node.name}`);
          // Declare after the initialiser, so `let x = x + 1;` reads an outer `x`.
          const symbol = declare(node, node.name, { type, kind: 'local' });
          node.slot = symbol.slot;
          node.type = type;
          record(node, `let ${node.name}`);
          return false;
        }
        case 'Assign': {
          const value = expression(node.value);
          const symbol = lookup(node.name);
          if (!symbol) {
            fail(node, `Cannot assign to \`${node.name}\` because it is not declared.`);
          } else {
            node.slot = symbol.slot;
            unify(value, symbol.type, node.value, `assignment to ${node.name}`);
            node.type = symbol.type;
            record(node, `${node.name} = …`);
          }
          return false;
        }
        case 'If': {
          unify(expression(node.cond), BOOL, node.cond, 'if condition');
          const thenReturns = block(node.then);
          const elseReturns = node.else ? block(node.else) : false;
          return thenReturns && elseReturns;
        }
        case 'While':
          unify(expression(node.cond), BOOL, node.cond, 'while condition');
          block(node.body);
          return false;
        case 'Return':
          unify(expression(node.value), returns, node.value, 'return value');
          return true;
        case 'Print':
          node.valueType = expression(node.value);
          return false;
        case 'ExprStmt':
          expression(node.expr);
          return false;
        case 'Block':
          return block(node);
        default:
          return false;
      }
    }

    function block(node) {
      scopes.push(new Map());
      const result = sequence(node.statements);
      scopes.pop();
      return result;
    }

    function sequence(list) {
      let returnsAlways = false;
      for (const item of list) {
        if (statement(item)) returnsAlways = true;
      }
      return returnsAlways;
    }

    const always = sequence(statements);
    return { always, slots };
  }

  for (const fn of program.functions) {
    const signature = functions.get(fn.name);
    if (!signature || signature.node !== fn) continue;
    const params = fn.params.map((param, index) => ({ node: param, name: param.name, type: signature.params[index] }));
    const { always, slots } = checkBody(fn.name, params, fn.body.statements, signature.returns);
    fn.slots = slots;
    if (!always) fail(fn, `Function \`${fn.name}\` can reach its end without returning a value.`, 'flow');
  }
  // The top-level program is an implicit `main`. Its inputs are integer parameters supplied by the lab.
  const mainResult = fresh('program result');
  const mainParams = inputs.map((name) => ({ node: program, name, type: INT, kind: 'input' }));
  const main = checkBody(null, mainParams, program.body, mainResult);
  program.slots = main.slots;
  program.alwaysReturns = main.always;
  program.inputs = [...inputs];

  // Every type variable must be solved. Calx has no polymorphism, so an unsolved variable is an error.
  for (const [name, { node, params, returns }] of functions) {
    params.forEach((type, index) => {
      if (find(type).tag === 'var') fail(node.params[index], `Cannot infer the type of parameter \`${node.params[index].name}\` of \`${name}\`. Add \`: int\` or \`: bool\`.`, 'types');
    });
    node.resultType = find(returns).tag;
    node.paramTypes = params.map((type) => find(type).tag);
    if (find(returns).tag === 'var') fail(node, `Cannot infer the result type of \`${name}\`. Add \`: int\` or \`: bool\` after the parameter list.`, 'types');
  }

  const resolveTypes = (node) => {
    if (!node || typeof node !== 'object') return;
    if (node.type && typeof node.type === 'object') {
      const resolved = find(node.type);
      node.ty = resolved.tag === 'var' ? 'unknown' : resolved.tag;
    }
    if (node.valueType) {
      const resolved = find(node.valueType);
      node.printType = resolved.tag === 'var' ? 'unknown' : resolved.tag;
      if (resolved.tag === 'var') fail(node, 'Cannot infer the type of the printed value.', 'types');
    }
    for (const value of Object.values(node)) {
      if (Array.isArray(value)) value.forEach(resolveTypes);
      else if (value && typeof value === 'object' && value.kind) resolveTypes(value);
    }
  };
  resolveTypes(program);

  const signatures = [...functions].map(([name, { params, returns, node }]) => ({
    name,
    params: node.params.map(({ name: paramName }, index) => `${paramName}: ${show(params[index])}`),
    returns: show(returns),
  }));

  const programResult = find(mainResult);
  program.resultType = programResult.tag === 'var' ? 'none' : programResult.tag;

  return {
    ok: errors.length === 0,
    walk: walk.map((entry) => ({ ...entry, label: entry.label ?? describeExpression(entry.node), type: entry.node.invalidType ? 'error' : entry.node.ty ?? 'unknown', found: entry.node.ty })),
    resultType: program.resultType,
    errors,
    symbols: symbols.map((symbol) => ({ ...symbol, type: show(symbol.type) })),
    constraints,
    constraintsTruncated,
    variables,
    signatures,
  };
}
