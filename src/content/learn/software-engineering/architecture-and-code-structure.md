## The change we need to make

A reader opens the Learn catalog and selects **Activation**, then realizes they needed the **Perceptron** lesson first. The editor asks to put prerequisites before the lessons that depend on them. The library, lesson rail, and a future sitemap all use the same lesson order.

Start with title order in the comparison below. **Switch to prerequisite order** to see how many places need editing when the same rule is repeated, and when one module owns it. This is the first step in the path. Later lessons use the same catalog from a mobile reader, an importer, and a recommendation workflow.

<!-- learn:experiment -->

## Why the edits differ

All three callers still need the same thing: the ordered list of published lessons. If they each sort raw records, each needs to learn the new rule. Once the catalog owns ordering, they already get the order they need. The editor can move a lesson without changing its slug or breaking a saved link.

## Give the catalog a small interface

A **deep module** hides substantial behavior behind a **shallow interface**. For this catalog, callers need ordered, published lesson links. They can ask for those links without knowing about source files, draft flags, or sort rules.

```ts
type LessonRecord = {
  slug: string
  title: string
  published: boolean
}

export function lessonLinks(records: LessonRecord[], sequence: string[]) {
  const available = new Map(
    records
      .filter((lesson) => lesson.published)
      .map((lesson) => [lesson.slug, lesson.title]),
  )

  return sequence.flatMap((slug) => {
    const title = available.get(slug)
    return title === undefined ? [] : [{ slug, title }]
  })
}
```

This function is a simplified slice of the catalog, with its input supplied directly for teaching. In the app, the module can load validated records privately and expose a subject-level operation. A caller depends on the returned links and their order. A draft can stay in the source catalog without becoming a link.

Try a second change. The editor adds a draft lesson to the sequence and wants to preview its title. If the reader-facing operation consistently filters drafts, add a separate operation for the editorial view. Returning raw records and asking every caller to apply the right filter would make publication depend on each caller getting it right.

## Choose a boundary by the change it contains

| Boundary                       | Use it when                                                                               |
| ------------------------------ | ----------------------------------------------------------------------------------------- |
| Feature folder and entry point | One application needs a clear owner for a capability.                                     |
| Workspace package              | Multiple applications need the capability through a shared dependency and build boundary. |
| Service                        | Deployment, resources, or scaling need to be controlled independently.                    |

Robotics Lab groups runnable applications and reusable capabilities in a workspace. QD Editor applies the same dependency discipline within an app: the scene editor imports a frame picker through the asset feature's entry point. Learn follows the second pattern inside its TanStack Start app.

Draw import arrows from the route and rail toward the catalog. Keep the catalog independent of those callers so it can also serve a sitemap or a [mobile reader with its own query cache](/learn/software-engineering/react-native-feature-boundaries). Review cycles by asking which feature ought to own the shared rule.

## Try it in a real feature

Given a sequence of `["perceptron", "work-in-progress", "activation"]`, mark the middle entry as a draft. Predict the two returned links and their order. Then write that as a test against the catalog operation. This pins the public behavior while leaving you free to change how the catalog is stored.

## Further reading

- [pnpm workspaces](https://pnpm.io/workspaces)
