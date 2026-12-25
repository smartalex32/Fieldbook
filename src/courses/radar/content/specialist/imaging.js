const sar = {
  id: 'spaceborne-sar-polarimetry-products',
  prerequisites: ['sar-earth-observation', 'waves-polarization-farfield'],
  title: 'Spaceborne SAR products & polarimetry',
  summary: 'Choose the right satellite product for measurements of terrain, water, or vegetation and trace what processing does to the data.',
  intuition: 'A sound recording can be kept as the full recording, as a loudness curve or as a note that says “noisy”. Each is useful, and each step throws something away for good. Satellite products differ in the same way.',
  conceptFigures: {
    'Focusing builds a complex image': 'products-focus',
    'Detection, projection, and normalization': 'products-what-is-kept',
    'Polarimetry compares scattering mechanisms': 'polar-three-ways-back',
  },
  lab: 'spaceborne-sar-polarimetry-products',
  labPrompt: 'Two passes saw the same pixel. Both arrows are equally long, but the second is turned by 90°. In the complex product you can read that angle. Switch to the detected product: only the two brightnesses are left, and they are equal. Change the phase again and check that nothing in this view moves. Then change the brightness and see what each product shows.',
  concepts: [
    {
      title: 'Focusing builds a complex image',
      text: 'The raw data of a satellite do not look like an image. Each point on the ground is spread over many echoes. The processor needs those echoes, a copy of the pulse, exact times and the exact orbit.\n\n' +
        'It first sharpens the echoes in range. Then it lines up the phases of all looks at the same place and adds them. One way is to do this pixel by pixel, which is called backprojection. Faster ways use Fourier transforms.\n\n' +
        'The result is a single-look complex (SLC) product. For each pixel it keeps an amplitude and a phase. The names of the product levels differ between missions, so read the specification.',
    },
    {
      title: 'Detection, projection, and normalization',
      text: 'A detected product keeps only how strong each pixel is. The phase is gone, and no later step can bring it back. A ground-range detected (GRD) product is of this kind. It is good for maps of brightness and useless for measuring movement by phase.\n\n' +
        'A radiometrically terrain-corrected (RTC) product goes further. It uses a map of heights to place each pixel correctly and to correct brightness that came only from the slope.\n\n' +
        'Brightness can be stated per area on the ground, as \\(\\sigma^0\\), or per area seen face-on, as \\(\\gamma^0\\). Before you compare two products, check which one is used, in what scale, at which polarization and at what angle. Ground in radar shadow stays unknown in all of them.',
    },
    {
      title: 'Polarimetry compares scattering mechanisms',
      text: 'A radar can send and receive waves that swing horizontally (H) or vertically (V). HH and VV use the same direction both ways. HV and VH are crossed.\n\n' +
        'A smooth surface sends the wave away. Branches turn part of it, so the crossed channel gets stronger. A wall or a trunk beside flat ground gives double bounce. Comparing the channels helps to tell these cases apart. The method is called polarimetric SAR, or PolSAR. One brightness alone cannot do it.\n\n' +
        'Care is needed. Wind makes water rough and bright. At L band the ionosphere can turn the polarization, which is called Faraday rotation. And a channel is not a measurement of wood in a forest until it has been compared with trees measured on the ground.',
    },
  ],
  questions: [
    { prompt: 'You have an intensity-only GRD and want to estimate deformation by phase difference between repeat passes. Which product is needed?', answer: 'Obtain compatible repeat-pass complex SLC data, or a validated interferometric product derived from them. The GRD discarded the per-pixel phase required for that calculation.' },
    { prompt: 'A lake and an unilluminated slope are both dark in a terrain-corrected image. Which evidence helps distinguish them?', answer: 'Use geometric shadow masks, view direction and terrain data. Darkness from low backscatter is a possible observation of the lake, while a shadow is an absence of illumination.' },
  ],
  sources: [
    { label: 'NASA Earthdata · Synthetic Aperture Radar', url: 'https://www.earthdata.nasa.gov/learn/earth-observation-data-basics/sar' },
    { label: 'Alaska Satellite Facility · Sentinel-1 RTC Product Guide', url: 'https://hyp3-docs.asf.alaska.edu/guides/rtc_product_guide/' },
    { label: 'NASA JPL · NISAR Science Users’ Handbook', url: 'https://nisar.jpl.nasa.gov/system/documents/files/26_NISAR_FINAL_9-6-19.pdf' },
  ],
};

