import React from 'react';

export const primary = 'var(--chart-primary)';
export const secondary = 'var(--chart-secondary)';
export const axis = 'var(--chart-axis)';
export const grid = 'var(--chart-grid)';

export function Label({ x, y, children, size = 14, anchor = 'middle' }) {
  return <text x={x} y={y} fill="var(--text)" textAnchor={anchor} fontSize={size}>{children}</text>;
}

export function Arrow({ x, y, endX, endY, color = axis }) {
  const angle = Math.atan2(endY - y, endX - x);
  const head = offset => [endX - 7 * Math.cos(angle + offset), endY - 7 * Math.sin(angle + offset)];
  const [leftX, leftY] = head(-0.55);
  const [rightX, rightY] = head(0.55);
  return (
    <path d={['M', x, y, 'L', endX, endY, 'M', leftX, leftY, 'L', endX, endY, 'L', rightX, rightY].join(' ')}
          fill="none" stroke={color} strokeWidth="1.8" />
  );
}

function Svd() {
  return (
    <>
      {[{ x: 92, rx: 43, rotation: 0 }, { x: 280, rx: 65, rotation: 0 }, { x: 468, rx: 65, rotation: -34 }].map(({ x, rx, rotation }, index) => (
        <g key={x}>
          <g transform={'translate(' + x + ' 91) rotate(' + rotation + ')'}>
            <ellipse rx={rx} ry={index === 0 ? 43 : 24} fill="var(--surface-muted)" stroke={primary} strokeWidth="2" />
            <Arrow x={0} y={0} endX={rx} endY={0} color={primary} />
            <Arrow x={0} y={0} endX={0} endY={index === 0 ? -43 : -24} color={secondary} />
          </g>
          <Label x={x} y={167}>{['Rotated unit circle', 'Scale along axes', 'Rotate into output'][index]}</Label>
        </g>
      ))}
      <Arrow x={153} y={91} endX={202} endY={91} />
      <Arrow x={356} y={91} endX={403} endY={91} />
      <path d="M24 194H536" stroke={grid} />
      <Label x={24} y={219} anchor="start">Forward values in the autodiff example</Label>
      {[
        [61, 241, 'θ₁ = 2.0'], [61, 279, 'θ₂ = 0.5'],
        [213, 247, 'Product = 1.0'], [213, 293, 'sin(θ₁) = 0.909'],
        [368, 247, 'log(product) = 0'], [494, 273, 'Sum = 0.909'],
      ].map(([x, y, label]) => <Label key={label} x={x} y={y} size={12}>{label}</Label>)}
      <Arrow x={96} y={237} endX={160} endY={244} color={primary} />
      <Arrow x={96} y={271} endX={160} endY={248} color={primary} />
      <Arrow x={76} y={247} endX={152} endY={286} color={primary} />
      <Arrow x={265} y={243} endX={304} endY={243} color={primary} />
      <Arrow x={426} y={249} endX={456} endY={263} color={primary} />
      <Arrow x={274} y={288} endX={455} endY={274} color={primary} />
      <Label x={280} y={325} size={13}>In reverse, the two paths into θ₁ contribute to the same derivative.</Label>
    </>
  );
}

function Penalties() {
  return (
    <>
      {[146, 414].map((x, index) => (
        <g key={x} transform={'translate(' + x + ', 91)'}>
          <path d="M-72 0H72M0-68V67" stroke={axis} fill="none" />
          {index === 0
            ? <path d="M0-55L55 0L0 55L-55 0Z" fill="var(--surface-muted)" stroke={primary} strokeWidth="2" />
            : <circle r="51" fill="var(--surface-muted)" stroke={secondary} strokeWidth="2" />}
          <Label x={64} y={-8}>w₁</Label>
          <Label x={14} y={-56}>w₂</Label>
          <Label x={0} y={84}>{index === 0 ? 'L₁ constraint' : 'L₂ constraint'}</Label>
        </g>
      ))}
    </>
  );
}

function Ravine() {
  const steps = [[90, 54], [131, 114], [173, 70], [216, 106], [246, 80], [275, 101], [304, 87]];
  return (
    <>
      {[0.37, 0.61, 0.82, 1].map(scale => <ellipse key={scale} cx="322" cy="92" rx={230 * scale} ry={67 * scale} fill="none" stroke={grid} strokeWidth="2" />)}
      <path d={'M' + steps.map(point => point.join(' ')).join('L')} fill="none" stroke={primary} strokeWidth="2" />
      <path d="M90 54Q172 112 232 92T322 92" fill="none" stroke={secondary} strokeWidth="2" strokeDasharray="5 4" />
      {steps.map(([x, y]) => <circle key={x} cx={x} cy={y} r="3" fill={primary} />)}
      <circle cx="322" cy="92" r="4" fill={secondary} />
      <Label x={280} y={182}>Narrow curvature creates side-to-side updates</Label>
    </>
  );
}

