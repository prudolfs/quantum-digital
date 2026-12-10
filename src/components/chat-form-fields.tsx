import {
  createFormHook,
  createFormHookContexts,
  useSelector,
} from '@tanstack/react-form'
import { useId, type ChangeEvent, type FocusEvent } from 'react'
import { Field, FieldError, FieldLabel } from './ui/field'
import { Input } from './ui/input'
import { Textarea } from './ui/textarea'

const { fieldContext, formContext, useFieldContext } = createFormHookContexts()

function TextField({
  label,
  type = 'text',
  autoComplete,
  required,
  showRequiredMark,
  rows,
  maxLength,
  describedBy,
}: {
  label: string
  type?: 'text' | 'email'
  autoComplete?: 'name' | 'email'
  required?: boolean
  showRequiredMark?: boolean
  rows?: number
  maxLength?: number
  describedBy?: string
}) {
  const field = useFieldContext<string | undefined>()
  const submitted = useSelector(
    field.form.store,
    (state) => state.submissionAttempts > 0,
  )
  const id = useId()
  const errors = field.state.meta.errors
  const invalid = errors.length > 0 && (field.state.meta.isBlurred || submitted)
  const props = {
    id,
    name: field.name,
    required,
    maxLength,
    value: field.state.value ?? '',
    onBlur: (event: FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const next = event.relatedTarget
      // Submission validates the whole form. Avoid moving the submit button
      // with a new inline error while the pointer is over it.
      if (
        next instanceof HTMLButtonElement &&
        next.type === 'submit' &&
        next.form === event.currentTarget.form
      )
        return
      field.handleBlur()
    },
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      field.handleChange(event.target.value),
    'aria-invalid': invalid || undefined,
    'aria-describedby':
      [describedBy, invalid && `${id}-error`].filter(Boolean).join(' ') ||
      undefined,
  }

  return (
    <Field data-invalid={invalid || undefined}>
      <FieldLabel htmlFor={id}>
        {required && showRequiredMark ? (
          <span>
            {label}
            <span className="text-action-secondary" aria-hidden="true">
              {' *'}
            </span>
          </span>
        ) : (
          label
        )}
      </FieldLabel>
      {rows ? (
        <Textarea {...props} rows={rows} />
      ) : (
        <Input {...props} type={type} autoComplete={autoComplete} />
      )}
      {invalid && <FieldError id={`${id}-error`} errors={errors} />}
    </Field>
  )
}

export const { useAppForm: useChatForm } = createFormHook({
  fieldContext,
  formContext,
  fieldComponents: { TextField },
  formComponents: {},
})
