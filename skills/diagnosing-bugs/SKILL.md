---
name: diagnosing-bugs
description: Diagnose a bug, flaky failure, or performance regression. Use for “why does this fail?”, “reproduce this” or “find the root cause”. Investigation alone does not include a fix.
---

# Diagnose a bug

Identify the smallest observation that distinguishes the reported failure from success. Read the relevant code, existing tests and recent changes before asking for information the repo can supply. Ask only if a missing detail changes the expected behavior or blocks reproduction.

## Get a repeatable signal

- Record the input, starting state, expected and actual results, revision and relevant environment. Use a disposable fixture or local instance. Keep credentials and personal data out of logs and reports.
- Start where the symptom occurs. Try an existing test, CLI invocation, request against a local service, or scripted user journey. Reduce it to a faster check only if it still fails for the same reason. A broken fixture is not a reproduction.
- For flakes, count failures over a bounded number of trials. Control time, seeds or event order where possible. For slowdowns, hold the workload constant and compare against a known baseline. Don't stress a shared service.

## Explain the failure

Trace the first point where the observed state departs from the expected state. For competing explanations, choose a probe that predicts different outcomes for each. Change one variable, observe, and discard contradicted hypotheses. For example, if a retry duplicates an item, count requests and writes separately: did the client send twice, or did one request produce two writes?

If two attempted fixes fail the same check, identify and test their shared assumption before another edit. Never revert someone else's work to construct a baseline.

## Stop conditions

- **Reproduced:** return the shortest rerun instructions, observed failure, and evidence for the causal mechanism. Separate what failed from why if the cause is still uncertain.
- **Not reproduced or blocked:** report attempts and limits, what remains unknown, and the next discriminating probe or smallest missing artifact. Don't invent a cause or add a speculative fix.

For diagnosis alone, leave the checkout unchanged. If a fix was requested, return these results to the implementation step.
