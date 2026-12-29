const greek = Object.fromEntries(
  'alpha beta gamma delta epsilon zeta eta theta iota kappa lambda mu nu xi pi rho sigma tau upsilon phi chi psi omega Gamma Delta Theta Lambda Xi Pi Sigma Upsilon Phi Psi Omega'
    .split(' ').map((name, index) => [name, [...'αβγδεζηθικλμνξπρστυφχψωΓΔΘΛΞΠΣΥΦΨΩ'][index]]),
);

const functions = {
  sin: 'Sine of the angle.',
  cos: 'Cosine of the angle.',
  tan: 'Tangent of the angle.',
  sinh: 'Hyperbolic sine.',
  cosh: 'Hyperbolic cosine.',
  atan2: 'Angle of a vector from its two components, accounting for the quadrant.',
  arcsin: 'Inverse sine.',
  arccos: 'Inverse cosine.',
  arctan: 'Inverse tangent.',
  exp: 'Natural exponential function.',
  ln: 'Natural logarithm.',
  log: 'Logarithm. The subscript, when shown, gives its base.',
  max: 'Maximum value over the arguments or indicated set.',
  min: 'Minimum value over the arguments or indicated set.',
  argmax: 'Argument that gives the maximum value.',
  argmin: 'Argument that gives the minimum value.',
  det: 'Determinant of a square matrix.',
  diag: 'Forms or returns the diagonal, as specified by the expression.',
  Var: 'Variance, the expected squared deviation from the mean.',
  Cov: 'Covariance, which measures joint variation about the means.',
  Pr: 'Probability of the specified event.',
  arg: 'Argument, the angle of a complex value.',
  mod: 'Remainder after division by the modulus.',
  sinc: 'Sinc function, a sine divided by its scaled argument.',
};

const operators = {
  '∑': 'Sum of the indicated terms.',
  '∏': 'Product of the indicated terms.',
  '∫': 'Integral over the indicated variable or domain.',
  '∂': 'Partial derivative, taken with the other independent variables held fixed.',
  '∇': 'Differential operator used for gradients, divergence and curl.',
  '⊙': 'Element-by-element multiplication.',
};

const units = {
  A: 'Amperes, the unit of electric current.',
  cm: 'Centimetres, or hundredths of a metre.',
  dB: 'Decibels, a logarithmic measure of a ratio.',
  dBm: 'Decibels relative to one milliwatt.',
  dBW: 'Decibels relative to one watt.',
  deg: 'Degrees, a unit of angle.',
  GHz: 'Gigahertz, or billions of cycles per second.',
  Hz: 'Hertz, or cycles per second.',
  J: 'Joules, the unit of energy.',
  K: 'Kelvins, the unit of absolute temperature.',
  kg: 'Kilograms, the unit of mass.',
  kHz: 'Kilohertz, or thousands of cycles per second.',
  km: 'Kilometres, or thousands of metres.',
  kN: 'Kilonewtons, or thousands of newtons.',
  kW: 'Kilowatts, or thousands of watts.',
  kΩ: 'Kilohms, or thousands of ohms.',
  lm: 'Lumens, the unit of luminous flux.',
  lx: 'Lux, or lumens per square metre.',
  m: 'Metres, the unit of length.',
  MB: 'Megabytes, or millions of bytes.',
  MHz: 'Megahertz, or millions of cycles per second.',
  mm: 'Millimetres, or thousandths of a metre.',
  MW: 'Megawatts, or millions of watts.',
  ms: 'Milliseconds, or thousandths of a second.',
  mW: 'Milliwatts, or thousandths of a watt.',
  N: 'Newtons, the unit of force.',
  ns: 'Nanoseconds, or billionths of a second.',
  Pa: 'Pascals, the unit of pressure.',
  rad: 'Radians, a unit of angle.',
  s: 'Seconds, the unit of time.',
  sr: 'Steradians, the unit of solid angle.',
  V: 'Volts, the unit of electric potential difference.',
  W: 'Watts, the unit of power.',
  Ω: 'Ohms, the unit of electrical resistance.',
  μm: 'Micrometres, or millionths of a metre.',
  μs: 'Microseconds, or millionths of a second.',
};

