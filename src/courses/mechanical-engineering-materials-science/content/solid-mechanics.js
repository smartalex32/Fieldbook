import { astmE8, mit2001, mit2001Readings, mit3032, plasticity, pressureVessels, roylance, stressStrain, structuralSteel, tensileChapter, titanium } from './sources.js';

export const stressStrainLessons = [
  {
    id: 'normal-stress-and-strain',
    title: 'Normal stress and strain',
    summary: 'Turn a force and a cross-section into stress, and a length change into strain.',
    outcome: 'Calculate axial stress and strain for a bar in tension or compression, with units.',
    minutes: 11,
    prerequisites: ['trusses-and-internal-forces'],
    intuition: 'How much does the tie stretch between two pencil marks? Two bars carry the same pull. One is a thin wire and one is a thick rod of the same material. As we increase the pull on both, the wire reaches its strength limit first. Force alone does not say which one is in danger. The force spread over the cross-section does.',
    concepts: [
      {
        title: 'Stress is force per area',
        text: String.raw`Cut a bar across its section. The internal force \(F\) (N) on the cut, divided by the cut’s area \(A\) (m²), is the average normal stress \[\sigma=\frac{F}{A}.\] Its unit is the pascal (Pa), one newton per square metre. Engineers use the megapascal, \(1\ \text{MPa}=10^6\ \text{Pa}=1\ \text{N/mm}^2\). Tension counts as positive and compression as negative. The simple division holds when the force acts through the centroid, the centre of the section, at a cut well away from where the load is applied. Near a hole or a pin the stress varies across the section, as the fracture unit shows.`,
      },
      {
        title: 'Strain is relative stretch',
        text: String.raw`Gauge length is the starting distance between two marks. A bar of original length \(L_0\) (m) that stretches by \(\Delta L\) (m) has engineering strain \[\varepsilon=\frac{\Delta L}{L_0}.\] Strain has no unit. A strain of \(10^{-3}\) is 0.1%, or 1000 microstrain (µε). Strain tells how much the material itself deforms, whatever the bar’s length. Two bars of different length, stretched by the same fraction, have equal strain.`,
      },
      {
        title: 'Why stress, not force, sets the limit',
        text: 'A material fails or yields when stress reaches a limit that belongs to the material, such as its yield strength. The bar’s load capacity is that limit times the area. Doubling the area doubles the carrying force at the same stress. This is why tensile tests report stress and strain. The results then apply to bars of any size, as long as the material and its condition match.',
      },
    ],
    examples: [{
      title: 'The truss base member',
      text: String.raw`Member AB of the truss in the earlier lesson carries 8 kN in tension and has a cross-section of 400 mm². Its stress is \(\sigma=8000\ \text{N}/400\ \text{mm}^2=20\) MPa. Suppose two marks 100 mm apart move 0.01 mm further apart, then \(\varepsilon=0.01/100=10^{-4}\), or 100 µε.`,
    }],
    questions: [
      {
        prompt: 'A solid round rod of 50 mm diameter carries a 10 kN compressive force. What is the stress in it?',
        answer: 'Area = π(25 mm)² = 1963.5 mm². Stress = 10 000 N / 1963.5 mm² = 5.09 MPa. The sign is negative, −5.09 MPa, because the rod is in compression.',
      },
      {
        prompt: 'A 600 mm column shortens by 0.3 mm. What is its engineering strain, and what percentage is that?',
        answer: 'ε = −0.3 mm / 600 mm = −5 × 10⁻⁴. As a percentage that is −0.05%. The negative sign marks shortening.',
      },
      {
        prompt: 'A wire and a thick rod of the same steel carry the same force. Which has the higher stress, and why does the stress, rather than the force, indicate the danger?',
        answer: 'The wire has the smaller area, so F/A is larger. Yield or failure begins when stress reaches the material’s limit, and the same force produces a higher stress in the wire.',
      },
    ],
    takeaways: ['Stress is force over area, in MPa for engineering work.', 'Strain is change in length over original length and has no unit.', 'A material limit applies to stress, so capacity grows with area.'],
    related: ['hookes-law-and-elastic-constants'],
    sources: [stressStrain, mit2001, mit2001Readings],
  },
  {
    id: 'hookes-law-and-elastic-constants',
    title: 'Hooke’s law, Young’s modulus and Poisson’s ratio',
    summary: 'Predict how much an elastic bar stretches and narrows, and relate the shear and Young’s moduli.',
    outcome: 'Use σ = Eε to find an extension and a lateral contraction, and compute a shear modulus from E and ν.',
    minutes: 14,
    prerequisites: ['normal-stress-and-strain'],
    intuition: 'Will a stronger bar also stretch less? A steel bar and an aluminium bar of the same size carry the same pull. The aluminium one stretches nearly three times as much, and neither is close to breaking. The difference is stiffness, which belongs to the material.',
    concepts: [
      {
        title: 'Young’s modulus links stress and strain',
        text: String.raw`For small loads, most solids return to their original size when unloaded. That behaviour is elastic. For linear elastic behaviour, stress is proportional to strain. \[\sigma=E\varepsilon.\] The constant \(E\) is Young’s modulus, in pascals, and is usually quoted in gigapascals (GPa). Steel has \(E\approx200\) GPa and aluminium about 70 GPa. A stiffer material strains less under the same stress. For a bar of length \(L\) and area \(A\), the extension is \(\delta=FL/(AE)\) in metres, so the bar’s stiffness is \(k=AE/L\) in N/m.`,
      },
      {
        title: 'Why the width changes',
        text: String.raw`Most bars narrow when pulled. The sideways strain is negative when the lengthwise strain is positive. The minus sign makes the ratio positive in this case. Poisson’s ratio \(\nu\) is the negative ratio of sideways strain to lengthwise strain, \(\nu=-\varepsilon_{lat}/\varepsilon_{axial}\), and is dimensionless. Many metals have \(\nu\approx0.3\), and rubbery solids approach 0.5.`,
      }, {
        title: 'Sliding changes the angle',
        text: String.raw`Shear stress tends to slide adjacent layers past one another. Shear strain is the resulting change in angle between lines that started at right angles. The shear modulus \(G\), which links shear stress to shear strain, is tied to the other two for an isotropic material, one with the same properties in every direction. \[G=\frac{E}{2(1+\nu)}.\] Two independent constants then describe elastic behaviour.`,
      },
      {
        title: 'Stiffness is not strength',
        text: 'Modulus is the slope of the elastic line. Strength is where the material stops behaving elastically or breaks. A glass fibre can be stiffer than a rope and still snap at a tiny strain. Aluminium and steel alloys of equal yield strength have very different moduli. Check both numbers before comparing materials. Elastic constants also assume a straight-line response and slow loading at room temperature.',
      },
    ],
    examples: [{
      title: 'The same bar in steel and aluminium',
      text: String.raw`A bar with \(A=400\) mm² and \(L=2\) m carries 8 kN. In steel, \(\delta=FL/(AE)=8000(2)/[(400\times10^{-6})(200\times10^{9})]=2.0\times10^{-4}\) m, or 0.20 mm. In aluminium with \(E=69\) GPa, the same bar stretches 0.58 mm. If this 400 mm² steel bar is circular, its diameter is \(d=\sqrt{4A/\pi}=22.57\) mm. Its axial strain is \(20/200\,000=10^{-4}\), so with \(\nu=0.30\) its diameter decreases by \(0.30(10^{-4})(22.57\ \mathrm{mm})=0.000677\) mm.`,
    }],
    questions: [
      {
        prompt: 'An aluminium bar has area 300 mm² and length 1.5 m, and it carries 12 kN. Use E = 69 GPa. How far does it stretch?',
        answer: 'δ = FL/(AE) = (12 000 N)(1.5 m) / [(300 × 10⁻⁶ m²)(69 × 10⁹ Pa)] = 18 000 / 2.07 × 10⁷ = 8.7 × 10⁻⁴ m = 0.87 mm.',
      },
      {
        prompt: 'A steel has E = 200 GPa and ν = 0.30. What is its shear modulus?',
        answer: 'G = E / [2(1 + ν)] = 200 / 2.6 = 76.9 GPa. This is close to the tabulated shear modulus of steel, about 75–80 GPa.',
      },
      {
        prompt: 'A designer says "6061-T6 aluminium yields at 276 MPa and A36 structural steel at 250 MPa, so the aluminium part is just as stiff". Where is the error?',
        answer: 'The quoted yield strengths describe resistance to permanent deformation. Stiffness is set by E. Aluminium has E about 69 GPa and steel 200 GPa, so under the same load the aluminium part deflects about 2.9 times as much, even though its yield strength is similar.',
      },
    ],
    takeaways: ['σ = Eε in the elastic range. Extension is δ = FL/(AE).', 'Poisson’s ratio relates lateral and axial strain. G = E/(2(1+ν)) for isotropic solids.', 'Modulus measures stiffness. Yield and ultimate strength are separate properties.'],
    related: ['tensile-test-and-stress-strain-curve', 'shear-stress-and-connections'],
    sources: [stressStrain, plasticity, mit2001Readings, mit3032],
  },
  {
    id: 'tensile-test-and-stress-strain-curve',
    title: 'The tensile test and the stress–strain curve',
    summary: 'Read stiffness, strength, ductility and toughness from one test record.',
    outcome: 'Identify elastic range, yield, ultimate strength and fracture on a curve and compare materials.',
    minutes: 16,
    prerequisites: ['hookes-law-and-elastic-constants'],
    lab: 'stress-strain',
    labOptions: { material: 'a36' },
    labPrompt: 'Start at 0.200% on A36 steel. Move to 0.325%. Where does the unloading line meet the strain axis? Compare that reading with the applied strain.',
    labModelNote: 'The curves are smooth synthetic shapes that reuse the tabulated modulus, yield strength and tensile strength. Mild steel in a real test often shows a flat yield plateau that this smooth form does not draw. Treat the readings as illustrations of shape and size, not as test data or design allowables.',
    intuition: 'How can a testing machine tell when metal starts to stay bent or stretched?',
    concepts: [
      {
        title: 'What the test does',
        text: String.raw`In a tensile test a machined specimen is pulled at a controlled rate while force and extension are recorded. For metals the procedure is set by ASTM E8/E8M, a standard from ASTM International, formerly the American Society for Testing and Materials. The engineering stress is \(\sigma=F/A_0\) with the original area \(A_0\) (m²), and the engineering strain is \(\varepsilon=\Delta L/L_0\) with original gauge length \(L_0\) (m). The specimen narrows as it stretches. Using the original dimensions keeps the calculation simple.`,
      },
      {
        title: 'Read the curve',
        text: String.raw`The first straight stretch has slope \(E\). Its end is the proportional limit, where stress stops rising in direct proportion to strain. A sharp yield point can mark the onset of permanent deformation. Many metals show a smooth transition instead. To find their 0.2% proof stress, draw a line parallel to the initial elastic slope from \(\varepsilon=0.002\). The proof point is where it meets the curve, and elastic unloading from there leaves 0.2% permanent strain. The smooth lab curve can show some permanent set at lower strains. After yielding, strain hardening raises the stress to the ultimate tensile strength (UTS), \(\sigma_u\), the highest engineering stress. After that the specimen necks, so its section narrows locally and the engineering stress falls to fracture.`,
      },
      {
        title: 'Stiffness, strength, ductility and toughness',
        text: String.raw`Four properties come from one curve. Stiffness is the elastic slope \(E\). The strengths are the yield or proof stress \(\sigma_y\) and the ultimate tensile strength \(\sigma_u\). Ductility is how far the material strains before fracture, for example the elongation \(\varepsilon_f\). Toughness is the area under the curve up to fracture, the energy absorbed per unit volume in MJ/m³ because MPa times strain is MJ/m³. A ductile metal can have a lower strength and far higher toughness than a hard, brittle material. This is why a structural steel absorbs impact while a ceramic of higher modulus shatters.`,
      },
    ],
    examples: [{
      title: 'Reading A36 steel',
      text: String.raw`For our A36 example assume yield at 250 MPa and a tensile strength range of 400–550 MPa. A real product needs its own specification and test evidence. For a 100 mm² specimen, a synthetic 250 MPa proof stress gives a proof load of \(250\ \text{MPa}\times100\ \text{mm}^2=25\) kN. A peak force of 45 kN gives \(\sigma_u=450\) MPa. If a 50 mm gauge length is 62 mm at fracture, the elongation is \(12/50=24\%\). The lab’s synthetic A36 curve absorbs about 96 MJ/m³ before it fractures, while its 6061-T6 curve absorbs about 35 MJ/m³ despite a similar yield strength.`,
    }],
    questions: [
      {
        prompt: 'A specimen has an original area of 80 mm². It yields at a force of 20 kN and reaches a peak force of 28 kN. Find its yield strength and ultimate tensile strength.',
        answer: 'σy = 20 000 N / 80 mm² = 250 MPa. σu = 28 000 N / 80 mm² = 350 MPa. Both use the original area, as the engineering definition requires.',
      },
      {
        prompt: 'Why can steel with a lower yield strength than a ceramic still absorb more impact energy?',
        answer: 'Impact energy relates to the area under the stress–strain curve. The height where the curve first bends says little about it. The steel strains to roughly 24% before fracture while the ceramic breaks near 0.1%. The enclosed area, the toughness, is far larger for the steel.',
      },
      {
        prompt: 'The specimen narrows as it stretches. Why do engineers often still compute stress from the original area?',
        answer: 'The engineering definition uses the original area to compare test records without tracking the changing section. True stress uses the instantaneous area. With uniform deformation and approximately constant volume, true stress is engineering stress multiplied by 1 + ε.',
      },
    ],
    takeaways: ['The proportional limit ends the straight-line response. Ultimate tensile strength is the peak engineering stress.', 'Ductility is strain at fracture. Toughness is the area under the curve.', 'The 0.2% proof stress corresponds to 0.2% permanent strain on elastic unloading.'],
    related: ['yield-hardening-and-necking', 'stress-concentration-and-fracture'],
    sources: [astmE8, structuralSteel, tensileChapter],
  },
  {
    id: 'yield-hardening-and-necking',
    title: 'Yield, strain hardening, unloading and necking',
    summary: 'Predict permanent set after unloading and explain why true and engineering curves part ways.',
    outcome: 'Find the permanent strain after unloading and convert engineering stress and strain to true values before necking.',
    minutes: 14,
    prerequisites: ['tensile-test-and-stress-strain-curve'],
    lab: 'stress-strain',
    labOptions: { material: 'al6061', strain: 0.05, showTrue: true, showUnload: true },
    labPrompt: 'Read the permanent strain for 6061-T6 aluminium at 5%. Switch to A36 steel without moving the strain control. Which keeps more stretch?',
    labModelNote: 'Unloading follows a line of slope E from the current point. The model ignores time effects and the hysteresis loops of cyclic loading. True stress is plotted only up to the uniform strain, because necking makes the stress in the specimen non-uniform afterwards.',
    intuition: 'How much longer is a stretched strip after release?',
    concepts: [
      {
        title: 'Elastic recovery and permanent set',
        text: String.raw`Load a ductile metal past yield, then release it. The stress returns to zero along a line parallel to the original elastic slope. The strain that comes back is \(\sigma/E\). The rest is permanent plastic strain. \[\varepsilon_p=\varepsilon-\frac{\sigma}{E}.\] A design that must return to its shape must keep stress below yield, with margin. A forming process such as bending a strip uses plastic strain on purpose.`,
      },
      {
        title: 'Strain hardening',
        text: 'Plastic flow in a metal makes it stronger as it goes. Unload a specimen from a high stress and reload it, and it yields near the stress it reached before. That stress is higher than the original yield strength. This is strain hardening, or work hardening. A cold-rolled sheet is stronger than the same alloy in the annealed, or heat-softened, state. It has also used up part of its ductility. The mechanism is the movement and tangling of dislocations, line defects in the crystal that the microstructure unit explains.',
      },
      {
        title: 'True stress, true strain and necking',
        text: String.raw`A neck is a short region that narrows faster than the rest. The engineering curve divides by the original area, so it understates the stress in a thinning specimen. In uniform deformation before necking, approximating plastic flow as constant-volume, the true stress and strain are \[\sigma_T=\sigma(1+\varepsilon),\qquad \varepsilon_T=\ln(1+\varepsilon).\] Necking starts at the ultimate strength, where hardening can no longer offset the loss of area. After that, the true stress in the neck keeps rising while the engineering stress falls. Designers use the engineering curve for load limits and the true curve for forming and finite-element material models.`,
      },
    ],
    examples: [{
      title: 'A36 steel pulled to 5% strain',
      text: String.raw`Switch from aluminium to A36 steel and keep the strain at 5%. In the model, A36 steel at \(\varepsilon=0.05\) reaches \(\sigma=383.5\) MPa. Elastic recovery is \(383.5/200\,000=0.00192\), so the permanent strain is \(0.050-0.0019=0.0481\), about 4.8%. At its tensile strength, \(\varepsilon_u=0.16\) and \(\sigma=450\) MPa, so \(\sigma_T=450(1.16)=522\) MPa and \(\varepsilon_T=\ln1.16=0.148\). The true stress at the point of necking is 16% above the engineering stress.`,
    }],
    questions: [
      {
        prompt: 'A 6061-T6 specimen reaches its ultimate strength of 310 MPa at an engineering strain of 0.08. What are the true stress and true strain there?',
        answer: 'σT = 310(1 + 0.08) = 334.8 MPa. εT = ln(1.08) = 0.0770. True values are valid up to the onset of necking, which is this point.',
      },
      {
        prompt: 'A strip is loaded to 383 MPa (E = 200 GPa) and then released. Find the elastic recovery strain.',
        answer: 'The recovery strain is σ/E = 383 / 200 000 = 0.00192, or 0.19%. The remaining strain is plastic and stays.',
      },
      {
        prompt: 'A cold-drawn wire is stronger than the same alloy before drawing. What is the cost?',
        answer: 'Strain hardening raised its yield strength, but plastic flow used up part of the strain the material can accept before it fractures. Cold-worked metal has less remaining ductility, which can reduce toughness and formability.',
      },
    ],
    takeaways: ['After unloading, εp = ε − σ/E.', 'Strain hardening raises later yield strength but uses ductility.', 'True and engineering stress differ by 1 + ε before necking.'],
    related: ['defects-slip-and-strengthening', 'combined-stress-and-yield-criteria'],
    sources: [astmE8, mit3032, plasticity, titanium],
  },
];

