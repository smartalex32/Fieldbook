const hydrology = {
  id: 'weather-radar-hydrology',
  prerequisites: ['weather-radar', 'horizons-and-medium-effects'],
  title: 'Weather scans, dealiasing & rainfall estimation',
  summary: 'Follow a volume scan from reflectivity and Doppler samples to a rainfall estimate with quality flags.',
  lab: 'specialist-model',
  labOptions: { model: 'rainfall' },
  labPrompt: 'Compare rain rates at the same reflectivity while changing the coefficient in the assumed rain relation.',
  concepts: [
    {
      title: 'Volume coverage is a schedule',
      text: 'A volume coverage pattern (VCP) specifies which elevation angles are sampled and when. A rapid low-elevation revisit is valuable for hazards near the ground. More tilts help characterize storm depth but take time, and each tilt can have a different pulse timing and scan age.\n\nAt long range even a low tilt may measure high above a watershed because of Earth curvature and refraction. Terrain can partly block that tilt. A quantitative precipitation estimation (QPE) system can merge neighboring radars, select appropriate heights, and preserve quality flags for unavailable or uncertain coverage.',
    },
    {
      title: 'Resolve folds before interpreting wind',
      text: 'With a Nyquist velocity of 25 m/s the displayed interval repeats every 50 m/s. A measured −20 m/s could correspond to −20, +30, or another candidate separated by 50 m/s. Velocity dealiasing selects a candidate using supporting evidence, such as nearby measurements, previous scans, or a second pulse repetition frequency.\n\nAt a true shear boundary, a smoothness rule can incorrectly smooth real changes. Track which values were corrected and inspect their consistency with independent data. Range unfolding is a different problem about associating returns with the correct transmitted pulse.',
    },
    {
      title: 'Estimate the rainfall rate',
      text: 'Linear reflectivity factor \\(Z\\) can be related empirically to rain rate \\(R\\) by \\(Z=aR^b\\), with \\(R\\) in mm/h and \\(Z\\) in mm⁶/m³ for the coefficient convention used here. With illustrative \\(a=200\\) and \\(b=1.6\\), 40 dBZ gives \\(Z=10^4\\) and approximately 11.5 mm/h. Distinct drop populations need different coefficients. A bright band of melting ice can increase reflectivity and make this relation overestimate rain.\n\nDual polarization provides additional evidence about hydrometeor type and propagation. The range derivative of differential phase, \\(K_{DP}\\), can help estimate heavy rain and constrain attenuation correction. Processing must handle noisy phase estimates, blockage and mixed phase. Compare radar accumulation against gauges with matched time windows and account for the point-versus-volume sampling difference.',
    },
  ],
  questions: [
    { prompt: 'At constant 11.5 mm/h, what accumulation would you expect over 15 minutes?', answer: 'Multiply the rate by 0.25 h to obtain about 2.9 mm. A real accumulation integrates a changing field and should retain coverage and quality information.' },
    { prompt: 'A radar product shows a bright ring around the site, but surface gauges do not show a matching ring of heavy rain. What would you check?', answer: 'Compare beam height with the melting layer and inspect dual-polarization variables and adjacent elevations. A ring where the beam intersects the melting layer can be a bright band rather than surface rainfall.' },
  ],
  sources: [
    { label: 'NOAA JetStream · Volume Coverage Patterns', url: 'https://www.noaa.gov/jetstream/vcp_max' },
    { label: 'NOAA NSSL · Multi-Radar/Multi-Sensor System', url: 'https://www.nssl.noaa.gov/projects/mrms/' },
    { label: 'NOAA NSSL · Dual-Polarized Radar', url: 'https://www.nssl.noaa.gov/tools/radar/dualpol/' },
  ],
};

