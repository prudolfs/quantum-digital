import animationBasics from './motion-basic-animation-concepts.md?lesson'
import pixiSetup from './motion-pixijs-and-typescript.md?lesson'
import trigonometry from './motion-trigonometry.md?lesson'
import rendering from './motion-rendering-techniques.md?lesson'
import velocity from './position-velocity-and-time.md?lesson'
import boundaries from './motion-boundaries-and-friction.md?lesson'
import throwing from './motion-dragging-and-throwing.md?lesson'
import springs from './motion-easing-and-springing.md?lesson'
import collisions from './motion-collision-detection.md?lesson'
import rotation from './motion-coordinate-rotation.md?lesson'
import billiards from './motion-billiard-ball-physics.md?lesson'
import particles from './motion-particle-attraction.md?lesson'
import forwardKinematics from './motion-forward-kinematics.md?lesson'
import inverseKinematics from './motion-inverse-kinematics.md?lesson'
import projection from './motion-3d-basics.md?lesson'
import faces from './motion-3d-lines-and-fills.md?lesson'
import lighting from './motion-culling-and-lighting.md?lesson'
import matrices from './motion-matrix-math.md?lesson'
import fixedStep from './motion-tips-and-tricks.md?lesson'
import advancedCollisions from './advanced-collision-detection.md?lesson'
import steering from './advanced-steering-behaviors.md?lesson'
import isometric from './advanced-isometric-projection.md?lesson'
import pathfinding from './advanced-pathfinding.md?lesson'
import mediaInput from './advanced-camera-and-microphone.md?lesson'
import integration from './advanced-numerical-integration.md?lesson'
import perspective from './advanced-3d-transforms-and-perspective.md?lesson'
import meshes from './advanced-drawing-paths-and-meshes.md?lesson'
import filters from './advanced-fragment-shaders-and-filters.md?lesson'
import tweens from './advanced-tweens-and-timelines.md?lesson'

