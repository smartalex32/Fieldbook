import { sources } from './sources.js';

const math = String.raw;

export const geodetic = {
  id: 'geodetic-and-ecef',
  title: 'Geodetic coordinates, datums and ECEF',
  summary: 'Convert latitude, longitude and ellipsoidal height to Earth-fixed Cartesian coordinates.',
  prerequisites: ['cylindrical-and-spherical', 'homogeneous-transforms'],
  minutes: 17,
  markdown: true,
  intuition: 'A surveyor measures height above sea level. Can you use that reading directly in a satellite coordinate calculation?',
  mainFigure: 'geodetic-and-ecef',
  figureAfter: 'The ellipsoid supplies a surface and a normal',
  conceptFigures: {
    'A datum fixes the reference and a realisation makes it usable': 'height-stack',
    'Convert within one reference frame': 'equator-dot',
  },
  concepts: [
    { title: 'The ellipsoid supplies a surface and a normal', text: math`Picture a smooth, slightly flattened globe. Axes that start at its centre and turn with it form an Earth-centred, Earth-fixed (ECEF) frame. An ellipsoid of revolution models the flattened Earth. World Geodetic System 1984 (WGS 84) uses semi-major axis $a=6378137$ m and inverse flattening $1/f=298.257223563$, with $f=(a-b)/a$ and polar semi-axis $b$ in metres. Geodetic latitude $\phi$ is the angle the ellipsoid normal makes with the equatorial plane. Geocentric latitude uses the line from the Earth centre. They coincide at the equator and poles but generally differ elsewhere. Use $\phi\in[-90^\circ,90^\circ]$, east-positive longitude $\lambda$ on $[-180^\circ,180^\circ)$, and ellipsoidal height $h$ in metres along the normal, positive outward.` },
    { title: 'A datum fixes the reference and a realisation makes it usable', text: math`A geodetic datum ties positions to a reference system for Earth. A **realisation** gives that reference concrete coordinates for physical markers. It can specify their evolution with time. An ellipsoid by itself specifies only a shape. A coordinate epoch gives the date at which a coordinate is valid in its frame. Report the datum or frame realisation, axis order and height reference.

For matching height references, $h\approx H+N_g$: $H$ is orthometric height roughly measured from the geoid, and $N_g$ is the geoid separation above the ellipsoid, both in metres. The geoid is a gravity equipotential surface approximating mean sea level. Use an appropriate geoid model and vertical datum. A chart, flood or project elevation may use a different reference surface.` },
    { title: 'Convert within one reference frame', text: math`The ECEF origin is at Earth's centre, $+X$ intersects the equator and reference meridian, $+Y$ intersects the equator at 90° east, and $+Z$ points north. With $e^2=f(2-f)$ the squared eccentricity and $N=a/\sqrt{1-e^2\sin^2\phi}$ the prime-vertical radius of curvature in metres,

$$
\begin{aligned}X&=(N+h)\cos\phi\cos\lambda\\Y&=(N+h)\cos\phi\sin\lambda\\Z&=(N(1-e^2)+h)\sin\phi.\end{aligned}
$$

The outputs are in metres. A reverse conversion can recover longitude with $\operatorname{atan2}(Y,X)$ away from the poles, but latitude and height must account for flattening. Use an ellipsoid-aware inverse. At a pole longitude is arbitrary, and the centre has no useful site latitude or longitude.` },
  ],
  lab: 'earth',
  labPrompt: 'Set latitude and longitude to 0°. Change the ellipsoidal height from 0 to 20 m and check the ECEF X component. Then set longitude to +90° and watch which component carries that height.',
  labModelNote: 'One WGS 84 ellipsoid is used at all slider settings. No datum shifts, geoid heights or tectonic velocities are being modelled.',
  examples: [{ title: 'Check a height conversion before export', text: 'At an illustrative equator/prime-meridian control point the compatible orthometric height is 8 m and geoid separation is +12 m. Use h ≈ 20 m. ECEF is (6 378 157, 0, 0) m on WGS 84. Feeding 8 m into the ellipsoidal input would place the point 12 m too low.' },
    { title: 'Compute a non-equatorial coordinate', text: 'On a sphere at 45° and longitude 0°, the equatorial and vertical components would be equal. For WGS 84 at ellipsoidal height 0 m, f = 1/298.257223563 gives e² ≈ 0.00669438. With sin²45° = 0.5, N ≈ 6 388 838.290 m. Use N cos 45° for X and N(1 − e²) sin 45° for Z. This gives (4 517 590.879, 0, 4 487 348.409) m. Retain full precision until rounding the result.' },
  ],
  questions: [{ prompt: 'What ECEF position should a WGS 84 converter return at latitude 0°, longitude 90° W and ellipsoidal height 100 m?', answer: 'Use λ = −90°, N = a and sin φ = 0. X = 0 m, Y = −(6 378 137 + 100) m = −6 378 237 m, and Z = 0 m, apart from round-off.' }],
  takeaways: 'Check angular order and units, sign of longitude and height reference. A conversion between representations leaves the datum unchanged.',
  sources: [sources.wgs, sources.vertical, sources.geocentric],
};

