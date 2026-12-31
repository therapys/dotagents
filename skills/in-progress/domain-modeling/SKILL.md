---
name: domain-modeling
description: Resolve ambiguous project terminology, refine a domain glossary, or document an architectural trade-off. Use when defining or changing a concept, not for routine use of existing terms.
---

# Make project language precise

Read project instructions and the closest relevant `GLOSSARY.md` and decision records. If `GLOSSARY-MAP.md` exists, use it to pick the right context. The same word can legitimately mean different things in different parts of a system. Ask if the boundary is unclear.

## Test a definition

- Compare what the user means with the words in the docs, tests and public interface. Distinguish current behavior from a requested change. Show contradictions rather than silently picking a winner.
- Offer a concrete case that would fall on different sides of two plausible definitions. For example, is a trial account with no invoice a *paying customer*? Resolve one ambiguity at a time.
- Prefer the team's existing term when it fits. Qualify an overloaded word by its owner within a context. Record a useful distinction, not a list of synonyms for everyday programming terms.

## Record only settled decisions

Follow the repo's format. When asked to write project documentation, make the smallest agreed edit and preserve unrelated text. If authority or wording is uncertain, propose the exact change in chat first. Never edit documents in a read-only task. Don't create empty templates, change code, commit or publish.

**Glossary:** default to `GLOSSARY.md` at the applicable root. Give the canonical term, one or two sentences defining membership and, if useful, a confusing alternative to avoid. Keep implementation details, requirements and meeting notes elsewhere.

> **Pending decision**: A request that needs a person's answer before work can continue. A queued job is not a pending decision.

**Architectural decision record:** propose one only if the choice is costly to reverse, a future reader could reasonably expect the opposite, and there was a real alternative. Explain the constraint, choice, rejected alternative and consequence in a short paragraph. Default to `docs/adr/NNNN-short-title.md` using the next free number. Link a superseding decision to its predecessor; don't erase historical records.

Report what changed or remains proposed. A newly agreed word alone is not an architectural decision.
