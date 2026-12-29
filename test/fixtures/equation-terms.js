import katex from 'katex';
import { equationTerms } from '../../src/components/lesson/equation-notation.js';

/*
 * Runs the resolver behind the equation tooltip in Node. The resolver reads the MathML that KaTeX writes,
 * so this file has just enough of a document to hold that MathML.
 */

const entities = { amp: '&', lt: '<', gt: '>', quot: '"', '#x27': '\'' };
const decode = text => text.replace(/&(amp|lt|gt|quot|#x27);/g, (_, name) => entities[name]);

class Node {
  constructor(localName, attributes = {}) {
    Object.assign(this, { localName, attributes, nodes: [], parent: null, ownerDocument: { createElementNS: (_, name) => new Node(name) } });
  }
  append(...nodes) {
    for (const node of nodes) {
      if (node instanceof Node) node.parent = this;
      this.nodes.push(node);
    }
  }
  get children() { return this.nodes.filter(node => node instanceof Node); }
  get firstElementChild() { return this.children[0] ?? null; }
  get textContent() { return this.nodes.map(node => node instanceof Node ? node.textContent : node).join(''); }
  get previousElementSibling() { return this.sibling(-1); }
  get nextElementSibling() { return this.sibling(1); }
  get outerHTML() { return `<${this.localName}>${this.textContent}</${this.localName}>`; }
  sibling(step) {
    const row = this.parent?.children ?? [];
    return row[row.indexOf(this) + step] ?? null;
  }
  getAttribute(name) { return this.attributes[name] ?? null; }
  cloneNode() {
    const copy = new Node(this.localName, this.attributes);
    copy.append(...this.nodes.map(node => node instanceof Node ? node.cloneNode() : node));
    return copy;
  }
}

function readMath(tex, displayMode) {
  const html = katex.renderToString(tex, { displayMode, output: 'mathml' });
  const root = new Node('root');
  let open = root;
  for (const [, closing, name, attributes, selfClosing, text] of html.matchAll(/<(\/?)([\w-]+)([^>]*?)(\/?)>|([^<]+)/g)) {
    if (text !== undefined) open.append(decode(text));
    else if (closing) open = open.parent;
    else {
      const node = new Node(name, Object.fromEntries([...attributes.matchAll(/([\w:-]+)="([^"]*)"/g)].map(([, key, value]) => [key, decode(value)])));
      open.append(node);
      if (!selfClosing) open = node;
    }
  }
  const find = node => node.localName === 'math' ? node : node.children.map(find).find(Boolean);
  return find(root);
}

const delimited = /\\\(([\s\S]+?)\\\)|\\\[([\s\S]+?)\\\]/g;
const dollars = /(?<!\\)\$\$([\s\S]+?)\$\$|(?<![\\$])\$([^\n$]+?)\$/g;

/** Every passage a lesson can show, with whether it is written in Markdown. */
function passages(lesson) {
  const { markdown } = lesson;
  const rich = [lesson.outcome, lesson.relevance, lesson.intuition, lesson.applications, lesson.takeaways, lesson.labModelNote,
    ...lesson.concepts.flatMap(({ text, derivation, details }) => [text, derivation, details]),
    ...(lesson.examples ?? []).flatMap(({ context, comparison = [], text }) => [context, ...comparison.map(passage => passage.text), text]),
    ...lesson.questions.map(question => question.answer)];
  const plain = [lesson.title, lesson.summary, lesson.labPrompt, ...lesson.concepts.map(concept => concept.title), ...lesson.questions.map(question => question.prompt),
    ...(lesson.knowledgeCheck?.questions ?? []).flatMap(question => [question.prompt, question.explanation, ...question.choices])];
  return [...rich.map(text => [text, markdown]), ...plain.map(text => [text, false])].filter(([text]) => text);
}

const lessonScope = lesson => ({
  notation: lesson.equationNotation,
  sources: [lesson.summary, lesson.intuition, lesson.outcome,
    ...lesson.concepts.flatMap(({ title, text, derivation, details }) => [title, text, derivation, details]),
    ...(lesson.examples ?? []).map(example => example.text), lesson.applications, lesson.takeaways, lesson.labModelNote].filter(Boolean),
});

/** Terms of every equation of an indexed course, as the tooltips list them: { where, tex, key, explanation }. */
export function courseEquationTerms(course) {
  const found = [];
  function read(where, text, markdown, scope) {
    // Shell variables and SQL placeholders in code are literal dollars. Keep offsets for nearby prose.
    const prose = markdown ? text.replace(/(`+)[\s\S]*?\1/g, code => code.replaceAll('$', ' ')) : text;
    for (const match of prose.matchAll(markdown ? dollars : delimited)) {
      const display = markdown ? match[1] !== undefined : match[2] !== undefined;
      const tex = (match[1] ?? match[2]).trim();
      for (const { id, key, explanation } of equationTerms(readMath(tex, display), { ...scope, source: text, offset: match.index, glossary: course.glossary })) {
        found.push({ where, tex, id, key, explanation });
      }
    }
  }
  for (const lesson of course.lessons) {
    for (const [text, markdown] of passages(lesson)) read(lesson.id, text, markdown, lessonScope(lesson));
  }
  for (const { title, text, lessonId } of [...(course.reference?.sheet ?? []), ...(course.reference?.equations ?? [])]) {
    read('reference: ' + title, text, false, lessonId ? lessonScope(course.lessonsById.get(lessonId)) : {});
  }
  for (const assessment of course.assessments?.values() ?? []) {
    for (const question of assessment.questions) {
      for (const text of [question.prompt, question.explanation, ...question.choices]) {
        read(assessment.id, text, false, question.lessonId ? lessonScope(course.lessonsById.get(question.lessonId)) : {});
      }
    }
  }
  return found;
}
