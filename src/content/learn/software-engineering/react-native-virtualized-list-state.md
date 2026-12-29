## Render the visible work

A `ScrollView` renders all children and suits small screens or forms. `FlatList` renders a window of a long list. Use stable IDs, pass `extraData` when item rendering depends on state outside `data`, and keep durable row state in data or a parent. Add `getItemLayout` only if dimensions are predictable, including separators. Filter small collections during render. Measure before adding memoization or replacing the list with a recycler. [React Native FlatList](https://reactnative.dev/docs/flatlist)

Use `expo-image` for responsive decoding, placeholders, caching, and content fitting. Supply dimensions and request assets sized for the view. A carousel can use a horizontal list with snapping and accessible next and previous controls. Compare cold startup and scrolling in a release-like build on representative devices. Measure JS work, UI frames, and image or network cost separately. `React.lazy` can defer component loading, but bundle splitting and whether bytes are downloaded later depend on the target and bundler. [Expo Image](https://docs.expo.dev/versions/latest/sdk/image/) · [React Native DevTools](https://reactnative.dev/docs/react-native-devtools)

Use `expo-font` for custom fonts and a fallback while runtime fonts load. For fonts required at native startup, the config plugin can embed them in the binary. Choose icons with meaningful labels when they are the only control content. An accessible progress bar exposes its value as well as color or width. A modal needs a clear dismissal path and attention to focus, including Android’s back button.

<!-- learn:experiment react-native-virtualized-list-state -->

## Example · Drag a marker on a track

Use `npx expo install react-native-gesture-handler react-native-reanimated react-native-worklets`. The current Expo stack uses Gesture Handler 3’s `usePanGesture` and Reanimated 4. Expo’s Babel preset configures worklet transformation. The drag keeps per-frame position in shared values. A button offers an alternative to dragging and respects the system’s reduced-motion preference. [Expo Reanimated](https://docs.expo.dev/versions/latest/sdk/reanimated/) · [Gesture Handler pan gesture](https://docs.swmansion.com/react-native-gesture-handler/docs/gestures/use-pan-gesture/)

<!-- learn:experiment drag-limits -->

```tsx
// src/app/index.tsx
import { useState } from 'react'
import { View } from 'react-native'
import { GestureDetector, GestureHandlerRootView, usePanGesture } from 'react-native-gesture-handler'
import Animated, { ReduceMotion, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import { Action, Copy, Heading, Page } from '../components/lab'

const markerWidth = 48

export default function MotionScreen() {
  const [width, setWidth] = useState(0)
  const position = useSharedValue(0)
  const start = useSharedValue(0)
  const max = Math.max(0, width - markerWidth)
  const pan = usePanGesture({
    onActivate: () => { start.set(position.get()) },
    onUpdate: ({ translationX }) => {
      position.set(Math.max(0, Math.min(max, start.get() + translationX)))
    },
  })
  const markerStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: Math.min(max, position.get()) }],
  }))

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Page>
        <Heading>Drag a marker</Heading>
        <Copy>Drag the blue marker or move it with the button.</Copy>
        <View className="h-12 rounded-md bg-slate-300 dark:bg-slate-700" onLayout={(event) => {
          setWidth(event.nativeEvent.layout.width)
        }}>
          <GestureDetector gesture={pan}>
            <Animated.View
              className="h-12 rounded-md bg-blue-800"
              style={[{ width: markerWidth }, markerStyle]}
            />
          </GestureDetector>
        </View>
        <Action label="Move marker" disabled={max === 0} onPress={() => {
          const next = position.get() < max / 2 ? max : 0
          position.set(withTiming(next, { duration: 250, reduceMotion: ReduceMotion.System }))
        }} />
      </Page>
    </GestureHandlerRootView>
  )
}
```

## Related lessons

Compare native list windows with [React rendering performance](/learn/software-engineering/react-rendering-performance). For the underlying motion update, see [Velocity and acceleration](/learn/animation-and-physics/position-velocity-and-time).

## Example setup

Use the practice project from [Expo, native components, and layout](/learn/software-engineering/react-native-expo-and-native-layout) and follow the file and dependency instructions in this lesson.