function Scatter({ variant }) {
  const points = Array.from({ length: 22 }, (_, index) => {
    const position = index / 21 - 0.5;
    const noise = Math.sin(index * 2.38) * 17;
    if (variant === 'clusters') return [145 + position * 160, 114 - position * 100 + noise];
    if (variant === 'margin') return [90 + (index % 5) * 23 + noise, 44 + (index % 7) * 17];
    return [124 + position * 161, 107 - position * 101 + noise];
  });
  return (
    <>
      <path d="M49 20V165H522" stroke={axis} fill="none" />
      {variant === 'clusters' && (
        <>
          <ellipse cx="145" cy="114" rx="91" ry="19" transform="rotate(-32 145 114)" fill="none" stroke={primary} strokeWidth="2" />
          <ellipse cx="357" cy="86" rx="91" ry="19" transform="rotate(-32 357 86)" fill="none" stroke={secondary} strokeWidth="2" />
        </>
      )}
      {variant === 'margin' && (
        <>
          <path d="M245 20V164M311 20V164" stroke={axis} strokeDasharray="4 4" />
          <path d="M278 20V164" stroke={axis} strokeWidth="2" />
          <Label x={278} y={189}>Margin and decision boundary</Label>
        </>
      )}
      {variant === 'split' && (
        <>
          <path d="M273 20V165M273 92H521" stroke={axis} strokeDasharray="5 4" strokeWidth="2" />
          <Label x={278} y={189}>Axis-aligned feature tests</Label>
        </>
      )}
      {variant === 'pca' && (
        <>
          <Arrow x={135} y={174} endX={400} endY={11} color={secondary} />
          <Label x={481} y={23}>Projection axis</Label>
        </>
      )}
      {points.map(([x, y], index) => (
        <g key={index}>
          <circle cx={x + (variant === 'pca' ? 112 : 0)} cy={y} r="3.2" fill={primary} />
          {variant !== 'pca' && <circle cx={x + 212} cy={Math.max(23, y - 28)} r="3.2" fill={secondary} />}
        </g>
      ))}
    </>
  );
}

function ReceptiveField() {
  return (
    <>
      {[5, 3, 1].map((size, index) => (
        <g key={size} transform={'translate(' + (90 + 190 * index) + ', 82)'}>
          {Array.from({ length: size ** 2 }, (_, cell) => (
            <rect key={cell} x={((cell % size) - size / 2) * 18} y={(Math.floor(cell / size) - size / 2) * 18}
                  width="18" height="18" fill={index === 1 ? 'var(--surface-muted)' : 'var(--plot)'} stroke={index === 2 ? primary : axis} />
          ))}
          <Label x={0} y={79}>{size + ' × ' + size}</Label>
        </g>
      ))}
      <Arrow x={148} y={82} endX={238} endY={82} />
      <Arrow x={318} y={82} endX={443} endY={82} />
    </>
  );
}

export const scenes = {
  'foundations-math-vectors': {
    title: 'Singular directions and an autodiff graph',
    caption: 'The top panel shows axis scaling between orthogonal transformations. In the lower panel, the first input reaches the output through both a product and a sine. Reverse-mode differentiation adds the contribution from each path.',
    viewBox: '0 0 560 345',
    Draw: Svd,
  },
  'foundations-sup-erm': {
    title: 'Lasso and ridge constraint geometry',
    caption: 'The diamond has corners on the coordinate axes where one coefficient is zero. The circular ridge constraint has no such corners.',
    Draw: Penalties,
  },
  'foundations-sup-opt': {
    title: 'Updates across a narrow loss ravine',
    caption: 'Illustrative trajectories. A step chosen for the shallow direction can bounce across the steeper axis. The contours show how the two directions have different curvature.',
    Draw: Ravine,
  },
  'classical-tk-trees': {
    title: 'Rectangular partitions from individual splits',
    caption: 'Each decision node tests one feature. A second split applies only to the region routed to that branch, producing axis-aligned decision regions.',
    Draw: () => <Scatter variant="split" />,
  },
  'classical-tk-kernels': {
    title: 'A separating line and its margins',
    caption: 'The solid line is the decision boundary. The two dashed lines mark its margins. Nearby training samples constrain where the boundary can move.',
    Draw: () => <Scatter variant="margin" />,
  },
  'classical-unsup-cluster': {
    title: 'Elongated groups and covariance',
    caption: 'The illustrative ellipses show why a covariance matrix can describe both the orientation and spread of a group. Distance to the mean alone misses that orientation.',
    Draw: () => <Scatter variant="clusters" />,
  },
  'classical-unsup-dimred': {
    title: 'Projecting a cloud onto its dominant direction',
    caption: 'PCA preserves the direction with the greatest variance. The one-dimensional coordinates are the positions of the samples along the projection axis.',
    Draw: () => <Scatter variant="pca" />,
  },
  'dl-ib-cnn': {
    title: 'From an output pixel to its receptive field',
    caption: 'At unit stride and with no dilation, a 3 × 3 neighborhood in the first layer draws on a 5 × 5 region of the original input when a second 3 × 3 layer is applied.',
    Draw: ReceptiveField,
  },
};
