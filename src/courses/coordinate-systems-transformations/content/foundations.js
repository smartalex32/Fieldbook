import { sources } from './sources.js';

const math = String.raw;

export const frames = {
  id: 'coordinates-and-frames',
  title: 'Coordinates, origins and frames',
  summary: 'Name the origin, axes and representation that give a position its meaning.',
  minutes: 12,
  outcome: 'Distinguish a point, a displacement and a coordinate tuple, and explain why two observers can describe the same point differently.',
  intuition: 'The town map puts a water intake 14 m east of its survey mark. A technician at a mast 10 m east of that mark measures the same intake 4 m east. Both readings are useful when their origins travel with them.',
  concepts: [
    { title: 'A frame fixes what the numbers refer to', text: 'A reference frame supplies an origin and oriented axes. A Cartesian coordinate system assigns signed distances along perpendicular axes to a point in that frame. A local frame makes a nearby measurement convenient. A global frame provides a shared reference across a wider survey. A frame can be global for a station project even if it is local to the whole Earth.' },
    { title: 'Points and directions behave differently', text: 'A position column gives a point relative to an origin. Subtract two positions expressed in the same frame to obtain their displacement. Shifting the origin changes both positions by the same amount, so their displacement is unchanged. Rotating the axes changes the components of both positions and displacements.' },
    { title: 'Declare handedness before taking cross products', text: math`In a right-handed frame, the positive $z$ axis is the direction of $+x$ crossed with $+y$. For this station, use $+x$ east, $+y$ north and $+z$ up at the site. Write columns, use metres, and label the frame on each point as in $p_W$ for a point in the station world frame $W$. A pixel row increasing downward belongs to a different convention.` },
  ],
  markdown: true,
  examples: [{ title: 'Reference the same valve twice', text: 'A valve at (14, 2, 1) m in the site frame has coordinates (4, 2, 1) m relative to an aligned mast origin at (10, 0, 0) m. An arrow from the mast to the valve therefore has components (4, 2, 1) m in either set of parallel axes.' }],
  questions: [{ prompt: 'Two nozzles have site positions (3, 2, 1) m and (1, 5, 1) m. Find the displacement from the first to the second. Does moving the coordinate origin 10 m up change it?', answer: 'Subtract first from second to get (−2, 3, 0) m. Moving the origin subtracts 10 m from both heights, so the displacement stays (−2, 3, 0) m.' }],
  takeaways: 'Keep an explicit frame ID alongside Cartesian coordinates. Test axis signs and distinguish points from displacements.',
  sources: [sources.vectors, sources.ros],
};

export const polar = {
  id: 'cartesian-and-polar',
  title: 'Cartesian and polar coordinates',
  summary: 'Convert between planar Cartesian offsets and a radius and angle in the same frame.',
  prerequisites: ['coordinates-and-frames'],
  minutes: 13,
  markdown: true,
  intuition: 'A rotating water-level sensor reports how far away a return lies and where it was looking. The station map needs east and north offsets.',
  concepts: [
    { title: 'Project the radius onto two axes', text: math`Polar coordinates give a nonnegative radius $r$ in metres and an angle $\theta$ measured counterclockwise from $+x$ towards $+y$. In the same frame, $x=r\cos\theta$ and $y=r\sin\theta$, both in metres. The formulas describe two ways to locate the same point relative to the same origin.` },
    { title: 'Recover the quadrant and handle the origin', text: math`Use $r=\operatorname{hypot}(x,y)$ and $\theta=\operatorname{atan2}(y,x)$, where $x,y$ are in metres. The hypot function computes the Euclidean length. The two-argument arctangent atan2 returns the horizontal angle (azimuth), keeping the quadrant. Common software returns it in radians. This course reports a signed azimuth on the branch from $-\pi$ to $+\pi$ with equivalent endpoints. When $r=0$, any angle names the origin. Carry an unknown angle in the inverse result. A single-argument arctangent of $y/x$ loses the quadrant and fails to represent the vertical axis cleanly.` },
    { title: 'Compasses measure from north', text: math`Compass bearing $\beta$ is clockwise from north, often displayed from 0° inclusive to 360° exclusive. When $x$ is east and $y$ is north, $\theta=90^\circ-\beta$ modulo 360°. Convert degrees to radians once at the trigonometry boundary. A 30° compass bearing becomes a 60° mathematical azimuth.` },
  ],
  illustration: false,
  lab: 'planar',
  labPrompt: 'Set azimuth to 135°, then move the radius to zero. Watch the Cartesian signs and see which inverse result becomes undefined.',
  labModelNote: 'Planar angles share the same origin and axes. Bearing is undefined at zero radius, even while the input slider retains an angle.',
  examples: [{ title: 'Plot a return with a north-referenced bearing', text: math`An 8 m return at compass bearing 30° uses $\theta=60^\circ=\pi/3$ rad. East is $8\cos(\pi/3)=4$ m. North is $8\sin(\pi/3)\approx6.93$ m.` }],
  questions: [{ prompt: 'A target is 3 m west and 4 m south of the sensor. Find its range, mathematical azimuth and compass bearing.', answer: math`The coordinates are $(-3,-4)$ m. Range is $\sqrt{9+16}=5$ m. The signed azimuth $\operatorname{atan2}(-4,-3)$ is about −126.87°, so the compass bearing is about $90-(-126.87)=216.87^\circ$.` }],
  applications: 'Store the incoming angle convention in the sensor adapter. Probe due east and due north as separate tests so a swapped argument cannot pass on a diagonal.',
  takeaways: 'Use atan2(y, x), define the origin case explicitly, and compare wrapped angles with shortest signed differences.',
  sources: [sources.polar, sources.ros],
};

