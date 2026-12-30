import { sources } from './sources.js';

const math = String.raw;

export const euler = {
  id: 'euler-order-and-gimbal-lock',
  title: 'Euler sequences and gimbal lock',
  summary: 'Predict which axes move in a sequence and recognise when angle extraction is ambiguous.',
  prerequisites: ['homogeneous-transforms'],
  minutes: 16,
  markdown: true,
  intuition: 'Turn a camera on its own hinge, then on a tripod. Which axis follows it?',
  mainFigure: 'moving-turns',
  figureAfter: 'Moving axes and fixed axes use different products',
  conceptFigures: {
    'At gimbal lock two angles share an effect': 'lock-axes',
  },
  concepts: [
    { title: 'Axis order is part of the data', text: math`Euler angles describe orientation by three successive turns. A repeated first and last axis, as in ZXZ, is a proper Euler sequence. Three distinct axes, as in ZYX, give a Tait–Bryan sequence. The familiar names yaw, pitch and roll do not specify the convention by themselves. Here the default is active intrinsic ZYX: yaw $\psi$ about the initial $z$, pitch $\vartheta$ about the new $y$, and roll $\varphi$ about the latest $x$. All three are right-hand angles.` },
    { title: 'Moving axes and fixed axes use different products', text: math`Say the turns in time order. Intrinsic turns use axes that move with the camera. Extrinsic turns use fixed axes. An **intrinsic** turn uses an axis attached to the moving body. After the first turn, the next axis may already point in a new direction. Starting from identity, append a new turn on the right, giving $R_z(\psi)R_y(\vartheta)R_x(\varphi)$ for intrinsic ZYX. Extrinsic turns act about fixed reference axes. In chronological ZYX order the product is $R_x(\varphi)R_y(\vartheta)R_z(\psi)$. Intrinsic ZYX and extrinsic XYZ with the angles reversed give the same final matrix. Try two positive quarter turns starting with an arrow along $+x$. The first turn about $+z$ sends it to $+y$. The moving $y$ axis now points along $-x$. Turning about that hinge sends the arrow down to $-z$. A turn about the fixed $y$ axis leaves the arrow on the hinge at $+y$.` },
    { title: 'At gimbal lock two angles share an effect', text: math`A gimbal is a pivoted frame that allows rotation about one axis. In a physical stack of gimbals two axes can line up. In the intrinsic ZYX representation at $\vartheta=+90^\circ$, the first and last axes align as an unoriented line, and the matrix depends on $\psi-\varphi$. Adding the same angle to both leaves the pose unchanged. At $-90^\circ$ the dependence is on their sum. The attitude still exists and its matrix acts on vectors normally. Extracting separate yaw and roll is ambiguous at the singularity and sensitive nearby. For proper Euler ZXZ the middle-angle singularities are 0° and 180°.` },
  ],
  lab: 'rotation-order',
  labPrompt: 'Compare intrinsic and extrinsic ZYX at the defaults. Then keep ZYX, set the middle angle to +90°, and increase the first and third angles by 20° each. Compare the final basis readouts.',
  labModelNote: 'The first, middle and third controls always follow the selected chronological axis order. The plots compare intrinsic and extrinsic turns for the same input angles.',
  examples: [{ title: 'Predict an order mismatch with a basis probe', text: 'For ZYX angles (90°, 90°, 0°), intrinsic ZYX sends +x to −z. Fixed-axis ZYX first sends +x to +y, and the y turn leaves +y in place. In SciPy those sequences are uppercase ZYX and lowercase zyx, respectively. Use degrees=True for these inputs.' }],
  questions: [{ prompt: 'At intrinsic ZYX pitch +90°, yaw is 50° and roll is 20°. What different yaw–roll pair yields the same rotation?', answer: 'Yaw 70° and roll 40° preserve the yaw-minus-roll difference of 30° at this pitch.' }, { prompt: 'Two intrinsic ZYX angle triples differ in yaw and roll but both have pitch +90°. What test establishes that they give the same rotation?', answer: 'Apply both rotations to the three unit basis vectors. Matching transformed basis vectors within the rotation tolerance establishes that the matrices agree.' }],
  takeaways: 'Record sequence, angle order, active/passive sense, moving or fixed axes, and angle units. Treat Euler angles near a singularity as display values.',
  sources: [sources.rigid, sources.euler, sources.lock],
};