export const shearLessons = [
  {
    id: 'shear-stress-and-connections',
    title: 'Shear stress, bolts and bearing',
    summary: 'Find the shear and bearing stresses in a bolted or pinned connection.',
    outcome: 'Calculate average shear and bearing stress for a bolt in single or double shear.',
    minutes: 12,
    prerequisites: ['hookes-law-and-elastic-constants'],
    intuition: 'Why sandwich a lug between two plates? Two plates are joined by one bolt, and a pull tries to slide them apart. The bolt could snip across its section like scissors, or the plate could crush where the bolt presses on it. Each failure has its own stress.',
    concepts: [
      {
        title: 'Shear stress acts along the surface',
        text: String.raw`Normal stress acts perpendicular to a cut. Shear stress \(\tau\) acts along it. When a force \(V\) (N) tries to slide one part past another across an area \(A\) (m²), the average shear stress is \[\tau=\frac{V}{A}.\] A bolt that carries load across one cross-section is in single shear. A bolt between two outer plates has two cut planes and is in double shear, so each plane carries half the force.`,
      },
      {
        title: 'Shear strain and the shear modulus',
        text: String.raw`Shear distorts a square into a parallelogram. The angle change, in radians, is the shear strain \(\gamma\). In the elastic range \(\tau=G\gamma\), with the shear modulus \(G\) from the Hooke’s-law lesson. Steel has \(G\approx77\) GPa, so a 100 MPa shear stress gives a shear strain of \(1.3\times10^{-3}\) rad.`,
      },
      {
        title: 'Bearing stress',
        text: String.raw`The bolt also presses on the wall of the hole. Imagine its rectangular shadow on that wall. The bearing stress is the force divided by the projected area, the hole diameter \(d\) (m) times the plate thickness \(t\) (m): \(\sigma_b=F/(dt)\). It is a contact stress between bolt and plate. A connection can fail by bolt shear, plate bearing or plate tearing near an edge. Each needs its own check, and codes add detailing rules for spacing and edge distance.`,
      },
    ],
    examples: [{
      title: 'A 12 mm bolt carrying 15 kN',
      text: String.raw`The bolt area is \(\pi(6\ \text{mm})^2=113.1\) mm². In single shear \(\tau=15\,000/113.1=132.6\) MPa. In double shear the area is doubled, so \(\tau=66.3\) MPa. On an 8 mm plate, the bearing stress is \(\sigma_b=15\,000/(12\times8)=156\) MPa. The shear strain in the single-shear case is \(132.6/77\,000=1.7\times10^{-3}\) rad.`,
    }],
    questions: [
      {
        prompt: 'A pin in double shear carries a 40 kN force. Its allowable shear stress is 100 MPa. What is the minimum diameter?',
        answer: 'Total shear area needed = 40 000 N / 100 MPa = 400 mm², spread over two planes, so 200 mm² each. d = sqrt(4 × 200 / π) = 15.96 mm. Use at least 16 mm.',
      },
      {
        prompt: 'A glued lap joint overlaps 40 mm by 25 mm. It carries a 5 kN pull. What is the average shear stress in the adhesive?',
        answer: 'Area = 40 × 25 = 1000 mm². τ = 5000 N / 1000 mm² = 5 MPa. Real lap joints peak at the ends, so this average is a lower bound.',
      },
    ],
    takeaways: ['τ = V/A, with the area parallel to the force.', 'Double shear halves the stress per plane.', 'Bearing stress uses the projected area dt.'],
    related: ['torsion-of-circular-shafts'],
    sources: [stressStrain, mit2001Readings, roylance],
  },
  {
    id: 'torsion-of-circular-shafts',
    title: 'Torsion of circular shafts',
    summary: 'Size a shaft for the torque it carries by shear stress and twist.',
    outcome: 'Calculate the maximum shear stress and the angle of twist for a solid or hollow shaft.',
    minutes: 14,
    prerequisites: ['shear-stress-and-connections', 'inertial-and-rotating-loads'],
    intuition: 'Where does a drive shaft feel the most shear? A drive shaft carries power from a motor to a pump. It is twisted by the torque it transmits. The outer surface shears the most. Hollow tubes carry torque well because the middle of a solid shaft does little work.',
    concepts: [
      {
        title: 'The torsion formula',
        text: String.raw`For a straight circular shaft in pure torsion, the shear strain grows in proportion to the distance \(r\) from the centre. In the elastic range, \[\tau=\frac{Tr}{J},\] where \(T\) is the torque in N·m, \(r\) is the radius to the point in m, and \(J\) is the polar second moment of area in m⁴. It weights each small area by the square of its distance from the spin axis. For a solid shaft of diameter \(d\), \(J=\pi d^4/32\). For a hollow shaft with outer and inner diameters \(D\) and \(d\), \(J=\pi(D^4-d^4)/32\). The maximum stress is at the outer surface.`,
      },
      {
        title: 'Angle of twist',
        text: String.raw`The twist between the two ends of a shaft of length \(L\) (m) with shear modulus \(G\) (Pa) is \[\varphi=\frac{TL}{GJ}\] in radians. Strength and stiffness both matter. A shaft may be strong enough yet twist too much, which spoils alignment or sets up torsional vibration. Because \(J\) varies with the fourth power of diameter, a small increase in diameter has a large effect.`,
      },
      {
        title: 'Hollow shafts and limits of the formula',
        text: 'A hollow shaft puts material where the stress is highest, so it carries torque with less mass. The formulas assume a circular section, uniform torque, elastic behaviour and a section far from the ends. Non-circular sections warp and need other methods. A keyway or shoulder concentrates stress, which the fatigue lessons treat.',
      },
    ],
    examples: [{
      title: 'A 40 mm shaft carrying 15 kW',
      text: String.raw`At 1500 rpm, \(\omega=157.1\) rad/s, so \(T=P/\omega=15\,000/157.1=95.5\) N·m. For \(d=0.040\) m, \(J=\pi(0.040)^4/32=2.513\times10^{-7}\) m⁴. The maximum stress is \(\tau=95.5(0.020)/2.513\times10^{-7}=7.6\) MPa. Over \(L=0.8\) m with \(G=77\) GPa, \(\varphi=95.5(0.8)/[(77\times10^9)(2.513\times10^{-7})]=3.95\times10^{-3}\) rad, or 0.23°. A hollow shaft with \(D=40\) mm and \(d=30\) mm has 44% of the solid shaft’s area and 68% of its \(J\). It carries the same torque at 11.1 MPa.`,
    }],
    questions: [
      {
        prompt: 'Doubling the diameter of a solid shaft carrying the same torque changes the maximum shear stress and the angle of twist by what factors?',
        answer: 'J scales with d⁴, so J rises by 16. Stress τ = Tr/J scales as r/J, which is 2/16 = 1/8. The angle of twist scales as 1/J, so it falls to 1/16.',
      },
      {
        prompt: 'The same motor power is delivered at half the shaft speed. How does the torque change?',
        answer: 'T = P/ω, so halving ω doubles the torque. The shear stress and twist both double for the same shaft. Slow shafts need larger sections for the same power.',
      },
      {
        prompt: 'A solid shaft has 7.6 MPa in the example. Does that mean the shaft is safely oversized?',
        answer: 'That stress is low against a yield strength in shear near 150 MPa for steel, so strength is not the concern. The result does not include stress concentrations at keyways, shock loading or fatigue, and twist may limit the design.',
      },
    ],
    takeaways: ['τ = Tr/J and φ = TL/(GJ) for circular shafts.', 'J = πd⁴/32 for a solid shaft.', 'Hollow shafts give more torque capacity per mass.'],
    related: ['combined-stress-and-yield-criteria', 'inertial-and-rotating-loads'],
    sources: [mit2001, mit2001Readings, roylance],
  },
  {
    id: 'combined-stress-and-yield-criteria',
    title: 'Combined stress, Mohr’s circle and yield criteria',
    summary: 'Find the principal stresses at a point and compare a multiaxial state with a uniaxial yield strength.',
    outcome: 'Compute principal stresses and a von Mises stress for a plane-stress point and for a thin-walled vessel.',
    minutes: 18,
    prerequisites: ['torsion-of-circular-shafts', 'yield-hardening-and-necking'],
    lab: 'mohr',
    labPrompt: 'Turn the element anticlockwise to 45°. How far does the round marker turn? Compare the new normal and shear stresses with the starting pair of 80 and 40 MPa. Then choose Turn to principal to remove shear.',
    labModelNote: 'The model is plane stress, with no stress through the thickness, for a linear elastic isotropic material. The circle uses the convention that positive shear on the x face is plotted upwards. Yield criteria compare the stress state with a uniaxial yield strength. They do not model fracture of brittle materials.',
    intuition: 'Can turning a cut remove shear?',
    concepts: [
      {
        title: 'Stress depends on the plane you cut',
        text: String.raw`Imagine turning a cut through the material. A principal plane is a cut with only a perpendicular push or pull. Think of a thin sheet pulled along its edges. Its broad front and back faces are free. In plane stress we ignore stresses acting on planes parallel to those faces. A small element in plane stress has normal stresses \(\sigma_x\) and \(\sigma_y\) and a shear stress \(\tau_{xy}\), all in MPa. Rotating the element anticlockwise by \(\theta\) gives different values on the new faces. One orientation matters most. On its faces the normal stresses reach their largest and smallest values and the shear is zero. These are the principal stresses. \[\sigma_{1,2}=\frac{\sigma_x+\sigma_y}{2}\pm\sqrt{\left(\frac{\sigma_x-\sigma_y}{2}\right)^2+\tau_{xy}^2}.\] The maximum in-plane shear equals the square-root term. Mohr’s circle plots every plane’s \((\sigma,\tau)\) on one circle with this centre and radius.`,
      },
      {
        title: 'How to turn away the shear',
        text: 'Equal shear stresses act on neighbouring faces. Their turning effects cancel, so the piece does not spin. Plot normal stress to the right and positive shear upwards. Turn the element anticlockwise by an angle θ and the marker turns clockwise by twice that angle. At the starting point (80, 40) MPa, measure from the centre at (30, 0). The rise is 40 and the run is 50. Inverse tangent gives the angle from that ratio, arctan(40/50) = 38.7°. Turn the element by half this angle, about 19.3°, to reach zero shear.',
      },
      {
        title: 'Comparing with yield',
        text: String.raw`A tensile test gives yield under a single stress. For a state with several components, the von Mises criterion predicts yield in ductile metals when the equivalent stress reaches the uniaxial yield strength. In plane stress with no third component, \[\sigma_{vm}=\sqrt{\sigma_x^2-\sigma_x\sigma_y+\sigma_y^2+3\tau_{xy}^2}.\] The Tresca criterion is more conservative and uses the largest difference between principal stresses, including zero. Both are for ductile metals. Brittle materials are usually checked against the largest principal tension.`,
      },
      {
        title: 'Thin-walled pressure vessels',
        text: String.raw`A thin-walled cylinder with inside pressure \(p\) (Pa), mean radius \(r\) and wall thickness \(t\) (both in m) has hoop stress \(\sigma_h=pr/t\) around the circumference. If the ends are closed and the wall carries the pressure thrust, the force on a cap, approximately \(p\pi r^2\), balances axial stress over wall area \(2\pi rt\). This gives \(\sigma_a=pr/(2t)\). Open ends or a separate thrust path change the axial stress. The shell model takes hoop and axial stress as principal stresses and neglects radial stress when \(r/t\) is above about ten.`,
      },
    ],
    examples: [
      {
        title: 'The lab starting state',
        text: String.raw`For \(\sigma_x=80\), \(\sigma_y=-20\), \(\tau_{xy}=40\) MPa the centre is \(30\) MPa and the radius is \(\sqrt{50^2+40^2}=64.03\) MPa. Hence \(\sigma_1=94.03\) MPa, \(\sigma_2=-34.03\) MPa and the maximum in-plane shear is 64.03 MPa. The principal direction is \(\tfrac12\arctan(2\cdot40/100)=19.3^\circ\). The von Mises stress is \(\sqrt{6400+1600+400+4800}=114.9\) MPa. Against a 250 MPa yield strength, the factor is 2.2.`,
      },
      {
        title: 'A closed-end water vessel',
        text: String.raw`A thin closed-end cylinder whose wall carries the end thrust has \(p=1.2\) MPa, \(r=0.5\) m and \(t=6\) mm, so \(r/t=83\). The hoop stress is \(1.2(500)/6=100\) MPa and the axial stress is 50 MPa. Then \(\sigma_{vm}=\sqrt{100^2-100(50)+50^2}=86.6\) MPa, giving a factor of 2.9 against 250 MPa yield. Tresca uses the largest difference, 100 MPa, so its factor is 2.5.`,
      },
    ],
    questions: [
      {
        prompt: 'A point has sigma-x = 60 MPa, sigma-y = 0 and tau-xy = 40 MPa. Find the principal stresses and the maximum in-plane shear.',
        answer: 'Centre = 30 MPa. Radius = sqrt(30² + 40²) = 50 MPa. σ1 = 80 MPa, σ2 = −20 MPa, and the maximum in-plane shear is 50 MPa.',
      },
      {
        prompt: 'A thin closed-end cylinder carries the end thrust in its wall. It has p = 0.8 MPa, r = 300 mm and t = 4 mm. Find the hoop stress, axial stress and von Mises stress.',
        answer: 'Hoop: 0.8(300)/4 = 60 MPa. Axial: 30 MPa. von Mises: sqrt(60² − 60(30) + 30²) = sqrt(3600 − 1800 + 900) = 51.96 MPa. Against a 250 MPa yield strength, the factor is 4.8.',
      },
      {
        prompt: 'A part sees pure shear of 100 MPa. For a steel with a yield strength of 250 MPa, does it yield by von Mises, and what pure shear stress causes yield?',
        answer: 'In pure shear σ1 = 100 and σ2 = −100 MPa, so σvm = sqrt(100² + 100² + 100²) = 173 MPa, which is below 250 MPa. Yield occurs at τ = σy/√3 = 144 MPa by von Mises. Tresca predicts yield at σy/2 = 125 MPa, a more conservative result.',
      },
    ],
    takeaways: ['Principal stresses are the extremes of normal stress with zero shear.', 'von Mises compares a multiaxial state with the uniaxial yield strength for ductile metals.', 'In a thin cylinder σh = pr/t. The axial value σa = pr/(2t) assumes closed ends with thrust carried by the wall.'],
    related: ['finite-element-fundamentals'],
    sources: [mit2001Readings, pressureVessels],
  },
];
