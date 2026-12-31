---
name: to-tickets
description: Split an approved local spec into independently verifiable tickets with explicit blockers. Preview the breakdown before writing local drafts. No tracker or implementation.
disable-model-invocation: true
---

# Split an approved spec

Read the named `spec.md`, its relevant domain docs and local test conventions. Follow [the local draft rules](../to-spec/drafts.md). If the spec is ambiguous, not approved by the user or has unresolved behavior, identify the gap and stop. A request to split a spec doesn't authorize building it.

## Propose the split

Give each ticket a small user-visible result a fresh agent could demonstrate by itself. A first slice should exercise a real path through the system. Avoid separate database, service and UI tickets that prove nothing in isolation. For a wide mechanical migration, add compatibility first, migrate callers in verifiable batches, then remove the old contract after all batches pass.

Present IDs, outcomes, covered ACs, direct blockers with reasons, and a concrete check for each. Include every criterion. Only add an edge if the dependent behavior genuinely needs the earlier result. Number tickets in dependency order, `01` through `99`. Ask for approval of the breakdown before writing files unless the user has already approved that exact split. If revised, confirm the changed plan.

## Write local drafts

Write one `issues/NN-short-title.md` per approved slice. Keep the four metadata lines literal, one line per field. Use comma-separated IDs, or `none` for no blockers. The parent spec is always `../spec.md` relative to the ticket.

```markdown
# 02: Filter waiting requests by project

Status: open
Blocked by: 01
Covers: AC2, AC3
Verify: Choose a project in a list containing two projects. Clearing the filter restores both.

Spec: [Parent](../spec.md)

## Outcome
<Who can now do what; include the prerequisite result and why it's needed.>

## Acceptance
- [ ] <Specific observable result with example input.>
- [ ] <Boundary case or preserved behavior.>

## Scope and checks
<Non-goals, relevant constraints and real test command or reproducible steps.>
```

After writing, run `node <this-skill-dir>/scripts/check-tickets.mjs <feature-directory>` using quoted, resolved paths. It checks IDs, dependencies, completion evidence and criterion coverage without executing ticket content. Correct your own formatting errors, but don't change agreed scope to make a check pass. If validation can't run, say so. Report paths, blocked and ready IDs, then stop. Never start the first ticket automatically.
