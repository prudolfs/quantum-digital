## State ownership

Props and state are read-only snapshots for the current render. Keep individual controls and drafts local. Lift state when two views edit the same value, and use a reducer when transitions such as undo and redo need one set of rules. Context distributes values through a subtree, for example a locale or appearance preference. Zustand can hold shared client state across features when local state and context no longer express ownership clearly. Subscribe to stable slices. Keep fetched records in a query cache. [React state and reducers](/learn/software-engineering/react-state-and-reducers)

Effects synchronize with platform subscriptions and timers. Pair setup with cleanup. A ref holds an imperative handle without triggering renders, for example a `TextInput` handle for focus. Custom Hooks share logic, and older class or higher-order-component wrappers can often be reduced to a function and a Hook when migrating.

## Native form behavior

A controlled `TextInput` uses `value` and `onChangeText`. Use a visible label, an accessible name, a suitable keyboard, and a clear submit action. Add `KeyboardAvoidingView` or scrolling when the keyboard can cover fields. Keep drafts and cursor position stable during validation. Multi-step forms need one draft and validation for the current step, then validation of the full payload before submission.

TanStack Form tracks field state and submission. TypeScript describes expected data and Zod parses values received at runtime. Parse at submission to obtain the normalized value, and validate again at the server boundary when persisting real data. [TanStack Form validation](https://tanstack.com/form/latest/docs/framework/react/guides/validation) · [Zod](https://zod.dev/)

<!-- learn:experiment react-native-forms-and-state -->

## Example · Validate a display name

Install `@tanstack/react-form@1` and `zod@4` and save both files. Keeping the schema outside the screen lets [the testing lesson](/learn/software-engineering/react-native-testing-and-diagnostics) exercise it in Vitest without native dependencies. Enter a one-character name and save to see the validation message. Enter a longer name to preview the normalized value.

```ts
// src/features/profile/schema.ts
import { z } from 'zod'

export const profile = z.object({
  displayName: z.string().trim().min(2, 'Enter at least two characters.'),
})
```

```tsx
// src/app/index.tsx
import { useState } from 'react'
import { KeyboardAvoidingView, Platform, Text, TextInput, View } from 'react-native'
import { useForm } from '@tanstack/react-form'
import { Action, Copy, Heading, Page } from '../components/lab'
import { profile } from '../features/profile/schema'

export default function ProfileScreen() {
  const [saved, setSaved] = useState('')
  const form = useForm({
    defaultValues: { displayName: '' },
    validators: { onChange: profile },
    onSubmit: ({ value }) => setSaved(profile.parse(value).displayName),
  })

  return (
    <Page>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} className="gap-4">
        <Heading>Practice profile</Heading>
        <form.Field name="displayName">
          {(field) => {
            const error = field.state.meta.isTouched ? field.state.meta.errors[0]?.message : undefined
            return (
              <View className="gap-2">
                <Copy>Display name</Copy>
                <TextInput
                  accessibilityLabel="Display name"
                  autoComplete="nickname"
                  className="min-h-12 rounded-md border border-slate-500 bg-white px-3 py-2 text-base text-slate-900"
                  onBlur={field.handleBlur}
                  onChangeText={field.handleChange}
                  onSubmitEditing={() => void form.handleSubmit()}
                  returnKeyType="done"
                  value={field.state.value}
                />
                {error && <Text accessibilityRole="alert" className="text-red-800 dark:text-red-300">{error}</Text>}
              </View>
            )
          }}
        </form.Field>
        <form.Subscribe selector={(state) => state.isSubmitting}>
          {(busy) => <Action label="Save profile" disabled={busy} onPress={() => void form.handleSubmit()} />}
        </form.Subscribe>
        <Text accessibilityLiveRegion="polite" className="text-base text-slate-700 dark:text-slate-200">
          {saved ? `Saved as ${saved}.` : ''}
        </Text>
      </KeyboardAvoidingView>
    </Page>
  )
}
```

## Related lessons

For the browser version of input ownership and runtime schemas, see [Forms and validation](/learn/software-engineering/react-forms-and-validation).

## Example setup

Use the practice project from [Expo, native components, and layout](/learn/software-engineering/react-native-expo-and-native-layout) and follow the file and dependency instructions in this lesson.
