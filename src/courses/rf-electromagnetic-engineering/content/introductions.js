import { freeSpace, mit, multipath, receiver, spectrum, vt } from './sources.js';

export const radioWave = {
  id: 'what-is-a-radio-wave',
  title: 'What is a radio wave?',
  summary: 'Follow a repeating disturbance from one place to another and give time and distance their own names.',
  outcome: 'Describe what changes in a radio wave and distinguish its period from its wavelength.',
  intro: true, minutes: 5, questions: [], examples: [],
  concepts: [
    { title: 'A change that travels', text: 'A pulse travelling along a rope makes each part of the rope rise and fall in turn. The pulse can reach the far end while each part stays near its original place. A radio wave also carries a disturbance and energy from place to place. What changes is the electric and magnetic influence in space, called the electric and magnetic fields. A radio wave can travel through empty space.' },
    { title: 'One wave, two views', text: 'At one fixed place, the electric field of a steady radio tone repeats as time passes. The time between successive positive peaks is its period. Frequency counts those cycles per second, in hertz.\n\nIn a snapshot taken at one instant, successive peaks are separated by a distance along the direction of travel. That distance is the wavelength. A crest travels one wavelength in one period.' },
    { title: 'How a circuit meets a wave', text: 'Electric charge is a property of matter that comes in positive and negative forms. Charges of the same sign repel one another and opposite signs attract. A flow of charge is an electric current.\n\nA changing current in a transmitting antenna can send energy outward as a wave. At another antenna the incoming electric field can move charges and create a measurable voltage between two terminals. A voltage tells you how strongly charges are pushed from one terminal towards the other. Radio-frequency engineering, or RF engineering, follows that energy through space and through the circuits at each end.' },
  ],
  intuition: 'Drop a stone in a pond and a ring of ripples moves outwards. A floating leaf bobs up and down and stays roughly where it was. The ripple travels and the water does not go with it.',
  figureAfter: 'One wave, two views',
  conceptFigures: { 'A change that travels': 'wave-on-a-rope', 'How a circuit meets a wave': 'circuit-meets-wave' },
  sources: [{ label: 'NASA Science · Anatomy of an electromagnetic wave', url: 'https://science.nasa.gov/ems/02_anatomy/' }, mit('L3–4, waves, and L18–19, antennas')],
};

export const fieldMap = {
  id: 'reading-a-field-map',
  title: 'Reading a field map',
  summary: 'Distinguish a field arrow, a force on a charge and a direction of travel.',
  outcome: 'Explain what a direction and a length mean on a field map.',
  intro: true, minutes: 4, questions: [], examples: [],
  prerequisites: ['what-is-a-radio-wave'],
  intuition: 'A weather map covers a country with small wind arrows. Each one describes the air at its own spot. You can read the whole pattern without following any single gust.',
  conceptFigures: {
    'An arrow at each place': 'field-map-arrows',
    'A magnetic field has a different force rule': 'sideways-magnetic-force',
    'Arrows through a surface': 'flux-through-a-sheet',
  },
  concepts: [
    { title: 'An arrow at each place', text: 'On a wind map, an arrow can give the direction and speed of the air at one place. The same kind of drawing can show any quantity with a size and a direction. Such a quantity is called a vector. On an electric-field map each arrow points in the direction a small positive charge would be pushed. A longer arrow on the same scale means more force on the same charge. A negative charge would be pushed the opposite way.' },
    { title: 'A magnetic field has a different force rule', text: 'A stationary charge feels an electric force where there is an electric field. For a magnetic field to exert a force on a single charge, the charge must move with some motion across the field. The force then points sideways to both the motion and the magnetic field. This is why an arrow labelled “magnetic field” has a different meaning from an arrow labelled “force”.' },
    { title: 'Arrows through a surface', text: 'Picture a field arrow crossing a flat sheet head on. All its length counts as pointing through the sheet. When the arrow tilts, only part of its length points through, and an arrow lying flat along the sheet contributes nothing through it.\n\nThe perpendicular part is called the normal component. Combining this component across an area gives flux, a quantity used to describe fields over a surface.' },
  ],
  sources: [mit('L1–2, field vectors and integral laws'), vt('I', 'chs. 2 and 4, field and vector descriptions')],
};

