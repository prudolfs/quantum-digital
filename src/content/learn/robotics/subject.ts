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
        'Follow current through a circuit and see how a motor affects the power supply.',
      nextPath: 'quadcopter-flight',
      lessons: [
        {
          slug: 'rover-power',
          title: 'Why does the rover restart?',
          summary:
            'Find the resistance that causes a controller to reset when the motors start.',
          introduction:
            'The wheels turn freely on the bench. Set the rover on the floor and its controller restarts. The first clue is a voltage dip that lasts less than a second.',
          difficulty: 'introductory',
          status: 'published',
          experiments: ['rover-power'],
          body: rover,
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
