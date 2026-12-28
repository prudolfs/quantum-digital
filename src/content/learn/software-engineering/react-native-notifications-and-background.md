## Local notifications and remote push

A local notification is scheduled on the device. Remote push requires a device registration token, server messaging, and platform credentials. Create the Android notification channel before requesting a push token. Use a development build and test actual remote delivery with the needed APNs and FCM credentials. Store tokens per installation on your server and retire invalid tokens based on delivery receipts. For a tap, validate the route and resource ID in the payload, then handle both cold launch and an already running app. [Expo push setup](https://docs.expo.dev/push-notifications/push-notifications-setup/) · [Expo Notifications](https://docs.expo.dev/versions/latest/sdk/notifications/)

## Real-time updates and deferrable work

Use a WebSocket when an active screen needs frequent low-latency updates. Close or pause the connection when appropriate for the app lifecycle. On reconnect, use message IDs or sequence numbers to deduplicate delivery and reload enough state to cover any gap. Pass incoming values through a schema before patching or invalidating the query cache.

Use `expo-background-task` with `expo-task-manager` for deferrable work such as cache maintenance. Define the task at module scope and load its definition early so the OS can invoke it when no screen is mounted. Register work only when needed. The OS chooses when it runs, and the interval is a lower bound. Keep tasks restartable and bounded. For an exact countdown inside the app, compute from a deadline rather than counting interval callbacks. For a user reminder outside the app, use a notification rather than relying on a background JS timer. [Expo Background Task](https://docs.expo.dev/versions/latest/sdk/background-task/)

<!-- learn:experiment react-native-notifications-and-background -->

## Example · Schedule a local reminder

Use `npx expo install expo-notifications` and run on iOS or Android. Replace `src/app/index.tsx`. Choose Schedule reminder and grant permission. The example uses a five-second trigger and handles foreground presentation.

```tsx
// src/app/index.tsx
import { useState } from 'react'
import { Platform, Text } from 'react-native'
import * as Notifications from 'expo-notifications'
import { Action, Copy, Heading, Page } from '../components/lab'

const native = Platform.OS === 'ios' || Platform.OS === 'android'
const channel = 'practice-reminders'

if (native) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  })
}

export default function ReminderScreen() {
  const [pending, setPending] = useState(false)
  const [status, setStatus] = useState('')

  async function schedule() {
    setPending(true)
    setStatus('')
    try {
      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync(channel, {
          name: 'Practice reminders',
          importance: Notifications.AndroidImportance.DEFAULT,
        })
      }
      const existing = await Notifications.getPermissionsAsync()
      const permission = existing.granted ? existing : await Notifications.requestPermissionsAsync()
      if (!permission.granted) {
        setStatus('Enable notifications in system settings to receive reminders.')
        return
      }
      await Notifications.scheduleNotificationAsync({
        content: { title: 'Practice reminder', body: 'Time to review a topic.' },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: 5,
          ...(Platform.OS === 'android' ? { channelId: channel } : {}),
        },
      })
      setStatus('Reminder scheduled.')
    } catch {
      setStatus('Could not schedule the reminder.')
    } finally {
      setPending(false)
    }
  }

  return (
    <Page>
      <Heading>Practice reminder</Heading>
      <Copy>{native ? 'Schedule a reminder for five seconds from now.' : 'Open this example on iOS or Android.'}</Copy>
      <Action label="Schedule reminder" disabled={!native || pending} onPress={() => void schedule()} />
      <Text accessibilityLiveRegion="polite" className="text-slate-700 dark:text-slate-200">{status}</Text>
    </Page>
  )
}
```

## Related lessons

For WebSocket cleanup and reconnect behavior in a browser view, see [GraphQL, WebSockets, and workers](/learn/software-engineering/react-browser-integrations). For an in-app countdown, see [Infinite scrolling, galleries, and timers](/learn/software-engineering/react-browser-patterns).

## Example setup

Use the practice project from [Expo, native components, and layout](/learn/software-engineering/react-native-expo-and-native-layout) and follow the file and dependency instructions in this lesson.
