---
name: fix
description: Fix a reported bug or regression end to end, from reproducing the symptom to verifying the repair. Use for requests to change broken behavior, not diagnosis alone, review, or getting CI green.
---

# Fix a bug

Start with the user's failing action and the result they expected. Preserve unrelated work. A request to fix a bug doesn't authorize commits, pushes, deployments, or changes to shared data.

1. **Reproduce and explain.** Follow [diagnosing-bugs](../diagnosing-bugs/SKILL.md). For an obvious local defect, a single failing example and a trace to the faulty line can be enough. Keep the original reproduction for the final check. If blocked, report the gap instead of patching a guess.
2. **Protect the behavior.** Follow [tdd](../tdd/SKILL.md). Reuse the reproduction if it's already a good regression test. If a durable test is impractical, keep the executable check and say why. Make the smallest change that corrects the cause. One agent owns the edits, even when others help investigate.
3. **Replay the report.** Repeat the original steps on the affected surface, then check neighboring behavior. A passing unit test doesn't establish that a failed browser journey now works. Compare like-for-like runs for intermittent bugs. If you can't rerun the original case, say what remains unverified.
4. **Challenge risky fixes.** For concurrency, persistence, or a change affecting multiple callers, use [interrogate](../interrogate/SKILL.md) on the resulting diff. Skip the extra review for a routine fix. Address confirmed regressions in scope, then repeat the relevant checks. Report unrelated defects separately. Stop after two review/fix rounds or sooner if progress stalls.

Finish with the cause, what changed, the before/after result and how to rerun it, plus any remaining uncertainty. Don't call the original bug fixed if all you verified was a substitute.
