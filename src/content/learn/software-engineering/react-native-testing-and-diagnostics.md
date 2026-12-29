## Choose the test boundary

Use Vitest’s Node environment for reducers, parsers, and queue logic written in TypeScript. Keep the Expo app’s bundling on Metro. For native screen interactions, use React Native Testing Library with `jest-expo`, which uses Jest 30 on Expo SDK 58. Expo Router’s route testing helpers require React Native Testing Library 14 or later on this SDK. Use device tests for permission prompts, actual deep links, push delivery, and background transitions. [Vitest](https://vitest.dev/guide/) · [Expo unit testing](https://docs.expo.dev/develop/unit-testing/) · [Expo Router SDK 58 migration](https://docs.expo.dev/router/migrate/sdk-57-to-58/)

## Make screens usable across devices

Give actions accessible names, controls their roles and states, and validation messages a clear relationship to their fields. Test VoiceOver and TalkBack, large text, high contrast, dark appearance, and reduced motion. Format dates, numbers, and plurals using the user’s locale. `expo-localization` supplies device locale information. A translation layer supplies strings, and layout tests should cover right-to-left flow with logical start and end alignment. [Expo Localization](https://docs.expo.dev/versions/latest/sdk/localization/)

## Debug the layer that failed

Use React Native DevTools from Expo’s terminal for supported Hermes debugging and React profiling. For native crashes, use Xcode or Android Studio logs and collect symbolicated production reports. Error boundaries handle errors surfaced during rendering. Handle event and asynchronous failures at their own boundaries and give the user a retry path. Keep release metadata with crash reports and avoid logging credentials or private payloads. Organize route files under `src/app`, feature logic in colocated modules, and native integrations behind typed adapters. [React Native DevTools](https://reactnative.dev/docs/react-native-devtools)

<!-- learn:experiment react-native-testing-and-diagnostics -->

## Example · Test profile validation with Vitest

Save the shared schema from [the forms lesson](/learn/software-engineering/react-native-forms-and-state), then add the configuration and test below. The config assigns `*.unit.ts` files to Vitest so they stay separate from the native screen tests.

```sh
npm install -D vitest
npx vitest run
```

```ts
// vitest.config.mts
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: { environment: 'node', include: ['tests/**/*.unit.ts'] },
})
```

```ts
// tests/profile.unit.ts
import { expect, test } from 'vitest'
import { profile } from '../src/features/profile/schema'

test('trims names before saving', () => {
  expect(profile.parse({ displayName: '  Ada  ' })).toEqual({ displayName: 'Ada' })
})

test('rejects whitespace and a single character', () => {
  expect(profile.safeParse({ displayName: '   ' }).success).toBe(false)
  expect(profile.safeParse({ displayName: ' A ' }).success).toBe(false)
})

test('rejects values that are not text', () => {
  expect(profile.safeParse({ displayName: 42 }).success).toBe(false)
})
```

## Check the layout before pressing the button

A passing interaction test can still leave part of the button label outside its bounds. Try increasing the text scale before running the counter test.

<!-- learn:experiment text-scale -->

## Example · Test native counter controls

For this test, save [the Expo counter](/learn/software-engineering/react-native-expo-and-native-layout) as `src/app/index.tsx`. Set `"jest": { "preset": "jest-expo" }` in `package.json` and place the test outside the route tree.

```sh
npx expo install jest-expo jest @types/jest @testing-library/react-native --dev
npx jest --runInBand
```

```tsx
// __tests__/counter-test.tsx
import { expect, test } from '@jest/globals'
import { render, screen, userEvent } from '@testing-library/react-native'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import CounterScreen from '../src/app/index'

const initialMetrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
}

test('increments, resets, and stays at zero when decreased', async () => {
  const user = userEvent.setup()
  await render(
    <SafeAreaProvider initialMetrics={initialMetrics}>
      <CounterScreen />
    </SafeAreaProvider>,
  )
  const reset = screen.getByRole('button', { name: 'Reset' })
  expect(reset).toBeDisabled()
  await user.press(screen.getByRole('button', { name: 'Increase' }))
  expect(screen.getByText('Count: 1')).toBeOnTheScreen()
  await user.press(screen.getByRole('button', { name: 'Reset' }))
  await user.press(screen.getByRole('button', { name: 'Decrease' }))
  expect(screen.getByText('Count: 0')).toBeOnTheScreen()
  expect(screen.getByRole('button', { name: 'Reset' })).toBeDisabled()
})
```

## Related lessons

For React DOM interaction tests and shared feature logic, see [Testing and project structure](/learn/software-engineering/react-feature-boundaries).

## Example setup

Use the practice project from [Expo, native components, and layout](/learn/software-engineering/react-native-expo-and-native-layout) and follow the file and dependency instructions in this lesson.
