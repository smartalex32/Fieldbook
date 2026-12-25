import { arizona, diffraction, landsat, mit, photometry, radiometry, si, thermal } from './sources.js';

export const lightAndBands = {
  id: 'light-and-bands',
  prerequisites: ['wavelength-power-and-direction'],
  title: 'Light, bands and measurements',
  summary: 'Predict what supplies the signal in a visible, reflected infrared, or thermal image.',
  outcome: 'Convert vacuum wavelength to frequency and connect three optical bands to their measurement mechanisms.',
  minutes: 12,
  intuition: 'A greenhouse camera can show leaf shape in daylight. A thermal camera can still show a warm pipe when the lights are off. Both measure light in selected ranges of wavelength, called bands.',
  figureAfter: 'From the scene to a claim',
  conceptFigures: {
    'One spectrum and two wavelength conventions': 'wave-in-glass',
    'Energy arrives in photons': 'photon-packets',
  },
  lab: 'sources',
  labPrompt: 'Start with the 0.86 µm band in daylight, then choose 11 µm and compare the two arrows. At 4 µm raise the surface temperature from 300 K to 400 K. Then switch the sunlight off and choose 0.86 µm again.',
  labModelNote: 'The sun is treated as an ideal emitter at 5,772 K, directly overhead, with no air in the way. The surface is matt and opaque, and it reflects the same share at every wavelength.',
  concepts: [
    {
      title: 'One spectrum and two wavelength conventions',
      text: 'Visible light and infrared (IR) are adjacent parts of the electromagnetic spectrum. Frequency is cycles per second. Wavelength is the distance between equal points on successive cycles. At a boundary that is not moving, the frequency stays fixed while the speed and wavelength change.\n\nPhase is position within a cycle, and the speed at which a crest moves is the phase speed. In a transparent medium the refractive index measures how much the phase speed is reduced. \\[\\nu=c/\\lambda_0,\\qquad \\lambda_m=\\lambda_0/n\\]\n\nHere \\(\\nu\\) is frequency (Hz), \\(c=299\\,792\\,458\\ \\mathrm{m/s}\\) is the vacuum speed of light, \\(\\lambda_0\\) is vacuum wavelength (m), \\(\\lambda_m\\) is wavelength in the medium (m), and \\(n\\) is the unitless refractive index at that frequency.\n\nBand labels in this course use vacuum wavelengths. The RF course writes wavelength in the medium as λ and frequency as f.',
    },
    {
      title: 'Energy arrives in photons',
      text: 'A photon is one packet of electromagnetic energy. At a given frequency each photon has the same energy, so equal optical powers at different wavelengths can deliver different numbers of photons per second. \\[Q=h\\nu=hc/\\lambda_0\\] Photon energy \\(Q\\) is in joules, and the Planck constant \\(h\\) is exactly \\(6.62607015\\times10^{-34}\\ \\mathrm{J\\,s}\\). A longer vacuum wavelength gives less energy per photon.\n\nPolarisation describes the direction and relative motion of the electric field. It can affect reflection from glass and transmission through a filter, even when the final camera reports only brightness.',
    },
    {
      title: 'From the scene to a claim',
      text: 'A passive camera collects light already leaving the scene. A visible camera looking at leaves in daylight measures predominantly reflected illumination. Near infrared and short-wave infrared often measure reflected light from ordinary sunlit surfaces too. For example, Landsat 8 uses bands around 0.86 µm and 1.6 µm for reflected-light measurements and bands near 11 µm for thermal measurements.\n\nIn a thermal band near 10 µm, the scene near room temperature can supply substantial emission. Temperatures in this course are in kelvin (K). Subtract 273 to get degrees Celsius, so 300 K is about 27 °C. The names of bands vary between disciplines and sensors, and reflected and emitted components can coexist. A band label identifies wavelengths, while the measurement mechanism depends on source, scene and sensor.\n\nAn optical filter selects a band. A lens maps directions onto a sensor. The electronics digitise each sensor sample, and processing can map the samples to colours. In this chain, a bright colour can correspond to a high reading under a chosen display scale. Inferring leaf temperature or reflectance requires a calibrated relationship between that reading and the scene.',
    },
  ],
  examples: [{
    title: 'Compare a green band and a thermal band',
    text: 'For green light at 550 nm, divide \\(2.998\\times10^8\\ \\mathrm{m/s}\\) by \\(550\\times10^{-9}\\ \\mathrm{m}\\) to obtain \\(5.45\\times10^{14}\\ \\mathrm{Hz}\\). At 10 µm the same calculation gives \\(3.00\\times10^{13}\\ \\mathrm{Hz}\\). The 10 µm photons carry about 1/18 as much energy. A warm panel can emit in both bands, with the dominant measurable emission near room temperature in the infrared.',
  }],
  questions: [
    { prompt: 'A beam of vacuum wavelength 600 nm enters glass with refractive index 1.50. What is its wavelength in glass?', answer: 'Divide the vacuum wavelength by the refractive index: \\(\\lambda_m=600\\ \\mathrm{nm}/1.50=400\\ \\mathrm{nm}\\).' },
    { prompt: 'A 600 nm vacuum-wavelength beam enters stationary glass. What frequency does it have in the glass?', answer: 'The frequency is continuous across the stationary interface. It equals \\(c/(600\\times10^{-9}\\ \\mathrm m)\\approx 5.00\\times10^{14}\\ \\mathrm{Hz}\\).' },
    { prompt: 'A greenhouse leaf is bright in a daytime 0.86 µm image. What should you confirm before inferring high temperature?', answer: 'Find what produces the band signal and how it was calibrated. At 0.86 µm in daylight an ordinary leaf principally reflects sunlight. A bright reading can reflect illumination, reflectance, or camera settings.' },
  ],
  takeaways: 'Use vacuum wavelengths for band labels. Start an interpretation by identifying the light source and the transformation from detector reading to the quantity of interest.',
  sources: [si, landsat, mit('11–14', 'Waves and electromagnetic fields')],
};