export const spatial = {
  id: 'cylindrical-and-spherical',
  title: 'Cylindrical and spherical coordinates',
  summary: 'Separate horizontal radius, slant range, elevation and height in three dimensions.',
  prerequisites: ['cartesian-and-polar'],
  minutes: 14,
  markdown: true,
  intuition: 'A weather sensor looks up at a reflector. Its line-of-sight range exceeds the distance measured on the ground.',
  concepts: [
    { title: 'Cylindrical coordinates keep the planar radius', text: math`Cylindrical coordinates $(r,\theta,z)$ add the Cartesian height $z$ in metres to the horizontal polar pair. Then $(x,y,z)=(r\cos\theta,r\sin\theta,z)$. For a tank shell, one value of $r$ describes the wall while both the azimuth and height vary.` },
    { title: 'Spherical coordinates use slant range', text: math`This course uses $(\rho,\theta,\epsilon)$, where $\rho$ is nonnegative slant range in metres, $\theta$ is azimuth from $+x$ toward $+y$, and elevation $\epsilon$ is measured upwards from the horizontal, from −90° to +90°. First recover the cylindrical pair $r=\rho\cos\epsilon$ and $z=\rho\sin\epsilon$, in metres. Polar angle measured down from $+z$ is $\pi/2-\epsilon$ in radians, a convention used in some calculus references.` },
    { title: 'An axis leaves azimuth undetermined', text: math`Recover $r=\operatorname{hypot}(x,y)$, $\rho=\operatorname{hypot}(r,z)$ and $\epsilon=\operatorname{atan2}(z,r)$ from Cartesian metres. At $r=0$ the azimuth is undefined. With $z\ne0$ the elevation is still ±90°. At the origin both angles are undefined. Finite-precision code may need a tolerance tied to position resolution when recognising an axis.` },
  ],
  illustration: false,
  lab: 'spatial',
  labPrompt: 'Hold range at 10 m and compare 0°, 30° and 90° elevation. Turn the view azimuth to inspect the ground projection and observe that the point stays directly above the origin at 90°, the zenith direction.',
  labModelNote: 'The SVG is an orthographic view of a three-dimensional model. The projection is for visual inspection. Use the metric readouts for coordinates.',
  examples: [{ title: 'Turn a line-of-sight report into station coordinates', text: math`For $\rho=10$ m, $\theta=0$ and $\epsilon=30^\circ$, the horizontal distance is $10\sqrt3/2\approx8.66$ m and the height is $10/2=5$ m. The Cartesian position is approximately $(8.66,0,5)$ m.` }],
  questions: [{ prompt: 'A reflector in local Cartesian coordinates is (0, −12, 5) m. Give cylindrical coordinates and a spherical report using elevation.', answer: math`The horizontal radius is 12 m and azimuth is −90°, so the cylindrical tuple is $(12\text{ m},-90^\circ,5\text{ m})$. Slant range is $\sqrt{12^2+5^2}=13$ m. Elevation is $\operatorname{atan2}(5,12)\approx22.62^\circ$. The spherical tuple is $(13\text{ m},-90^\circ,22.62^\circ)$.` }],
  takeaways: 'Check whether a range is horizontal or slant and whether the vertical angle is elevation or measured from the pole.',
  sources: [sources.spatial, sources.ros],
};

