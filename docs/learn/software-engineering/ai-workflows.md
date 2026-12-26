# AI workflows and tool boundaries

**Learning objective** — Decide which parts of an AI feature are ordinary application code, which need a model, and how to measure the difference.

## Make the known steps explicit

Imagine an optional feature that suggests related lessons from a public catalog. Start with a fixed sequence: retrieve candidate entries, ask the model to rank them, validate the returned lesson IDs, then resolve links from the catalog. A direct SDK call is enough for that sequence. Use a composition library such as LangChain if its model or retrieval adapters simplify real integration work. Consider a stateful workflow such as LangGraph when a process has branches, interruptions or state that must be resumed.

The application owns the response schema and checks that every ID exists in the candidate set. The model helps with ranking or explanation. If a separate editorial workflow ever allows applying a suggestion, preview and save are distinct operations. Quantum Digital uses a comparable boundary in its inquiry flow, where a visitor reviews a prepared draft and explicitly confirms it before the application saves it. See [Chat behavior](../../chat-behavior.md).

## Evaluate each stage

Retrieved text is input to the model. The application determines what the model can access and which operations it can request. Keep structured inputs small, make empty results representable and define what happens when the request times out. For lesson suggestions, displaying a deterministic list from shared topic tags is a reasonable fallback.

Measure candidate recall before looking at prose quality. A model cannot recommend a suitable lesson if retrieval never supplied it. Then measure whether the ranking is sensible, links resolve and explanations match the cited lessons. Include exact titles, paraphrases, unrelated questions and cases where the catalog has no suitable entry. Version the evaluation examples so changes to retrieval, prompts or models can be compared on the same cases.

## Exercise

Create a fixture catalog of six lessons. Write two queries with exact title phrases, two with paraphrases and one with no good result. Compare tag matching with a ranked shortlist. Introduce a malformed model response and a suggested ID outside the shortlist. Trace where each case should stop, what the UI can still show, and which failure metric would identify the responsible stage.
