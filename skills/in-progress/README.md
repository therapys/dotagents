# Single-agent pilot

These skills are optional. The installer includes them with `--with-in-progress`.
The pilot uses one agent at a time and stores planning drafts locally. No issue tracker, plugin, API key or orchestration service is required. The ticket checker needs Node.js 18+.

## User-invoked

Start each phase yourself. In Claude Code use `/name`; in pi use `/skill:name`.

| Command | What it leaves you with |
| --- | --- |
| [grill-with-docs](grill-with-docs/SKILL.md) | Agreed behavior, with confirmed terms and consequential decisions recorded when authorized. |
| [to-spec](to-spec/SKILL.md) | A reviewable `.scratch/<feature>/spec.md` with stable acceptance IDs. |
| [to-tickets](to-tickets/SKILL.md) | An approved sequence of verifiable slices in `.scratch/<feature>/issues/`, including blocking edges. |
| [implement](implement/SKILL.md) | One verified change for human review, or a specific reason it could not proceed. No commit. |

## Model-invoked

[domain-modeling](domain-modeling/SKILL.md) checks definitions against real examples and separates project vocabulary from architectural choices. The pilot also uses the existing [grilling](../productivity/grilling/SKILL.md), [tdd](../engineering/tdd/SKILL.md) and [interrogate](../engineering/interrogate/SKILL.md) skills. Keep all eight available.

## Try it in pi without changing your installation

From the pilot checkout, create the flat view in this clone using a temporary home. If `.linked-skills/implement` already exists, skip this step.

```sh
pilot_home=$(mktemp -d)
mkdir -p "$pilot_home/.pi/agent"
HOME="$pilot_home" node bin/dotagents.mjs install "$PWD" --skip-npm --with-in-progress
```

Then, from the project you want to work in, use the absolute path to this clone:

```sh
pi --no-skills --skill /path/to/dotagents/.linked-skills
```

This selects the pilot checkout's skills instead of your normal skill directories for this process only. Start pi normally to return to your usual set.

## Example: a job list

In one planning conversation, run these **separately**, reviewing the result between commands:

```text
/grill-with-docs Show me pending jobs that need my input.
/to-spec Draft the agreed behavior as waiting-jobs.
/to-tickets Split the approved .scratch/waiting-jobs/spec.md.
```

If *pending* already means *queued*, settle that distinction first. A first ticket might list jobs awaiting input; a second might narrow those results by project. Review the split before writing the files. If the project doesn't ignore `.scratch/`, choose an excluded location or approve a local ignore rule first.

Start a fresh session in the same workspace and supply the actual ticket path, for example:

```text
/implement .scratch/waiting-jobs/issues/01-list-waiting.md
```

The first ticket needs only its parent spec and the repository. Later tickets also need completed prerequisites with evidence and the corresponding behavior present in the checkout. Use the same command with one clear requirement instead of a path for a small, agreed change. Don't clear planning context until the tickets are written.

To inspect the plan without an agent, run the checker from the project root using the script's actual location:

```sh
node /path/to/dotagents/skills/in-progress/to-tickets/scripts/check-tickets.mjs .scratch/waiting-jobs
```

A directory reports the whole plan. A ticket path checks that one ticket and its prerequisites; blocked, invalid or finished tickets exit nonzero. The checker verifies structure, not the truth of evidence. It never runs text from the drafts. Keep the spec and tickets in the same workspace; ignored drafts won't follow a Git checkout automatically.

## Source

Adapted from [Matt Pocock's five engineering skills](https://github.com/mattpocock/skills/tree/558baad362af1352fb24c7998d758ba15ed8d581/skills/engineering) ([MIT](LICENSE)). This version keeps drafts local, asks one question at a time, verifies dependency order and stops before publication. Parallel execution and automated shipping are outside the pilot.
