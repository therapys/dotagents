---
name: grill-with-docs
description: Interview me about a change in this repo, resolve terminology and record agreed glossary entries and architectural decisions. Stop before writing a spec or building anything.
disable-model-invocation: true
---

# Interview with project memory

Read `grilling` and [domain-modeling](../domain-modeling/SKILL.md). Find `grilling` by its registered name, or in this checkout at [skills/productivity/grilling](../../productivity/grilling/SKILL.md) relative to this file's **real** location. Use their interview and terminology practices. For this pilot, the rules below replace `grilling`'s multi-question rounds and delegated fact finding:

1. Read the repo instructions, relevant glossary, decisions, code and tests. Investigate facts yourself rather than dispatching workers or asking the user to explain the code. Keep a short list of decisions that depend on each other.
2. Start with the problem and current workaround. What should the user be able to do that they can't do today? If the current behavior covers it, say so. Don't assume the feature is needed.
3. Ask **one consequential question per turn**, even when several are ready. Use the host's question tool when available. Give a recommendation with its trade-off. Let the answer change the next question. Cover important failure cases, what stays unchanged and how to observe success. Skip decisions already made.
4. As terms settle, propose exact glossary edits. Offer a decision record only when it meets the domain-modeling test. Apply agreed edits in the right context once authorized; otherwise keep proposals in chat. Write no other files. If a design needs visual feedback, respect the project's design process and mark the unresolved choice rather than inventing approval.
5. Recheck outstanding facts. Summarize agreed behavior, exclusions, verification, documentation changes and any unresolved choices. Ask for confirmation of the shared understanding, then stop. A confirmation doesn't start another command.

Example: “Show pending jobs” conflicts with a glossary where *pending* means queued. Ask whether a running job waiting on a person belongs in the list. That answer changes both the behavior and the term.
