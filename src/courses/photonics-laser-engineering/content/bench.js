import { lesson, reading } from './lesson.js';
import { source } from './sources.js';

export const passiveBench = [
  reading({
    id: 'bench-overview',
    title: 'Follow light across a bench',
    summary: 'Identify the surfaces and openings that shape light in a passive instrument.',
    prerequisites: ['waves-and-photons', 'coherence-and-interference'],
    figure: true,
    concepts: [
      ['Find where the spot becomes blurry', 'A microscope display shows a fuzzy spot where you expected a point. A passive bench uses lenses, mirrors and stops to redirect and shape light already supplied by a source. A lens changes the direction of rays as they pass through its surfaces. A mirror sends rays back into their original medium.'],
      ['Trace a ray, then look at the whole beam', 'A ray is a line showing the local direction light travels in a simple material. A stop is a physical opening that blocks part of a bundle. The aperture describes the opening that limits the light admitted by the system. A ray drawing can locate an image, a reproduction of the object’s spatial pattern. To predict its sharpness, measure the profile, the distribution of light across the spot. Light passing through an opening spreads because it is a wave.'],
    ],
    sources: [source.optics, source.gaussian],
  }),
  lesson({
    id: 'refraction-and-rays',
    title: 'Rays at a surface',
    summary: 'Estimate direction and reflection at an interface and recognise total internal reflection.',
    prerequisites: ['bench-overview'],
    concepts: [
      ['Measure each angle from the normal', 'A virtual glass plate sends part of an incoming ray through its surface and part back. The normal is the line perpendicular to the surface. Reflection sends a ray back at the same angle from the normal. Refraction is the change in direction that follows from a change in wave speed across the surface. The crests must arrive in step along the interface, which gives Snell’s law. $$n_1\\sin\\theta_1=n_2\\sin\\theta_2.$$ The dimensionless phase indices $n_1,n_2$ describe the incident and transmitted media. The angles $\\theta_1,\\theta_2$ are measured in radians from their respective forward normals. The wave frequency stays the same across a stationary interface.'],
      ['An angle can close off the transmitted ray', 'A ray entering a lower-index medium bends away from the normal. The transmitted angle reaches 90° at the critical angle. Above it, total internal reflection sends all power back in the ideal model of two lossless, extended media. A field still extends a short distance into the lower-index side. This evanescent field decays across that side and will matter in coupled waveguides.'],
      ['Count the reflection from an ordinary window', 'The Fresnel equations relate the reflected field to the indices, angle and polarization. At normal incidence the power reflection is $$R=\\left(\\frac{n_1-n_2}{n_1+n_2}\\right)^2.$$ Here $R$ is the dimensionless reflected fraction and the indices are dimensionless. Coatings redirect selected fractions through interference between reflected waves. A bare interface and a coated stack can therefore have very different transmission.'],
    ],
    example: ['From air into glass', 'Take $n_1=1.00$, $n_2=1.50$ and an incoming angle of 30°. Snell’s law gives $\\sin\\theta_2=1.00\\sin(30^\\circ)/1.50=0.333$, so the ray bends towards the normal to 19.5°. At normal incidence that same uncoated interface reflects $((-0.50)/2.50)^2=0.040$, or 4.0%.'],
    practice: [
      ['A ray in glass of index 1.50 reaches air of index 1.00 at 45°. Is there a transmitted travelling ray?', 'The critical angle is arcsin(1.00/1.50) ≈ 41.8°. The 45° ray exceeds it, so there is total internal reflection.'],
      ['What is the normal-incidence reflectance if the glass of index 1.50 touches a liquid of index 1.40?', 'The power fraction is (0.10/2.90)² ≈ 0.00119, or 0.119%. Matching the indices reduces the reflection.'],
    ],
    check: ['Light enters glass from air at 30° from the normal. Which angle is smaller?', ['The incident angle', 'Both angles are equal.', 'The transmitted angle', 'The normal is 30° from both rays.'], 2, 'The higher index on the transmitted side requires a smaller sine and a smaller angle in this case.'],
    equationNotation: { n_1: 'Phase index of the incident medium, dimensionless.', n_2: 'Phase index of the transmitted medium, dimensionless.', '\\theta_1': 'Angle of incidence from the normal, in radians.', '\\theta_2': 'Angle of transmission from the normal, in radians.', R: 'Reflected optical power fraction.' },
    sources: [source.waves, source.optics],
  }),
  lesson({
    id: 'diffraction-and-divergence',
    title: 'Why a small opening spreads light',
    summary: 'Estimate the angular spread of an aperture and distinguish near and far patterns.',
    prerequisites: ['refraction-and-rays', 'coherence-and-interference'],
    relevance: 'Optional refresher on [optical diffraction and the circular-aperture spot](#course/electro-optical-infrared-engineering/optical-diffraction). The angle here is measured out from the centre of the pattern.',
    concepts: [
      ['The opening sets a spread', 'A camera stop makes a point blurrier as the opening gets very small. Diffraction is spreading and interference that occur when a wave passes a finite opening. Different points across the opening send fields to the same point on the screen. At some angles those contributions cancel. Reducing the width requires looking farther off axis before the path differences are large enough to cancel.'],
      ['Near the stop and far from it', 'The near-field or Fresnel pattern changes shape with distance as curvature across the opening matters. In the far field, also called the Fraunhofer region, the angular shape becomes nearly constant. For an aperture of diameter $D_\\mathrm{ap}$ metres and light of local wavelength $\\lambda$ metres, a distance much greater than $D_\\mathrm{ap}^2/\\lambda$ is a useful far-field check. An ideal lens can also make a far-field pattern in its back focal plane for illumination at the lens aperture.'],
      ['Use the first dark ring as a convention', 'For an evenly lit circular aperture, the Airy pattern consists of a central bright disk and rings. At small angles the radius to the first dark ring is $$\\theta_\\mathrm{A}\\simeq1.22\\lambda/D_\\mathrm{ap}.$$ The angle $\\theta_\\mathrm{A}$ is in radians. This is one radius, so the full angular diameter is twice as large. A rectangular opening instead gives a pattern with different widths along its two axes. A grating is a repeated pattern of openings or phase shifts that sends different wavelengths into different directions.'],
    ],
    example: ['Compare two circular stops', 'Use a uniform 550 nm wave in air and a 2.0 mm stop. The far-field check is $(0.002\\,\\mathrm m)^2/(5.50\\times10^{-7}\\,\\mathrm m)=7.3\\,\\mathrm m$. Well beyond that scale, $1.22(5.50\\times10^{-7}\\,\\mathrm m)/(0.002\\,\\mathrm m)=0.336$ mrad to the first dark ring. Halve the opening to 1.0 mm and the angle doubles to 0.671 mrad.'],
    practice: [
      ['At fixed aperture, what happens to the Airy angle if 550 nm light is replaced by 660 nm light?', 'The angle grows by the wavelength ratio 660/550 = 1.20.'],
      ['The first dark ring lies 0.40 mrad from the centre. What angular diameter does it mark?', 'The diameter runs from one side to the opposite side through the centre. It is 0.80 mrad.'],
    ],
    check: ['An evenly lit 1 mm stop is replaced by a 2 mm stop at the same wavelength. What happens to the first dark ring angle?', ['It doubles.', 'It halves.', 'It stays fixed.', 'It becomes zero.'], 1, 'At fixed wavelength the angular radius is inversely proportional to the diameter of the opening.'],
    equationNotation: { '\\theta_\\mathrm{A}': 'Angle in radians from the optical axis to the first dark Airy ring.', '\\lambda': 'Wavelength in the propagation medium, in metres.', 'D_\\mathrm{ap}': 'Circular aperture diameter in metres.' },
    sources: [source.waves, source.optics, source.gaussian],
  }),
  lesson({
    id: 'gaussian-beams',
    title: 'Measure a Gaussian beam by its radius',
    summary: 'Use the 1/e² intensity radius to predict waist, Rayleigh length and divergence.',
    prerequisites: ['diffraction-and-divergence', 'waves-and-photons'],
    concepts: [
      ['Agree where to measure the radius', 'A beam profiler reports 1.00 mm at the narrowest point, while a model asks for 0.50 mm. Both values can describe the same beam. An ideal circular Gaussian beam has an intensity that falls smoothly with distance from the centre. The Gaussian radius is the distance where intensity is 1/e² of its value on that plane’s axis, about 13.5%. At that radius the field amplitude is 1/e of its on-axis value. The waist is the plane where that radius is smallest. The 1/e² diameter is twice the radius.'],
      ['Find where the radius grows by √2', 'A paraxial model describes light travelling at small angles to the main axis. In that model an ideal, round beam in free space has $$z_R=\\pi w_0^2/\\lambda_0,\\qquad w(z)=w_0\\sqrt{1+(z/z_R)^2}.$$ Here $w_0$ is the waist radius, $w(z)$ is the radius a distance $z$ from the waist, $z_R$ is the Rayleigh length, and $\\lambda_0$ is the vacuum wavelength. All lengths are in metres. At one Rayleigh length the radius is $\\sqrt{2}$ times the waist and the area within that radius doubles.'],
      ['Far from the waist, the radius grows almost linearly', 'At distances much greater than $z_R$, the radius grows at a slope of about $\\theta_\\mathrm{div}=\\lambda_0/(\\pi w_0)$. Here $\\theta_\\mathrm{div}$ is the divergence half-angle in radians. A smaller waist spreads faster. A wavefront joins points of equal phase. In this model the wavefront is flat at the waist and curves outward after it. Its curvature radius describes the phase surface, while the beam radius describes the transverse intensity. A clipped or asymmetric beam can depart from this result. Report the width convention, measurement plane, and directional widths before comparing a real profile to the model.'],
    ],
    example: ['The bench reference beam', 'Take 632.8 nm and a 0.50 mm waist radius. Use $\\pi(5.0\\times10^{-4}\\,\\mathrm m)^2/(6.328\\times10^{-7}\\,\\mathrm m)=1.24$ m for the Rayleigh length. At 1.24 m, the radius is about $0.50\\sqrt{2}=0.71$ mm and the diameter is 1.41 mm. The predicted far-field half-angle is 0.403 mrad.'],
    practice: [
      ['An ideal 632.8 nm beam has a waist diameter of 1.00 mm. What waist radius should you enter in the model?', 'Enter 0.50 mm. Entering the diameter as a radius would quadruple the estimated Rayleigh length.'],
      ['At fixed wavelength, a redesign halves the waist radius. How does the Rayleigh length change?', 'It becomes one quarter as large because the Rayleigh length scales with the square of the waist radius.'],
    ],
    lab: 'gaussian',
    labPrompt: 'Keep the wavelength at 632.8 nm. Move the distance to 1.24 m to check the radius, then reduce the waist and compare the divergence half-angle.',
    check: ['At the Gaussian radius, which fraction of on-axis intensity remains?', ['1/2', '1/e', '1/e²', 'Zero'], 2, 'The Gaussian width convention in this course is the intensity 1/e² radius. At that radius the electric field amplitude retains 1/e.'],
    equationNotation: { z_R: 'Rayleigh length in metres.', w_0: 'Minimum 1/e² intensity radius in metres.', 'w(z)': '1/e² intensity radius at z, in metres.', z: 'Axial distance from the waist in metres.', '\\lambda_0': 'Vacuum wavelength in metres.', '\\theta_\\mathrm{div}': 'Divergence half-angle in radians.' },
    sources: [source.gaussian, source.waves],
  }),
  lesson({
    id: 'focus-and-resolution',
    title: 'Focus a beam and resolve a detail',
    summary: 'Distinguish the plane where rays focus from the size of the optical spot.',
    prerequisites: ['refraction-and-rays', 'diffraction-and-divergence', 'gaussian-beams'],
    concepts: [
      ['Two predictions for the same lens', 'A simulated microscope needs both the image location and the size of a point image there. A thin lens treats bending as occurring in a single plane. For a converging lens, a nearly parallel bundle focuses a focal length behind it. For a real object and real image with positive distances on opposite sides, $$1/f=1/s+1/s_i.$$ Here $f$ is the lens focal length, $s$ is object distance, and $s_i$ is image distance, all in metres. An image on a screen needs converging rays. A virtual image is inferred by tracing diverging rays backward.'],
      ['A focus still has area', 'For a uniform circular aperture and a distant object, the Airy first-dark-ring radius in the focal plane is about $f\\theta_\\mathrm{A}$. For a nearly collimated, unclipped Gaussian input of 1/e² radius $w_\\mathrm{in}$ at an ideal lens, the approximate new waist is $w_0\\simeq \\lambda_0 f/(\\pi w_\\mathrm{in})$. Both radii are in metres and $\\theta_\\mathrm{A}$ is in radians. These spot sizes use distinct input profiles and width conventions. The Gaussian estimate assumes the incident Rayleigh length is long compared with the focal length.'],
      ['Diagnose defocus and aberration', 'Defocus moves the sensor away from the image plane. An aberration is a departure from ideal imaging, such as colour-dependent focal length or blur from rays near the lens edge. Closing an aperture can reduce some aberrations while increasing diffraction. Depth of focus is the sensor-position range that still gives an acceptable image. State what counts as acceptable, such as a minimum contrast at a specified spacing.'],
    ],
    example: ['Locate an image and check the scale of diffraction', 'A model 50 mm lens images an object 100 mm away. The reciprocal of image distance is $1/(50\\,\\mathrm{mm})-1/(100\\,\\mathrm{mm})=1/(100\\,\\mathrm{mm})$, giving a real image 100 mm away. In a separate distant-object case the image is near 50 mm. With a uniformly filled 5.0 mm aperture at 550 nm the first dark ring radius is $(50\\,\\mathrm{mm})(1.22)(550\\,\\mathrm{nm})/(5.0\\,\\mathrm{mm})=6.71\\,\\mathrm{\\mu m}$. The two predictions use different object distances.'],
    practice: [
      ['A point at infinity is imaged by a 50 mm lens. Where should the image plane be in the thin-lens model?', 'At the focal plane, 50 mm behind the lens. The rays arrive nearly parallel.'],
      ['The ideal circular aperture is stopped down from 5 mm to 2.5 mm at the same focal length and wavelength. What happens to the diffraction spot radius?', 'It doubles, even if stopping down happens to reduce aberrations in a real lens.'],
    ],
    check: ['A lens is in focus but a point still appears as a finite disk in the ideal wave model. What explains the disk?', ['The sensor must be behind the image plane.', 'Diffraction from the finite opening spreads the point image.', 'The optical frequency changes at the lens.', 'Every real image must shrink to a mathematical point.'], 1, 'Ray geometry locates the focus. The wave model gives the finite diffraction pattern around it.'],
    equationNotation: { f: 'Focal length in metres.', s: 'Object distance in metres.', s_i: 'Image distance in metres, positive for this real image.', w_0: 'Focused Gaussian waist radius in metres.', 'w_\\mathrm{in}': 'Input Gaussian 1/e² intensity radius in metres.', '\\lambda_0': 'Vacuum wavelength in metres.', '\\theta_\\mathrm{A}': 'Angle from the optical axis to the first dark Airy ring, in radians.' },
    sources: [source.optics, source.gaussian, source.waves],
  }),
];
