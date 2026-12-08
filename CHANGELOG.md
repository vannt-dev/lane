# Changelog

## [0.21.0](https://github.com/vannt-dev/lane/compare/v0.20.0...v0.21.0) (2026-12-08)


### Features

* **hook:** give claude --worktree lane slots (lane hook) ([#66](https://github.com/vannt-dev/lane/issues/66)) ([a950dd9](https://github.com/vannt-dev/lane/commit/a950dd91691f02ee0a50c0beb7781524186f37af))

## [0.20.0](https://github.com/vannt-dev/lane/compare/v0.19.0...v0.20.0) (2026-11-29)


### Features

* **list:** show what each lane's agent is doing (lane mark) ([#61](https://github.com/vannt-dev/lane/issues/61)) ([1b697a3](https://github.com/vannt-dev/lane/commit/1b697a3bc16459155ceca0ea35c20f6e749bf14b))

## [0.19.0](https://github.com/vannt-dev/lane/compare/v0.18.0...v0.19.0) (2026-11-24)


### Features

* make slots jj workspaces in colocated jj repositories ([#59](https://github.com/vannt-dev/lane/issues/59)) ([14f1968](https://github.com/vannt-dev/lane/commit/14f1968dde2a0a546689fe52403c923806fec3bd))

## [0.18.0](https://github.com/vannt-dev/lane/compare/v0.17.0...v0.18.0) (2026-11-24)


### Features

* **rm:** back up a slot's work before lane throws it away ([#57](https://github.com/vannt-dev/lane/issues/57)) ([752c913](https://github.com/vannt-dev/lane/commit/752c9131d247d4b87cf598b8483863c7aab7b619))

## [0.17.0](https://github.com/vannt-dev/lane/compare/v0.16.0...v0.17.0) (2026-11-23)


### Features

* **with:** share one machine-wide queue with calmrun ([#55](https://github.com/vannt-dev/lane/issues/55)) ([d9a8bab](https://github.com/vannt-dev/lane/commit/d9a8babcaf6152a69831f9af098007e115ae7a78))

## [0.16.0](https://github.com/vannt-dev/lane/compare/v0.15.0...v0.16.0) (2026-11-22)


### Features

* lane with weighs commands by kind, waits for memory, and lane bump/tune ([#53](https://github.com/vannt-dev/lane/issues/53)) ([8343607](https://github.com/vannt-dev/lane/commit/8343607b02bf42d0aa4b92ed9dc6cb8636c9de3c))

## [0.15.0](https://github.com/vannt-dev/lane/compare/v0.14.1...v0.15.0) (2026-11-20)


### Features

* publish lane to npm as @vannt-dev/lane ([#51](https://github.com/vannt-dev/lane/issues/51)) ([1d51694](https://github.com/vannt-dev/lane/commit/1d51694282fe9186ec555a1fc82d192c7c9cb0a9))
* **with:** shared slot budget with cost, a waiting line and lane stats ([#49](https://github.com/vannt-dev/lane/issues/49)) ([bb3fcf7](https://github.com/vannt-dev/lane/commit/bb3fcf74e304c69f0e052de14715e31ee06d11cf))

## [0.14.1](https://github.com/vannt-dev/lane/compare/v0.14.0...v0.14.1) (2026-11-17)


### Bug Fixes

* list every known agent in the --agent error ([#47](https://github.com/vannt-dev/lane/issues/47)) ([3305a14](https://github.com/vannt-dev/lane/commit/3305a14721aada44f46707784f5b008011796ed3))

## [0.14.0](https://github.com/vannt-dev/lane/compare/v0.13.0...v0.14.0) (2026-11-16)


### Features

* **move:** move a slot between the lane root and the spare root ([#43](https://github.com/vannt-dev/lane/issues/43)) ([983fbff](https://github.com/vannt-dev/lane/commit/983fbff86f27841c19aed0b7e7623cac476629a5))


### Bug Fixes

* **done:** delete the task's branch the slot moved off when it holds nothing ([#45](https://github.com/vannt-dev/lane/issues/45)) ([20e103b](https://github.com/vannt-dev/lane/commit/20e103b031d7fe60449f0ddc5dd78af1e9e4cec0))
* **new:** a pull request checked out elsewhere gets a detached slot ([#44](https://github.com/vannt-dev/lane/issues/44)) ([9ba7c2d](https://github.com/vannt-dev/lane/commit/9ba7c2d4b7dc5e70088c87ab2eaf168089e458e8))

## [0.13.0](https://github.com/vannt-dev/lane/compare/v0.12.0...v0.13.0) (2026-11-15)


### Features

* **list:** lane list --json for scripts and agents ([#40](https://github.com/vannt-dev/lane/issues/40)) ([5cc6226](https://github.com/vannt-dev/lane/commit/5cc6226904a9e27e2805057428c0295b952d0ae3))
* **verify:** name the lanes that break each other ([#41](https://github.com/vannt-dev/lane/issues/41)) ([a1b80d3](https://github.com/vannt-dev/lane/commit/a1b80d31086f5457133ed9b1e125594e3a448812))

## [0.12.0](https://github.com/vannt-dev/lane/compare/v0.11.0...v0.12.0) (2026-11-15)


### Features

* **pool:** spare root for new slots when the lane root's drive is short of space ([#37](https://github.com/vannt-dev/lane/issues/37)) ([6cca28d](https://github.com/vannt-dev/lane/commit/6cca28d73ec6c98c5694e300350444825d37ef9d))

## [0.11.0](https://github.com/vannt-dev/lane/compare/v0.10.2...v0.11.0) (2026-11-12)


### Features

* **hooks:** repository setup and teardown commands in .lane.json; yarn, bun and uv installs ([#34](https://github.com/vannt-dev/lane/issues/34)) ([4597d7a](https://github.com/vannt-dev/lane/commit/4597d7ac716e57c137c7bc1abb8ca86140c3ad61))
* **open:** --agent starts another agent CLI instead of Claude Code ([#35](https://github.com/vannt-dev/lane/issues/35)) ([a6c8e6a](https://github.com/vannt-dev/lane/commit/a6c8e6af3795b73c5b04a92fa23f801a8cf16b13))


### Bug Fixes

* **open:** open a terminal only where one exists, report it only once open ([#30](https://github.com/vannt-dev/lane/issues/30)) ([711ce02](https://github.com/vannt-dev/lane/commit/711ce02e19a751ff65a74048e07958968acc3e08))

## [0.10.2](https://github.com/vannt-dev/lane/compare/v0.10.1...v0.10.2) (2026-11-11)


### Bug Fixes

* **link-deps:** keep vitest's cache out of the linked node_modules ([#28](https://github.com/vannt-dev/lane/issues/28)) ([a6b6327](https://github.com/vannt-dev/lane/commit/a6b632718189e9d3f51b9e6dd1e4d90982f04321))

## [0.10.1](https://github.com/vannt-dev/lane/compare/v0.10.0...v0.10.1) (2026-11-09)


### Bug Fixes

* lane's git status no longer rewrites a slot's index ([#22](https://github.com/vannt-dev/lane/issues/22)) ([df3efd3](https://github.com/vannt-dev/lane/commit/df3efd3812d22f24e199ead4c1996d5f79538af0))

## [0.10.0](https://github.com/vannt-dev/lane/compare/v0.9.0...v0.10.0) (2026-11-09)


### Features

* **new:** pools keep reviews and other work in separate slots ([#20](https://github.com/vannt-dev/lane/issues/20)) ([51477f7](https://github.com/vannt-dev/lane/commit/51477f71c51f99f588724bf89eced9e7294e7232))

## [0.9.0](https://github.com/vannt-dev/lane/compare/v0.8.1...v0.9.0) (2026-11-09)


### Features

* **new:** npm dependencies as hard links from a lane on the same lockfile ([#18](https://github.com/vannt-dev/lane/issues/18)) ([1424a4e](https://github.com/vannt-dev/lane/commit/1424a4e94fde7b9ef364db2d2714e664ad18f064))

## [0.8.1](https://github.com/vannt-dev/lane/compare/v0.8.0...v0.8.1) (2026-11-09)


### Bug Fixes

* **sparse:** name a file given as a folder; sync says checks saw the folders only ([#14](https://github.com/vannt-dev/lane/issues/14)) ([c9d5651](https://github.com/vannt-dev/lane/commit/c9d565156a89210f08c4f94f158e7ae4cd5db4a4))

## [0.8.0](https://github.com/vannt-dev/lane/compare/v0.7.1...v0.8.0) (2026-11-09)


### Features

* **new:** sparse slots for big repositories ([#12](https://github.com/vannt-dev/lane/issues/12)) ([4aa3172](https://github.com/vannt-dev/lane/commit/4aa3172b889564bd083a46ccd30003b8ba204aa4))

## [0.7.1](https://github.com/vannt-dev/lane/compare/v0.7.0...v0.7.1) (2026-11-08)


### Bug Fixes

* **list:** no unpushed count for a detached slot ([#10](https://github.com/vannt-dev/lane/issues/10)) ([9246da6](https://github.com/vannt-dev/lane/commit/9246da6b508ba5e3f8de9aa29582809f533cabe4))

## [0.7.0](https://github.com/vannt-dev/lane/compare/v0.6.0...v0.7.0) (2026-11-08)


### ⚠ BREAKING CHANGES

* LANE_ROOT and LANE_REPOS have no default; name the slot a held task has ([#4](https://github.com/vannt-dev/lane/issues/4))

### Features

* LANE_ROOT and LANE_REPOS have no default; name the slot a held task has ([#4](https://github.com/vannt-dev/lane/issues/4)) ([ecc6a25](https://github.com/vannt-dev/lane/commit/ecc6a2596617808fb303e24c430d97add7bc93c0))


### Bug Fixes

* keep a git hook's repository variables away from lane's git calls ([#2](https://github.com/vannt-dev/lane/issues/2)) ([334270a](https://github.com/vannt-dev/lane/commit/334270a90f8dd019ce8516096b485b609c76c257))
* runLive also drops a git hook's repository variables ([#3](https://github.com/vannt-dev/lane/issues/3)) ([53998e2](https://github.com/vannt-dev/lane/commit/53998e20c801e0e63937de4a38badaa1caba43b4))
* **sync:** check and push a lane already on the base but not pushed ([#9](https://github.com/vannt-dev/lane/issues/9)) ([c4177b9](https://github.com/vannt-dev/lane/commit/c4177b959daf2a9ef7768de78484193cf9a8abe7))
* **sync:** leave a lane whose work is already in the base ([#8](https://github.com/vannt-dev/lane/issues/8)) ([e119e24](https://github.com/vannt-dev/lane/commit/e119e245055fe183d868a4c2b2c854afee78d178))

## 0.6.0 (2026-11-06)

### Features

* A slot is claimed by locking it and reading the lock back with this hold's lease: when
  another session locked or made the slot first, lane leaves it alone and picks again.
* `lane clean` keeps a merged lane that is still held (follow-up rounds reuse it) unless its
  hold looks abandoned or `--force`; a lane with a claim or a process in it always stays.
* `lane sync` skips lanes in use and lanes with no history in common with the base.

## 0.5.0 (2026-11-05)

### Features

* Reusable slot pool: numbered worktrees held with `git worktree lock`, given back with
  `lane done`, dependencies and caches kept.
* Merged work found without GitHub (squash merges included), leases, left-behind holds
  (`lane free`), port ranges per slot (`lane port`).
* `lane verify`, `lane sync`, `lane brief`, lanes from pull requests (`lane new --pr`), a cap
  on heavy hooks and builds (`lane with build`), shared claims (`lane claim`).

## 0.1.0 (2026-11-05)

### Features

* One git worktree per task, written in TypeScript and run by Node without a build step.
