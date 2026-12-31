# dotagents

My shared skills, extensions and hooks for [Claude Code](https://github.com/anthropics/claude-code) and [pi](https://github.com/earendil-works/pi). Edit a skill once and both tools see the change.

[![CI](https://github.com/therapys/dotagents/actions/workflows/ci.yml/badge.svg)](https://github.com/therapys/dotagents/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

## Install

```bash
npx github:therapys/dotagents install     # clone and link into ~/.claude and ~/.pi
npx github:therapys/dotagents update      # fast-forward the clone and refresh managed skills
npx github:therapys/dotagents status      # show repo and symlink state
npx github:therapys/dotagents uninstall   # unlink and restore backups
```

`install` clones into `~/.config/dotagents`, backs up existing tool directories as
`*.pre-dotagents`, links the config and installs extension dependencies. Repeating
`install` refreshes the links. Back up local files before `uninstall --purge`:
it deletes the entire clone, including private skills.

Override the path with `[dir]`, `--dir <path>` or `DOTAGENTS_DIR` (default
`$XDG_CONFIG_HOME/dotagents`). Set `DOTAGENTS_REPO` for a fork. `--skip-npm` skips
extension installs. The `visual-tools` extension installs Puppeteer and mermaid-cli
(~460 MB). If npm blocks Chromium's download, run `npm install-scripts approve puppeteer`
in that extension or set `PUPPETEER_EXECUTABLE_PATH`.

Fresh installs include engineering, design and productivity. Pass `--with-misc` or
`--with-in-progress` to `install` or `update` to enable optional buckets. Choices
persist in the clone. Retired skills never get linked.

**Upgrading from flat skills:** run `npx github:therapys/dotagents update` from a
clean, fast-forwardable checkout. This migrates existing dotagents skill links,
keeps miscellaneous tools enabled and leaves local flat skills in place. If you
pulled manually, rerun `install --skip-npm` against your clone. Resolve same-name
conflicts first; the installer won't pick one for you.

## Skills

Folders organize the source, not the command names. Use `/name` in Claude Code
or `/skill:name` in pi. Each link opens the actual instructions.

### User-invoked

These only run when you ask for them explicitly.

- [grill-me](skills/productivity/grill-me/SKILL.md) starts a design interview.
- [thermo-nuclear-code-quality-review](skills/engineering/thermo-nuclear-code-quality-review/SKILL.md) audits maintainability.

### Model-invoked

You can also invoke these directly.

| Area | Task | Skills |
| --- | --- | --- |
| [Engineering](skills/engineering/) | Fix a bug | [fix](skills/engineering/fix/SKILL.md), [diagnosing-bugs](skills/engineering/diagnosing-bugs/SKILL.md), [tdd](skills/engineering/tdd/SKILL.md), [interrogate](skills/engineering/interrogate/SKILL.md) |
| | Maintain a project | [autonomous-maintainer](skills/engineering/autonomous-maintainer/SKILL.md), [update-agents-md](skills/engineering/update-agents-md/SKILL.md) |
| | Deliver changes | [commit](skills/engineering/commit/SKILL.md), [ship](skills/engineering/ship/SKILL.md), [fix-ci](skills/engineering/fix-ci/SKILL.md), [get-pr-comments](skills/engineering/get-pr-comments/SKILL.md) |
| | Investigate service behavior | [posthog](skills/engineering/posthog/SKILL.md), [signoz-investigating-alerts](skills/engineering/signoz-investigating-alerts/SKILL.md) |
| [Design](skills/design/) | Build interfaces | [frontend](skills/design/frontend/SKILL.md), [extract-design-system](skills/design/extract-design-system/SKILL.md) |
| [Productivity](skills/productivity/) | Plan and learn | [grilling](skills/productivity/grilling/SKILL.md), [teach](skills/productivity/teach/SKILL.md), [visualize](skills/productivity/visualize/SKILL.md) |
| | Write and organize | [flesch-kincaid-proofreader](skills/productivity/flesch-kincaid-proofreader/SKILL.md), [gog](skills/productivity/gog/SKILL.md) |

Browse [occasional tools](skills/misc/), [experiments](skills/in-progress/) or
[retired skills](skills/deprecated/) separately. The organization and grilling
workflow draw on [Matt Pocock’s skills](https://github.com/mattpocock/skills).
See [frontend credits](skills/design/frontend/UPSTREAM.md) for the design guidance.
`teach` and `visualize` come from [learn](https://github.com/amosblomqvist/learn)
and use the pi extensions and agents below.

### Bug fixes

Try `/fix An explicit limit of zero returns ten rows` in Claude Code or
`/skill:fix An explicit limit of zero returns ten rows` in pi. Keep the four
[bug-fix skills](skills/engineering/fix/UPSTREAM.md) together: `fix` reads its siblings as
needed. Use `diagnosing-bugs` for investigation only, or `interrogate` to
check an existing diff. None of these commands commits or publishes changes.

## How it's wired

Both tools share a generated flat view. For example, `.linked-skills/fix` points
to `skills/engineering/fix`. Edit the source, not the generated directory. Existing
links reflect edits immediately; refresh after adding, moving or removing skills.

| Live path | Symlink target |
| --- | --- |
| `~/.claude/skills` | `dotagents/.linked-skills` |
| `~/.pi/agent/skills` | `dotagents/.linked-skills` |
| `~/.pi/agent/extensions` | `dotagents/pi/extensions` |
| `~/.pi/agent/agents` | `dotagents/pi/agents` |

The installer leaves settings, credentials, sessions and plugin caches alone.
`pi/settings.json` is a bootstrap copy. See [Claude setup](claude/setup.md) for
plugins and hooks. The optional [agent-sessions MCP server](mcp/agent-sessions/README.md)
lets both agents coordinate workers in visible tmux splits.

## Adding a skill

Create `skills/<bucket>/<name>/SKILL.md` and update the relevant indexes. See
[CONTRIBUTING.md](CONTRIBUTING.md) for frontmatter and placement. Keep personal
skills under `skills/private/<name>/` and synced account data under `skills/synced/`.
Both are available locally but excluded from Git and npm packages.

```bash
npm run check   # validate public skills and run tests
```

## License

[MIT](LICENSE)