const insar = {
  id: 'insar-phase-and-deformation',
  prerequisites: ['spaceborne-sar-polarimetry-products', 'phase-as-a-place-in-a-cycle'],
  title: 'InSAR coherence, phase unwrapping & deformation',
  summary: 'Compare two radar passes to estimate how far the surface moved along the radar’s viewing direction, and explain what can limit that estimate.',
  intuition: 'The minute hand of a clock shows you the minutes exactly but not how many hours have passed. To know the total, you must have watched it go round. Radar phase is such a hand, and one full turn is a few centimetres of movement.',
  conceptFigures: {
    'Register repeat-pass complex pixels': ['insar-two-passes', 'insar-agreement'],
    'A phase fringe has a physical scale': 'insar-staircase',
    'Time series and independent checks': ['insar-one-view', 'insar-trend'],
  },
  lab: 'insar-phase-and-deformation',
  labPrompt: 'The right side has sunk by 30 mm. Along the line of sight that is 25 mm, a little less than one fringe of 28 mm. Raise it to 80 mm and count the jumps in the phase. Without the river, joining them gives the right answer. Switch on River in the middle. The two banks can no longer be joined with certainty, and the result is wrong by exactly one fringe.',
  concepts: [
    {
      title: 'Register repeat-pass complex pixels',
      text: 'Take two complex images of the same place, from two passes of the satellite. Shift one until every pixel lies on its partner. Then subtract the phases pixel by pixel. The picture of these differences is an interferogram.\n\n' +
        'The difference contains several things at once: a slightly different orbit, the shape of the land, delays in the air, noise and the movement you are looking for. The first two can be calculated from the orbit and a terrain model.\n\n' +
        'Coherence says how well a small group of pixels agrees between the two passes. It runs from 0 to 1. Water, snow or growing plants make it low, and then the phase means little. A low value does not say that the ground moved far.',
    },
    {
      title: 'A phase fringe has a physical scale',
      text: 'The phase starts again after each full turn. The size of the change is \\(\\Delta\\phi=4\\pi\\Delta d/\\lambda\\), with wavelength \\(\\lambda\\) and movement \\(\\Delta d\\) along the line of sight. One turn, or fringe, is therefore half a wavelength. Which sign means “towards” depends on the product, so check it.\n\n' +
        'Unwrapping means adding the missing full turns. A computer walks from pixel to pixel and assumes that neighbours differ by less than half a turn.\n\n' +
        'This works only while the path is good. Across a river or a sharp break in the ground, the number of turns can be lost. Each side is then right in itself, but the step between them can be wrong by whole fringes. This unknown whole number of turns is called an integer offset. Many products carry connected-component flags. They number the parts that were joined without a break, so that you compare only pixels of the same part. State the reference point as well.',
    },
    {
      title: 'Time series and independent checks',
      text: 'Many images say more than two. Some pixels, such as buildings, stay stable for years. Persistent scatterer interferometry (PS-InSAR) follows them over time. A steady movement continues from image to image, while the effect of the weather comes and goes.\n\n' +
        'One direction of view measures only one part of the movement. To call it sinking, you must assume that the ground did not also move sideways. A second direction of view helps.\n\n' +
        'Compare the result with surveying or with satellite navigation receivers on the ground. And check the reference point. If that moved, everything else is wrong by the same amount.',
    },
  ],
  questions: [
    { prompt: 'A C-band product uses a 56 mm wavelength and has two full fringes across a coherent slope. What is the magnitude of line-of-sight change between the endpoints under a motion-only model?', answer: 'Each full fringe corresponds to 28 mm. Two represent 56 mm of relative line-of-sight change. Check topographic and atmospheric terms before attributing all phase to deformation.' },
    { prompt: 'Two areas have high coherence but an intervening water body does not. What does this mean for comparing unwrapped phase?', answer: 'Each area may support an internally consistent unwrap while their relative integer offset remains unconstrained across the low-coherence gap. Check connected-component flags and independent references before comparing displacement.' },
  ],
  sources: [
    { label: 'Alaska Satellite Facility · InSAR Product Guide', url: 'https://hyp3-docs.asf.alaska.edu/guides/insar_product_guide/' },
    { label: 'NASA JPL · NISAR Science Users’ Handbook', url: 'https://nisar.jpl.nasa.gov/system/documents/files/26_NISAR_FINAL_9-6-19.pdf' },
  ],
};

