import recognizeDigits from './recognizing-handwritten-digits.md?lesson'
import batchBackpropagation from './digit-classifier-backpropagation.md?lesson'
import improveLearning from './improving-learning.md?lesson'
import universalApproximation from './universal-approximation.md?lesson'
import trainDeepNetworks from './training-deep-networks.md?lesson'
import convolutionalNetworks from './convolutional-networks.md?lesson'

export const neuralNetworksWithPython = {
  slug: 'neural-networks-with-python',
  title: 'Neural networks with Python',
  summary:
    'Train a digit classifier with NumPy, check gradients across a batch, and pick a model using validation data.',
  nextPath: 'deep-learning',
  lessons: [
    {
      slug: 'recognizing-handwritten-digits',
      title: 'Recognizing handwritten digits',
      summary:
        'Train a dense network and compare it with a majority-class baseline.',
      introduction:
        'The foundations capstone follows one update by hand. Here you will use the same operations on batches of 8×8 handwritten digits and check how well the classifier handles examples it has never seen.',
      difficulty: 'intermediate',
      status: 'published',
      experiments: ['recognizing-handwritten-digits', 'batch-tail'],
      body: recognizeDigits,
    },
    {
      slug: 'digit-classifier-backpropagation',
      title: 'Backpropagation',
      summary:
        'Compute gradients for a batch and verify them with finite differences.',
      introduction:
        'Follow the shapes of the activations, weights, and errors through a batch. Then check each parameter of a tiny model against a numerical gradient.',
      difficulty: 'intermediate',
      status: 'published',
      experiments: ['digit-classifier-backpropagation'],
      body: batchBackpropagation,
    },
    {
      slug: 'improving-learning',
      title: 'Improving how networks learn',
      summary:
        'Train with softmax cross-entropy and compare L2 penalties on the validation split.',
      introduction:
        'Use the same digit data to study what changes when the loss and regularization change. Choose a checkpoint on validation data before looking at the test split.',
      difficulty: 'intermediate',
      status: 'published',
      experiments: ['improving-learning', 'softmax-offset'],
      body: improveLearning,
    },
  ],
}

export const deepLearning = {
  slug: 'deep-learning',
  title: 'Deep learning',
  summary:
    'Construct approximations, trace gradients through depth, and train a convolutional network on the same digits.',
  sections: [
    {
      title: 'Expressivity and depth',
      lessons: [
        {
          slug: 'universal-approximation',
          title: 'Universal approximation',
          summary:
            'Construct a curve from sigmoid bumps and compare it with ReLU interpolation.',
          introduction:
            'Build two approximations to the same target from sampled points. Use their errors to separate the ability to represent a function from the problem of finding the weights by training.',
          difficulty: 'intermediate',
          status: 'published',
          experiments: ['universal-approximation', 'relu-knots'],
          body: universalApproximation,
        },
        {
          slug: 'training-deep-networks',
          title: 'Why deep networks are hard to train',
          summary:
            'Measure how gradient scale changes across sigmoid, ReLU, and residual networks.',
          introduction:
            'Send the same gradient probe backward through three untrained networks. Compare what reaches the input as the number of layers grows.',
          difficulty: 'intermediate',
          status: 'published',
          experiments: ['training-deep-networks', 'residual-path'],
          body: trainDeepNetworks,
        },
      ],
    },
    {
      title: 'Convolutional networks',
      lessons: [
        {
          slug: 'convolutional-networks',
          title: 'Convolutional networks and modern deep learning',
          summary:
            'Track image tensor shapes and train a small PyTorch classifier.',
          introduction:
            'Use the same digit splits as the dense model. Follow image channels through convolution and pooling, then evaluate the trained classifier on held-out digits.',
          difficulty: 'intermediate',
          status: 'published',
          experiments: ['convolutional-networks', 'pool-dimensions'],
          body: convolutionalNetworks,
        },
      ],
    },
  ],
}
