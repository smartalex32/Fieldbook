import { bolometers, emva, radiometry } from './sources.js';

const remoteSensing = {
  label: 'NASA Earth Observatory, Remote Sensing',
  url: 'https://science.nasa.gov/earth/earth-observatory/remote-sensing/',
};
const light = {
  label: 'OpenStax, University Physics Volume 3, The Propagation of Light',
  url: 'https://openstax.org/books/university-physics-volume-3/pages/1-1-the-propagation-of-light',
};
const lenses = {
  label: 'OpenStax, University Physics Volume 3, Thin Lenses',
  url: 'https://openstax.org/books/university-physics-volume-3/pages/2-4-thin-lenses',
};
const measurement = {
  label: 'NIST/SEMATECH, Measurement Process Characterization',
  url: 'https://www.nist.gov/publications/nistsematech-engineering-statistics-handbook-chapter-2-measurement-process',
};
const landsat = {
  label: 'USGS, Landsat Collection 2 Level-2 Science Products',
  url: 'https://www.usgs.gov/landsat-missions/landsat-collection-2-level-2-science-products',
};

export const seeingAndMeasuring = {
  id: 'seeing-and-measuring-light',
  title: 'What an optical instrument measures',
  summary: 'Follow light from a scene to an image and distinguish reflection from emission.',
  intro: true,
  minutes: 7,
  intuition: 'Close the curtains and switch off the lamp. The plant on the table disappears from view, but you can still feel warmth from the radiator with your hand held in front of it. The plant was only passing light on. The radiator makes its own.',
  figureAfter: 'From scene to screen',
  conceptFigures: {
    'Light carries information': 'reflect-and-emit',
    'The image is a record of light': 'same-brightness',
  },
  concepts: [
    { title: 'Light carries information', text: 'A leaf is visible in daylight because some sunlight bounces off it and travels toward your eye. That is reflected light.\n\nA warm pipe also sends out light of its own, even in a dark room. That is emitted light. Much of the light from a warm pipe is infrared, a part of the spectrum beyond the red end of human vision. A suitable detector can record that light.' },
    { title: 'From scene to screen', text: 'A scene is the portion of the world in view. A filter lets a selected range of light through, and a lens directs the light from different parts of the scene toward different spots on a detector.\n\nThe detector produces an electrical reading. Electronics record those readings as numbers, and a display assigns them brightness or colour.' },
    { title: 'The image is a record of light', text: 'Two bright spots can have different causes. A sunlit leaf may reflect strongly. A pipe may emit more light because it is warmer.\n\nThe source, the selected range of light and the instrument response all shape the image. This course follows each of those steps before interpreting an image as a measurement.' },
  ],
  questions: [],
  sources: [remoteSensing],
};

export const opticalMeasures = {
  id: 'wavelength-power-and-direction',
  title: 'Wavelength, power and direction',
  summary: 'Read the quantities and units that describe the light reaching an instrument.',
  intro: true,
  minutes: 7,
  prerequisites: ['seeing-and-measuring-light'],
  intuition: 'Sit under a reading lamp, then hold the page closer to it. The lamp has not changed, but the page looks brighter. To say why, you need separate words for the light the lamp gives out and the light that lands on the page.',
  figureAfter: 'Spacing and repetition',
  conceptFigures: {
    'Energy, power and area': 'power-on-area',
    'A cone of directions': 'solid-angle',
  },
  concepts: [
    { title: 'Spacing and repetition', text: 'In a picture of a repeating wave, the distance between consecutive peaks is its wavelength. At one fixed spot, the number of cycles that pass each second is its frequency, measured in hertz.\n\nFor light travelling in the same medium at the same speed, shorter waves pass more often.\n\nA band covers a range of wavelengths. Optical wavelengths are often written in micrometres (millionths of a metre) or nanometres (billionths of a metre).' },
    { title: 'Energy, power and area', text: 'Energy is measured in joules. Power is the rate of transfer of energy. One watt means one joule each second.\n\nLight can deliver the same power to a large patch or a small patch. The small patch then receives more power per square metre. Power arriving per unit of area is called irradiance.' },
    { title: 'A cone of directions', text: 'An instrument can receive light from a narrow cone of directions or a wide one. Solid angle measures the size of that cone as seen from its tip, in units called steradians. A flat angle describes a slice of the cone, while solid angle describes how much of the full sphere it occupies.\n\nThe next lessons on radiometry, the measurement of light, distinguish light coming from a particular direction from all the light arriving on a surface.' },
  ],
  questions: [],
  sources: [light, radiometry],
};

