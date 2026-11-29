// What the agent in a lane is doing, as the agent's own hooks tell it (`lane mark`): working,
// waiting for an answer, or idle after its turn. Kept in `lane-agent.json` inside the worktree's
// git folder, beside `lane.json`: never part of the checkout, and writing it leaves the index
// (the slot's idle time) alone.
import fs from 'node:fs';
import path from 'node:path';
import { underRoot } from './fsutil.ts';
import { tryRun } from './proc.ts';

export const AGENT_STATES = ['working', 'waiting', 'idle'] as const;
export type AgentState = (typeof AGENT_STATES)[number];

export interface AgentMark {
  state: AgentState;
  /** When the agent entered this state (ms since 1970). */
  at: number;
}

const FILE = 'lane-agent.json';

/** The mark kept in a lane's git folder; null when there is none, or the file is not a mark. */
export function readMark(gitDir: string): AgentMark | null {
  try {
    const m = JSON.parse(fs.readFileSync(path.join(gitDir, FILE), 'utf8')) as Partial<AgentMark> | null;
    if (!m || !AGENT_STATES.includes(m.state as AgentState) || typeof m.at !== 'number') return null;
    return { state: m.state as AgentState, at: m.at };
  } catch {
    return null;
  }
}

export function clearMark(gitDir: string): void {
  fs.rmSync(path.join(gitDir, FILE), { force: true });
}

/** Sets the state; the same state again keeps its start, so the age says how long it has lasted. */
export function setMark(gitDir: string, state: AgentState): void {
  if (readMark(gitDir)?.state === state) return;
  fs.writeFileSync(path.join(gitDir, FILE), `${JSON.stringify({ state, at: Date.now() })}\n`);
}

/**
 * The git folder of the lane the command runs in, or null outside a lane. Asked of git in the
 * current folder only (one call, not one per repository): a hook runs this on every turn.
 */
export function gitDirHere(): string | null {
  const out = tryRun('git', ['rev-parse', '--show-toplevel', '--absolute-git-dir'], process.cwd());
  const [top, gitDir] = (out ?? '').split(/\r?\n/);
  if (!top || !gitDir) return null;
  // a lane is a linked worktree under a lane root; a main clone kept there is not one
  const linked = path.basename(path.dirname(gitDir)) === 'worktrees';
  return linked && underRoot(top) ? path.resolve(gitDir) : null;
}