export function notationKey(source) {
  return source.replace(/ϖ/g, '\\varpi').replace(/ℓ/g, '\\ell').normalize('NFKC')
    .replace(/\\([a-zA-Z]+)\s*/g, (command, name) => greek[name]
      ?? ({ varepsilon: 'ϵ', vartheta: 'ϑ', varphi: 'φ', varrho: 'ϱ', varsigma: 'ς',
        prime: '′', ell: 'ℓ', imath: 'ı', jmath: 'ȷ' }[name]
      ?? (/^(?:math[a-z]+|text|operatorname|boldsymbol|bm)$/.test(name) ? ''
        : Object.hasOwn(functions, name) ? name : command.trim())))
    // KaTeX writes an invisible mark (U+2061) after names such as max.
    .replace(/\\[,;:! ]|[{}\s\u2061]/g, '')
    .replace(/'/g, '′')
    .replace(/−/g, '-')
    .replace(/[ϵϑϕϱ]/g, char => ({ ϵ: 'ε', ϑ: 'θ', ϕ: 'φ', ϱ: 'ρ' })[char]);
}

// Definitions belong to the problem being read. Index the nearby prose before
// considering lesson-wide text, and never look in hidden practice answers.
function readDefinitions(text, offset) {
  const symbols = [...text.matchAll(/\\\(([^\n]+?)\\\)|\\\[([\s\S]+?)\\\]|(?<!\\)\$\$([\s\S]+?)\$\$|(?<![\\$])\$([^\n$]+?)\$/g)];
  const slots = symbols.map(match => notationKey(match.slice(1).find(value => value !== undefined)));
  let prose = '';
  let end = 0;
  symbols.forEach((match, index) => {
    prose += text.slice(end, match.index) + '\uE000' + index + '\uE001';
    end = match.index + match[0].length;
  });
  prose += text.slice(end);
  prose = prose.replace(/\*\*|__/g, '');

  const entries = new Map();
  const distances = new Map();
  const set = (index, key, phrase) => {
    const definition = phrase.trim().replace(/^(?:and\s+|the\s+)(?=\S)/i, '').replace(/[;:.]+$/, '');
    const distance = offset === undefined ? 0 : Math.abs(symbols[index].index - offset);
    if (key && /^(?:\\[a-z]+)?[\p{L}][\p{L}\p{N}_′^+-]*$/u.test(key)
      && /[\p{L}]/u.test(definition) && definition.length <= 180
      && !/\b(?:a|an|the|to|of|on|with|from|by|in|between|and|or|has|are|is)$/i.test(definition)) {
      if (distances.has(key) && distances.get(key) <= distance) return;
      distances.set(key, distance);
      entries.set(key, definition[0].toUpperCase() + definition.slice(1) + '.');
    }
  };

  for (const match of prose.matchAll(/\uE000(\d+)\uE001(?:\s*\([\p{L} -]{1,24}\))?\s+(is|are|denotes?|represents?|means?|names?|counts?|indexes?|labels?|has units of)\s+(.+?)(?=[.;!?](?!\d)|,\s*(?:and|where|\uE000)|\s+and\s+\uE000|\uE000|$)/giu)) {
    const [, index, verb, value] = match;
    // A numerical assignment describes a particular example, not the symbol.
    if (/^(?:\d|[+-]\d|(?:then|now|also|never|only|always|often|about|approximately|equal|given|set|chosen|bounded|written|shown|defined|used|greater|less|large|small)\b|\w+ than\b)/i.test(value)) continue;
    set(index, slots[index], /^(?:counts?|indexes?|labels?|has units of)$/i.test(verb) ? verb + ' ' + value : value);
  }

  // Match names introduced before their notation, including the left side of
  // a formula immediately following a quantity name.
  for (const match of prose.matchAll(/\b(?:the|a|an|its|where|with|here|time|called|denoted by)\s+([\p{L}][\p{L}’' -]{0,52}?)\s*(?:\(\s*|(?:\bis\s+)?)(\uE000(\d+)\uE001)(?=[\s,.;:)]|$)/giu)) {
    const [, phrase, , index] = match;
    const key = slots[index];
    if (entries.has(key) || /\b(?:was|were|has|have|takes?|gives?|yields?|of|in|from|for|and|by|on|to|is)\b/i.test(phrase)) continue;
    set(index, key.split(/=|≈|\\approx|\\equiv/)[0], phrase);
  }
  return entries;
}

function readTerms(root, names) {
  const terms = new Map();
  function add(key, element, kind, base) {
    const normalized = notationKey(key);
    const role = kind === 'normal' && Object.hasOwn(units, normalized) ? 'unit' : kind;
    const id = ['unit', 'double-struck', 'differential', 'transpose'].includes(role) ? role + ':' + normalized : normalized;
    if (normalized && !terms.has(id)) {
      terms.set(id, { id, key: normalized, element, kind, base: base && notationKey(base) });
    }
  }
  function row(parts, name = 'mrow') {
    const element = root.ownerDocument.createElementNS(root.namespaceURI, name);
    element.append(...parts.map(part => part.cloneNode(true)));
    return element;
  }
  function isUprightLetter(element) {
    return element?.localName === 'mi' && element.getAttribute('mathvariant') === 'normal'
      && /^[\p{L}]$/u.test(element.textContent);
  }
  const accents = { '^': 'hat', 'ˆ': 'hat', '‾': 'bar', 'ˉ': 'bar', '˜': 'tilde', '~': 'tilde',
    '˙': 'dot', '¨': 'ddot', '→': 'vec' };
  function identifier(element) {
    if (!element) return null;
    if (element.localName === 'mi' && /\p{L}/u.test(element.textContent)) return element.textContent;
    if (element.localName === 'mtext' && names.has(notationKey(element.textContent))) return element.textContent;
    if (element.localName === 'mrow' && element.children.length && [...element.children].every(isUprightLetter)) {
      return element.textContent;
    }
    const [base, script] = element.children;
    if (!base || !script) return null;
    if (element.localName === 'msub') {
      const key = identifier(base);
      return key && key + '_' + script.textContent;
    }
    if (element.localName === 'mover' && Object.hasOwn(accents, script.textContent)) {
      const key = identifier(base);
      return key && '\\' + accents[script.textContent] + key;
    }
    return null;
  }
  /** Splits a squared quantity such as x² or x_i² into the quantity and its power. */
  function withoutPower(element) {
    const parts = [...element.children];
    if (element.localName === 'msup') return { quantity: parts[0], power: parts[1] };
    if (element.localName === 'msubsup') return { quantity: row(parts.slice(0, 2), 'msub'), power: parts[2] };
    return { quantity: element };
  }
  function visit(element) {
    const children = [...element.children];
    const [first, second] = children;
    switch (element.localName) {
      case 'annotation':
      case 'mn':
        return;
      case 'mo':
        if (Object.hasOwn(operators, element.textContent)) add(element.textContent, element, 'operator');
        return;
      case 'mtext': {
        const key = notationKey(element.textContent);
        if (names.has(key) || Object.hasOwn(units, key)) add(key, element, 'normal');
        return;
      }
      case 'mi': {
        const key = element.textContent.trim();
        if (Object.hasOwn(operators, key)) {
          add(key, element, 'operator');
          return;
        }
        if (!/[\p{L}]/u.test(key)) return;
        if (key === 'd' && !names.has('d') && /∫|d\S*\/d\S|\\frac\s*\{d[^}]*\}\s*\{d/u.test(root.firstElementChild.textContent)) {
          add(key, element, 'differential');
        } else {
          const variant = element.getAttribute('mathvariant');
          // KaTeX also renders capital Greek variables upright. A standalone
          // omega can be a quantity, while omega after a number denotes ohms.
          const previous = element.previousElementSibling;
          const numeric = previous?.localName === 'mspace' ? previous.previousElementSibling : previous;
          add(key, element, key === 'Ω' && numeric?.localName !== 'mn' ? 'greek' : variant);
        }
        return;
      }
      case 'msub':
      case 'msubsup': {
        const base = identifier(first);
        if (base && second) {
          if (Object.hasOwn(functions, base)) {
            visit(first);
            visit(second);
          } else {
            const subscripted = element.localName === 'msub' ? element : row(children.slice(0, 2), 'msub');
            add(base + '_' + second.textContent, subscripted, undefined, base);
          }
          if (children[2]) visit(children[2]);
          return;
        }
        break;
      }
      case 'msup':
        if (second?.textContent === '′' && first?.localName === 'mi') {
          add(identifier(first) + '′', element, 'derivative', identifier(first));
          return;
        }
        if (second?.textContent === '⊤' || (second?.textContent === 'T'
          && (first?.getAttribute('mathvariant') === 'bold' || second.getAttribute('mathvariant') === 'sans-serif'))) {
          visit(first);
          add(second.textContent, second, 'transpose');
          return;
        }
        break;
      case 'mover':
        if (identifier(element)) {
          add(identifier(element), element, accents[second.textContent], identifier(first));
          return;
        }
        break;
    }
    for (let index = 0; index < children.length; index++) {
      const part = children[index];
      const next = children[index + 1];
      if (part.localName === 'mi' && part.textContent === 'Δ'
        && /^(?:mi|msub|mover|msup|msubsup)$/.test(next?.localName)) {
        const { quantity, power } = withoutPower(next);
        const base = identifier(quantity);
        if (base) {
          add('Δ' + base, row([part, quantity]), 'change', base);
          if (power) visit(power);
          index++;
        } else {
          visit(part);
        }
      } else if (part.localName === 'mi' && part.textContent === 'μ' && isUprightLetter(next)
        && Object.hasOwn(units, 'μ' + next.textContent)) {
        add('μ' + next.textContent, row([part, next]), 'normal');
        index++;
      } else if (isUprightLetter(part) && isUprightLetter(next)) {
        const letters = [part];
        while (isUprightLetter(children[index + 1])) {
          index++;
          letters.push(children[index]);
        }
        add(letters.map(letter => letter.textContent).join(''), row(letters), 'normal');
      } else {
        const acronym = readAcronym(children, index, names);
        if (acronym) {
          add(acronym.key, row(children.slice(index, acronym.end)));
          index = acronym.end - 1;
        } else {
          visit(part);
        }
      }
    }
  }

  visit(root);
  return [...terms.values()];
}

function readAcronym(elements, index, names) {
  let key = '';
  let match;
  for (let end = index; end < elements.length; end++) {
    const element = elements[end];
    if (element.localName !== 'mi' || !/^[A-Z]$/.test(element.textContent)) break;
    key += element.textContent;
    if (key.length > 1 && names.has(key)) match = { key, end: end + 1 };
  }
  return match;
}

const notationRoles = {
  differential: 'Differential, marking a small change in the following quantity.',
  transpose: 'Transpose, which exchanges rows and columns.',
};

const numberSets = {
  R: 'Set of real numbers.',
  C: 'Set of complex numbers.',
  Z: 'Set of integers.',
  N: 'Set of natural numbers.',
};

const constants = {
  e: 'Euler’s number, the base of the natural exponential.',
  π: 'Pi, the ratio of a circle’s circumference to its diameter.',
};

const modifiers = {
  derivative: 'Derivative of',
  change: 'Change or difference in',
  dot: 'Time derivative of',
  ddot: 'Second time derivative of',
  hat: 'Estimate or normalized form of',
  bar: 'Average or conjugate of',
  tilde: 'Approximate or transformed form of',
  vec: 'Vector form of',
};

export function equationTerms(math, { source = '', offset, sources = [], notation = {}, glossary = [] } = {}) {
  const nearby = readDefinitions(source, offset);
  const lesson = new Map();
  for (const text of sources) {
    for (const [key, explanation] of readDefinitions(text)) {
      if (!lesson.has(key)) lesson.set(key, explanation);
    }
  }
  const authored = new Map(Object.entries(notation).map(([symbol, text]) => [notationKey(symbol), text]));
  const aliases = new Map(glossary.flatMap(([names, definition]) => names.map(name => [notationKey(name), definition])));
  const terms = readTerms(math, new Set([...authored.keys(), ...nearby.keys(), ...lesson.keys(), ...aliases.keys()]));
  const lookup = key => authored.get(key) ?? nearby.get(key) ?? lesson.get(key) ?? aliases.get(key);

  return terms.map(({ id, key, element, kind, base }) => {
    const baseDefinition = lookup(base) ?? (base && key.includes('_') ? lookup(base + '_i') : undefined);
    const modifier = Object.hasOwn(modifiers, kind) ? modifiers[kind] : undefined;
    const explanation = (Object.hasOwn(notationRoles, kind) ? notationRoles[kind] : undefined)
      ?? (kind === 'operator' ? operators[key] : undefined)
      ?? (kind === 'double-struck' && Object.hasOwn(numberSets, key) ? numberSets[key] : undefined)
      ?? (Object.hasOwn(functions, key) ? functions[key] : undefined)
      ?? (kind === 'normal' && Object.hasOwn(units, key) ? units[key] : undefined)
      ?? lookup(key)
      ?? (key === 'O' && element.nextElementSibling?.textContent === '('
        ? 'Order notation for how an upper bound grows or shrinks with its argument.' : undefined)
      ?? (kind === 'greek' && key === 'Ω' ? units.Ω : undefined)
      ?? (Object.hasOwn(constants, key) ? constants[key] : undefined)
      ?? (baseDefinition && (modifier ? modifier + ' ' + baseDefinition.replace(/^[A-Z](?=[a-z])/, c => c.toLowerCase())
        : baseDefinition + ' The subscript identifies the indexed case.'));
    return { id, key, symbol: element.outerHTML, explanation };
  });
}
