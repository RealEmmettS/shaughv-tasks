# Set up SHAUGHV Tasks in the open project

For project setup, use the folder attached to the chat where the human pasted the setup message. Outside Git, use that project folder directly. In a terminal there, `git rev-parse --show-toplevel` prints its root. Change to that folder before running the commands below. If several repositories are open and the target is unclear, ask which one to use.

## Set up or resume

Check for an existing board, installed skills and a marketplace plugin first. Keep the human’s chosen scope and reuse a compatible install. For a new install, recommend the narrowest scope that fits the request. If the choice is unclear, ask once whether they want to try it on this branch, share it through this repo, or use it across projects.

- **Working branch.** Use the project commands in the current checkout. Leave changes uncommitted. Git can carry local changes across branch switches. Linked worktrees share a board and setup can write to the primary checkout. For strict isolation, use a separate clone and confirm the target before setup.
- **Repository.** Use the project commands below. The new board defaults to Git tracking. Explain which files to include when the human shares the setup through Git. Preserve existing tracking and respect requests for a personal board.
- **Across projects.** Use the chosen tool’s [marketplace plugin](README.md#downloads-and-other-installs) or add `-g` to the skills installer command below for the current user. Enable the user instructions below. If the user also wants this board open, run the installed setup helper here with the requested hook flag. Never scan or set up other projects during installation.

Use Node.js 22.20 or later for npx. Configure only supported project hooks and honor any request to skip them. Never stage, commit, push or switch branches as part of setup.

### Enable automatic setup across projects

For a user-wide install in Codex or Claude Code, locate the installed `tasks-start` skill. Run `node "<tasks-start>/assets/user.mjs" codex` or substitute `claude` for Claude Code. Check the returned host, enabled status and launcher. This adds a short rule to that host’s user instructions and a SessionStart hook to open an existing board. Mention `/hooks` review in Codex if needed. Leave the browser alone when the launcher has already opened it. For an account-only request, stop here.

Before working in a trusted project, the agent runs that launcher once per project per session. It checks GitHub, updates stale files, repairs missing ones and quietly creates a private board if needed. It works in ordinary project folders too. Skip read-only questions. Use the one-line result and read only the relevant task. [Details and removal](skills/tasks-start/references/updates.md#user-wide-tracking)

### Codex

```sh
npx --yes skills add RealEmmettS/shaughv-tasks --skill "*" --agent codex -y
node .agents/skills/tasks-start/assets/setup.mjs --hooks codex
```

### Claude Code

```sh
npx --yes skills add RealEmmettS/shaughv-tasks --skill "*" --agent claude-code -y
node .claude/skills/tasks-start/assets/setup.mjs --hooks claude
```

### Other setups

- **Already installed in this repository.** Reuse its current `tasks-start/assets/setup.mjs` with the hook flag for your tool. For a user-wide install, reuse its helper from the target project without installing a second copy.
- **Marketplace install.** When the human chose the marketplace, use the helper beside the loaded `tasks-start/SKILL.md`. Run it from their project. If its `--help` does not list `--hooks`, update that installation first.
- **Another coding tool.** Install the skills for that tool and run its `tasks-start/assets/setup.mjs` from the project. The board supports file and terminal access. Native hooks are available for Codex and Claude Code. [Project install options](README.md#install-with-npx)
- **Manual download.** Extract the [complete ZIP](https://github.com/RealEmmettS/shaughv-tasks/releases/latest/download/shaughv-tasks.zip) outside the target repository. From the project, run `node "/path/to/extracted/skills/tasks-start/assets/setup.mjs"` with the hook flag for your tool.
- **Personal board.** For a new Git project, add `--local` to the setup command if the human wants the board kept out of Git. Existing boards retain their tracking settings. Use `--repair` to upgrade without starting a stopped board.

### Update an existing project

Run the loaded helper or `node .tasks/setup.mjs` in this project. Each explicit start checks the latest public GitHub release, verifies a newer ZIP, installs all seven skills locally and continues with the new version. No GitHub login is required. If `update.skills` is present, use those skills for the rest of the session. If the check fails, report the reason briefly and use the installed version. Use `--offline` to skip the check. For an older setup without an updater, refresh the same installation first. [Update and recovery instructions](skills/tasks-start/references/updates.md)

Keep setup local. Never stage, commit, push or change branches to update Tasks.

### Open the board and pick up work

1. Check the setup output. `project` must be the selected repository and `board` its `.tasks/` folder. For a linked Git worktree, `sharedFrom` points to the primary checkout that owns the shared board. If `preservedSnapshot` is reported, mention the separate files left in place. Reconcile differences deliberately. Open the verified `url` and give the human the link.
2. Check `hooks` when you requested them. `configured` means the commands were written and verified in the project settings. In Codex, tell the human to review the project hooks in `/hooks` when `pendingReview` is true. If setup reports `needs-merge`, finish the merge in the indicated project settings and verify the installed commands. The host guide covers inline TOML, existing local settings, and native review. [Hook setup and verification](skills/tasks-start/references/hosts.md#optional-native-hooks)
3. Follow the effective root instructions. Run `node .tasks/board-server.mjs agent brief`, then `brief ID` for the task you take. Summarize the first useful action. Open the full record, memory or milestones only for missing context.
4. Overview opens immediately. Choose **… → Set default** or run `node .tasks/board-server.mjs agent home tasks` when asked to start on the task board. Use `overview` or `agents` for the other views. Omit the view to read the current setting. The server reads Git locally. For a GitHub origin it uses the existing `gh` login without prompts. Check the branch menu for available pull requests, Actions and deployments. Keep unavailable sources optional. Skip installation, credentials and extra setup.

## Operate the board

Run the client in your own checkout. Reuse a matching task or make one. A routine edit can take two commands, with the work and verification in between. Replace `abc` with the returned ID.

```sh
node .tasks/board-server.mjs agent create --title "Fix the settings label" --to Active --by Codex
node .tasks/board-server.mjs agent finish abc --by Codex --text "Verified the label in both themes."
```

Use `comment` for useful progress. Use `result` for an outcome that still needs a decision and `move abc --to Review` when the developer should judge it. Close verified work automatically. A saved result stays on an open task if prerequisites, subtasks, required checks or concurrent edits prevent completion. Resolve them and use `complete abc`.

### Longer or parallel work

```sh
node .tasks/board-server.mjs agent checkin abc --by Codex --text "Checking keyboard navigation on the mobile menu."
node .tasks/board-server.mjs agent comment abc --by Codex --text "Escape closes the menu. Restoring focus next."
```

A check-in is also a task comment. Later comments and results update the same session. Use `checkout abc --by Codex` when leaving the task open. Host events can supply last-seen times automatically. Skip periodic reports. Where the host supplies no session ID, use a distinct stable `--session KEY` on commands from parallel agents. Treat overlap notices as a reason to compare edits and coordinate. They never lock files.

[Full command reference](skills/tasks-start/references/agents.md)

## Resume and recover

- **Stale edit** — read the latest revision, merge the intended change, then submit again. Keep unrelated edits and unknown record sections.
- **Another project is open** — use the URL returned by this project's helper or run `node .tasks/board-server.mjs ensure` here. Each board has its own root and identity.
- **Linked worktrees** — run setup once in each checkout. The client shares the primary board automatically. Separate clones still synchronize Markdown through Git.
- **Chat-only agent** — use **… → Agent brief** or a task’s **Copy handoff**. Shift-click for full notes. [Snapshot workflow](skills/tasks-management/references/chatgpt.md)
- **Manual recovery or no Node** — follow the [setup reference](skills/tasks-start/references/setup.md). The static dashboard can edit selected local files in a browser supporting file handles.
