# CLAUDE.md — shaughv-tasks

This is Emmett's standalone task + workplace-memory plugin. The README is for users
installing it; this file is for you, future Claude, when editing it.

## Onboarding an agent into a project

Use the repository open in the human's chat as the target. Follow the
[agent quickstart](https://github.com/RealEmmettS/shaughv-tasks/blob/main/AGENT-QUICKSTART.md)
to reuse an existing install or choose a branch, repository or user-wide install. For account-wide setup, run the installed `tasks-start/assets/user.mjs` with `codex` or `claude` once. Do not scan projects. For an account-only request, stop there. The README's project setup message requests hooks for the current tool.
Run the helper with `--hooks codex` or `--hooks claude` as appropriate, check the returned
project and hook status, and report what needs attention. Only open the browser on request.
For an existing board, use `node .tasks/board-server.mjs ensure --open` to open it once.
Use `node .tasks/board-server.mjs agent auto-open on|off` for an explicit change to this
project’s local startup preference. It starts off.
[Agent operations](skills/tasks-start/references/agents.md) covers the shared board and task records.

## What this repo is

A focused, **skills-only** plugin: the seven SHAUGHV `tasks-*` skills (grown from the five
lifted out of the larger `shaughv-code` bundle) so the task system is installable on its
own in any agent.
The entire purpose is to be a single editable source of truth for the task + workplace-
memory system across all of Emmett's instances.

It ships **no MCP servers and no slash-command files.** The `/tasks-*` entry points are
user-invocable *skills* (Claude Code / Codex surface a user-invocable skill as a slash
command automatically). The live board is a zero-dependency Node HTTP server that the
`tasks-start` skill launches in the target repo — it is **not** an MCP server.

Don't introduce `agents/`, `hooks/`, MCP servers, or `commands/` unless Emmett explicitly
asks to expand scope.

> Note: that rule is about **bundling those things in the plugin itself**. It is NOT
> violated by a skill that writes hooks into a *target* repo when run. The `tasks-*` skills
> do exactly this: `/tasks-start` ships a zero-dependency Node board server
> (`skills/tasks-start/assets/board-server.mjs`) and offers to wire board-maintenance hooks
> into the **target repo's** `.claude/settings*.json` or `.codex/hooks.json`; `/tasks-remove` tears both back down.
> Those hooks live in whatever repo the skill is run in — never in this plugin.

## The seven skills

| Skill | Role |
|---|---|
| `tasks-start` | Stands up `.tasks/` (TASKS.md, MILESTONES.md, working memory, deep memory, `secure/`, `config.json`, dashboard), asks ONCE whether the board is git-tracked or local (persisted to `config.json`, never re-asked), launches the live board, bootstraps memory. The only skill that carries assets. |
| `tasks-create` | Guided creation: level selection, scope/non-goals, invariants, functional/evidence bars, authoritative oracles and load-bearing premises for consequential work, finite budgets for open-ended work, progressive rungs, links/owners, default Verification, and conditional Evidence/Attempts. |
| `tasks-update` | Syncs external status without confusing it with acceptance, surfaces semantic stagnation/unsupported completion and unbounded open work plus stale/at-risk items, archives cleared milestone work, and fills memory gaps. |
| `tasks-management` | Reference (`user-invocable: false`) — formats, hierarchy, compact typed continuation state, evidence receipts, structured attempts, authorized-only waivers (`[~]` never means unavailable evidence), milestone qualification, recurrence classification, bounded route audits, completion gates, and multi-operator conventions. |
| `tasks-memory` | Reference (`user-invocable: false`) — the two-tier `.tasks/CLAUDE.md` + `.tasks/memory/` model, the secrets policy, and the `secure/` private tier. |
| `tasks-boards` | Reference (`user-invocable: false`) — multi-board machines: resolve this repo's board from its own `.board-server.json`, verify identity via `/api/ping` root, never trust a port. |
| `tasks-remove` | Decommissions the system, folds memory + open tasks/milestones/evidence debt back into the repo's own `CLAUDE.md` + `memory/`, explicitly dispositions remaining Backlog, handles `secure/` (never promoted), and deletes `.tasks/`. |

## Persistence model (the point of this plugin)

Tasks and memory are **persistent across sessions**. `/tasks-start` is idempotent — re-run
it days later and it reloads the existing `.tasks/` and resumes. The **task list itself is
the continuity layer**: the Active column shows what's in flight, and each
`.tasks/tasks/<id>.md` carries compact acceptance, unresolved verification, current evidence,
latest material attempt/failed route, status, activity, and exact next action. On resume,
`tasks-start` reads that typed packet rather than loading an exhaustive transcript. A fresh
`/tasks-start` still scaffolds the memory tree + config up front. Keep that durable,
model-neutral property intact.

## Cross-references to shaughv-code skills

A few task skills softly reference skills that live in the companion `shaughv-code` plugin
(`ttdr`, `personal-productivity`, `iterative-plan`, `git-workflow`). Each is worded as "use
the `X` skill **if installed**; otherwise <inline fallback>" so nothing hard-depends on
shaughv-code being present. Keep new cross-references degradation-safe the same way.

## Editing a skill

- Edit `skills/<name>/SKILL.md` directly. No `.skill` zip, no build step for the Claude
  surface.
- After editing root skills or `.codex-plugin/plugin.json`, regenerate the Codex package:
  `pwsh ./build-codex-plugin.ps1` (verify with `-Check`), and commit the regenerated
  `plugins/shaughv-tasks/` too.
- CI (`.github/workflows/validate.yml`) re-runs `build-codex-plugin.ps1 -Check`, validates
  every JSON manifest, and checks version lockstep on every PR and push to `main` — so a
  forgotten regeneration or a drifted package can't land on `main` unnoticed. CI
  **validates**; it does not regenerate the package for you.
- Changes propagate to every Claude instance via `/plugin marketplace update`, to Codex via
  `codex plugin marketplace upgrade shaughv-tasks`, and to `npx skills` installs via
  `npx skills update`.

## The Codex surface

Codex installs a marketplace plugin by snapshotting a self-contained **subdirectory** named
by the marketplace entry — it can't consume this repo's flat root (which must stay flat for
Claude Code). So the Codex surface is a tracked, generated package:

- **`plugins/shaughv-tasks/`** — generated copy of root `.codex-plugin/plugin.json` + a copy
  of `skills/`. **Never hand-edit it.** Regenerate with `pwsh ./build-codex-plugin.ps1`.
- **`.agents/plugins/marketplace.json`** — the Codex marketplace entry; its source path is
  `./plugins/shaughv-tasks` (a subdirectory, not the repo root).
- **`.codex-plugin/plugin.json`** — the Codex manifest (source of truth, copied verbatim into
  the package). Points at `./skills/`. Carries **no** `mcpServers` key — skills-only.
- Unlike shaughv-code there is **no `.mcp.json` and no `.codex/config.toml`** (nothing to wrap
  or fall back to), so the build script just copies the manifest + skills verbatim.

## Bumping the version

Bump the same version in all three manifests, the board bundle marker, and the changelogs,
in one commit:
1. `.claude-plugin/plugin.json`
2. `.claude-plugin/marketplace.json`
3. `.codex-plugin/plugin.json`
4. `skills/tasks-start/assets/board-version.json` (the portable copied-board bundle marker)
5. `CHANGELOG.md` (new `## [x.y.z]` heading) + `HUMAN_CHANGELOG.md` (lockstep — see below)
6. Regenerate the Codex package: `pwsh ./build-codex-plugin.ps1`.

CI fails the push if any of these version sources disagree.

## Changelog rule

Two changelogs in parallel: `CHANGELOG.md` (technical, Keep a Changelog, semver) and
`HUMAN_CHANGELOG.md` (plain-English companion — no versions, no paths, no jargon). Every
release in one has a matching section in the other. Whenever you bump `version`, update BOTH
in the same commit, using the category labels **Added**, **Improved**, **Fixed**, **Removed**,
**Security**, **Behind the scenes**. Purely internal changes still get a one-line **Behind the
scenes** note. (The `human-changelog` skill in `shaughv-code` encodes the full translation
rules if you need a refresher.)

## Quirks to leave alone

- The `skills/` directory MUST stay lowercase. Case-only renames on Windows need a two-step
  `mv` (e.g. `mv skills tmp && mv tmp skills`).
- `skills/tasks-start/assets/vendor/**` is pinned `binary` in `.gitattributes` (root + the
  Codex mirror). Those files are sha256-verified by `board-server.mjs` at install time and
  byte-compared by `build-codex-plugin.ps1 -Check`; never let an editor or EOL normalization
  touch them.
- `board-server.mjs` and `dashboard.html` resolve their own paths at runtime from the
  `.tasks/` folder. `/tasks-start` resolves its loaded skill directory and passes the absolute
  assets path as `SHAUGHV_TASKS_ASSETS_DIR` for the offline bundled-font tier; host-specific
  plugin-root variables are fallbacks only. `assets/board-version.json` must match the plugin
  manifests so Claude Code, Codex, and standalone skills.sh installs compare upgrades alike.

## What not to do

- Don't hand-edit `plugins/shaughv-tasks/` — it's generated. Edit root content and re-run
  `build-codex-plugin.ps1`.
- Don't add MCP servers, commands, or a `.mcp.json` without an explicit ask — this bundle is
  deliberately skills-only.
- Don't write tests. The skills are documentation/prompts; the meaningful checks are
  `build-codex-plugin.ps1 -Check`, manifest validation, and `claude --plugin-dir <path>` +
  seeing a skill trigger on its phrases and the board come up.

## Publishing downloads

After merging, run `pwsh ./build-release.ps1 -Revision <merge-sha> -Destination <output-folder>`. Attach the complete ZIP, seven individual `.skill` archives, and the checksum file to the matching GitHub release. The root skills are the editable sources.
