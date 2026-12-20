// One install per host. Keep a stable launcher even if the host rotates its plugin cache.
// During work only the selected project is passed to the verified setup helper.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { resolveUpdate, versionOrder } from './updates.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const tools = ['boards', 'create', 'management', 'memory', 'remove', 'start', 'update'];
const begin = '<!-- shaughv-tasks:begin -->';
const end = '<!-- shaughv-tasks:end -->';
const read = (file) => (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '');
function save(file, bytes) {
  if (fs.lstatSync(file, { throwIfNoEntry: false })?.isSymbolicLink())
    throw Error('Linked file left untouched: ' + file);
  if (fs.existsSync(file) && fs.readFileSync(file).equals(Buffer.from(bytes))) return;
  const tmp = file + '.' + process.pid + '.tmp';
  fs.writeFileSync(tmp, bytes, { flag: 'wx', mode: fs.existsSync(file) ? fs.statSync(file).mode : 0o600 });
  try {
    fs.renameSync(tmp, file);
  } finally {
    fs.rmSync(tmp, { force: true });
  }
}
function current(base) {
  const v = read(path.join(base, 'version')).trim();
  if (v && !/^\d+\.\d+\.\d+$/.test(v)) throw Error('Re-enable user setup to repair the version marker.');
  return v;
}

function configure(host, remove) {
  if (!['codex', 'claude'].includes(host)) throw Error('Use node user.mjs codex|claude [--remove]');
  const root = path.resolve(
    host === 'codex'
      ? process.env.CODEX_HOME || path.join(os.homedir(), '.codex')
      : process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude'),
  );
  const base = path.join(root, 'shaughv-tasks');
  const launcher = path.join(base, 'work.mjs');
  const override = path.join(root, 'AGENTS.override.md');
  const instructions =
    host === 'claude'
      ? path.join(root, 'CLAUDE.md')
      : read(override).trim()
        ? override
        : path.join(root, 'AGENTS.md');
  const before = read(instructions);
  const start = before.indexOf(begin),
    stop = before.indexOf(end);
  if (
    start < 0 !== stop < 0 ||
    start > stop ||
    start !== before.lastIndexOf(begin) ||
    stop !== before.lastIndexOf(end)
  )
    throw Error('Review the existing SHAUGHV Tasks block in ' + instructions);
  const rest =
    stop < 0 ? before : before.slice(0, start) + before.slice(stop + end.length).replace(/^\r?\n/, '');
  if (remove) {
    if (start >= 0) save(instructions, rest);
    return { host, instructions, enabled: false };
  }

  const version = JSON.parse(read(path.join(here, 'board-version.json'))).pluginVersion;
  if (!/^\d+\.\d+\.\d+$/.test(version)) throw Error('Invalid skill version.');
  const source = path.resolve(here, '../..');
  const dest = path.join(base, '.releases', version, 'skills');
  const prior = current(base);
  if (prior && versionOrder(prior, version) > 0)
    throw Error('Refresh the host plugin before replacing a newer user install.');
  for (const name of tools) {
    const dir = 'tasks-' + name;
    const from = path.join(source, dir);
    if (!read(path.join(from, 'SKILL.md')).includes('name: ' + dir)) throw Error('Missing skill: ' + dir);
    for (const item of fs.readdirSync(from, { recursive: true })) {
      const file = path.join(from, item);
      if (!fs.lstatSync(file).isFile()) continue;
      const to = path.join(dest, dir, item);
      fs.mkdirSync(path.dirname(to), { recursive: true, mode: 0o700 });
      save(to, fs.readFileSync(file));
    }
  }
  save(path.join(base, 'updates.mjs'), fs.readFileSync(path.join(here, 'updates.mjs')));
  save(launcher, fs.readFileSync(fileURLToPath(import.meta.url)));
  save(path.join(base, 'version'), version + '\n');
  const rule = [
    begin,
    'Before edits or multi-step work in a trusted project (Git or folder), run ' +
      '\x60node "' +
      launcher +
      '"\x60 from its root once per session unless opted out. Skip read-only questions. ' +
      'For SHAUGHV Tasks use \x60node .tasks/board-server.mjs agent\x60 to reuse or create one task, ' +
      'checkin for significant changes, finish verified work. Use brief sparingly. ' +
      'Keep setup changes out of commits unless requested.',
    end,
    '',
  ].join('\n');
  const after =
    start < 0
      ? before + (before && !before.endsWith('\n') ? '\n' : '') + rule
      : before.slice(0, start) + rule + before.slice(stop + end.length).replace(/^\r?\n/, '');
  save(instructions, after);
  return { host, instructions, launcher, enabled: true, version };
}

async function prepare(values) {
  const version = current(here);
  if (!version) throw Error('Enable user setup first.');
  const { setup, update } = await resolveUpdate(here, version, version, values.offline);
  if (!setup || !update.skills)
    throw Error('Incomplete user installation. Run user.mjs again from the installed plugin.');
  const selected = path.basename(path.dirname(update.skills));
  if (versionOrder(selected, version) > 0) save(path.join(here, 'version'), selected + '\n');
  const output = execFileSync(
    process.execPath,
    [setup, '--auto', '--repair', '--offline', '--project', values.project || '.'],
    { encoding: 'utf8', windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] },
  );
  const result = JSON.parse(output);
  const message = { status: result.status, version: result.version };
  if (result.project !== fs.realpathSync(values.project || '.')) message.project = result.project;
  if (update.reason) message.updateUnavailable = update.reason;
  if (result.skills) message.skillFilesUpdated = result.skills;
  return message;
}

try {
  const work = path.basename(fileURLToPath(import.meta.url)) === 'work.mjs';
  const { values, positionals } = parseArgs({
    allowPositionals: !work,
    options: work
      ? { project: { type: 'string' }, offline: { type: 'boolean' } }
      : { remove: { type: 'boolean' } },
  });
  console.log(JSON.stringify(work ? await prepare(values) : configure(positionals[0], values.remove)));
} catch (error) {
  console.error(error.stderr?.trim() || error.message);
  process.exitCode = 1;
}
