import reactFoundations from './react-components-and-state.md?lesson'
import reactState from './react-state-and-reducers.md?lesson'
import reactForms from './react-forms-and-validation.md?lesson'
import reactEffects from './react-effects-and-server-state.md?lesson'
import reactPerformance from './react-rendering-performance.md?lesson'
import reactRouting from './react-routing-and-ssr.md?lesson'
import reactTesting from './react-feature-boundaries.md?lesson'
import reactIntegrations from './react-browser-integrations.md?lesson'
import reactBrowserPatterns from './react-browser-patterns.md?lesson'
import nativeFoundations from './react-native-expo-and-native-layout.md?lesson'
import nativeNavigation from './react-native-navigation-and-deep-links.md?lesson'
import nativeForms from './react-native-forms-and-state.md?lesson'
import nativeQueries from './react-native-feature-boundaries.md?lesson'
import nativeMotion from './react-native-virtualized-list-state.md?lesson'
import nativeDeviceApis from './react-native-camera-and-device-apis.md?lesson'
import nativeNotifications from './react-native-notifications-and-background.md?lesson'
import nativeTesting from './react-native-testing-and-diagnostics.md?lesson'
import nativeDelivery from './react-native-builds-and-updates.md?lesson'

export const frontendAndMobile = {
  slug: 'frontend-and-mobile',
  title: 'Frontend and mobile',
  summary:
    'Trace how state, data and platform behavior shape web and native interfaces.',
  paths: [
    {
      slug: 'react',
      title: 'React',
      summary:
        'Build React web features, from rendering and state through routing, testing and browser integrations.',
      sections: [
        {
          title: 'React fundamentals',
          lessons: [
            {
              slug: 'react-components-and-state',
              title: 'Components, rendering, and identity',
              summary:
                'Predict which row keeps a draft after the list is reordered.',
              introduction:
                'How does React decide what to update and which state to keep? Follow a render through to the DOM, then try the same list reorder with two different key strategies.',
              difficulty: 'introductory',
              status: 'published',
              experiments: ['react-components-and-state'],
              body: reactFoundations,
            },
            {
              slug: 'react-state-and-reducers',
              title: 'State, reducers, and shared data',
              summary:
                'Trace state through a render, implement undo and redo, and share notifications across features.',
              introduction:
                'Where should state live when several events change it or several components need it? Use an undoable counter and a shared inbox to compare two approaches.',
              difficulty: 'introductory',
              status: 'published',
              experiments: ['react-state-and-reducers', 'store-selectors'],
              body: reactState,
            },
            {
              slug: 'react-forms-and-validation',
              title: 'Forms and validation',
              summary:
                'Choose who owns form values and validate them before saving.',
              introduction:
                'Try a profile form with invalid input, then correct it and watch what changes while the save is pending.',
              difficulty: 'introductory',
              status: 'published',
              experiments: ['react-forms-and-validation'],
              body: reactForms,
            },
          ],
        },
        {
          title: 'Async work and performance',
          lessons: [
            {
              slug: 'react-effects-and-server-state',
              title: 'Effects, refs, and server state',
              summary:
                'Synchronize with external systems and keep search results in a query cache.',
              introduction:
                'Follow a search from the input through a debounce, an abortable request and the query cache.',
              difficulty: 'intermediate',
              status: 'published',
              experiments: ['react-effects-and-server-state', 'search-delay'],
              body: reactEffects,
            },
            {
              slug: 'react-rendering-performance',
              title: 'Scheduling, profiling, and virtualization',
              summary:
                'Measure render work and limit how many rows the browser mounts.',
              introduction:
                'Compare filtering a large catalog with rendering its visible rows. Look at each cost separately in the profiler.',
              difficulty: 'intermediate',
              status: 'published',
              experiments: ['react-rendering-performance'],
              body: reactPerformance,
            },
          ],
        },
        {
          title: 'Routing and testing',
          lessons: [
            {
              slug: 'react-routing-and-ssr',
              title: 'Typed routing, SSR, and TanStack Start',
              summary:
                'Keep filters in the URL and navigate a typed topic directory.',
              introduction:
                'Change a filter, reload a detail URL and visit an unknown topic to see what the router owns.',
              difficulty: 'intermediate',
              status: 'published',
              experiments: ['react-routing-and-ssr'],
              body: reactRouting,
            },
            {
              slug: 'react-feature-boundaries',
              title: 'Testing and project structure',
              summary:
                'Test state transitions and user interactions at the right boundary.',
              introduction:
                'Use the undoable counter and asynchronous search examples to try a reducer test and an interaction test.',
              difficulty: 'intermediate',
              status: 'published',
              experiments: ['react-feature-boundaries'],
              body: reactTesting,
            },
          ],
        },
        {
          title: 'Browser integrations',
          lessons: [
            {
              slug: 'react-browser-integrations',
              title: 'GraphQL, WebSockets, and workers',
              summary:
                'Connect React to GraphQL, real-time transports and browser workers.',
              introduction:
                'Move a histogram calculation into a worker and see how a component sends requests and handles replies.',
              difficulty: 'intermediate',
              status: 'published',
              experiments: ['react-browser-integrations', 'worker-bins'],
              body: reactIntegrations,
            },
            {
              slug: 'react-browser-patterns',
              title: 'Infinite scrolling, galleries, and timers',
              summary:
                'Load the next page once and keep a countdown tied to its deadline.',
              introduction:
                'Work through a list that fetches as you scroll and a timer that can pause and resume.',
              difficulty: 'intermediate',
              status: 'published',
              experiments: ['react-browser-patterns', 'timer-drift'],
              body: reactBrowserPatterns,
            },
          ],
        },
      ],
    },
    {
      slug: 'react-native',
      title: 'React Native',
      summary:
        'Build Expo apps with native layouts, offline data, device features, testing and delivery.',
      sections: [
        {
          title: 'Foundations',
          lessons: [
            {
              slug: 'react-native-expo-and-native-layout',
              title: 'Expo, native components, and layout',
              summary:
                'Choose an Expo workflow and lay out a responsive native screen.',
              introduction:
                'Build a counter that adapts when the window changes size. The setup in this lesson supports the rest of the path.',
              difficulty: 'introductory',
              status: 'published',
              experiments: ['react-native-expo-and-native-layout'],
              body: nativeFoundations,
            },
            {
              slug: 'react-native-navigation-and-deep-links',
              title: 'Navigation and deep links',
              summary:
                'Open a typed route by ID and handle an invalid deep link.',
              introduction:
                'Follow a link into a topic screen and see where an external route parameter gets validated.',
              difficulty: 'introductory',
              status: 'published',
              experiments: ['react-native-navigation-and-deep-links'],
              body: nativeNavigation,
            },
            {
              slug: 'react-native-forms-and-state',
              title: 'Forms and state',
              summary:
                'Validate native form input and keep the keyboard clear of the controls.',
              introduction:
                'Enter a short display name to see a validation error, then try a valid name and inspect the normalized value.',
              difficulty: 'introductory',
              status: 'published',
              experiments: ['react-native-forms-and-state'],
              body: nativeForms,
            },
          ],
        },
        {
          title: 'Data and performance',
          lessons: [
            {
              slug: 'react-native-feature-boundaries',
              title: 'Queries, persistence, and offline behavior',
              summary:
                'Connect a query cache to native foreground and connectivity events.',
              introduction:
                'Try pull-to-refresh on a device and compare it with the web refresh control.',
              difficulty: 'intermediate',
              status: 'published',
              experiments: ['react-native-feature-boundaries'],
              body: nativeQueries,
            },
            {
              slug: 'react-native-virtualized-list-state',
              title: 'Lists, images, gestures, and animation',
              summary:
                'Use native list windows and move a marker with a gesture.',
              introduction:
                'Drag the marker, then use the button alternative. Compare what each input does when reduced motion is enabled.',
              difficulty: 'intermediate',
              status: 'published',
              experiments: [
                'react-native-virtualized-list-state',
                'drag-limits',
              ],
              body: nativeMotion,
            },
          ],
        },
        {
          title: 'Device capabilities',
          lessons: [
            {
              slug: 'react-native-camera-and-device-apis',
              title: 'Camera, media, location, and clipboard',
              summary:
                'Tie camera and media access to screen focus and permission.',
              introduction:
                'Use a device camera to scan a QR code, then copy the result after the camera closes.',
              difficulty: 'intermediate',
              status: 'published',
              experiments: ['react-native-camera-and-device-apis'],
              body: nativeDeviceApis,
            },
            {
              slug: 'react-native-notifications-and-background',
              title: 'Notifications, real-time updates, and background tasks',
              summary:
                'Distinguish local reminders from push delivery and deferred work.',
              introduction:
                'Schedule a local reminder and see how permission and foreground presentation affect delivery.',
              difficulty: 'intermediate',
              status: 'published',
              experiments: ['react-native-notifications-and-background'],
              body: nativeNotifications,
            },
          ],
        },
        {
          title: 'Testing and delivery',
          lessons: [
            {
              slug: 'react-native-testing-and-diagnostics',
              title: 'Testing, accessibility, and diagnostics',
              summary:
                'Test shared logic and native controls at separate boundaries.',
              introduction:
                'Reuse the profile schema and counter to check a validation rule and a screen interaction.',
              difficulty: 'intermediate',
              status: 'published',
              experiments: [
                'react-native-testing-and-diagnostics',
                'text-scale',
              ],
              body: nativeTesting,
            },
            {
              slug: 'react-native-builds-and-updates',
              title: 'Builds, updates, and web delivery',
              summary:
                'Separate preview and production builds, updates and web exports.',
              introduction:
                'Read a build profile and trace which environment, runtime and delivery channel it selects.',
              difficulty: 'intermediate',
              status: 'published',
              experiments: ['react-native-builds-and-updates'],
              body: nativeDelivery,
            },
          ],
        },
      ],
    },
  ],
}
