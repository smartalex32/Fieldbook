import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';

const blue = 'var(--chart-blue)';
const green = 'var(--chart-secondary)';
const amber = 'var(--chart-warning)';

function Box({ x, y, width = 124, label, detail, stroke = 'var(--line-strong)' }) {
  const height = detail ? 52 : 34;
  return <g>
    <rect x={x} y={y} width={width} height={height} rx="5" fill="var(--surface)" stroke={stroke} strokeWidth="2" />
    <text x={x + width / 2} y={y + 22} textAnchor="middle" fill="var(--text)" fontSize="15" fontWeight="600">{label}</text>
    {detail && <text x={x + width / 2} y={y + 41} textAnchor="middle" fill="var(--muted)" fontSize="12">{detail}</text>}
  </g>;
}

function Edge({ points, color = 'var(--chart-axis)', dashed = false, arrow = true }) {
  const [[x1, y1], [x2, y2]] = points.slice(-2);
  const angle = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
  return <g>
    <polyline points={points.map(point => point.join(',')).join(' ')} fill="none" stroke={color} strokeWidth="2" strokeDasharray={dashed ? '5 4' : undefined} />
    {arrow && <path d="M 0 0 L -7 -4 L -7 4 Z" transform={`translate(${x2} ${y2}) rotate(${angle})`} fill={color} />}
  </g>;
}

function Label({ x, y, children }) {
  return <text x={x} y={y} textAnchor="middle" fontSize="13" fill="var(--text)">{children}</text>;
}

function Pipeline() {
  const stages = [
    ['Source', 'characters', blue], ['Lexer', 'tokens', blue], ['Parser', 'syntax tree', blue],
    ['Checker', 'typed tree', blue], ['SSA IR', 'pass output', green], ['Bytecode', 'VM result', 'var(--chart-primary)'],
  ];
  return <>
    {stages.map(([label, detail, stroke], index) => <Box key={label} x={9 + index * 92} y={66} width={82} {...{ label, detail, stroke }} />)}
    {stages.slice(0, -1).map(([label], index) => <Edge key={label} points={[[91 + index * 92, 92], [100 + index * 92, 92]]} />)}
    <Label x={189} y={42}>Source and front end</Label>
    <Label x={418} y={42}>Middle end</Label>
    <Label x={510} y={42}>Runtime</Label>
    <Label x={189} y={146}>Lexical, syntax or type errors stop the build</Label>
    <Label x={464} y={146}>Compile to bytecode → run</Label>
  </>;
}

function ExpressionTrees() {
  const concrete = [[132, 49, 'E', -1], [51, 85, 'E', 0], [110, 85, '+', 0], [190, 85, 'T', 0],
    [51, 121, 'T', 1], [144, 121, 'T', 3], [190, 121, '*', 3], [236, 121, 'F', 3],
    [51, 157, 'F', 4], [144, 157, 'F', 5], [236, 157, 'n:4', 7], [51, 193, 'n:2', 8], [144, 193, 'n:3', 9]];
  const abstract = [[408, 65, '+', -1], [347, 119, '2', 0], [467, 119, '*', 0], [430, 174, '3', 2], [505, 174, '4', 2]];
  return <>
    <Label x={135} y={24}>Concrete parse tree</Label>
    <Label x={417} y={24}>Abstract syntax tree</Label>
    {[concrete, abstract].map((nodes, group) => <g key={group}>
      {nodes.map(([x, y, , parent], index) => parent >= 0 &&
        <Edge key={index} arrow={false} points={[[nodes[parent][0], nodes[parent][1] + 11], [x, y - 11]]} />)}
      {nodes.map(([x, y, label], index) => <g key={index}>
        <circle cx={x} cy={y} r={label.length > 1 ? 15 : 12} fill="var(--surface)" stroke={group ? green : blue} strokeWidth="2" />
        <Label x={x} y={y + 4}>{label}</Label>
      </g>)}
    </g>)}
  </>;
}

function Branch({ dominance }) {
  return <>
    <Edge points={[[280, 50], [280, 63], [141, 63], [141, 81]]} color={green} />
    <Edge points={[[280, 50], [280, 63], [419, 63], [419, 81]]} color={blue} dashed />
    <Edge points={[[141, 133], [141, 149], [280, 149], [280, 165]]} />
    <Edge points={[[419, 133], [419, 149], [280, 149], [280, 165]]} />
    <Box x={201} y={16} width={158} label="Entry · x < 0?" />
    <Box x={63} y={81} width={156} label="Then · true" detail="r₂ = 0 − x" stroke={green} />
    <Box x={341} y={81} width={156} label="Else · false" detail="r₃ = x" stroke={blue} />
    <Box x={143} y={165} width={274} label="Join" detail={dominance ? 'Entry is the closest block on both paths' : 'r₄ = φ(then: r₂, else: r₃)'} stroke={amber} />
  </>;
}

