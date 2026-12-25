import { arizona, auxiliary, bolometers, calibration, detectorMaterials, emva, levelOne, nep, netd, transfer, webb } from './sources.js';

export const focalPlaneArrays = {
  id: 'focal-plane-arrays',
  title: 'Visible and infrared focal planes',
  summary: 'Choose a detector family and translate incoming light into a measured pixel value.',
  outcome: 'Explain how photon and thermal arrays convert a band-limited input and calculate electrons in a narrow-band exposure.',
  minutes: 14,
  prerequisites: ['from-light-to-pixel-readings', 'thermal-spectra', 'apertures-and-field'],
  intuition: 'A visible camera monitors leaf outlines. A thermal camera monitors warm irrigation hardware. A filter can change which photons reach a detector, but the detector material and readout still set which photons yield a useful signal.',
  figureAfter: 'From focal plane to digital number',
  conceptFigures: {
    'Photon detectors and conversion efficiency': 'bandgap-step',
    'Thermal detectors register absorbed heating': 'bolometer',
  },
  lab: 'pixel',
  labPrompt: 'Check that 550 nm light at 0.010 W/m² for 2 ms gives about 1,385 photons and 830 electrons. Halve the efficiency to 0.30. Then return it to 0.60 and change the wavelength to 850 nm.',
  labModelNote: 'The counts are averages, shown to the nearest 5. The pixel is 5 µm square and light reaches all of it.',
  concepts: [
    {
      title: 'Photon detectors and conversion efficiency',
      text: 'A photon detector converts absorbed photons into a measurable electronic change. A photoemissive detector releases electrons from a surface, a photoconductive detector changes its conductivity, and a photovoltaic detector collects charge separated at a junction, the boundary between two differently treated layers of semiconductor.\n\nA silicon photodiode is common for visible cameras. Indium gallium arsenide is used in short-wave infrared (SWIR) arrays, and different compositions of mercury cadmium telluride serve several infrared bands.\n\nThe bandgap, an energy threshold for freeing charge that can move in these semiconductor detectors, helps set the long-wavelength limit.\n\nCooling can suppress unwanted thermally generated charge and instrument self-emission. At longer wavelengths, cooling and control of the surroundings can matter as much as the nominal passband.',
    },
    {
      title: 'Thermal detectors register absorbed heating',
      text: 'A bolometer measures a property that changes when absorbed power raises its sensing element’s temperature. In a microbolometer the element is fabricated as part of a small pixel and its electrical resistance changes with temperature.\n\nA thermopile instead uses the voltage from joined materials at different temperatures. Good insulation keeps the absorbed energy in the element. The heat needed to warm it, called its heat capacity, and the ease with which heat leaks away, called thermal conductance, set the response time.\n\nAn uncooled array can simplify packaging, but its temperature, drift and response to scene changes still need calibration. Use a measured spectral response for either detector family. Windows and absorption layers can constrain a thermal detector’s band even when the heat-sensing mechanism is broad.',
    },
    {
      title: 'From focal plane to digital number',
      text: 'A focal plane array (FPA) samples a two-dimensional image. Pixel pitch is the centre-to-centre spacing. Fill factor is the fraction of pixel area that is light-sensitive.\n\nCharge-coupled devices (CCDs) transfer charge to one or more outputs. Complementary metal–oxide–semiconductor (CMOS) sensors commonly read pixel or column circuits. Many infrared arrays attach a separate detector layer to a readout integrated circuit.\n\nIntegration accumulates a signal over an exposure, and an analogue-to-digital converter expresses sampled voltage as a digital number (DN).\n\nFor a linear photon detector and narrow band, the mean electron signal is \\[S=\\eta EA_p t/Q\\] where \\(S\\) is a count in electrons, \\(\\eta\\) is quantum efficiency (mean electrons collected per incident photon), \\(E\\) is in W/m², \\(A_p\\) is the illuminated pixel area in m² consistent with the efficiency convention, \\(t\\) is exposure in seconds, and \\(Q\\) is photon energy in joules.\n\nIf efficiency is specified for photons over the entire pixel footprint, use that footprint area and avoid counting fill factor twice.\n\nFor a broad band, sum wavelength-dependent contributions.',
    },
  ],
  examples: [{
    title: 'From green photons to charge',
    text: 'Take 550 nm with photon energy \\(3.61\\times10^{-19}\\ \\mathrm J\\). A full-fill 5 µm square pixel at \\(0.010\\ \\mathrm{W/m^2}\\) receives \\(0.010\\times25\\times10^{-12}\\times0.002=5.0\\times10^{-16}\\ \\mathrm J\\) over 2 ms. That is about 1,385 photons. At 0.60 quantum efficiency the mean signal is about 830 electrons. The readout needs a conversion gain and offset to express this signal in digital numbers.',
  }],
  questions: [
    { prompt: 'With the same pixel, light and exposure, a detector converts 30% of the incident photons instead of 60%. Estimate the new signal.', answer: 'The mean charge scales directly with the efficiency. It is about \\(830(0.30/0.60)=415\\) electrons.' },
    { prompt: 'Why is an uncooled microbolometer array still sensitive to its own instrument temperature?', answer: 'Its output depends on the sensing element temperature. Housing radiance, the thermal state of the array and readout drift can change the output at fixed scene radiance. Reference measurements help track those changes.' },
  ],
  takeaways: 'Choose the band and conversion mechanism together. Document which area, efficiency and readout conditions a signal estimate assumes.',
  sources: [arizona('22, 25–30', 'Photon, array and thermal detectors'), emva('2.1', 'Camera signal model and quantum efficiency'), detectorMaterials, webb, bolometers],
};

