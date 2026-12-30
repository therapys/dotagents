# Bug-fix skills

`fix` coordinates three sibling skills: `diagnosing-bugs`, `tdd` and `interrogate`.
The guides are written for both pi and Claude Code. They draw on:

- [Matt Pocock’s skills](https://github.com/mattpocock/skills/tree/558baad362af1352fb24c7998d758ba15ed8d581/skills/engineering) — `diagnosing-bugs` and `tdd`.
- [Lauren Tan’s pstack](https://github.com/cursor/plugins/tree/af458a9b16b38f5777f6961c27cd628910380dfa/pstack/skills) — `poteto-mode/playbooks/bug-fix.md`, `principle-attack-the-premise`, `tdd` and `interrogate`.

Both sources are MIT licensed (see [LICENSE](LICENSE)). This version separates diagnosis
from editing, allows a single reviewer, keeps unverified risks visible, and stops before
committing or publishing. It requires no particular agent runtime, model, or tracker.
