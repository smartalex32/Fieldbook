import { concept, exercise, practice, reading } from './lesson.js';
import { animation, gltf, gregory, instances, memorial, renderGraph } from './sources.js';

export const presentation = [
  reading({
    id: 'from-world-to-pixel', title: 'How a world becomes a picture', minutes: 6,
    summary: 'Follow a wetland scene through a viewpoint, layers and visible detail.',
    outcome: 'Name the decisions between world state and a finished picture.',
    prerequisites: ['scenes-assets-and-plugins'],
    intuition: 'Two people photograph the same village, one from a hill and one from a market stall. The photographs look very different, but nobody would say that there are two villages. A game screen is such a photograph. It is made again many times a second from one world.',
    figureAfter: 'Choose a view onto the world',
    conceptFigures: {
      'Put the work in order': ['layers-in-order'],
    },
    concepts: [
      concept('Choose a view onto the world', 'Two caretakers can look at the same colony in different ways. A **camera** in a game is the point from which the picture is made, together with its direction and scale.\n\nA camera high above shows every tile at the same size. A camera at the edge of the marsh shows far things smaller. Both show the same depot with the same stock.'),
      concept('Put the work in order', 'A picture is made in steps. First the ground is drawn, then the workers, then splashes on the water. Menus come last, so nothing covers them. Some steps need the result of an earlier step.\n\nIn a large world, the program also has to choose what to leave out. Things behind the camera are not drawn at all, and things far away can be drawn with less detail.'),
    ],
    sources: [gregory('§§11.1–11.4'), memorial('camera, viewports and rendering')],
  }),
  practice({
    id: 'world-views', title: 'Project the world through a camera', minutes: 19,
    summary: 'Map positions between a worker, the world, the camera and the display.',
    outcome: 'Calculate a 2-D projection and name what changes in a perspective view.',
    prerequisites: ['from-world-to-pixel', 'scenes-assets-and-plugins'],
    intuition: '“Meet me two streets to the right of the church.” The sentence works if both of you know where the church is. On a map in your hand the same place has another position, measured from the corner of the paper. Drawing a world means changing a position from one way of measuring to the next, until it is a place on the screen.',
    figureAfter: 'Follow the spaces in order',
    conceptFigures: {
      'Choose a projection for the task': ['map-or-perspective'],
      'Resolve visibility at the sample': ['nearest-sample'],
    },
    lab: 'camera',
    labPrompt: 'From above, the worker at (13, 10) m appears at pixel (380, 140). Move the camera 3 m to the right and read the new place. Then look into the distance and set the camera to 16 m. Which of the three equal workers is drawn smallest, and why?',
    concepts: [
      concept('Follow the spaces in order', 'Every position is measured from some starting point. On the map, the lantern of a worker is 1 m above the worker. This is a **local** position, and it stays the same when the worker walks. The **model transform** turns it into a place in the world.\n\nThe **view transform** measures the world from the camera. The **projection** turns the result into a flat picture, and the **viewport** places the picture on the pixels of the screen.\n\nThe order matters. In 3-D each step is usually written as a table of numbers, a matrix. Write down which convention you use. Model is always applied first, then view, then projection. If positions are written as columns, the matrices stand in the opposite order: projection × view × model × position.'),
      concept('Choose a projection for the task', 'An **orthographic** projection draws everything at the same scale, near or far. Let the camera be at $(c_x,c_y)$ in metres and let the scale be $s$ in pixels per metre. The point $(x,y)$ then appears at pixel $(u_0+s(x-c_x),v_0-s(y-c_y))$. Here $(u_0,v_0)$ is the middle of the view in pixels. The minus sign is there because pixels are counted downwards.\n\nA **perspective** projection divides by the distance from the camera, so far things become smaller. Two limits, the near plane and the far plane, say which distances are drawn at all.'),
      concept('Resolve visibility at the sample', 'The graphics chip turns each shape into triangles and finds the pixels that each triangle covers. This is called **rasterisation**. Two triangles may cover the same pixel.\n\nA **depth buffer** stores for each pixel how far away the nearest surface so far is. A new surface counts only if it is nearer. So solid things can be drawn in any order. Things you can see through usually have to be sorted, or need another method. Menus are drawn afterwards, on top of the scene.'),
    ],
    examples: [{ title: 'Locate a colony marker', text: 'The camera looks straight down at the point (10, 8) m, which is drawn at pixel (320, 180). The scale is 20 pixels per metre. A worker at (13, 10) m is 3 m to the right and 2 m up. That is 60 pixels to the right and 40 pixels up, so the worker appears at (380, 140).\n\nAt half the scale the same worker appears closer to the middle, at (350, 160).' }],
    questions: [
      exercise('Where does a worker at (8, 9) m appear with the 20 px/m setup?', 'The worker is 2 m to the left of the camera and 1 m higher on the map. That is 40 pixels to the left and 20 pixels up, so it appears at (280, 160).'),
      exercise('Two opaque shapes cover one pixel. What does a depth buffer help choose?', 'It keeps the colour of the nearer shape. The stored distance decides this, and it does not matter which shape was drawn first.'),
    ],
    sources: [gregory('§§5.2–5.3, 11.1–11.2'), memorial('world view and camera')],
  }),
  practice({
    id: 'passes-and-visibility', title: 'Budget passes and visible work', minutes: 21,
    summary: 'Order GPU work by dependencies and reduce submissions without changing world state.',
    outcome: 'Describe a render graph and choose between culling, instancing and detail reduction.',
    prerequisites: ['world-views'],
    intuition: 'When you paint a room, you paint the walls before you hang the pictures. You do not paint the wall behind a cupboard that nobody will move. And you mix one large pot of white instead of a new cup for each wall. Drawing a game picture quickly uses the same three ideas.',
    figureAfter: 'Declare pass dependencies',
    conceptFigures: {
      'Draw geometry with small programs': ['shader-jobs'],
      'Skip, repeat or simplify geometry': ['reed-cull', 'detail-band'],
    },
    lab: 'visible',
    labPrompt: 'The camera sees 180 of 240 reeds. With groups of 40, all six groups are drawn. Choose smaller groups and compare the reeds drawn with the number of calls. Then switch on the simple shapes. Which number falls?',
    concepts: [
      concept('Declare pass dependencies', 'A **render pass** is one step of drawing. It reads some pictures or data and writes others. A **render graph** is a list of all passes with what each one reads and writes.\n\nThe ground pass writes colours and distances. The splash pass reads the distances, so it must come later. The menu pass draws on the finished scene. From the list, the engine can find a correct order. It can also reuse the memory of a picture after its last reader. Passes that do not depend on each other may run at the same time if the hardware allows it.'),
      concept('Draw geometry with small programs', 'A **shader** is a small program that runs on the graphics processing unit (GPU). The **vertex shader** runs for every corner of a shape and places it on the screen. The **fragment shader** runs for every covered pixel and works out a colour.\n\nThe main processor asks for drawing with a **draw call**. Things can share one call only if they use the same shape data, the same material and the same settings. Few calls do not always mean little work. If many shapes cover the same pixel, the colour is worked out again and again. This is called **overdraw**.'),
      concept('Skip, repeat or simplify geometry', 'There are three ways to save work. **Culling** leaves out what the camera cannot see, because it is outside the view or behind something. **Instancing** draws many copies of one shape with a single call, each copy at its own place.\n\n**Level of detail** (LOD) uses a simpler shape when something is far away. With one limit for the change, a plant right at the limit would switch back and forth. So use two limits: one for getting simpler and a nearer one for getting detailed again.\n\nAll of this concerns only the picture. A bed of reeds that is not drawn still has its stock.'),
    ],
    examples: [{ title: 'Draw 240 repeated reeds', text: 'A bed has 240 equal reeds, and 60 of them lie outside the view. If each reed is tested alone, 180 are left and need 180 calls. With instancing, the visible reeds could go out as two groups with one call each.\n\nIf a group is long, a small part of it in view is enough to draw all of it. So large groups save calls but leave out less. If the reeds move, the outline of the group must be updated. The Three.js r185 example shows how this is done.' }],
    questions: [
      exercise('Can a pass read the final water colour before the water pass writes it?', 'No. It would read an old picture or no useful picture at all. Say in the list of passes that this pass needs the result of the water pass, so that it runs later. If you want the picture of the last frame, name that one.'),
      exercise('Why can an instanced draw of many transparent stalks still be expensive?', 'One call saves work for the main processor. The graphics chip still works out a colour for every covered pixel. Where many stalks overlap, it does so again and again and mixes the results. They may also have to be sorted from far to near.'),
    ],
    sources: [renderGraph, instances, gregory('§§11.1–11.4')],
  }),
  practice({
    id: 'poses-and-particles', title: 'Animate rigs and effects', minutes: 19,
    summary: 'Blend motion, place feet and attach cosmetic particles to authoritative events.',
    outcome: 'Distinguish animation pose, motion authority and event-driven effects.',
    prerequisites: ['passes-and-visibility'],
    intuition: 'A puppet has strings at its joints. Move a few joints and the whole figure seems to walk, although the cloth in between only follows. Figures in games work in much the same way. Small extras, such as dust under the feet, are added afterwards and change nothing in the story.',
    figureAfter: 'Blend and correct a pose',
    conceptFigures: {
      'Move a rig from a recorded clip': ['skin-weights'],
      'Blend and correct a pose': ['foot-on-bank'],
      'Spawn effects from outcomes': ['particle-cap'],
    },
    lab: 'pose',
    labPrompt: 'Raise the walking share from 0% to 100% and watch the joints. Then raise the bank. Compare the foot with and without the correction. What does the knee do as the bank gets higher?',
    concepts: [
      concept('Move a rig from a recorded clip', 'A **skeleton** is a chain of joints: hip, knee, ankle. A **pose** says how each joint is turned at one moment. An **animation clip** stores how the pose changes over time. To draw the figure at one moment, read one pose from the clip.\n\nThe visible surface follows the joints. This is called **skinning**. Each point of the surface has weights that say which bones it follows and how much. A point near the elbow follows both the upper arm and the forearm. A file format such as glTF can hold joints, weights and clips.'),
      concept('Blend and correct a pose', 'To go from standing to walking without a jump, mix two poses. Take for example 25% of the walking pose and 75% of the idle pose. This is **blending**. Angles need care, because 359° and 1° are neighbours. Engines often store turns as **quaternions**, a form with four numbers that blends well.\n\n**Inverse kinematics** (IK) works backwards. You say where the foot should be, and it finds the angles of hip and knee. If the place is too far away, the leg must stop at full length.\n\nThe rules of the world still decide where the worker is. Moving a foot in the picture must not move the shape that is used for contact.'),
      concept('Spawn effects from outcomes', 'A **particle system** shows many small things that live for a short time, such as reed fluff after a harvest. Set a limit on how many exist at once and use the places of old ones again.\n\nStart an effect from an event, and remember the event’s ID. If a tick is run again, the same harvest then does not throw fluff twice. Effects use their own random numbers. An **animation state machine** chooses the clip from what the worker is doing. If a moment in a clip matters for the rules, give it a fixed tick.'),
    ],
    examples: [{ title: 'Blend the angle of a hip', text: 'In the idle pose the front hip is turned 5° forward, and in the walking pose 28°. At 25% walking, the blended angle is 0.75 × 5° + 0.25 × 28° = 10.75°. The lab shows this as 11°.\n\nThe height of the foot is not blended itself. It follows from the blended angles of hip and knee. After blending, inverse kinematics can bend the joints so that the foot meets the slope that is drawn, if the leg can reach it. The position of the worker in the world is still decided by the rules for movement and contact.' }],
    questions: [
      exercise('A replay reconstructs a harvest tick. How do you prevent duplicate visual particles?', 'Start each effect from the ID of its event and keep a list of the IDs that were already used. The same harvest then throws fluff only once. If a correction shows that the harvest never happened, remove its fluff.'),
      exercise('A foot target is beyond the leg’s reach. What can a rig report?', 'It can show the nearest pose that is possible and report how far the foot is from its target. Forcing the foot onto the target would stretch or twist the leg and hide the real mistake in the movement.'),
    ],
    sources: [animation, gltf, gregory('§§11.4, 12.1–12.11')],
  }),
];
