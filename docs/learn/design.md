# Learn design proposal

**Status** · General direction agreed. Review the rendered pages during implementation.

Learn should feel like a Quantum Digital field guide with a working experiment on the page. The reading surface uses the site's existing light and dark modes. Night Owl informs the code and experiment panels, where a few recurring colors help readers follow a change from input to output.

## FigCraft prototype

Open the [editable FigCraft file](prototypes/learn.figcraft) or the [browser walkthrough](prototypes/learn-walkthrough.html). The six frames cover the library, the machine-learning subject, the desktop lesson in both themes, a moved threshold, and the [mobile lesson layout](prototypes/learn-walkthrough.html#s3).

In the desktop walkthrough, open Machine learning and select the perceptron lesson. Click the threshold track to switch from 0.50 to 0.65. The sample's score stays at 0.57 and its predicted class changes from 1 to 0. Reset restores the first state. The lesson header theme button switches between the dark and light examples. The walkthrough uses linked screen states, with the mobile frame included for layout review.

## Visual system

Use the site's wordmark, Inter, theme toggle, gutters and focus treatment. Keep the existing site shell. Within Learn, use left-aligned text, quiet surfaces and spacing to show structure. Reuse the homepage hexagon tile geometry and blue glow at the top of the Learn pages, with a darker tile stroke in light mode. Fade them into the reading canvas. The most expressive element is the concept in motion, such as a decision boundary that moves when the reader adjusts its threshold.

| Role              | Dark      | Light     | Where it appears                                  |
| ----------------- | --------- | --------- | ------------------------------------------------- |
| Reading canvas    | `#030812` | `#FFFFFF` | Existing site background                          |
| Reading text      | `#F7FBFF` | `#102C45` | Existing site text                                |
| Technical surface | `#011627` | `#F5F9FC` | Code examples and experiment plots                |
| Lavender          | `#C792EA` | `#743B9B` | Syntax keywords and model boundaries              |
| Teal              | `#7FDBCA` | `#166B61` | Syntax literals and measured outputs              |
| Amber             | `#F5B85B` | `#B75400` | The point under inspection or a meaningful change |

Inherit the site's blue for links, actions and keyboard focus. Keep the additional colors scoped to Learn through semantic tokens in the existing stylesheet, driven by the site's theme setting. Pair plot colors with labels, marker shapes or line styles. An amber point also has a ring and a label, and the decision boundary has a distinct line style.

Use Inter for headings, body and controls. Start with a fluid 32–48px lesson title, 26–32px section headings, and 17–18px reading text at about 1.65 line height. Keep prose around 64–70 characters wide. Reserve the existing system monospace stack for code and numeric readouts. Keep line numbers for examples that refer to specific lines.

## Page layouts

### Library hero

Put a carousel at the top of `/learn` with one slide per available top-level subject. Give each slide the subject name, a short description of what readers can learn or try, and an “Explore [subject]” link to its overview. Give each slide a working experiment with one direct manipulation and a keyboard equivalent.

Auto-advance every eight seconds within a stable frame. Preserve each scene’s settings across slide changes. Use labeled subject dots, pause/resume, keyboard and swipe. Pause on hover, focus or loss of visibility. After manual interaction, wait for explicit resume. Respect reduced motion. Keep the full directory below the hero aligned to its gutters, with original subject symbols and consistent text and action columns.

Keep the carousel open above and below. Let the active scene’s dotted trajectory, boundary or queue highlights loop between transitions. Freeze the trace under the pointer and resume it on exit, even if the reader chose a slide manually. Keep plotted values tied to the inputs. Disable these loops for reduced motion.

Render icons in the shared `RowLabel` at every directory depth. Use the SVG symbols in `subject-symbol.tsx` for subjects and paths and the Lucide icons in `lesson-icons.ts` for lessons. Set equal row heights with enough space for wrapped summaries. At phone widths put the icon, heading and arrow on one line where possible, then give the summary the full row. Use a single separator between rows. Mark the list items with `data-page-reveal` so keyboard focus and reduced motion use the site’s existing behavior.

### Subject and lesson

**Subject and path** · Show a short overview and links to the available paths. Once readers reach a path, show the lesson sequence and any nested paths. Each row gives the title and the idea the reader will work through.

**Lesson** · Lead with the title and a one-sentence learning objective. Keep a sticky, path-scoped rail below the header on wide screens, with a square edge and blue rule marking the current lesson. Use compact breadcrumbs and an inline disclosure for the same local lesson links on mobile. See the [lesson navigation layouts](information-architecture.md#lesson-navigation). The original prototype is shown below.

```text
Wide lesson
┌────────────────────────────────────────────────────────────────┐
│ Quantum Digital                                      Theme      │
├────────────────────────────────────────────────────────────────┤
│ Learn / Machine learning                                        │
│                                                                 │
│ In this subject       How a perceptron makes a decision         │
│ ● Perceptron          See how one threshold changes a decision. │
│   Forward pass        A short explanation and labeled example.  │
│   Loss and training   ┌─────────────────────────────────────┐   │
│                       │ Decision boundary                   │   │
│                       │ Plot, axis labels and selected point │  │
│                       │ Threshold       [control]     Reset  │  │
│                       │ Score and predicted class           │   │
│                       └─────────────────────────────────────┘   │
│                       What to observe                           │
│                       Code example / references / next lesson   │
└────────────────────────────────────────────────────────────────┘

Narrow lesson
┌─────────────────────────────────┐
│ Quantum Digital          Theme  │
│ Learn / Machine learning        │
│ ▸ Lessons in this subject       │
│ How a perceptron makes          │
│ a decision                      │
│ Objective and short explanation │
│ Decision boundary plot          │
│ Threshold • value • Reset       │
│ Score and predicted class       │
│ Observation, code, next lesson  │
└─────────────────────────────────┘
```

Align the breadcrumb, title, prose and visual to the same reading edge. An experiment may use the full article width while prose keeps its reading measure. At narrow widths the plot and controls stack in document order. Long code lines scroll inside the code block.

## Icons and motion

- Use `lucide-react` icons for recognizable actions and navigation. For prominent text actions such as “Open the lesson” or “Next lesson,” follow the homepage’s text-plus-trailing-icon treatment and reuse `ActionIcon`. Use VectorCraft for original icons when a subject or experiment needs a symbol of its own. Match Lucide’s optical size and stroke weight, and keep the editable master with its SVG export.
- Prefer icon-only buttons for familiar utilities such as theme, copy code, play and pause, or reset when the surrounding controls make the action clear. Use the existing shadcn `Button` icon size and give each control an accessible name that describes its current action. Keep focus visible and touch targets comfortable. Icons paired with visible action text can be hidden from assistive technology.
- Reuse the site’s Motion treatment for selected introductions and featured visuals. Use subtle transitions to show an experiment responding, such as the decision boundary moving after a threshold change. Keep the plot, reading column and controls stable while the contents update. With reduced motion, show the result immediately and keep the server-rendered lesson readable before hydration.

## First experiment

In **How a perceptron makes a decision**, start with two input features and fixed weights. Show the resulting decision boundary and one labeled sample. The reader moves the threshold and watches the line shift. The sample's weighted score stays fixed while its predicted class changes when the threshold crosses the score. That single change gives the reader a question to test before reading the explanation.

Place the labeled threshold control after the plot, show its current value, and provide Reset. Keep the numeric score and the predicted class in text, including when color is unavailable. The default HTML view includes a labeled figure and a sentence describing what changes as the threshold increases. Motion responds to reader input and becomes an immediate update with reduced motion.

Reuse the project's Base UI shadcn primitives and variants for controls. Use the existing `Button` for reset and `Field` primitives where they help associate labels and values. Start with a native range control for the single threshold. Use an ordinary figure and caption for the plot, and preserve the explanation if the interactive renderer fails.

## Article emphasis and references

Use inline code for literal inputs, measured values and short program expressions. Use MathML for typeset equations. Reserve bold for introduced terms and control names. Ordinary prose, printed version names and list numbers need no added emphasis. Keep syntax highlighting within fenced examples.

Write each lesson so it can be read directly. Link prerequisites by name and point to the relevant setup or worked example. Keep printed page numbers and chapter mappings in the [integration map](book-integration.md). Preserve public credits and link to public resources where they add useful detail.

## Code and motion lessons

Use live parameter changes, animated transitions, and play, pause or step controls when they help readers see cause and effect. A short written observation or initial figure can introduce the experiment. The dynamic experience runs in JavaScript.

In the motion hero, let readers drag a velocity vector and inspect the resulting trajectory. Fix horizontal velocity at 120 px/s so the four-second path spans the board. Start vertical velocity at 80 px/s and let the reader aim for the ring. The full lesson starts at 60 and 80 px/s and exposes both components. Render the initial vector on the server and keep the same scene and control dimensions when interaction starts.

Code examples use Markdown fences with Night Owl and Night Owl Light highlighting tied to the site's theme toggle. Keep syntax colors subordinate to the example. For a live physics experiment, use the same surface, place controls and readings in regular HTML next to the scene, and give the reader a concrete prompt such as “Does doubling acceleration double the distance traveled in the same time from rest?” A paused, labeled opening frame also serves as the static example. See [Learn architecture](architecture.md) for renderer choices.

## Artwork and review

The first page's primary visual is the plot itself. Use native HTML and a browser-rendered diagram for content that changes with user input. Vector Craft is a candidate for fixed illustrations, and Photo Craft for preparing raster assets. Fig Craft or Paper can be used if we want an editable layout review. Blender is a good fit when spatial depth teaches the concept, such as a camera projection or 3D motion lesson. Start with the Markdown wireframes and move to an editable design file if the layout needs closer visual comparison.

Review the library, subject and first lesson at narrow and wide viewport widths in both themes. Check heading wrap, keyboard navigation, icon-only button names, focus visibility, contrast on the rendered surfaces, readability of code and chart labels, and reduced motion. Treat JavaScript-disabled reading as a fallback check for article text only. Test navigation, carousel and experiments with JavaScript enabled, including delayed hydration and stable reading position. The preview remains directly accessible at `/learn` during review. See the [Learn plan](../learn-plan.md) and [Quantum Digital style guide](../style.md).
