import waypoints from './drone-waypoints.md?lesson'
import coverage from './camera-coverage.md?lesson'
import energy from './return-energy.md?lesson'
import log from './inspection-log.md?lesson'
import tilt from './quadcopter-tilt.md?lesson'
import mixer from './rotor-mixing.md?lesson'
import loops from './flight-control.md?lesson'
import horizon from './horizon-drift.md?lesson'
import lidar from './lidar-scan.md?lesson'
import stereo from './stereo-depth.md?lesson'
import closure from './loop-closure.md?lesson'
import clearance from './costmap.md?lesson'
import pursuit from './path-tracking.md?lesson'
import drive from './differential-drive.md?lesson'
import frames from './sensor-frames.md?lesson'
import odometry from './wheel-odometry.md?lesson'
import timing from './sensor-timing.md?lesson'
import fusion from './heading-fusion.md?lesson'
import switching from './motor-switch.md?lesson'
import bridge from './motor-bridge.md?lesson'
import gearing from './motor-gearing.md?lesson'
import encoder from './wheel-encoder.md?lesson'
import feedback from './wheel-feedback.md?lesson'
import led from './led-circuit.md?lesson'
import meter from './measuring-current.md?lesson'
import divider from './voltage-divider.md?lesson'
import button from './button-bounce.md?lesson'
import light from './light-sensor.md?lesson'
import rover from './rover-power.md?lesson'
import hover from './quadcopter-hover.md?lesson'

