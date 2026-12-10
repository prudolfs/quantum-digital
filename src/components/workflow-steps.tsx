export function WorkflowSteps({
  steps,
  label = 'Workflow steps',
}: {
  steps: readonly { title: string; description: string }[]
  label?: string
}) {
  return (
    <ol
      className="work-steps"
      data-steps={steps.length}
      role="list"
      aria-label={label}
    >
      {steps.map((step, index) => (
        <li className="work-step" key={step.title}>
          <h3 className="work-step-heading">
            <span className="work-step-number" aria-hidden="true">
              {String(index + 1).padStart(2, '0')}
            </span>
            <span>{step.title}</span>
          </h3>
          <p>{step.description}</p>
        </li>
      ))}
    </ol>
  )
}
