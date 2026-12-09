// Run the Calx front end: tokens, syntax tree and static checks. Later stages run only when
// the front end reports no errors, mirroring how a compiler stops before generating code.

import { parse } from './parser.js';
import { check } from './check.js';

export function compileFrontEnd(source, inputs = []) {
  const parsed = parse(source);
  const syntaxOk = parsed.errors.length === 0;
  const checked = syntaxOk ? check(parsed.program, { inputs }) : null;
  const errors = [...parsed.errors, ...(checked?.errors ?? [])];
  return {
    ...parsed,
    checked,
    errors,
    ok: errors.length === 0,
  };
}

export function formatError({ stage, line, col, message }) {
  const stageName = { lex: 'Lexical', parse: 'Syntax', names: 'Name', types: 'Type', flow: 'Flow' }[stage] ?? 'Error';
  return `${stageName} error at ${line}:${col}: ${message}`;
}
