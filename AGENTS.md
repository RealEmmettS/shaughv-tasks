# AGENTS.md — shaughv-tasks

This is Emmett's standalone task + workplace-memory Codex plugin. The README is for users
installing it; this file is for you, future Codex, when editing it.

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
extracted from the larger `shaughv-code` bundle) so the task system can be installed on its
own. It is the single editable source of truth for the task + workplace-memory system across
all of Emmett's agents.

It ships **no MCP servers and no slash-command files.** The `/tasks-*` entry points are
user-invocable *skills* (Codex surfaces a user-invocable skill as a slash command
automatically). The live board is a zero-dependency Node HTTP server launched by the
`tasks-start` skill in the target repo — not an MCP server.

Don't introduce `agents/`, `hooks/`, MCP servers, or `commands/` unless Emmett explicitly
asks to expand scope.

> Note: that rule is about **bundling those things in the plugin**. A skill that writes hooks
> into a *target* repo when run does not violate it. `/tasks-start` ships
> `skills/tasks-start/assets/board-server.mjs` and offers to wire board-maintenance hooks into
> the **target repo's** `.claude/settings*.json` or `.codex/hooks.json`; `/tasks-remove` removes both. Those hooks
> live in the target repo, never in this plugin.

The bundle is consumable three ways: (1) the Claude Code marketplace install in the README,
(2) the Codex marketplace install in the README, and (3) `npx skills add RealEmmettS/shaughv-tasks`
for a skills-only install in any [skills.sh](https://skills.sh)-supported agent. Root content
— `skills/`, `.codex-plugin/plugin.json` — is the authoring source of truth; the Codex surface
is a generated copy of it (see "Codex plugin surface").

## Codex plugin surface

Codex installs a marketplace plugin by snapshotting a self-contained plugin **subdirectory**
named by the marketplace entry — it cannot consume this repo's flat root (which must stay flat
for Claude Code). So the Codex surface is a tracked, generated package:

- **`plugins/shaughv-tasks/`** is the self-contained Codex package — a generated copy of root
  `.codex-plugin/plugin.json` and a copy of `skills/`. **Never hand-edit it.** Regenerate from
  root with `pwsh ./build-codex-plugin.ps1` (validate with `-Check`).
- **`.agents/plugins/marketplace.json`** is the Codex marketplace entry. Its source is
  `{ "source": "local", "path": "./plugins/shaughv-tasks" }` — a subdirectory, not the repo
  root (Codex does not list a plugin whose local source path is the marketplace root itself).
  `authentication` is `ON_INSTALL` because Codex currently accepts only `ON_INSTALL` or
  `ON_USE`; this skills-only bundle still has no secrets or OAuth-gated MCP to authenticate.
- **`.codex-plugin/plugin.json`** is the Codex manifest (source of truth, copied verbatim into
  the package). Keep it lowercase. It points at `./skills/` and carries **no** `mcpServers`
  key — this surface is skills-only.
- **No `.mcp.json` and no `.codex/config.toml`.** This bundle has no MCP servers, so — unlike
  shaughv-code — there is nothing to wrap or to fall back to, and the build script just copies
  the manifest + skills verbatim.
- The Claude marketplace surface lives in `.claude-plugin/`; don't rename or remove it when
  editing the Codex surface.

## Editing a skill

- Edit `skills/<name>/SKILL.md` directly. No `.skill` zip to rebuild.
- Regenerate the Codex package after any change to root `skills/` or `.codex-plugin/plugin.json`:
  `pwsh ./build-codex-plugin.ps1` (verify with `-Check`). Commit the regenerated
  `plugins/shaughv-tasks/` alongside the root change; never hand-edit the package. CI
  (`.github/workflows/validate.yml`) re-runs `build-codex-plugin.ps1 -Check`, validates the JSON
  manifests, and checks version lockstep on every PR and push to `main`.