export const interfaceWave = {
  id: 'when-a-wave-meets-a-surface',
  title: 'When a wave meets a surface',
  summary: 'Separate the direction a wave travels from the direction its electric field points.',
  outcome: 'Identify the incident, reflected and transmitted parts of a wave at an interface.',
  intro: true, minutes: 4, questions: [], examples: [],
  prerequisites: ['waves-and-phase'],
  intuition: 'Look at a shop window in daylight. You can see the goods inside and also a faint reflection of the street. Some of the light passed through the glass and some turned back.',
  conceptFigures: {
    'Two directions to keep in view': 'travel-and-field-directions',
    'The surface joins two materials': 'three-waves-at-a-surface',
    'A surface can end': 'waves-past-an-edge',
  },
  concepts: [
    { title: 'Two directions to keep in view', text: 'A travelling wave has a direction of travel. Its electric field also has a direction.\n\nA plane wave is a wave whose crests form flat sheets. In a plane wave travelling through air, the electric field lies across the travel direction. At a fixed point it may swing back and forth along one line or turn as the cycle progresses. The path traced by its tip gives the polarisation.' },
    { title: 'The surface joins two materials', text: 'An interface is a surface where the material changes, such as the face of a sheet of glass in air. The arriving wave is called incident. Some energy can return to the first material as a reflected wave. Some can enter the second as a transmitted wave.\n\nAt a stationary interface both follow the rhythm of the arriving wave. Their wavelengths can differ if the wave speeds differ.' },
    { title: 'A surface can end', text: 'A wide flat interface is a starting picture. When the surface ends or has an opening, waves from different parts of the edge or opening arrive with different phases. Their addition changes the field beyond the edge, including in regions a straight-line picture would leave in shadow. This spreading is diffraction.' },
  ],
  sources: [mit('L5–6 and L20, interfaces and diffraction'), vt('II', 'ch. 5, plane-wave reflection')],
};

export const guidedWave = {
  id: 'how-a-cable-guides-a-wave',
  title: 'How a cable guides a wave',
  summary: 'Follow a voltage change along a cable before considering what its far end does.',
  outcome: 'Distinguish the properties of a travelling wave from the properties of the device connected at the end.',
  intro: true, minutes: 5, questions: [], examples: [],
  prerequisites: ['reflection-and-refraction'],
  intuition: 'Turn on a tap at one end of a long garden hose that is already full of water. A push runs along the hose, and water leaves the far end a moment later. The tap end cannot know what is fitted at the other end until something comes back.',
  conceptFigures: {
    'The space between the conductors': 'inside-a-coax',
    'A cable has a ratio of its own': 'step-on-a-cable',
    'What comes back from the far end': 'load-answers',
  },
  concepts: [
    { title: 'The space between the conductors', text: 'A coaxial cable has a central conductor, a surrounding conducting shield and an insulating material in between. A voltage is a difference in electric potential between the two conductors. A change in that voltage changes the electric field between them. The accompanying current has a magnetic field. Together these fields carry energy along the cable at a finite speed.' },
    { title: 'A cable has a ratio of its own', text: 'Before a disturbance reaches the far end, that end cannot affect the wave at the source. For a forward wave on an ideal uniform cable, the ratio of voltage to current is set by the cable itself. This is its characteristic impedance, expressed in ohms. A cable labelled 50 ohms can have very little resistance from end to end along its central conductor. The label describes the travelling wave.' },
    { title: 'What comes back from the far end', text: 'The device connected at the end is the load. It imposes its own relationship between voltage and current. If the incoming wave alone fails to satisfy that relationship, a returning wave forms. The two waves add at each point in the cable. A match is a connection where the forward wave meets the load requirement on its own.' },
  ],
  sources: [mit('L11–13, transmission lines'), vt('I', 'ch. 3, transmission lines')],
};

export const antenna = {
  id: 'what-an-antenna-does',
  title: 'What an antenna does',
  summary: 'Follow energy between a circuit and free space and see why antenna orientation matters.',
  outcome: 'Explain the difference between a direction pattern and the physical shape of an antenna.',
  intro: true, minutes: 4, questions: [], examples: [],
  prerequisites: ['polarisation', 'how-a-cable-guides-a-wave'],
  intuition: 'A bare lamp lights a whole room, while a torch lights one spot. The torch bulb may be the weaker one. Its reflector decides where the light goes, and an antenna does the same for radio waves.',
  conceptFigures: {
    'A connection between two kinds of travel': 'cable-to-space',
    'Some directions receive more energy': 'strength-by-direction',
    'Where the description applies': 'near-and-far',
  },
  concepts: [
    { title: 'A connection between two kinds of travel', text: 'On a cable, the conductors guide the wave. At a transmitting antenna, a pattern of changing currents on the metal can produce fields that travel out into the surrounding space. The name for this outward transport of energy is radiation. In receiving operation, a passing wave can drive a voltage at the connection to the cable, called the feed.' },
    { title: 'Some directions receive more energy', text: 'Consider tiny observations all at the same large distance from a transmitting antenna. Even at that common distance their readings can differ. Currents in different parts of the antenna contribute fields with different timing. The fields reinforce one another more in some directions than in others.\n\nAn antenna pattern records how the strength varies with direction at a common distance. Its outline connects strength readings on a graph. The wave also travels beyond that outline.' },
    { title: 'Where the description applies', text: 'Close to the metal, some stored energy moves back and forth with each cycle. Far enough away, the angular pattern settles into a stable shape while the wave spreads. This far-field region is where gain and direction diagrams usually describe an antenna.' },
  ],
  sources: [mit('L17–19, antenna power and receiving antennas'), vt('II', 'chs. 9–10, radiation and antennas')],
};

