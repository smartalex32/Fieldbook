import { code, concept, lesson, practice, worked } from './lesson.js';
import { sources as s } from './sources.js';

export const fieldLessons = [
  lesson('sciviz-fields-volumes', {
    title: 'Scientific visualisation of fields and volumes',
    summary: 'Extract contours, trace streamlines and reason about volume integration and transfer functions.',
    minutes: 45,
    prerequisites: ['shaders-vertex-fragment', 'textures-filtering-aa'],
    intuition: 'A weather map shows a line for every five degrees. Nobody measured the temperature along the whole line. It was worked out from a limited number of places.\n\nA forecaster asks where the model passes 21 °C. A bright spot in a 3D picture may catch the eye, but it can come from the lamp. Only the values and the line between them answer the question.',
    figureAfter: 'March across cells to find a threshold',
    conceptFigures: {
      'March across cells to find a threshold': ['grid-spacing'],
      'Extend from contours to surfaces': ['cube-cut'],
      'Vector arrows and streamlines answer different questions': ['stream-steps'],
      'Ray marching integrates through a volume': ['fog-steps'],
    },
    concepts: [
      concept('March across cells to find a threshold', 'A **scalar field** gives every place one number, such as a temperature. A line that joins places with the same number is an **isoline**, or contour.\n\nThe values are known only at the points of a grid. Take one edge between two of them, with the values $a$ and $b$. If the level $c$ lies between them, the line crosses this edge at the share $t=(c-a)/(b-a)$ of its length. **Marching Squares** does this for all four edges of a cell, joins the crossings, and goes on to the next cell.\n\nOne case is unclear. If high and low corners alternate around the cell, the four crossings can be joined in two ways. One rule compares $Q=(a-c)(d-c)-(b-c)(e-c)$ with zero, where $a,b,d,e$ are the corners in order around the cell. Whatever rule you choose, use the same one everywhere.\n\nA finer grid can change the shape of the line, and can even join or split it. Try one before you trust small details.'),
      concept('Extend from contours to surfaces', 'In space, the places with the same value form a surface, an **isosurface**. **Marching Cubes** looks at the eight corners of each small cube, finds the crossings on its edges and joins them with triangles.\n\nNeighbouring cubes must agree on the side they share. Otherwise the surface has cracks.\n\nFor the lighting you need a normal. The **gradient** of the field gives it: the direction in which the value rises fastest stands square on the surface.\n\nState the spacing of the grid and how you filled in the values between. The surface is an estimate from the samples, not a measured object.'),
      concept('Vector arrows and streamlines answer different questions', String.raw`Wind has a speed and a direction at every place. This is a **vector field**. An arrow shows it at one place. If all the arrows are drawn with the same length, the speed is lost, so add a scale or a number.

A **streamline** always follows the arrows. It solves $d\mathbf x/ds=\mathbf v(\mathbf x)$: move a little in the direction of $\mathbf v$, look again, and move on. The time is frozen while you do this, and $s$ is measured in seconds. Steps that are too large leave the curve. Halve them and see whether the line changes.

Real wind also changes with time. The path of a balloon is a **pathline** and is not the same as a streamline. Start lines at several places, because a single one can miss the interesting part.`),
      concept('Ray marching integrates through a volume', String.raw`Smoke has no surface. To draw it, go along each camera ray in small steps and collect colour and shade. This is **ray marching**. A **transfer function** decides which data values get which colour, and how dense they look.

The density is the extinction coefficient $\sigma$, in m⁻¹. It counts light that is absorbed and light that is scattered to the side. A step of $\Delta\ell$ metres takes away the share $\alpha=1-e^{-\sigma\Delta\ell}$ of the light. If you change the length of the step, this share must change too, or the smoke looks thicker or thinner.

Going from front to back, let $T$ be the share of light that still gets through. It starts at 1. In each step add $T\alpha C$ to the colour, where $C$ is the colour of the sample as light, and then set $T\leftarrow T(1-\alpha)$.

The edge of the smoke in the picture depends on the transfer function. It is not a measured limit of concentration.`),
    ],
    lab: 'fields',
    labPrompt: 'Move the contour level and watch the crossings in the cut. Then change the colours and switch on the relief. Check that the line and the numbers stay where they are.',
    labModelNote: 'The field is invented and given by a formula. The relief changes only the colours on the screen. The line is found with Marching Squares, which is the flat version of finding a surface in space.',
    examples: [worked('Would a bright band be evidence of a front?', 'For a 10 m grid edge with samples 19 and 23 °C, the 21 °C crossing is at 5 m. The computed crossing stays fixed when a light moves or the palette changes. Display the scalar with a fixed-domain Viridis legend and use an outlined contour for the boundary. Probe the values on both sides before interpreting a front.' + code('ts', `function crossing(a: number, b: number, level: number): number | null {
  if ((a >= level) === (b >= level)) return null;
  return (level - a) / (b - a);
}`))],
    questions: [practice('Extinction is 0.1 m⁻¹ over a uniform segment 10 m long. What total opacity should the renderer show?', 'The remaining fraction is $e^{-0.1\u00d710}=e^{-1}\u22480.368$. Opacity is about 0.632. Two 5 m steps give the same total transmittance because their transmittances multiply.')],
    check: [
      ['A contour lies between values 10 and 18 at endpoints 20 m apart. How far from value 10 is a level-12 contour?', ['2 m', '5 m', '15 m'], 1, 'The weight is (12−10)/(18−10)=1/4 of 20 m. 2 m confuses the value difference with distance and 15 m measures from the other endpoint.'],
      ['Which parameter should change when the same uniform medium is rendered with half the ray-march step?', ['Each step’s opacity', 'The extinction coefficient', 'The total opacity after the path'], 0, 'Opacity per step falls according to the exponential relation. The physical coefficient and total path opacity remain constant.'],
    ],
    sources: [s.vtk, s.viridis, s.transport],
  }),
  lesson('pointclouds-terrain-uncertainty', {
    title: 'Terrain, point clouds and visual uncertainty',
    summary: 'Build view-dependent terrain and point displays with trustworthy size, colour and uncertainty encodings.',
    minutes: 40,
    prerequisites: ['sciviz-fields-volumes', 'gpu-architecture-perf'],
    intuition: 'A map in a newspaper shows a red area with a sharp border. Was the limit really passed there, or was red only the last colour in the list? And how sure is anybody?\n\nA reviewer has to decide whether an aerosol level crosses a limit in the basin. Steep hills, bright colours and a slanted view can make a place look higher and more certain than the data allows.',
    figureAfter: 'Conserve readability through changes in detail',
    conceptFigures: {
      'Align terrain and point coordinates before rendering': ['float-steps'],
      'Conserve readability through changes in detail': ['tile-crack'],
      'Encode estimate, uncertainty and missingness separately': ['palette-light', 'interval-limit'],
      'Make comparisons reproducible': ['stretched-hills'],
    },
    lab: 'detail',
    labPrompt: 'Fly to the middle of the terrain and find the tiles that keep the most detail. Allow a larger error until the drawn line visibly leaves the real terrain. Compare that with the error in pixels.',
    labModelNote: 'Heights in this lab are exaggerated so that the differences can be seen. The error in pixels is worked out with the true heights.',
    concepts: [
      concept('Align terrain and point coordinates before rendering', 'A **digital elevation model** (DEM) is a grid of ground heights. Join neighbouring points to triangles, and leave a hole where values are missing. A **point cloud** is a large set of measured places, for example from a laser scanner. A point can carry more, such as whether it is ground or a tree.\n\nBoth must use the same map system, the same zero for heights and the same units. Show these next to the picture.\n\nMap coordinates can be large, such as 4,000,000 m. A 32-bit number then has steps of 0.25 m, and small distances vanish. Choose an origin nearby and subtract it while the numbers still have 64 bits. Only then pass them to the graphics chip.'),
      concept('Conserve readability through changes in detail', 'Terrain is stored in tiles, with several versions of each. The error on the screen decides which version is drawn, as in the lesson on level of detail.\n\nWhere a fine tile meets a coarse one, narrow holes can open. **Stitching** joins the two edges with extra triangles. A **skirt** is simpler: a strip that hangs down from the edge of each tile and hides the hole.\n\nLarge point clouds are thinned out. Be careful with rare points. A few ground points under dense trees may matter more than thousands of leaves.\n\nOn the screen each point is a small disc. Its size is a choice of the drawing and says nothing about the size of the real thing. Show the scale and the density, so that nobody measures the discs.'),
      concept('Encode estimate, uncertainty and missingness separately', 'Three things must be told apart: the estimated value, how sure it is, and places without any data.\n\nFor the value, use colours that get steadily lighter, such as the **Viridis** scale. Keep the same range in all views and print the units. The rainbow scale **Jet** gets lighter and then darker again, which draws borders where there are none. Add contours or numbers for people who cannot rely on colour.\n\nFor the uncertainty, give an interval and say what it means. If a limit lies inside the interval, the answer is “not decided”.\n\nMark missing data with a pattern, never with a colour of the scale. And keep the shading of the hills apart from the data colours, because shading makes them lighter and darker as well.'),
      concept('Make comparisons reproducible', 'In a slanted view, a hill can hide the place you ask about. Offer a view from above and a cut from the side as well.\n\nHills are often drawn too tall so that they can be seen. Always show this factor.\n\nAnother person should be able to make the same picture again. Write down the position of the camera, the range of the colours, which statistic is shown, and the time of the data.\n\nThen test the task itself. Can someone compare two values, in the light and the dark theme, with a keyboard only, and without seeing all colours?'),
    ],
    examples: [worked('Repair a misleading plume and terrain overlay', 'At a labelled tower the model gives 24 µg/m³ with a supplied interval of [16,32] µg/m³. A 25 µg/m³ study threshold lies within the interval. Report an uncertain crossing and draw the estimate, interval bounds and missing-data marks with distinguishable line styles or explicit labels. At an easting near 4,000,000 m, float32 spacing is 0.25 m. Subtract an origin in double precision before encoding a 0.02 m separation in float32 coordinates.')],
    questions: [practice('The renderer multiplies terrain heights by three and a point cloud still uses its original Y coordinates. Which evidence is invalid?', 'An apparent vertical clearance in the perspective image is invalid because the layers no longer share a consistent display transform. Apply a documented common relative vertical exaggeration or use a 1× view for measurement. The source elevations and logged numeric probe remain in metres.')],
    check: [
      ['An interval of [16,32] µg/m³ accompanies a 24 µg/m³ estimate. What does it imply about a 25 µg/m³ threshold?', ['The estimate proves the value stays below it', 'The maximum proves the value exceeds it', 'The supplied bounds straddle the threshold'], 2, 'The estimate and upper bound answer different questions. Both sides of 25 remain inside the supplied interval.'],
      ['How should a renderer keep centimetre separations near a multi-million-metre easting?', ['Store a local offset after subtracting origin in double precision', 'Upload the absolute easting as float32 then subtract', 'Use a brighter palette near the endpoints'], 0, 'Early recentering preserves small differences. Subtraction after quantisation cannot recover them. Palette choice leaves geometry precision unchanged.'],
    ],
    sources: [s.vtk, s.viridis, s.gpuCoordinates, s.wcag],
  }),
];
