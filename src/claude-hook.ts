// Claude Code's WorktreeCreate and WorktreeRemove hooks on lane slots: `claude --worktree`, the
// EnterWorktree tool, a subagent with isolation "worktree" and the like get a lane slot instead
// of a worktree of Claude Code's own. The hook's JSON comes on stdin; WorktreeCreate's answer is
// the folder's path as the only line on stdout, so everything else lane prints goes to stderr.
import fs from 'node:fs';
import path from 'node:path';
import { MainClone } from './checkout.ts';
import { cmdDone, cmdNew } from './commands.ts';
import { config } from './config.ts';
import { samePath } from './fsutil.ts';
import { Lane } from './lane.ts';
import { SlotPool } from './pool.ts';
import { tryRun, withOutputOnStderr } from './proc.ts';
import { log } from './text.ts';

/** The fields of a worktree hook's input that lane reads (Claude Code sends more). */
interface HookInput {
  /** Where the session is: the main clone, a folder in it, or a worktree of it. */
  cwd?: string;
  /** WorktreeCreate: the worktree's name, given with --worktree or made up (bold-oak-a3f2). */
  name?: string;
  /** WorktreeRemove: the path WorktreeCreate printed. */
  worktree_path?: string;
}

export const HOOK_EVENTS: readonly string[] = ['worktree-create', 'worktree-remove'];

function parseInput(text: string): HookInput {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('lane hook reads the JSON Claude Code sends on stdin, and got none');
  }
  if (typeof data !== 'object' || data === null || Array.isArray(data)) throw new Error('lane hook: the input is not a JSON object');
  return data as HookInput;
}

/** A folder as the file system names it (long names, links resolved), for comparing. */
function real(p: string): string {
  try {
    return fs.realpathSync.native(p);
  } catch {
    return path.resolve(p);
  }
}

/** The main clone in LANE_REPOS a folder belongs to: the clone, a folder in it, or one of its worktrees. */
function cloneAt(dir: string): MainClone {
  const common = tryRun('git', ['rev-parse', '--git-common-dir'], dir);
  const gitDir = common ? path.resolve(dir, common) : '';
  const top = path.dirname(gitDir);
  if (!common || path.basename(gitDir) !== '.git' || !samePath(real(path.dirname(top)), real(config.repos))) {
    throw new Error(`${dir} is not a clone in LANE_REPOS (${config.repos}) nor a lane of one; ` +
      'set the lane hooks in the settings of the repositories lane manages (.claude/settings.local.json)');
  }
  return new MainClone(path.basename(real(top)));
}

const laneAt = (clone: MainClone, dir: string) => Lane.of(clone).find((l) => samePath(real(l.dir), real(dir)));

/** A slot for the worktree's name (the one it holds already, if any); returns its folder. */
function worktreeCreate(input: HookInput): string {
  const name = input.name?.trim();
  if (!name) throw new Error('the WorktreeCreate input has no "name"');
  const clone = cloneAt(input.cwd || process.cwd());
  const held = new SlotPool(clone).heldFor(name);
  const already = held === undefined ? undefined : Lane.of(clone).find((l) => l.name === held);
  if (already) {
    log(`${name} holds ${already.name} already: Claude Code works there again`);
    return already.dir;
  }
  const dir = cmdNew(clone.name, name, { install: true, open: false });
  const lane = laneAt(clone, dir);
  const lease = lane?.lease();
  if (lane && lease) lane.setMeta({ hookLease: lease });
  return dir;
}

/**
 * Gives back the slot WorktreeCreate took, as `lane done --lease` would: refused while it holds
 * uncommitted changes, or commits on no remote branch unless `force`. A slot held otherwise
 * (taken by lane new, or given back and taken again since) is left alone.
 */
function worktreeRemove(input: HookInput, force: boolean): void {
  const p = input.worktree_path;
  if (!p) throw new Error('the WorktreeRemove input has no "worktree_path"');
  if (!fs.existsSync(p)) return log(`${p} is gone already; nothing to give back`);
  const clone = cloneAt(p);
  const lane = laneAt(clone, p);
  if (!lane) throw new Error(`${p} is no lane of ${clone.name}; lane hook worktree-remove gives back lane slots only`);
  const lease = lane.lease();
  if (lease === null) return log(`${lane.name} is not held (given back already); nothing to do`);
  if (lane.meta().hookLease !== lease) {
    return log(`${lane.name} is held for ${lane.task()} by lane new, not by Claude Code's worktree hook: ` +
      `kept (lane done --lease ${lease} gives it back)`);
  }
  cmdDone(lane.name, { force, lease });
}

/** `lane hook <event>`: one of Claude Code's worktree hooks, its JSON input given as text. */
export function cmdHook(event: string, input: string, opts: { force: boolean }): void {
  if (!HOOK_EVENTS.includes(event)) throw new Error(`lane hook takes ${HOOK_EVENTS.join(' or ')}, not "${event}"`);
  const data = parseInput(input);
  if (event === 'worktree-create') {
    const dir = withOutputOnStderr(() => worktreeCreate(data));
    process.stdout.write(`${path.resolve(dir)}\n`);
  } else withOutputOnStderr(() => worktreeRemove(data, opts.force));
}
