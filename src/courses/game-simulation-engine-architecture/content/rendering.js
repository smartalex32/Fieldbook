import { concept, exercise, practice, reading } from './lesson.js';
import { animation, gltf, gregory, instances, memorial, renderGraph } from './sources.js';

export const presentation = [
  reading({
    id: 'from-world-to-pixel', title: 'How a world becomes a picture', minutes: 6,
    summary: 'Follow a wetland scene through a viewpoint, layers and visible detail.',
    outcome: 'Name the decisions between world state and a finished picture.',
    prerequisites: ['scenes-assets-and-plugins'],
    concepts: [
      concept('Choose a view onto the world', 'Two caretakers can see the same colony at different scales. A camera specifies the view. An overhead camera can show tile positions with a uniform scale. A viewpoint across the marsh can make distant objects appear smaller. Both views use the same depot stock.'),
      concept('Put the work in order', 'A frame can draw the ground, workers and water effects in separate operations. Some operations read results from others. The interface can use the final scene while keeping menus and focus on their own layer. A large world needs a way to decide which detail to draw near the camera.'),
    ],
    sources: [gregory('§§11.1–11.4'), memorial('camera, viewports and rendering')],
  }),
  practice({
    id: 'world-views', title: 'Project the world through a camera', minutes: 19,
    summary: 'Map positions between a worker, the world, the camera and the display.',
    outcome: 'Calculate a 2-D projection and name what changes in a perspective view.',
    prerequisites: ['from-world-to-pixel', 'scenes-assets-and-plugins'], illustration: true, figureAfter: 'Follow the spaces in order',
    concepts: [
      concept('Follow the spaces in order', 'Local coordinates are measured relative to the object. A model transform places them in the world. For example, a lantern component one metre above a worker stays one metre above it when the worker moves to another tile. A view transform expresses the world relative to the camera. A projection maps that space to a visible window, and the viewport maps the window to pixels. State matrix convention and multiplication order when composing 3-D transforms. For column vectors, apply model first, then view, then projection.'),
      concept('Choose a projection for the task', 'Orthographic projection keeps parallel lines parallel and the scale constant with depth. Taking camera origin $(c_x,c_y)$ in metres and scale $s$ in pixels per metre, the simple top-down projection from world $(x,y)$ is $(u_0+s(x-c_x),v_0-s(y-c_y))$. Here $(u_0,v_0)$ is the camera centre in pixels. The sign change gives pixels with vertical direction down. Perspective projection makes distant points smaller by dividing by a depth-related coordinate after projecting. Near and far planes bound what is considered for drawing.'),
      concept('Resolve visibility at the sample', 'Rasterisation turns projected triangles into fragment samples for pixels. A depth buffer records a depth per sample to keep the nearest eligible opaque surface under the chosen convention. Transparent layers often need a defined ordering or a different technique. Drawing an overlay after the scene lets it use its own layout and hit testing.'),
    ],
    examples: [{ title: 'Locate a colony marker', text: 'On an overhead view centred at world (10, 8) m and pixel (320, 180), use 20 px/m. A worker at (13, 10) m projects to (380, 140) px. A view at half the scale projects the same state closer to the centre, to (350, 160) px.' }],
    questions: [
      exercise('Where does a worker at (8, 9) m appear with the 20 px/m setup?', 'Its offsets are −2 m horizontally and +1 m vertically. Add −40 px horizontally and −20 px vertically, giving (280, 160) px.'),
      exercise('Two opaque shapes cover one pixel. What does a depth buffer help choose?', 'Under the active depth convention, the sample from the nearer visible surface should remain. Its projected depth decides this, independently of its order in the world entity list.'),
    ],
    sources: [gregory('§§5.2–5.3, 11.1–11.2'), memorial('world view and camera')],
  }),
  practice({
    id: 'passes-and-visibility', title: 'Budget passes and visible work', minutes: 21,
    summary: 'Order GPU work by dependencies and reduce submissions without changing world state.',
    outcome: 'Describe a render graph and choose between culling, instancing and detail reduction.',
    prerequisites: ['world-views'], illustration: true, figureAfter: 'Declare pass dependencies',
    concepts: [
      concept('Declare pass dependencies', 'A render pass produces or consumes images and buffers. A **render graph** records what each pass reads and writes. If the water pass reads a picture made by the ground pass, the graph requires the ground result to be ready first. A ground pass can write colour and depth. An effects pass can read depth while composing a new colour result. An interface pass can then use that result. Declaring reads and writes helps the engine order passes, transition resources and reuse memory after each resource’s last use. Independent passes can overlap where hardware and scheduling allow.'),
      concept('Draw geometry with small programs', 'A shader is a program executed on a graphics processing unit (GPU). A vertex shader transforms geometry, and a fragment shader computes values such as surface colour. Data and state such as mesh attributes, material parameters and blending determine which work can share a submission. More shader calculations or overdraw increase GPU work even if drawing commands are few.'),
      concept('Skip, repeat or simplify geometry', 'Culling rejects objects outside the camera’s visible region or proven hidden by an occluder. Instancing renders repeated geometry and compatible material with varying per-instance transforms. Level of detail (LOD) substitutes simpler geometry when its projected contribution is small. Use a transition band or hysteresis, separate switch thresholds depending on direction, to avoid flicker at the boundary. These are presentation choices, so culling a reed bed does not remove its stock.'),
    ],
    examples: [{ title: 'Draw 240 repeated reeds', text: 'If 60 stems lie outside the view, culling leaves 180 of 240. With shared mesh and material, two spatial groups might submit one instanced draw each instead of 180 draws in an illustrative single pass. A large batch may defeat fine-grained bounds culling. Check updated instance bounds after moving the instances in the Three.js r185 example.' }],
    questions: [
      exercise('Can a pass read the final water colour before the water pass writes it?', 'Give the read a dependency on the write or use an explicitly different resource such as the previous frame. Without that dependency the result is undefined or stale.'),
      exercise('Why can an instanced draw of many transparent stalks still be expensive?', 'Instancing reduces submission overhead. Many fragments may still run and blend where stalks overlap, and transparency order can constrain the batching policy.'),
    ],
    sources: [renderGraph, instances, gregory('§§11.1–11.4')],
  }),
  practice({
    id: 'poses-and-particles', title: 'Animate rigs and effects', minutes: 19,
    summary: 'Blend motion, place feet and attach cosmetic particles to authoritative events.',
    outcome: 'Distinguish animation pose, motion authority and event-driven effects.',
    prerequisites: ['passes-and-visibility'],
    concepts: [
      concept('Move a rig from a recorded clip', 'A skeleton is a hierarchy of joints. A pose records the joint transforms, such as positions and rotations relative to their parents, at one instant. An animation clip stores how those values change over time. Reading the clip at one instant produces one pose. Skinning uses that pose to move the mesh. For example, points around an elbow can follow both the upper arm and forearm according to their weights, measured from the rig’s reference bind pose. Runtime assets such as glTF can carry joints, weights and clips through import.'),
      concept('Blend and correct a pose', 'Animation blending combines compatible poses using weights, such as 25% walk and 75% idle for a cross-fade. Rotation needs a representation and blend that respects angular wrap, often quaternions that represent orientation. Inverse kinematics (IK) chooses joint angles to reach a target, such as a foot landing on a bank. Respect joint limits and handle an unreachable target. If gameplay is authoritative for motion, keep root motion and foot placement from silently changing the collider.'),
      concept('Spawn effects from outcomes', 'A particle system displays many short-lived elements controlled by emitters, lifetimes and appearance rules. A harvest event can spawn drifting reed fluff. Cap the active particle count and recycle storage. Use the event ID to suppress replay duplicates, and give effects their own randomness. An animation state machine can switch clips on movement state or event, with explicit timing for gameplay-relevant events.'),
    ],
    examples: [{ title: 'Fade a displayed foot height', text: 'For one illustrative scalar translation, idle gives 0.02 m and walk gives 0.14 m. At 25% walk, the blend is 0.75 × 0.02 m + 0.25 × 0.14 m = 0.05 m. In animation post-processing, an IK step can then bend the joints to fit the visible slope if the target is reachable. The world’s move and contact policy remains responsible for the simulated position.' }],
    questions: [
      exercise('A replay reconstructs a harvest tick. How do you prevent duplicate visual particles?', 'Rebuild or retain the effect timeline deliberately. In a retained timeline key the emitter trigger by its stable event ID so the same harvest produces one effect. Cancel effects for outcomes invalidated by a correction.'),
      exercise('A foot target is beyond the leg’s reach. What can a rig report?', 'Use a closest feasible pose or another controlled fallback and report or inspect the residual. Forcing the target exactly can stretch or flip the limb and conceal a movement mismatch.'),
    ],
    sources: [animation, gltf, gregory('§§11.4, 12.1–12.11')],
  }),
];
