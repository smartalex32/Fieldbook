import { sources } from './sources.js';

const math = String.raw;

export const frames = {
  id: 'coordinates-and-frames',
  title: 'Coordinates, origins and frames',
  summary: 'Name the origin, axes and representation that give a position its meaning.',
  minutes: 12,
  outcome: 'Distinguish a point, a displacement and a coordinate tuple, and explain why two observers can describe the same point differently.',
  intuition: 'Two crews describe the same valve from different starting points.',
  mainFigure: 'coordinates-and-frames',
  figureAfter: 'A frame fixes what the numbers refer to',
  conceptFigures: {
    'Points and directions behave differently': 'point-pair',
    'Declare handedness before taking cross products': 'right-hand',
  },
  concepts: [
    { title: 'A frame fixes what the numbers refer to', text: 'A frame supplies the zero point and positive directions. Write its name beside the numbers. A **reference frame** says where to start measuring and which directions count as positive. A Cartesian coordinate system assigns signed distances along perpendicular axes to a point in that frame. A local frame makes a nearby measurement convenient. A global frame provides a shared reference across a wider survey. A frame can be global for a station project even if it is local to the whole Earth.' },
    { title: 'Points and directions behave differently', text: 'A position column gives the offsets from a chosen origin to a point. Move the origin and those numbers can change even though the point does not move. Subtract two positions expressed in the same frame to obtain their displacement. Shifting the origin changes both positions by the same amount, so their displacement is unchanged. Rotating the axes changes the components of both positions and displacements.' },
    { title: 'Declare handedness before taking cross products', text: math`At this station, use $+x$ east, $+y$ north and $+z$ up. Curl the fingers of your right hand from east toward north. Your thumb points up, which makes the three axes a right-handed frame. The cross product expresses the same rule algebraically by taking two directions and giving a perpendicular direction whose sign depends on their order. Write the coordinates down a column, use metres, and label the frame on each point as in $p_W$ for a point in the station world frame $W$. A pixel row increasing downward belongs to a different convention.` },
  ],
  markdown: true,
  examples: [{ title: 'Reference the same valve twice', text: 'A valve at (14, 2, 1) m in the site frame has coordinates (4, 2, 1) m relative to an aligned mast origin at (10, 0, 0) m. An arrow from the mast to the valve therefore has components (4, 2, 1) m in either set of parallel axes.' }],
  questions: [{ prompt: 'Two nozzles have site positions (3, 2, 1) m and (1, 5, 1) m. What is the displacement from the first to the second?', answer: 'Subtract the first position from the second to get (−2, 3, 0) m.' }, { prompt: 'A pair of nozzle coordinates are expressed relative to an origin. What happens to their displacement if the origin moves 10 m up without changing the axes?', answer: 'Both heights decrease by 10 m. The same offset cancels when subtracting the two positions, so their displacement stays the same.' }],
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
  mainFigure: 'polar-shadow',
  figureAfter: 'Project the radius onto two axes',
  conceptFigures: {
    'Compasses measure from north': 'north-arc',
  },
  concepts: [
    { title: 'Project the radius onto two axes', text: math`Polar coordinates give a nonnegative radius $r$ in metres and an angle $\theta$ measured anticlockwise from $+x$ towards $+y$. For a point in the first quadrant, draw a right triangle from the origin to the point with the radius as the hypotenuse. Cosine gives the fraction of the hypotenuse along the adjacent side, and sine gives the fraction along the opposite side. Multiplying those fractions by $r$ gives $x=r\cos\theta$ and $y=r\sin\theta$, both in metres. As the angle turns through other quadrants, the sine and cosine signs give the signed offsets. For a 0° heading, the entire radius lies along $+x$, so the offsets are $(r,0)$.` },
    { title: 'Recover the quadrant and handle the origin', text: math`Use both signs to find the quarter of the plane. At zero radius every direction reaches the origin. Use $r=\operatorname{hypot}(x,y)$ and $\theta=\operatorname{atan2}(y,x)$, where $x,y$ are in metres. The hypot function computes the Euclidean length. The two-argument arctangent atan2 returns the horizontal angle (azimuth), keeping the quadrant. Common software returns it in radians. This course reports a signed azimuth on the branch from $-\pi$ to $+\pi$ with equivalent endpoints. At the origin report the angle as unknown. A single-argument arctangent of $y/x$ loses the quadrant and fails to represent the vertical axis cleanly.` },
    { title: 'Compasses measure from north', text: math`Compass bearing $\beta$ is clockwise from north, often displayed from 0° inclusive to 360° exclusive. When $x$ is east and $y$ is north, $\theta=90^\circ-\beta$ modulo 360°. Convert degrees to radians once at the trigonometry boundary. A 30° compass bearing becomes a 60° mathematical azimuth.` },
  ],
  lab: 'planar',
  labPrompt: 'Set azimuth to 135°, then move the radius to zero. Watch the Cartesian signs and see which inverse result becomes undefined.',
  labModelNote: 'Planar angles share the same origin and axes. Bearing is undefined at zero radius, even while the input slider retains an angle.',
  examples: [{ title: 'Plot a return with a north-referenced bearing', text: math`An 8 m return at compass bearing 30° uses $\theta=60^\circ=\pi/3$ rad. East is $8\cos(\pi/3)=4$ m. North is $8\sin(\pi/3)\approx6.93$ m.` }],
  questions: [{ prompt: 'A target is 3 m west and 4 m south of the sensor. What is its horizontal range?', answer: math`The right triangle gives $\sqrt{3^2+4^2}=5$ m.` }, { prompt: 'A target is 3 m west and 4 m south of the sensor. What is its signed mathematical azimuth measured anticlockwise from east?', answer: math`$\operatorname{atan2}(-4,-3)\approx-126.87^\circ$.` }, { prompt: 'A target is 3 m west and 4 m south of the sensor. What is its compass bearing measured clockwise from north?', answer: math`Convert its mathematical azimuth of about $-126.87^\circ$ using $90^\circ-(-126.87^\circ)=216.87^\circ$.` }],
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
  intuition: 'How much of a sloping range lies along the ground?',
  mainFigure: 'ground-radius',
  figureAfter: 'Cylindrical coordinates keep the planar radius',
  conceptFigures: {
    'Spherical coordinates use slant range': 'slant-range',
  },
  concepts: [
    { title: 'Cylindrical coordinates keep the planar radius', text: math`Use a right triangle twice. Find the distance along the ground first. Measure elevation upwards from the horizon. Cylindrical coordinates $(r,\theta,z)$ add the Cartesian height $z$ in metres to the horizontal polar pair. Then $(x,y,z)=(r\cos\theta,r\sin\theta,z)$. For a tank shell, one value of $r$ describes the wall while both the azimuth and height vary.` },
    { title: 'Spherical coordinates use slant range', text: math`This course uses $(\rho,\theta,\epsilon)$, where $\rho$ is nonnegative slant range in metres, $\theta$ is azimuth from $+x$ toward $+y$, and elevation $\epsilon$ is measured upwards from the horizontal, from −90° to +90°. First recover the cylindrical pair $r=\rho\cos\epsilon$ and $z=\rho\sin\epsilon$, in metres. Polar angle measured down from $+z$ is $\pi/2-\epsilon$ in radians, a convention used in some calculus references.` },
    { title: 'An axis leaves azimuth undetermined', text: math`Recover $r=\operatorname{hypot}(x,y)$, $\rho=\operatorname{hypot}(r,z)$ and $\epsilon=\operatorname{atan2}(z,r)$ from Cartesian metres. At $r=0$ the azimuth is undefined. With $z\ne0$ the elevation is still ±90°. At the origin both angles are undefined. Finite-precision code may need a tolerance tied to position resolution when recognising an axis.` },
  ],
  lab: 'spatial',
  labPrompt: 'Hold range at 10 m and compare 0°, 30° and 90° elevation. Turn the view azimuth. At which elevation does the ground projection shrink to a point? Why can the inverse calculation no longer recover the azimuth there?',
  labModelNote: 'The SVG is an orthographic view of a three-dimensional model. The projection is for visual inspection. Use the metric readouts for coordinates.',
  examples: [{ title: 'Turn a line-of-sight report into station coordinates', text: math`For $\rho=10$ m, $\theta=0$ and $\epsilon=30^\circ$, the horizontal distance is $10\sqrt3/2\approx8.66$ m and the height is $10/2=5$ m. The Cartesian position is approximately $(8.66,0,5)$ m.` }],
  questions: [{ prompt: 'A reflector has local Cartesian coordinates (0, −12, 5) m. Give its cylindrical coordinate tuple.', answer: math`The horizontal radius is 12 m and the azimuth is −90°. The cylindrical tuple is $(12\ \mathrm m,-90^\circ,5\ \mathrm m)$.` }, { prompt: 'A reflector has local Cartesian coordinates (0, −12, 5) m. Give its spherical coordinate tuple using elevation above horizontal.', answer: math`The slant range is $\sqrt{12^2+5^2}=13$ m, azimuth is −90° and elevation is $\operatorname{atan2}(5,12)\approx22.62^\circ$. The tuple is $(13\ \mathrm m,-90^\circ,22.62^\circ)$.` }],
  takeaways: 'Check whether a range is horizontal or slant and whether the vertical angle is elevation or measured from the pole.',
  sources: [sources.spatial, sources.ros],
};