const gpr = {
  id: 'gpr-infrastructure-survey',
  prerequisites: ['ground-penetrating-radar', 'radar-bench-measurement'],
  title: 'Ground-penetrating radar for infrastructure surveys',
  summary: 'Plan a survey grid, calibrate wave speed, and turn a radargram into evidence with stated uncertainty.',
  intuition: 'A doctor who takes an X-ray writes down the side, the angle and the settings, or the picture is worth little a year later. A radar survey of a bridge needs the same discipline. The picture alone does not say how deep, how sure or where nobody looked.',
  conceptFigures: {
    'Record where and when each trace was taken': 'survey-grid',
    'From travel time to calibrated depth': ['survey-known-layer', 'survey-focus'],
    'Test competing explanations': 'survey-three-answers',
  },
  lab: 'gpr-infrastructure-survey',
  labPrompt: 'The concrete has a permittivity of 9, but the software starts with 4. It places the bar at 0.45 m, and its dashed arc does not fit the echoes. Change the assumed value until the arcs match. Read the depth again: 0.30 m. Then change the value by one either way and see how far the depth moves.',
  concepts: [
    {
      title: 'Record where and when each trace was taken',
      text: 'A survey of a bridge deck or a road runs along lines. A wheel measures the distance, so check it against a tape. Check the time zero as well, for example with the echo from the surface.\n\n' +
        'Write down how the antenna was turned, how high it was above the ground and in which direction it moved.\n\n' +
        'Choose the spacing of the lines from the smallest thing you want to find. Long objects show best when a line crosses them, so survey in two directions. Repeat one line over a known feature. Keep the original records, because later amplification can hide a fault in the measurement.',
    },
    {
      title: 'From travel time to calibrated depth',
      text: 'In a material with relative permittivity \\(\\epsilon_r\\) and little loss, the speed is about \\(v=c/\\sqrt{\\epsilon_r}\\). With both antennas close together, the depth is \\(d=v\\tau/2\\), where \\(\\tau\\) is the corrected time there and back.\n\n' +
        'Suppose a layer is known to lie at 12 cm and its echo takes 2.4 ns. The speed is then 0.10 m/ns, which means that \\(\\epsilon_r\\) is about 9.\n\n' +
        'The same speed is used to pull arcs together into points. If it is wrong, a point becomes a frown or a smile, and its depth is wrong as well. Use several known features, and show how the depth changes over all plausible speeds.',
    },
    {
      title: 'Test competing explanations',
      text: 'In reinforced concrete the steel bars reflect strongly and can hide what is below. Water and salt weaken the wave.\n\n' +
        'A weak echo can therefore have many causes: greater depth, more loss, poor contact of the antenna, a rough surface or a setting in the software. Before you correct for one of them, show that it is the right one.\n\n' +
        'Compare with drawings, with a few drilled samples or with another method. Mark three kinds of area on the map: something found, nothing found, and not inspected well enough. The last two are not the same.',
    },
  ],
  questions: [
    { prompt: 'A ground-penetrating radar reflection arrives 6 ns after calibrated zero. What depth does this imply if relative permittivity is 4?', answer: 'The wave speed is \\(c/\\sqrt{4}=0.15\\,\\mathrm{m/ns}\\). Halve the round-trip distance to get \\((0.15)(6)/2=0.45\\,\\mathrm{m}\\).' },
    { prompt: 'A ground-penetrating radar reflection arrives 6 ns after calibrated zero. What depth does this imply if relative permittivity is 9?', answer: 'The wave speed is \\(c/\\sqrt{9}=0.10\\,\\mathrm{m/ns}\\). Halve the round-trip distance to get \\((0.10)(6)/2=0.30\\,\\mathrm{m}\\). This is 15 cm shallower than the estimate with permittivity 4.' },
    { prompt: 'A series of high-amplitude arcs disappears beneath a reinforcing mesh. Is the absence evidence that the features end there?', answer: 'Not by itself. Metallic screening and loss may remove usable returns. Confirm coverage conditions and compare an independent survey or verified drawing before inferring that the features stop.' },
  ],
  sources: [
    { label: 'FHWA · Ground Penetrating Radar on Bridge Decks', url: 'https://infotechnology.fhwa.dot.gov/ground-penetrating-radar-gpr-2/' },
    { label: 'FHWA · Long-Term Bridge Performance GPR testing protocol', url: 'https://www.fhwa.dot.gov/publications/research/infrastructure/structures/ltbp/16007/034.cfm' },
  ],
};