export const imageFormation = {
  id: 'what-a-lens-does',
  title: 'What a lens does',
  summary: 'See how a lens arranges light into an image and why even a focused image can blur.',
  intro: true,
  minutes: 7,
  prerequisites: ['seeing-and-measuring-light'],
  intuition: 'Hold a magnifying glass between a window and a sheet of paper. At one distance a small upside-down picture of the window appears. Move the paper a little and the picture blurs.',
  figureAfter: 'Points in the scene become spots in the image',
  conceptFigures: {
    'A ray traces a direction': 'rays-bend',
    'The opening has two effects': 'opening-effects',
  },
  concepts: [
    { title: 'A ray traces a direction', text: 'A ray is a line drawn to show the direction light travels. Light spreads out from each point on an illuminated object.\n\nA lens bends some of those rays as they pass from air into glass and back again. Bending at a boundary is called refraction.' },
    { title: 'Points in the scene become spots in the image', text: 'Rays from one scene point meet near one place behind a converging lens. Rays from a neighbouring point meet in a different place. The arrangement of spots is an image.\n\nA detector at the place where the rays come together records a sharper spot than a detector farther forward or back.' },
    { title: 'The opening has two effects', text: 'The opening that admits light is the aperture. Its size changes how much light passes. It also changes the spread of a focused spot because waves arriving through the opening overlap. That spreading is part of diffraction.\n\nRay diagrams explain where the spots land. Wave optics explains some of their remaining spread.' },
  ],
  questions: [],
  sources: [light, lenses],
};

export const detectorReadings = {
  id: 'from-light-to-pixel-readings',
  title: 'How light becomes a pixel reading',
  summary: 'Distinguish light, electrical signal and recorded number, then explain why repeated readings vary.',
  intro: true,
  minutes: 6,
  prerequisites: ['rays-and-focus'],
  intuition: 'Put a row of cups out in the rain for a minute, then measure the water in each. The levels show where the rain fell most heavily. Repeat it in the same steady rain and the levels will not match exactly, because the drops land at random.',
  figureAfter: 'A reading builds during an exposure',
  conceptFigures: {
    'A detector sits behind the lens': 'grid-of-pixels',
    'Signal and noise describe different parts of a reading': 'repeated-readings',
  },
  concepts: [
    { title: 'A detector sits behind the lens', text: 'An image sensor contains many small sensing elements. A lens forms the image across that array. Each element receives a small patch of the image.\n\nIts corresponding recorded picture element, or pixel, is one value in the resulting grid.' },
    { title: 'A reading builds during an exposure', text: 'An exposure is the interval during which the instrument collects a reading. Some detectors convert arriving packets of light, called photons, into electric charge. Others register the small temperature change caused by absorbing light.\n\nReadout electronics turn the electrical response into a number from a finite set of possible values.' },
    { title: 'Signal and noise describe different parts of a reading', text: 'Under steady lighting, readings from the same element can still vary. Photon arrivals vary, and the electronics contribute variation of their own.\n\nThe signal is the part associated with the light being measured. Noise is the random variation around the expected reading. The spread of repeated readings helps describe sensitivity to small differences in light.' },
  ],
  questions: [],
  sources: [emva('2.1–2.4', 'Image sensor signal and noise'), bolometers],
};

