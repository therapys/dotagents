---
name: to-spec
description: Turn an agreed conversation or supplied plan into a local, testable feature specification for a fresh session. No ticket creation or publication.
disable-model-invocation: true
---

# Draft the spec

Synthesize the supplied material and decisions already made. Don't restart the interview. Check the relevant repo instructions, vocabulary, architectural decisions, current behavior and test conventions. Distinguish evidence from proposals. If there's no identifiable change, ask for the missing source and stop.

Use [the local draft rules](drafts.md). Write just `spec.md` for this feature. A new draft is not approval to build it.

```markdown
# <Feature>

## Problem and outcome
<Who is affected, what happens now, and the change they will observe.>

## Acceptance criteria
- AC1: <Given a starting state and action, what observable result follows?>
- AC2: <A meaningful boundary, failure case or behavior that must stay unchanged.>

## Decisions and constraints
<Agreed terminology, public contracts, project decisions and design references.>

## Verification
<For each criterion: realistic input, public interface, expected result and how to check it.>

## Out of scope
<Explicit exclusions.>

## Open questions
<Unresolved decisions and which behavior each affects, or None.>
```

Use as many numbered `- ACn: ...` lines as the behavior needs. Keep IDs stable across edits. Prefer an existing public interface a user or caller can exercise. Cite a relevant test and a real command when known. Don't claim a command ran or a design was approved unless it happened. Include enough context to work without this chat; don't prescribe speculative internal file layouts.

Return the path, a short summary, and anything blocking approval. If tickets already exist, flag any affected IDs for reconciliation. Stop for review; do not generate tickets, implement, or launch another workflow.
