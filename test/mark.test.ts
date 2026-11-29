import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { capture, git, lane, laneWith, makeRepo, repos, take } from './support.ts';
import type { LaneInfo } from '../src/housekeeping.ts';

const { cmdDone, cmdList, cmdMark } = lane;
const listJson = () => JSON.parse(capture(() => cmdList({ local: true, json: true })).out) as LaneInfo[];
const agentOf = (name: string) => listJson().find((l) => l.name === name)?.agent;
const table = () => capture(() => cmdList({ local: true })).out;
const bin = path.join(import.meta.dirname, '..', 'bin', 'lane.ts');
const run = (cwd: string, ...args: string[]) => spawnSync(process.execPath, [bin, ...args], { cwd, encoding: 'utf8' });

test('lane list has no agent column and a null agent while no lane is marked', () => {
  makeRepo('mk0');
  take('mk0', 'feat-a');
  assert.equal(agentOf('mk0-1'), null);
  assert.match(table(), /^lane +state +branch +local +PR \/ CI$/m);
});

test('lane mark sets what the agent in a lane does, and lane list shows it', () => {
  makeRepo('mk1');
  take('mk1', 'feat-a');
  take('mk1', 'feat-b');

  const { out } = capture(() => cmdMark('waiting', 'mk1-1'));
  assert.equal(out, '', 'nothing on stdout: a hook may add stdout to the agent\'s context');

  const mark = agentOf('mk1-1');
  assert.equal(mark?.state, 'waiting');
  assert.ok(Math.abs(Date.parse(mark?.since ?? '') - Date.now()) < 60_000, String(mark?.since));
  assert.equal(typeof mark?.ms, 'number');
  assert.equal(agentOf('mk1-2'), null);

  const text = table();
  assert.match(text, /^lane +state +agent +branch +local +PR \/ CI$/m);
  assert.match(text, /mk1-1 +held: feat-a, \d+ min +waiting \d+ min +feat-a +0 changed/);
  assert.match(text, /mk1-2 +held: feat-b, \d+ min +- +feat-b +0 changed/);
});

test('the same state again keeps its start; another state starts anew; clear removes it', () => {
  makeRepo('mk2');
  const dir = take('mk2', 'feat-a');
  const file = path.join(path.resolve(dir, git(dir, 'rev-parse', '--git-dir')), 'lane-agent.json');

  cmdMark('working', 'mk2-1');
  // as if set ten minutes ago
  fs.writeFileSync(file, JSON.stringify({ state: 'working', at: Date.now() - 600_000 }));
  cmdMark('working', 'mk2-1');
  const first = agentOf('mk2-1');
  assert.equal(first?.state, 'working');
  assert.ok((first?.ms ?? 0) >= 600_000, 'still working since ten minutes ago');
  assert.match(table(), /mk2-1 +held: feat-a, \d+ min +working 10 min/);

  cmdMark('idle', 'mk2-1');
  const second = agentOf('mk2-1');
  assert.equal(second?.state, 'idle');
  assert.ok((second?.ms ?? Infinity) < 60_000);

  cmdMark('clear', 'mk2-1');
  assert.equal(agentOf('mk2-1'), null);
  assert.equal(fs.existsSync(file), false);
  cmdMark('clear', 'mk2-1'); // nothing to clear: no error
});

test('a mark never touches the checkout or the slot\'s index', () => {
  makeRepo('mk3');
  const dir = take('mk3', 'feat-a');
  const index = path.join(path.resolve(dir, git(dir, 'rev-parse', '--git-dir')), 'index');
  git(dir, 'status', '--porcelain'); // git status itself may refresh the index: before the stamp is read
  const before = fs.statSync(index).mtimeMs;
  cmdMark('working', 'mk3-1');
  assert.equal(fs.statSync(index).mtimeMs, before, 'idle time (left-behind holds) is not reset by a mark');
  assert.equal(git(dir, 'status', '--porcelain'), '');
});

test('a mark ends with the hold: lane done clears it, and the next task starts without one', () => {
  makeRepo('mk4');
  const dir = laneWith('mk4', 'feat-a', 'a.txt', 'a\n');
  git(dir, 'push', '-q', 'origin', 'feat-a');
  cmdMark('idle', 'mk4-1');
  capture(() => cmdDone('mk4-1', { force: false }));
  assert.equal(agentOf('mk4-1'), null);

  // a mark left in a free slot (a session that outlived its hold) does not pass to the next task
  cmdMark('working', 'mk4-1');
  assert.equal(agentOf('mk4-1')?.state, 'working');
  take('mk4', 'feat-b');
  const next = listJson().find((l) => l.name === 'mk4-1');
  assert.deepEqual([next?.task, next?.agent], ['feat-b', null]);
});

test('lane mark refuses an unknown state or lane', () => {
  makeRepo('mk5');
  take('mk5', 'feat-a');
  assert.throws(() => cmdMark('sleeping', 'mk5-1'), /working, waiting, idle or clear/);
  assert.throws(() => cmdMark('waiting', 'mk5-9'), /no lane called mk5-9/);
  assert.equal(agentOf('mk5-1'), null);
});

test('a broken mark file reads as no mark', () => {
  makeRepo('mk6');
  const dir = take('mk6', 'feat-a');
  const file = path.join(path.resolve(dir, git(dir, 'rev-parse', '--git-dir')), 'lane-agent.json');
  for (const text of ['{', '{"state":"dancing","at":1}', '{"state":"idle"}', '[]']) {
    fs.writeFileSync(file, text);
    assert.equal(agentOf('mk6-1'), null, text);
  }
});

test('the lane mark command marks the lane it runs in, from any folder of it, and prints nothing', () => {
  makeRepo('mk7');
  const main = path.join(repos, 'mk7');
  fs.mkdirSync(path.join(main, 'src'));
  fs.writeFileSync(path.join(main, 'src', 'x.txt'), 'x\n');
  git(main, 'add', '-A');
  git(main, 'commit', '-q', '-m', 'src');
  git(main, 'push', '-q', 'origin', 'main');
  const dir = take('mk7', 'feat-a');

  const inSub = run(path.join(dir, 'src'), 'mark', 'waiting');
  assert.deepEqual([inSub.status, inSub.stdout, inSub.stderr], [0, '', '']);
  assert.equal(agentOf('mk7-1')?.state, 'waiting');

  const named = run(repos, 'mark', 'idle', 'mk7-1');
  assert.deepEqual([named.status, named.stdout, named.stderr], [0, '', '']);
  assert.equal(agentOf('mk7-1')?.state, 'idle');

  // outside a lane (a hook set for every session): nothing marked, no failure, stdout empty
  for (const cwd of [main, repos]) {
    const outside = run(cwd, 'mark', 'working');
    assert.deepEqual([outside.status, outside.stdout], [0, ''], outside.stderr);
    assert.match(outside.stderr, /not inside a lane/);
  }
  assert.equal(agentOf('mk7-1')?.state, 'idle');

  const bad = run(dir, 'mark', 'sleeping');
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /working, waiting, idle or clear/);
});
