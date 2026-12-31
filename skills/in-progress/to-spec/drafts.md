# Local draft rules

Use the agreed project root and `.scratch/<feature>/` unless the user or repo specifies another local draft directory. Use a short lower-kebab-case slug, never raw user input as a path. Keep `spec.md` and `issues/` together. Resolve ambiguity before choosing among multiple features.

- Check the path stays inside the intended workspace, including symlinks. Never write through a link outside it. Use only the requested feature's files. Keep secrets and personal data out.
- In Git, check `git check-ignore -v -- .scratch/<feature>/spec.md` (adjust for the actual destination) and check existing targets aren't tracked. If the drafts aren't excluded, offer a local ignore rule or a different location. Until authorized, return the draft in chat instead of editing ignore rules, Git configuration or tracked files. Respect read-only requests.
- Read existing files first. Preserve stable IDs, human notes and completion evidence. Ask before replacing, renaming or deleting existing work. Don't silently create a second plan for the same feature.
- Write only the requested local artifacts. Never post issues, change tracker state, stage, commit, push or start implementation as a side effect of planning.
