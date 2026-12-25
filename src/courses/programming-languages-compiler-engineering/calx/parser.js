// Calx parser: recursive descent for statements and precedence climbing for expressions.
// Errors use panic-mode recovery, skipping to a semicolon, a closing brace or a statement keyword.

import { tokenize } from './lexer.js';

export const parserLimits = { depth: 60, trace: 400, errors: 20 };

// Binding power for each binary operator. Higher numbers bind tighter. All are left-associative.
export const precedence = {
  '||': 1,
  '&&': 2,
  '==': 3, '!=': 3,
  '<': 4, '<=': 4, '>': 4, '>=': 4,
  '+': 5, '-': 5,
  '*': 6, '/': 6, '%': 6,
};

const statementStarts = new Set(['let', 'if', 'while', 'return', 'print', 'fn', '{']);

class ParseError extends Error {}

export function parse(source) {
  const { tokens, errors: lexErrors } = tokenize(source);
  const errors = [...lexErrors];
  const trace = [];
  let position = 0;
  let depth = 0;
  let traceTruncated = false;

  const peek = (offset = 0) => tokens[Math.min(position + offset, tokens.length - 1)];
  const at = (kind) => peek().kind === kind;
  const describe = (token) => (token.kind === 'eof' ? 'end of input' : `\`${token.text}\``);
  const note = (rule) => {
    if (trace.length < parserLimits.trace) trace.push({ rule, depth, token: describe(peek()), line: peek().line, col: peek().col });
    else traceTruncated = true;
  };
  const report = (message, token = peek()) => {
    if (errors.filter(({ stage }) => stage === 'parse').length < parserLimits.errors) {
      errors.push({ stage: 'parse', line: token.line, col: token.col, message });
    }
    throw new ParseError(message);
  };
  const expect = (kind, context) => {
    if (at(kind)) return tokens[position++];
    return report(`Expected ${kind === 'ident' ? 'a name' : `\`${kind}\``} ${context}, found ${describe(peek())}.`);
  };
  const enter = (rule) => {
    depth += 1;
    if (depth > parserLimits.depth) report(`Nesting is deeper than ${parserLimits.depth} levels.`);
    note(rule);
  };
  const leave = () => { depth -= 1; };
  const node = (kind, token, fields) => ({ kind, line: token.line, col: token.col, ...fields });

  function synchronize() {
    // Panic mode: discard tokens until a likely statement boundary.
    while (!at('eof')) {
      if (at(';')) { position += 1; return; }
      if (at('}') || statementStarts.has(peek().kind)) return;
      position += 1;
    }
  }

  function parseType() {
    if (at('int') || at('bool')) return tokens[position++].kind;
    return report(`Expected a type, \`int\` or \`bool\`, found ${describe(peek())}.`);
  }

  function parseProgram() {
    note('program');
    const functions = [];
    const body = [];
    while (!at('eof')) {
      const before = position;
      try {
        if (at('fn')) functions.push(parseFunction());
        else body.push(parseStatement());
      } catch (error) {
        if (!(error instanceof ParseError)) throw error;
        depth = 0;
        synchronize();
        if (at('}')) position += 1;
        if (position === before) position += 1;
      }
    }
    return { kind: 'Program', line: 1, col: 1, functions, body };
  }

  function parseFunction() {
    enter('function');
    const start = expect('fn', 'to start a function');
    const name = expect('ident', 'for the function name').text;
    expect('(', `after function name \`${name}\``);
    const params = [];
    if (!at(')')) {
      do {
        const token = expect('ident', 'for a parameter name');
        let type = null;
        if (at(':')) { position += 1; type = parseType(); }
        params.push({ name: token.text, annotation: type, line: token.line, col: token.col });
      } while (at(',') && ++position);
    }
    expect(')', 'to close the parameter list');
    let returnType = null;
    if (at(':')) { position += 1; returnType = parseType(); }
    const body = parseBlock();
    leave();
    return node('Function', start, { name, params, returnType, body });
  }

  function parseBlock() {
    enter('block');
    const open = expect('{', 'to open a block');
    const statements = [];
    while (!at('}') && !at('eof')) {
      const before = position;
      const savedDepth = depth;
      try {
        statements.push(parseStatement());
      } catch (error) {
        if (!(error instanceof ParseError)) throw error;
        depth = savedDepth;
        synchronize();
        if (position === before && !at('}')) position += 1;
      }
    }
    expect('}', `to close the block opened at line ${open.line}`);
    leave();
    return node('Block', open, { statements });
  }

  function parseStatement() {
    enter('statement');
    const token = peek();
    let result;
    if (at('let')) {
      position += 1;
      const name = expect('ident', 'after `let`');
      let type = null;
      if (at(':')) { position += 1; type = parseType(); }
      expect('=', `in the declaration of \`${name.text}\``);
      const init = parseExpression(0);
      expect(';', 'after the declaration');
      result = node('Let', token, { name: name.text, annotation: type, init });
    } else if (at('if')) {
      result = parseIf();
    } else if (at('while')) {
      position += 1;
      const cond = parseExpression(0);
      const body = parseBlock();
      result = node('While', token, { cond, body });
    } else if (at('return')) {
      position += 1;
      const value = parseExpression(0);
      expect(';', 'after the return value');
      result = node('Return', token, { value });
    } else if (at('print')) {
      position += 1;
      const value = parseExpression(0);
      expect(';', 'after the printed value');
      result = node('Print', token, { value });
    } else if (at('{')) {
      result = parseBlock();
    } else if (at('fn')) {
      report('Functions are declared at the top level, not inside a block.');
    } else if (at('ident') && peek(1).kind === '=') {
      position += 2;
      const value = parseExpression(0);
      expect(';', 'after the assignment');
      result = node('Assign', token, { name: token.text, value });
    } else {
      const expr = parseExpression(0);
      expect(';', 'after the expression');
      result = node('ExprStmt', token, { expr });
    }
    leave();
    return result;
  }

  function parseIf() {
    enter('if');
    const token = expect('if', 'to start a conditional');
    const cond = parseExpression(0);
    const then = parseBlock();
    let otherwise = null;
    if (at('else')) {
      position += 1;
      // Desugar `else if` into an else block holding one nested if.
      if (at('if')) {
        const nested = parseIf();
        otherwise = node('Block', nested, { statements: [nested] });
      } else {
        otherwise = parseBlock();
      }
    }
    leave();
    return node('If', token, { cond, then, else: otherwise });
  }

  // Precedence climbing: parse a unary operand, then absorb operators that bind at least as tightly as `minimum`.
  function parseExpression(minimum) {
    enter(`expression (binding power ≥ ${minimum})`);
    let left = parseUnary();
    while (precedence[peek().kind] !== undefined && precedence[peek().kind] >= minimum) {
      const operator = tokens[position++];
      const power = precedence[operator.kind];
      note(`binary ${operator.kind} (binding power ${power})`);
      const right = parseExpression(power + 1);
      left = node('Binary', operator, { op: operator.kind, left, right });
    }
    leave();
    return left;
  }

  function parseUnary() {
    if (at('-') || at('!')) {
      const operator = tokens[position++];
      enter(`unary ${operator.kind}`);
      const operand = parseUnary();
      leave();
      return node('Unary', operator, { op: operator.kind, operand });
    }
    return parsePrimary();
  }

  function parsePrimary() {
    enter('primary');
    const token = peek();
    let result;
    if (at('int-literal')) {
      position += 1;
      result = node('Int', token, { value: token.value });
    } else if (at('true') || at('false')) {
      position += 1;
      result = node('Bool', token, { value: token.kind === 'true' });
    } else if (at('ident')) {
      position += 1;
      if (at('(')) {
        position += 1;
        const args = [];
        if (!at(')')) {
          do { args.push(parseExpression(0)); } while (at(',') && ++position);
        }
        expect(')', `to close the call to \`${token.text}\``);
        result = node('Call', token, { callee: token.text, args });
      } else {
        result = node('Name', token, { name: token.text });
      }
    } else if (at('(')) {
      position += 1;
      result = parseExpression(0);
      expect(')', 'to close the parenthesised expression');
    } else {
      report(`Expected an expression, found ${describe(token)}.`);
    }
    leave();
    return result;
  }

  const program = parseProgram();
  return { program, tokens, errors, trace, traceTruncated };
}

