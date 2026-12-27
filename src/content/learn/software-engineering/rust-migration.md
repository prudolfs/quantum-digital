## Begin with a behavior you can compare

The editor now wants a local command-line preflight check for large lesson imports. The service and the preflight tool must agree on lesson IDs, or a file can pass on a laptop and fail on upload. Start by moving one rule, the pure slug validator, behind the same contract. You can compare behavior with the TypeScript validator while both versions still run.

Set the contract before porting it. For this example, a slug allows lowercase ASCII letters and digits, with single hyphens between nonempty segments. Rejecting uppercase and Unicode explicitly gives both implementations the same boundary.

```rust
pub fn lesson_slug(input: &str) -> Result<&str, &'static str> {
    let valid = input.split('-').all(|segment| {
        !segment.is_empty()
            && segment
                .bytes()
                .all(|byte| byte.is_ascii_lowercase() || byte.is_ascii_digit())
    });

    if valid {
        Ok(input)
    } else {
        Err("invalid-lesson-slug")
    }
}
```

| Input                                            | Expected result |
| ------------------------------------------------ | --------------- |
| `forward-pass`, `lesson-2`                       | Accept          |
| Empty string, `-lesson`, `lesson-`, `two--parts` | Reject          |
| `Lesson`, `café`, or a trailing newline          | Reject          |

Notice the newline case. Silently trimming it would change how the existing caller behaves and could hide an input mistake. Keep rejection explicit during the port. If normalization is a separate product decision, document it as a new change and check its effect on existing records.

Give callers a stable error code across the boundary. Human-readable messages can evolve separately. Collect fixtures from real behavior, including old records, before making the first migration. If you have an intentionally changed rule, add a fixture that documents the change and its rollout.

## Migrate one caller first

Keep ownership of the rule in the same [module contract](/learn/software-engineering/architecture-and-code-structure) while moving its implementation. Decide whether callers need a CLI process, a library in the same runtime, or a separately deployed service. A CLI can be a reasonable first consumer for a batch job. Measure the cost of crossing the runtime boundary before going further.

Test the Rust and TypeScript versions against the same fixtures, then try the new implementation on a copy of the input. Compare accepted rows, rejected rows, and error codes before redirecting traffic or writes.

## Further reading

- [The Rust Programming Language: Recoverable errors with Result](https://doc.rust-lang.org/book/ch09-02-recoverable-errors-with-result.html)
