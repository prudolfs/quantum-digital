import motion from './position-velocity-and-time.md?lesson'

export const animationAndPhysics = {
  slug: 'animation-and-physics',
  title: 'Animation and physics',
  summary:
    'Turn position, velocity and acceleration into motion you can step through and measure.',
  paths: [
    {
      slug: 'motion-in-typescript',
      title: 'Motion in TypeScript',
      summary:
        'Start with one moving object and see how time changes the update you write.',
      lessons: [
        {
          slug: 'position-velocity-and-time',
          title: 'Make motion independent of frame rate',
          summary:
            'Compare frame-count and elapsed-time updates for one accelerating object.',
          introduction:
            'Put the same object on two tracks. Give it the same starting speed and watch what happens when the frame rate changes.',
          difficulty: 'introductory',
          status: 'published',
          experiment: 'frame-rate-motion',
          body: motion,
        },
      ],
    },
  ],
}
