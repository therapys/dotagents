# Upstream

Source: https://github.com/mattpocock/skills
Revision: `f3fc5632f401156837ee3872f14fe33ccf1024ea`
Paths: `skills/productivity/grill-me/SKILL.md` and `skills/productivity/grilling/SKILL.md`
License: MIT (see `LICENSE` in both local skill directories).

Local changes: expanded the grill-me description to mention spec clarification and
replaced its Claude-specific Skill tool delegation with a relative file read that
works in both Claude Code and pi. The grilling skill is unchanged. In pi, ask
questions individually with `ask_user_question`, respecting the harness's
one-question-at-a-time rule rather than upstream's batched rounds.
