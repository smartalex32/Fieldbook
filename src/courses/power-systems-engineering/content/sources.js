const mitReadings = 'https://ocw.mit.edu/courses/6-061-introduction-to-electric-power-systems-spring-2011/pages/readings/';
const matpowerManual = 'https://matpower.org/docs/MATPOWER-manual-8.1.pdf';

export const mit = (chapter, topic) => ({
  label: 'Kirtley, MIT 6.061 course notes, ch. ' + chapter + ' · ' + topic,
  url: chapter <= 6 || (chapter >= 8 && chapter <= 12)
    ? 'https://ocw.mit.edu/courses/6-061-introduction-to-electric-power-systems-spring-2011/resources/mit6_061s11_ch' + chapter + '/'
    : mitReadings,
});

export const matpower = (section, topic) => ({
  label: 'MATPOWER User’s Manual 8.1, §' + section + ' · ' + topic,
  url: matpowerManual,
});

export const sources = {
  delivery: { label: 'EIA · How electricity is delivered to consumers', url: 'https://www.eia.gov/energyexplained/electricity/delivery-to-consumers.php' },
  iit: { label: 'Sinha, IIT Kharagpur / NPTEL · Power System Analysis lecture inventory', url: 'https://nptel.ac.in/courses/108105067' },
  perUnit: { label: 'Das, IIT Kharagpur / NPTEL · Power system analysis, course description and per-unit scope', url: 'https://onlinecourses.nptel.ac.in/e-learning/preview/noc21_ee77' },
  securityStudies: { label: 'NPTEL · Computer Aided Power System Analysis, syllabus', url: 'https://archive.nptel.ac.in/content/syllabus_pdf/108107028.pdf' },
  planning: { label: 'U.S. DOE · Integrated Distribution System Planning, forecasting and scenarios', url: 'https://www.energy.gov/oe/integrated-distribution-system-planning' },
  interconnection: { label: 'U.S. DOE · Distributed Energy Resource Interconnection Roadmap', url: 'https://www.energy.gov/cmei/i2x/doe-distributed-energy-resource-interconnection-roadmap' },
  microgrids: { label: 'U.S. DOE · Energy Additions and the Unique Role of Microgrids', url: 'https://www.energy.gov/oe/articles/energy-additions-and-unique-role-microgrids' },
  ieee1547: { label: 'IEEE SA · IEEE 1547-2018 and IEEE 1547a-2020, public scope and amendment summary', url: 'https://standards.ieee.org/ieee/1547a/7696/' },
  ieee2800: { label: 'IEEE SA · IEEE 2800-2022, public scope', url: 'https://standards.ieee.org/ieee/2800/10453/' },
  nerc: { label: 'NERC · Reliability Standards index', url: 'https://www.nerc.com/standards/reliability-standards' },
  balancing: { label: 'NERC BAL-003-2 · Frequency Response and Frequency Bias Setting, Purpose', url: 'https://www.nerc.com/standards/reliability-standards/bal/bal-003-2' },
  stability: { label: 'Hatziargyriou et al. (2021) · Definition and Classification of Power System Stability, §IV', url: 'https://pure.manchester.ac.uk/ws/files/232486440/Definition_and_Classification_of_Power_System_Stability_Revisited_Extended_.pdf' },
  inverters: { label: 'Lin et al. (2020) · Research Roadmap on Grid-Forming Inverters, §§1–3', url: 'https://www.nrel.gov/docs/fy21osti/73476.pdf' },
  case9: { label: 'MATPOWER case9 · documented 5.0 data tables', url: 'https://matpower.org/docs/ref/matpower5.0/case9.html' },
  pandapower: { label: 'pandapower · Balanced AC, DC and asymmetric power-flow documentation', url: 'https://pandapower.readthedocs.io/en/latest/powerflow.html' },
  openDss: { label: 'EPRI · Introduction to OpenDSS, multi-phase and sequential modes', url: 'https://opendss.epri.com/' },
  feeders: { label: 'IEEE PES Distribution Test Feeder Working Group · 13-bus published baseline', url: 'https://github.com/ieee-pes-amps/dtf-dev' },
  helics: { label: 'HELICS · Timing Configuration, minimum time delta and period', url: 'https://docs.helics.org/en/latest/user-guide/fundamental_topics/timing_configuration.html' },
  gridpack: { label: 'GridOPTICS · GridPACK release notes, v3.7.0 simulation applications', url: 'https://github.com/GridOPTICS/GridPACK/releases' },
};