export const radiometricQuantities = {
  id: 'radiometric-quantities',
  title: 'Radiance, irradiance and photometry',
  summary: 'Choose how to describe light leaving a surface, travelling in one direction, or falling on a detector.',
  outcome: 'Convert radiance into collected power for a small uniform cone and distinguish radiometry from photometry.',
  minutes: 14,
  prerequisites: ['light-and-bands'],
  intuition: 'Photograph a large matte panel, then reduce the lens opening. The patch still emits as before. The smaller cone of rays reaching the sensor reduces the power collected.',
  figureAfter: 'From a directional scene to a receiving surface',
  conceptFigures: {
    'Power, area and direction': ['four-quantities', 'distance-and-wall'],
    'From collected watts to human-visible light': 'eye-weighting',
  },
  lab: 'cone',
  labPrompt: 'Start with the 0.020 sr cone falling straight on. Check the irradiance of 0.080 W/m², then tilt the receiver to 60°. Next, set the tilt back to zero and halve the cone.',
  labModelNote: 'The cone is narrow and has the same radiance in every direction within it. The radiance is fixed at 4.0 W/(m²·sr) and the receiver has an area of 5.0 mm².',
  concepts: [
    {
      title: 'Power, area and direction',
      text: 'Radiometry measures optical energy and power. Radiant flux \\(\\Phi\\) is optical power (W).\n\nIrradiance \\(E\\) is incident power per receiving area (W/m²). Radiant exitance \\(M\\) is outgoing power per emitting area (W/m²), added up over every outward direction. Two surfaces can have equal exitance yet send different power toward the camera.\n\nRadiant intensity \\(I\\) is source power per solid angle (W/sr), useful when a source is small compared with its distance.\n\nA solid angle measures how much of the directional sphere a bundle occupies. A patch of area \\(A_\\perp\\) in m² projected perpendicular to the line of sight at distance \\(r\\) in m subtends about \\(\\Omega=A_\\perp/r^2\\) steradians (sr) when the patch is small compared with the distance.\n\nA perpendicular small receiver viewing a distant point source with intensity \\(I\\) receives irradiance \\(I/r^2\\).',
    },
    {
      title: 'From a directional scene to a receiving surface',
      text: 'Radiance \\(L\\) is power per projected area and per solid angle (W/(m²·sr)).\n\nTilting a surface makes it look smaller from the instrument. Projecting an area at angle \\(\\theta\\) to its normal multiplies that area by \\(\\cos\\theta\\), with \\(\\theta\\) measured in radians.\n\nA uniform narrow cone at a receiver therefore gives \\[E\\approx L\\Omega\\cos\\theta,\\qquad \\Phi\\approx EA\\] where \\(E\\) is irradiance (W/m²), \\(\\Omega\\) is cone solid angle (sr), and \\(A\\) is the actual receiving area (m²), assumed uniformly lit.\n\nFor a wide cone, divide it into many narrow ones, work out \\(L\\Omega\\cos\\theta\\) for each and add the results. A lossless clear path in a uniform medium preserves radiance along a ray.\n\nThe inverse-square law for a fixed small source follows from its shrinking angular area. An extended uniform wall that still fills the view can have unchanged measured irradiance at a fixed aperture.',
    },
    {
      title: 'From collected watts to human-visible light',
      text: 'Work from flux to irradiance first. If 0.002 W falls uniformly on 0.10 m², irradiance is 0.020 W/m².\n\nTo predict collected flux from an extended source, start with its radiance. For a near-normal cone of 0.020 sr viewing a scene at 4.0 W/(m²·sr), irradiance is 4.0 × 0.020 = 0.080 W/m². A receiving area of 5.0 mm² = 5.0 × 10⁻⁶ m² collects 4.0 × 10⁻⁷ W. Solid angle accounts for how much of the scene reaches the receiver.\n\nSpectral radiance is radiance per wavelength interval. A detector weights it by its response across wavelengths. Photometry uses a different weighting, the standard sensitivity of the light-adapted human eye. Values weighted in this way are called photopic.\n\nA beam near 555 nm contributes about 683 lm per radiant watt, giving 1.37 lm for 0.002 W. Over 0.10 m² that is 13.7 lx. Infrared power contributes negligible photopic illuminance.\n\nLuminous flux uses lumens, illuminance uses lux (lm/m²), luminous intensity uses candelas (lm/sr), and luminance uses cd/m².'
    },
  ],
  examples: [{
    title: 'A uniform reference patch fills a cone',
    text: 'A near-normal cone of \\(0.020\\ \\mathrm{sr}\\) sees band radiance \\(4.0\\ \\mathrm{W/(m^2\\,sr)}\\). The irradiance is \\(4.0\\times0.020=0.080\\ \\mathrm{W/m^2}\\). A receiving area of \\(5.0\\ \\mathrm{mm^2}=5.0\\times10^{-6}\\ \\mathrm{m^2}\\) collects \\(4.0\\times10^{-7}\\ \\mathrm{W}\\) in the band. The steradian cancels when multiplying radiance by solid angle. RF courses refer to power flow per area as power flux density and reserve E for the electric field.',
  }],
  questions: [
    { prompt: 'In the worked example the cone stays narrow and makes a 60° angle to the receiving surface normal. What irradiance results?', answer: 'The projected area factor is \\(\\cos(\\pi/3)=0.5\\). The irradiance drops to \\(0.080\\times0.5=0.040\\ \\mathrm{W/m^2}\\).' },
    { prompt: 'A nearly monochromatic beam holds almost a single wavelength. One of 2.0 mW at 555 nm is spread uniformly over 0.10 m². Estimate illuminance.', answer: 'Near the photopic peak, \\(0.0020\\ \\mathrm{W}\\times683\\ \\mathrm{lm/W}=1.37\\ \\mathrm{lm}\\). Divide by \\(0.10\\ \\mathrm{m^2}\\) for about 14 lx. An equal-power infrared beam would give negligible photopic illuminance.' },
  ],
  takeaways: 'Radiance follows a direction. Irradiance adds incident power across directions at a surface. The units make the required angular integral visible.',
  sources: [arizona('1–11', 'Solid angle, projections, radiometric quantities and transfer'), radiometry, photometry, si],
};

