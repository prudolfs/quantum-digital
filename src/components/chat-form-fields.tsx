import { createFormHook, createFormHookContexts } from '@tanstack/react-form'
import { useId, type ChangeEvent } from 'react'
import { Field, FieldError, FieldLabel } from './ui/field'
import { Input } from './ui/input'
import { Textarea } from './ui/textarea'

const { fieldContext, formContext, useFieldContext } = createFormHookContexts()

function TextField({
  label,
  type = 'text',
  autoComplete,
  required,
  rows,
  maxLength,
  describedBy,
}: {
  label: string
  type?: 'text' | 'email'
  autoComplete?: 'name' | 'email'
  required?: boolean
  rows?: number
  maxLength?: number
  describedBy?: string
}) {
  const field = useFieldContext<string | undefined>()
  const id = useId()
  const errors = field.state.meta.errors
  const invalid = errors.length > 0
  const props = {
    id,
    name: field.name,
    required,
    maxLength,
    value: field.state.value ?? '',
    onBlur: field.handleBlur,
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      field.handleChange(event.target.value),
    'aria-invalid': invalid || undefined,
    'aria-describedby':
      [describedBy, invalid && `${id}-error`].filter(Boolean).join(' ') ||
      undefined,
  }

  return (
    <Field data-invalid={invalid || undefined}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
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
