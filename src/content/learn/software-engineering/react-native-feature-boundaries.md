## Read and refresh remote data

Use `fetch` with an abort signal and check the response status before parsing. Validate response data at the boundary. With TanStack Query, include the resource ID and filters in the query key, pass its signal to the transport, and distinguish an initial pending state from a refresh of visible data. Connect native foreground state to `focusManager` and native connectivity to `onlineManager`. A connected network is a useful signal. A failed request can still mean the server is unreachable. [TanStack Query for React Native](https://tanstack.com/query/latest/docs/framework/react/react-native)

## Persist the right data

AsyncStorage is asynchronous and unencrypted. Use it for small preferences or a non-sensitive cache. For relational data or a local outbox, Expo SQLite provides transactions and queries. SecureStore is for small sensitive values such as session credentials. Keep server secrets on the server. Public Expo environment variables are compiled into the app. A synchronous store such as MMKV changes the performance tradeoff and needs a compatible native build. Choose storage by data shape, sensitivity, compatibility, and measured cost. [Expo AsyncStorage](https://docs.expo.dev/versions/latest/sdk/async-storage/) · [Expo SQLite](https://docs.expo.dev/versions/latest/sdk/sqlite/) · [Expo SecureStore](https://docs.expo.dev/versions/latest/sdk/securestore/)

Restore stored preferences before writing defaults and validate persisted values as they are read. A persisted query cache can keep previously fetched screens useful on restart. An offline write needs more than a cached read: keep a durable outbox, give writes stable IDs for retries, and define ownership and conflict rules with the server. Scope or clear account data when the session changes.

<!-- learn:experiment react-native-feature-boundaries -->

## Example · Refresh a cached native list

Install `@tanstack/react-query@5` and use `npx expo install @react-native-community/netinfo`. Replace `src/app/index.tsx`. Pull down on a device or use Refresh on web. A local fixture keeps the demo independent of a backend. The query’s offline signals still apply.

```tsx
// src/app/index.tsx
import { useEffect, useState } from 'react'
import { AppState, FlatList, Platform, Text, View } from 'react-native'
import NetInfo from '@react-native-community/netinfo'
import { QueryClient, QueryClientProvider, focusManager, onlineManager, useQuery } from '@tanstack/react-query'
import { Action, Copy, Heading, Page } from '../components/lab'

const topics = [
  { id: 'list', title: 'Virtualized lists' },
  { id: 'cache', title: 'Cached queries' },
  { id: 'offline', title: 'Offline outbox' },
]

async function loadTopics(signal: AbortSignal) {
  await new Promise<void>((resolve) => setTimeout(resolve, 350))
  signal.throwIfAborted()
  return topics
}

function Catalog() {
  const query = useQuery({
    queryKey: ['topics'],
    queryFn: ({ signal }) => loadTopics(signal),
    staleTime: 30_000,
  })

  return (
    <Page>
      <Heading>Topic catalog</Heading>
      {query.isPaused && <Copy>Offline. Showing any saved results.</Copy>}
      {query.isPending && !query.isPaused && <Copy>Loading topics…</Copy>}
      {query.isError && <Text accessibilityRole="alert">Could not refresh topics.</Text>}
      <Action
        label={query.isError ? 'Retry' : 'Refresh'}
        disabled={query.isFetching || query.isPaused}
        onPress={() => void query.refetch()}
      />
      <FlatList
        data={query.data ?? []}
        keyExtractor={(item) => item.id}
        refreshing={query.isRefetching}
        onRefresh={() => void query.refetch()}
        renderItem={({ item }) => (
          <View className="border-b border-slate-300 py-4 dark:border-slate-700"><Copy>{item.title}</Copy></View>
        )}
      />
    </Page>
  )
}

export default function CatalogScreen() {
  const [client] = useState(() => new QueryClient())
  useEffect(() => {
    if (Platform.OS === 'web') return
    const focus = AppState.addEventListener('change', (state) => focusManager.setFocused(state === 'active'))
    if (AppState.currentState) focusManager.setFocused(AppState.currentState === 'active')
    const stopNetwork = NetInfo.addEventListener((state) => {
      if (state.isConnected !== null) {
        onlineManager.setOnline(state.isConnected && state.isInternetReachable !== false)
      }
    })
    return () => {
      focus.remove()
      stopNetwork()
      focusManager.setFocused(undefined)
      onlineManager.setOnline(true)
    }
  }, [])

  return <QueryClientProvider client={client}><Catalog /></QueryClientProvider>
}
```

## Related lessons

For query keys, cancellation and cache freshness in the browser, see [Effects, refs, and server state](/learn/software-engineering/react-effects-and-server-state).

## Example setup

Use the practice project from [Expo, native components, and layout](/learn/software-engineering/react-native-expo-and-native-layout) and follow the file and dependency instructions in this lesson.
