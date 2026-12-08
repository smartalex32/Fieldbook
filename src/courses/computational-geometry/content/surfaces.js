import { practice, reading } from './lessons.js';
import { refs } from './sources.js';

export const fields = [
  reading({
    id: 'field-introduction', title: 'Trace a curve or locate a contour',
    summary: 'Choose between editable parameters and a field evaluated at positions.',
    outcome: 'Explain why an editable curve and a sampled field suit different tasks.',
    prerequisites: ['parametric-and-implicit'],
    ideas: [
      ['A designer moves handles', 'A designer shaping a bracket can move control points and regenerate a smooth curve. A parameter moves along that curve as a slider moves through a range. The generated points describe the shape for a viewer or a tool path.'],
      ['A scientist measures on a grid', 'A field associates a value with each position. A contour joins positions with one chosen field value. A measured grid only provides samples, so the contour between samples depends on an interpolation rule.'],
      ['A conversion introduces decisions', 'Sampling a smooth curve chooses how many pieces approximate it. Extracting a contour from a field chooses connections between crossings. Record resolution and how ambiguous or exactly equal samples are handled.'],
    ],
    sources: [refs.cad, refs.contour, refs.cubes],
  }),
  practice({
    id: 'bezier-splines-and-nurbs', title: 'Shape a CAD curve',
    intuition: 'Move a control point on a bracket drawing and the curve changes. Compare a rule that changes the whole curve with one that changes only the part near that point.',
    summary: 'Evaluate Bézier curves and interpret B-spline knots and rational weights.',
    outcome: 'Predict how controls, knots and weights affect the shape of a parametric curve.',
    minutes: 20, prerequisites: ['field-introduction', 'area-volume-barycentrics'],
    figure: 'Interpolate the control polygon in stages',
    ideas: [
      ['Interpolate the control polygon in stages', 'A Bézier curve uses a sequence of control points. For a parameter $t$ in [0, 1], the de Casteljau algorithm replaces each adjacent pair $A,B$ by $(1-t)A+tB$ and repeats until one point remains. This point is in the convex hull of the controls. The curve passes through its first and last controls. Intermediate controls influence its shape and are generally off the curve.'],
      ['Knots govern local influence', 'A **B-spline** builds a curve from polynomial pieces. A sorted list of parameter breakpoints is called the **knot vector**. Each basis function contributes only over its own range of that list. The curve is a weighted sum of its control points where the basis values at the chosen parameter give the weights. An edit to a control point affects only its basis function’s support. Repeating a knot can reduce smoothness across that parameter.'],
      ['Rational weights express conics', 'A non-uniform rational B-spline (NURBS) multiplies each basis value by its control weight, then divides the weighted point sum by the sum of those weights. Positive weights keep the denominator positive on a valid active span and allow exact representations of conics in mathematical arithmetic. When consuming computer-aided design (CAD) data, preserve trims, patch seams and units alongside the smooth representation. Tessellate for rendering using a separate approximation criterion.'],
    ],
    example: ['Evaluate a quadratic rounding profile', 'Use controls (0,0), (2,2), (4,0) m. At $t=0.5$, the first-stage points are (1,1) and (3,1) m. Their midpoint gives (2,1) m. The middle control is (2,2) m, a metre above the evaluated curve point.'],
    exercises: [
      ['Evaluate the same profile at t = 0.25.', 'The first-stage points are (0.5, 0.5) and (2.5, 1.5) m. Move one quarter of the displacement between them to reach (1, 0.75) m.'],
      ['A long B-spline path needs an edit in one short region. What property helps hold other regions fixed?', 'A control point’s basis function has local support. Outside its active parameter spans that basis value is zero, so changing its control point leaves the curve there unchanged.'],
    ],
    sources: [refs.cad],
  }),
  practice({
    id: 'implicit-fields-and-distance', title: 'Measure from a level set',
    intuition: 'Two formulas can agree about where a circle ends. One may give a distance in metres while the other only shows which side a point lies on.',
    summary: 'Distinguish an implicit zero set from signed distance and interpret field composition.',
    outcome: 'Read a geometric sign and identify when the field magnitude represents distance.',
    minutes: 16, prerequisites: ['bezier-splines-and-nurbs', 'projection-and-closest-points'],
    lab: 'field', labOptions: { initialField: 'circle' },
    labPrompt: 'Start at level 0 m, then set Level to 0.5 m. Compare the analytic radius and the sampled contour.',
    ideas: [
      ['A level set locates a boundary', 'A scalar field $f(P)$ assigns one number to each position $P$. An implicit surface is a level set, the points satisfying $f(P)=k$ for a fixed value $k$ in the field’s units. For a distance field use negative values inside and positive outside, so the boundary is $k=0$. Scaling any such field by a positive factor preserves its sign and zero set while changing nonzero magnitudes.'],
      ['A signed distance assigns metres', 'A signed distance field (SDF) takes the distance to the boundary and gives it an inside or outside sign. The circle SDF is $φ(P)=\\lVert P-C\\rVert-r$ in m. Its level $k$ is a circle of radius $r+k$ when $r+k>0$. The function $\\lVert P-C\\rVert^2-r^2$ gives the same zero set with units m² and a different distance interpretation.'],
      ['A composite sign can be more reliable than its magnitude', 'Under the negative-inside convention, the minimum of two signed fields marks their union’s inside and the maximum marks their intersection’s inside. Subtraction can be expressed as intersection with the negated field of the second shape. These combinations may fail to be true signed distance in overlapping regions and can retain zero seams in degenerate cases. Verify the relevant zero set and metric error before using a composed field as clearance.'],
    ],
    example: ['Two ways to describe a circle', 'A unit circle has a signed distance of +1 m at (2,0) m. Its squared implicit expression is $2^2-1^2=3$ m². The sign agrees and the magnitudes describe different quantities.'],
    exercises: [
      ['A circle of radius 1.8 m is sampled using its exact SDF. What contour does level −0.3 m describe?', 'The level radius is $1.8-0.3=1.5$ m. The negative level lies inside the original circle.'],
      ['At a sample, two negative-inside fields read −0.2 and +0.4 m. How does their union classify the sample?', 'The union uses the minimum, which is negative, so the point is inside.'],
      ['At a sample, two negative-inside fields read −0.2 and +0.4 m. How does their intersection classify the sample?', 'The intersection uses the maximum, which is positive, so the point is outside. The composite value needs separate verification before treating its magnitude as a distance.'],
    ],
    sources: [refs.representation, refs.cad, refs.contour],
  }),
  practice({
    id: 'marching-squares-and-cubes', title: 'Extract a boundary from samples',
    intuition: 'One reading is below a threshold and a neighbouring reading is above it. Estimate where the boundary crosses their edge, then connect those estimates across the cell.',
    summary: 'Interpolate field crossings and handle ambiguous square and cube configurations.',
    outcome: 'Construct a cell-level contour and state what sampling can miss.',
    minutes: 21, prerequisites: ['implicit-fields-and-distance', 'half-edge-and-normals'],
    lab: 'field', labOptions: { initialField: 'saddle' },
    labPrompt: 'With Saddle selected, compare levels below, at and above zero. Then choose Circle and change Samples per side to compare resolution.',
    figure: 'Four edge crossings leave a connectivity choice',
    ideas: [
      ['Interpolate an edge crossing', 'Marching squares visits each grid cell and compares its corner samples with the requested level. For an edge with sample values $f_0,f_1$ in the field’s units and level $k$ in the same units, use the dimensionless fraction $t=(k-f_0)/(f_1-f_0)$ where the samples straddle the level and differ. Interpolate the endpoint coordinates in metres. The result is an approximation to the original field, determined by those samples.'],
      ['Four edge crossings leave a connectivity choice', 'Alternating corner signs create four crossings on one square. The bilinear interpolant is the function that is linear along each axis with the other fixed. Subtract the level and name the offsets a, b, c, d around the cell beginning at bottom left. A positive $ac-bd$ pairs the bottom edge with the right, while a negative result pairs the bottom edge with the left. The lab computes this sign exactly for the represented inputs and interpolates the drawing numerically. At a true zero saddle, branches meet at the saddle. For bottom samples (2, −1) and top samples (−6, 3), both opposite products are 6 field units squared. On a unit cell the zero saddle is at (2/3, 1/4) m. The lab classifies zeros as nonnegative and draws the piecewise-linear boundary against negative offsets. It discards isolated points and coalesces coincident flat segments across cells. A flat edge with nonnegative samples on both sides and an all-level plateau need no segment under this convention.'],
      ['Marching cubes extracts surface triangles', 'The three-dimensional method classifies eight corners, interpolates edge crossings, and chooses surface triangles. Shared cube faces need consistent decisions, and some cases also have interior ambiguity. A topology-aware variant resolves more than the original case table alone. The scikit-image 0.25.2 `find_contours` routine returns row and column indices and uses fixed high or low connectivity for the ambiguous square. This lab adapts the bilinear test from Nielson and Hamann, and draws a four-way branch for the singular tie. When using `marching_cubes`, supply physical spacing in array-axis order, inspect seams, then refine or compare with a known surface. Missing features below grid resolution can defeat any local case table.'],
    ],
    example: ['A crossing between two samples of distance', 'An edge runs from x = 0 m with value −0.25 m to x = 2 m with value +0.75 m. The zero level occurs at fraction $(0+0.25)/(0.75+0.25)=0.25$, or x = 0.5 m in the linear interpolant.'],
    exercises: [
      ['All four corners of a 1 m square have positive values, but a small hole with negative value sits inside it. What will an edge-only method report?', 'It sees no edge crossings and emits no contour there. Sampling at a finer spacing or using an additional coverage guarantee is required to detect that feature.'],
      ['Two adjacent cubes see the same four alternating signs on their shared face. Why should they share a face rule?', 'Independent incompatible pairings can create cracks at the shared face. Use a consistent face interpolant and tie convention, then validate the extracted mesh’s edge incidence.'],
    ],
    sources: [refs.contour, refs.cubes, refs.asymptotic],
  }),
];
