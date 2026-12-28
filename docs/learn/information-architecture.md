# Learn information architecture

The direct-access preview uses this hierarchy for subjects and learning paths. Review navigation before adding the React and Node.js foundation lessons. See the [Learn plan](../learn-plan.md).

## Subjects, paths and lessons

A **subject** is a broad area on the library page. A **path** is a named place to browse and follow related lessons. A path can sit directly under a subject or inside a broader path. A **lesson** has one home in that hierarchy and can be linked from other paths as a prerequisite or follow-up.

Start with subject → path → lesson. Add one optional layer of paths when a broader landing page helps readers choose between distinct sequences. A broad path can also hold shared lessons. Add smaller headings within a path if a sequence needs visual grouping. Give a grouping its own page once readers have a reason to browse it independently.

## Proposed curriculum map

| Subject               | Browse area                     | Paths and lesson placement                                                                                                                                                                                     |
| --------------------- | ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Software engineering  | Architecture and code structure | The existing architecture lesson covers module and dependency boundaries.                                                                                                                                      |
| Software engineering  | Frontend and mobile             | **React** and **React Native** each have a nine-lesson path organized into book sections. React state and identity are prerequisites for the native path.                                                      |
| Software engineering  | Backend services                | **Node.js and Hono** and **Python and FastAPI** each have a nine-lesson book path. The paths cross-link at concurrency, service boundaries, transactions, streaming and reliability.                           |
| Software engineering  | Migration and interoperability  | Put the existing Rust port here. Grow a dedicated Rust path if later lessons form a sequence around migration, interoperability and parity.                                                                    |
| Software engineering  | Applied AI                      | Put the existing AI workflows and evaluation lessons here. Make LangChain discoverable in the path summary and the relevant lesson. Add a dedicated path when there is a sequence around workflows or tooling. |
| Machine learning      | Neural networks                 | Keep the seven-lesson foundations sequence together and place the training capstone at its end. Add deeper model paths as their lessons arrive.                                                                |
| Animation and physics | Motion in TypeScript            | Start with the frame-rate lesson. Expand into simulation and graphics as the material grows.                                                                                                                   |

Show only branches with lessons available in the preview. Subject pages describe what the reader will learn and offer links to the areas and paths they can enter. Path pages show an ordered sequence and any prerequisites or related paths. A short branch can show its first lesson directly.

On `/learn`, use the same published subject list to populate the hero carousel and the subject directory. Each subject supplies a short reader-facing description and a link to its overview. See the [library hero design](design.md#library-hero).

## Lesson navigation

### Breadcrumbs

- On wide screens, show the full ancestry. For example, `Learn / Software engineering / Frontend and mobile / React / Testing and project structure`. Ancestors link to browse pages. The current item uses Quantum Digital blue and `aria-current="page"`.
- On narrow screens, show a named ancestor disclosure and a link to the immediate parent, such as `[…] / React`. Keep the full current title in the page heading. If space is still tight, let the parent label truncate visually while preserving its full accessible name. Keep the row within the reading width.
- List the hidden ancestor links in root-to-parent order in the disclosure. Use a keyboard-operable control with a visible focus state and make the links available in server-rendered HTML. On shallow pages, keep the short trail visible when it fits.

### Desktop rail and mobile path links

- Put the path name and a link back to its overview at the top of the desktop rail. Show the current path’s ordered lesson links with the existing square-edge blue marker and `aria-current="page"`. If the path has sections, expand the current section and let the reader open its siblings.
- Keep the rail sticky below the site header and bound its height to the available viewport. Let the lesson list scroll within that space when needed and keep the active item visible on arrival. Use the subject and path pages for browsing other branches.
- On mobile, use a separate inline disclosure labeled for the local sequence, such as “Lessons in React.” The breadcrumb disclosure answers where the reader is. The path disclosure helps them move between nearby lessons.
- Derive previous and next from the published sequence within the current path. At the end, offer the path overview and link a follow-on path when the curriculum defines one.

```text
Wide
Learn / Software engineering / Frontend and mobile / React / Testing and project structure

React                         Testing and project structure
  Components, rendering, and identity  Lesson introduction
  Testing and project structure    …

Narrow
[…] / React
▸ Lessons in React
Testing and project structure
```

## Catalog and routes

- Evolve the Learn catalog to own ordered paths and lesson placement. Derive subject and path listings, ancestor links, the local rail and previous/next from the same data. The route layer consumes those views through Learn’s existing module interface.
- Existing lesson and subject URLs remain canonical. Browse URLs use the `topics` prefix, as in `/learn/software-engineering/topics/frontend-and-mobile/react`. The catalog reserves that slug within each subject.
- Validate unique lesson slugs within a subject, unique path segments among siblings, a single home per lesson and valid cross-links. Keep draft-only branches out of listings and return a 404 for paths without visible content. Keep `noindex` and direct access during review.

## Review cases

- Open an existing lesson URL directly and navigate up to its path and subject. Check both ends of a sequence and check that cross-links reach the intended canonical lesson.
- Exercise a long trail and a long lesson list in both themes. Use the React example above and a dense test fixture so the review covers overflow before the real paths grow.
- At narrow widths, confirm the trail fits, the parent and hidden ancestors remain reachable, and the full title appears in the heading. On desktop, confirm the rail stays below the header and keyboard focus can reach every link.
- Check navigation with keyboard and without JavaScript. Confirm draft paths stay hidden and Learn stays out of the public homepage, navigation and sitemap.
