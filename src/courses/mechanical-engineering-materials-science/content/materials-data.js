// Representative material values for teaching. Stress is in MPa, modulus in GPa, density in kg/m³ and
// expansion in 10⁻⁶ per kelvin. OpenStax Table 12.1 gives 200 GPa for steel and 70 GPa for aluminium.
// The 69 GPa used for 6061-T6 is a teaching value. Kaiser lists 276 and 310 MPa for T6 tube.
// A36 values are example assumptions. Ti-6Al-4V yield and tensile strength follow
// annealed-bar mill data. Alumina strength is a flexural value. Hardening exponents, fracture strains
// and the remaining entries are rounded teaching values, so treat them as illustrations. They are not
// design allowables. Check the governing specification for any real component.
export const materials = {
  a36: {
    id: 'a36', name: 'A36 structural steel', family: 'Steel', ductile: true,
    modulus: 200, poisson: 0.30, yield: 250, tensile: 450, uniformStrain: 0.16, fractureStrain: 0.24,
    density: 7850, expansion: 12, fractureToughness: undefined,
  },
  al6061: {
    id: 'al6061', name: '6061-T6 aluminium', family: 'Aluminium', ductile: true,
    modulus: 69, poisson: 0.33, yield: 276, tensile: 310, uniformStrain: 0.08, fractureStrain: 0.12,
    density: 2700, expansion: 24, fractureToughness: 30,
  },
  ti64: {
    id: 'ti64', name: 'Ti-6Al-4V titanium (annealed)', family: 'Titanium', ductile: true,
    modulus: 114, poisson: 0.34, yield: 828, tensile: 895, uniformStrain: 0.07, fractureStrain: 0.10,
    density: 4430, expansion: 9, fractureToughness: undefined,
  },
  alumina: {
    id: 'alumina', name: 'Alumina ceramic (99.5%)', family: 'Ceramic', ductile: false,
    modulus: 370, poisson: 0.22, yield: undefined, tensile: 300, uniformStrain: undefined, fractureStrain: 300 / 370000,
    density: 3900, expansion: 8, fractureToughness: 4,
  },
};

// Candidates for the selection lab. `strength` is yield for metals, fibre-direction tensile strength for the
// unidirectional composite, flexural strength for ceramics, nylon yield and an assumed low bending strength along the grain for oak.
export const candidates = [
  { id: 'a36', name: 'A36 steel', family: 'Steel', density: 7850, modulus: 200, strength: 250 },
  { id: 'al6061', name: '6061-T6 aluminium', family: 'Aluminium', density: 2700, modulus: 69, strength: 276 },
  { id: 'ti64', name: 'Ti-6Al-4V', family: 'Titanium', density: 4430, modulus: 114, strength: 828 },
  { id: 'mg', name: 'Magnesium alloy', family: 'Magnesium', density: 1770, modulus: 45, strength: 200 },
  { id: 'cfrp', name: 'Carbon-epoxy, along fibres', family: 'Composite', density: 1560, modulus: 139, strength: 1500 },
  { id: 'alumina', name: 'Alumina', family: 'Ceramic', density: 3900, modulus: 370, strength: 300 },
  { id: 'nylon', name: 'Nylon 6,6', family: 'Polymer', density: 1140, modulus: 2.9, strength: 80 },
  { id: 'oak', name: 'Oak, along the grain', family: 'Wood', density: 700, modulus: 12, strength: 40 },
];