const passive = {
  id: 'civilian-passive-bistatic-radar',
  prerequisites: ['architecture-viewing-geometry', 'ambiguity-and-stretch'],
  title: 'Passive bistatic sensing with ambient broadcasts',
  summary: 'Read excess path and bistatic Doppler as geometric measurements with a reference supplied by an external transmitter.',
  intuition: 'In a valley you hear a church bell and then its echo from a cliff. You did not ring it, yet you can work out something about the cliff. Passive radar listens to a broadcast in the same way, once directly and once by a detour.',
  conceptFigures: {
    'The broadcast supplies its own reference': 'passive-two-copies',
    'Excess path length is not a one-station range': ['passive-ellipse', 'passive-no-doppler'],
    'Read a comparison rather than just a bright peak': 'passive-peaks',
  },
  lab: 'civilian-passive-bistatic-radar',
  labPrompt: 'The object is 4 km off the line between transmitter and receiver. Its detour is 3.3 km longer than the direct path, or 11 µs. Move it farther from the line and the detour grows. Go back to 4 km and slide the object to 6 km along the line, nearer to the receiver. Now set its distance from the line to 3.75 km. The detour is 3.3 km again, because this place lies on the first ellipse.',
  concepts: [
    {
      title: 'The broadcast supplies its own reference',
      text: 'Passive radar has no transmitter of its own. It uses one that is there for another purpose, such as FM radio, digital television or navigation satellites. One antenna receives the broadcast directly. This copy is the reference. Another receives the weak reflections.\n\n' +
        'Scientists use the idea to measure wind over the sea from reflected navigation signals, or to compare what they receive with known civil air traffic.\n\n' +
        'The receiver cannot choose the signal. Its bandwidth, its strength and its programme are given. The direct signal is also far stronger than any reflection, so the receiver has to handle both at once.',
    },
    {
      title: 'Excess path length is not a one-station range',
      text: 'Let \\(d_T\\) be the distance from the transmitter to the object and \\(d_R\\) the distance from the object to the receiver. The two stations are \\(b\\) apart. The reflected signal travels \\(d_T+d_R\\), and the direct one travels \\(b\\). The receiver measures the difference in time: \\[\\tau_{ex}=(d_T+d_R-b)/c.\\]\n\n' +
        'Many places have the same sum of distances. On a map they form an ellipse around the two stations. One measurement says that the object is somewhere on it. A direction, or a second pair of stations, is needed to say where.\n\n' +
        'The Doppler shift follows the change of the whole path. If one part shortens as fast as the other lengthens, there is almost no shift, although the object may move fast.',
    },
    {
      title: 'Read a comparison rather than just a bright peak',
      text: 'The processor slides the reference along the received signal and looks for places where they match. A match gives a peak at its extra delay.\n\n' +
        'The highest peak is usually the direct signal itself. Buildings and hills add more. Around each strong peak lie smaller ones that depend on the broadcast, and they can cover a weak reflection.\n\n' +
        'Test with an object whose place is known. And state what an axis shows: extra metres, extra time or a place on a map. A passive result and an ordinary radar range can both be right and still differ, because they are different quantities.',
    },
  ],
  questions: [
    { prompt: 'The reflected path is 14 km and the direct baseline is 8 km. What is the excess delay?', answer: 'The excess path is 6 km, so its time is approximately 6,000 / (3 × 10⁸) s = 20 μs. This is a delay relative to the direct path, not the reflector’s range from either station.' },
    { prompt: 'The geometry predicts nearly constant summed distance for an object moving between two sites. How can the received Doppler be small despite that motion?', answer: 'One leg can shorten at approximately the same rate as the other lengthens. Their path-length derivatives nearly cancel, so the bistatic Doppler is small.' },
  ],
  sources: [
    { label: 'IEEE · Passive Bistatic Radar using FM radio illuminators of opportunity', url: 'https://ieeexplore.ieee.org/document/4787000' },
    { label: 'NASA · CYGNSS ocean surface reflectometry mission', url: 'https://science.nasa.gov/mission/cygnss/' },
  ],
};