export const thermalSpectra = {
  id: 'thermal-spectra',
  title: 'Planck spectra and thermal emission',
  summary: 'Use a blackbody spectrum and a passband to predict a thermal radiance signal.',
  outcome: 'Estimate the wavelength peak and band-integrated radiance of a thermal source.',
  minutes: 15,
  prerequisites: ['radiometric-quantities'],
  intuition: 'A room-temperature reference plate looks dark in a dim room, yet an infrared instrument records it clearly. The plate emits a continuous spectrum set by its temperature and surface properties.',
  lab: 'spectrum',
  labPrompt: 'Keep the 8–14 µm band fixed and raise the source from 300 K to 450 K. Track the peak and band radiance. Then narrow the band around 10 µm.',
  labModelNote: 'The shaded area under the curve, between the two edges, is the band radiance. It counts even when the peak lies outside the band.',
  figureAfter: 'Planck spectral radiance',
  conceptFigures: {
    'Add power across wavelength bins': 'band-bins',
    'The peak and the total answer different questions': 'peak-and-total',
    'From emitted spectrum to a channel': 'emissivity-and-band',
  },
  concepts: [
    {
      title: 'Add power across wavelength bins',
      text: 'A spectral density here gives radiance per unit of wavelength. Multiply the density by the width of a band to get that band’s radiance when the density is roughly constant across it. For a synthetic 8–12 µm channel, approximate it by three constant bins:\n\n8–9 µm: 4 W/(m²·sr·µm) × 1 µm = 4 W/(m²·sr).\n9–10 µm: 8 W/(m²·sr·µm) × 1 µm = 8 W/(m²·sr).\n10–12 µm: 6 W/(m²·sr·µm) × 2 µm = 12 W/(m²·sr).\n\nThe wavelength units cancel in each product and the band radiance is 24 W/(m²·sr).\n\nThe 9–10 µm bin has the highest density. The wider 10–12 µm bin contributes most radiance to this band.\n\nTo go from radiance to received watts, multiply by the narrow cone solid angle and projected receiving area, as in the previous lesson. Finer bins approximate the integral of a curved spectrum.',
    },
    {
      title: 'Planck spectral radiance',
      text: 'A blackbody is an ideal surface that absorbs all light that reaches it. When it is in thermal equilibrium, meaning at one steady temperature throughout, that temperature determines how much light it emits at each wavelength. Its spectral radiance grows with absolute temperature at every wavelength.\n\nThe wavelength form of Planck’s law in vacuum is \\[B_\\lambda(\\lambda_0,T)=\\frac{2hc^2}{\\lambda_0^5\\,[\\exp(hc/(\\lambda_0 kT))-1]}\\]\n\nHere \\(B_\\lambda\\) is in W/(m²·sr·m), \\(\\lambda_0\\) is in metres and temperature \\(T\\) is in kelvin. \\(h\\) is the Planck constant (J·s), \\(c\\) is vacuum light speed (m/s), and \\(k=1.380649\\times10^{-23}\\ \\mathrm{J/K}\\) is the Boltzmann constant.\n\nMultiply a value per metre by \\(10^{-6}\\) for a value per micrometre. A per-hertz spectrum uses a different density, so the maximum of its curve corresponds to a different vacuum wavelength.',
    },
    {
      title: 'The peak and the total answer different questions',
      text: 'Wien’s displacement law for a plot per unit wavelength is \\(\\lambda_{\\mathrm{peak}}=b/T\\), where the peak is in metres and \\(b\\approx2.898\\times10^{-3}\\ \\mathrm{m\\,K}\\).\n\nThe Stefan–Boltzmann law gives total blackbody exitance \\(M=\\sigma_{\\mathrm{SB}}T^4\\) in W/m², with \\(\\sigma_{\\mathrm{SB}}\\approx5.6704\\times10^{-8}\\ \\mathrm{W/(m^2\\,K^4)}\\). Exitance integrates all wavelengths and the cosine-weighted outgoing hemisphere.\n\nA blackbody has angle-independent radiance, so its exitance is π times its wavelength-integrated radiance.',
    },
    {
      title: 'From emitted spectrum to a channel',
      text: 'Spectral emissivity \\(\\varepsilon_\\lambda\\), a unitless ratio, scales the blackbody radiance to describe emission from a real surface at the same temperature and viewing direction. A grey model treats emissivity as constant over the band of interest.\n\nIntegrate spectral radiance times the unitless optical response over wavelength for a radiance-weighted channel.\n\nA photon-counting prediction additionally weights by photons per joule and detector conversion efficiency.\n\nReflected sunlight, and sources that do not glow from heat, such as light-emitting diodes, can have very different spectra from a room-temperature blackbody. Use a measured spectrum or a justified source model. Even a perfect blackbody has power outside the instrument band.',
    },
  ],
  examples: [{
    title: 'A reference plate at 300 K',
    text: 'Its wavelength peak is \\((2.898\\times10^{-3}\\ \\mathrm{m\\,K})/(300\\ \\mathrm K)=9.66\\ \\mathrm{\\mu m}\\). At 10 µm, Planck’s law gives about \\(9.92\\ \\mathrm{W/(m^2\\,sr\\,\\mu m)}\\). A 0.20 µm wide rectangular band centred there sees approximately \\(9.92\\times0.20=1.98\\ \\mathrm{W/(m^2\\,sr)}\\) if the spectrum is effectively flat over the interval.',
  }],
  questions: [
    { prompt: 'Two spectral bins have average radiance densities of 3 and 7 W/(m²·sr·µm) and widths of 2 and 0.5 µm respectively. What is their combined band radiance?', answer: 'Multiply each density by its width and add the contributions: 3 × 2 + 7 × 0.5 = 9.5 W/(m²·sr).' },
    { prompt: 'Two spectral bins have average radiance densities of 3 and 7 W/(m²·sr·µm) and widths of 2 and 0.5 µm respectively. Which contributes more band radiance?', answer: 'The first contributes 6 W/(m²·sr) and the second contributes 3.5 W/(m²·sr). The first bin contributes more because its larger width outweighs its smaller density.' },
    { prompt: 'An ideal plate warms from 300 K to 360 K. How does the wavelength of its thermal emission peak change?', answer: 'Wien\'s displacement law gives \\(2898\\ \\mathrm{\\mu m\\,K}/T\\). The peak shifts from about 9.66 µm to 8.05 µm.' },
    { prompt: 'An ideal plate warms from 300 K to 360 K. By what factor does its total radiant exitance change?', answer: 'Stefan–Boltzmann scaling gives \\((360/300)^4\\approx 2.07\\). A narrow band has its own ratio from Planck\'s law.' },
    { prompt: 'At the same temperature, two grey surfaces have emissivities 0.95 and 0.55. Compare their emitted radiances in a narrow band.', answer: 'With equal temperature and wavelength the Planck term cancels. The higher-emissivity surface emits \\(0.95/0.55=1.73\\) times as much. A camera can also see reflected surroundings.' },
  ],
  takeaways: 'Peak wavelength guides band choice. Integrate the weighted spectrum for the channel signal and keep emission separate from reflection.',
  sources: [si, thermal, arizona('14, 16–20', 'Source families, blackbody radiation and emissivity')],
};

