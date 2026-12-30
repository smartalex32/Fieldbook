import { growthThreshold, astmE399, astmE466, astmE647, bucklingLecture, effectiveLength, fatigueChapter, fatigueNotes, mit2001, mit2001Readings, mit3032, mit3032Syllabus, mit311, roylance } from './sources.js';

export const beamLessons = [
  {
    id: 'shear-and-moment-diagrams',
    title: 'Shear force and bending moment diagrams',
    summary: 'Draw how internal shear and bending moment vary along a loaded beam.',
    outcome: 'Construct V(x) and M(x) for a simply supported beam and locate the maximum moment.',
    minutes: 14,
    prerequisites: ['equilibrium-and-free-bodies', 'trusses-and-internal-forces', 'slopes-and-areas-in-beam-diagrams'],
    intuition: 'Where will the plank bend hardest? A person stands near one end of a uniform plank supported at both ends. Move the person and the point of greatest bending moment moves too. A graph shows where to check the bending stress.',
    concepts: [
      {
        title: 'Cut the beam and read the cut',
        text: String.raw`Imagine sawing through the beam. Draw the forces and turns that the missing piece used to supply. Cut it at a distance \(x\) (m) from the left end. To keep the left piece in equilibrium, the cut face must supply an internal shear force \(V\) (N, or kN) and an internal bending moment \(M\) (N·m, or kN·m). The shear \(V\) equals the sum of the vertical forces on the left piece, upward positive, so it starts at the left reaction. Positive \(M\) sags the beam, with compression on top and tension on the bottom. Plotting \(V(x)\) and \(M(x)\) gives the shear and moment diagrams.`,
      },
      {
        title: 'The area rules',
        text: String.raw`With a distributed load \(w(x)\) (N/m) pushing downward, the slopes of the diagrams follow from equilibrium. \[\frac{dV}{dx}=-w,\qquad \frac{dM}{dx}=V.\] Between loads a flat shear diagram gives a straight sloping moment. The change in \(M\) between two points is the area under the shear diagram between them. Inside the span, the moment reaches a peak or a trough where \(V\) crosses zero. A point load makes a jump in \(V\), and a point moment makes a jump in \(M\).`,
      },
      {
        title: 'Build a diagram from the left',
        text: 'First find the reactions from overall equilibrium. Then start at the left end with the shear equal to the left reaction and step down at each downward point load. Integrate the shear to get the moment, which starts and ends at zero for a simply supported beam. For a cantilever fixed at the wall, the moment is largest there. Check the final moment against zero before trusting the diagram.',
      },
    ],
    examples: [{
      title: 'The 4 m beam with a 6 kN load',
      text: String.raw`With \(R_A=3.75\) kN and \(R_B=2.25\) kN from the first lesson, \(V=+3.75\) kN for \(0<x<1.5\) m and \(V=-2.25\) kN after the load. The moment rises at 3.75 kN·m per metre to \(M=3.75(1.5)=5.625\) kN·m at the load. It falls at 2.25 kN·m per metre back to zero at \(x=4\) m, since \(5.625-2.25(2.5)=0\). The peak moment is under the load, where \(V\) changes sign. For a 5 m span with a uniform \(w=2\) kN/m, the peak is at the middle with \(M_{max}=wL^2/8=6.25\) kN·m.`,
    }],
    questions: [
      {
        prompt: 'A simply supported 6 m beam carries a uniform load of 3 kN/m over its whole span. Find the maximum shear and the maximum moment.',
        answer: 'Each reaction is wL/2 = 3(6)/2 = 9 kN, so V ranges from +9 kN to −9 kN. The moment peaks at the middle, where V = 0: M = wL²/8 = 3(36)/8 = 13.5 kN·m.',
      },
      {
        prompt: 'A cantilever of length 2 m carries a 3 kN tip load. What is the bending moment at the wall, and is it sagging or hogging?',
        answer: 'The moment at the wall is (3 kN)(2 m) = 6 kN·m. Under the sign convention here it is negative, which is called hogging. The top of the beam is in tension and the bottom in compression. The moment falls to zero at the free end.',
      },
    ],
    takeaways: ['dV/dx = −w and dM/dx = V.', 'Check support ends, concentrated moments and locations where shear changes sign for peak moment.', 'Check that the moment returns to zero at a free or pinned end.'],
    related: ['bending-stress-and-section-shape', 'beam-deflection'],
    sources: [mit2001, mit2001Readings, mit311],
  },
  {
    id: 'bending-stress-and-section-shape',
    title: 'Bending stress and section shape',
    summary: 'Find the stress at the top and bottom of a beam and see why deep, hollow sections work.',
    outcome: 'Use σ = −My/I for a rectangle and compare equal-area sections.',
    minutes: 14,
    prerequisites: ['shear-and-moment-diagrams', 'hookes-law-and-elastic-constants'],
    intuition: 'Why move material into two flanges? A plank laid flat sags under a person. Stand the same plank on its edge and it barely moves. The wood and the load have not changed. Only the shape of the cross-section has.',
    concepts: [
      {
        title: 'Strain varies linearly across the depth',
        text: String.raw`When a beam bends, planes of material stay flat. The top fibres shorten and the bottom ones lengthen, and one plane in between keeps its length. The line where that plane meets a cross-section is the neutral axis. In elastic bending it passes through the centroid of the section. The strain at height \(y\) (m) above it is proportional to \(y\). With \(\sigma=E\varepsilon\), the stress also varies linearly. The bending stress is \[\sigma=-\frac{My}{I},\] with \(M\) in N·m, \(y\) in m and the second moment of area \(I\) in m⁴. The negative sign says a sagging moment compresses the top.`,
      },
      {
        title: 'The second moment of area',
        text: String.raw`\(I\) weights each small patch of area by the square of its distance from the neutral axis. A rectangle of width \(b\) and depth \(h\), bent about its horizontal axis, has \(I=bh^3/12\). The largest stress magnitude is at the surface, a distance \(c\) from the axis, so \(\sigma_{max}=|M|c/I=|M|/S\), where the section modulus is \(S=I/c\). Depth counts through its cube. Doubling \(h\) raises \(I\) eightfold and \(S\) fourfold.`,
      },
      {
        title: 'Efficient shapes and their limits',
        text: 'Material near the neutral axis carries little stress, so beams place their material far from it. An I-beam puts most area in two flanges, a box tube spreads it round the rim, and a solid square wastes the centre. At equal area, the deep shape bends far less. The formula assumes elastic bending of a straight prismatic beam, one with the same cross-section along its length. Thin flanges can buckle locally and thin webs can fail in shear, which section tables and codes check.',
      },
    ],
    examples: [{
      title: 'A 100 mm × 200 mm timber-shaped section',
      text: String.raw`With \(b=100\) mm and \(h=200\) mm, \(I=100(200)^3/12=6.667\times10^7\) mm⁴ and \(S=I/100=6.667\times10^5\) mm³. A moment of 25 kN·m gives \(\sigma_{max}=25\times10^6\ \text{N·mm}/6.667\times10^5\ \text{mm}^3=37.5\) MPa. Lay the member flat, so \(h=100\) and \(b=200\). Then \(I=1.667\times10^7\) mm⁴, \(S=3.333\times10^5\) mm³ and the stress is 75 MPa, twice as large, and its deflection is four times as great.`,
    }],
    questions: [
      {
        prompt: 'A rectangular beam 60 mm wide and 120 mm deep carries a moment of 8 kN·m. Find the maximum bending stress.',
        answer: 'I = 60(120)³/12 = 8.64 × 10⁶ mm⁴. c = 60 mm. σ = Mc/I = (8 × 10⁶ N·mm)(60 mm) / 8.64 × 10⁶ mm⁴ = 55.6 MPa. Tension is at the bottom and compression at the top for a sagging moment.',
      },
      {
        prompt: 'Two beams use the same amount of steel. One is a solid square and the other is a wide-flange I-section. Which gives the lower peak stress for the same moment, and why?',
        answer: 'The I-section. It places its area far from the neutral axis, so its second moment of area and section modulus are much larger. The stress σ = M/S is lower in proportion. In the next lesson’s lab three sections have the same area. The I-beam there has about 29 times the solid square’s second moment of area.',
      },
      {
        prompt: 'A designer rotates a rectangular beam 90° so its long side is horizontal, to fit a ceiling. What happens to stress and stiffness?',
        answer: 'Depth falls and width rises, so I falls by (h/b)². For a 2:1 section, I falls to one quarter and c halves. The peak bending stress doubles, and deflection grows fourfold. Orientation matters as much as size.',
      },
    ],
    takeaways: ['σ = −My/I, with a linear distribution and zero at the neutral axis.', 'For a rectangle I = bh³/12, so depth counts through its cube.', 'Deep hollow shapes carry bending with less material.'],
    related: ['beam-deflection', 'column-buckling'],
    sources: [mit2001, mit2001Readings, mit311],
  },
  {
    id: 'beam-deflection',
    title: 'Beam deflection and stiffness',
    summary: 'Predict the sag of common beams and see how span, section and material change it.',
    outcome: 'Calculate the deflection of a simply supported or cantilever beam from a standard formula and compare a stiffness limit.',
    minutes: 16,
    prerequisites: ['bending-stress-and-section-shape'],
    lab: 'beam',
    labOptions: { kind: 'ss-point', section: 'wide', material: 'steel' },
    labPrompt: 'Halve the span from 4 to 2 m with the central load unchanged. By what factor does the sag fall? Compare the solid curve with the dashed starting curve.',
    labModelNote: 'The beam is elastic, straight and prismatic, loads act vertically, and deflections are small. Shear deformation is neglected, so short deep beams deflect more than shown. The sections have equal area, 0.0029 m². The lab does not check local buckling, shear, fatigue or the support details.',
    intuition: 'Can a beam stay strong but sag too far?',
    concepts: [
      {
        title: 'Moment makes curvature',
        text: String.raw`Curvature tells how quickly the slope turns as you move along the beam. It equals the moment divided by the bending stiffness. \[EI\,\frac{d^2w}{dx^2}=-M(x),\] where \(w\) (m) is the downward-positive deflection, \(x\) is position in m, \(M\) is sagging-positive moment in N·m, \(E\) is Young’s modulus in Pa and \(I\) is the second moment of area in m⁴. Their product \(EI\) (N·m²) is the flexural rigidity. Integrating twice, with the support conditions, gives \(w(x)\). Deflection is proportional to load and inversely proportional to \(EI\) in the elastic range.`,
      },
      {
        title: 'Standard cases',
        text: String.raw`Tables list the results for common cases. For a beam of length \(L\) (m), a simply supported beam with a central point load \(P\) deflects \(PL^3/(48EI)\) at mid-span. With uniform intensity \(q\) (N/m), the mid-span deflection is \(5qL^4/(384EI)\). A cantilever with a tip load deflects \(PL^3/(3EI)\) at the tip, and with a uniform load \(qL^4/(8EI)\). Span enters through its cube or fourth power, so doubling the span multiplies the sag of a centrally loaded beam by 8. Because the response is linear, the deflections from separate loads simply add. This is called superposition.`,
      },
      {
        title: 'Serviceability limits',
        text: 'Beams can be strong enough and still sag too much. Floors crack plaster, shafts misalign gears and machine tables lose accuracy. Limits are therefore stated as a fraction of span, such as span/360 for some floor members, or as an absolute value. The governing standard or the machine specification sets the limit. This course uses span/360 as an illustration. Stiffness depends on E and I. A stronger alloy with the same E sags just as much.',
      },
    ],
    examples: [{
      title: 'A central load on a 4 m span',
      text: String.raw`Take \(P=10\) kN, \(L=4\) m, \(E=200\) GPa and \(I=2\times10^{-5}\) m⁴. Then \(M_{max}=PL/4=10\) kN·m and \(w_{max}=PL^3/(48EI)=10\,000(64)/[48(200\times10^9)(2\times10^{-5})]=3.33\) mm, which is span/1200. With aluminium at \(E=69\) GPa the same section deflects \(3.33(200/69)=9.66\) mm, span/414. The bending stress is unchanged because it depends only on \(M\) and the section.`,
    }],
    questions: [
      {
        prompt: 'A steel cantilever 1.5 m long carries a 2 kN tip load. Its I is 8 × 10⁻⁶ m⁴ and E = 200 GPa. What is the tip deflection?',
        answer: 'δ = PL³/(3EI) = 2000(1.5)³ / [3(200 × 10⁹)(8 × 10⁻⁶)] = 6750 / 4.8 × 10⁶ = 1.41 × 10⁻³ m = 1.4 mm.',
      },
      {
        prompt: 'A simply supported beam with a central load is replaced by one twice as long, with the same section and load. How do the maximum moment and deflection change?',
        answer: 'M = PL/4 doubles. Deflection scales with L³, so it rises by 2³ = 8. Stiffness limits tend to govern longer spans.',
      },
      {
        prompt: 'Changing a beam from steel to aluminium of equal geometry changes which of these: bending stress, deflection, or both?',
        answer: 'Only deflection. The bending stress M c/I depends on the loads and section, so it stays the same. The deflection scales as 1/E and rises about 2.9 times. Strength of the material still matters for whether that stress is acceptable.',
      },
    ],
    takeaways: ['EI w″ = −M for downward-positive deflection. Doubling span raises central deflection eightfold.', 'Stress depends on the section and moment. Deflection also depends on E.', 'Serviceability limits are set by the governing standard.'],
    related: ['column-buckling', 'hoist-beam-design-review'],
    sources: [mit2001, mit2001Readings, mit311],
  },
  {
    id: 'column-buckling',
    title: 'Column buckling',
    summary: 'Find the load at which a slender strut bows sideways, and compare it with crushing.',
    outcome: 'Compute Euler’s critical load for a column and decide whether buckling or yielding governs.',
    minutes: 14,
    prerequisites: ['beam-deflection'],
    intuition: 'Why does a long ruler bow when pushed end to end? Press down on the ends of a ruler. For a while it stays straight. Then it suddenly bows to the side and cannot carry more. The ruler’s material was nowhere near crushing. The geometry became unstable.',
    lab: 'buckling',
    labPrompt: 'Double the pinned length from 3 to 6 m. Which line now sits lower at the marker? Then fix both ends and compare the shape.',
    labModelNote: 'Use a straight steel tube with an elastic modulus of 200 GPa and a second moment of area of 2.866 million mm⁴. Ignore residual stress and inelastic buckling.',
    concepts: [
      {
        title: 'Failure by instability',
        text: 'A short, stocky steel column can yield in compression. A slender one fails earlier, by buckling. At the critical load the column is on a knife edge. It can stay straight, and a small sideways nudge grows into a large bow. The failure is sudden and can happen well below the yield stress. Buckling is a stability limit, a property of the member’s length, section and end supports.',
      },
      {
        title: 'Euler’s critical load',
        text: String.raw`Effective length is the length of a pinned column with the same elastic buckling load. For an ideal elastic column, the critical load is \[P_{cr}=\frac{\pi^2EI}{(KL)^2},\] with \(E\) in Pa, \(I\) in m⁴ for the weaker bending axis, length \(L\) in m and effective-length factor \(K\) (dimensionless). \(K=1\) for pinned ends, 0.5 for both fixed, about 0.7 for fixed and pinned and 2 for a cantilever column. Dividing by the area, \(\sigma_{cr}=\pi^2E/(KL/r)^2\), where \(r=\sqrt{I/A}\) is the radius of gyration and \(KL/r\) is the slenderness ratio.`,
      },
      {
        title: 'Which limit governs',
        text: String.raw`Compare \(P_{cr}\) with the yield load \(\sigma_yA\). If \(\sigma_{cr}\) is above \(\sigma_y\), Euler’s formula does not apply, because the material would yield first. Real columns have initial crookedness and residual stress, so their capacity lies below both limits near the transition. Codes use design curves that blend them. Euler is a good guide only for slender columns. The load must also be checked in the other bending direction.`,
      },
    ],
    examples: [{
      title: 'A hollow steel strut, two lengths',
      text: String.raw`A 100 mm square tube with 5 mm walls has \(I=2.866\times10^{-6}\) m⁴, \(A=1.9\times10^{-3}\) m² and \(r=38.8\) mm. At \(L=3\) m, pinned, the slenderness is 77.2 and \(P_{cr}=\pi^2(200\times10^9)(2.866\times10^{-6})/3^2=629\) kN. With an assumed yield stress of 250 MPa the yield load is \(250(1.9\times10^{-3})\times10^3=475\) kN, so yield governs. At \(L=6\) m, \(P_{cr}=157\) kN, well below the yield load, so buckling governs. Fixing one end and leaving the other free at 3 m has \(K=2\), the same 157 kN.`,
    }],
    questions: [
      {
        prompt: 'A pinned column has a critical load of 200 kN. If both ends are made fixed instead, with all else equal, what is the new Euler load?',
        answer: 'K falls from 1 to 0.5, so the denominator (KL)² drops by 4. P_cr rises to 4 × 200 = 800 kN. Better end restraint raises buckling capacity sharply.',
      },
      {
        prompt: 'A pinned steel column has slenderness KL/r = 120 with E = 200 GPa. Find the Euler stress and whether it is below a yield strength of 250 MPa.',
        answer: 'σcr = π²E/(KL/r)² = 9.87(200 000 MPa)/14 400 = 137 MPa. It is below 250 MPa, so buckling governs and the column cannot reach yield.',
      },
      {
        prompt: 'A designer raises a slender column’s steel from 250 MPa to 450 MPa yield strength. Does Euler’s buckling load rise?',
        answer: 'No. Euler’s load depends on E, I and the effective length. All these steels have the same stiffness E. Only columns short enough to fail by yielding gain from a stronger alloy.',
      },
    ],
    takeaways: ['Pcr = π²EI/(KL)² for an ideal elastic column.', 'Use K = 1, 0.5, 0.7 or 2 for common end conditions.', 'Compare Euler’s stress with yield to decide which limit governs.'],
    related: ['hoist-beam-design-review', 'finite-element-fundamentals'],
    sources: [bucklingLecture, effectiveLength, roylance],
  },
];