function StackFrames() {
  return <>
    <Box x={180} y={25} width={204} label="Callee · fact(2)" detail="argument k = 2 · operand values" stroke={blue} />
    <Box x={180} y={102} width={204} label="Caller · fact(3)" detail="local slots · saved resume address" stroke={green} />
    <Edge points={[[164, 129], [145, 129], [145, 51], [178, 51]]} color={blue} />
    <Edge points={[[384, 51], [413, 51], [413, 129], [386, 129]]} color={green} dashed />
    <Label x={101} y={96}>Call</Label>
    <Label x={450} y={96}>Return</Label>
    <Label x={280} y={179}>The top frame belongs to the most recent call.</Label>
  </>;
}

function LoopLiveness() {
  return <>
    <Edge points={[[280, 58], [280, 75]]} />
    <Edge points={[[225, 127], [225, 143], [140, 143], [140, 161]]} color={green} />
    <Edge points={[[335, 127], [335, 143], [420, 143], [420, 161]]} color={blue} dashed />
    <Edge points={[[63, 187], [38, 187], [38, 101], [201, 101]]} />
    <Box x={202} y={7} width={156} label="B0 · initialise" detail="Live in: n" />
    <Box x={202} y={75} width={156} label="B1 · i ≤ n?" detail="Live in: i, n, s" />
    <Box x={62} y={161} width={156} label="B2 · update" detail="Live in: i, n, s" stroke={green} />
    <Box x={342} y={161} width={156} label="B3 · return s" detail="Live in: s" stroke={blue} />
  </>;
}

function Targets() {
  const targets = [['Bytecode', 'stack machine', blue], ['Native code', 'processor instructions', green], ['WebAssembly', 'portable instructions', amber]];
  return <>
    <Box x={207} y={22} width={146} label="Checked program" />
    {targets.map(([label, detail, stroke], index) => {
      const x = 17 + index * 187;
      return <g key={label}>
        <Edge points={[[280, 56], [280, 83], [x + 76, 83], [x + 76, 109]]} color={stroke} />
        <Box x={x} y={110} width={152} {...{ label, detail, stroke }} />
      </g>;
    })}
  </>;
}

const pipeline = {
  title: 'From source to execution',
  caption: 'The lexer produces tokens, the parser builds a syntax tree and the checker resolves types. The compiler lowers the checked tree to intermediate code and can optimise it before emitting bytecode. The virtual machine executes the bytecode. A front-end diagnostic stops this pipeline before code generation.',
  drawing: <Pipeline />,
};
const expressionTrees = {
  title: 'Parse tree and abstract syntax tree for 2 + 3 × 4',
  caption: 'The concrete tree expands expressions (E), terms (T) and factors (F). A leaf such as n:2 is a number token with spelling 2. The abstract tree has five nodes. Addition has children 2 and multiplication, and multiplication has children 3 and 4. Both trees group multiplication first.',
  viewBox: '0 0 560 220',
  drawing: <ExpressionTrees />,
};
const figures = {
  'what-a-language-decides': pipeline,
  'compiler-pipeline': pipeline,
  'context-free-grammars': expressionTrees,
  'abstract-syntax-trees': expressionTrees,
  'stack-frames': {
    title: 'Caller and callee frames',
    caption: 'When fact(3) calls fact(2), the VM makes a new frame for the callee’s argument and local slots. The caller stays underneath with its resume address and saved state. Returning removes the callee and resumes the caller. The educational VM keeps operands on one shared stack.',
    viewBox: '0 0 560 200',
    drawing: <StackFrames />,
  },
  dominance: {
    title: 'Both paths to the join pass through entry',
    caption: 'The entry branches to either the then-block or the else-block. Both blocks lead to the join. Entry dominates the join because both paths pass through it. Neither branch dominates the join because there is a path through the other branch.',
    viewBox: '0 0 560 226',
    drawing: <Branch dominance />,
  },
  'static-single-assignment': {
    title: 'The absolute-value branch merges two versions of r',
    caption: 'The true branch defines r₂ as 0 − x. The false branch defines r₃ as x. At the join, the phi instruction selects the value associated with the predecessor just executed and defines a new version, r₄.',
    viewBox: '0 0 560 226',
    drawing: <Branch />,
  },
  'dataflow-analysis': {
    title: 'Liveness at the entry to each sum-loop block',
    caption: 'Only n is live on entry to B0. The condition block B1 and the update block B2 both need i, n and s. The exit block B3 needs only s. The B2-to-B1 edge carries the condition’s requirements around the loop.',
    viewBox: '0 0 560 228',
    drawing: <LoopLiveness />,
  },
  'choosing-an-execution-target': {
    title: 'Three execution targets for one checked program',
    caption: 'A bytecode virtual machine dispatches stack instructions, a processor runs native instructions, and a WebAssembly runtime validates portable instructions before executing them. The backend’s output determines which runtime can execute it.',
    drawing: <Targets />,
  },
};

export default function Illustration({ lesson }) {
  const figure = figures[lesson.id];
  if (!figure) return null;
  return <StaticFigure title={figure.title} caption={figure.caption} viewBox={figure.viewBox}>{figure.drawing}</StaticFigure>;
}