export const robotics = {
  slug: 'robotics',
  title: 'Robotics',
  summary:
    'Trace a circuit, steer a rover, estimate its position and balance a quadcopter in flight.',
  paths: [
    {
      slug: 'electronics-essentials',
      title: 'Electronics essentials',
      summary:
        'Trace current, diagnose power dips and turn sensor signals into numbers.',
      nextPath: 'motors-and-feedback',
      lessons: [
        {
          slug: 'led-circuit',
          title: 'Why does the LED stay dark?',
          summary:
            'Trace a complete loop and find out why a closed switch can still leave the LED dark.',
          introduction:
            'The rover’s status light is off. Before changing the software, check whether current can get from the battery through the LED and back.',
          difficulty: 'introductory',
          status: 'published',
          experiments: ['led-circuit'],
          body: led,
        },
        {
          slug: 'measuring-current',
          title: 'How much current flows?',
          summary:
            'Place two virtual meters and compare voltage, current and power.',
          introduction:
            'You double the resistance in a test circuit. Will the meter reading halve, stay the same or double? That depends on what you measure.',
          difficulty: 'introductory',
          status: 'published',
          experiments: ['measuring-current'],
          body: meter,
        },
        {
          slug: 'voltage-divider',
          title: 'Where does the voltage go?',
          summary:
            'Move a probe along a voltage divider and see what changes when a load draws current.',
          introduction:
            'The rover needs a halfway voltage. Two equal resistors give exactly that until you connect a device to read it.',
          difficulty: 'introductory',
          status: 'published',
          experiments: ['voltage-divider', 'divider-load'],
          body: divider,
        },
        {
          slug: 'rover-power',
          title: 'Why does the rover restart?',
          summary:
            'Find the resistance that causes a controller to reset when the motors start.',
          introduction:
            'The wheels turn freely on the bench. Set the rover on the floor and its controller restarts. The first clue is a voltage dip that lasts less than a second.',
          difficulty: 'introductory',
          status: 'published',
          experiments: ['rover-power', 'capacitor-pulse'],
          body: rover,
        },
        {
          slug: 'button-bounce',
          title: 'Why does the button trigger twice?',
          summary:
            'Separate a floating input from contact bounce and tune a debounce interval.',
          introduction:
            'You press Start once. The rover starts and immediately stops. Look at the electrical signal behind that single press.',
          difficulty: 'introductory',
          status: 'published',
          experiments: ['button-bounce'],
          body: button,
        },
        {
          slug: 'light-sensor',
          title: 'How does light become a number?',
          summary:
            'Follow a sensor voltage into a digital code and find where the reading loses detail.',
          introduction:
            'The light changes smoothly, yet the value in your program jumps in steps. Sometimes it stops changing altogether.',
          difficulty: 'introductory',
          status: 'published',
          experiments: ['light-sensor'],
          body: light,
        },
      ],
    },
    {
      slug: 'motors-and-feedback',
      title: 'Motors and feedback',
      summary:
        'Drive a wheel, measure its speed and keep it steady as the load changes.',
      nextPath: 'mobile-robots',
      lessons: [
        {
          slug: 'motor-switch',
          title: 'How does a small signal switch a motor?',
          summary:
            'Follow the gate signal and find where winding current goes at switch-off.',
          introduction:
            'A processor pin tells the rover when to move. The motor needs much more current than that pin supplies. How can one control the other?',
          difficulty: 'intermediate',
          status: 'published',
          experiments: ['motor-switch'],
          body: switching,
        },
        {
          slug: 'motor-bridge',
          title: 'How does a wheel reverse?',
          summary:
            'Choose a bridge state, then use pulse width to change wheel speed.',
          introduction:
            'The rover reaches the end of an aisle. You can let the wheels coast, brake them or drive them backward. The difference starts with four switches.',
          difficulty: 'intermediate',
          status: 'published',
          experiments: ['motor-bridge', 'motor-pwm'],
          body: bridge,
        },
        {
          slug: 'motor-gearing',
          title: 'Why does the wheel slow down uphill?',
          summary:
            'Compare torque, speed and power as a loaded rover approaches stall.',
          introduction:
            'The same motor command that carried the rover across a flat floor barely gets it up a ramp. Would a larger reduction make it faster?',
          difficulty: 'intermediate',
          status: 'published',
          experiments: ['motor-gearing'],
          body: gearing,
        },
        {
          slug: 'wheel-encoder',
          title: 'How fast is the wheel really turning?',
          summary:
            'Count encoder edges and choose a measurement window for slow motion.',
          introduction:
            'The rover crawls smoothly, but the reported speed keeps jumping between zero and twice the actual speed. Look at when each measurement begins and ends.',
          difficulty: 'intermediate',
          status: 'published',
          experiments: ['wheel-encoder'],
          body: encoder,
        },
        {
          slug: 'wheel-feedback',
          title: 'Why does speed oscillate?',
          summary:
            'Tune a speed controller and compare recovery after the motor reaches its limit.',
          introduction:
            'The rover slows as it climbs. You increase drive to compensate, then the wheel surges as it reaches the top. Which part of the controller held on to the extra effort?',
          difficulty: 'intermediate',
          status: 'published',
          experiments: ['wheel-feedback', 'motor-windup'],
          body: feedback,
        },
      ],
    },
    {
      slug: 'mobile-robots',
      title: 'Mobile robots',
      summary:
        'Steer a rover, map sensor readings and find out why a position estimate drifts.',
      nextPath: 'perception-and-navigation',
      lessons: [
        {
          slug: 'differential-drive',
          title: 'Why does the rover turn in an arc?',
          summary:
            'Set wheel speeds and track width to predict the turning radius.',
          introduction:
            'The rover needs to round the end of a greenhouse aisle. Its wheels point straight ahead. How can it steer without changing their direction?',
          difficulty: 'intermediate',
          status: 'published',
          experiments: ['differential-drive'],
          body: drive,
        },
        {
          slug: 'sensor-frames',
          title: 'Where is the obstacle on the map?',
          summary:
            'Transform one range reading from sensor coordinates to the rover and then to the map.',
          introduction:
            'The sensor sees something a metre ahead. Its idea of “ahead” changes every time the rover turns.',
          difficulty: 'intermediate',
          status: 'published',
          experiments: ['sensor-frames'],
          body: frames,
        },
        {
          slug: 'wheel-odometry',
          title: 'Why does the rover miss its starting point?',
          summary:
            'Compare a persistent wheel-size error with a single loss of traction.',
          introduction:
            'The wheel encoders say the rover has completed a square and returned to the starting mark. The rover is almost a metre away. Which measurement went wrong?',
          difficulty: 'intermediate',
          status: 'published',
          experiments: ['wheel-odometry', 'wheel-slip'],
          body: odometry,
        },
        {
          slug: 'sensor-timing',
          title: 'Why is a good measurement sometimes wrong?',
          summary:
            'Map the same range reading using the pose at capture and the pose at receipt.',
          introduction:
            'A wall appears in two places when the rover drives past it twice. The range readings look accurate. Check which moment each reading describes.',
          difficulty: 'intermediate',
          status: 'published',
          experiments: ['sensor-timing'],
          body: timing,
        },
        {
          slug: 'heading-fusion',
          title: 'Which sensor should we trust?',
          summary:
            'Combine a drifting gyro with noisy heading fixes and inspect each correction.',
          introduction:
            'The gyro gives a smooth turn but slowly loses track of direction. An absolute reading jumps around. How much should each new reading change the estimate?',
          difficulty: 'intermediate',
          status: 'published',
          experiments: ['heading-fusion'],
          body: fusion,
        },
      ],
    },
    {
      slug: 'perception-and-navigation',
      title: 'Perception and navigation',
      summary:
        'Map the greenhouse, check a doorway and guide a loaded rover through the aisles.',
      nextPath: 'quadcopter-flight',
      lessons: [
        {
          slug: 'lidar-scan',
          title: 'What can a range scan tell us?',
          summary:
            'Sweep a doorway and separate free space from the parts of the room the sensor cannot see.',
          introduction:
            'The map looks empty behind a greenhouse wall. Can the rover drive there? First check which cells a laser beam actually crossed.',
          difficulty: 'intermediate',
          status: 'published',
          experiments: ['lidar-scan'],
          body: lidar,
        },
        {
          slug: 'stereo-depth',
          title: 'How do two cameras measure depth?',
          summary:
            'Triangulate a seedling and see how a single pixel changes the distance estimate.',
          introduction:
            'Two cameras see the same leaf in slightly different places. That shift tells us how far away it is and how much a bad match can cost.',
          difficulty: 'intermediate',
          status: 'published',
          experiments: ['stereo-depth'],
          body: stereo,
        },
        {
          slug: 'loop-closure',
          title: 'Why does one wall appear twice?',
          summary:
            'Correct a drifting map and test a false match between two similar aisles.',
          introduction:
            'The rover comes home to one wall. Its map shows two. Revisiting a familiar place gives us a way to correct the entire lap, provided we recognise the right place.',
          difficulty: 'intermediate',
          status: 'published',
          experiments: ['loop-closure', 'false-match'],
          body: closure,
        },
        {
          slug: 'costmap',
          title: 'Can the rover fit through that gap?',
          summary:
            'Add the tray to the footprint and find the shortest route that clears the walls.',
          introduction:
            'An empty rover slips through the doorway. Load a wide tray and the same route clips both sides. How can a planner check the whole chassis at once?',
          difficulty: 'intermediate',
          status: 'published',
          experiments: ['costmap'],
          body: clearance,
        },
        {
          slug: 'path-tracking',
          title: 'Why does the rover cut corners?',
          summary:
            'Change the steering target and trade delivery time against path accuracy.',
          introduction:
            'The route turns sharply around two planting beds. The rover starts steering before each corner. Watch the point it aims for to see why.',
          difficulty: 'intermediate',
          status: 'published',
          experiments: ['path-tracking'],
          body: pursuit,
        },
      ],
    },
    {
      slug: 'quadcopter-flight',
      title: 'Quadcopter flight',
      nextPath: 'drone-missions',
      summary:
        'Balance a payload, steer with four rotors and trace the feedback that keeps a camera level.',
      lessons: [
        {
          slug: 'quadcopter-hover',
          title: 'Can you hold a hover?',
          summary:
            'Balance thrust and weight, then find out why a descending drone keeps sinking.',
          introduction:
            'A quadcopter hangs motionless in the air. You attach a camera and keep the rotors at the same thrust. How far will the craft drop in one second?',
          difficulty: 'introductory',
          status: 'published',
          experiments: ['quadcopter-hover'],
          body: hover,
        },
        {
          slug: 'quadcopter-tilt',
          title: 'Why does flying forward cost altitude?',
          summary:
            'Split thrust into two components and compare body and map directions.',
          introduction:
            'The drone tips forward to inspect the next row. It gains speed but loses height. Where did the upward force go?',
          difficulty: 'intermediate',
          status: 'published',
          experiments: ['quadcopter-tilt', 'quadcopter-yaw'],
          body: tilt,
        },
        {
          slug: 'rotor-mixing',
          title: 'Which rotors make the craft turn?',
          summary:
            'Trade thrust between pairs to roll, pitch or yaw and find the motor limits.',
          introduction:
            'Four propellers push in the same direction. How can the drone turn its nose while keeping the camera level?',
          difficulty: 'intermediate',
          status: 'published',
          experiments: ['rotor-mixing'],
          body: mixer,
        },
        {
          slug: 'flight-control',
          title: 'Why does a position command take time?',
          summary:
            'Follow one move through position, velocity, pitch and angular rate.',
          introduction:
            'The camera needs to move one metre along a bench. The first thing to change is how fast the drone rotates. Trace the commands that connect those two events.',
          difficulty: 'intermediate',
          status: 'published',
          experiments: ['flight-control'],
          body: loops,
        },
        {
          slug: 'horizon-drift',
          title: 'Why does the horizon slowly tilt?',
          summary:
            'Compare gyro drift and gravity correction while a level rig accelerates sideways.',
          introduction:
            'The camera sits level on a test rig, yet the artificial horizon slowly rotates. A second sensor can correct the drift, until the rig starts moving sideways.',
          difficulty: 'intermediate',
          status: 'published',
          experiments: ['horizon-drift'],
          body: horizon,
        },
      ],
    },
    {
      slug: 'drone-missions',
      title: 'Drone missions',
      summary:
        'Plan a greenhouse inspection, check image coverage and trace a missed row through the flight log.',
      lessons: [
        {
          slug: 'drone-waypoints',
          title: 'Can the craft follow these waypoints?',
          summary:
            'Drag a turn and compare a sharp path with an acceleration-limited trajectory.',
          introduction:
            'The inspection plan draws a corner above the planting beds. The drone can slow down, round the corner or stop. What would it take to follow the exact lines at speed?',
          difficulty: 'intermediate',
          status: 'published',
          experiments: ['drone-waypoints'],
          body: waypoints,
        },
        {
          slug: 'camera-coverage',
          title: 'Did the camera see every plant?',
          summary:
            'Project twelve frames onto the canopy and look for gaps between passes.',
          introduction:
            'The drone flew every planned line and returned twelve sharp photos. A strip of seedlings is missing from every one. How can we see the gaps before the next run?',
          difficulty: 'intermediate',
          status: 'published',
          experiments: ['camera-coverage'],
          body: coverage,
        },
        {
          slug: 'return-energy',
          title: 'Is there enough energy to return?',
          summary:
            'Compare two routes and move the turnaround when the return wind changes.',
          introduction:
            'An extra pass would capture the last bed. The battery still shows plenty of charge, but the drone has to travel back against the wind. How much energy does that leave?',
          difficulty: 'intermediate',
          status: 'published',
          experiments: ['return-energy', 'return-headwind'],
          body: energy,
        },
        {
          slug: 'inspection-log',
          title: 'Why did the inspection miss a row?',
          summary:
            'Replay a flight log to distinguish a late arrival from a late camera trigger.',
          introduction:
            'The flight log contains four camera events for four rows. Every photo is off centre. Did the drone fall behind its command, or did the shutter fire too late?',
          difficulty: 'intermediate',
          status: 'published',
          experiments: ['inspection-log'],
          body: log,
        },
      ],
    },
  ],
}
