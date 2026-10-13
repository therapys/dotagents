# Interactive agent sessions

Local stdio MCP server for delegating tasks to **real interactive pi and Claude Code sessions** in splits of your current tmux window. Uses your installed CLIs and their existing authentication, settings, skills and permissions. No API keys or permission-bypass flags are added.

## Setup

Requirements: Node 18+, tmux, and `pi` / `claude` on PATH. Install dependencies (`dotagents install` also installs these):

```sh
cd ~/.config/dotagents/mcp/agent-sessions
npm install --omit=dev
```

Register with either or both clients (substitute your repo location):

```sh
pi mcp add agent-sessions -- node "$HOME/.config/dotagents/mcp/agent-sessions/server.mjs"
claude mcp add --scope user agent-sessions -- node "$HOME/.config/dotagents/mcp/agent-sessions/server.mjs"
```

Restart/reload the clients **inside tmux**. The MCP subprocess must inherit both `TMUX` and `TMUX_PANE`. A server started outside tmux cannot guess which window you mean. In pi, tools are discoverable through `tool_search` or codemode by default; optionally set `"exposure": "direct"` on the entry in `~/.pi/agent/mcp.json`.

Example request:

> Use agent-sessions to launch a Claude worker in /absolute/path/to/repo to review the auth flow. Inspect its output and collect its report. Don't change files.

## Tools

| Tool | Purpose |
| --- | --- |
| `agent_launch` | `agent` (`pi` or `claude`), absolute `cwd`, `message`, optional `model`; returns session UUID and pane |
| `agent_list` | Recover/list sessions belonging to this tmux window |
| `agent_inspect` | `id`, optional `lines` (1–500): terminal tail, process state, worker report |
| `agent_send` | `id`, `message`: bracketed paste and Enter for a follow-up |
| `agent_interrupt` | `id`: Ctrl-C (can cancel a turn or exit the TUI) |
| `agent_close` | `id`: kill pane; keep session history and reports |

Launch does not wait for the task to complete. Inspect sparingly for progress. Workers are asked to write a concise `result.md` report when finished or blocked. Reports are **worker claims**, not independently verified completion. A running process can be busy, idle, waiting for login, or waiting for approval. There are no automatic completion notifications.

**Inspect before sending.** Follow-ups go through terminal input, not a structured agent protocol. Only send when the agent's normal input prompt is ready; never send into a permission/trust dialog or automatically answer approvals. You can focus the pane and interact yourself, but don't type concurrently with orchestrator input. An existing report may describe an earlier turn; ask the worker to update it. Use one orchestrator per worker (simultaneous input from independent clients isn't coordinated).

## Boundaries

- These tools grant the orchestrator the ability to start coding processes, edit through them, and stop them. Enable only for trusted agents/projects. They are not a sandbox.
- Parallel workers share files when given the same cwd. Supply separate git worktree directories for concurrent edits; worktrees are not created automatically.
- Authentication, trust and permission prompts remain visible for **you** to resolve. Claude's inherited `CLAUDECODE` nesting marker is removed only for the independently launched worker TTY.
- MCP disconnect/reload does not kill workers. Reconnect in the same window and list them. Close explicitly when finished.
- No shell command strings from agents are executed: executable is restricted to pi/claude, arguments are quoted, control characters in follow-ups are rejected, and a wrapper retains the terminal after the worker exits so text cannot fall through to a shell.
- Sessions and reports live in `~/.local/state/dotagents/agent-sessions/<uuid>/` with private directory permissions. They may contain sensitive prompts/code; no retention cleanup is performed. Remove old directories yourself only after closing their panes.
- Terminal output is tail-truncated; this is not a full structured transcript or delivery guarantee. This version has no task queue, automatic merge, worktree management, or recursive orchestration policy enforcement.

## Test

```sh
node --test mcp/agent-sessions/sessions.test.mjs
```

The integration test uses a dedicated tmux socket and a fake coding CLI. It makes no model calls and never touches your current tmux window.