export const bases = {
  id: 'basis-and-rotation',
  title: 'Basis changes and rotation matrices',
  summary: 'Build a rotation from basis columns and distinguish active motion from a passive coordinate change.',
  prerequisites: ['coordinates-and-frames', 'cartesian-and-polar'],
  minutes: 19,
  markdown: true,
  intuition: 'Rotating a mast arrow while the map stays fixed and rotating the map axes while the arrow stays fixed both produce new numbers. Predict which way each change goes.',
  mainFigure: 'basis-columns',
  figureAfter: 'Read each column as a basis direction',
  conceptFigures: {
    'Track what moves': 'basis-and-rotation',
    'Check orthogonality and orientation': 'rotation-or-reflection',
  },
  lab: 'turn-ruler',
  labOptions: { mode: 'turn-ruler' },
  labPrompt: 'Turn back to 0° and then to 180°. When do the two coordinate pairs agree?',
  labModelNote: 'Both turns are about fixed +z, pointing out of the page. Positive angles go anticlockwise. On the left the dashed arrow marks the start. On the right the solid arrow stays fixed. Trace the dashed lines to the two coloured axes and read each signed distance from the origin.',
  concepts: [
    { title: 'Read each column as a basis direction', text: math`Think of the dot product as a signed shadow. For a unit direction, multiply matching components and add to find the distance along it. A basis gives the directions used to describe a vector. In the site's Cartesian frame, an arrow with components $(2,1,0)$ m is 2 m along the first basis direction and 1 m along the second. This basis is orthonormal because its directions have unit length and are perpendicular. Put the three basis axes of frame $B$, expressed in frame $A$, in the columns of the dimensionless matrix $R_{A\leftarrow B}$. Then $v_A=R_{A\leftarrow B}v_B$ expresses the same arrow in frame $A$. Reading the product by columns, $(1,0,0)^T$ selects the first column of the matrix.

Reading a matrix–vector product by rows gives the same result. Multiply each entry of one row by the matching component of the vector, then add the products to get one output component. That sum is the dot product of the row and the vector. The superscript $T$ is the transpose. It turns the written row $(1,0,0)$ into a column and, on a matrix, turns each column into the corresponding row. For more practice, see [Matrices and coupled equations](#course/applied-engineering-mathematics/matrix-models).` },
    { title: 'Track what moves', text: math`Either move the arrow or move the ruler. Point to what stayed put before reading the numbers. A **passive change of basis** measures the same arrow on a different set of axes. An **active rotation** turns the arrow while the measuring axes stay fixed. If frame $B$ was made by turning $A$ by $+90^\circ$ about $z$, passive $B\to A$ multiplies by $R_z(+90^\circ)$, while passive $A\to B$ uses $R_z(-90^\circ)$. The same $R_z(+90^\circ)$ actively turns a vector by +90° in a fixed frame. About $z$, write

$$
R_z(\theta)=\begin{bmatrix}\cos\theta&-\sin\theta&0\\\sin\theta&\cos\theta&0\\0&0&1\end{bmatrix}.
$$

Here $\theta$ is a right-hand angle. Cyclically permute $x\to y\to z\to x$ to obtain the rotations about $x$ and $y$.` },
    { title: 'Check orthogonality and orientation', text: math`Suppose a software import gives you two possible maps. One is a +90° turn about fixed $+z$. The other leaves east and north alone and reverses up, as though reflected in the ground plane. Each sends a perpendicular set of unit axes to another perpendicular set of unit axes. To check this numerically, multiply the transpose of each map by the original. In the first product, the top-left entry is $0(0)+1(1)+0(0)=1$, and the entry just to its right is $0(-1)+1(0)+0(0)=0$.

$$
R^TR=
\begin{bmatrix}0&1&0\\-1&0&0\\0&0&1\end{bmatrix}
\begin{bmatrix}0&-1&0\\1&0&0\\0&0&1\end{bmatrix}
=\begin{bmatrix}1&0&0\\0&1&0\\0&0&1\end{bmatrix}=I.
$$

$$
F^TF=
\begin{bmatrix}1&0&0\\0&1&0\\0&0&-1\end{bmatrix}
\begin{bmatrix}1&0&0\\0&1&0\\0&0&-1\end{bmatrix}
=I.
$$

Here $F$ is the reflection and $I$ is the identity matrix, which leaves a vector unchanged. Both maps are orthogonal, meaning they preserve lengths and angles, and both can be undone by their transpose.

Try the right-hand rule on the mapped axes. The turned $x$ and $y$ still give the turned $+z$. For the reflection, east and north still give up, but the map supplies down as its third axis. The determinant is a number that records signed volume scaling. For the turn it is $(0\cdot0-(-1)\cdot1)\cdot1=+1$. For the reflection the three diagonal entries multiply to $-1$. A proper rotation passes both checks, $R^TR=I$ and $\det R=+1$. A general invertible change of basis can also change lengths, so its inverse need not equal its transpose.` },
  ],
  examples: [{ title: 'Read a fixed vector on a turned grid', text: math`Let frame $B$ be turned +90° about $z$ from $A$. Its north-facing first axis and west-facing second axis both lie in the original horizontal plane. For a fixed arrow $(2,1,0)$ m in $A$, the reverse map $R^T$ takes the dot products $0(2)+1(1)+0(0)=1$ and $-1(2)+0(1)+0(0)=-2$. With the vertical component unchanged, the $B$ coordinates are $(1,-2,0)$ m. An active +90° turn in the fixed $A$ frame instead carries the original 2 m east component to north and the 1 m north component to west, giving $(-1,2,0)$ m.` }],
  questions: [{ prompt: 'The axes of B expressed in A are +y, −x and +z. What are the coordinates in A of a vector (3, 2, 1) m expressed in B?', answer: 'The basis-column sum is 3(+y) + 2(−x) + 1(+z), or (−2, 3, 1) m in A.' }, { prompt: 'Frame B\'s +x axis points along +y in A, and B\'s +y axis points along −x in A. What simple test catches the use of the transposed rotation when mapping B to A?', answer: 'Map the unit +x vector of B. It must give +y in A. The transposed rotation gives −y.' }],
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
  intuition: 'A camera sits away from the pivot. Does a sight direction get the same offset as the camera?',
  mainFigure: 'offset-switch',
  figureAfter: 'The offset belongs to the destination frame',
  conceptFigures: {
    'Follow the frame labels from right to left': 'homogeneous-transforms',
    'Reverse the translation in the reverse basis': 'reverse-map',
  },
  concepts: [
    { title: 'The offset belongs to the destination frame', text: math`A camera is mounted away from the pivot. To place a point it sees, first turn the offset from the camera to the point into the destination axes. Then add the camera position. An extra coordinate acts like a switch, one for a point and zero for a direction. Write $p_A=R_{A\leftarrow B}p_B+t_{A\leftarrow B}$. The dimensionless rotation maps components from $B$ to $A$ and $t_{A\leftarrow B}$ is the location of the origin of $B$, in metres in $A$. A rigid map preserves distances and proper handedness. Its homogeneous matrix is

$$
T_{A\leftarrow B}=\begin{bmatrix}R_{A\leftarrow B}&t_{A\leftarrow B}\\0&1\end{bmatrix}.
$$

Append a dimensionless 1 to a point for this affine map. Append 0 to a direction or displacement so that only the rotation block acts.` },
    { title: 'Follow the frame labels from right to left', text: math`With column vectors, $T_{A\leftarrow C}=T_{A\leftarrow B}T_{B\leftarrow C}$. Multiplication yields $R_{A\leftarrow B}R_{B\leftarrow C}$ and $t_{A\leftarrow C}=R_{A\leftarrow B}t_{B\leftarrow C}+t_{A\leftarrow B}$. Each offset has units of metres. Rotate the inner offset before adding it so the sum is expressed in $A$.` },
    { title: 'Reverse the translation in the reverse basis', text: math`To undo $p_A=Rp_B+t$, subtract $t$ and apply $R^T$: $p_B=R^T(p_A-t)$. The inverse homogeneous matrix therefore has rotation $R^T$ and offset $-R^Tt$. Reversing a chain also reverses the edge order.` },
  ],
  examples: [{ title: 'Verify a transform on the origin and an axis', text: 'Take a +90° turn about fixed z followed by a (5, 0, 0) m offset. The source origin maps to (5, 0, 0) m. A source point at (2, 0, 0) m maps to (5, 2, 0) m, while its displacement from the source origin maps to (0, 2, 0) m. For a second edge, place C’s origin at (1, 0, 0) m in B with aligned axes. Compose C → B → A to obtain A coordinates (5, 1, 0) m for the C origin. Adding the C offset after the B-to-A turn without rotating it would give (6, 0, 0) m. The inverse offset for the B-to-A map is (0, 5, 0) m and the inverse sends (5, 2, 0) m back to (2, 0, 0) m.' }],
  questions: [{ prompt: 'A sensor origin is (2, 0, 1) m in the body. The body-to-world map turns +90° about z and has offset (3, 4, 0) m. Where does the sensor origin land?', answer: 'Treat the sensor origin as a point in the body frame. Its rotated components are (0, 2, 1) m. Adding the body origin gives (3, 6, 1) m in world coordinates.' }],
  applications: 'Validate every edge with an origin and a directional probe. Verify inverse round trips with a tolerance in metres, and include a known reference point so mutually reversed maps cannot hide a convention error.',
  takeaways: 'For points, rotate and then translate. For directions, only rotate. In a chain, adjacent frame labels must agree.',
  sources: [sources.rigid],
};