const ocean = {
  id: 'hf-ocean-current-radar',
  prerequisites: ['wind-profilers-scatterometers'],
  title: 'HF surface waves & ocean-current maps',
  summary: 'Tell the motion of surface ripples apart from the ocean current carrying them. Use views from two coastal stations to estimate the direction and speed of that current.',
  lab: 'specialist-model',
  labOptions: { model: 'ocean' },
  labPrompt: 'Change the bearing separation between two coastal sites. Compare the uncertainty along the first look with the uncertainty across it.',
  concepts: [
    {
      title: 'Two distinct ways to reach past the horizon',
      text: 'High frequency (HF) commonly refers to 3–30 MHz, corresponding to wavelengths of roughly 100–10 m in free space. A current-mapping station can couple to a surface wave that follows conductive seawater. Salinity, frequency and coastline shape affect coverage. An ionospheric skywave follows a different path, refracting through the ionosphere and returning to Earth. Its coverage depends strongly on ionospheric conditions. Research arrays such as SuperDARN use HF scatter from plasma irregularities to infer large-scale ionospheric convection from radial observations. Their observable belongs to the upper atmosphere while the coastal map concerns moving surface water.\n\nDraw the propagation path before interpreting distance. A surface-wave current product infers ocean motion from sea-surface echoes while an ionospheric sounder uses travel time and frequency to study the ionospheric path itself.',
    },
    {
      title: 'Bragg peaks move with the water',
      text: 'Ocean waves with wavelength near half the radio wavelength scatter coherently in the backscatter direction. The two directional wave populations make peaks at opposite frequencies in a simplified no-current spectrum. The known motion of these waves is part of the echo even if the underlying water has zero radial current.\n\nA uniform radial current shifts both peaks together. A 12 MHz radar has a wavelength near 25 m, so a radial current of 0.50 m/s adds a shift with magnitude \\(2(0.50)/25=0.040\\) Hz. Define the Doppler sign convention before assigning current direction.',
    },
    {
      title: 'A second view helps most when it looks in a different direction',
      text: 'One coastal station measures the radial component along its look direction. A second station with a different bearing supplies another projection that can constrain the two horizontal components. A vector map is the result of a fit, and it is reliable only where both measurements and their geometry support it.\n\nNearly parallel or antiparallel bearings recover the cross-look component poorly. A 90° angle is well conditioned for equal independent radial errors. Plot crossing angles and quality flags with the vector field, and compare representative estimates against a buoy or drifter.',
    },
  ],
  questions: [
    { prompt: 'Both Bragg peaks shift by +0.040 Hz from their no-current values at 12 MHz. What radial current magnitude is consistent with that shift?', answer: 'The radio wavelength is about 25 m, so the shift corresponds to 25 × 0.040 / 2 = 0.50 m/s. Use the station convention to convert the sign to toward or away.' },
    { prompt: 'A map is formed from two good radial measurements with bearings only 5° apart. Which direction remains least certain?', answer: 'The component roughly perpendicular to their common line of sight. Both instruments constrain nearly the same projection, so small radial errors can produce a large cross-look error.' },
  ],
  sources: [
    { label: 'NOAA IOOS · National Surface Current Mapping Plan, Appendix A', url: 'https://cdn.ioos.noaa.gov/media/2017/12/national_surface_current_plan.pdf#page=41' },
    { label: 'Virginia Tech · SuperDARN ionospheric radar research', url: 'https://vt.superdarn.org/' },
  ],
};

const atmosphere = {
  id: 'atmospheric-research-radars',
  prerequisites: ['wind-profilers-scatterometers'],
  title: 'Wind profilers, RASS & cloud research radar',
  summary: 'Compare three ways to measure air and clouds. See how readings from instruments at the same site help explain what each one sees.',
  lab: 'atmospheric-research-radars',
  labPrompt: 'Change the vertical wind and compare the indicated temperature with the fixed reference. Explain why the acoustic pattern speed alone is insufficient.',
  concepts: [
    {
      title: 'MST radar is a clear-air observer',
      text: 'Mesosphere–stratosphere–troposphere (MST) radars and other wind profilers use Doppler backscatter from refractive-index variations, often at VHF or UHF depending on the altitude and instrument. A vertical beam samples the vertical component, while off-vertical beams help recover horizontal wind from multiple projections.\n\nWhen the beams sample different air parcels, the retrieval assumes the field varies slowly between them. Vertical resolution, conflicting returns from precipitation and external radio interference matter. Report the sampled volume and time coverage alongside a wind profile.',
    },
    {
      title: 'RASS observes acoustic speed',
      text: 'A radio acoustic sounding system (RASS) sends acoustic waves into the atmosphere and uses radar to track their moving refractive signature. The speed of that disturbance depends on air temperature and is shifted by the component of wind along the sound path. A separate wind estimate helps remove that contribution.\n\nThe result estimates virtual temperature, the temperature dry air would have at the same pressure and density as the sampled moist air. This can be compared with a radiosonde after accounting for height, instrument coverage, and drifting sample positions.',
    },
    {
      title: 'Cloud radar follows particles through height and time',
      text: 'A vertically pointing millimeter-wave cloud radar observes Doppler spectra in successive height gates. Stronger echoes can come from larger particles, and reported Doppler includes their fall speed as well as vertical air motion. Attenuation can obscure layers aloft. Compared with a ground-based Ka-band radar looking up, the 94 GHz W-band radar on CloudSat looked down from orbit and sampled a different transect through cloud layers. Attenuation and surface clutter affect different parts of the profile under those two geometries.\n\nThe U.S. Department of Energy ARM cloud profile products combine radar with instruments such as a ceilometer and a microwave radiometer. A ceilometer locates optically visible cloud base, while radar sees particle echoes through more of the profile in favorable conditions. Combining them helps distinguish cloud boundaries from insect clutter or precipitation.',
    },
  ],
  questions: [
    { prompt: 'A vertical cloud-radar gate reports 1 m/s downward motion. Can you conclude the air is descending at 1 m/s?', answer: 'No. The observed particles can be falling relative to the air and their reflectivity weights the estimate. Use the spectrum and independent measurements to separate the air and particle contributions where possible.' },
    { prompt: 'What extra measurement helps interpret a RASS temperature retrieval during strong vertical flow?', answer: 'A colocated wind measurement for the relevant component. The acoustic disturbance speed observed from the ground includes the moving air, so its thermal contribution cannot be isolated reliably otherwise.' },
  ],
  sources: [
    { label: 'NOAA Physical Sciences Laboratory · Wind profilers and RASS', url: 'https://psl.noaa.gov/psd3/boundary/MstToga/profiler_description.html' },
    { label: 'U.S. Department of Energy ARM · Ka-band ARM Zenith Radar handbook', url: 'https://www.arm.gov/publications/tech_reports/handbooks/kazr_handbook.pdf' },
    { label: 'NASA Goddard · CloudSat mission', url: 'https://earth.gsfc.nasa.gov/climate/missions/cloudsat' },
    { label: 'U.S. Department of Energy ARM · KAZRARSCL cloud profile product', url: 'https://armgov.svcs.arm.gov/capabilities/vaps/kazrarscl' },
  ],
};

