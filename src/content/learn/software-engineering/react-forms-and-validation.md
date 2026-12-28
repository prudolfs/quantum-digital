## Choose who owns the input

A controlled field receives its current value through `value` or `checked`, and reports changes through an event. Keep that value defined for the lifetime of the input. An uncontrolled field keeps its value in the DOM. Use `defaultValue` or `defaultChecked` for initialization and read the value with `FormData` when submitting. Controlled fields help when typing affects the rest of the interface. Native fields and `FormData` are enough for many short forms.

Use a label, expose validation errors with `aria-invalid` and `aria-describedby`, and keep submit and step-navigation buttons distinct. For a wizard, keep one draft across steps, validate the active step before moving forward, then validate the whole payload before saving. For reusable fields, pass HTML input props and support the expected label, description, and ref. React 19 allows function components to receive `ref` as a prop. [React input](https://react.dev/reference/react-dom/components/input)

## Runtime schemas and pending states

TypeScript checks code at build time. Zod checks values that actually arrive from a form, URL, or API. TanStack Form accepts a Zod 4 schema through Standard Schema. Use `parse` or `safeParse` at submission to obtain the transformed output. Form validation alone leaves the draft values as entered. Validate again at the server boundary when saving real data. [TanStack Form validation](https://tanstack.com/form/latest/docs/framework/react/guides/validation) · [Zod](https://zod.dev/)

For a small form, React also supports a function as the `action` prop. Pair it with `useActionState` for the action result and pending flag, and use `useFormStatus` in a child inside the form to read its status. `useOptimistic` can display a predicted result while the action runs. Reconcile with the authoritative result when it completes. [React form actions](https://react.dev/reference/react-dom/components/form) · [Optimistic state](https://react.dev/reference/react/useOptimistic)

A portal renders DOM under a different parent while preserving React context and event propagation through the React tree. For a modal, a portal alone leaves focus management and dismissal to your code. Native `dialog.showModal()` supplies modal behavior. Give the dialog a name, make dismissal available from the keyboard, and return focus to the trigger. [React portals](https://react.dev/reference/react-dom/createPortal) · [HTML dialog](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog)

<!-- learn:experiment react-forms-and-validation -->

## Example · Validate a profile form

Enter a one-character name and submit to see the validation error. Enter a longer name to preview the saved value. The example uses a local simulated save.

```tsx
// src/App.tsx
import { useState } from 'react'
import { useForm } from '@tanstack/react-form'
import { z } from 'zod'

const profileSchema = z.object({
  displayName: z.string().trim().min(2, 'Enter at least two characters.'),
})

export default function App() {
  const [savedName, setSavedName] = useState('')
  const form = useForm({
    defaultValues: { displayName: '' },
    validators: { onChange: profileSchema },
    onSubmit: async ({ value }) => {
      const profile = profileSchema.parse(value)
      await new Promise<void>((resolve) => setTimeout(resolve, 300))
      setSavedName(profile.displayName)
    },
  })

  return (
    <>
      <h1>Practice profile</h1>
      <form className="panel" onSubmit={(event) => {
        event.preventDefault()
        void form.handleSubmit()
      }}>
        <form.Field name="displayName">
          {(field) => {
            const error = field.state.meta.isTouched ? field.state.meta.errors[0]?.message : undefined
            return (
              <div className="grid gap-1">
                <label htmlFor="display-name">Display name</label>
                <input
                  id="display-name"
                  name={field.name}
                  className="control"
                  autoComplete="nickname"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(event) => field.handleChange(event.target.value)}
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? 'display-name-error' : undefined}
                />
                {error && <p id="display-name-error" className="text-sm text-red-800" role="alert">{error}</p>}
              </div>
            )
          }}
        </form.Field>
        <form.Subscribe selector={(state) => state.isSubmitting}>
          {(pending) => (
            <button type="submit" className="button primary" disabled={pending}>
              {pending ? 'Saving…' : 'Save profile'}
            </button>
          )}
        </form.Subscribe>
        <p role="status">{savedName && `Saved as ${savedName}.`}</p>
      </form>
    </>
  )
}
```

## Related lessons

Compare HTML validation and focus handling with [Forms and state](/learn/software-engineering/react-native-forms-and-state) to see how text inputs and keyboards change the native form.

## Example setup

Use the practice project from [Components, rendering, and identity](/learn/software-engineering/react-components-and-state) and follow the file and dependency instructions in this lesson.