export const sceneAndPath = {
  id: 'what-reaches-an-infrared-camera',
  title: 'What reaches an infrared camera',
  summary: 'Separate light from the surface, its surroundings and the air along the viewing path.',
  intro: true,
  minutes: 6,
  prerequisites: ['thermal-spectra'],
  intuition: 'Look at a shop window in the evening. You see the display inside, a reflection of the street, and perhaps some mist on the glass. All three reach your eye together. An infrared camera faces the same mixture.',
  figureAfter: 'The path contributes to the reading',
  conceptFigures: {
    'A surface can both emit and reflect': 'emit-and-reflect',
    'Temperature is an interpretation': 'same-reading',
  },
  concepts: [
    { title: 'A surface can both emit and reflect', text: 'Consider a warm plate near a hot wall. The plate emits infrared light because it has a temperature. It can also reflect some light from the wall into the camera.\n\nCompare the light a surface gives out with the light from an ideal emitter at the same temperature. That fraction is called its emissivity. It depends on the surface and can vary with wavelength and viewing direction.' },
    { title: 'The path contributes to the reading', text: 'Gases in the air absorb some wavelengths more strongly than others. The share of light that gets through is called transmission.\n\nAir also emits thermal infrared light. A detector may therefore receive contributions from the surface, from its surroundings by reflection, and from the air between the surface and the camera.' },
    { title: 'Temperature is an interpretation', text: 'The instrument records light in its band. A surface temperature estimate depends on what the instrument measured and what is known about the surface and the path.\n\nThe next lessons describe which parts of that relationship a model can account for.' },
  ],
  questions: [],
  sources: [remoteSensing, landsat],
};

export const detailAndCounts = {
  id: 'detail-readings-and-calibration',
  title: 'Detail, pixel values and calibration',
  summary: 'Trace how blur, sampling, calibration and display each change what an image conveys.',
  intro: true,
  minutes: 7,
  prerequisites: ['optical-diffraction', 'focal-plane-arrays'],
  intuition: 'Photograph a striped shirt from across the street. The stripes may fade into plain grey, or turn into broad bands that are not on the shirt. Turning up the contrast on the phone changes how the picture looks, but not what the camera recorded.',
  figureAfter: 'Contrast describes a difference',
  conceptFigures: {
    'The grid records samples': 'grid-samples',
    'Calibration and display take different paths': 'counts-two-ways',
  },
  concepts: [
    { title: 'Contrast describes a difference', text: 'An image of alternating light and dark stripes has high contrast when the light stripes are much brighter than the dark ones. Blur spreads light from bright regions into their neighbours and reduces that difference.\n\nFine stripes can become hard to distinguish even with a tightly spaced detector grid.' },
    { title: 'The grid records samples', text: 'Sampling means recording values at separate locations. Each reading comes from a small region on the sensor. A coarse grid can give a misleading pattern if the stripes are too close together to represent.\n\nBlur limits the detail reaching the grid, and sampling limits the detail the recorded numbers can describe.' },
    { title: 'Calibration and display take different paths', text: 'Calibration relates recorded counts to light using reference measurements. A display maps counts or calibrated values to brightness and colour for a viewer.\n\nAdjusting the palette can make a contrast easier to see, while the underlying calibrated values stay the same.' },
  ],
  questions: [],
  sources: [remoteSensing, measurement, landsat],
};

export const measurementEvidence = {
  id: 'how-we-know-an-image-measures',
  title: 'How we know what an image measures',
  summary: 'Distinguish a measurement claim, its reference and the conditions under which it holds.',
  intro: true,
  minutes: 6,
  prerequisites: ['calibrated-imagery'],
  intuition: 'A bathroom scale can show the same number every morning and still be two kilograms out. You would find out only by weighing something whose mass is already known.',
  figureAfter: 'A claim needs a stated quantity',
  conceptFigures: {
    'References test different links': 'two-targets',
    'Performance has several limits': 'three-limits',
  },
  concepts: [
    { title: 'A claim needs a stated quantity', text: 'An instrument can produce a clear-looking picture and still give inaccurate temperatures. A measurement claim names what the instrument estimates, in what units, and under what conditions.\n\nThe expected error is part of that claim.' },
    { title: 'References test different links', text: 'A reference supplies an independently known quantity for comparison. A patterned reference can reveal lost contrast. An emitter with known radiance can show how readings correspond to incoming light.\n\nA reference can also have uncertainty, so the comparison accounts for the quality of both readings.' },
    { title: 'Performance has several limits', text: 'A wider view, finer detail and a cleaner signal describe different properties. An instrument that performs well on one can struggle with another.\n\nThe final unit connects each performance claim to the part of the measurement chain that controls it and to the evidence that can check it.' },
  ],
  questions: [],
  sources: [measurement],
};
