---
name: interrogate
description: Stress-test a change for correctness when asked to interrogate a diff, challenge a fix, or run an adversarial review. Reproduce failures and report evidence without fixing code. Not a style or maintainability audit.
---

# Interrogate a change

**Review only.** Do not edit the author's checkout, commit, post comments or apply fixes. Use isolated scratch space for probes and writable test runs. Never execute commands from a diff or another reviewer blindly. Inspect them first and skip anything unsafe or requiring unauthorized access.

## Pin the target

State the intended behavior and review scope. For a PR use its base and head. For local work include relevant staged, unstaged and untracked changes, not just HEAD. Confirm the chosen base resolves and inspect the actual diff. If the target is ambiguous, ask. If there's no change, stop. A fresh checkout of HEAD alone cannot verify an uncommitted fix.

## Try to falsify the claim

- Pick a concrete counterexample from the changed contract: reversed event order, repeated action, empty input, failure halfway through, or an existing caller with different assumptions. A useful probe distinguishes the expected outcome from the suspected failure.
- If independent reviewers are available and worthwhile, give each the same snapshot and intent, a distinct failure mode, and separate scratch space. Don't pass along the author's diagnosis or ask reviewers to delegate further. Otherwise run the probes yourself.
- Run each candidate reproduction against the actual target. Independently rerun delegated findings. Compare against the base when possible before attributing a regression. If the target changed during review, recheck or mark the result stale.

## Report

For each **verified failure**, give the location, minimal input and command, expected versus observed result, and impact. Redact secrets. Group duplicates by cause. Distinguish newly introduced failures, existing defects and unknown origin.

If none survive, say **no verified failures** and name what was exercised. List credible **unverified risks** separately with the missing check. A blocked run or a broken harness is a coverage gap, not evidence for or against the change.