export const localEarth = {
  id: 'enu-and-ned',
  title: 'Local east–north–up and north–east–down',
  summary: 'Anchor a tangent frame and convert position differences into local directions.',
  prerequisites: ['geodetic-and-ecef', 'basis-and-rotation'],
  minutes: 15,
  markdown: true,
  intuition: 'A station operator wants “5 m east and 2 m above the mark” from two Earth-fixed rows whose components are millions of metres.',
  mainFigure: 'local-delta',
  figureAfter: 'Local coordinates start with a named anchor',
  conceptFigures: {
    'Project onto tangent axes and the ellipsoid normal': 'anchor-axes',
    'North–east–down reorders and reverses axes': ['axis-swap', 'tangent-drop'],
  },
  concepts: [
    { title: 'Local coordinates start with a named anchor', text: math`Subtract the anchor first. Project the small arrow left over onto east, north and up. For east–north–up (ENU), choose an anchor at geodetic latitude $\phi_0$, longitude $\lambda_0$, and ellipsoidal height $h_0$. Compute its Earth-centred, Earth-fixed (ECEF) position $p_0$ in metres in the same reference frame and coordinate epoch as the input position $p$. The local vectors are projections of $p-p_0$, since the anchor must map to zero. Try the equator at zero longitude. The anchor lies on the positive X axis at the equatorial radius. A point with 2 m more X, 4 m more Y and 6 m more Z leaves a displacement of (2, 4, 6) m.` },
    { title: 'Project onto tangent axes and the ellipsoid normal', text: math`Imagine a flat patch just touching Earth at the anchor. This is the tangent plane. East and north lie along the patch. Up points out at right angles to it. The three rows below give those directions in ECEF axes. Each dot product measures how far the displacement reaches along one local axis. With $s_\phi=\sin\phi_0$, $c_\phi=\cos\phi_0$, $s_\lambda=\sin\lambda_0$, $c_\lambda=\cos\lambda_0$, the ECEF-to-ENU matrix has dimensionless rows

$$
R=\begin{bmatrix}-s_\lambda & c_\lambda & 0\\
-s_\phi c_\lambda&-s_\phi s_\lambda&c_\phi\\
c_\phi c_\lambda&c_\phi s_\lambda&s_\phi\end{bmatrix}.
$$

The rows are the local east, north and up basis directions written in ECEF. Then $p_{ENU}=R(p-p_0)$ in metres and the reverse is $p=p_0+R^Tp_{ENU}$. A vector already expressed as an ECEF displacement only needs $R$.` },
    { title: 'North–east–down reorders and reverses axes', text: math`A north–east–down (NED) system with the same anchor takes $(E,N_{local},U)\mapsto(N_{local},E,-U)$, in metres. Swapping two axes and reversing one sign preserves right-handedness. The local plane is tangent. In a spherical approximation with radius 6371 km, a point 10 km away at equal height sits about 7.8 m below the tangent plane. Measure distance along the surface. For a short arc, the drop is approximately distance squared divided by twice the radius. The exact spherical drop is the radius times one minus the cosine of the angle swept out at the centre. Divide arc length by radius for that angle in radians. At 1000 km the estimate gives 78.48 km and the exact drop is about 78.32 km. The 160 m difference matters if the job needs metre accuracy. For the normal at a geographic pole use the pipeline's declared reference meridian to define east and north.` },
  ],
  lab: 'earth',
  labOptions: { view: 'local' },
  labPrompt: 'Use the default probe 10 m along ECEF +Y. Set anchor latitude and longitude to 0° and compare the ENU and NED readouts. Then set the longitude to +90° and see where those same 10 m appear.',
  labModelNote: 'The probe is built as anchor plus a pure ECEF +Y displacement. Its physical direction therefore differs from a probe held along local east.',
  examples: [{ title: 'Check the basis at zero latitude and longitude', text: 'At that anchor the ECEF components (2, 4, 6) m of a displacement become east 4 m, north 6 m and up 2 m. The same displacement in NED is (6, 4, −2) m.' }],
  questions: [{ prompt: 'At the equator and longitude +90°, how is a 5 m ECEF +X displacement expressed in ENU?', answer: 'The local east basis is −X, north is +Z and up is +Y. The ENU vector is (−5, 0, 0) m.' }, { prompt: 'At the equator and longitude +90°, how is a 5 m ECEF +X displacement expressed in NED?', answer: 'The displacement points west. In north, east, down order it is (0, −5, 0) m.' }],
  applications: 'In a PROJ pipeline declare a shared ellipsoid and topocentric origin. Geographic input needs conversion to geocentric coordinates before the topocentric step. Use distinct latitude and longitude values in tests to detect swapped axes.',
  takeaways: 'Subtract the anchor before projecting a point. Record the anchor and its coordinate epoch.',
  sources: [sources.topocentric, sources.ros],
};

