## A missed lesson has several possible causes

In the [recommendation workflow](/learn/software-engineering/ai-workflows), the reader asks how to recover when a connection drops during a request. The [Node.js reliability lesson](/learn/software-engineering/node-reliability-and-performance) covers retrying an idempotent read. The [mobile offline lesson](/learn/software-engineering/react-native-feature-boundaries) covers how query behavior responds to connectivity. If one is missing from the answer, check what the retriever returned before changing the model prompt.

Start with **Dropped connection** and a candidate limit of **2**. Compare **Title matching** with **Title and related terms**. These are fixed example rankings so you can see exactly what each system handed off. Then try **Audio synthesis**, which has no relevant lesson in this catalog.

<!-- learn:experiment -->

## Find what failed before changing the prompt

In a [lesson recommendation workflow](/learn/software-engineering/ai-workflows), the retriever may omit the relevant entry, the ranker may misorder good candidates, or the final answer may make an unsupported claim. Each failure needs a different measurement.

On the initial fixture, title matching supplies the reliability lesson and an unrelated architecture lesson. It misses the mobile offline lesson. With related terms enabled, both expected lessons enter the shortlist. Choose a limit of 1 and only the first match can reach the ranker.

For a query with two relevant lessons, finding one in the first two gives a **recall at 2** of one-half. Increasing the candidate limit helps only if the missing lesson appears farther down the list. A ranker cannot recover a lesson it never received. Recall uses the number of expected relevant items as its denominator. Precision uses the number retrieved. With no relevant lessons, measure whether the system abstained instead of assigning the query a recall score.

```ts
function recallAtK(expected: string[], ranked: string[], k: number) {
  const relevant = new Set(expected)
  if (!relevant.size) return null

  const hits = new Set(ranked.slice(0, k).filter((id) => relevant.has(id)))
  return hits.size / relevant.size
}
```

## Measure the user-facing result as well

Start a fixture with direct titles, paraphrases, ambiguous questions, and questions outside the catalog. Record expected source IDs and whether a useful answer exists. Check that returned links belong to the allowed shortlist, then review that any explanation follows from the cited lesson.

| Stage     | Example measure                                                 |
| --------- | --------------------------------------------------------------- |
| Retrieval | Recall at K on labeled queries and empty-result behavior.       |
| Ranking   | Whether the best candidate appears first among those retrieved. |
| Answer    | Correct links, supported claims, and appropriate abstention.    |
| Operation | Latency, failure rate, and cost for the same fixture.           |

Keep a baseline version so a larger candidate list or a new prompt can be compared on the same questions. Add new examples after reviewing real failures. As in the [generalization lesson](/learn/machine-learning/generalization), hold out cases you haven't used to tune the system so you can get a less biased view of the change.

## Try it in a real feature

Take five queries from a small catalog and manually label the expected items. Record candidate recall and answer quality separately. Change one retrieval rule and rerun the same cases. Explain any improvement by reference to the candidates that reached the answer step.

## Further reading

- [LangSmith: Evaluation concepts](https://docs.langchain.com/langsmith/evaluation-concepts)