export const signalAndNoise = {
  id: 'signal-and-noise',
  title: 'Exposure, noise and sensitivity',
  summary: 'Work out what a pixel collects during an exposure and which sources make its reading vary.',
  outcome: 'Calculate a charge-domain signal-to-noise ratio and choose an unsaturated exposure.',
  minutes: 15,
  prerequisites: ['focal-plane-arrays'],
  intuition: 'A dim greenhouse image can look grainy, while a long exposure clips bright reflections from wet leaves. A practical exposure needs enough signal and enough remaining charge capacity.',
  lab: 'exposure',
  labPrompt: 'Raise exposure from 5 ms toward 50 ms. Watch the signal-to-noise ratio and full-well fraction. Then increase background rate and find the last unsaturated region.',
  figureAfter: 'Variances add for independent noise',
  conceptFigures: {
    'Measure the spread of repeated readings': 'spread-of-three',
    'Find the main source of noise before changing exposure': 'exposure-gain',
    'Sensitivity and temperature contrast': 'temperature-noise',
  },
  concepts: [
    {
      title: 'Measure the spread of repeated readings',
      text: 'Suppose three equally likely charge readings are 98, 100 and 102 electrons. Their mean is (98 + 100 + 102)/3 = 100 electrons. Their deviations are −2, 0 and +2 electrons.\n\nThe mean squared deviation is (4 + 0 + 4)/3 = 8/3 electrons², and the standard deviation is √(8/3) ≈ 1.63 electrons.\n\nThis takes the three outcomes as the whole distribution. Estimating an unknown population variance from a small sample calls for a different denominator.',
    },
    {
      title: 'Variances add for independent noise',
      text: 'Shot noise comes from counting individual arrivals. Arrivals that are random and independent are called Poisson arrivals. For them, the numerical variance, the square of the standard deviation, of the count equals its mean.\n\nSignal photons, background photons and dark current, which generates charge without light, all contribute count fluctuations. Read noise represents fluctuations added during charge measurement. Removing a mean dark or background level leaves the corresponding random fluctuations.\n\nA simple photon-detector budget is \\[\\mathrm{SNR}=\\frac{S}{\\sqrt{S+B+D_e+\\sigma_r^2}}\\] where \\(\\mathrm{SNR}\\) is the dimensionless signal-to-noise ratio, \\(S\\), \\(B\\), and \\(D_e\\) are mean signal, background and dark electron counts over the same exposure, and \\(\\sigma_r\\) is the root-mean-square read noise in electrons.\n\nUse numeric counts in the Poisson variance terms. Additional independent noise variances can be added when referred to the same units.',
    },
    {
      title: 'Find the main source of noise before changing exposure',
      text: 'With fixed signal rate and read noise dominating, doubling integration time nearly doubles the signal-to-noise ratio. With accumulated signal and background shot noise dominating, the gain is closer to the square root of two.\n\nIncreasing exposure also moves bright pixels toward saturation. Full well is the charge storage capacity, and the electronics can clip before that capacity is reached. Dynamic range compares a specified upper signal limit with a lower usable signal under stated noise and measurement conditions.\n\nNoise bandwidth is the effective range of frequencies over which a measurement admits noise. Reducing it can reduce white noise while slowing the response. Report the exposure and processing that produced the estimate.',
    },
    {
      title: 'Sensitivity and temperature contrast',
      text: 'Noise-equivalent power (NEP) is input power that gives a signal-to-noise ratio of one under a specified convention. A spectral noise density for NEP describes the input power needed per square root of measurement bandwidth. It is commonly in W/√Hz and must be used with the relevant noise bandwidth.\n\nFor a calibrated thermal imager, noise-equivalent temperature difference (NETD) can be estimated by \\(\\mathrm{NETD}=\\sigma_y/|dy/dT|\\) near a uniform reference, where \\(\\sigma_y\\) is temporal output standard deviation in output units and \\(dy/dT\\) is local response slope in output units per kelvin. The result is in kelvin and depends on target temperature, optics, exposure and processing.\n\nIt describes noise-equivalent contrast for those conditions. Absolute temperature uncertainty also includes calibration, emissivity and scene effects.',
    },
  ],
  examples: [{
    title: 'A dim leaf feature above a background',
    text: 'In one exposure take 400 signal electrons, 100 background electrons, 9 dark electrons and 5 electrons root-mean-square read noise. The standard deviation is \\(\\sqrt{400+100+9+25}=23.1\\) electrons. The signal-to-noise ratio is \\(400/23.1=17.3\\). If exposure doubles and stays linear, the counts double while the read variance stays 25. The ratio becomes \\(800/\\sqrt{1043}=24.8\\).',
  }, {
    title: 'From scene radiance to collected charge',
    text: 'An on-axis monochromatic scene at 550 nm fills the view and has radiance 0.50 W/(m²·sr). In the paraxial model, f/4 optics with transmission 0.80 give irradiance 0.80 × 0.50 × π/(4 × 4²) ≈ 0.0196 W/m². With a 5 µm square pixel and 2 ms exposure, energy at the pixel is about 9.82 × 10⁻¹⁶ J. A photon carries about 3.61 × 10⁻¹⁹ J, so the mean count is about 2,720 photons. At 60% quantum efficiency, the signal is about 1,630 electrons. With a separate background of 300 electrons, negligible dark charge and 10 electrons RMS read noise, the SNR is about 1,630/√2,030 ≈ 36.2. For a 6,000-electron full well, mean charge uses about 32% of capacity.',
  }],
  questions: [
    { prompt: 'An imager’s temporal output noise is 3 DN near a reference, and its response changes by 25 DN per kelvin. Estimate its NETD.', answer: 'Divide the noise by the slope, \\((3\\ \\mathrm{DN})/(25\\ \\mathrm{DN/K})=0.12\\ \\mathrm K\\). A radiance or temperature bias is a separate effect.' },
    { prompt: 'A full well holds 6000 electrons. At 500 000 total electrons per second, how long until mean charge reaches full well?', answer: 'The mean reaches full well at \\(6000/(500\\,000\\ \\mathrm{s^{-1}})=0.012\\ \\mathrm s=12\\ \\mathrm{ms}\\). Allow extra headroom for fluctuations, brighter pixels, and any earlier electronics limit.' },
  ],
  takeaways: 'Budget charge and variances together. An exposure that increases theoretical signal-to-noise ratio may exceed the linear measuring range.',
  sources: [emva('2, 6', 'Sensitivity, Poisson shot noise, photon transfer and saturation'), arizona('23–24', 'Noise and bandwidth'), nep, netd],
};

