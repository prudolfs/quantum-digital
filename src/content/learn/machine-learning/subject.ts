import activationFunctions from './activation-functions.md?lesson'
import backpropagation from './backpropagation.md?lesson'
import forwardPropagation from './forward-propagation.md?lesson'
import generalization from './generalization.md?lesson'
import gradientDescent from './gradient-descent.md?lesson'
import lossFunctions from './loss-functions.md?lesson'
import networkCapstone from './train-a-small-network.md?lesson'
import perceptron from './perceptron.md?lesson'
import {
  deepLearning,
  neuralNetworksWithPython,
} from './python-and-deep-learning'

export const machineLearning = {
  slug: 'machine-learning',
  title: 'Machine learning',
  summary:
    'Trace a small network by hand, train a Python digit classifier, and see what changes with depth and convolution.',
  paths: [
    {
      slug: 'neural-networks',
      title: 'Neural networks',
      summary:
        'Follow a prediction, trace how its error changes the weights and check what the model learns.',
      nextPath: 'neural-networks-with-python',
      sections: [
        {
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
              experiments: ['perceptron-threshold'],
              body: perceptron,
            },
            {
              slug: 'activation-functions',
              title: 'What an activation changes',
              summary:
                'Compare three ways to turn the same score into an output.',
              introduction:
                'The weighted sum and bias give a unit one number. The activation determines what it passes forward.',
              difficulty: 'introductory',
              status: 'published',
              experiments: ['activation-curves'],
              body: activationFunctions,
            },
            {
              slug: 'forward-propagation',
              title: 'Follow a prediction through a network',
              summary:
                'Trace two inputs through a hidden layer to one prediction.',
              introduction:
                'Each layer passes its outputs to the next. Step through the network and see where a change first shows up.',
              difficulty: 'introductory',
              status: 'published',
              experiments: ['forward-pass'],
              body: forwardPropagation,
            },
          ],
        },
        {
          title: 'How models learn',
          lessons: [
            {
              slug: 'loss-functions',
              title: 'How wrong was that prediction?',
              summary: 'Turn errors on individual examples into one loss.',
              introduction:
                'A known target lets us measure how far a prediction missed. Squared error gives larger misses more weight.',
              difficulty: 'introductory',
              status: 'published',
              experiments: ['squared-error'],
              body: lossFunctions,
            },
            {
              slug: 'gradient-descent',
              title: 'Take a gradient descent step',
              summary: 'Use a slope and a learning rate to change one weight.',
              introduction:
                'The slope tells you which direction lowers the loss near the current weight. The learning rate controls how far to go.',
              difficulty: 'introductory',
              status: 'published',
              experiments: ['gradient-steps'],
              body: gradientDescent,
            },
            {
              slug: 'backpropagation',
              title: 'Follow the gradient backward',
              summary: 'Trace how one weight changes the final loss.',
              introduction:
                'Reuse the network from the forward pass. Starting at the loss, work backward through each operation that depends on the chosen weight.',
              difficulty: 'intermediate',
              status: 'published',
              experiments: ['backward-pass'],
              body: backpropagation,
            },
            {
              slug: 'generalization',
              title: 'Check whether learning generalizes',
              summary:
                'Choose a checkpoint and test it on examples it has never seen.',
              introduction:
                'A lower training loss can hide worsening predictions on unseen examples. Compare the curves before choosing where to stop.',
              difficulty: 'intermediate',
              status: 'published',
              experiments: ['training-run'],
              body: generalization,
            },
          ],
        },
        {
          title: 'Put it together',
          lessons: [
            {
              slug: 'train-a-small-network',
              title: 'Train and test a small neural network',
              summary:
                'Follow one prediction through training and evaluate the result on unseen inputs.',
              introduction:
                'Use the same two-input network to choose a practice exercise from accuracy and confidence scores.',
              difficulty: 'intermediate',
              status: 'published',
              experiments: ['network-capstone'],
              body: networkCapstone,
            },
          ],
        },
      ],
    },
    neuralNetworksWithPython,
    deepLearning,
  ],
}
