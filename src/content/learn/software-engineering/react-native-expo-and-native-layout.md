## Choose the Expo workflow

Expo supplies the SDK, Metro tooling, router, and build workflow used throughout this path. Expo Go contains a fixed set of native modules and works for a quick preview. A development build contains your app’s own native dependencies and configuration. It is the right environment for checking custom modules, native config plugins, or production-like linking. Changing JS can reload in Metro. Changes that alter the native binary need a rebuild. [Expo development builds](https://docs.expo.dev/develop/development-builds/introduction/)

Continuous Native Generation uses app config and config plugins to generate iOS and Android projects. Keep generated directories reproducible if you use Prebuild. If you maintain native projects by hand, apply native changes directly and avoid regenerating over them. A config plugin changes native project configuration. For a new device API, write an Expo module in Swift and Kotlin or integrate a compatible library. [Continuous Native Generation](https://docs.expo.dev/workflow/continuous-native-generation/) · [Expo Modules API](https://docs.expo.dev/modules/overview/)

## Know the rendering model

React computes the UI tree. React Native mounts platform views through Fabric and uses Yoga for layout. JSI is the interface between the JS runtime and native code, and TurboModules are the native module system based on typed specifications and generated bindings. Calls across that interface still have a cost, and long synchronous work can block its caller. React Native 0.82 and later run on the New Architecture. Older instructions for toggling it are for older releases. [React Native 0.82 release](https://reactnative.dev/blog/2025/10/08/react-native-0.82) · [Expo New Architecture guide](https://docs.expo.dev/guides/new-architecture/)

## Layout and platform behavior

Use `View`, `Text`, `Pressable`, and `TextInput` in place of HTML elements. Flexbox starts in the column direction. Use `useWindowDimensions` when the layout depends on window size, and test narrow windows, orientation changes, and enlarged text. Keep touch targets comfortably sized. Safe-area insets keep content away from notches and system UI. Platform-specific files such as `Chart.ios.tsx` or `Chart.web.tsx` are useful when the implementation changes significantly.

NativeWind maps supported utility classes onto native styles. Use complete class strings in branches so Tailwind discovers them. Use `StyleSheet` or a style prop for values measured at runtime or APIs that accept only React Native styles. Theme components with `dark:` variants and test system appearance on both platforms. [NativeWind v5 setup](https://www.nativewind.dev/v5/getting-started/installation)

<!-- learn:experiment react-native-expo-and-native-layout -->

## Example · A responsive counter

Copy to `src/app/index.tsx`. Change the window size and check that the buttons adapt. Press Increase twice quickly to observe updates based on the previous state.

```tsx
// src/app/index.tsx
import { useState } from 'react'
import { Text, View, useWindowDimensions } from 'react-native'
import { Action, Heading, Page } from '../components/lab'

export default function CounterScreen() {
  const [count, setCount] = useState(0)
  const { width, fontScale } = useWindowDimensions()
  const wide = width >= 480 && fontScale < 1.5

  return (
    <Page>
      <Heading>Session counter</Heading>
      <Text accessibilityLiveRegion="polite" className="text-xl tabular-nums text-slate-900 dark:text-slate-100">
        Count: {count}
      </Text>
      <View className={wide ? 'flex-row flex-wrap gap-3' : 'gap-3'}>
        <Action label="Increase" onPress={() => setCount((value) => value + 1)} />
        <Action label="Decrease" onPress={() => setCount((value) => Math.max(0, value - 1))} />
        <Action label="Reset" onPress={() => setCount(0)} disabled={count === 0} />
      </View>
    </Page>
  )
}
```

## Related lessons

Start with [Components, rendering, and identity](/learn/software-engineering/react-components-and-state) if React components or keys are new to you.

## Run the examples

Create a scratch project with Node.js 22.13 or newer. The default SDK 58 template includes Expo Router. In this fresh project, answer `n` when the reset script asks whether to keep the starter examples. The examples use NativeWind 5 RC2 with Tailwind CSS 4. Pin the CSS engine to the exact version required by this release candidate. [Expo project setup](https://docs.expo.dev/get-started/create-a-project/) · [NativeWind RC2 release notes](https://github.com/nativewind/nativewind/releases/tag/5.0.0-rc.2)

```sh
npx create-expo-app@latest mobile-lab --template default@sdk-58
cd mobile-lab
npm run reset-project
npm pkg set overrides.react-native-css.lightningcss=1.30.1
npm install --save-exact nativewind@5.0.0-rc.2 react-native-css@4.0.0-rc.1
npm install -D tailwindcss@4 @tailwindcss/postcss@4 postcss
npx expo install react-native-reanimated react-native-worklets react-native-safe-area-context expo-system-ui
```

The override pins the Lightning CSS compiler used by the NativeWind engine. The newer 1.33 compiler fails to deserialize native styles with this engine release. [NativeWind troubleshooting](https://www.nativewind.dev/v5/getting-started/troubleshooting)

Add the following files. The shared screen components provide consistent layout and colors. Each lesson lists any extra dependencies and the files to copy. Most examples replace `src/app/index.tsx` one at a time.

```js
// metro.config.js
const { getDefaultConfig } = require('expo/metro-config')
const { withNativewind } = require('nativewind/metro')

module.exports = withNativewind(getDefaultConfig(__dirname))
```

```js
// postcss.config.mjs
export default {
  plugins: { '@tailwindcss/postcss': {} },
}
```

```css
/* global.css */
@import "tailwindcss/theme.css" layer(theme);
@import "tailwindcss/preflight.css" layer(base);
@import "tailwindcss/utilities.css";
@import "nativewind/theme";
```

```ts
// nativewind-env.d.ts
/// <reference types="react-native-css/types" />
declare module '*.css'
```

```tsx
// src/app/_layout.tsx
import '../../global.css'
import { Stack } from 'expo-router'

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: 'Mobile lab' }} />
    </Stack>
  )
}
```

```tsx
// src/components/lab.tsx
import type { PropsWithChildren } from 'react'
import { Pressable, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

export function Page({ children }: PropsWithChildren) {
  return (
    <SafeAreaView edges={['left', 'right', 'bottom']} style={{ flex: 1 }}>
      <View className="flex-1 gap-4 bg-slate-100 px-5 py-5 dark:bg-slate-900">
        {children}
      </View>
    </SafeAreaView>
  )
}

export function Heading({ children }: PropsWithChildren) {
  return <Text accessibilityRole="header" className="text-3xl font-semibold text-slate-900 dark:text-slate-100">{children}</Text>
}

export function Copy({ children }: PropsWithChildren) {
  return <Text className="text-base text-slate-700 dark:text-slate-200">{children}</Text>
}

export function Action({ label, onPress, disabled = false }: {
  label: string
  onPress: () => void
  disabled?: boolean
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      className="min-h-12 items-center justify-center self-start rounded-md bg-blue-800 px-4 py-3 active:bg-blue-900 disabled:opacity-50"
      disabled={disabled}
      onPress={onPress}
    >
      <Text className="font-semibold text-white">{label}</Text>
    </Pressable>
  )
}
```

Run `npx expo start --clear` after adding the Metro configuration. Open in a compatible Expo Go client or your own development build. Press `w` for the web preview. Use a device or simulator for native behavior such as permission dialogs and application lifecycle. The device capabilities and delivery lessons explain where a development build, a physical device, or credentials are required. [Development builds](https://docs.expo.dev/develop/development-builds/introduction/)
