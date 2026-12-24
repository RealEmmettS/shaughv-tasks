# SHAUGHV Tasks

See who owns each task, what your coding agents are building, and what’s ready for your review. Open a card in your browser to read the result, ask for a change, or mark it complete. You and your agents can both edit the board.

[Open your board](#open-your-board) · [Try a first task](#take-a-task-through-review) · [Install with npx](#install-with-npx) · [Downloads](#downloads-and-other-installs)

## Open your board

SHAUGHV Tasks is a plugin with seven skills. You can also install the skills directly. Both options use the same local board.

Open **the project you want to manage** in Codex, Claude Code, or another local coding tool that can edit files and run commands. Copy this whole message into that project’s chat.

```text
Set up SHAUGHV Tasks for the project open here.
https://github.com/RealEmmettS/shaughv-tasks/blob/main/AGENT-QUICKSTART.md
Reuse an existing install or recommend the best fit. If unclear, ask whether I want this branch, the repo, or all my projects.
Set up supported project hooks, open the board, and send me the link and what needs attention.
```

Tell your agent if you want to try it on a working branch, share it through the repository, or make the skills available across projects for your user account. Linked worktrees share one board. Each project keeps its own tasks and hooks.

The setup message asks your agent to open the board once. In Codex, review and trust the project hooks in `/hooks`. Your agents can track tasks, check in and read each other’s updates with the browser closed.

**Automatic opening is off by default.** You can change it anytime. Try asking your agent one of these things.

- **“Open my task board.”** Opens this project’s board now, even offline. Your preference stays the same.
- **“Open the board when I start work in this repo.”** Turns automatic opening on for this project on this computer.
- **“Stop opening the board automatically.”** Turns it off again. Task tracking continues.

Linked worktrees share the choice. Other repos, devices and teammates keep their own settings.

## Use Tasks across projects

For Codex or Claude Code, paste this into your agent once.

```text
Install SHAUGHV Tasks for my user account and enable automatic setup in this tool. Follow the user-wide steps at https://github.com/RealEmmettS/shaughv-tasks/blob/main/AGENT-QUICKSTART.md
```

This adds a short instruction for the current tool. Repeating account setup after updating removes the old automatic browser hook. Before your agent edits a project it checks for updates and repairs the board if needed. New boards stay local. Your other projects are left alone until you work there. Read-only questions skip setup.

If you installed the plugin manually, use the same message to enable this behavior. [How to turn it off](skills/tasks-start/references/updates.md#user-wide-tracking)

## See what needs attention

![Example Overview showing a review that unblocks another task, two agents, and one file changed on both branches.](docs/images/task-board.jpg)

**Overview** opens first. Review a decision, see what’s blocked, or open a task directly. The branch menu shows local changes. If the GitHub CLI already has access, you’ll also see matching pull requests, workflow results and deployments.

**Tasks** gives you the board and list. **Agents** shows who checked in, their latest update and when the coding tool last saw them. Choose **Set default** or ask your agent to change the starting view. Your choice opens immediately and is saved for the next session.

For a quick fix, ask your agent to track it on one task. It can post what passed and close the task once verified. Check-ins and checkouts stay on this device. Use task comments for discoveries, setbacks and what fixed them. Two agents can work from linked Git worktrees on one board. If both change the same file, the board flags it and each agent gets a heads-up on its next task command.

## Take a task through review

1. **Describe the work.** Choose **New task** and enter “Add a Help link to the mobile menu.” Open the card, set an **Owner**, and add a check under **Success criteria** such as “Help opens the support page on my phone.”
2. **See what changed.** The owner can use **Post result** to record what they tested and move the card into **Review**. Open the card and try the link on your phone.
3. **Make the call.** If the link works, check off the criterion and choose **Mark complete**. If it needs another pass, leave a **Comment** and move the card back to **Active**.

Milestones are optional. Create one under **… → New milestone** when several tasks share an outcome. Use **Memory** for project decisions you want to keep across chats.

**Starting a new chat?** Use **… → Agent brief** for the top open tasks or **Copy handoff** for a short summary of one task. Shift-click **Copy handoff** to include all its notes.

### Where your work lives

One local board serves your project and its linked Git worktrees. The primary checkout holds the Markdown records. Separate clones pick up changes through Git. You can work offline.

**Changing devices?** On a Git-tracked board, ask your agent to commit and push your changes. It should leave unfinished tasks open, record the next step and include related task files. A commit alone stays on that machine. On the next device, ask your agent to pick up that branch. It can fast-forward a clean checkout and read the open work. Private boards stay on one device.

**Finished work** stays in Completed while the page is open. After the records are committed, a fresh page puts those cards away. On a private board, the saved local archive is enough. Choose **… → Archive** to search by title or ID, read the original comments and results, or revisit a task. Reopening and finishing again keeps both snapshots.

Agents write for people in plain English. Technical details stay in the task file for the next agent, outside the visible board. Result notes explain the problem, how the agent investigated, what it decided, what it changed and which checks passed. The archive lives in `.tasks/archive/`. Check-ins, checkouts and view preferences stay local.

## Install with npx

If you prefer to install the skills yourself, open a terminal in your project folder. Use Node.js 22.20 or later. [Get Node.js](https://nodejs.org/en/download)

```sh
npx skills add RealEmmettS/shaughv-tasks --skill "*"
```

Choose the coding tools you use and the project install when prompted. Then paste the [setup message](#open-your-board) into your project chat to start the board and set up its hooks.

<details>
<summary>Install for several coding tools at once</summary>

**For Codex and Claude Code in this project**

```sh
npx --yes skills add RealEmmettS/shaughv-tasks --skill "*" --agent codex claude-code -y
```

**For every supported coding tool in this project**

```sh
npx --yes skills add RealEmmettS/shaughv-tasks --all
```

Add `-g` if you want the skills available across all your projects. Each board and its hooks still belong to the project where you run setup.

</details>

## Downloads and other installs

- **Complete kit.** Get all seven skills, the board, and the guides in one download. [Download the ZIP](https://github.com/RealEmmettS/shaughv-tasks/releases/latest/download/shaughv-tasks.zip)
- **Individual skills.** For tools that accept `.skill` uploads, choose the ones you need. [Download tasks-start.skill](https://github.com/RealEmmettS/shaughv-tasks/releases/latest/download/tasks-start.skill) · [Browse all seven](https://github.com/RealEmmettS/shaughv-tasks/releases/latest)

<details>
<summary>Install the ZIP or start its board directly</summary>

Extract the ZIP. To install the skills by hand, copy the seven folders inside `skills/` into your project's `.agents/skills/` for Codex or `.claude/skills/` for Claude Code. Then paste the setup message into that project's chat.

To start the board directly, open a terminal in the extracted folder and replace the example path below with your project's folder.

```sh
node skills/tasks-start/assets/setup.mjs --project "/path/to/your/project"
```

Open the local address shown under `url`. For project hooks, add `--hooks codex` or `--hooks claude` for the tool you use.

</details>

<details>
<summary>Install from the Codex or Claude Code marketplace</summary>

**Codex** · Run in a terminal.

```sh
codex plugin marketplace add RealEmmettS/shaughv-tasks
codex plugin add shaughv-tasks@shaughv-tasks
```

**Claude Code** · Run these commands one at a time in its chat.

```text
/plugin marketplace add RealEmmettS/shaughv-tasks
/plugin install shaughv-tasks@shaughv-tasks
```

Open your project chat and ask “Use the installed SHAUGHV Tasks plugin to open this repo’s board and set up its project hooks.”

</details>

## Updates

Ask your agent **“Update SHAUGHV Tasks in this project.”** Setup checks the latest stable GitHub release, verifies the download and installs the skills locally. Opening an existing board skips that check. No GitHub account is needed. Your agent can also run `node .tasks/setup.mjs` from the project folder.

When GitHub is unavailable, Tasks uses the installed copy. The board includes its fonts, icons, controls and artwork for offline use. Add `--offline` to skip the release check. Updates stay local to the project. Your task records and host installation stay in place.

For an older install without automatic updates, ask **“Update SHAUGHV Tasks in this project using its [agent guide](https://github.com/RealEmmettS/shaughv-tasks/blob/main/AGENT-QUICKSTART.md), then open my board.”** The same guide covers refreshing the skills listed by your coding tool.

<details>
<summary>Refresh the skills in my coding tool</summary>

- **npx** · Repeat the [project install](#install-with-npx) for the same coding tool and scope.
- **Codex marketplace** · Run `codex plugin marketplace upgrade shaughv-tasks`, then `codex plugin add shaughv-tasks@shaughv-tasks`.
- **Claude Code marketplace** · In a terminal, run `claude plugin marketplace update shaughv-tasks`, then `claude plugin update shaughv-tasks@shaughv-tasks`.
- **Manual download** · Replace the installed skill folders with the copies from the latest ZIP.

</details>

[What’s new](HUMAN_CHANGELOG.md) · [Agent setup guide](https://github.com/RealEmmettS/shaughv-tasks/blob/main/AGENT-QUICKSTART.md) · [Working from a chat snapshot](skills/tasks-management/references/chatgpt.md)
