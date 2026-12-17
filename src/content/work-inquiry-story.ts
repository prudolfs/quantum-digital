import type { WorkStory } from '../../shared/work-story'

export const inquiryStory: WorkStory = {
  headline: 'From the first question',
  highlight: 'to the next follow-up.',
  experience: 'Inquiry intake, triage and follow-up',
  stack: 'React · TanStack Start · Convex · AI SDK',
  workflowHeading: 'Follow one inquiry through the inbox.',
  workflowIntro:
    'Mara merges stock reports from three warehouses every Friday. Her question starts in the website chat and reaches the board with the conversation attached.',
  steps: [
    {
      title: 'Find the inquiry.',
      description:
        'Open Mara’s card from the board. The submitted brief and contact details travel with it as its status changes.',
    },
    {
      title: 'Read the recap.',
      description:
        'Scan the requirements and open questions, then check the original conversation before deciding what to ask.',
    },
    {
      title: 'Record a detail.',
      description:
        'Leave a private note about the different product codes used at two warehouses.',
    },
    {
      title: 'Prepare a follow-up.',
      description:
        'Ask the assistant what evidence would help estimate the work. The operator decides what to send to Mara.',
    },
  ],
  evidenceHeading: 'Inside the inquiry workspace.',
  evidenceIntro:
    'Four captures of the actual admin interface follow the same inquiry. Names, messages, the conversation summary and the assistant reply are fictional examples.',
  evidence: [
    {
      title: 'Triage the board',
      description:
        'Mara’s stock-report inquiry sits in Contacted while new requests and closed work remain visible alongside it.',
      image: '/work/inquiry-workspace/board.webp',
      alt: 'Six inquiry cards distributed across New, Contacted and Closed, with Mara Ellis in the middle column.',
      caption: 'Inquiry board',
    },
    {
      title: 'Review the conversation summary',
      description:
        'The recap separates the requirement to match products from the open question of who maintains the mapping.',
      image: '/work/inquiry-workspace/summary.webp',
      alt: 'Conversation summary listing warehouse requirements, constraints, next steps and an unanswered ownership question.',
      caption: 'Inquiry preview',
    },
    {
      title: 'Keep the original conversation close',
      description:
        'Mara explains why matching items takes time. The operator records a private reminder alongside her exact words.',
      image: '/work/inquiry-workspace/conversation.webp',
      alt: 'The saved visitor conversation on the left and a private note about product-code ownership on the right.',
      caption: 'Conversation and internal messages',
    },
    {
      title: 'Ask for help with the next question',
      description:
        'The assistant suggests requesting anonymized exports and a pair of matching rows before estimating the import.',
      image: '/work/inquiry-workspace/assistance.webp',
      alt: 'An internal AI assistant reply above the operator’s estimation question and earlier note.',
      caption: 'AI assistance',
    },
  ],
  decisionsHeading: 'Keep the source within reach.',
  decisionsIntro:
    'A short recap helps with triage. The original conversation still matters when a detail could change the scope.',
  decisions: [
    {
      title: 'Capture the conversation at submission.',
      description:
        'The transcript records what the visitor had shared when they confirmed the inquiry.',
    },
    {
      title: 'Keep follow-up work private.',
      description:
        'Internal notes and AI replies belong to the operator’s thread. The visitor conversation stays available for reference.',
    },
  ],
  closingHeading: 'What does your team need',
  closingHighlight: 'before it can follow up?',
  closingDescription:
    'Bring the queue, inbox or handoff that shapes your day. We can look at where better context would help.',
  chatLabel: 'Discuss your workflow',
}
