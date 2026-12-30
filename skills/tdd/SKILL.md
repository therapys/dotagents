---
name: tdd
description: Use for test-driven development, red-green-refactor, or adding a regression test. Exercise one observable behavior at a time through the interface its callers use.
---

# Test one behavior at a time

Choose the closest existing test that reaches the contract. Derive the expected result from a requirement, worked example or known-good behavior, not from the implementation. Prefer an actual public call over inspecting private state or counting internal calls. If the contract is ambiguous, resolve it before encoding a guess.

1. **Red.** Add or reuse one focused example. Run it against the unfixed behavior. Confirm the failure shows the intended mismatch, not a missing dependency or setup error. If it passes unexpectedly, revisit the input or the premise rather than weakening the assertion. If the request is for a failing test only, stop here.
2. **Green.** When implementation is in scope, change only enough to satisfy that contract. Rerun the same check with the same input. Keep existing assertions unless the agreed behavior changed.
3. **Refactor.** Simplify only the code touched by this slice, if useful. Rerun the focused test and nearby tests. Start the next behavior from green.

For a regression test on an already-fixed branch, use an isolated pre-fix revision if available, never an in-place reset. If you can't establish red, disclose that limitation. If the only available test would mostly exercise mocks or require an unavailable environment, use a repeatable external check instead and identify what it doesn't cover.

Report the command, the actual red signal, the green result if reached, and any checks skipped. Don't claim a run you didn't perform.
