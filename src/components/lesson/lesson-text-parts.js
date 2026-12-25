// Inline markup that course text may use wherever it is shown, including titles,
// questions and choices that never pass through the Markdown renderer.
// A closing dollar sign follows a non-space and never precedes a digit, so prices stay text.
const inlinePattern = new RegExp([
  '`([^`\\n]+)`',
  '\\\\\\(([\\s\\S]+?)\\\\\\)',
  '\\\\\\[([\\s\\S]+?)\\\\\\]',
  '(?<![\\\\$\\w])\\$(?![\\s$])([^$\\n]*?[^\\s$\\\\])\\$(?![\\d$])',
  '\\*\\*(?![\\s*])((?:[^*]|\\*(?!\\*))*?[^\\s*])\\*\\*',
].join('|'), 'g');

export function lessonTextParts(text, start = 0) {
  const parts = [];
  let end = 0;
  function addText(until) {
    if (until > end) parts.push({ type: 'text', value: text.slice(end, until), offset: start + end });
  }
  for (const match of text.matchAll(inlinePattern)) {
    const [whole, code, inline, display, dollar, strong] = match;
    const offset = start + match.index;
    addText(match.index);
    if (code !== undefined) parts.push({ type: 'code', value: code, offset });
    else if (strong !== undefined) parts.push({ type: 'strong', parts: lessonTextParts(strong, offset + 2), offset });
    else parts.push({ type: 'math', value: inline ?? display ?? dollar, displayMode: display !== undefined, offset });
    end = match.index + whole.length;
  }
  addText(text.length);
  return parts;
}