export const failureLessons = [
  {
    id: 'stress-concentration-and-fracture',
    title: 'Stress concentration and brittle fracture',
    summary: 'See why holes and cracks raise local stress and compute the crack size that causes sudden fracture.',
    outcome: 'Use K = Yσ√(πa) and the fracture toughness to find a critical crack length.',
    minutes: 15,
    prerequisites: ['tensile-test-and-stress-strain-curve', 'normal-stress-and-strain'],
    lab: 'fracture',
    labOptions: { material: 'al6061' },
    labPrompt: 'Double the edge crack from 5 to 10 mm at 150 MPa. Does the tip intensity double? Compare it with the fracture toughness of 30 MPa√m.',
    labModelNote: 'This is linear elastic fracture mechanics for a single through-crack in a wide plate under tension, with an edge crack factor of 1.12. It applies when the plastic zone at the crack tip is small. In a narrow plate the factor Y rises as the crack grows, so failure comes sooner. Fracture toughness values are rounded and depend on thickness, temperature and orientation, so they are illustrations, not design values.',
    intuition: 'Does a tiny crack matter at a modest load?',
    concepts: [
      {
        title: 'Notches raise local stress',
        text: String.raw`Stress piles up near a hole, notch or sharp corner. The stress concentration factor is \(K_t=\sigma_{max}/\sigma_{nom}\), the peak local stress divided by the nominal stress without the feature, dimensionless. A small circular hole in a wide plate in tension has \(K_t=3\). A sharper notch gives more. The peak is local, so it can start a crack long before the average stress is high, especially in brittle materials and under repeated load. Smooth fillets and generous radii reduce \(K_t\).`,
      },
      {
        title: 'A crack concentrates stress',
        text: String.raw`Measure an edge crack from the free edge to its tip. In the elastic model, the stress at the tip of a perfectly sharp crack grows without limit. A peak stress value can no longer describe the danger, so fracture mechanics uses the stress intensity factor \[K_I=Y\sigma\sqrt{\pi a},\] with the remote stress \(\sigma\) in MPa, crack length \(a\) in m (half-length for a central crack) and a geometry factor \(Y\) near 1 to 1.12 (dimensionless). The unit is MPa√m. The subscript I stands for mode I, where tension pulls the crack faces apart.`,
      },
      {
        title: 'Fracture toughness and critical crack length',
        text: String.raw`A material resists fracture up to a critical value \(K_{Ic}\), the fracture toughness. It is measured on specimens thick enough that the material cannot thin at the crack tip, a condition called plane strain, by a test such as ASTM E399. Fracture happens when \(K_I\ge K_{Ic}\), so a crack of length \[a_c=\frac{1}{\pi}\left(\frac{K_{Ic}}{Y\sigma}\right)^2\] is critical at stress \(\sigma\). Tough alloys tolerate long cracks. Glass and ceramics, with \(K_{Ic}\) of order 1–5 MPa√m, fail from flaws a fraction of a millimetre long. Some steels become brittle when cold, so one fracture toughness value does not cover every temperature.`,
      },
    ],
    examples: [{
      title: 'Two plates at different stresses',
      text: String.raw`A plate carries \(\sigma=150\) MPa with an edge crack, \(Y=1.12\). For 6061-T6 with \(K_{Ic}\approx30\) MPa√m, \(a_c=\frac{1}{\pi}\left(\frac{30}{1.12(150)}\right)^2=10.2\) mm. For soda-lime glass at 40 MPa with \(K_{Ic}\approx0.75\), \(a_c=\frac{1}{\pi}\left(\frac{0.75}{1.12(40)}\right)^2=0.089\) mm, a scratch you can barely see. A 5 mm crack in the aluminium gives \(K_I=1.12(150)\sqrt{\pi(0.005)}=21.1\) MPa√m, 70% of the fracture toughness.`,
    }],
    questions: [
      {
        prompt: 'A wide steel plate has a fracture toughness of 50 MPa√m, carries 200 MPa and has an edge crack with Y = 1.12. What is its critical crack length?',
        answer: String.raw`\(a_c = (1/\pi)(K_{Ic}/(Y\sigma))^2\) = (1/π)(50/(1.12 × 200))² = (1/π)(0.2232)² = 0.0159 m = 15.9 mm.`,
      },
      {
        prompt: 'An alumina part has a 2 mm flaw, a fracture toughness of 4 MPa√m and Y = 1.12. What stress causes fracture?',
        answer: String.raw`\(\sigma = K_{Ic}/(Y\sqrt{\pi a})\) = 4 / (1.12 √(π × 0.002)) = 4 / (1.12 × 0.0793) = 45 MPa. A flaw this large would cut the part’s strength to a fraction of its nominal value.`,
      },
      {
        prompt: 'Why can a ductile steel with a low yield strength still fracture suddenly at a low temperature?',
        answer: 'The fracture toughness of some steels falls sharply when cold. The critical crack length then shrinks, and a flaw that was safe at room temperature can run unstably. Yield strength and fracture toughness are separate properties.',
      },
    ],
    takeaways: ['Kt = σmax/σnom for notches. Cracks need K instead.', 'Fracture occurs when K = Yσ√(πa) reaches KIc.', 'The critical crack length falls with the square of stress.'],
    related: ['fatigue-life-and-sn-curves', 'ceramics-and-glasses'],
    sources: [astmE399, mit3032, roylance],
  },
  {
    id: 'fatigue-life-and-sn-curves',
    title: 'Fatigue life and S–N curves',
    summary: 'Predict how many load cycles a part survives at a given stress amplitude.',
    outcome: 'Read an S–N curve, correct for mean stress and a notch, and sum damage with Miner’s rule.',
    minutes: 16,
    prerequisites: ['stress-concentration-and-fracture', 'impact-and-vibration'],
    lab: 'fatigue',
    labOptions: { material: 'steel' },
    labPrompt: 'Start with structural steel at 150 MPa and zero mean stress. Raise the fatigue notch factor from 1 to 1.5. The corrected amplitude rises to 225 MPa, below the 250 MPa proof-stress screen, and gives a finite life. Lower the nominal amplitude to 100 MPa to return below the steel knee. Reset the notch factor to 1, switch to aluminium and find the finite-life marker beyond 10⁸ cycles.',
    labModelNote: 'The synthetic reference curves represent plain specimens at room temperature. The lab applies the Goodman mean-stress correction for constant-amplitude loading. It withholds life estimates when the mean plus the fatigue-adjusted amplitude reaches the preset proof stress. The proof threshold is a screen. Actual notch yielding requires its own local stress or strain check.',
    intuition: 'Why can a paper clip snap after many bends?',
    concepts: [
      {
        title: 'Cycles, amplitude and the S–N curve',
        text: String.raw`Repeated stress can break a part below its static strength. In a cycle the stress ranges between a maximum and a minimum. The range is the full gap. Amplitude is half that gap. The amplitude is \(\sigma_a=(\sigma_{max}-\sigma_{min})/2\) and the mean is \(\sigma_m=(\sigma_{max}+\sigma_{min})/2\), both in MPa. An S–N curve plots amplitude \(S\) against the number of cycles to failure \(N\) on logarithmic axes. ASTM E466 covers force-controlled, constant-amplitude tests in the predominantly elastic regime. Over the finite-life range, a power law called Basquin’s relation fits it, \(\sigma_a=\sigma_f\,N^{b}\), where \(\sigma_f\) is a fitted stress scale in MPa and \(b\) is a negative dimensionless exponent.`,
      },
      {
        title: 'Endurance limit',
        text: String.raw`Some steels show a plateau in constant-amplitude tests over the observed range. Below that amplitude, called the endurance limit, they did not fail in testing. The synthetic steel curve adopts such a plateau and calls its start the knee. Synthetic aluminium keeps declining, so compare its amplitude at a stated life such as \(10^8\) cycles.`,
      },
      {
        title: 'Mean stress and notches',
        text: String.raw`A tensile mean stress shortens life. A fully reversed cycle swings equally either side of zero. The Goodman line converts a cycle with a mean stress into the fully reversed amplitude that does the same damage. \[\sigma_{ar}=\frac{\sigma_a}{1-\sigma_m/\sigma_u}.\] Here \(\sigma_{ar}\) is the equivalent amplitude and \(\sigma_u\) is ultimate tensile strength, both in MPa. The dimensionless fatigue notch factor \(K_f\) multiplies the nominal amplitude for the fatigue calculation. To assess local yielding, use a separate stress or strain check based on the geometry and load. Welds, holes and threads often govern the life of a structure.`,
      },
      {
        title: 'Variable loading and Miner’s rule',
        text: String.raw`Real parts see several load levels. Miner’s rule assigns each level a damage fraction \(n_i/N_i\), cycles applied over cycles to failure at that level, and predicts failure when the sum reaches one. \[D=\sum \frac{n_i}{N_i}.\] It ignores load order and gives a modelled damage index. The case study applies this kind of simplification only to interpret a synthetic screen.`,
      },
    ],
    examples: [{
      title: 'Plain steel and a Miner sum',
      text: String.raw`In the lab model, steel passes through \(0.9\sigma_u=405\) MPa at \(10^3\) cycles and levels at \(0.4\sigma_u=180\) MPa from \(10^6\) cycles. A fully reversed 200 MPa amplitude gives \(N=10^3(200/405)^{1/b}\) with \(b=\log_{10}(180/405)/3=-0.117\), about \(4.1\times10^5\) cycles. A part that sees \(3\times10^5\) cycles at a life of \(10^6\) and \(5\times10^4\) cycles at a life of \(2\times10^5\) has \(D=0.30+0.25=0.55\), below one.`,
    }],
    questions: [
      {
        prompt: 'In the model, steel has σu = 450 MPa and a Goodman mean stress of 100 MPa with amplitude 100 MPa. What is the equivalent fully reversed amplitude?',
        answer: 'σar = σa / (1 − σm/σu) = 100 / (1 − 100/450) = 100 / 0.778 = 128.6 MPa. The mean stress makes the loading as damaging as a 128.6 MPa fully reversed cycle.',
      },
      {
        prompt: 'In an illustrative elastic fatigue screen, a notch with fatigue factor 2.5 sits where the nominal amplitude is 40 MPa and the mean is 43 MPa in the 450 MPa steel. Does it stay below the endurance limit of 180 MPa?',
        answer: 'Fatigue-adjusted amplitude = 2.5 × 40 = 100 MPa. σar = 100/(1 − 43/450) = 110.6 MPa, below the synthetic steel knee of 180 MPa.',
      },
      {
        prompt: 'The synthetic steel survives 1000 fully reversed cycles at a stress amplitude of 200 MPa. What does the S–N model predict for continued cycling?',
        answer: 'The 200 MPa amplitude is below the 250 MPa proof stress but above the 180 MPa knee. The fit gives a finite life of about 4.1 × 10⁵ cycles, so 1000 cycles are only a small part of that estimate.',
      },
    ],
    takeaways: ['An S–N curve plots stress amplitude against cycles to failure.', 'Tensile mean stress and notches raise the corrected amplitude. The synthetic aluminium curve has no plateau.', 'Miner’s rule sums n/N and fails at 1, as a rough guide.'],
    related: ['crack-growth-and-damage-tolerance', 'hoist-beam-design-review'],
    sources: [fatigueNotes, astmE466, fatigueChapter],
  },
  {
    id: 'crack-growth-and-damage-tolerance',
    title: 'Fatigue crack growth and damage tolerance',
    summary: 'Estimate how long a known crack takes to grow to critical size, and identify the evidence an inspection decision would require.',
    outcome: 'Integrate the Paris law to find cycles to grow from an initial to a critical crack length.',
    minutes: 13,
    prerequisites: ['fatigue-life-and-sn-curves'],
    lab: 'fracture',
    labOptions: { material: 'steel', mode: 'growth' },
    labPrompt: 'Raise the stress range from 100 to 150 MPa. Which end mark stops growth now? Advance to the last cycle and compare the length with the starting millimetre.',
    labModelNote: 'This synthetic steel example uses the steady-growth Paris law with C = 6.9 × 10⁻¹² (m/cycle)/(MPa√m)³ and dimensionless m = 3. The lab withholds life estimates for an initial ΔK below 3 MPa√m. This teaching cutoff uses the threshold reported for IH04/20 railway axles at R = 0. Other steels and stress ratios can give different thresholds. The model omits load-order effects and near-fracture acceleration. The lab stops at the smaller of the critical crack length and its 50 mm model limit.',
    intuition: 'When could a crack reach a worrying length?',
    concepts: [
      {
        title: 'Cracks grow a little each cycle',
        text: String.raw`The stress-life method treats a part as intact until it breaks. Real structures contain flaws, so damage-tolerant design assumes a small crack and asks how long it takes to grow. In the steady range the growth per cycle follows the Paris law. \[\frac{da}{dN}=C(\Delta K)^m,\qquad \Delta K=Y\Delta\sigma\sqrt{\pi a}.\] \(\Delta K\) is the range of stress intensity in MPa√m, \(\Delta\sigma\) the stress range in MPa, and \(C\) and \(m\) are the fitted coefficient and the dimensionless exponent. With growth in metres per cycle, \(C\) has units of \((\mathrm{m}/\text{cycle})/(\mathrm{MPa}\sqrt{\mathrm{m}})^m\). The fitted parameters can depend on material, environment and stress ratio. Growth accelerates because \(\Delta K\) rises with \(a\).`,
      },
      {
        title: 'Cycles to grow from a0 to ac',
        text: String.raw`For constant \(\Delta\sigma\) and \(m\ne2\), count the cycles needed for each small increase in length. Adding these counts by integration gives the cycles to grow from \(a_0\) to \(a_f\), both in metres. \[N=\frac{a_f^{1-m/2}-a_0^{1-m/2}}{C\,(1-m/2)\,(Y\Delta\sigma\sqrt\pi)^m}.\] The final length \(a_f\) in the worked example is the critical length for the peak stress, from the fracture lesson. The lab also caps the stopping length at 50 mm. With the start and end lengths held fixed, doubling \(\Delta\sigma\) cuts the life by \(2^m\), eightfold for \(m=3\). Most of the life is spent while the crack is small, so detecting small cracks buys the most.`,
      },
      {
        title: 'Inspection intervals',
        text: 'An inspection method has a range of crack sizes it can detect with demonstrated reliability. Connecting that range to a possible failure requires measured crack-growth data, a credible service stress history, environmental effects and the governing inspection criteria. The synthetic calculation here illustrates the link between detectability and growth time.',
      },
    ],
    examples: [{
      title: 'A steel plate with a 1 mm edge crack',
      text: String.raw`Take \(\Delta\sigma=150\) MPa with \(R=\sigma_{min}/\sigma_{max}=0\), so the peak stress equals the range. Use \(Y=1.12\), \(K_{Ic}=50\) MPa√m, \(C=6.9\times10^{-12}\), \(m=3\) and \(a_0=1\) mm. The critical length is \(a_c=\frac1\pi\left(\frac{50}{1.12(150)}\right)^2=28.2\) mm. Then \((Y\Delta\sigma\sqrt\pi)^3=(297.8)^3=2.64\times10^7\) and \(N=(0.0282^{-0.5}-0.001^{-0.5})/[6.9\times10^{-12}(-0.5)(2.64\times10^7)]=(5.96-31.6)/(-9.11\times10^{-5})=2.8\times10^5\) cycles. The computed life is a synthetic model output for those assumptions.`,
    }],
    questions: [
      {
        prompt: 'In the example the stress range falls to 100 MPa. Keep the same starting and final crack lengths. Estimate the new life.',
        answer: 'With m = 3 and fixed crack lengths, life rises by (150/100)³ ≈ 3.4, giving about 9.5 × 10⁵ cycles. The lab gives about 1.01 × 10⁶ cycles because at 100 MPa it grows the crack to 50 mm instead of holding the stopping length at 28.2 mm.',
      },
      {
        prompt: 'In the example, at about what crack length has half of the 2.8 × 10⁵ cycles been used, and why is it so short?',
        answer: 'Half the life gives a^−0.5 = (31.6 + 5.96)/2 = 18.8, so a = 2.8 mm. Growth per cycle rises with ΔK, and ΔK rises with the square root of the crack length. A small crack grows slowly, so most cycles are used while it is small. Finding a small crack leaves more time to act. Detection alone does not slow growth.',
      },
    ],
    takeaways: ['The Paris law relates steady crack growth per cycle to the stress-intensity range raised to the dimensionless exponent m.', 'At fixed starting and stopping lengths, lowering the stress range increases the predicted growth life.', 'Inspection decisions require measured growth data, service load histories and demonstrated detection capability.'],
    related: ['creep-and-relaxation', 'verification-and-validation-of-structures'],
    sources: [fatigueChapter, astmE647, growthThreshold],
  },
  {
    id: 'creep-and-relaxation',
    title: 'Creep and stress relaxation',
    summary: 'Explain slow deformation under steady load at high temperature, and estimate life with the Larson–Miller parameter.',
    outcome: 'Identify when creep matters, describe its three stages and use a time–temperature trade-off.',
    minutes: 12,
    prerequisites: ['yield-hardening-and-necking'],
    intuition: 'Why does a hot pipe sag slowly? A lead roof sheet, a plastic shelf and a turbine blade all slowly lengthen under steady load. Nothing is overloaded. The load simply stays on, and at high enough temperature the material flows.',
    concepts: [
      {
        title: 'What creep is',
        text: String.raw`Creep is slow permanent deformation under constant stress. It matters at high homologous temperature, the temperature divided by the melting temperature in kelvin, above about 0.4 for metals. Lead creeps at room temperature. Steel needs several hundred degrees. Polymers creep near room temperature, since their softening temperatures are low. Creep strain keeps rising until the part stretches too far or ruptures.`,
      },
      {
        title: 'Three stages of creep',
        text: 'After an immediate elastic stretch, a constant-load creep curve has a primary stage where the rate falls, a long secondary stage with a nearly steady rate, and a tertiary stage where the rate accelerates to rupture. Designers often limit the secondary-stage rate or the time to a strain such as 1%.',
      },
      {
        title: 'Stress relaxation',
        text: 'Now keep the stretch fixed. Stress falls with time as the material flows. This is stress relaxation. A bolt tightened at high temperature loses preload as its elastic strain converts into creep strain, and a gasket seal can fall below its sealing stress.',
      },
      {
        title: 'Time–temperature trade-off',
        text: String.raw`Creep rupture life shortens sharply with temperature and stress. The Larson–Miller parameter combines them as \(P=T(C+\log_{10}t_r)\), with absolute temperature \(T\) in kelvin, rupture time \(t_r\) in hours and a constant \(C\), often taken near 20 as a first estimate. Data at one stress then fall on one value of \(P\), so a short test at high temperature predicts a long life at a lower temperature. The assumed \(C\) and the extrapolation both carry uncertainty.`,
      },
    ],
    examples: [{
      title: 'Extrapolating a rupture test',
      text: String.raw`A specimen ruptures at 800 K after 1000 h under a given stress, so \(P=800(20+3)=18\,400\). The same stress at 750 K needs \(20+\log_{10}t_r=18\,400/750=24.53\), so \(t_r=10^{4.53}=3.4\times10^4\) h. The fitted model gives a 34-fold life ratio for this synthetic 50 K difference at unchanged stress.`,
    }],
    questions: [
      {
        prompt: 'Lead melts near 600 K and iron near 1810 K. At roughly what temperature in kelvin does creep become a concern for each, using the 0.4 rule?',
        answer: 'Lead: 0.4 × 600 = 240 K, below room temperature, so lead creeps at ordinary temperatures. Iron and most steels: 0.4 × 1810 = 724 K, about 450 °C. The rule is a rough guide, and alloying can raise the threshold.',
      },
      {
        prompt: 'A bolt in a hot flange is tightened to 40 kN. After a year the preload is 28 kN, with no leak. What process explains the drop?',
        answer: 'Stress relaxation. The total strain between the flange faces is fixed, and creep converts some elastic strain into permanent strain, so the bolt force falls. The example shows a loss of clamping force. Assessing its significance would require a measured temperature and load history and an application-specific minimum preload.',
      },
    ],
    takeaways: ['Creep matters above about 0.4 of the melting temperature in kelvin.', 'Primary, secondary and tertiary stages end in rupture.', 'The Larson–Miller parameter trades temperature against time.'],
    related: ['polymers-and-viscoelasticity', 'thermal-expansion-and-stress'],
    sources: [mit3032, mit3032Syllabus],
  },
];
