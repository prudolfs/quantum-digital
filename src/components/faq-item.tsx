import { ChevronRight } from 'lucide-react'
import { AnimatedDetails } from '@/components/animated-details'

export function FaqItem({
  question,
  answer,
  heading = false,
}: {
  question: string
  answer: React.ReactNode
  heading?: boolean
}) {
  return (
    <AnimatedDetails
      name="faq"
      summary={
        <>
          <ChevronRight className="faq-icon" aria-hidden="true" />
          {heading ? <h3>{question}</h3> : <span>{question}</span>}
        </>
      }
    >
      <p className="body-copy">{answer}</p>
    </AnimatedDetails>
  )
}