- Changes propagate to Codex via `codex plugin marketplace upgrade shaughv-tasks` and
  `codex plugin add shaughv-tasks@shaughv-tasks` after the commit is pushed; to Claude Code via
  `/plugin marketplace update`; to `npx skills` installs via `npx skills update`.

## Adding a skill

1. Create `skills/<kebab-name>/SKILL.md` with frontmatter (`name:` MUST match the directory
   name; keep `description` under 1024 chars). Supporting docs in `references/`, code in
   `examples/`, assets in `assets/`.
2. Bump `version` in all three manifests (`.codex-plugin/plugin.json`,
   `.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json`) and keep
   `skills/tasks-start/assets/board-version.json` in lockstep.
3. Regenerate the Codex package: `pwsh ./build-codex-plugin.ps1`.
4. Add a release entry to both changelogs (see the Changelog rule below).

## Changelog rule

Two changelogs in parallel — `CHANGELOG.md` (technical, Keep a Changelog, semver) and
`HUMAN_CHANGELOG.md` (plain-English, no versions/paths/jargon). Every release in one has a
matching section in the other; whenever you bump `version` you MUST update both in the same
commit, using the labels **Added**, **Improved**, **Fixed**, **Removed**, **Security**,
**Behind the scenes**. Purely internal changes still get a one-line **Behind the scenes** note.

## Quirks to leave alone

- The `skills/` directory MUST stay lowercase. Case-only renames on Windows need a two-step
  `mv` (e.g. `mv skills tmp && mv tmp skills`).
- `.gitattributes` pins `skills/tasks-start/assets/vendor/**` (and its Codex mirror) as
  `binary` so the sha256-pinned board assets stay byte-exact across OS checkout and pass the
  `build-codex-plugin.ps1 -Check` byte-compare. Nothing in this mirror is *generated* text
  (manifest + skills are copied verbatim), so — unlike shaughv-code — no `.mcp.json text eol=lf`
  pin is needed.

## What not to do

- Keep release archives out of Git. Publish them as GitHub Release assets.
- Don't hand-edit `plugins/shaughv-tasks/` — it's generated. Edit root content and re-run
  `build-codex-plugin.ps1`.
- Don't add MCP servers, commands, or a `.mcp.json` without an explicit ask.
- Don't write tests. The useful checks are `build-codex-plugin.ps1 -Check`, manifest
  validation, Codex marketplace discovery, and seeing a skill trigger on its phrases.

## Publishing downloads

Only maintainers publishing this plugin use this workflow. Consumer projects check GitHub Releases directly. Keep their setup independent of publishing access.

1. Update the root sources, all version markers and both changelogs together. Regenerate the Codex package and run the validation above. Verify a fresh install and an upgrade on disposable boards.
2. Push the release branch to this plugin's origin. Check the pull request's Validate workflow and the merged `main` revision. Resolve the exact commit with `git rev-parse origin/main` after fetching. Verify it is the reviewed merge.
3. Build the archives below. From the output folder verify `shasum -a 256 -c SHA256SUMS.txt` or the platform equivalent. Use `gh release create v<version> --repo RealEmmettS/shaughv-tasks --target <merge-sha> --draft --title "SHAUGHV Tasks <version>" --notes-file <notes> shaughv-tasks.zip *.skill SHA256SUMS.txt`. Check all nine assets and the tag target before publishing with `gh release edit v<version> --repo RealEmmettS/shaughv-tasks --draft=false --latest`.
4. Confirm the public latest release reports the expected tag, ZIP size and SHA-256 digest. Download the published assets to a clean folder and verify the checksums again. Run an older updater against the public release in a temporary project, then repeat offline. Check that task records survive and no project Git operations occurred.

After merging, run `pwsh ./build-release.ps1 -Revision <merge-sha> -Destination <output-folder>`. Attach the complete ZIP, seven individual `.skill` archives, and the checksum file to the matching GitHub release. The root skills are the editable sources.