export const bases = {
  id: 'basis-and-rotation',
  title: 'Basis changes and rotation matrices',
  summary: 'Build a rotation from basis columns and distinguish active motion from a passive coordinate change.',
  prerequisites: ['coordinates-and-frames', 'cartesian-and-polar'],
  minutes: 16,
  markdown: true,
  intuition: 'Rotating a mast arrow while the map stays fixed and rotating the map axes while the arrow stays fixed both produce new numbers. Predict which way each change goes.',
  concepts: [
    { title: 'Read each column as a basis direction', text: math`A basis is a set of independent directions whose weighted sum reconstructs a vector. Here each Cartesian basis is orthonormal: its directions have unit length and are perpendicular. The dimensionless rotation $R_{A\leftarrow B}$ has the three basis axes of frame $B$ written as columns in frame $A$. Thus $v_A=R_{A\leftarrow B}v_B$, with $v_A,v_B$ the same vector in two frames. Applying the column basis to $(1,0,0)^T$ must return the first column.` },
    { title: 'Track what moves', text: math`A passive change of basis re-expresses the same vector. An active rotation moves the physical vector relative to fixed axes. If frame $B$ was made by turning $A$ by $+90^\circ$ about $z$, passive $B\to A$ multiplies by $R_z(+90^\circ)$, while passive $A\to B$ uses $R_z(-90^\circ)$. The same $R_z(+90^\circ)$ actively turns a vector by +90° in a fixed frame. About $z$, write

$$
R_z(\theta)=\begin{bmatrix}\cos\theta&-\sin\theta&0\\\sin\theta&\cos\theta&0\\0&0&1\end{bmatrix}.
$$

Here $\theta$ is a right-hand angle. Cyclically permute $x\to y\to z\to x$ to obtain the rotations about $x$ and $y$.` },
    { title: 'Check orthogonality and orientation', text: math`For a proper rotation $R$, $R^TR=I$ and $\det R=+1$. The first condition preserves dot products and makes the inverse $R^T$. The second excludes a mirror reflection. A non-orthonormal basis can still change coordinates using an invertible matrix, but its inverse generally differs from its transpose.` },
  ],
  figureAfter: 'Track what moves',
  examples: [{ title: 'Read a fixed vector on a turned grid', text: 'Let B be turned +90° about z from A. A fixed arrow (2, 1, 0) m in A has B components (1, −2, 0) m. An active +90° turn of that arrow in A would instead produce (−1, 2, 0) m.' }],
  questions: [{ prompt: 'The axes of B expressed in A are +y, −x, +z. Convert v_B = (3, 2, 1) m to A, then identify one test that catches using the transpose by mistake.', answer: 'The basis-column sum is 3(+y) + 2(−x) + 1(+z), or (−2, 3, 1) m. Unit +x of B must map to +y in A. The transposed rotation would send it to −y.' }],
  takeaways: 'Label source and destination, check basis vectors, and use the transpose only for an orthogonal map.',
  sources: [sources.vectors, sources.rigid],
};

export const rigid = {
  id: 'homogeneous-transforms',
  title: 'Translation, composition and inverse',
  summary: 'Compose and invert rigid transforms with labelled rotation and translation blocks.',
  prerequisites: ['basis-and-rotation'],
  minutes: 16,
  markdown: true,
  intuition: 'A sensor is offset from the mast hinge. Turning the mast swings the sensor origin itself. Adding translations without rotating them would place measurements at the wrong position.',
  concepts: [
    { title: 'The offset belongs to the destination frame', text: math`Write $p_A=R_{A\leftarrow B}p_B+t_{A\leftarrow B}$. The dimensionless rotation maps components from $B$ to $A$ and $t_{A\leftarrow B}$ is the location of the origin of $B$, in metres in $A$. A rigid map preserves distances and proper handedness. Its homogeneous matrix is

$$
T_{A\leftarrow B}=\begin{bmatrix}R_{A\leftarrow B}&t_{A\leftarrow B}\\0&1\end{bmatrix}.
$$

Append a dimensionless 1 to a point for this affine map. Append 0 to a direction or displacement so that only the rotation block acts.` },
    { title: 'Follow the frame labels from right to left', text: math`With column vectors, $T_{A\leftarrow C}=T_{A\leftarrow B}T_{B\leftarrow C}$. Multiplication yields $R_{A\leftarrow B}R_{B\leftarrow C}$ and $t_{A\leftarrow C}=R_{A\leftarrow B}t_{B\leftarrow C}+t_{A\leftarrow B}$. Each offset has units of metres. Rotate the inner offset before adding it so the sum is expressed in $A$.` },
    { title: 'Reverse the translation in the reverse basis', text: math`To undo $p_A=Rp_B+t$, subtract $t$ and apply $R^T$: $p_B=R^T(p_A-t)$. The inverse homogeneous matrix therefore has rotation $R^T$ and offset $-R^Tt$. Reversing a chain also reverses the edge order.` },
  ],
  figureAfter: 'Follow the frame labels from right to left',
  examples: [{ title: 'Verify a transform on the origin and an axis', text: 'Take a +90° z turn followed by a (5, 0, 0) m offset. The source origin maps to (5, 0, 0) m. A source point at (2, 0, 0) m maps to (5, 2, 0) m, while its displacement from the source origin maps to (0, 2, 0) m. For a second edge, place C’s origin at (1, 0, 0) m in B with aligned axes. Compose C → B → A to obtain A coordinates (5, 1, 0) m for the C origin. Adding the C offset after the B-to-A turn without rotating it would give (6, 0, 0) m. The inverse offset for the B-to-A map is (0, 5, 0) m and the inverse sends (5, 2, 0) m back to (2, 0, 0) m.' }],
  questions: [{ prompt: 'A sensor origin is (2, 0, 1) m in the body. The body-to-world map turns +90° about z and has offset (3, 4, 0) m. Where does the sensor origin land?', answer: 'Treat the sensor origin as a point in the body frame. Its rotated components are (0, 2, 1) m. Adding the body origin gives (3, 6, 1) m in world coordinates.' }],
  applications: 'Validate every edge with an origin and a directional probe. Verify inverse round trips with a tolerance in metres, and include a known reference point so mutually reversed maps cannot hide a convention error.',
  takeaways: 'For points, rotate and then translate. For directions, only rotate. In a chain, adjacent frame labels must agree.',
  sources: [sources.rigid],
};