export const raysAndFocus = {
  id: 'rays-and-focus',
  title: 'Rays, lenses and focus',
  summary: 'Locate the real image of a subject and explain what happens when the sensor plane stays fixed.',
  outcome: 'Use a thin-lens model to predict an image plane and signed magnification.',
  minutes: 14,
  prerequisites: ['what-a-lens-does', 'light-and-bands'],
  intuition: 'Set a greenhouse lens to focus on one bench, then move a calibration card closer. Its edges soften while the sensor stays in the same position.',
  lab: 'rays',
  labPrompt: 'Start with the card at 200 mm. Move it to 100 mm and compare the ray intersection with the fixed sensor plane.',
  figureAfter: 'Where an image forms',
  conceptFigures: {
    'Rays describe local propagation': 'bounce-and-bend',
    'Move the object or move the image plane': ['closer-object', 'virtual-image'],
  },
  concepts: [
    {
      title: 'Rays describe local propagation',
      text: 'Geometrical optics represents light with rays. It is most useful when dimensions are large compared with the wavelength.\n\nReflection turns a ray through equal incidence and reflection angles measured from the surface normal. Refraction bends a ray at a transparent interface as the phase speed changes. Snell’s law is \\(n_1\\sin\\theta_1=n_2\\sin\\theta_2\\), where the two refractive indices are unitless, and the incidence and refraction angles are in radians from the normal.\n\nDispersion is the change of refractive index with wavelength, so different bands can focus differently.',
    },
    {
      title: 'Where an image forms',
      text: 'An ideal converging thin lens makes rays from one object point meet at one image point in the paraxial approximation, meaning ray angles are small.\n\nTrace a ray parallel to the axis to the far focal point and a ray through the lens centre without changing its angle. Their intersection locates the image. \\[\\frac{1}{f}=\\frac{1}{u}+\\frac{1}{v},\\qquad m=-\\frac vu\\]\n\nHere \\(f\\) is focal length, \\(u\\) is object distance, and \\(v\\) is image distance, all in metres. The convention uses positive \\(f\\) for a converging lens and positive \\(u\\) for a real object on the input side. A positive \\(v\\) is a real image on the output side.\n\nThe signed magnification \\(m\\) is unitless and a negative value means inversion.',
    },
    {
      title: 'Move the object or move the image plane',
      text: 'For a very distant object the rays reaching the lens from one object point are nearly parallel. The image distance approaches the focal length.\n\nAs the object moves closer from beyond the focal point, the real image plane moves farther behind the lens. A fixed sensor then intercepts a spread of rays, called defocus blur.\n\nWith an object inside the focal length, the output rays diverge and appear to originate from a virtual image on the input side. A bare sensor on the output side cannot intercept a focused virtual image.',
    },
  ],
  examples: [{
    title: 'Focus a card at 200 mm',
    text: 'With \\(f=40\\ \\mathrm{mm}\\) and \\(u=200\\ \\mathrm{mm}\\), \\(1/v=1/(40\\ \\mathrm{mm})-1/(200\\ \\mathrm{mm})=0.020\\ \\mathrm{mm^{-1}}\\). The real image is 50 mm behind the lens. With \\(m=-0.25\\), an 8 mm mark images as a 2 mm inverted mark.',
  }],
  questions: [
    { prompt: 'Move the same card to 100 mm. How far must the sensor move to regain focus?', answer: 'The new reciprocal distance is \\(1/(40\\ \\mathrm{mm})-1/(100\\ \\mathrm{mm})=0.015\\ \\mathrm{mm^{-1}}\\), so \\(v=66.7\\ \\mathrm{mm}\\). Move the sensor about 16.7 mm away from the lens.' },
    { prompt: 'Why can a lens focused on leaves in a visible band need adjustment after a change to an infrared band?', answer: 'The refractive indices and therefore optical power can change with wavelength. The image distance for the same object can change. A wavelength-appropriate focus and transmission check measures the new operating point.' },
  ],
  takeaways: 'Carry the sign convention through the lens equation. Focus depends on image-plane position and real lenses can have a band-dependent focal length.',
  sources: [mit('1–5', 'Reflection, refraction, dispersion and thin-lens imagery')],
};

