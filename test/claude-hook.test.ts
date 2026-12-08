// Claude Code's WorktreeCreate and WorktreeRemove hooks on lane slots (lane hook ...).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { capture, git, lane, locked, makeRepo, take } from './support.ts';

const { cmdHook } = lane;

/** Runs a hook as Claude Code would, its notes on stderr kept quiet; returns what it printed on stdout. */
function hook(event: string, input: object, force = false): string {
  const err = console.error;
  console.error = () => {};
  try {
    return capture(() => cmdHook(event, JSON.stringify(input), { force })).out;
  } finally {
    console.error = err;
  }
}

const create = (cwd: string, name: string) =>
  hook('worktree-create', { session_id: 's1', cwd, hook_event_name: 'WorktreeCreate', name }).trim();
const remove = (cwd: string, worktreePath: string, force = false) =>
  hook('worktree-remove', { session_id: 's1', cwd, hook_event_name: 'WorktreeRemove', worktree_path: worktreePath }, force);

test('worktree-create takes a slot for the name and prints only its path', () => {
  const main = makeRepo('h1');
  const dir = create(main, 'bold-oak-a3f2');
  assert.ok(path.isAbsolute(dir), dir);
  assert.equal(path.basename(dir), 'h1-1');
  assert.match(locked(main, dir) ?? '', /^bold-oak-a3f2/);
  assert.equal(git(dir, 'branch', '--show-current'), 'bold-oak-a3f2');
});

test('worktree-create for a name that already holds a slot gives that slot again', () => {
  const main = makeRepo('h2');
  const first = create(main, 'feat-x');
  assert.equal(create(main, 'feat-x'), first);
  assert.equal(git(main, 'worktree', 'list').split('\n').length, 2, 'no second slot');
});

test('worktree-create from inside a slot takes another slot of the same repository', () => {
  const main = makeRepo('h3');
  const first = create(main, 'feat-x');
  const second = create(first, 'helper');
  assert.equal(path.basename(second), 'h3-2');
  assert.match(locked(main, second) ?? '', /^helper/);
});

test('worktree-create outside the repos folder fails with what to do', () => {
  const outside = fs.mkdtempSync(path.join(os.tmpdir(), 'lane-outside-'));
  git(outside, 'init', '-q');
  assert.throws(() => create(outside, 'feat-x'), /not a clone in LANE_REPOS/);
});

test('worktree-remove gives the slot back, and the next create reuses it', () => {
  const main = makeRepo('h4');
  const dir = create(main, 'feat-x');
  remove(dir, dir);
  assert.equal(locked(main, dir), null);
  assert.ok(fs.existsSync(dir), 'the folder stays for the next task');
  assert.equal(git(main, 'branch', '--list', 'feat-x'), '', 'its empty branch is gone');
  assert.equal(create(main, 'feat-y'), dir);
});

test('worktree-remove refuses a slot with unpushed work; --force keeps it on the local branch', () => {
  const main = makeRepo('h5');
  const dir = create(main, 'feat-x');
  fs.writeFileSync(path.join(dir, 'a.txt'), 'a\n');
  assert.throws(() => remove(dir, dir), /uncommitted change/);
  git(dir, 'add', 'a.txt');
  git(dir, 'commit', '-q', '-m', 'add a');
  assert.throws(() => remove(dir, dir), /commit\(s\) on no remote branch/);
  assert.match(locked(main, dir) ?? '', /^feat-x/, 'still held');
  remove(dir, dir, true);
  assert.equal(locked(main, dir), null);
  assert.notEqual(git(main, 'branch', '--list', 'feat-x'), '', 'the work stays on its branch');
});

test('worktree-remove leaves a hold it did not take alone', () => {
  const main = makeRepo('h6');
  const dir = take('h6', 'feat-x');
  assert.equal(remove(main, dir), '');
  assert.match(locked(main, dir) ?? '', /^feat-x/, 'lane new took it: lane done gives it back');
  // the same name through the hook gives the hold lane new took, which stays lane new's
  assert.equal(create(main, 'feat-x'), path.resolve(dir));
  remove(dir, dir);
  assert.match(locked(main, dir) ?? '', /^feat-x/);
});

test('worktree-remove of a slot given back already, or a folder gone, does nothing', () => {
  const main = makeRepo('h7');
  const dir = create(main, 'feat-x');
  remove(dir, dir);
  remove(main, dir);
  assert.equal(locked(main, dir), null);
  remove(main, path.join(path.dirname(dir), 'no-such-slot'));
});

test('lane hook from the command line: JSON on stdin, the path the last and only line on stdout', () => {
  const main = makeRepo('h8');
  fs.writeFileSync(path.join(main, '.lane.json'), JSON.stringify({ postCreate: ['echo set-up-noise'] }));
  const bin = path.resolve('bin/lane.ts');
  const input = JSON.stringify({ session_id: 's1', cwd: main, hook_event_name: 'WorktreeCreate', name: 'feat-cli' });
  const r = spawnSync(process.execPath, [bin, 'hook', 'worktree-create'], { input, encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  const dir = r.stdout.trim();
  assert.equal(r.stdout, `${dir}\n`, 'nothing else on stdout');
  assert.match(r.stderr, /set-up-noise/);
  assert.match(locked(main, dir) ?? '', /^feat-cli/);
  fs.writeFileSync(path.join(dir, 'a.txt'), 'a\n');
  git(dir, 'add', 'a.txt');
  git(dir, 'commit', '-q', '-m', 'add a');
  const gone = JSON.stringify({ session_id: 's1', cwd: dir, hook_event_name: 'WorktreeRemove', worktree_path: dir });
  const refused = spawnSync(process.execPath, [bin, 'hook', 'worktree-remove'], { input: gone, encoding: 'utf8' });
  assert.equal(refused.status, 1);
  assert.match(refused.stderr, /on no remote branch/);
  assert.match(locked(main, dir) ?? '', /^feat-cli/);
});