// Render a syntax tree as nested labelled rows for text output and accessible tree views.
export function describeNode(node) {
  switch (node.kind) {
    case 'Program': return 'Program';
    case 'Function': return `Function ${node.name}(${node.params.map(({ name, annotation }) => (annotation ? `${name}: ${annotation}` : name)).join(', ')})${node.returnType ? `: ${node.returnType}` : ''}`;
    case 'Block': return 'Block';
    case 'Let': return `Let ${node.name}${node.annotation ? `: ${node.annotation}` : ''}`;
    case 'Assign': return `Assign ${node.name}`;
    case 'If': return 'If';
    case 'While': return 'While';
    case 'Return': return 'Return';
    case 'Print': return 'Print';
    case 'ExprStmt': return 'Expression statement';
    case 'Binary': return `Binary ${node.op}`;
    case 'Unary': return `Unary ${node.op}`;
    case 'Int': return `Int ${node.value}`;
    case 'Bool': return `Bool ${node.value}`;
    case 'Name': return `Name ${node.name}`;
    case 'Call': return `Call ${node.callee}`;
    default: return node.kind;
  }
}

export function children(node) {
  switch (node.kind) {
    case 'Program': return [...node.functions, ...node.body].map((child) => ['', child]);
    case 'Function': return [['body', node.body]];
    case 'Block': return node.statements.map((child) => ['', child]);
    case 'Let': return [['init', node.init]];
    case 'Assign': return [['value', node.value]];
    case 'If': return [['condition', node.cond], ['then', node.then], ...(node.else ? [['else', node.else]] : [])];
    case 'While': return [['condition', node.cond], ['body', node.body]];
    case 'Return': case 'Print': return [['value', node.value]];
    case 'ExprStmt': return [['expression', node.expr]];
    case 'Binary': return [['left', node.left], ['right', node.right]];
    case 'Unary': return [['operand', node.operand]];
    case 'Call': return node.args.map((arg, index) => [`argument ${index + 1}`, arg]);
    default: return [];
  }
}

export function treeRows(root, limit = 300) {
  const rows = [];
  const visit = (node, role, level) => {
    if (rows.length >= limit) return;
    rows.push({ level, role, label: describeNode(node), line: node.line, col: node.col, type: node.ty });
    for (const [childRole, child] of children(node)) visit(child, childRole, level + 1);
  };
  visit(root, '', 0);
  return rows;
}

// The same text without the brackets around the whole expression.
export const bare = (node) => ['Unary', 'Binary'].includes(node.kind) ? showExpression(node).slice(1, -1) : showExpression(node);

// Print an expression back as fully parenthesised source to make grouping visible.
export function showExpression(node) {
  switch (node.kind) {
    case 'Int': return String(node.value);
    case 'Bool': return String(node.value);
    case 'Name': return node.name;
    case 'Unary': return `(${node.op}${showExpression(node.operand)})`;
    case 'Binary': return `(${showExpression(node.left)} ${node.op} ${showExpression(node.right)})`;
    case 'Call': return `${node.callee}(${node.args.map(bare).join(', ')})`;
    default: return '?';
  }
}