export const inertial = {
  id: 'earth-rotation-and-epochs',
  title: 'Earth rotation, inertial frames and epochs',
  summary: 'Identify the time tags needed to compare Earth-fixed and celestial coordinates.',
  prerequisites: ['enu-and-ned', 'euler-order-and-gimbal-lock'],
  minutes: 16,
  markdown: true,
  intuition: 'A fixed station moves in a sky chart. Which clock reading belongs with it?',
  mainFigure: 'fixed-vs-sky',
  figureAfter: 'Name the celestial and terrestrial systems',
  conceptFigures: {
    'Position rotation depends on the observation time': 'timing-arc',
  },
  concepts: [
    { title: 'Name the celestial and terrestrial systems', text: 'An **epoch** is a named reference instant. The **coordinate epoch** says when the coordinates are valid. The **observation time** is when the measurement was taken. In this model the **alignment epoch** is when the two sets of axes coincide and the elapsed-time clock reads zero. Earth-centred inertial (ECI) is a family label for geocentric frames whose axes are approximately fixed with respect to distant celestial directions. An Earth-centred, Earth-fixed (ECEF) frame co-rotates. For precise work name the actual systems or frame realisations, for example the Geocentric Celestial Reference System (GCRS) and a realisation of the International Terrestrial Reference System (ITRS). Generic ECI leaves the axes and convention unresolved.' },
    { title: 'Position rotation depends on the observation time', text: math`At the alignment epoch the Earth-fixed axes match the toy inertial axes. Measure time from that instant, starting at $\Delta t=0$ s. Earth turns about the fixed inertial $+Z$ axis. Then $p_I=R_z(\omega\Delta t)p_F$ for position columns $p_F,p_I$ in metres, where $\omega=7.292115\times10^{-5}$ rad/s is the nominal WGS 84 spin rate used in this simplified model. To return to Earth-fixed coordinates at the same instant, use the transpose. With a time-varying rotation $R(t)$, inertial velocity is $Rv_F+\dot R p_F$ in m/s. The dot means rate of change with time, so $\dot R$ says how fast the rotation matrix is changing. For a station fixed on the equator at zero height, $v_F=0$. The first term vanishes. The second points east with speed $a\omega\approx465$ m/s, where $a$ is the equatorial radius.` },
    { title: 'A precision transform needs Earth orientation and time scales', text: 'Use the observation time to find how far Earth has turned. Check the coordinate epoch separately. In the simplified model, subtract the alignment epoch from the observation time to find elapsed seconds.', details: 'The International Earth Rotation and Reference Systems Service (IERS) transformation from celestial to terrestrial coordinates uses celestial pole motion, Earth rotation and polar motion. Universal Time 1 (UT1) tracks Earth rotation for the Earth Rotation Angle. Terrestrial Time (TT) is used in the celestial motion model. Coordinated Universal Time (UTC) is a civil timestamp scale with leap seconds. A production library needs consistent time conversions and Earth orientation parameters for the date.' },
  ],
  lab: 'earth',
  labOptions: { initialHours: 1, view: 'spin' },
  labPrompt: 'Set latitude, longitude and height to zero. Return elapsed time to 0 h and compare Earth-fixed and toy inertial coordinates. Increase it to 6 h. Check that ECEF and Z stay fixed while inertial X and Y change.',
  labModelNote: 'The constant-spin graphic omits polar motion, precession, nutation and Earth-orientation data. Its alignment epoch is artificial.',
  examples: [{ title: 'Budget a one-second timestamp error', text: math`At the equator with radius $a=6378137$ m, small timing error $\delta t$ gives a horizontal displacement about $a\omega|\delta t|$. With $\delta t=1$ s, that is about 465 m in the toy inertial transform. At the spin axis the position contribution vanishes.` }],
  questions: [{ prompt: 'In the toy inertial model, an ECEF point starts on +X at the alignment epoch. Where is it in the inertial frame after one quarter of the spin period?', answer: 'The spin angle is +90°, so the point lies along inertial +Y with the same radius.' }, { prompt: 'A real data record supplies UTC for an ECEF-to-inertial transform. What further inputs are needed to replace the toy model\'s arbitrary alignment epoch?', answer: 'Declare the terrestrial and celestial frames, convert UTC to the appropriate time scales and supply Earth-orientation inputs. The clock value alone does not determine the frame alignment.' }],
  takeaways: 'Name the actual frames, observation time and coordinate epoch. Use a state transform for position and velocity.',
  sources: [sources.iers, sources.spice, sources.wgs],
};
