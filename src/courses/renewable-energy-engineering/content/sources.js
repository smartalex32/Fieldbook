const source = (label, url) => ({ label, url });
const textbook = 'https://assets.cambridge.org/97810092/95789/frontmatter/9781009295789_frontmatter.pdf';
export const chapter = (number, topic) =>
  source(`Jenkins and Ekanayake · Renewable Energy Engineering, 2nd ed., ch. ${number} (${topic}; publisher contents)`, textbook);

export const sources = {
  syllabus: source('Arizona State University · EEE 498 syllabus, p. 5', 'https://ecee.engineering.asu.edu/wp-content/uploads/sites/40/2024/03/EEE498-Renewable-Energy-Technology-Systems36.pdf#page=5'),
  resource: source('U.S. DOE · Renewable Energy Resource Assessment Information, §1.2', 'https://www.energy.gov/sites/default/files/2022-03/Renewable%20Energy%20Resource%20Assessment%20Information%20for%20the%20United%20States.pdf#page=15'),
  eroi: source('IEA PVPS Task 12 · Methodological Guidelines on Net Energy Analysis of Photovoltaic Electricity, 2nd ed.', 'https://iea-pvps.org/key-topics/methodological-guidelines-on-net-energy-analysis-of-photovoltaic-electricity-2nd-edition/'),
  solar: source('NOAA · General Solar Position Calculations, p. 1', 'https://www.gml.noaa.gov/grad/solcalc/solareqns.PDF'),
  pv: source('U.S. DOE · Solar Photovoltaic Cell Basics', 'https://www.energy.gov/cmei/systems/solar-photovoltaic-cell-basics'),
  diode: source('Sandia PVPMC · Single Diode Equivalent Circuit Models', 'https://pvpmc.sandia.gov/modeling-guide/2-dc-module-iv/single-diode-equivalent-circuit-models/'),
  pvwatts: source('National Laboratory of the Rockies · PVWatts V8 API inputs and outputs', 'https://developer.nlr.gov/docs/solar/pvwatts/v8/'),
  csp: source('U.S. DOE · Concentrating Solar-Thermal Power Basics', 'https://www.energy.gov/cmei/systems/concentrating-solar-thermal-power-basics'),
  pvSpec: source('IEC 61724-1:2021 · Photovoltaic system monitoring (public scope)', 'https://webstore.iec.ch/en/publication/65561'),
  wind: source('Jonkman et al. · Definition of a 5-MW Reference Wind Turbine, NREL/TP-500-38060', 'https://docs.nlr.gov/docs/fy09osti/38060.pdf'),
  windSpec: source('IEC 61400-12-1:2022 with 2025 corrigendum · Power performance measurements (public scope)', 'https://webstore.iec.ch/en/publication/68499'),
  hydro: source('U.S. DOE · How Hydropower Works', 'https://www.energy.gov/cmei/water/how-hydropower-works'),
  pumped: source('U.S. DOE · Technology Strategy Assessment, Pumped Storage Hydropower', 'https://www.energy.gov/sites/default/files/2023-07/Technology%20Strategy%20Assessment%20-%20Pumped%20Storage%20Hydropower_0.pdf'),
  marine: source('U.S. DOE · Marine Energy Basics', 'https://www.energy.gov/cmei/water/marine-energy-basics'),
  geothermal: source('U.S. DOE · Geothermal Electricity Generation', 'https://www.energy.gov/hgeo/geothermal/geothermal-electricity-generation'),
  storage: source('Mongird et al. · Energy Storage Technology and Cost Characterization, PNNL (2019)', 'https://www.pnnl.gov/publications/energy-storage-technology-and-cost-characterization-report'),
  charging: source('Texas Instruments · BQ2057 family data sheet, §10.1 and Fig. 10-3', 'https://www.ti.com/lit/ds/slus025g/slus025g.pdf#page=13'),
  batterySpec: source('IEC 61427-2:2015+AMD1:2024 · Secondary batteries for on-grid energy storage (public scope)', 'https://webstore.iec.ch/en/publication/93655'),
  hydrogen: source('U.S. DOE · Hydrogen Fuel Basics', 'https://www.energy.gov/cmei/fuels/hydrogen-fuel-basics'),
  lcoe: source('National Laboratory of the Rockies · SAM Help, real and nominal LCOE', 'https://sam.nlr.gov/images/web_page_files/sam-help-2025-4-16.pdf#page=1150'),
  lcos: source('PNNL · LCOS Estimates, v.2024 methodology', 'https://www.pnnl.gov/projects/esgc-cost-performance/lcos-estimates'),
  lca: source('NREL · Lifecycle Greenhouse Gas Emissions from Electricity Generation, 2021 update', 'https://docs.nlr.gov/docs/fy21osti/80580.pdf'),
  integration: source('U.S. DOE · Solar Integration: Solar Energy and Storage Basics', 'https://www.energy.gov/cmei/systems/solar-integration-solar-energy-and-storage-basics'),
};