export const aperturesAndField = {
  id: 'apertures-and-field',
  title: 'Apertures, throughput and field of view',
  summary: 'Predict the effects of focal length, sensor width, and entrance pupil diameter on a camera.',
  outcome: 'Calculate field of view, f-number and the change in on-axis irradiance for a distant extended scene.',
  minutes: 15,
  prerequisites: ['rays-and-focus', 'radiometric-quantities'],
  intuition: 'A greenhouse camera needs enough width to cover a bench and enough collected light to distinguish dark leaves. Angle coverage and light collection answer separate parts of that requirement.',
  lab: 'rays',
  labOptions: { initialObjectMm: 100 },
  labPrompt: 'At 100 mm object distance, reduce the opening from 12 mm to 6 mm. Compare the defocus footprint and the unchanged intersection of the rays.',
  figureAfter: 'Coverage and collection use different geometry',
  conceptFigures: {
    'Coverage and collection use different geometry': 'field-of-view',
    'Throughput sets the power budget': 'etendue',
    'Focus tolerance and aberrations': ['focus-tolerance', 'lens-errors'],
  },
  concepts: [
    {
      title: 'Coverage and collection use different geometry',
      text: 'The aperture stop limits the ray cone from an on-axis object point. Look at that opening through the front of the lens. The opening as it appears from there is the entrance pupil. The opening as it appears from the sensor side is the exit pupil.\n\nA field stop limits which object directions are imaged. Take an ideal lens that keeps straight lines straight, called rectilinear, and focus it on a very distant scene. Active sensor width \\(w\\) and focal length \\(f\\), both in metres, give horizontal field of view \\(\\alpha=2\\arctan(w/(2f))\\) in radians.\n\nThe f-number is \\(N=f/D\\) where \\(D\\) is entrance pupil diameter in metres.\n\nImage-side numerical aperture is \\(n\\sin\\psi\\), where \\(\\psi\\) is the angle in radians between the axis and the outermost ray that gets through and \\(n\\) is the image-side refractive index. For a distant scene, small angles and air, it is about \\(1/(2N)\\).',
    },
    {
      title: 'Throughput sets the power budget',
      text: 'Étendue describes how much space a bundle of light occupies in both area and direction. A small area can carry a wide cone of directions. A wide area can carry a narrow cone.\n\nFor a small normal cone in a uniform medium, \\(G\\approx n^2 A\\Omega\\) in m²·sr, with collecting area \\(A\\) in m², cone \\(\\Omega\\) in sr and refractive index \\(n\\). A lossless system preserves étendue, so concentrating onto a smaller area generally needs a larger cone.\n\nIn air for a distant extended scene, small angles, and a circular pupil, the projected image-side cone is approximately \\(\\pi/(4N^2)\\) sr. Thus on-axis irradiance \\(E\\approx t_o L\\pi/(4N^2)\\) in W/m² for band radiance \\(L\\) in W/(m²·sr) and unitless optical transmission \\(t_o\\).\n\nNearby objects, wide cones and light clipped at the edge of the field need a more detailed model.',
    },
    {
      title: 'Focus tolerance and aberrations',
      text: 'Stopping down narrows the geometric cone. If the sensor moves off the best image plane by a small distance, the spread of rays grows more slowly with that distance.\n\nDepth of focus specifies an allowed image-plane interval for a given blur tolerance. Depth of field is the corresponding interval of object distances.\n\nAberrations are departures from ideal image formation, such as spherical aberration, coma or astigmatism away from the axis, and a focus that shifts with wavelength. Field curvature shifts best focus across the field, while distortion changes image position with field angle.\n\nA smaller aperture can reduce geometric blur while increasing diffraction blur.',
    },
  ],
  examples: [{
    title: 'Choose coverage and light level independently',
    text: 'An 8 mm wide sensor behind a 40 mm lens has a horizontal field \\(2\\arctan(8/80)=0.199\\ \\mathrm{rad}\\), about 11.4°. At 20 mm pupil diameter the lens is f/2. At 10 mm it is f/4. The smaller pupil gives one quarter of the on-axis irradiance in the distant-scene approximation, with the same nominal angular coverage.',
  }],
  questions: [
    { prompt: 'If N changes from 4 to 5.6, what happens to the exposure time needed for the same signal from a steady scene?', answer: 'Irradiance scales as \\(1/N^2\\), so time must increase by \\((5.6/4)^2=1.96\\), about a factor of two, assuming unchanged transmission and linear integration.' },
    { prompt: 'Which change helps a fixed-width sensor cover a wider bench from the same position, a shorter focal length or a larger aperture at fixed focal length?', answer: 'A shorter focal length increases the field angle for the same sensor width. A bigger aperture mainly changes the cone of rays admitted from points already within that field.' },
  ],
  takeaways: 'Set field of view with focal length and sensor size. Set collection with the pupil and check focus at the band and distance of use.',
  sources: [mit('6–9, 25–26', 'Stops, aberrations and defocus'), arizona('6–11', 'Étendue, radiant transfer and radiometers')],
};