export const radioLink = {
  id: 'the-parts-of-a-radio-link',
  title: 'The parts of a radio link',
  summary: 'Trace power from a transmitter to a receiver and distinguish spreading from loss inside a material.',
  outcome: 'Explain how a receiver can see a weaker signal while the wave still carries energy.',
  intro: true, minutes: 4, questions: [], examples: [],
  prerequisites: ['antenna-gain', 'reflection-and-refraction'],
  intuition: 'Call to a friend across a field and your voice sounds faint. Most of the sound did not disappear on the way. It went past on both sides, and one pair of ears caught a small piece of it.',
  conceptFigures: {
    'Following the energy': 'radio-link-scene',
    'More than one arrival': 'two-arrivals',
    'What a link budget records': 'level-and-margin',
  },
  concepts: [
    { title: 'Following the energy', text: 'A radio link includes the transmitter, its antenna, the space between the antennas, the receiving antenna and its receiver. The intervening environment is called the propagation channel. A receiver collects only part of the outward wave.\n\nEven in empty space, energy spreads over a wider area with distance. Less power passes through each square metre. A material can also absorb energy and turn it into heat.' },
    { title: 'More than one arrival', text: 'A direct wave and a wave reflected from the ground can reach the same antenna. The longer route adds delay. If their electric fields point the same way at a given instant they reinforce. If they oppose they partly cancel. The receiver responds to their sum. This helps explain why signal strength can change over a short movement even though both antennas keep working.' },
    { title: 'What a link budget records', text: 'A link budget accounts for the changes in power between named points along the link. Its starting and ending points matter. The power at a receiver connector already includes what happened along the antenna cable. The minimum power needed there depends on what the receiver must do with the signal. The amount by which the predicted power exceeds that minimum is called margin.' },
  ],
  sources: [freeSpace, multipath],
};

export const receiverChain = {
  id: 'what-a-radio-receiver-measures',
  title: 'What a radio receiver measures',
  summary: 'Follow the wanted signal alongside unwanted variation through a receiver.',
  outcome: 'Distinguish bandwidth, gain and noise before interpreting receiver sensitivity.',
  intro: true, minutes: 5, questions: [], examples: [],
  prerequisites: ['link-budgets'],
  intuition: 'You are trying to follow one person at a noisy party. Cupping your ear towards them helps. Turning up a hearing aid makes the whole room louder, so it does not help by itself.',
  conceptFigures: {
    'Many frequencies reach the same connector': 'through-the-filter',
    'Unpredictable variation comes along too': 'gain-raises-both',
    'Where a reading belongs': 'plane-matters',
  },
  concepts: [
    { title: 'Many frequencies reach the same connector', text: 'A radio receiver accepts a voltage that may contain many overlapping signals. A filter passes a chosen range of frequencies more readily than others. The width of that range is its bandwidth. An amplifier makes the voltage larger using energy from its supply. A mixer shifts signal content to another frequency range where it can be filtered and measured.' },
    { title: 'Unpredictable variation comes along too', text: 'Even with no transmission, random thermal motion of charges produces noise. Gain is the factor by which an amplifier raises power. Gain applied to a mixture of wanted signal and noise raises both. The receiver’s own components can add more noise.\n\nFor roughly uniform noise per unit frequency, a wider receiving band admits more noise power. Sensitivity specifies how weak the wanted input may be for a stated quality and operating condition.' },
    { title: 'Where a reading belongs', text: 'A receiver output may show a signal against a background of noise. On a bench, an instrument might instead report the power returning from a cable connection when a known signal is sent towards it. These readings describe different physical quantities. Each needs a stated frequency range and a named location in the signal path, called the reference plane.' },
  ],
  sources: [receiver, spectrum],
};