const history = {
  id: 'civil-radar-instrument-case-studies',
  prerequisites: ['military-weather-and-flight-safety', 'research-claims-reproduction'],
  title: 'Civil radar history through instrument case studies',
  summary: 'Trace how new measurements became usable civil products in weather research, ocean observation and airport safety.',
  intuition: 'A new kitchen scale is worth little until you put a known weight on it. And one that weighs flour well may be useless for letters. The history of radar instruments is full of the same two questions: was it checked, and does it fit the task?',
  conceptFigures: {
    'Union City and operational Doppler weather radar': 'case-same-minute',
    'Seasat separated ocean questions into different measurements': 'case-three-questions',
    'Terminal Doppler weather radar addressed a local gap': 'case-fit-for-purpose',
  },
  lab: 'civil-radar-instrument-case-studies',
  labPrompt: 'The altimeter reads about 4 cm higher than the tide gauge. Set the correction to 4 cm and the average difference of the first passes becomes zero. That proves little, because you chose the value to make it so. Now switch to Later passes, which played no part in the choice. The average stays within 1 cm, and the scatter is still there.',
  concepts: [
    {
      title: 'Union City and operational Doppler weather radar',
      text: 'On 24 May 1973 a tornado crossed Union City in Oklahoma. Researchers recorded it with an experimental Doppler radar, while teams in the field filmed and photographed it.\n\n' +
        'The radar showed strong motion towards it right beside strong motion away from it. This is the sign of rotation. The pattern could be trusted because the films showed what happened at the same minutes.\n\n' +
        'One good observation was not yet a service. Regular scans, clear displays, training and many more comparisons had to follow before weather services could rely on it.',
    },
    {
      title: 'Seasat separated ocean questions into different measurements',
      text: 'NASA launched the satellite Seasat in 1978. It carried three different radars, and each looked at the sea with its own question.\n\n' +
        'The altimeter measured travel time to find the height of the surface. The scatterometer measured the strength of the echo to find the wind. The synthetic aperture radar used the phase of many echoes to make images.\n\n' +
        'The mission ended after 105 days. Its data were kept and used for years, and later satellites built on the experience. Calibration, exact orbits and a good archive were part of the design from the start.',
    },
    {
      title: 'Terminal Doppler weather radar addressed a local gap',
      text: 'Sudden changes of wind near the ground had caused accidents at airports. The ordinary weather radars did not look low and often enough to show them.\n\n' +
        'Terminal Doppler Weather Radar was built for that one need. It scans low over the approach, finds the pattern and warns quickly.\n\n' +
        'This gives three questions for any instrument. What does it measure? Which decision does it support? What shows that the first is good enough for the second? A design that worked in one place still has to answer them in the next.',
    },
  ],
  questions: [
    { prompt: 'Which Seasat instrument provides measurements used to infer near-surface ocean winds?', answer: 'The scatterometer measures ocean-surface backscatter used to infer wind.' },
    { prompt: 'Which Seasat instrument measures sea-surface height?', answer: 'The radar altimeter measures sea-surface height. The imaging SAR provides related scene context.' },
    { prompt: 'Why were field observations useful alongside the Union City radar records?', answer: 'They supplied time-matched independent evidence of what happened in the scene, helping researchers test the interpretation of a radar velocity signature.' },
  ],
  sources: [
    { label: 'NOAA NSSL · The Union City observation and early Doppler research', url: 'https://inside.nssl.noaa.gov/nsslnews/2013/05/the-40th-anniversary-of-the-union-city-ok-tornadic-storm/' },
    { label: 'NASA JPL · Seasat mission and instruments', url: 'https://www.jpl.nasa.gov/missions/seasat/' },
    { label: 'FAA · Terminal Doppler Weather Radar', url: 'https://www.faa.gov/air_traffic/weather/tdwr' },
  ],
};

export const specialistImaging = [sar, insar, gpr, passive, history];