export const axisAngle = {
  id: 'axis-angle',
  title: 'Axis-angle rotations',
  summary: 'Rotate around a single unit axis and connect the axis-angle and matrix forms.',
  prerequisites: ['basis-and-rotation', 'euler-order-and-gimbal-lock'],
  minutes: 13,
  markdown: true,
  intuition: 'A hinge pin stays still while a door swings.',
  mainFigure: 'hinge-foot',
  figureAfter: 'The axis stays fixed',
  conceptFigures: {
    'Rodrigues combines three geometric components': 'axis-angle',
  },
  lab: 'turn-hinge',
  labOptions: { mode: 'turn-hinge' },
  labPrompt: 'Compare +90° and −90°. Which way does the tip move from the start? Does its distance from the pin change?',
  labModelNote: 'The pin runs equally along positive x and y. Look from the positive end of the fixed pin towards the origin. World +z points up. The tip starts on the left and a positive turn goes anticlockwise.',
  concepts: [
    { title: 'The axis stays fixed', text: math`Split the arrow into a part along the hinge pin and a part across it. Only the second part swings. Axis-angle describes a proper 3D rotation with a dimensionless unit axis $\hat u$ and a right-hand angle $\alpha$ in radians. A vector along $\hat u$ is unchanged, and the perpendicular part turns in its plane. The rotation vector $\alpha\hat u$ points along the turn axis and its magnitude is the angle if $\alpha\ge0$.` },
    { title: 'Rodrigues combines three geometric components', text: math`For a vector $v$, let $v_\parallel=\hat u(\hat u\cdot v)$ be its projection onto the axis and $v_\perp=v-v_\parallel$. Then

$$
v'=v_\parallel+\cos\alpha\;v_\perp+\sin\alpha\;(\hat u\times v_\perp).
$$

The cross product points a quarter turn away in the perpendicular plane. All three vector terms have the same units as $v$. For the matrix form take the skew matrix $K$ defined by $Kv=\hat u\times v$, then $R=I+\sin\alpha K+(1-\cos\alpha)K^2$.` },
    { title: 'Equivalent parameters need a comparison rule', text: math`At the identity any axis with angle zero works. At a half-turn, negating the axis gives the same orientation. In general $(\hat u,\alpha)$ and $(-\hat u,-\alpha)$ also match. A shortest axis-angle representation restricts the angle to $[0,\pi]$ and still needs a tie policy when the axis is ambiguous. Rotation vectors compose through the associated rotations. Adding them is only a first-order approximation for successive small turns.` },
  ],
  examples: [{ title: 'Turn an arrow about an inclined axis', text: math`Let $\hat u=(1,1,0)/\sqrt2$ and $v=(1,0,0)$ m. The projection is $(1/2,1/2,0)$ m and the cross term at +90° is $(0,0,-1/\sqrt2)$ m. Thus $v'=(1/2,1/2,-1/\sqrt2)$ m, still of length 1 m.` }],
  questions: [{ prompt: 'Use the axis projection formula to rotate (0, 3, 4) m by +90° about +z. What vector results?', answer: 'The parallel part stays (0, 0, 4) m. At 90°, the perpendicular part maps to the cross product of +z and (0, 3, 0) m, which is (−3, 0, 0) m. The result is (−3, 0, 4) m.' }, { prompt: 'What norm check confirms that rotating (0, 3, 4) m into (−3, 0, 4) m preserves length?', answer: 'Both vectors have norm $\\sqrt{3^2+4^2}=5$ m.' }],
  takeaways: 'Normalise the axis, identify the positive direction, and compare equivalent parameters through their rotation.',
  sources: [sources.rigid],
};