export const atmosphericPaths = {
  id: 'atmospheric-paths',
  title: 'Transmission and path radiance',
  summary: 'Separate light lost along a path from radiance added along that path.',
  outcome: 'Use a homogeneous-path model and explain what changes with distance, humidity and wavelength.',
  minutes: 14,
  prerequisites: ['what-reaches-an-infrared-camera', 'thermal-spectra'],
  intuition: 'A thermal instrument views the same wall up close and farther along a humid corridor. A longer path can change both the fraction of wall radiance received and the amount of air emission in the reading.',
  lab: 'thermal',
  labOptions: { view: 'path' },
  labPrompt: 'Increase the path from 10 m to 50 m while the surrounding and air temperatures stay fixed. Compare transmittance and the radiance received from each patch.',
  labModelNote: 'The same synthetic grey extinction applies across 8–14 µm. Real transmission has wavelength structure, especially near molecular absorption features.',
  figureAfter: 'The air can supply radiance',
  conceptFigures: {
    'Transmission is wavelength dependent': ['path-transmission', 'air-windows'],
    'Correction has limits': 'undo-the-path',
  },
  concepts: [
    {
      title: 'Transmission is wavelength dependent',
      text: 'Absorption converts radiation to other energy. Scattering redirects radiation and can remove it from a viewing direction or add light from elsewhere.\n\nThe extinction coefficient measures total removal per metre along a ray. For a homogeneous path, one that is the same all the way along, at one wavelength the direct transmission is \\[\\tau_\\lambda=\\exp(-\\kappa_\\lambda\\ell)\\] where \\(\\tau_\\lambda\\) is unitless, \\(\\kappa_\\lambda\\) is in m⁻¹ and \\(\\ell\\) is path length in metres.\n\nOptical depth is the dimensionless product \\(\\kappa_\\lambda\\ell\\), or the integral of the coefficient along a variable path.\n\nAn atmospheric window is a band with comparatively high transmission in stated conditions. Water vapour, other gases such as carbon dioxide, aerosols (fine particles and droplets) and path geometry can change the usable channel.\n\nTransmission for a band should use the source spectrum and sensor response.',
    },
    {
      title: 'The air can supply radiance',
      text: 'A thermal path both absorbs and emits. Write the received spectral radiance as \\(L_{\\lambda,\\mathrm{rx}}=\\tau_\\lambda L_{\\lambda,\\mathrm{scene}}+L_{\\lambda,\\mathrm{path}}\\). Each \\(L_\\lambda\\) uses the same spectral radiance units.\n\nTake an isothermal path, meaning one at a single temperature, that absorbs light but does not scatter it. There the path term is \\((1-\\tau_\\lambda)B_\\lambda(\\lambda_0,T_a)\\), with air temperature \\(T_a\\) in kelvin.\n\nIn the clear-path limit the instrument sees scene radiance. In the opaque limit of this model it sees the air’s blackbody radiance. Scattering, nonuniform air temperature and multiple reflections require different path terms.',
    },
    {
      title: 'Correction has limits',
      text: 'Recover scene radiance by subtracting the path term and dividing by transmission, provided those quantities are known. Small transmission amplifies radiance noise and error in the assumed path emission.\n\nA neighbouring reference on the same path can help check whether apparent shifts track the path or the surface. A short, dry indoor path may permit a simpler model, but that assumption should be checked against the size of the temperature difference you intend to report.\n\nOperational satellite corrections use atmospheric profiles and separate surface emissivity information.',
    },
  ],
  examples: [{
    title: 'Estimate one thermal spectral channel',
    text: 'At a chosen wavelength, let \\(\\kappa_\\lambda=0.020\\ \\mathrm{m^{-1}}\\) over 10 m. The transmission is \\(e^{-0.20}=0.819\\). If the scene and air blackbody spectral radiances are 12.0 and 8.0 W/(m²·sr·µm), the instrument receives \\(0.819(12.0)+0.181(8.0)=11.3\\ \\mathrm{W/(m^2\\,sr\\,\\mu m)}\\).',
  }],
  questions: [
    { prompt: 'For the worked path, what is direct transmission at 20 m?', answer: 'Optical depth doubles from 0.20 to 0.40. Transmission is \\(e^{-0.40}=0.670\\), equivalently the square of the 10 m transmission.' },
    { prompt: 'A path has transmission 0.20 and you subtract a known path radiance. By what factor does detector radiance noise scale when you infer scene radiance?', answer: 'The inverse scales the radiance and its noise by \\(1/0.20=5\\). Errors in assumed path radiance or transmission would also affect the result.' },
  ],
  takeaways: 'Treat transmission and added path radiance as separate terms. Record the spectral and atmospheric assumptions when correcting either.',
  sources: [arizona('7, 12–14', 'Transfer, transmission, scatter and absorption'), transfer, auxiliary],
};

