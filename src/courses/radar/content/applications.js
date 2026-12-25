// Civilian radar applications: original supplementary lessons.
// These fill gaps between the two course volumes and the radartutorial.eu topic index
// (see docs/source-audit.md §5). Scope is civilian remote sensing and safety only.
// Shape: { id, title, summary, concepts:[{title,text}], questions:[{prompt,answer}], lab, sources:[{label,url}] }
// Allowed lab ids: pulse, range, doppler, array, chirp, detection, tracking, propagation, imaging, weather, overview.

export const applications = [
  {
    id: "civil-radar-landscape",
    title: "Where radar works for everyone: a civilian map",
    summary:
      "Weather forecasting, air traffic, ships, cars, satellites and buried utilities all use one idea: send a known wave, time and compare its echo, and turn the result into a measurement with stated uncertainty.",
    intuition: 'A doctor’s stethoscope, a mechanic’s ear at an engine and a knock on a wall all use sound, yet each listens for something different. Radar is like that. One idea serves many trades, and each trade cares about a different part of the echo.',
    conceptFigures: {
      'One principle, many measurements': 'landscape-what-each-measures',
      'Point targets vs distributed targets': 'landscape-point-and-volume',
      'Choosing a frequency': 'landscape-frequency-scale',
      'Radar, lidar and sonar': 'landscape-three-sensors',
      'Measurement discipline': 'landscape-measured-or-inferred',
    },
    labPrompt: 'Start at 20 km and move out to 40 km. The echo of the aircraft falls by 12 dB, but the echo of the rain falls by only 6 dB. The beam is twice as high there, and also twice as wide into the page, so it holds four times as much rain. Then make the shower only 1 km wide and go to 150 km. The beam is now wider than the rain, and its echo fades as quickly as the aircraft’s.',
    concepts: [
      {
        title: "One principle, many measurements",
        text:
          'Every radar works from the same few properties of an echo: its delay, its Doppler shift, its strength, the direction it came from and its polarization. The uses differ in which of these matter, and in what sends the echo back. It may be a cloud of raindrops, an aircraft, the surface of the sea or a buried pipe.\n\n' +
          'Start from what the user needs to know. Then ask which property carries that knowledge, and what has to be assumed to get from one to the other.',
      },
      {
        title: "Point targets vs distributed targets",
        text:
          'An aircraft is small compared with the patch that the radar examines. It behaves like a point, and its echo power falls as \\(1/R^4\\) with range \\(R\\).\n\n' +
          'Rain is different. It fills the whole beam, and the beam widens with distance. At twice the range, the patch is four times as large in area and contains four times as many drops. That gain cancels part of the loss, so the echo falls only as about \\(1/R^2\\).\n\n' +
          'The surface of the sea follows yet another rule, because the beam lights up an area and not a volume. Choosing the right rule is the first step in any use of radar.',
      },
      {
        title: "Choosing a frequency",
        text:
          'Low frequencies travel farther through rain, plants and soil. But a beam as narrow needs a much larger antenna. High frequencies allow small antennas, and wide bandwidths are easier to find there. They also lose more strength in rain and in the air itself.\n\n' +
          'Two facts are often confused. The wavelength and the size of the antenna set the width of the beam. The bandwidth sets the detail in range. A higher frequency does not improve range detail by itself.\n\n' +
          'What is allowed matters too. Each service has its own bands.',
      },
      {
        title: "Radar, lidar and sonar",
        text:
          'Lidar works like radar but uses laser light. Its detail is very fine, and cloud or fog can block it. Sonar uses sound. It serves under water, where radio waves used by most radars fade within centimetres to metres.\n\n' +
          'Radar works by day and night, through cloud and through most rain. It measures over distances from centimetres to thousands of kilometres. It has limits as well. Hills block it, and heavy rain weakens it at the higher frequencies.\n\n' +
          'The question is always which kind of wave can make the journey.',
      },
      {
        title: "Measurement discipline",
        text:
          'Forecasts, safety decisions and scientific records all rest on radar data. Their value depends on calibration, on written assumptions and on an honest statement of uncertainty.\n\n' +
          'Keep two lists: what was measured and what was worked out from it. The strength of an echo is measured. The rainfall it stands for is inferred, using an assumption about the sizes of the drops. When a decision depends on the second list, look for an independent check, such as a rain gauge.',
      },
    ],
    questions: [
      {
        prompt: "Why does echo power from steady rain fall roughly as \\(\\frac{1}{R ^{2}}\\) while echo power from a single aircraft falls as \\(\\frac{1}{R ^{4}}\\)?",
        answer:
          "The beam's cross-sectional area grows as \\(R ^{2}\\), so a volume target that fills the beam puts proportionally more scatterers in each resolution cell. That growth cancels two of the four powers of R.",
      },
      {
        prompt: "Name one reason an Earth-observation satellite might choose L-band instead of X-band.",
        answer:
          "L-band (about 24 cm) penetrates vegetation canopies and dry soil better, and it keeps interferometric coherence over longer times. X-band gives finer resolution with a smaller antenna but sees mostly the canopy top.",
      },
      {
        prompt: "What physical limitation makes radar, not lidar, the standard tool for monitoring precipitation over large areas?",
        answer:
          "Optical wavelengths are strongly scattered and absorbed by cloud and rain, so lidar cannot see into or through storms. Microwave radar penetrates many kilometres of precipitation while still getting a measurable echo from it.",
      },
    ],
    lab: "civil-radar-landscape",
    sources: [
      { label: "radartutorial.eu: Classification of radar systems by use", url: "https://www.radartutorial.eu/02.basics/en/rp30.en.html" },
      { label: "radartutorial.eu: Radar vs sonar vs lidar", url: "https://www.radartutorial.eu/18.explanations/en/ex07.en.html" },
      { label: "MIT Lincoln Laboratory: Introduction to Radar Systems", url: "https://www.ll.mit.edu/outreach/web-based-course-radar-introduction-radar-systems" },
    ],
  },

  {
    id: "weather-radar",
    prerequisites: ["what-is-inside-a-weather-echo", "waves-polarization-farfield"],
    title: "Weather radar: reflectivity, velocity and dual polarization",
    summary:
      "Read what weather echoes tell you about rainfall, the motion of drops and the kinds of particles in the air. Check the part of the sky from which the reading came.",
    intuition: 'Stand on a railway bridge in the wind and turn around slowly. The wind blows into your face, then past your ears, then onto your back. A radar turning in a steady wind feels the same change, and from it can work out where the wind comes from.',
    conceptFigures: {
      'Reflectivity factor Z and dBZ': 'weather-drop-size',
      'Radial velocity and the Nyquist limit': 'weather-speed-or-distance',
      'Dual polarization': 'weather-drop-shapes',
      'Beam height and scan strategy': 'weather-beam-height',
      'Weather-specific clutter': 'weather-false-rain',
    },
    labPrompt: 'The wind blows from the west at 20 m/s. Follow the curve around the compass: closing in the west, zero in the north and south, going away in the east. Raise the wind to 40 m/s. Part of the curve now jumps to the wrong sign, because the radar can only show up to 26.8 m/s. Raise the pulse rate until the jump disappears, and read what happens to the greatest range. Then show Reflectivity on the map. A strong shower stands out in the north-west, but the speed map shows nothing special there. How strong the rain is and how fast it moves are two separate facts.',
    concepts: [
      {
        title: "Reflectivity factor Z and dBZ",
        text:
          'Raindrops are small compared with the wavelength of most weather radars. A small drop of diameter \\(D\\) then scatters in proportion to \\(D^6\\). So one drop of 2 mm sends back as much as 64 drops of 1 mm, although the 64 small ones hold eight times as much water.\n\n' +
          'The reflectivity factor \\(Z\\) adds up \\(D^6\\) for all drops in a cubic metre of air, in \\(\\mathrm{mm^6/m^3}\\). Because it covers a huge span, it is given in decibels: \\(\\mathrm{dBZ} = 10\\log_{10}(Z)\\). Drizzle may read 15 to 20 dBZ, moderate rain about 40, and hail more than 55.\n\n' +
          'A rule such as \\(Z = 200R^{1.6}\\) turns this into a rain rate \\(R\\) in millimetres per hour. The rule assumes a typical mixture of drop sizes. If the mixture is different, the rain rate is wrong even when the reflectivity is right. Take averages of \\(Z\\) itself, not of the decibels.',
      },
      {
        title: "Radial velocity and the Nyquist limit",
        text:
          'The radar compares the phase of echoes from the same patch, pulse after pulse. The change gives the average speed of the drops towards or away from it.\n\n' +
          'There is a largest speed that can be told apart, \\(v_{\\max} = \\lambda\\,\\mathrm{PRF}/4\\), called the Nyquist velocity. Here \\(\\lambda\\) is the wavelength and PRF is the pulse repetition frequency. A faster wind wraps around and appears with the wrong sign. The greatest clear range is \\(c/(2\\,\\mathrm{PRF})\\). More pulses each second raise the first limit and lower the second. This is known as the Doppler dilemma.\n\n' +
          'So a sudden change of sign on the map can be a real change of wind or a wrapped value. Undoing the wrap is called dealiasing. Compare neighbouring patches before you decide.',
      },
      {
        title: "Dual polarization",
        text:
          'Many weather radars send waves that vibrate horizontally and waves that vibrate vertically. This is dual polarization, and it adds information about shape.\n\n' +
          'Large raindrops flatten as they fall, so they return more of the horizontal wave. The ratio of the two, in decibels, is the differential reflectivity \\(Z_{\\mathrm{DR}} = 10\\log_{10}(Z_H/Z_V)\\), and it is above zero for heavy rain. Hail tumbles, so on average it looks round and gives a value near zero.\n\n' +
          'The correlation coefficient \\(\\rho_{\\mathrm{HV}}\\) says how alike the two echoes are. It is close to 1 in plain rain and lower for mixtures, birds, insects or debris in the air. A third quantity, the differential phase, compares how much each wave was slowed on its way. Use them together, because each can be misled on its own.',
      },
      {
        title: "Beam height and scan strategy",
        text:
          'The Earth curves away beneath a radar beam. The air bends the beam down a little, but not enough to follow. Its height above ground at range \\(R\\) is about \\(h \\approx R\\sin\\theta + R^2/(2k_e a)\\). Here \\(\\theta\\) is the upward tilt, \\(a = 6371\\) km is the radius of the Earth and \\(k_e = 4/3\\) allows for the usual bending.\n\n' +
          'With a tilt of 0.5°, the middle of the beam is about 4 km up at 200 km. It can pass right over snow or drizzle from a low cloud.\n\n' +
          'A radar therefore repeats a fixed set of tilts every few minutes, called a volume coverage pattern. Each tilt has its own height and its own time. Check both before you use an echo to say what is reaching the ground.',
      },
      {
        title: "Weather-specific clutter",
        text:
          'Not every colour on a rain map is rain. Hills and buildings reflect, wind turbines turn, and birds and insects fly. When warm air lies above cold air, the beam may bend down to the ground and return a strong echo from it. Melting snow, which reflects like very large drops, makes a bright band at one height.\n\n' +
          'Filters remove echoes that do not move. They can also remove real rain that is crossing the beam at right angles, because its motion towards the radar is zero.\n\n' +
          'Quality control combines the motion, the two polarizations and rain gauges. Keep the original data, so that a change of filter is never mistaken for a change in the weather.',
      },
    ],
    questions: [
      {
        prompt: 'A weather radar measures reflectivity factor \\(Z=1{,}000\\,\\mathrm{mm^6/m^3}\\). What is its logarithmic reflectivity?',
        answer: '\\(10\\log_{10}(1{,}000)=30\\,\\mathrm{dBZ}\\).',
      },
      {
        prompt: 'Using the illustrative \\(Z=200R^{1.6}\\) relation, what rain rate does \\(Z=1{,}000\\,\\mathrm{mm^6/m^3}\\) imply?',
        answer: '\\(R=(1{,}000/200)^{1/1.6}\\approx2.7\\,\\mathrm{mm/h}\\). The rate estimate depends on how reflective the drop-size distribution is.',
      },
      {
        prompt: 'An S-band radar uses a 10.7 cm wavelength and transmits at 1,000 Hz PRF. What is its Nyquist velocity magnitude?',
        answer: '\\(v_{\\mathrm{max}}=\\lambda\\,\\mathrm{PRF}/4=(0.107)(1{,}000)/4\\approx26.8\\,\\mathrm{m/s}\\). A radial wind of 35 m/s lies outside this interval.',
      },
      {
        prompt: 'An S-band radar uses a 10.7 cm wavelength and transmits at 1,000 Hz PRF. What is the maximum unambiguous range?',
        answer: '\\(R_u=c/(2\\,\\mathrm{PRF})=(3.00\\times10^8)/(2\\times1{,}000)=150\\,\\mathrm{km}\\).',
      },
      {
        prompt: "Inside a tornado's circulation the reflectivity is high but ρ_HV falls to about 0.7. What is the most likely explanation?",
        answer:
          "Low correlation means the scatterers are a diverse mixture of irregular shapes rather than raindrops. This is consistent with lofted debris, the basis of the 'tornado debris signature'.",
      },
      {
        prompt: "Why might a radar 180 km from a town under-report light snow falling there?",
        answer:
          "At low elevation the beam is already several kilometres up at that range, above shallow snow-producing clouds. The beam also broadens, so the shallow echo only partly fills it.",
      },
    ],
    lab: "weather",
    sources: [
      { label: "NOAA JetStream: Doppler radar", url: "https://www.noaa.gov/jetstream/doppler-intro" },
      { label: "NOAA JetStream: How radar works", url: "https://www.noaa.gov/jetstream/doppler/how-radar-works" },
      { label: "NWS Training Center: Radar basics", url: "https://training.weather.gov/nwstc/NEXRAD/RADAR/Section1-2.html" },
      { label: "NOAA JetStream: Radar velocity", url: "https://www.noaa.gov/jetstream/velocity" },
      { label: "NWS Office of Observations: NEXRAD Radar Operations Center", url: "https://www.weather.gov/organization/obs" },
      { label: "radartutorial.eu: Weather radar principle", url: "https://www.radartutorial.eu/15.weather/en/wr04.en.html" },
      { label: "radartutorial.eu: Dual polarization radar", url: "https://www.radartutorial.eu/15.weather/en/wr51.en.html" },
    ],
  },

  {
    id: "wind-profilers-scatterometers",
    prerequisites: ["weather-radar", "doppler-prf-tradeoff"],
    title: "Clear-air and ocean-wind remote sensing",
    summary:
      "Wind profilers hear echoes from turbulence in clear air, and scatterometers read wind from the roughness of the sea. Both rely on Bragg scattering, the resonance between the radar wavelength and a periodic structure in the medium.",
    intuition: 'On a hot day the air above a road shimmers. Nothing is there but air, yet light passes through it unevenly. Radio waves feel such small differences too. With the right wavelength, even clear air sends back a faint echo.',
    conceptFigures: {
      'Bragg scattering': 'clear-air-half-wave',
      'Building a wind profile': 'clear-air-three-beams',
      'RASS: temperature from sound': 'clear-air-sound-ladder',
      Scatterometers: ['clear-air-rough-sea', 'clear-air-wind-direction'],
    },
    labPrompt: 'The tilted beam measures 2.0 m/s and the wind blows at 7.0 m/s. Switch off Use the vertical beam and the estimate rises to 7.7 m/s, because a little rising air was counted as wind. Raise the vertical motion to 1 m/s, as in a shower, and compare both estimates again.',
    concepts: [
      {
        title: "Bragg scattering",
        text:
          'Imagine many faint reflecting layers, one behind the other. If they are half a wavelength apart, the wave from the second travels one whole wavelength farther than the wave from the first, and the two add. All the layers with this spacing help each other. This is Bragg scattering.\n\n' +
          'Clear air contains swirls with slightly different temperature and humidity, and these reflect a little. A radar at 915 MHz has a wavelength \\(\\lambda\\) of about 33 cm, so it hears swirls of about 16 cm best. It needs no rain.\n\n' +
          'A strong echo from such a radar therefore points to turbulence in the air. It does not mean that rain is falling.',
      },
      {
        title: "Building a wind profile",
        text:
          'A wind profiler points one beam straight up and others about 15° to the side. Each beam feels only the motion along its own direction.\n\n' +
          'A tilted beam mixes two motions. Its reading is \\(v_r = u\\sin\\theta + w\\cos\\theta\\). Here \\(u\\) is the horizontal wind in that direction, \\(w\\) is the vertical motion and \\(\\theta\\) is the tilt from vertical. Positive means away from the radar. The upright beam measures \\(w\\) by itself, so \\(w\\) can be taken out and \\(u\\) remains.\n\n' +
          'The beams look at different patches of air. The method assumes that the wind is the same in all of them. That is reasonable on a quiet day and doubtful near a front or a thunderstorm.',
      },
      {
        title: "RASS: temperature from sound",
        text:
          'Sound travels faster in warm air. A radio acoustic sounding system (RASS) uses this. A loudspeaker sends a tone upwards, and the crests of the sound wave slightly change the way the air bends radio waves. If the crests are half a radar wavelength apart, they act as Bragg layers, and the radar can follow them.\n\n' +
          'The Doppler shift gives the speed of the sound at each height, and the speed gives a temperature. Strictly, it is the virtual temperature, which also allows for water vapour.\n\n' +
          'If the air itself is rising, it carries the sound along. That part has to be measured and taken away first.',
      },
      {
        title: "Scatterometers",
        text:
          'A calm sea reflects a slanting radar beam away, like a mirror. Wind raises ripples a few centimetres long, and these send some of the wave back by Bragg scattering. More wind makes more ripples. A scatterometer on a satellite measures this strength as \\(\\sigma^0\\), the radar cross section for each square metre of surface.\n\n' +
          'The echo also depends on where the wind blows relative to the view. One look could mean a strong wind from one side or a weaker one head-on. The instrument therefore looks at each patch from several directions and searches for the wind that fits them all.\n\n' +
          'The relation between echo and wind comes from comparisons with buoys and weather models. Rain, coasts and more than one fitting answer can still spoil it.',
      },
    ],
    questions: [
      {
        prompt: "What eddy size does a 449 MHz profiler respond to most strongly?",
        answer: "\\(\\lambda = \\frac{c}{f} \\approx 0.668\\,\\mathrm{m}\\), and Bragg scale \\(= \\frac{\\lambda}{2} \\approx 0.33\\,\\mathrm{m}\\).",
      },
      {
        prompt:
          "An oblique beam tilted 15° from vertical measures \\(v_{r} = 2.0\\,\\mathrm{m/s}\\) (away). The vertical beam measures \\(w = 0.2\\,\\mathrm{m/s}\\). Estimate the horizontal wind component along that beam's azimuth.",
        answer: "\\(u = \\frac{v_r - w \\cos 15^\\circ}{\\sin 15^\\circ} = \\frac{2.0 - 0.193}{0.259} \\approx 7.0\\,\\mathrm{m/s}\\).",
      },
      {
        prompt: "Why must a scatterometer look at the same ocean patch from more than one azimuth?",
        answer:
          "\\(\\sigma ^{0}\\) depends on both wind speed and the angle between the wind and the look direction. A single look cannot separate them, and several looks are needed to resolve direction ambiguities.",
      },
    ],
    lab: "wind-profilers-scatterometers",
    sources: [
      { label: "NOAA PSL: Wind profiling instruments", url: "https://psl.noaa.gov/data/obs/instruments/WindProfilerDescription.html" },
      { label: "radartutorial.eu: Wind profiler", url: "https://www.radartutorial.eu/15.weather/en/wr09.en.html" },
      { label: "radartutorial.eu: RASS sounder", url: "https://www.radartutorial.eu/15.weather/en/wr11.en.html" },
      { label: "radartutorial.eu: Scatterometer", url: "https://www.radartutorial.eu/15.weather/en/wr14.en.html" },
      { label: "radartutorial.eu: Bragg reflection", url: "https://www.radartutorial.eu/07.waves/en/wa52.en.html" },
    ],
  },

  {
    id: "sar-earth-observation",
    title: "Synthetic aperture radar for Earth observation",
    summary:
      "See how a satellite builds radar images of floods, ice, vegetation and changing ground through cloud or darkness. Learn how to read the detail, geometry and grain in those images.",
    intuition: 'A wide telescope shows finer detail than a narrow one. A satellite cannot carry a radar antenna kilometres wide. So it uses a small one, takes many looks as it flies, and joins them as if one huge antenna had looked once.',
    conceptFigures: {
      'Two resolutions from two mechanisms': 'sar-ground-cells',
      'Side-looking geometry': 'sar-mountain',
      'Speckle and multilooking': 'sar-speckle',
      'Wavelength and polarization tell different stories': 'sar-forest-depth',
      'Interferometry (InSAR)': 'sar-one-fringe',
    },
    labPrompt: 'The radar looks down at 35° from the vertical, and a hill rises at 20°. In the image the near slope shrinks to 48% of the length it would have on flat ground. Make the hill steeper until the slope vanishes at 35°. Beyond that the top appears before the foot. Then read what the angle does to the ground resolution: 2.6 m at 35°, and worse as the view gets steeper.',
    concepts: [
      {
        title: "Two resolutions from two mechanisms",
        text:
          'A synthetic aperture radar (SAR) gets its detail in two different ways.\n\n' +
          'Across the flight path, detail comes from the bandwidth. Along the slanted view it is \\(\\Delta R_s = \\frac{c}{2B}\\), with the speed of light \\(c\\) and the bandwidth \\(B\\). On flat ground a cell covers more, \\(\\Delta R_g = \\frac{\\Delta R_s}{\\sin\\theta_i}\\). Here \\(\\theta_i\\) is the incidence angle, measured from the vertical.\n\n' +
          'Along the flight path, detail comes from joining many echoes. For a steady strip image it is about \\(L/2\\), where \\(L\\) is the length of the real antenna. The finest detail in this direction is called the azimuth resolution. The strip image is called strip-map or stripmap. The distance does not matter, because a place farther away also stays in the beam for longer.\n\n' +
          'The pixels of a product may be smaller than either value. Smaller pixels do not add detail.',
      },
      {
        title: "Side-looking geometry",
        text:
          'The radar sorts echoes by distance and not by height. Hills are therefore distorted in three ways.\n\n' +
          'A slope that faces the radar looks too short. This is foreshortening. If the slope is steeper than the incidence angle, the top is nearer to the radar than the foot, so it appears first. This is layover. A steep slope on the far side may receive no wave at all. It stays black, and this is radar shadow.\n\n' +
          'A terrain model, which is a map of heights, helps to correct the positions. It cannot bring back what was in shadow.',
      },
      {
        title: "Speckle and multilooking",
        text:
          'One pixel covers many small reflectors, such as stones and leaves. Their echoes add up like arrows with random directions. In one pixel they happen to agree, and it is bright. In the next they cancel, and it is dark, although the ground is the same. The result is a grain called speckle.\n\n' +
          'Averaging \\(N\\) independent looks makes the variance about \\(N\\) times smaller. The price is detail, because each averaged pixel covers more ground.\n\n' +
          'A single bright pixel is therefore no proof of an object. And a smoother image may only have been averaged more.',
      },
      {
        title: "Wavelength and polarization tell different stories",
        text:
          'Short waves stop at small things. X band, about 3 cm, sees mostly the top of a forest. C band, about 5.6 cm, is widely used for sea ice, floods and fields, for example by Sentinel-1. L band, about 24 cm, reaches through leaves to branches and trunks. The NISAR mission uses it.\n\n' +
          'Smooth open water reflects specularly, which means away like a mirror. It looks dark, so a flood stands out from dry land. A flooded forest can look very bright. The water and a trunk stand at a right angle and form a corner, called a dihedral. The wave bounces from one to the other and straight back, which is called double bounce.\n\n' +
          'Branches also turn the polarization of the wave. A channel that receives the crossed polarization therefore shows plants well. No single channel identifies a surface with certainty.',
      },
      {
        title: "Interferometry (InSAR)",
        text:
          'Two images taken from almost the same orbit can be compared by phase. If the ground has moved towards or away from the radar, the phase changes. A full turn of \\(2\\pi\\), called a fringe, stands for a movement of \\(\\lambda/2\\). At C band that is 2.8 cm.\n\n' +
          'The picture of these phase differences is an interferogram. The method is called SAR interferometry, or InSAR. It measures only the movement along the line of sight.\n\n' +
          'Other things change the phase as well: water vapour in the air, errors in the orbit, plants that grew and snow that fell. Where the surface has changed too much, the phases cannot be compared at all. Metal corner reflectors at known places help to check the position and the brightness.',
      },
    ],
    questions: [
      {
        prompt: 'A synthetic aperture radar has 100 MHz bandwidth and views flat ground at 35° incidence. What is its nominal slant-range resolution?',
        answer: '\\(\\Delta R_s\\approx c/(2B)=(3.00\\times10^8)/(2\\times10^8)=1.5\\,\\mathrm{m}\\).',
      },
      {
        prompt: 'A synthetic aperture radar has 100 MHz bandwidth and views flat ground at 35° incidence. What is its nominal ground-range resolution?',
        answer: 'Project the 1.5 m slant-range resolution to flat ground, giving \\(1.5/\\sin35^\\circ\\approx2.6\\,\\mathrm{m}\\).',
      },
      {
        prompt: 'What is the nominal best azimuth resolution for a strip-map SAR with a 10 m antenna?',
        answer: 'In the ideal strip-map model it is about half the physical antenna length, \\(L/2=5\\,\\mathrm{m}\\).',
      },
      {
        prompt: 'How does orbit height affect ideal strip-map SAR azimuth resolution to first order?',
        answer: 'A higher orbit increases range but also increases the illuminated along-track distance over which the antenna synthesizes an aperture. In the ideal model these effects cancel, leaving the first-order resolution \\(L/2\\).',
      },
      {
        prompt: "A C-band interferogram \\((\\lambda = 5.6\\,\\mathrm{cm})\\) shows three fringes across a subsiding area. How much line-of-sight motion is that?",
        answer: "\\(\\frac{3 \\times \\lambda}{2} = 3 \\times 2.8\\,\\mathrm{cm} \\approx 8.4\\,\\mathrm{cm}\\) along the radar line of sight (not necessarily vertical).",
      },
      {
        prompt: "Why do flooded fields usually look dark in SAR, while flooded forests can look very bright?",
        answer:
          "Open water reflects specularly away from a side-looking radar, so little energy returns. Under trees, the water surface and trunks form a dihedral 'double-bounce' corner that returns strongly.",
      },
    ],
    lab: "sar-earth-observation",
    sources: [
      { label: "NASA Earthdata: Synthetic Aperture Radar", url: "https://www.earthdata.nasa.gov/learn/earth-observation-data-basics/sar" },
      { label: "NASA SAR Handbook, Chapter 2", url: "https://earthdata.nasa.gov/s3fs-public/2025-04/SARHB_CH2_Content.pdf" },
      { label: "NASA NISAR mission", url: "https://science.nasa.gov/mission/nisar/" },
      { label: "Copernicus SentiWiki: Sentinel-1 mission", url: "https://sentiwiki.copernicus.eu/web/s1-mission" },
      { label: "Sandia: What is SAR?", url: "https://www.sandia.gov/radar/pathfinder-radar-isr-and-synthetic-aperture-radar-sar-systems/what-is-sar/" },
      { label: "radartutorial.eu: SAR", url: "https://www.radartutorial.eu/20.airborne/en/ab07.en.html" },
      { label: "radartutorial.eu: SAR interferometry", url: "https://www.radartutorial.eu/02.basics/en/rp16.en.html" },
    ],
  },

  {
    id: "radar-altimetry",
    prerequisites: ["how-an-echo-measures-distance", "architecture-viewing-geometry"],
    title: "Radar altimetry: measuring sea level and ice from orbit",
    summary:
      "Follow a downward-looking radar’s echo from time to height. See why a precise sea-level estimate also needs the satellite’s position, atmospheric corrections and information about waves.",
    intuition: 'Lower a stone on a string from a bridge until it touches the water. If you know the height of the bridge, the length of the string tells you the level of the river. The bridge must be known as well as the string, and waves make the touch uncertain.',
    conceptFigures: {
      'Height from time': 'altimeter-three-heights',
      'Correct for changes along the path and at the surface': 'altimeter-corrections',
      'Reading the returned waveform': 'altimeter-leading-edge',
      'Aircraft radar altimeters': 'altimeter-aircraft',
    },
    labPrompt: 'The waves are 2 m high. Raise them to 8 m. The echo now rises more slowly, but the middle of the rise stays at the same time. Go back to 2 m and raise the sea by 0.5 m. The whole edge arrives 3.3 ns earlier and keeps its slope. Then change both and try to read the two answers from the edge alone.',
    concepts: [
      {
        title: "Height from time",
        text:
          'An altimeter looks straight down and measures the time \\(t\\) until the echo returns. The range is \\(R = \\frac{c \\cdot t}{2}\\). The height of the sea is \\(h = H - R - \\Delta R_{\\mathrm{corr}}\\). Here \\(H\\) is the height of the satellite, known from its orbit, and \\(\\Delta R_{\\mathrm{corr}}\\) stands for all corrections of the range together. The corrected range is \\(R + \\Delta R_{\\mathrm{corr}}\\). If the air makes the range 2.3 m too long, \\(\\Delta R_{\\mathrm{corr}}\\) is −2.3 m, and the sea comes out 2.3 m higher.\n\n' +
          'An error of 1 cm in range is only 67 picoseconds of travel time. A picosecond is a millionth of a microsecond.\n\n' +
          'An exact time is not enough. If the height of the orbit is wrong by 1 cm, the sea level is wrong by 1 cm too.',
      },
      {
        title: "Correct for changes along the path and at the surface",
        text:
          'The wave travels a little slower through the atmosphere, so the range seems too long. In the ionosphere, the electrically charged upper layer, this delay depends on the frequency. Such a delay is called dispersive. It falls roughly as \\(1/f^2\\). Altimeters therefore use two frequencies and work the delay out from the difference.\n\n' +
          'The delay of dry air is calculated from the air pressure. For water vapour, an extra instrument on board measures how much there is.\n\n' +
          'The sea itself also needs care. Troughs reflect a little better than crests, so the average echo comes from slightly too low. Tides and air pressure move the water. Keep the sign, the unit and the time of every correction. A forgotten one can look like a trend.',
      },
      {
        title: "Reading the returned waveform",
        text:
          'The pulse first touches the sea in one spot and then spreads into a growing disc. The echo therefore climbs, and this climb is called the leading edge.\n\n' +
          'The middle of the edge gives the range. Its slope gives the height of the waves, because crests answer early and troughs late. The value is reported as significant wave height, which is roughly what a sailor would call the height of the waves. The strength of the echo, written \\(\\sigma^0\\), is related to the wind.\n\n' +
          'Newer altimeters also use the Doppler shift along the flight path. They look at narrower strips, which helps near coasts and between ice floes. Where land and water share the footprint, the usual reading can fail.',
      },
      {
        title: "Aircraft radar altimeters",
        text:
          'Airliners carry a small radar altimeter too. It sends a rising tone between 4.2 and 4.4 GHz and measures the height above the ground during the approach and landing. Its band has to be protected from strong signals in neighbouring bands.\n\n' +
          'The other height in the cockpit comes from the air pressure. It counts from an agreed pressure level, not from the ground below. Over a hill the radar height falls at once, while the pressure height stays the same. Both are right, and they answer different questions.',
      },
    ],
    questions: [
      {
        prompt: "Jason-3 orbits at about 1336 km. What is the two-way travel time to the sea surface?",
        answer: "\\(t = \\frac{2 \\times 1.336 \\times 10^6}{3 \\times 10^8} \\approx 8.91\\,\\mathrm{ms}\\).",
      },
      {
        prompt: "Why does an ocean altimeter transmit at two frequencies?",
        answer:
          "Ionospheric delay scales roughly as \\(\\frac{1}{f ^{2}}\\). Measuring range at two frequencies lets the dispersive ionospheric term be estimated and removed.",
      },
      {
        prompt: "Two waveforms have the same leading-edge midpoint, but one rises more slowly. What differs between the two sea surfaces?",
        answer: "The slower rise indicates larger significant wave height (a rougher sea). Range is unchanged.",
      },
    ],
    lab: "radar-altimetry",
    sources: [
      { label: "NASA Sea Level Change: Jason-3", url: "https://sealevel.nasa.gov/missions/jason-3" },
      { label: "radartutorial.eu: Satellite altimetry", url: "https://www.radartutorial.eu/20.airborne/en/ab12.en.html" },
      { label: "radartutorial.eu: Radar altimeter", url: "https://www.radartutorial.eu/02.basics/en/rp42.en.html" },
    ],
  },

  {
    id: "ground-penetrating-radar",
    prerequisites: ["what-a-buried-boundary-returns"],
    title: "Ground-penetrating radar",
    summary:
      "Follow a ground-penetrating radar pulse through soil, concrete or ice. An echo can reveal where electrical properties change, such as at a buried pipe or the bottom of a glacier.",
    intuition: 'Drop a pebble into deep honey and into water, and it takes longer to reach the bottom in the honey. The time alone does not tell you the depth. You must know what it fell through, and that is the main question in ground radar as well.',
    conceptFigures: {
      'Speed in a material': 'gpr-speeds',
      'What reflects': 'gpr-part-returns',
      'Depth vs resolution': 'gpr-depth-or-detail',
      'Hyperbolas in B-scans': 'gpr-arc',
      'Practice and regulation': 'gpr-checks',
    },
    labPrompt: 'A pipe lies 0.5 m deep in dry sand, with a permittivity of 4. Above it the echo takes 6.7 ns. Raise the permittivity to 16, as in moist soil. The pipe has not moved, but the echo now takes 13.3 ns. Then move the antenna to both sides and follow the dot along the arc.',
    concepts: [
      {
        title: "Speed in a material",
        text:
          'The speed of the wave depends on a property of the material called relative permittivity, written \\(\\epsilon_r\\). If little energy is lost, the speed is \\(v = \\frac{c}{\\sqrt{\\epsilon _{r}}}\\), where \\(c\\) is the speed of light in empty space.\n\n' +
          'In dry sand, with \\(\\epsilon_r \\approx 4\\), it is about 0.15 m/ns. In concrete, with values of 6 to 9, it is 0.10 to 0.12 m/ns. In water, with \\(\\epsilon_r \\approx 81\\), it is only 0.033 m/ns. Moist ground is therefore slow.\n\n' +
          'The depth is \\(\\frac{v \\cdot t}{2}\\), where \\(t\\) is the time there and back. A wrong speed stretches or squeezes the whole picture. Measure it over something with a known depth.',
      },
      {
        title: "What reflects",
        text:
          'An echo comes from any change of permittivity: a pipe, a hollow, a steel bar, a soil layer, the water table or the bed of a glacier.\n\n' +
          'For a wave that meets a flat boundary head-on, the reflected part of the field is \\(r = \\frac{\\sqrt{\\epsilon _{1}} - \\sqrt{\\epsilon _{2}}}{\\sqrt{\\epsilon _{1}} + \\sqrt{\\epsilon _{2}}}\\). The reflected power is \\(r^2\\). A minus sign means that the wave comes back upside down. Metal returns almost everything.\n\n' +
          'A dense grid of steel bars also hides what lies below it. And a strong echo does not say what the object is. Use drawings or other evidence for that.',
      },
      {
        title: "Depth vs resolution",
        text:
          'Wet clay and salty ground conduct electricity and swallow the wave. Low frequencies survive longer than high ones.\n\n' +
          'Antennas of 25 to 200 MHz can reach metres to tens of metres, with coarse detail. Antennas of 1 to 2.6 GHz show detail of a few centimetres in concrete, but only down to some tens of centimetres.\n\n' +
          'So start from the smallest thing you have to find and from its depth. If the ground swallows too much, no setting will help, and another method is needed.',
      },
      {
        title: "Hyperbolas in B-scans",
        text:
          'Imagine walking across a buried pipe with the antenna. Right above the pipe the path is shortest. To either side it is longer, because the radar also sees sideways.\n\n' +
          'In the picture the pipe therefore draws an arc, with its top above the pipe. The mathematical name of this shape is hyperbola. The picture itself is called a radargram or a B-scan.\n\n' +
          'The shape of the arc reveals the speed in the ground. A computer can use it to pull the arc back together into a point, which is called migration. The width of the arc does not give the thickness of the pipe.',
      },
      {
        title: "Practice and regulation",
        text:
          'A ground radar uses a very wide range of frequencies, so national radio rules apply to it.\n\n' +
          'Keep a record of the antenna spacing, the direction, the position along the line and the instant that counts as time zero. Mark places that are wet, disturbed or covered by metal, since the survey may have seen nothing there.\n\n' +
          'Check an interpretation against plans or a small test hole. Before anybody digs, ask the official service that knows where cables and pipes run.',
      },
    ],
    questions: [
      {
        prompt: "A reflection from rebar in concrete \\((\\epsilon _{r} = 9)\\) arrives at \\(t = 20\\,\\mathrm{ns}\\) two-way. How deep is it?",
        answer: "\\(v = \\frac{0.3}{\\sqrt{9}} = 0.10\\,\\mathrm{m/ns}\\), and depth \\(= \\frac{0.10 \\times 20}{2} = 1.0\\,\\mathrm{m}\\). (That is deep for rebar, so check the time zero and calibration.)",
      },
      {
        prompt: "What is the reflection coefficient for a wave passing from air \\((\\epsilon _{r} = 1)\\) into dry sand \\((\\epsilon _{r} = 4)\\)?",
        answer: "\\(r = \\frac{1 - 2}{1 + 2} = \\frac{- 1}{3}\\). About 11% of the power reflects, with a phase inversion.",
      },
      {
        prompt: "A survey in wet clay shows almost no reflections below 0.5 m. What would you try?",
        answer:
          "The losses come from high conductivity. Switch to a lower-frequency antenna, accept coarser resolution, and consider other geophysical methods if that is still insufficient.",
      },
    ],
    lab: "gpr",
    sources: [
      { label: "US EPA: Ground penetrating radar", url: "https://www.epa.gov/environmental-geophysics/ground-penetrating-radar-gpr" },
      { label: "radartutorial.eu: Ground penetrating radar", url: "https://www.radartutorial.eu/02.basics/en/rp41.en.html" },
      { label: "radartutorial.eu: UWB radar", url: "https://www.radartutorial.eu/02.basics/en/rp13.en.html" },
    ],
  },

  {
    id: "air-traffic-surveillance",
    title: "Civil air traffic surveillance: PSR, SSR, Mode S and ADS-B",
    summary:
      "Compare the echo from an aircraft with the messages it sends about itself. See how air traffic controllers use these different sources to build a single view.",
    intuition: 'At a roll call, a teacher looks around the room and also listens for “here”. Looking works for silent pupils but gives no names. Listening gives names but fails when someone does not answer. Air traffic control does both.',
    conceptFigures: {
      'Primary surveillance radar (PSR)': 'atc-primary-echo',
      'Secondary surveillance radar (SSR)': 'atc-question-and-reply',
      'Mode S and its fixes': 'atc-overlapping-replies',
      'ADS-B and multilateration': 'atc-own-report',
      'Fusion and data exchange': 'atc-fused-track',
    },
    labPrompt: 'The aircraft turns at 10 s, and its messages stop at 12 s. At 24 s the track still flies straight on and is about 460 m away from the aircraft. Switch on Use primary radar. Its echoes are less exact, but they are newer, and the error falls to about 50 m. Read the label too: the identity is still the old one.',
    concepts: [
      {
        title: "Primary surveillance radar (PSR)",
        text:
          'Primary surveillance radar detects the echo from the aircraft itself. It works even when the aircraft sends nothing. The price is power: the echo of a small object falls as \\(1/R^4\\) with range \\(R\\).\n\n' +
          'A radar near an airport turns once every 4 to 5 seconds and covers about 60 to 100 nautical miles (NM). One nautical mile is 1.85 km. Radars for long routes turn once in 10 to 12 seconds and reach 200 NM or more. Filters remove echoes from things that stand still, and a separate channel can show rain.\n\n' +
          'An echo gives a range and a direction, both with some error. It does not say who it is.',
      },
      {
        title: "Secondary surveillance radar (SSR)",
        text:
          'Secondary radar asks a question and waits for an answer. The ground station asks on 1030 MHz, and the transponder in the aircraft answers on 1090 MHz. In Mode A the answer is an identity code of four digits. In Mode C it is the height from the air pressure.\n\n' +
          'Each signal travels only one way, so its power falls as \\(1/R^2\\). A modest transmitter is enough for a long range.\n\n' +
          'The transponder takes a fixed 3 µs before it answers. The station subtracts this from the measured time, then halves the rest to get the range. If a transponder fails or is set wrongly, the answer is missing or false, although the aircraft is still there.',
      },
      {
        title: "Mode S and its fixes",
        text:
          'When aircraft fly close together, their answers can overlap and become unreadable. This is called garbling. A station can also receive answers that were meant for another station. These stray answers are called FRUIT, short for false replies unsynchronised with the interrogator.\n\n' +
          'Mode S gives every aircraft its own address of 24 bits. The station can call one aircraft at a time, so fewer answers overlap. The link can also carry other data.\n\n' +
          'An address tells you which aircraft a report belongs to. It does not prove that the reported position or height is right.',
      },
      {
        title: "ADS-B and multilateration",
        text:
          'With ADS-B (automatic dependent surveillance, broadcast), an aircraft finds its own position from navigation satellites. It then broadcasts that position, its velocity and its identity, usually on 1090 MHz. Receivers on the ground or in space only have to listen. If the navigation in the aircraft is wrong, the report is wrong too, so it is checked against other sources.\n\n' +
          'Multilateration uses the same transmissions in another way. Several ground stations note when a signal arrives. The differences between those times give the position of the aircraft, without trusting what the message says.',
      },
      {
        title: "Fusion and data exchange",
        text:
          'Many sensors send their reports in a shared format, such as ASTERIX in Europe. A tracker puts all of them on one map and one clock. Then it decides which reports belong to the same aircraft and combines them. This is called fusion. The controller sees one track for each aircraft.\n\n' +
          'Two questions remain useful. Do the sources share an error, for example a common clock? And how old is the newest report? A track that looks smooth may be coasting on a prediction while its real uncertainty grows.',
      },
    ],
    questions: [
      {
        prompt: "An SSR reply arrives 403 µs after interrogation. Taking a 3 µs transponder delay, what is the aircraft's range?",
        answer: "\\(R = \\frac{3 \\times 10 ^{8} \\times 400 \\times 10 ^{-6}}{2} = 60\\,\\mathrm{km}\\).",
      },
      {
        prompt: 'By what factor does echo power fall when an aircraft doubles its range from a primary surveillance radar, with other conditions held fixed?',
        answer: 'The primary echo travels a two-way path, giving the \\(1/R^4\\) relationship. Doubling range gives \\(1/16\\) of the original power, about −12 dB.',
      },
      {
        prompt: 'By what factor does power in one secondary surveillance radar link fall when the aircraft doubles its range, with other conditions held fixed?',
        answer: 'Each link is one-way, giving the \\(1/R^2\\) relationship. Doubling range gives \\(1/4\\) of the original power, about −6 dB.',
      },
      {
        prompt: "Why keep primary radar when most aircraft broadcast ADS-B?",
        answer:
          "PSR is independent and non-cooperative. It sees aircraft whose transponder has failed or is absent, and it gives an independent check of reported positions.",
      },
    ],
    lab: "air-traffic-surveillance",
    sources: [
      { label: "radartutorial.eu: PSR vs SSR", url: "https://www.radartutorial.eu/02.basics/en/rp05.en.html" },
      { label: "radartutorial.eu: ATC radars", url: "https://www.radartutorial.eu/02.basics/en/rp31.en.html" },
      { label: "radartutorial.eu: Secondary radar site map", url: "https://www.radartutorial.eu/13.ssr/en/sr03.en.html" },
      { label: "radartutorial.eu: ADS-B extended squitter", url: "https://www.radartutorial.eu/13.ssr/en/sr25.en.html" },
      { label: "radartutorial.eu: Multilateration", url: "https://www.radartutorial.eu/02.basics/en/rp52.en.html" },
      { label: "FAA: ADS-B (check in a browser; blocks automated fetch)", url: "https://www.faa.gov/air_traffic/technology/adsb" },
    ],
  },

  {
    id: "marine-navigation-radar",
    prerequisites: ["what-a-traffic-display-knows", "radar-display-formats"],
    title: "Marine navigation radar and collision avoidance",
    summary:
      "Ship radars show coastlines, buoys and other vessels in fog and darkness. Using them well means understanding the radar horizon, sea and rain clutter, and relative-motion plotting.",
    intuition: 'Stand on a beach and a ship on the horizon shows only its upper deck. Climb a cliff and you see its hull. The curve of the Earth hides low things first, and it does so for a ship’s radar as well.',
    conceptFigures: {
      'Two bands, two strengths': 'marine-two-bands',
      'Radar horizon': 'marine-horizon',
      'Clutter controls': 'marine-near-gain',
      'Displays and plotting': 'marine-two-pictures',
      Beacons: 'marine-beacons',
    },
    labPrompt: 'The antenna is 15 m above the sea and the other ship is 10 m high. At 25 km the curve of the sea already hides its lowest 4.8 m. Move the ship out until nothing is left, just beyond 29 km. Raise the antenna to 30 m and the ship appears again. Then make the target a boat of 1 m and find how early it is lost.',
    concepts: [
      {
        title: "Two bands, two strengths",
        text:
          'Ship radars use two bands. X band is near 9.4 GHz, with a wavelength of about 3 cm. S band is near 3 GHz, with a wavelength of 10 cm. Large ships often carry both.\n\n' +
          'For an antenna of length \\(L\\), the beam is about \\(\\theta \\approx 70\\,\\lambda/L\\) degrees wide. An X-band antenna of 2.4 m gives about 0.9°. The same length at S band gives about 2.9°. So X band separates directions better.\n\n' +
          'S band has another strength. Rain weakens it much less, and the echoes of rain and waves are weaker too. In a downpour it can show a ship that X band loses.',
      },
      {
        title: "Radar horizon",
        text:
          'The air normally bends radio waves slightly downwards, so a radar sees a little farther than the eye. With heights in metres, the usual formula is \\(d \\approx 4.12 \\cdot (\\sqrt{h_{\\mathrm{antenna}}} + \\sqrt{h_{\\mathrm{target}}})\\) in kilometres.\n\n' +
          'The first part is how far the antenna itself can see along the water. The second part is the extra distance at which something tall still rises above that edge. Low things, such as small boats or lumps of ice, disappear after a few miles.\n\n' +
          'The formula is for normal air. Some layers of air carry the waves much farther, and others shorten the range. Large waves or parts of the own ship can also block the view.',
      },
      {
        title: "Clutter controls",
        text:
          'Echoes from the waves are strongest close to the ship. A control called sensitivity time control (STC) therefore turns the receiver down for near echoes and back up for far ones.\n\n' +
          'Rain makes a long smear. Another filter keeps only the front edge of each echo, so that a ship inside the rain stands out.\n\n' +
          'Both controls can also remove a real small boat. A cleaner picture is not proof of a better one. Set them with care, and check them against an echo you know.',
      },
      {
        title: "Displays and plotting",
        text:
          'The plan position indicator (PPI) is a map with the own ship in the middle. The radar can follow other ships and calculate how close they will come and when. The smallest distance is called the closest point of approach (CPA). A CPA near zero means the two ships are heading for a collision. The next lessons work this out.\n\n' +
          'A relative display shows motion as seen from the own ship. A ship on the same course at the same speed stands still on it, although both are moving. Buoys, which are at rest, move across it.\n\n' +
          'Check which kind of display is switched on before you compare it with a chart. Radar over an electronic chart helps, and it does not replace looking out of the window.',
      },
      {
        title: "Beacons",
        text:
          'Some buoys and lighthouses carry a racon, a beacon that answers a ship’s radar. The answer appears on the screen as a coded mark behind the buoy. A search and rescue transponder (SART) in a lifeboat answers with a line of 12 dots that leads to it.\n\n' +
          'An ordinary buoy only reflects. If an expected mark is missing, check the range, the controls and the state of the beacon first. The buoy may well still be there.',
      },
    ],
    questions: [
      {
        prompt: "An antenna 15 m above the sea watches for a vessel whose highest reflecting point is 10 m. Estimate the radar horizon range.",
        answer: "\\(d \\approx 4.12 \\times (\\sqrt{15} + \\sqrt{10}) \\approx 4.12 \\times (3.87 + 3.16) \\approx 29\\,\\mathrm{km}\\) (about 15.6 NM).",
      },
      {
        prompt: "Why might an officer switch to the S-band radar in a tropical downpour?",
        answer:
          "Rain backscatter and attenuation rise steeply with frequency. At 3 GHz both are much smaller than at 9.4 GHz, so targets inside or beyond the rain remain visible.",
      },
      {
        prompt: "A target's bearing stays constant while its range decreases. What does that indicate?",
        answer:
          "A risk of collision: the target is on a collision course (closest point of approach, CPA, near zero). Take early, substantial avoiding action according to the collision regulations.",
      },
    ],
    lab: "marine-navigation-radar",
    sources: [
      { label: "radartutorial.eu: Navigation radar", url: "https://www.radartutorial.eu/02.basics/en/rp62.en.html" },
      { label: "radartutorial.eu: Radar line of sight", url: "https://www.radartutorial.eu/07.waves/en/wa16.en.html" },
      { label: "radartutorial.eu: Anomalous propagation", url: "https://www.radartutorial.eu/07.waves/en/wa17.en.html" },
      { label: "radartutorial.eu: PPI scope", url: "https://www.radartutorial.eu/12.scopes/en/sc11.en.html" },
      { label: "radartutorial.eu: ECDIS", url: "https://www.radartutorial.eu/12.scopes/en/sc51.en.html" },
    ],
  },

  {
    id: "automotive-industrial",
    prerequisites: ["fmcw-chirp-sequence"],
    title: "Automotive and industrial FMCW sensing",
    summary:
      "Follow the same swept radio signal in two settings. A car uses it to estimate distance and speed. A tank sensor uses it to measure the height of a liquid or solid surface.",
    intuition: 'Two singers glide up the same scale, and one starts a moment later. At any instant they are a fixed step apart, and a longer delay makes a wider step. A swept radar compares its own rising tone with the late echo in the same way.',
    conceptFigures: {
      'Chirps and beat frequency': 'auto-two-ramps',
      'Velocity from chirp to chirp': 'auto-phase-steps',
      'Angle with MIMO': 'auto-virtual-channels',
      'Level-probing radar': 'auto-tank',
      'Mutual interference and coexistence': 'auto-damaged-samples',
    },
    concepts: [
      {
        title: "Chirps and beat frequency",
        text:
          'A chirp is a radio tone that rises steadily in frequency. A radar that sends one chirp after another is called frequency-modulated continuous-wave (FMCW) radar. Its frequency rises by \\(S\\) hertz every second.\n\n' +
          'The echo is a delayed copy, so it is always a little lower than the tone being sent. The radar mixes the two and measures the difference, called the beat frequency. For range \\(R\\) it is \\(f_{b} = \\frac{2 \\cdot R \\cdot S}{c}\\). A farther object gives a higher beat.\n\n' +
          'A Fourier transform (FFT) sorts the beats of all objects into a range profile. Two objects can be told apart if they are about \\(\\frac{c}{2 B}\\) apart, where \\(B\\) is the bandwidth of the sweep. Motion also shifts the beat slightly, so one chirp alone cannot separate distance from speed.',
      },
      {
        title: "Velocity from chirp to chirp",
        text:
          'Cars often use frequencies near 77 GHz, with a wavelength of 3.9 mm. Between two chirps a moving object changes the length of the path by a small part of this wavelength. The phase of the echo moves on by \\(\\Delta \\phi = \\frac{4 \\pi \\cdot v \\cdot T_{c}}{\\lambda}\\), where \\(T_{c}\\) is the time from one chirp to the next.\n\n' +
          'A second Fourier transform, over many chirps, turns this steady turning of the phase into a speed. The result is a map with range on one side and speed on the other.\n\n' +
          'If the phase moves by more than half a turn between chirps, the speed is misread. Shorter chirp intervals allow higher speeds.',
      },
      {
        title: "Angle with MIMO",
        text:
          'To find a direction, the radar compares the phase at several antennas. More positions give a sharper answer. In a multiple-input multiple-output (MIMO) radar, every pair of a transmitter and a receiver acts like one antenna at its own position.\n\n' +
          'With \\(N_{\\mathrm{tx}}\\) transmitters and \\(N_{\\mathrm{rx}}\\) receivers there are \\(N_{\\mathrm{tx}} \\times N_{\\mathrm{rx}}\\) pairs. A chip with \\(3 \\times 4\\) channels has 12 of them. The radar must be able to tell the transmitters apart, and pairs that share a position add nothing new.\n\n' +
          'If the transmitters take turns, a moving car moves between the turns. That motion can look like a change of direction. A later lesson in this unit treats this error.',
      },
      {
        title: "Level-probing radar",
        text:
          'A sensor at the top of a tank uses the same chirps to measure the distance down to a liquid or to grain. The level is the height of the sensor minus this distance.\n\n' +
          'Many of these sensors work near 80 GHz. Their beam is narrow enough to miss much of what is built into the tank. Dust and vapour disturb radar much less than they disturb light. From the phase, changes of less than a millimetre can be followed.\n\n' +
          'Two things still mislead it. A ladder or a pipe in the beam gives a fixed echo, and foam can weaken the echo of the surface. Checking the sensor at several known levels shows whether it follows the right echo.',
      },
      {
        title: "Mutual interference and coexistence",
        text:
          'When many cars carry radars, one can receive the chirps of another. If the two sweeps cross, a short burst spoils some samples. That raises the noise. In rare cases a similar chirp can appear as an object that is not there, called a ghost.\n\n' +
          'A radar can find the spoiled samples and cut them out, and it can vary the timing of its chirps from one frame to the next. A ghost then rarely comes back in the same place.\n\n' +
          'The data should keep a mark where samples were cut. Later steps can then tell a damaged measurement from an empty road.',
      },
    ],
    questions: [
      {
        prompt: "What sweep bandwidth gives 10 cm range resolution?",
        answer: "\\(B = \\frac{c}{2 \\Delta R} = \\frac{3 \\times 10 ^{8}}{0.2} = 1.5\\,\\mathrm{GHz}\\).",
      },
      {
        prompt: "A chirp has slope 30 MHz/µs. What range beat frequency does a stationary car at 50 m produce?",
        answer: "\\(f_{b} = \\frac{2 \\times 50 \\times 30 \\times 10^{12}}{3 \\times 10^8} = 10\\,\\mathrm{MHz}\\).",
      },
      {
        prompt: "At 77 GHz with chirp period 50 µs, what radial speed makes the phase advance π per chirp (the unambiguous limit)?",
        answer: "\\(v = \\frac{\\lambda}{4 \\cdot T_{c}} = \\frac{3.9 \\times 10 ^{-3}}{4 \\times 50 \\times 10 ^{-6}} \\approx 19.5\\,\\mathrm{m/s}\\). Faster targets alias unless the chirp period is shortened or ambiguity is resolved.",
      },
    ],
    lab: 'automotive-industrial',
    labPrompt: 'The sensor hangs 10 m above the floor of a tank that is filled to 5 m, and the beat frequency is 67 kHz. Lower the level to 4 m. The surface is now farther away, so the beat rises to 80 kHz, while the echo of the ladder stays where it is. Raise the level to 6 m and the two echoes merge. Then set it to 5.5 m and find the smallest bandwidth that still shows two peaks.',
    sources: [
      { label: "radartutorial.eu: FMCW radar", url: "https://www.radartutorial.eu/02.basics/en/rp08.en.html" },
      { label: "radartutorial.eu: Automotive radars", url: "https://www.radartutorial.eu/02.basics/en/rp40.en.html" },
      { label: "radartutorial.eu: Level probing radar", url: "https://www.radartutorial.eu/02.basics/en/rp43.en.html" },
      { label: "radartutorial.eu: MIMO radar", url: "https://www.radartutorial.eu/02.basics/en/rp18.en.html" },
      { label: "MIT OCW: Build a Small Radar System", url: "https://ocw.mit.edu/courses/res-ll-003-build-a-small-radar-system-capable-of-sensing-range-doppler-and-synthetic-aperture-radar-imaging-january-iap-2011/" },
    ],
  },

  {
    id: "coexistence-safety",
    prerequisites: ["rf-coexistence-assurance", "automotive-industrial"],
    title: "Spectrum sharing, wind turbines and RF exposure",
    summary:
      "Civil radars share spectrum and landscapes with other users. This lesson covers how sharing rules, wind-farm siting and exposure limits keep radar useful and safe.",
    intuition: 'A lighthouse flash is dazzling, yet over a whole night it uses little energy, and each boat sees it only for a moment. To judge such a light you need to know the peak, the average and the distance. The same holds for the radio waves of a radar.',
    conceptFigures: {
      'Sharing the spectrum': 'share-leave-channel',
      'Wind turbines': 'share-turbine-speeds',
      'Peak vs average power': 'share-peak-average',
      'Exposure limits': 'share-spreading',
    },
    labPrompt: 'The radar sends 1 MW, but only for 1 µs a thousand times a second. Its average power is 1 kW. Make the pulses 2 µs long and the average doubles while the peak stays the same. Go back to 1 µs and move from 100 m to 200 m: the power density falls to a quarter. Then switch on Antenna turns and see how much less arrives on average.',
    concepts: [
      {
        title: "Sharing the spectrum",
        text:
          'International and national rules decide who may use which frequencies. Some bands are shared. In parts of the band near 5 GHz, Wi-Fi equipment must listen for radar pulses, for example from weather radars. If it hears them, it has to leave the channel. This is called dynamic frequency selection (DFS).\n\n' +
          'Interference on a radar map often appears as a bright spoke in one direction, or as raised noise. A detector then raises its threshold and misses weak objects.\n\n' +
          'Sharing a band does not always cause harm. What matters is how strong the other signal is at the radar, on which frequencies and at what times.',
      },
      {
        title: "Wind turbines",
        text:
          'The tower of a wind turbine is a large reflector that stands still. The blades move fast, tens of metres per second at the tips. Filters that remove still objects let the blades pass, because their echoes have a Doppler shift like those of aircraft.\n\n' +
          'A turbine can also cast a shadow, so that the radar sees less behind it.\n\n' +
          'Most of the cure is planning. Developers and radar operators study the line of sight before anything is built. Special maps and processing can reduce the rest. Whether a wind farm harms a given radar has to be measured or modelled, since distance alone does not decide it.',
      },
      {
        title: "Peak vs average power",
        text:
          'A pulsed radar is silent most of the time. The part of the time in which it sends is called the duty cycle. The average power is \\(P_{\\mathrm{avg}} = P_{\\mathrm{peak}} \\cdot \\tau \\cdot \\mathrm{PRF}\\), where \\(\\tau\\) is the length of a pulse and PRF is the number of pulses per second.\n\n' +
          'For example, a peak of 100 W with a duty cycle of 5% gives an average of 5 W. If the antenna turns, a fixed place receives even less on average, because the beam passes only briefly.\n\n' +
          'Both numbers matter. Some parts of the equipment suffer from the peak and others from the average. Always write down which one is meant, and over what time it was averaged.',
      },
      {
        title: "Exposure limits",
        text:
          'Far from the antenna, the power that passes through each square metre is \\(S = \\frac{P \\cdot G}{4 \\pi \\cdot r ^{2}}\\). Here \\(P\\) is the power, \\(G\\) says how strongly the antenna concentrates it, and \\(r\\) is the distance. At twice the distance it is a quarter.\n\n' +
          'National limits, often based on the guidelines of the international commission ICNIRP, depend on the frequency. Sites are assessed, areas are marked, and the transmitter is locked off before anyone works on the antenna.\n\n' +
          'The formula fails close to the antenna, where the field varies over short distances. It is good for understanding and for a first estimate. On a real site, follow the person responsible for radio safety and not a hand calculation.',
      },
    ],
    questions: [
      {
        prompt: 'A radar has 1 MW peak power, 1 µs pulses and a pulse repetition frequency of 1,000 Hz. What is its duty cycle?',
        answer: 'The active fraction is \\(1\\times10^{-6}\\,\\mathrm{s}\\times1{,}000\\,\\mathrm{Hz}=0.001\\), or 0.1%.',
      },
      {
        prompt: 'A radar has 1 MW peak power, 1 µs pulses and a pulse repetition frequency of 1,000 Hz. What is its average transmitted power?',
        answer: 'The 0.001 duty cycle gives \\(1\\,\\mathrm{MW}\\times0.001=1\\,\\mathrm{kW}\\).',
      },
      {
        prompt: "Why can MTI filtering fail to remove echoes from a wind farm?",
        answer:
          "MTI rejects echoes with near-zero Doppler. Rotating blade tips move at tens of m/s, so they produce Doppler spread similar to that of real moving targets.",
      },
      {
        prompt: "What does a DFS-capable Wi-Fi access point do when it detects a weather radar's pulses?",
        answer:
          "It stops using that channel, moves to another, and avoids returning for a defined period. This protects the radar's sensitivity.",
      },
    ],
    lab: "coexistence-safety",
    sources: [
      { label: "radartutorial.eu: Wind turbines and radar", url: "https://www.radartutorial.eu/18.explanations/en/ex56.en.html" },
      { label: "radartutorial.eu: Radiation caused by radar", url: "https://www.radartutorial.eu/07.waves/en/wa50.en.html" },
      { label: "radartutorial.eu: Average power, pulse power, duty cycle", url: "https://www.radartutorial.eu/01.basics/en/rb53.en.html" },
      { label: "radartutorial.eu: Interference", url: "https://www.radartutorial.eu/18.explanations/en/ex31.en.html" },
    ],
  },
];

export default applications;