const planetary = {
  id: 'planetary-delay-doppler-radar',
  prerequisites: ['range-doppler-mti', 'architecture-viewing-geometry'],
  title: 'Planetary radar & delay–Doppler images',
  summary: 'Read astronomical radar data as delay and line-of-sight motion, then understand how observation models yield shape.',
  lab: 'planetary-delay-doppler-radar',
  labPrompt: 'Separate the two reflectors by changing their latitude. Both still occupy the same delay–Doppler cell in an equator-on view.',
  concepts: [
    {
      title: 'Radar provides a different observation from optical astrometry',
      text: 'Optical astrometry usually reports where a body appears against the sky in angular coordinates. An astronomical radar can measure signal travel time and the Doppler frequency shift on the outbound and return legs. These give information about distance and relative motion along the signal path. An orbital fit can use both kinds of observations.\n\nFor scale, a 2 s calibrated round-trip delay corresponds to about 300,000 km slant range in a monostatic vacuum example. At astronomical distances, predict and record transmit and receive times separately because the instrument and object continue moving during the flight.',
    },
    {
      title: 'An image in delay and Doppler has unfamiliar geometry',
      text: 'A delay bin groups points with similar path length. A Doppler bin groups points with similar projected relative speed. On a rotating asteroid, different surface areas may share both properties and land in one pixel. The axes are measurement coordinates and do not form a camera-like outline on the sky.\n\nFit a model of shape, orientation and rotation to a set of images and report which features are well constrained. Across different rotational views, features shift predictably in delay and Doppler. An individual bright pixel rarely identifies a unique point on the surface.',
    },
    {
      title: 'Case study: Toutatis',
      text: 'NASA JPL’s Goldstone observations of asteroid Toutatis provide delay–Doppler image sequences, while related observation campaigns and models use multiple views to infer its complex rotation and three-dimensional form. The archive records ranges and Doppler extents so comparisons are reproducible.\n\nDistinguish image resolution from fractional delay precision and from shape-model resolution. Each describes a different outcome. Review how much geometry, signal strength or assumed scattering behavior contributes to a published conclusion before transferring performance claims to another object.',
    },
  ],
  questions: [
    { prompt: 'Two asteroid surface points have equal delay and equal radial speed. Can a single delay–Doppler image separate their echoes?', answer: 'The two points occupy the same image cell if they are unresolved in both quantities. Different rotational views can give additional constraints when their delay or velocity projections separate.' },
    { prompt: 'Why can a radar observation improve an orbit based mostly on optical images?', answer: 'Travel time and Doppler constrain line-of-sight range and motion, complementing the plane-of-sky angular information available from optical astrometry.' },
  ],
  sources: [
    { label: 'NASA JPL · Small-Body Radar Astrometry', url: 'https://ssd.jpl.nasa.gov/sb/radar.html' },
    { label: 'NASA JPL · Radar observations and models of 4179 Toutatis', url: 'https://echo.jpl.nasa.gov/asteroids/4179_Toutatis/toutatis.html' },
  ],
};

export const specialistEnvironment = [hydrology, ocean, atmosphere, planetary];
