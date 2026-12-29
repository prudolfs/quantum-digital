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
    'Trace a power drop in a rover and balance a quadcopter carrying a camera.',
  paths: [
    {
      slug: 'electronics-essentials',
      title: 'Electronics essentials',
      summary:
        'Trace current, diagnose power dips and turn sensor signals into numbers.',
      nextPath: 'quadcopter-flight',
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
      slug: 'quadcopter-flight',
      title: 'Quadcopter flight',
      summary:
        'Explore how rotor thrust, payload and velocity affect a quadcopter in flight.',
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
      ],
    },
  ],
}