export const quaternions = {
  id: 'quaternions-and-slerp',
  title: 'Quaternions and shortest-path interpolation',
  summary: 'Read a unit quaternion, compare equivalent signs, and interpolate two measured attitudes.',
  prerequisites: ['axis-angle', 'euler-order-and-gimbal-lock'],
  minutes: 20,
  markdown: true,
  intuition: 'A camera crosses the ±180° label. Should it turn nearly a full circle?',
  mainFigure: 'half-turn-code',
  figureAfter: 'Encode half the turn in four numbers',
  conceptFigures: {
    'SLERP follows the shorter arc at a steady rate': 'yaw-crossing',
  },
  concepts: [
    { title: 'Encode half the turn in four numbers', text: math`A **quaternion** has one scalar and three vector components. Write the scalar, a single number, first. The angle used to store the turn is half the physical angle. A unit quaternion uses those four numbers to encode a rotation. For a turn through angle $\alpha$ about a unit axis $\hat u$, the scalar is $\cos(\alpha/2)$ and the vector part is $\hat u\sin(\alpha/2)$. Together they give the scalar-first tuple $q=(w,\mathbf{q})$. The components are dimensionless and their squared sum is one, so this is a unit quaternion. This representation uses the Hamilton multiplication convention, with the cross product ordered as left vector times right vector. For active turns about fixed axes, put the second turn on the left. For turns about moving axes, put it on the right, as with intrinsic Euler turns. The worked example shows how to multiply them.`,
      details: math`Write a spatial vector $v$ as the pure quaternion $(0,v)$. The active action $q(0,v)q^*$ uses Hamilton multiplication, where $q^*=(w,-\mathbf{q})$ is the conjugate and unit inverse. The vector part of that result equals the matrix rotation of $v$. In code check input order, reject a zero quaternion, and normalise valid nonzero orientations before use.` },
    { title: 'A sign flip can leave orientation untouched', text: math`Flip all four signs and the quaternion still turns every arrow the same way. The **double cover** means that two unit quaternions, $q$ and $-q$, describe one rotation. SciPy defaults to scalar-last $(x,y,z,w)$ and accepts scalar_first=True for course-format arrays. Use an angular error such as $2\arccos|q_0\cdot q_1|$ for unit quaternions, clamping the dot product for round-off. The error is in radians and sees $q$ and $-q$ as identical.` },
    { title: 'SLERP follows the shorter arc at a steady rate', text: math`Spherical linear interpolation (SLERP) moves on the unit quaternion sphere. If $q_0\cdot q_1<0$, negate $q_1$ first. Let $\Omega=\arccos(q_0\cdot q_1)$ in radians after sign alignment and let $u\in[0,1]$ be elapsed fraction. The interpolated quaternion is

$$
q(u)=\frac{\sin((1-u)\Omega)}{\sin\Omega}q_0+\frac{\sin(u\Omega)}{\sin\Omega}q_1.
$$

For a very small angle, use normalised linear blending to avoid division by small $\sin\Omega$. At a physical separation of 180° two shortest paths tie. Endpoints alone also cannot describe a required full turn. Preserve additional timed orientations for an intended longer motion.` },
  ],
  lab: 'interpolation',
  labPrompt: 'Keep the yaw angles at +170° and −170°. Move the elapsed fraction to 0.25 and then to 0.5. Compare the quaternion and raw-angle paths. Flip the endpoint quaternion sign and observe what stays the same.',
  labModelNote: 'This comparison holds the axis fixed at +z and uses shortest-path quaternion interpolation. It compares with arithmetic blending of the displayed yaw numbers.',
  examples: [
    { title: 'Build and compose two turns', text: math`Let $c=\sqrt{1/2}$, the sine and cosine of the half-angle 45°. The +90° turns about fixed $+x$ and $+z$ are $q_x=(c,c,0,0)$ and $q_z=(c,0,0,c)$. To perform the $x$ turn first, form $q_zq_x$. Call the left scalar and vector $a,\mathbf m$ and the right scalar and vector $b,\mathbf n$.

1. **Scalar.** Multiply the scalars and subtract the vector dot product. Here $ab-\mathbf m\cdot\mathbf n=c^2-0=0.5$, since the two vectors lie along perpendicular axes.
2. **Vector.** Add $a\mathbf n$, $b\mathbf m$, and $\mathbf m\times\mathbf n$. Their values are $(0.5,0,0)$, $(0,0,0.5)$, and $(0,0.5,0)$. The cross product points along $+y$ because it runs from $+z$ to $+x$ in a right-handed frame.

The scalar-first result is $(0.5,0.5,0.5,0.5)$. Check the order with a probe along $+y$. The $x$ turn sends it to $+z$, and the $z$ turn leaves it there. In the reverse order, the $z$ turn first sends the probe to $-x$ and the $x$ turn leaves it there.` },
    { title: 'Interpolate across the yaw branch', text: 'About fixed +z, from +170° to −170°, the shortest physical arc is +20°. At half time the camera points at a yaw equivalent to 180°. A raw arithmetic mean gives 0°, whose +x direction is opposite that intended midpoint.' },
  ],
  questions: [
    { prompt: 'Reverse the two turns in the worked example by forming q_x q_z. Which component of the product changes sign?', answer: math`The scalar term and the two scaled vectors stay the same. The cross product now runs from $+x$ to $+z$ and points along $-y$. The product becomes $(0.5,0.5,-0.5,0.5)$.` },
    { prompt: 'What rotation do unit quaternions (1, 0, 0, 0) and (−1, 0, 0, 0) represent?', answer: 'Both represent the identity rotation. Opposite quaternion signs describe the same spatial orientation.' },
    { prompt: 'What intermediate orientation does shortest-path SLERP select between (1, 0, 0, 0) and (−1, 0, 0, 0)?', answer: 'Sign-align the second endpoint with the first. The endpoints now agree, so the identity remains the orientation at every fraction.' },
    { prompt: 'Why can a raw component average fail between unit quaternions (1, 0, 0, 0) and (−1, 0, 0, 0)?', answer: 'At half time their average is the zero quaternion, which cannot be normalized to represent an orientation.' },
  ],
  takeaways: 'Test quaternion order, sign equivalence and interpolation endpoints. Interpolate orientation using the path the mechanism actually needs.',
  sources: [sources.quaternion, sources.slerp],
};
