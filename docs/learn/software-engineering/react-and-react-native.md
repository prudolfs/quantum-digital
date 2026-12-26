# React and React Native feature boundaries

**Learning objective** — Place state with the component, route or system responsible for its lifecycle, and isolate web and mobile integrations at the feature boundary.

## Give each value an owner

| Value                                           | Owner                   | Reason                                                                            |
| ----------------------------------------------- | ----------------------- | --------------------------------------------------------------------------------- |
| Subject and lesson selection                    | Route                   | A reader can reload the page, share the URL or use Back.                          |
| Published title, prerequisites and lesson order | Catalog                 | Navigation and rendering should agree on the same lesson data.                    |
| Experiment slider value                         | Experiment component    | It changes with the reader's interaction and normally resets with the experiment. |
| Experiment result                               | Calculation from inputs | Recompute it from the slider and seed values so it updates with them.             |

Lift interactive state to the closest component that coordinates all of its consumers. Use a reducer when several events must follow the same state transitions. A synchronization effect belongs at the boundary with an external system, such as a browser event, a timer or a native subscription. Pair setup with cleanup so switching lessons releases the previous resources.

## Share behavior across platforms

A hypothetical React Native reader could reuse the catalog types, progress rules and a pure experiment model. The web feature owns HTML, browser history and keyboard behavior. The mobile feature owns native navigation, list rendering, gestures and device storage. A saved-lesson operation can express the same user intent on each platform while the platform adapter decides how to read or persist it.

When adding offline edits, choose what to persist, how to identify a pending change, and what the app does if the same record changes remotely. Show that state in the interface. An optimistic change is useful when the app can retry, reconcile or explain a rejected update.

## Exercise

Model a reader that opens a lesson, changes a simulation parameter and saves a bookmark. Assign an owner to each value. Walk through opening a direct link, navigating Back and switching to another lesson during a running animation. For the mobile version, turn off connectivity, save a bookmark and reconnect. Identify the observable behaviors you would cover with component tests and which ones need the browser or a device.
