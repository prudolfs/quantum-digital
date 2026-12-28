## Routes are files

Expo Router turns files under `src/app` into routes. A layout configures navigation for its descendants. Use a stack for hierarchical flows, tabs for primary sections, and a drawer when the design needs a navigation menu. Put shared providers in a layout and reusable code outside the route folder. Route groups such as `(tabs)` group files without adding a URL segment. Older React Navigation examples that construct a separate navigation container should be translated to Expo Router layouts and links. [Expo Router introduction](https://docs.expo.dev/router/introduction/)

Use `Link` for a visible destination and imperative router methods after events such as saving a form. A file named `[id].tsx` supplies a parameter. Generated typed routes check route targets at compile time. Validate a route parameter as it comes in because external links can contain unexpected values. Pass resource IDs instead of duplicating whole records in navigation state. [Typed routes](https://docs.expo.dev/router/reference/typed-routes/)

## Deep links and session gates

A custom scheme can open the installed app. Verified iOS Universal Links and Android App Links use HTTPS and require app configuration plus a domain association. Test cold launch, warm navigation, unknown IDs, and the website fallback. Avoid putting private data in URLs. Use `Stack.Protected` for navigation that depends on a restored session, and put authorization checks on the server for every protected resource or action. [Expo linking overview](https://docs.expo.dev/linking/overview/) · [Protected routes](https://docs.expo.dev/router/advanced/protected/)

<!-- learn:experiment react-native-navigation-and-deep-links -->

## Example · Open a topic by ID

Install `zod@4`. Copy both routes, restart Expo if needed to generate route types, and open a topic. On web, visit `/topics/unknown` to check the fallback. The SDK 58 default template already enables typed routes.

```tsx
// src/app/index.tsx
import { Link } from 'expo-router'
import { Heading, Page } from '../components/lab'

const topics = [
  { id: 'layout', title: 'Native layout' },
  { id: 'routing', title: 'Navigation' },
] as const

export default function TopicsScreen() {
  return (
    <Page>
      <Heading>Study topics</Heading>
      {topics.map((topic) => (
        <Link
          key={topic.id}
          className="text-lg font-semibold text-blue-800 underline dark:text-blue-200"
          href={{ pathname: '/topics/[id]', params: { id: topic.id } }}
        >
          {topic.title}
        </Link>
      ))}
    </Page>
  )
}
```

```tsx
// src/app/topics/[id].tsx
import { Link, Stack, useLocalSearchParams } from 'expo-router'
import { z } from 'zod'
import { Copy, Heading, Page } from '../../components/lab'

const topicId = z.enum(['layout', 'routing'])
const descriptions = {
  layout: 'Native layout uses Yoga and a column direction by default.',
  routing: 'A route file maps a URL segment to a screen.',
}

export default function TopicScreen() {
  const { id } = useLocalSearchParams()
  const topic = topicId.safeParse(id)
  return (
    <Page>
      <Stack.Screen options={{ title: 'Study topic' }} />
      <Heading>{topic.success ? (topic.data === 'layout' ? 'Native layout' : 'Navigation') : 'Topic unavailable'}</Heading>
      <Copy>{topic.success ? descriptions[topic.data] : 'This link does not identify a study topic.'}</Copy>
      <Link href="/" className="font-semibold text-blue-800 underline dark:text-blue-200">All topics</Link>
    </Page>
  )
}
```

## Related lessons

Compare the native file routes and deep links with [Typed routing, SSR, and TanStack Start](/learn/software-engineering/react-routing-and-ssr).

## Example setup

Use the practice project from [Expo, native components, and layout](/learn/software-engineering/react-native-expo-and-native-layout) and follow the file and dependency instructions in this lesson.
