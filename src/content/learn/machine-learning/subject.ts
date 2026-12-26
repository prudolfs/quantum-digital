import perceptron from './perceptron.md?raw'

export const machineLearning = {
  slug: 'machine-learning',
  title: 'Machine learning',
  summary:
    'Build up from a single decision to a network that can learn from examples.',
  topics: [
    {
      slug: 'single-decisions',
      title: 'From a single decision to a network',
      lessons: [
        {
          slug: 'perceptron',
          title: 'How a perceptron makes a decision',
          summary: 'See how one threshold changes a decision.',
          introduction:
            'A perceptron weighs two inputs and compares their combined score with a threshold.',
          difficulty: 'introductory',
          status: 'published',
          experiment: 'perceptron-threshold',
          body: perceptron,
        },
      ],
    },
  ],
}
