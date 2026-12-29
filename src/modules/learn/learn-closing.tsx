import { Link } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'
import { ActionIcon } from '@/components/action-icon'
import { ConversationSection } from '@/components/conversation-section'
import { Button } from '@/components/ui/button'

type Entry = { title: string; summary: string } & (
  | { key: string }
  | { slug: string }
)

const rover = {
  subject: 'robotics',
  lesson: 'rover-power',
  title: 'Start the motors',
  summary:
    'How much resistance can the rover tolerate before its controller resets?',
}
const controller = {
  subject: 'robotics',
  lesson: 'wheel-feedback',
  title: 'Tune the wheel speed',
  summary: 'How quickly can the wheel recover when the load changes?',
}
const drive = {
  subject: 'robotics',
  lesson: 'differential-drive',
  title: 'Steer the rover',
  summary: 'How can the rover turn without moving its midpoint?',
}
const square = {
  subject: 'robotics',
  lesson: 'wheel-odometry',
  title: 'Drive a square',
  summary:
    'How far from the start will the rover finish if one wheel is 3% larger?',
}
const scan = {
  subject: 'robotics',
  lesson: 'lidar-scan',
  title: 'Scan a doorway',
  summary: 'Which cells stay hidden until the rover crosses the threshold?',
}
const coverage = {
  subject: 'robotics',
  lesson: 'camera-coverage',
  title: 'Map the canopy',
  summary: 'How much detail can the camera keep while covering every row?',
}
const mixer = {
  subject: 'robotics',
  lesson: 'rotor-mixing',
  title: 'Mix the rotor forces',
  summary: 'Which pair turns the nose while keeping the frame level?',
}
const hover = {
  subject: 'robotics',
  lesson: 'quadcopter-hover',
  title: 'Hold a hover',
  summary:
    'Can you stop a descending quadcopter by matching its weight with thrust?',
}
const threshold = {
  subject: 'machine-learning',
  lesson: 'perceptron',
  title: 'Move the threshold',
  summary:
    'Keep the inputs fixed. How far can you move the threshold before the prediction flips?',
}
const launch = {
  subject: 'animation-and-physics',
  lesson: 'position-velocity-and-time',
  title: 'Aim a launch',
  summary:
    'Save a trajectory, then change only the vertical velocity. Can you hit the far wall at a different height in the same time?',
}
const pressure = {
  subject: 'software-engineering',
  lesson: 'node-streams-and-backpressure',
  title: 'Balance a stream',
  summary:
    'Make the writer faster than the reader. Compare the queue with backpressure on and off.',
}
const ranking = {
  subject: 'software-engineering',
  lesson: 'ai-hybrid-retrieval',
  title: 'Choose the evidence',
  summary:
    'An API cursor expired after 16 minutes. How many search results do you need to explain why?',
}
const gradient = {
  subject: 'machine-learning',
  lesson: 'gradient-descent',
  title: 'Tune the learning rate',
  summary:
    'Try a bigger step down the loss curve. How large can you make it before you overshoot the minimum?',
}

type LessonContext = {
  path: string
  slug: string
  previous?: string
  next?: string
}

function related(
  subject: string,
  { path, slug, previous, next }: LessonContext,
) {
  const available = (candidate: typeof threshold) =>
    ![slug, previous, next].includes(candidate.lesson)
  if (subject === rover.subject) {
    if (path === 'drone-missions') return available(coverage) ? coverage : hover
    if (path === 'quadcopter-flight')
      return available(mixer) ? mixer : available(hover) ? hover : drive
    if (slug === rover.lesson) return controller
    if (slug === controller.lesson) return drive
    if (path === 'perception-and-navigation')
      return available(scan) ? scan : square
    if (path === 'mobile-robots')
      return available(square)
        ? square
        : slug === square.lesson
          ? controller
          : hover
    return available(rover) ? rover : controller
  }
  if (subject === launch.subject) return available(launch) ? launch : pressure
  if (subject === threshold.subject)
    return available(gradient) ? gradient : threshold
  const preferred = path.startsWith('applied-ai/') ? ranking : pressure
  if (available(preferred)) return preferred
  return preferred === pressure ? ranking : pressure
}

export function LearnClosing({
  subject,
  entry,
  lesson,
}: {
  subject: string
  entry?: Entry
  lesson?: LessonContext
}) {
  const challenge = lesson ? related(subject, lesson) : threshold
  const destination = entry ?? challenge
  const link =
    entry && 'key' in entry ? (
      <Link
        to="/learn/$subject/topics/$"
        params={{ subject, _splat: entry.key }}
      />
    ) : (
      <Link
        to="/learn/$subject/$lesson"
        params={
          entry
            ? { subject, lesson: entry.slug }
            : { subject: challenge.subject, lesson: challenge.lesson }
        }
        hash={entry ? undefined : 'experiment'}
      />
    )
  return (
    <ConversationSection
      key={lesson?.slug ?? destination.title}
      id="learn-next"
      eyebrow={
        entry
          ? 'A place to start'
          : lesson
            ? 'Related experiment'
            : 'Your first experiment'
      }
      heading={entry ? 'Where to' : 'What happens'}
      highlight={entry ? 'begin?' : 'if you change one thing?'}
      description={destination.summary}
    >
      <Button
        render={link}
        nativeButton={false}
        role="link"
        variant="text"
        size="lg"
      >
        {entry && 'Start with '}
        {destination.title} <ActionIcon icon={ArrowRight} />
      </Button>
    </ConversationSection>
  )
}