export const opticalDiffraction = {
  id: 'optical-diffraction',
  title: 'Diffraction and optical resolution',
  summary: 'Estimate the best-case separation of two points for a finite optical pupil.',
  outcome: 'Compute Airy first-zero radius and explain when geometric focus alone is inadequate.',
  minutes: 14,
  prerequisites: ['apertures-and-field'],
  intuition: 'Even with correct focus, a distant point seen through a circular opening produces a bright central disc with weaker rings. The pupil limits how tightly waves can concentrate.',
  lab: 'spot',
  labPrompt: 'Change the wavelength from 550 nm to 900 nm and watch the dark ring grow. Then reduce the pupil from 12 mm to 6 mm. Compare the Airy radius at each step.',
  labModelNote: 'The pupil is the clear circular opening of the lens. The Airy radius is the distance from the centre of the spot to the first dark ring. The pixels do not change the spot. They only show how many readings it covers.',
  figureAfter: 'The Airy pattern is a point response',
  conceptFigures: {
    'Wave amplitudes add': 'waves-add',
    'The Airy pattern is a point response': 'two-bands',
    'Resolution is tied to a criterion': 'two-points',
  },
  concepts: [
    {
      title: 'Wave amplitudes add',
      text: 'Geometrical rays locate ideal image points. The Huygens–Fresnel principle treats each point on the wavefront across the pupil as a source of a secondary wave.\n\nAt an image point, add the arriving wave amplitudes with their phases before squaring the magnitude to obtain irradiance. The fields can reinforce or cancel, which is called interference. Diffraction is the spreading and interference associated with finite openings or edges.\n\nFresnel diffraction covers distances close to the opening, where the curve of the wavefronts matters. Far-field, or Fraunhofer, diffraction describes an angular pattern that an ideal lens can also form in its focal plane.',
    },
    {
      title: 'The Airy pattern is a point response',
      text: 'Image a single point of light and measure how bright each part of its spot is. The resulting pattern of irradiance is the point spread function (PSF).\n\nFor a clear circular pupil at best focus, light of a single wavelength (monochromatic light) gives the Airy pattern. At small angles in air its first dark ring lies at \\[\\theta_A\\approx1.22\\lambda_0/D,\\qquad r_A\\approx1.22\\lambda_0 N\\] where \\(\\theta_A\\) is angular radius in radians and \\(r_A\\) is radius in the distant-object focal plane in metres. \\(\\lambda_0\\) is vacuum wavelength (m), \\(D\\) the pupil diameter (m), and \\(N\\) the unitless f-number.\n\nThe diameter of the central disc is twice this radius. At the same f-number, a longer wavelength makes a larger disc.',
    },
    {
      title: 'Resolution is tied to a criterion',
      text: 'The Rayleigh criterion uses an angular separation of one first-zero radius for two equally bright incoherent point sources, meaning their irradiances add in the image. This defines a visible dip for the ideal circular pupil.\n\nWhat can be told apart in real use also depends on contrast, optical errors, motion, noise and detector sampling.\n\nThe pixel spacing only describes where the array records samples. A broad point response can cover many pixels without the camera resolving neighbouring details.',
    },
  ],
  examples: [{
    title: 'Compare an aperture in two bands',
    text: 'For a diffraction-limited f/4 lens in air, the first-zero radius is \\(1.22(0.55\\ \\mathrm{\\mu m})(4)=2.68\\ \\mathrm{\\mu m}\\) in green light and \\(1.22(10\\ \\mathrm{\\mu m})(4)=48.8\\ \\mathrm{\\mu m}\\) in a thermal band. With 12 µm pitch, the ideal thermal disc diameter covers about \\(97.6/12=8.13\\) pixel pitches. This describes blur extent, separate from the Rayleigh separation.',
  }],
  questions: [
    { prompt: 'At fixed wavelength, a circular aperture diameter doubles. What happens to its angular first zero?', answer: 'The angle scales inversely with the diameter, so it halves.' },
    { prompt: 'At fixed focal length and wavelength, a circular aperture diameter doubles. What happens to its focal-plane first-zero radius?', answer: 'Doubling the diameter halves the f-number. The ideal focal-plane first-zero radius scales with that f-number, so it halves.' },
    { prompt: 'A delivered image is resampled from 320 to 640 pixels across. Can you use the new pixel spacing as the optical resolution?', answer: 'Use the pupil, band, focus and measured point or contrast response to assess optical resolution. Resampling adds display samples calculated from prior values and leaves the recorded optical response unchanged.' },
  ],
  takeaways: 'Identify the resolution criterion and state the pupil, band and focus. Keep angular separation, focal-plane blur and pixel pitch distinct.',
  sources: [diffraction, mit('15, 17–19, 22–25', 'Interference, diffraction, point spread function and resolution')],
};