export const thermalInterpretation = {
  id: 'thermal-interpretation',
  title: 'Interpreting a thermal image',
  summary: 'Explain how temperature, emissivity, reflection and path conditions can produce similar camera readings.',
  outcome: 'Calculate a temperature-sensitive radiance contrast and propose a check that separates temperature from reflection.',
  minutes: 14,
  prerequisites: ['atmospheric-paths', 'signal-and-noise'],
  intuition: 'A painted wall and a polished frame at the same temperature appear different in a building survey. The image can partly show the cooler room reflected by the frame.',
  lab: 'thermal',
  labPrompt: 'Set both patches to 310 K and the path to 10 m with 0.010 m⁻¹ extinction. At 293 K surroundings, raise the frame emissivity to 0.95, then lower it to 0.35, and compare apparent contrast. Hold emissivity fixed and raise surroundings to 310 K, then 320 K. Compare the sign of frame minus wall.',
  figureAfter: 'Emission and reflection can trade places',
  conceptFigures: {
    'Brightness temperature is a radiance label': 'brightness-temperature',
    'Make an interpretation testable': 'moving-reflection',
  },
  concepts: [
    {
      title: 'Emission and reflection can trade places',
      text: 'An opaque surface has negligible transmission. In the ideal case, the surface is diffuse, grey and at thermal equilibrium. Kirchhoff’s law then says that it absorbs the same share of light as its emissivity, and energy conservation gives a reflectance of \\(1-\\varepsilon\\).\n\nDiffuse means the reflected radiance has no preferred output direction in the model. The radiance leaving the surface is \\[L_{\\lambda,\\mathrm{scene}}=\\varepsilon B_\\lambda(\\lambda_0,T_s)+(1-\\varepsilon)L_{\\lambda,\\mathrm{env}}\\] with unitless emissivity \\(\\varepsilon\\), surface temperature \\(T_s\\) in kelvin, and environmental radiance \\(L_{\\lambda,\\mathrm{env}}\\) expressed in the same spectral units as \\(B_\\lambda\\).\n\nFor diffuse reflection this environmental term is hemispherical incident spectral irradiance divided by π. A shiny surface can instead reflect a specific direction, so the diffuse model is a teaching approximation for a polished frame.',
    },
    {
      title: 'Brightness temperature is a radiance label',
      text: 'Imagine replacing the scene with a blackbody that gives the instrument the same reading. Its temperature is the brightness temperature for that wavelength or band and instrument response.\n\nA camera reporting brightness temperature before correction treats the scene as a blackbody through a clear path. Surface temperature retrieval also needs the emissivity, path and reflected environment.\n\nAt low emissivity, inversion divides by a small number and amplifies input errors. Mixed pixels integrate radiance from several surfaces, and converting that sum to temperature is nonlinear.',
    },
    {
      title: 'Make an interpretation testable',
      text: 'Use a consistent palette and retain the calibrated data and units. Record viewing angle, instrument settings, recent heating and plausible reflective surroundings.\n\nAn independent contact measurement, or an appropriate high-emissivity reference brought to thermal equilibrium with the surface, can help distinguish temperature from reflection. Inspect the same feature from another position and ask whether a bright patch moves with the view.\n\nTemperature contrast alone does not estimate building heat flow, which also depends on materials, boundaries and operating conditions.',
    },
  ],
  examples: [{
    title: 'One temperature and two surface responses',
    text: 'At one wavelength take blackbody radiance at the surface temperature as 12.0 W/(m²·sr·µm) and environment radiance as 8.0 in the same units. Through a clear path, a wall at emissivity 0.95 gives \\(0.95(12)+0.05(8)=11.8\\). A frame at 0.30 gives \\(0.30(12)+0.70(8)=9.2\\). Both share a temperature. The frame has lower brightness temperature because its radiance is lower.',
  }],
  questions: [
    { prompt: 'In the example, warm the environment so its radiance is 13.0 W/(m²·sr·µm), leaving both surfaces unchanged. Which appears warmer?', answer: 'The wall gives \\(0.95(12)+0.05(13)=12.05\\), and the frame gives \\(0.30(12)+0.70(13)=12.7\\), in the same spectral units. The frame has higher brightness temperature due to its stronger reflected term.' },
    { prompt: 'A bright spot shifts sideways on a metal panel when the camera position changes. What would you check next?', answer: 'Check whether reflected equipment or another warm source in the new viewing direction explains the shift. Compare against a reference measurement at a fixed surface location and record the geometry.' },
  ],
  takeaways: 'Infer temperature from calibrated radiance only with a defensible model of surface emission, reflected surroundings and the path.',
  sources: [arizona('12, 17–20', 'Reflectance, blackbody radiation and emissivity'), calibration, transfer, levelOne],
};
