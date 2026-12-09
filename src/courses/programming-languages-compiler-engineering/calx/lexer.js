// Calx lexer. Turns bounded source text into tokens with line and column positions.
// Pure JavaScript with no evaluation of learner text. Limits keep every lab responsive.

export const limits = {
  sourceCharacters: 4000,
  tokens: 1500,
  errors: 20,
};

export const keywords = new Set(['fn', 'let', 'if', 'else', 'while', 'return', 'print', 'true', 'false', 'int', 'bool']);

// Longest match first: two-character operators are tried before their one-character prefixes.
const operators = ['==', '!=', '<=', '>=', '&&', '||', '+', '-', '*', '/', '%', '<', '>', '=', '!', '(', ')', '{', '}', ',', ';', ':'];

export const INT_MAX = 2147483647;

function isDigit(ch) { return ch >= '0' && ch <= '9'; }
function isIdentStart(ch) { return (ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z') || ch === '_'; }
function isIdentPart(ch) { return isIdentStart(ch) || isDigit(ch); }

export function tokenize(source) {
  const tokens = [];
  const errors = [];
  const text = String(source ?? '');
  if (text.length > limits.sourceCharacters) {
    errors.push({ stage: 'lex', line: 1, col: 1, message: `Source is ${text.length} characters. The lab accepts at most ${limits.sourceCharacters}.` });
    return { tokens: [{ kind: 'eof', text: '', line: 1, col: 1, start: 0, end: 0 }], errors };
  }
  let index = 0;
  let line = 1;
  let col = 1;
  const advance = (count) => {
    for (let i = 0; i < count; i += 1) {
      if (text[index] === '\r' || (text[index] === '\n' && text[index - 1] !== '\r')) {
        line += 1;
        col = 1;
      } else if (text[index] !== '\n') {
        col += 1;
      }
      index += 1;
    }
  };
  const fail = (message, atLine, atCol) => {
    if (errors.length < limits.errors) errors.push({ stage: 'lex', line: atLine, col: atCol, message });
  };

  while (index < text.length) {
    if (tokens.length >= limits.tokens) {
      fail(`More than ${limits.tokens} tokens. Shorten the program.`, line, col);
      break;
    }
    const ch = text[index];
    if (ch === ' ' || ch === '\t' || ch === '\r' || ch === '\n') { advance(1); continue; }
    if (ch === '/' && text[index + 1] === '/') {
      while (index < text.length && text[index] !== '\n' && text[index] !== '\r') advance(1);
      continue;
    }
    const start = index;
    const startLine = line;
    const startCol = col;
    if (isDigit(ch)) {
      let end = index;
      while (end < text.length && isDigit(text[end])) end += 1;
      if (end < text.length && isIdentStart(text[end])) {
        while (end < text.length && isIdentPart(text[end])) end += 1;
        const lexeme = text.slice(start, end);
        fail(`\`${lexeme}\` mixes digits and letters. Names must start with a letter or underscore.`, startLine, startCol);
        advance(end - index);
        continue;
      }
      const lexeme = text.slice(start, end);
      advance(end - index);
      const value = Number(lexeme);
      if (value > INT_MAX) {
        fail(`Integer literal ${lexeme} is larger than ${INT_MAX}, the largest Calx int.`, startLine, startCol);
        tokens.push({ kind: 'int-literal', text: lexeme, value: 0, line: startLine, col: startCol, start, end });
      } else {
        tokens.push({ kind: 'int-literal', text: lexeme, value, line: startLine, col: startCol, start, end });
      }
      continue;
    }
    if (isIdentStart(ch)) {
      let end = index;
      while (end < text.length && isIdentPart(text[end])) end += 1;
      const lexeme = text.slice(start, end);
      advance(end - index);
      const kind = keywords.has(lexeme) ? lexeme : 'ident';
      tokens.push({ kind, text: lexeme, line: startLine, col: startCol, start, end: index });
      continue;
    }
    const op = operators.find((candidate) => text.startsWith(candidate, index));
    if (op) {
      advance(op.length);
      tokens.push({ kind: op, text: op, line: startLine, col: startCol, start, end: index });
      continue;
    }
    const character = String.fromCodePoint(text.codePointAt(index));
    const shown = ch === '"' || ch === "'" ? `${ch} (Calx has no string literals)` : character;
    fail(`Unexpected character ${shown}.`, startLine, startCol);
    advance(character.length);
  }
  tokens.push({ kind: 'eof', text: '', line, col, start: index, end: index });
  return { tokens, errors };
}

export function tokenCategory(kind) {
  if (kind === 'int-literal') return 'integer literal';
  if (kind === 'ident') return 'identifier';
  if (kind === 'eof') return 'end of input';
  if (kind === 'true' || kind === 'false') return 'boolean literal';
  if (keywords.has(kind)) return 'keyword';
  if ('(){},;:'.includes(kind)) return 'punctuation';
  return 'operator';
}