export const animationAndPhysics = {
  slug: 'animation-and-physics',
  title: 'Animation and physics',
  summary:
    'Build motion with TypeScript and PixiJS, then explore simulation, projection, and rendering.',
  paths: [
    {
      slug: 'motion-in-typescript',
      title: 'Motion in TypeScript',
      summary: 'Set up PixiJS and turn time, angles, and input into 2D motion.',
      nextPath: 'simulation',
      sections: [
        {
          title: 'Animation basics',
          lessons: [
            {
              slug: 'motion-basic-animation-concepts',
              title: 'Basic animation concepts',
              summary:
                'Drive a looping wave with elapsed time and change it while it runs.',
              introduction:
                'Use a moving dot and adjustable wave parameters to see how animation frames display a continuously changing value.',
              difficulty: 'introductory',
              status: 'published',
              experiments: ['frame-timing'],
              body: animationBasics,
            },
            {
              slug: 'motion-pixijs-and-typescript',
              title: 'PixiJS and TypeScript for animation',
              summary:
                'Set up a reusable PixiJS scene and move an object with pointer and keyboard input.',
              introduction:
                'Create the shared scene helper, then use an interactive dot to trace input through the stage and ticker.',
              difficulty: 'introductory',
              status: 'published',
              experiments: ['motion-parent'],
              body: pixiSetup,
            },
            {
              slug: 'motion-trigonometry',
              title: 'Trigonometry for animation',
              summary:
                'Use angles to follow an ellipse and turn toward the pointer.',
              introduction:
                'Combine sine and cosine to move around an ellipse, then use the pointer to set the heading.',
              difficulty: 'introductory',
              status: 'published',
              experiments: ['motion-heading', 'motion-wave'],
              body: trigonometry,
            },
            {
              slug: 'motion-rendering-techniques',
              title: 'Rendering techniques',
              summary:
                'Draw paths, gradients, and generated bitmap textures in a PixiJS scene.',
              introduction:
                'Compare shapes described by curves with a texture produced by drawing to a canvas.',
              difficulty: 'introductory',
              status: 'published',
              experiments: ['motion-paint'],
              body: rendering,
            },
          ],
        },
        {
          title: 'Basic motion',
          lessons: [
            {
              slug: 'position-velocity-and-time',
              title: 'Velocity and acceleration',
              summary:
                'Turn thrust and elapsed time into updates for position and velocity.',
              introduction:
                'Steer a wrapped ship with the arrow keys and compare what happens while thrust is held and after it is released.',
              difficulty: 'introductory',
              status: 'published',
              experiments: ['velocity-launch', 'ship-thrust'],
              body: velocity,
            },
            {
              slug: 'motion-boundaries-and-friction',
              title: 'Boundaries and friction',
              summary:
                'Resolve wall contacts and apply friction over elapsed time.',
              introduction:
                'Watch a ball bounce inside the viewport and compare its direction and speed before and after each contact.',
              difficulty: 'introductory',
              status: 'published',
              experiments: ['motion-edges', 'motion-drag-race'],
              body: boundaries,
            },
            {
              slug: 'motion-dragging-and-throwing',
              title: 'Dragging and throwing',
              summary: 'Estimate release velocity from recent pointer samples.',
              introduction:
                'Drag and throw a ball, then see how the pointer’s last movement sets the ball’s free motion.',
              difficulty: 'introductory',
              status: 'published',
              experiments: ['motion-throw'],
              body: throwing,
            },
          ],
        },
      ],
    },
    {
      slug: 'simulation',
      title: 'Simulation',
      summary:
        'Build springs, collisions, particle forces, and linked motion from the 2D foundations.',
      nextPath: 'graphics',
      sections: [
        {
          title: 'Advanced motion',
          lessons: [
            {
              slug: 'motion-easing-and-springing',
              title: 'Easing and springing',
              summary:
                'Compare easing toward a target with motion that stores velocity in a spring.',
              introduction:
                'Move the pointer and observe how the eased object and the spring chain respond to a sudden change in target.',
              difficulty: 'intermediate',
              status: 'published',
              experiments: ['motion-spring'],
              body: springs,
            },
            {
              slug: 'motion-collision-detection',
              title: 'Collision detection',
              summary:
                'Detect circle overlap and distinguish broad-phase candidates from actual contact.',
              introduction:
                'Move the pointer circle to see how overlap testing changes which objects are highlighted.',
              difficulty: 'intermediate',
              status: 'published',
              experiments: ['motion-circles'],
              body: collisions,
            },
            {
              slug: 'motion-coordinate-rotation',
              title: 'Coordinate rotation and angled bounces',
              summary:
                'Rotate into the ramp’s coordinates to resolve a bounce along its normal.',
              introduction:
                'Drop the ball onto two ramps and follow how the contact changes normal and tangential velocity.',
              difficulty: 'intermediate',
              status: 'published',
              experiments: ['motion-ramp'],
              body: rotation,
            },
            {
              slug: 'motion-billiard-ball-physics',
              title: 'Billiard ball physics',
              summary:
                'Resolve collisions using impulses and correct overlapping positions.',
              introduction:
                'Watch a table of balls transfer velocity during contact, then compare what changes when their masses differ.',
              difficulty: 'intermediate',
              status: 'published',
              experiments: ['motion-billiards'],
              body: billiards,
            },
            {
              slug: 'motion-particle-attraction',
              title: 'Particle attraction and gravity',
              summary:
                'Compute attractive forces and integrate the paths of several bodies.',
              introduction:
                'Observe a small gravity system and see how softening keeps the force finite when bodies pass close together.',
              difficulty: 'intermediate',
              status: 'published',
              experiments: ['motion-orbit'],
              body: particles,
            },
            {
              slug: 'motion-forward-kinematics',
              title: 'Forward kinematics and walk cycles',
              summary: 'Propagate joint angles through a linked chain.',
              introduction:
                'Use a phase to drive two legs and see how a change at the hip changes the knee and foot positions.',
              difficulty: 'intermediate',
              status: 'published',
              experiments: ['motion-forward', 'motion-walk'],
              body: forwardKinematics,
            },
            {
              slug: 'motion-inverse-kinematics',
              title: 'Inverse kinematics',
              summary: 'Solve a two-link arm for the point it should reach.',
              introduction:
                'Move the target outside the arm’s reach, then compare the bend choices on a reachable target.',
              difficulty: 'intermediate',
              status: 'published',
              experiments: ['motion-inverse'],
              body: inverseKinematics,
            },
          ],
        },
      ],
    },
    {
      slug: 'graphics',
      title: 'Graphics',
      summary:
        'Project, draw, and light 3D shapes and practice matrix transforms and fixed stepping.',
      nextPath: 'spatial-simulation',
      sections: [
        {
          title: '3D animation',
          lessons: [
            {
              slug: 'motion-3d-basics',
              title: '3D basics',
              summary:
                'Project 3D points into a flat view and track depth separately.',
              introduction:
                'Watch the same projection make nearby points larger as bodies bounce inside a 3D box.',
              difficulty: 'intermediate',
              status: 'published',
              experiments: ['motion-depth'],
              body: projection,
            },
            {
              slug: 'motion-3d-lines-and-fills',
              title: '3D lines and fills',
              summary:
                'Project connected vertices and draw faces in depth order.',
              introduction:
                'Toggle between fills and wireframe on a spinning cube to see what the connectivity and draw order contribute.',
              difficulty: 'intermediate',
              status: 'published',
              experiments: ['motion-wire'],
              body: faces,
            },
            {
              slug: 'motion-culling-and-lighting',
              title: 'Backface culling and 3D lighting',
              summary:
                'Use face normals to cull hidden faces and shade the visible ones.',
              introduction:
                'Move the light, then toggle shading so you can separate surface orientation from illumination.',
              difficulty: 'intermediate',
              status: 'published',
              experiments: ['motion-culling', 'motion-light'],
              body: lighting,
            },
          ],
        },
        {
          title: 'Additional techniques',
          lessons: [
            {
              slug: 'motion-matrix-math',
              title: 'Matrix math',
              summary:
                'Compose translation, rotation, and scale around a moving pivot.',
              introduction:
                'Rotate a scaled grid and follow which coordinates change as the pivot moves.',
              difficulty: 'intermediate',
              status: 'published',
              experiments: ['motion-matrix'],
              body: matrices,
            },
            {
              slug: 'motion-tips-and-tricks',
              title: 'Tips and tricks',
              summary:
                'Advance simulation time in fixed steps and display a short impact effect.',
              introduction:
                'Follow a fixed-step bounce and compare how two radial sampling rules place particles around a point.',
              difficulty: 'intermediate',
              status: 'published',
              experiments: ['motion-distribution', 'motion-clock'],
              body: fixedStep,
            },
          ],
        },
      ],
    },
    {
      slug: 'spatial-simulation',
      title: 'Spatial simulation',
      summary:
        'Build precise collisions, steering, pathfinding, media inputs, and numerical integration.',
      nextPath: 'advanced-graphics',
      sections: [
        {
          title: 'Spatial simulation',
          lessons: [
            {
              slug: 'advanced-collision-detection',
              title: 'Advanced collision detection',
              summary:
                'Use a broad test followed by an accurate silhouette overlap test.',
              introduction:
                'Move a probe across generated silhouettes to see where bounding geometry and the fine overlap test give different results.',
              difficulty: 'advanced',
              status: 'published',
              experiments: ['motion-silhouette'],
              body: advancedCollisions,
            },
            {
              slug: 'advanced-steering-behaviors',
              title: 'Steering behaviors',
              summary:
                'Combine local separation, alignment, cohesion, and a shared target.',
              introduction:
                'Move the pointer and see how multiple forces produce a flock without controlling every agent individually.',
              difficulty: 'advanced',
              status: 'published',
              experiments: ['motion-steering'],
              body: steering,
            },
            {
              slug: 'advanced-isometric-projection',
              title: 'Isometric projection',
              summary:
                'Project grid coordinates, invert the projection, and sort draw order.',
              introduction:
                'Pick tiles with the pointer and compare their grid position with their screen position.',
              difficulty: 'advanced',
              status: 'published',
              experiments: ['motion-tiles'],
              body: isometric,
            },
            {
              slug: 'advanced-pathfinding',
              title: 'Pathfinding',
              summary:
                'Compare shortest routes by step count and terrain cost.',
              introduction:
                'Use the same start and destination to compare a route with fewer steps against one with lower total cost.',
              difficulty: 'advanced',
              status: 'published',
              experiments: ['motion-search'],
              body: pathfinding,
            },
          ],
        },
        {
          title: 'Input and physics',
          lessons: [
            {
              slug: 'advanced-camera-and-microphone',
              title: 'Camera and microphone input',
              summary:
                'Turn browser camera and microphone samples into visual signals.',
              introduction:
                'Try the inputs independently. Track a color region with video and use the audio data to drive a meter.',
              difficulty: 'advanced',
              status: 'published',
              experiments: ['motion-sound', 'motion-tracker'],
              body: mediaInput,
            },
            {
              slug: 'advanced-numerical-integration',
              title: 'Numerical integration',
              summary:
                'Compare integrators and enforce distance constraints in a rope.',
              introduction:
                'Run the same motion through different stepping rules, then move the anchor of a Verlet rope.',
              difficulty: 'advanced',
              status: 'published',
              experiments: ['motion-integration', 'motion-rope'],
              body: integration,
            },
          ],
        },
      ],
    },
    {
      slug: 'advanced-graphics',
      title: 'Advanced graphics',
      summary:
        'Project 3D objects, edit textured meshes, write a shader filter, and scrub a tween timeline.',

      sections: [
        {
          title: 'Projection and rendering',
          lessons: [
            {
              slug: 'advanced-3d-transforms-and-perspective',
              title: '3D transforms and perspective',
              summary:
                'Transform a 3D cube and project it with a camera field of view.',
              introduction:
                'Rotate a cube and change the field of view to see how view-space depth affects its projected size.',
              difficulty: 'advanced',
              status: 'published',
              experiments: ['motion-camera'],
              body: perspective,
            },
            {
              slug: 'advanced-drawing-paths-and-meshes',
              title: 'Drawing paths and textured meshes',
              summary:
                'Distinguish what a drawing path controls from what a mesh controls.',
              introduction:
                'Move a curve handle and a textured mesh vertex, then compare how each edit changes the result.',
              difficulty: 'advanced',
              status: 'published',
              experiments: ['motion-curve', 'motion-texture'],
              body: meshes,
            },
            {
              slug: 'advanced-fragment-shaders-and-filters',
              title: 'Fragment shaders and filters',
              summary:
                'Use a fragment shader to sample a texture at transformed coordinates.',
              introduction:
                'Move the center of a local twirl and see which pixels the filter changes while the scene stays in place.',
              difficulty: 'advanced',
              status: 'published',
              experiments: ['motion-kernel', 'motion-twirl'],
              body: filters,
            },
          ],
        },
        {
          title: 'Tweening',
          lessons: [
            {
              slug: 'advanced-tweens-and-timelines',
              title: 'Tweens and timelines',
              summary:
                'Evaluate a sequence of tweens from a single timeline position.',
              introduction:
                'Scrub and replay the same timeline to see how position, scale, and rotation respond to one time value.',
              difficulty: 'advanced',
              status: 'published',
              experiments: ['motion-tween'],
              body: tweens,
            },
          ],
        },
      ],
    },
  ],
}
