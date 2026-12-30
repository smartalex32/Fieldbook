const mitBase = 'https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/pages/';
const openStaxBase = 'https://openstax.org/books/university-physics-volume-2/pages/';

export const mit = locator => ({ label: 'MIT 6.002 · ' + locator, url: mitBase + 'lecture-notes/' });
export const physics = (locator, slug) => ({ label: 'OpenStax University Physics 2 · ' + locator, url: openStaxBase + slug });

export const sources = {
  overload: { label: 'OSHA training materials · Electrical Hazards in Construction, p. 3', url: 'https://www.osha.gov/sites/default/files/2022-01/Electrical%20Hazards%20in%20Construction%20Student%20Workbook.pdf#page=7' },
  bonding: { label: 'Electrical Safety First · Earthing and bonding', url: 'https://www.electricalsafetyfirst.org.uk/safety-advice/home-and-people/house-maintenance/earthing-and-bonding/' },
  syllabus: { label: 'MIT 6.002 · Syllabus and learning outcomes', url: mitBase + 'syllabus/' },
  calendar: { label: 'MIT 6.002 · Calendar and topic sequence', url: mitBase + 'calendar/' },
  mesh: {
    label: 'MIT 6.071J · Nodal and Mesh Analysis, pp. 11–13',
    url: 'https://ocw.mit.edu/courses/6-071j-introduction-to-electronics-signals-and-measurement-spring-2006/9d19116cbabeada1c98004a4367a0ee0_nodal_mesh_methd.pdf#page=11',
  },
  power: {
    label: 'MIT 6.061 · Ch. 2 AC Power Flow',
    url: 'https://ocw.mit.edu/courses/6-061-introduction-to-electric-power-systems-spring-2011/resources/mit6_061s11_ch2/',
  },
  polyphase: {
    label: 'MIT 6.061 · Ch. 3 Polyphase Networks',
    url: 'https://ocw.mit.edu/courses/6-061-introduction-to-electric-power-systems-spring-2011/resources/mit6_061s11_ch3/',
  },
  devices: {
    label: 'OpenStax University Physics 3 · §9.7 Semiconductor Devices',
    url: 'https://openstax.org/books/university-physics-volume-3/pages/9-7-semiconductor-devices',
  },
  adc: {
    label: 'Analog Devices MT-001 · Ideal quantisation, pp. 1–2',
    url: 'https://www.analog.com/media/en/training-seminars/tutorials/MT-001.pdf',
  },
  sampledData: {
    label: 'Analog Devices MT-002 · Nyquist criterion and anti-alias filtering',
    url: 'https://www.analog.com/media/en/training-seminars/tutorials/MT-002.pdf',
  },
  ground: {
    label: 'Analog Devices MT-031 · Ground and Power Planes, pp. 1–2',
    url: 'https://www.analog.com/media/en/training-seminars/tutorials/MT-031.pdf',
  },
  opAmp: {
    label: 'Texas Instruments SLOA011B · §§1.2–3, 5.13 and 5.16',
    url: 'https://www.ti.com/lit/an/sloa011/sloa011.pdf',
  },
  regulation: {
    label: 'Analog Devices AN-140 · Linear regulation and basic buck operation',
    url: 'https://www.analog.com/en/resources/app-notes/2020/05/12/19/12/an-140.html',
  },
};
