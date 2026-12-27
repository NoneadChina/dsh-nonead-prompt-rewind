# Changelog

All notable, user-visible changes, newest first. The entry format, the categories,
and the release steps are documented in
[docs/release/notes-template.md](docs/release/notes-template.md).

<!-- Release notes for v0.15.0 and earlier live in the GitHub Releases. -->

## [0.7.0] - 2026-12-27

> 适配 DSH `>=0.2.1-alpha.3 <0.5.0-0`（内测版）

### 其他变更
- **验证基线从 DSH `0.4.0-alpha.1` 前进到 `0.4.0-rc.1`**：40 个 `@deepseek-ai/dsh-*` devDependency 全部钉到 `0.4.0-rc.1`（新增 `@deepseek-ai/dsh-client-commands`——`0.4.0-alpha.2` 起命令 UI 类型拆到该包，`dsh-client-ui-commands/client` 从它 re-export `CommandDecoration`/`SelectOption` 等却不声明依赖），三个伴生包随之升到 cordis `4.3.0`、cosmokit `1.11.0`、schemastery `3.21.0`，对应 peer 范围改为 `^4.3.0` 与 `^3.21.0`。新钉的包是纯类型依赖，构建期擦除，不进运行时清单。
- **声明范围封顶上移一个 minor**：`engines.dsh` 与 21 个 `@deepseek-ai/dsh-*` peer 范围从 `>=0.2.1-alpha.3 <0.4.1-0` 改为 `>=0.2.1-alpha.3 <0.5.0-0`，跨 0.2.1.x / 0.3.0.x / 0.4.0.x 三条线。`0.4.0-alpha.2` 至 `0.4.0-rc.1` 在插件加载路径上没有新的运行时契约变化（`alpha.2` 的类型拆分是纯类型层面的），`src/` 零改动。
- **声明范围多纳入三个实测版本**：`verify:compat` 默认矩阵从 26 个可安装版本扩到 29 个（新增 `0.4.0-alpha.2`、`0.4.0-alpha.3`、`0.4.0-rc.1`），每个版本单独钉依赖树跑三套类型检查与全量测试，全部通过；`tests/package-layout.test.ts` 的封顶断言随矩阵最高 minor 自动前移（`0.5.0-0` 作为预留封顶仍须严格高于每个已声明版本）；`docs/compat/versions.md`、`docs/compat/audit.md` 及 README、AGENTS、架构、release、开发指南与路线图同步到新数字与基线。

---

> DSH `>=0.2.1-alpha.3 <0.5.0-0` supported. Internal alpha.

### Chores
- **The verification baseline moves from DSH `0.4.0-alpha.1` to `0.4.0-rc.1`**: all 40 `@deepseek-ai/dsh-*` devDependencies are pinned to it — including the newly listed `@deepseek-ai/dsh-client-commands`, which the `0.4.0-alpha.2` command-UI type split moved `CommandDecoration` / `SelectOption` etc. into (`dsh-client-ui-commands/client` re-exports them without declaring the dependency; the pin is types-only and erased at build time) — and the three companion packages move to cordis `4.3.0`, cosmokit `1.11.0` and schemastery `3.21.0`, with the matching peer ranges `^4.3.0` and `^3.21.0`.
- **The declared range's ceiling moves up one minor**: `engines.dsh` and the 21 `@deepseek-ai/dsh-*` peer ranges go from `>=0.2.1-alpha.3 <0.4.1-0` to `>=0.2.1-alpha.3 <0.5.0-0`, spanning the 0.2.1.x / 0.3.0.x / 0.4.0.x lines. The `0.4.0-alpha.2` … `0.4.0-rc.1` releases bring no new runtime contract changes on the plugin's load path (the `alpha.2` type split is types-only), and `src/` is untouched.
- **The declared range gains three measured releases**: the default `verify:compat` matrix grows from 26 installable versions to 29 (adding `0.4.0-alpha.2`, `0.4.0-alpha.3`, `0.4.0-rc.1`), pinning each tree and running the three typecheck configs plus the full suite; all pass. The ceiling assertion in `tests/package-layout.test.ts` follows the matrix's highest minor automatically (`0.5.0-0` as the reserved ceiling must stay strictly above every claimed release); `docs/compat/versions.md`, `docs/compat/audit.md` and the README, AGENTS, architecture, release, handbook and roadmap carry the new figures and baseline.

**Full Changelog**: https://github.com/NoneadChina/dsh-nonead-prompt-rewind/compare/v0.6.11...v0.7.0

## [0.6.11] - 2026-12-24

> 适配 DSH `>=0.2.1-alpha.3 <0.4.1-0`（内测版）

### 其他变更
- **验证基线从 DSH `0.2.3-alpha.4` 前进到 `0.4.0-alpha.1`**：39 个 `@deepseek-ai/dsh-*` devDependency 全部钉到 `0.4.0-alpha.1`，三个伴生包随之升到 cordis `4.2.1`、cosmokit `1.10.1`、schemastery `3.20.1`，对应 peer 范围改为 `^4.2.1` 与 `^3.20.1`。`dsh-agent@0.4.0-alpha.1` 新增传递依赖 `@deepseek-ai/dsh-brand`——dev-only，不在插件加载路径上，不进清单。
- **0.3.0 线的会话契约适配**：从 `0.3.0-alpha.1` 起，投影状态 cell 移到 `SessionDataService` 上（`sessionProjections.checkpoint` 被移除）。插件的运行路径不构造会话、不读投影行，因此只改测试与宿主验证：测试会话工厂改为版本自适应（旧线用 `Session.create`，`0.2.3-alpha.4` 起用 `Session.fromData` + `ArraySessionData`，`0.3.0-alpha.1` 起配内存 `SessionDataService` 与 `SessionStore` 并用 `getStates()` 重建 checkpoint 行），`verify:host` 使用同一服务并给内存会话一个 no-op `sessions.flush`（修复 `/compact` 的持久化检查）；`snapshot-horizon` 测试改为在 store 上配置 `retentionDays: 0`，消除 1 秒自动 prune 防抖与循环的竞态。
- **声明范围封顶上移一个 minor**：`engines.dsh` 与 21 个 `@deepseek-ai/dsh-*` peer 范围从 `>=0.2.1-alpha.3 <0.3.1-0` 改为 `>=0.2.1-alpha.3 <0.4.1-0`，跨 0.2.1.x / 0.3.0.x / 0.4.0.x 三条线。`0.4.0-alpha.1` 在插件加载路径上没有新契约变化（根上下文 symbol 槽、`connection.rpc.handle` 的 webServer 解析、附件读取双形态与快照接口均未变），`src/` 零改动。
- **声明范围多纳入七个实测版本**：`verify:compat` 默认矩阵从 19 个可安装版本扩到 26 个（新增 `0.3.0-alpha.1`、`0.3.0-rc.1` 至 `rc.5`、`0.4.0-alpha.1`），每个版本单独钉依赖树跑三套类型检查与全量测试，全部通过；`tests/package-layout.test.ts` 的封顶断言改为解析仓库 `CLAIMED_MATRIX` 的最高 minor 并校验「封顶须严格高于每个已声明版本」，在逐版本钉树的矩阵里与仓库树上统一成立；`docs/compat/versions.md`、`docs/compat/audit.md` 及 README、AGENTS、架构、release、开发指南与路线图同步到新数字与基线。

---

> DSH `>=0.2.1-alpha.3 <0.4.1-0` supported. Internal alpha.

### Chores
- **The verification baseline moves from DSH `0.2.3-alpha.4` to `0.4.0-alpha.1`**: all 39 `@deepseek-ai/dsh-*` devDependencies are pinned to it, and the three companion packages move to cordis `4.2.1`, cosmokit `1.10.1` and schemastery `3.20.1`, with the matching peer ranges `^4.2.1` and `^3.20.1`. `dsh-agent@0.4.0-alpha.1` adds a transitive dependency `@deepseek-ai/dsh-brand` — dev-only, off the plugin's load path, not listed.
- **Session contract adaptation for the 0.3.0 line**: from `0.3.0-alpha.1` the projection state cells move onto `SessionDataService` and `sessionProjections.checkpoint` is removed. The plugin's runtime path neither constructs sessions nor reads projection rows, so only tests and host verification change: the test session factory becomes version-adaptive (legacy `Session.create`; `Session.fromData` over `ArraySessionData` from `0.2.3-alpha.4`; an in-memory `SessionDataService` with `SessionStore` and `getStates()` from `0.3.0-alpha.1`), `verify:host` uses the same service and gives in-memory sessions a no-op `sessions.flush` (fixing the `/compact` persistence check), and the `snapshot-horizon` test configures `retentionDays: 0` on the store to remove the race with the 1 s auto-prune debounce.
- **The declared range's ceiling moves up one minor**: `engines.dsh` and the 21 `@deepseek-ai/dsh-*` peer ranges go from `>=0.2.1-alpha.3 <0.3.1-0` to `>=0.2.1-alpha.3 <0.4.1-0`, spanning the 0.2.1.x / 0.3.0.x / 0.4.0.x lines. `0.4.0-alpha.1` brings no new contract changes on the plugin's load path (the root-context symbol slot, `connection.rpc.handle`'s webServer resolution, the attachment read shapes and the snapshot interfaces are all unchanged), and `src/` is untouched.
- **The declared range gains seven measured releases**: the default `verify:compat` matrix grows from 19 installable versions to 26 (adding `0.3.0-alpha.1`, `0.3.0-rc.1` through `rc.5`, and `0.4.0-alpha.1`), pinning each tree and running the three typecheck configs plus the full suite; all pass. The ceiling assertion in `tests/package-layout.test.ts` now parses the repository's `CLAIMED_MATRIX` for its highest minor and verifies the ceiling is strictly above every claimed release, holding uniformly on the pinned matrix trees and the repository tree; `docs/compat/versions.md`, `docs/compat/audit.md` and the README, AGENTS, architecture, release, handbook and roadmap carry the new figures and baseline.

**Full Changelog**: https://github.com/NoneadChina/dsh-nonead-prompt-rewind/compare/v0.6.10...v0.6.11

## [0.6.10] - 2026-12-17

> 适配 DSH `>=0.2.1-alpha.3 <0.3.1-0`（内测版）

### 其他变更
- **版本号推进到 0.6.10**：0.6.9 已在 npm 发布，`npm publish` 报 `You cannot publish over the previously published versions: 0.6.9`；本版代码与 0.6.9 完全一致，仅修复无法发布的问题。

---

> DSH `>=0.2.1-alpha.3 <0.3.1-0` supported. Internal alpha.

### Chores
- **Version bumped to 0.6.10**: 0.6.9 is already published on npm, so `npm publish` fails with `You cannot publish over the previously published versions: 0.6.9`. This release is identical to 0.6.9 in code and only unblocks publishing.

**Full Changelog**: https://github.com/NoneadChina/dsh-nonead-prompt-rewind/compare/v0.6.9...v0.6.10

## [0.6.9] - 2026-12-07

> 适配 DSH `>=0.2.1-alpha.3 <0.3.1-0`（内测版）

### 其他变更
- **验证基线前进到 DSH `0.2.3-alpha.4`**（当前 `alpha` 线）：39 个 `@deepseek-ai/dsh-*` devDependency 全部钉到该版本，三个伴生包随之升到 cordis `4.2.0-alpha.3`、cosmokit `1.10.0-alpha.3`、schemastery `3.20.0-alpha.3`，对应 peer 范围改为 `^4.2.0-alpha.3` 与 `^3.20.0-alpha.3`。同时新增 `@deepseek-ai/dsh-session-data` 与 `@deepseek-ai/dsh-session-store` 两个 `alpha.4` devDependency，它们只在测试里用。`engines.dsh` 与 21 个 `@deepseek-ai/dsh-*` peer 范围不动：`0.2.3-alpha.4` 本来就在 `>=0.2.1-alpha.3 <0.3.1-0` 内。
- **宿主把 `Session` 实现拆到了新包，插件的运行路径不受影响**：`alpha.4` 把会话实现从 `@deepseek-ai/dsh-session` 移到 `@deepseek-ai/dsh-session-store`（架在新包 `@deepseek-ai/dsh-session-data` 之上），旧包只保留接口与纯函数；`Session.create` 变成 `Session.fromData`（喂一个 `ArraySessionData` 日志），`foldSurface` 同迁。插件只通过接口读会话（`snapshotEvents()` / `eventAt()` 等读接口仍然保留），构造会话只是测试的事。测试改为经 `tests/session-core.ts` 按安装树二选一：`Session.create` 存在时走旧路径，否则从 `dsh-session-store` 取 `Session.fromData`、用 `dsh-session-data` 的 `ArraySessionData` 组装日志。13 个测试文件只改这一处导入来源，断言一条未改。
- **声明范围多纳入一个实测版本**：`verify:compat` 默认矩阵从 18 个可安装版本扩到 19 个（新增 `0.2.3-alpha.4`），每个版本单独钉依赖树跑三套类型检查与全量测试。`docs/compat/versions.md` 的逐版本表、`docs/compat/audit.md` 的基线段落与计数，以及 `docs/architecture.md`、`docs/release/release.md`、`README.md`、开发指南与路线图同步到新数字。
- **整套测试的默认超时从 5 秒提到 30 秒**：多数用例要真实驱动磁盘上的快照库、journal 与恢复流程；整套并发跑在负载高的机器上时，5 秒默认预算会先被 IO 抢满，而不是暴露断言问题 —— 两次连续门禁里共有 6 个不同的落盘重用例因此超时，单跑则全部通过。0.6.8 已给最重的两条各 30 秒预算，现在把它作为 `vitest.config.ts` 的默认下限；断言一条未改。

---

> DSH `>=0.2.1-alpha.3 <0.3.1-0` supported. Internal alpha.

### Chores
- **The verification baseline moves to DSH `0.2.3-alpha.4`** (the current `alpha` line): all 39 `@deepseek-ai/dsh-*` devDependencies are pinned to it, and the three companion packages move to cordis `4.2.0-alpha.3`, cosmokit `1.10.0-alpha.3` and schemastery `3.20.0-alpha.3`, with the matching peer ranges `^4.2.0-alpha.3` and `^3.20.0-alpha.3`. Two `alpha.4` devDependencies join them — `@deepseek-ai/dsh-session-data` and `@deepseek-ai/dsh-session-store` — and only the tests use them. `engines.dsh` and the 21 `@deepseek-ai/dsh-*` peer ranges stay as they are: `0.2.3-alpha.4` was already inside `>=0.2.1-alpha.3 <0.3.1-0`.
- **The host split the `Session` implementation into new packages; the plugin's runtime path is unaffected**: `alpha.4` moves the session implementation out of `@deepseek-ai/dsh-session` into `@deepseek-ai/dsh-session-store`, layered over the new `@deepseek-ai/dsh-session-data` package, and leaves the old package with the interface and pure helpers — `Session.create` becomes `Session.fromData` over an `ArraySessionData` log, and `foldSurface` moves with it. The plugin reads sessions through the interface only (`snapshotEvents()` / `eventAt()` and the other read members are still there); constructing a session is a test concern. The suite now goes through `tests/session-core.ts`, which uses `Session.create` when the installed tree has it and otherwise takes `Session.fromData` from `dsh-session-store` with the log assembled by `ArraySessionData` from `dsh-session-data`. Thirteen test files change only where that constructor is imported; no assertion changed.
- **The declared range gains one measured release**: the default `verify:compat` matrix grows from 18 installable versions to 19 (adding `0.2.3-alpha.4`), pinning each tree and running the three typecheck configs plus the full suite. The per-release table in `docs/compat/versions.md`, the baseline paragraph and counts in `docs/compat/audit.md`, plus `docs/architecture.md`, `docs/release/release.md`, `README.md`, the handbook and the roadmap now carry the new figures.
- **The suite's default per-test budget goes from 5 s to 30 s**: most cases drive a real snapshot store, journals and restores on disk, and under a full concurrent run on a loaded machine the 5 s default is spent on IO before an assertion can fail — six different fs-heavy cases tripped it across two consecutive gate runs while all of them passed standalone. 0.6.8 gave the two heaviest cases an explicit 30 s budget; that is now the floor in `vitest.config.ts`, and no assertion changed.

**Full Changelog**: https://github.com/NoneadChina/dsh-nonead-prompt-rewind/compare/v0.6.8...v0.6.9

## [0.6.8] - 2026-11-30

> 适配 DSH `>=0.2.1-alpha.3 <0.3.1-0`（内测版）

### 兼容
- **验证基线前进到 DSH `0.2.3-alpha.3`**（当前 `alpha` 线）：39 个 `@deepseek-ai/dsh-*` devDependency 全部钉到该版本，三个伴生包随之升到 cordis `4.2.0-alpha.2`、cosmokit `1.10.0-alpha.2`、schemastery `3.20.0-alpha.2`，对应 peer 范围改为 `^4.2.0-alpha.2` 与 `^3.20.0-alpha.2`。`engines.dsh` 与 21 个 `@deepseek-ai/dsh-*` peer 范围不动：`0.2.3-alpha.3` 本来就在 `>=0.2.1-alpha.3 <0.3.1-0` 内。
- **加载路径上没有契约变化，两个 shim 原样保留**：`alpha.3` 与 `alpha.2` 之间，根上下文仍是 cordis 4.2 的 symbol 槽 `ctx[Context.root]`，`connection.rpc.handle` 仍从读取 Connection 的那个 context 解析 `webServer`，附件读取仍是双形态。因此「根上下文 symbol 优先 + 属性回退」与「在同时注入 `connection` 和 `webServer` 的 scope 上注册通道」都无需改动；`npm run check` 在 `alpha.3` 基线上一次通过（typecheck 三套、vitest 685 passed / 6 skipped、`verify:host`、`npm pack --dry-run`）。
- **声明范围多纳入一个实测版本**：`verify:compat` 默认矩阵从 17 个可安装版本扩到 18 个（新增 `0.2.3-alpha.3`），每个版本单独钉依赖树跑三套类型检查与全量测试。`docs/compat/versions.md` 的逐版本表、`docs/compat/audit.md` 的基线段落与计数，以及 `docs/architecture.md`、`docs/release/release.md`、`README.md`、开发指南与路线图同步到新数字。

### 修复
- **快照水平线淘汰用例不再偶发超时**：`tests/snapshot-horizon.test.ts` 的「evicts groups older than the horizon and records the watermark」要写 35 组快照并对其中 5 组回拨 `utimes`，单跑约 0.7 秒、贴住 vitest 默认的 5 秒上限；整套并发执行时被资源争抢拖到 5.11 秒，报 `Test timed out in 5000ms`。现在按仓库里同类 IO 用例的既有口径（`tests/snapshot-bytes.test.ts` 的 1 MiB 往返用例）给它 30 秒预算，断言一条未改。

---

> DSH `>=0.2.1-alpha.3 <0.3.1-0` supported. Internal alpha.

### Compatibility
- **The verification baseline moves to DSH `0.2.3-alpha.3`** (the current `alpha` line): all 39 `@deepseek-ai/dsh-*` devDependencies are pinned to it, and the three companion packages move to cordis `4.2.0-alpha.2`, cosmokit `1.10.0-alpha.2` and schemastery `3.20.0-alpha.2`, with the matching peer ranges `^4.2.0-alpha.2` and `^3.20.0-alpha.2`. `engines.dsh` and the 21 `@deepseek-ai/dsh-*` peer ranges stay as they are: `0.2.3-alpha.3` was already inside `>=0.2.1-alpha.3 <0.3.1-0`.
- **No contract change on the load path; both shims stay as written**: between `alpha.2` and `alpha.3` the root context is still the cordis 4.2 symbol slot `ctx[Context.root]`, `connection.rpc.handle` still resolves `webServer` from the context the Connection service is read from, and attachment reading still has two shapes. The symbol-first-with-property-fallback root read and the registration from a scope that injects `connection` and `webServer` therefore need no edit; `npm run check` passed on the `alpha.3` baseline on the first run (three typecheck configs, vitest 685 passed / 6 skipped, `verify:host`, `npm pack --dry-run`).
- **The declared range gains one measured release**: the default `verify:compat` matrix grows from 17 installable versions to 18 (adding `0.2.3-alpha.3`), pinning each tree and running the three typecheck configs plus the full suite. The per-release table in `docs/compat/versions.md`, the baseline paragraph and counts in `docs/compat/audit.md`, plus `docs/architecture.md`, `docs/release/release.md`, `README.md`, the handbook and the roadmap now carry the new figures.

### Fixes
- **The horizon-eviction case no longer times out intermittently**: "evicts groups older than the horizon and records the watermark" in `tests/snapshot-horizon.test.ts` writes 35 snapshot groups and back-dates 5 of them with `utimes`, taking about 0.7 s on its own — right against the vitest default of 5 s. Under a whole-suite run resource contention stretched it to 5.11 s and it reported `Test timed out in 5000ms`. It now carries a 30 s budget, matching the house rule already used by the 1 MiB round-trip case in `tests/snapshot-bytes.test.ts`; no assertion changed.

**Full Changelog**: https://github.com/NoneadChina/dsh-nonead-prompt-rewind/compare/v0.6.7...v0.6.8

## [0.6.7] - 2026-11-27

> 适配 DSH `>=0.2.1-alpha.3 <0.3.1-0`（内测版）

### 新增功能
- **回退历史页标题右侧显示插件版本号**：设置 → 回退历史 的标题旁现在有一个版本徽标（`0.6.7` 这类短串），值来自构建时由 esbuild 注入的 `package.json` 版本（`src/client/build-info.ts` 的 `PLUGIN_VERSION`）；在浏览器里直接能看到「当前加载的是哪个构建」，不必再翻日志或 profile 目录。测试环境下没有构建期常量，回退为 `dev`。

### 修复
- **撤销重新只对最新的一次回退开放**：上一版允许撤任一仍未撤销的条目，撤较早的会自动级联回滚它之后的回退。实际上「先撤更新的」跟「一起撤」是两件事：前者用户点两次、每次都看得见状态变化，后者是一次点击里悄悄改掉别的行。现在回到严格链路 —— 只有最新一次未撤销的回退可点，更早的行保留按钮但禁用，并写明「先撤销更新的 N 次回退，才能撤销这条」；宿主同步恢复 `rewind/undo-not-top` 拒绝，绕过界面直接调 RPC 也拿不到越级撤销。文件层仍保留最近 10 份 `completed` journal，所以「撤掉新的 → 旧的自然变成可撤」不会因为撤销记录被回收而失败；被更新的回退切掉的那段重放仍会在撤销更早条目时一并切掉，同一段对话不会在日志里出现两次。证据：`tests/undo-cascade.test.ts` 的「拒绝越级」「先撤新的再撤旧的」两条用例、`tests/client-settings-section.test.ts` 的「禁用较早行」用例，以及宿主门禁 S4 从「断言级联」改为「断言拒绝 + 依次放行」。

---

> DSH `>=0.2.1-alpha.3 <0.3.1-0` supported. Internal alpha.

### New Features
- **The rewind-history page shows the plugin version beside its heading**: Settings → Rewind history now carries a version badge next to the title (a short string such as `0.6.7`), taken from the `package.json` version esbuild bakes into the client bundle (`PLUGIN_VERSION` in `src/client/build-info.ts`). The loaded build is visible in the browser instead of having to be dug out of logs or the profile directory; the test runner has no build-time constant and falls back to `dev`.

### Fixes
- **Undo is back to the newest rewind only**: the previous build let any still-live entry be undone, quietly rolling the newer ones back as a cascade. "Undo the newer one first" and "undo them together" are different promises: the first is two clicks with a visible state change each, the second edits rows the user never touched. The chain is strict again — only the newest live rewind is clickable, older rows keep a **disabled** button that names the rows to go first ("Undo the N newer rewind(s) first"), and the host refuses the jump with `rewind/undo-not-top` so a direct RPC call cannot skip the UI. The file layer still keeps the newest 10 `completed` journals, so "undo the newer one, then the older one becomes legal" does not die when a newer rewind retires an undo record; replay spans left behind by the newer undo are still cut out when the older one is undone, so no dialogue appears twice in the log. Evidence: `tests/undo-cascade.test.ts` (the refusal, and the older undo after the newer one), `tests/client-settings-section.test.ts` (the disabled older row), and host gate S4 now asserts refusal-then-permission instead of a cascade.

**Full Changelog**: https://github.com/NoneadChina/dsh-nonead-prompt-rewind/compare/v0.6.6...v0.6.7

## [0.6.6] - 2026-11-27

> 适配 DSH `>=0.2.1-alpha.3 <0.3.1-0`（内测版）

### 修复
- **撤销可以逐层进行（回退 A → 回退 B → 撤销 B → 撤销 A，或直接撤销 A）**：任一仍未撤销的回退都能撤，不再限定链尾。撤较早的一条时先按时间倒序级联回滚它之后的回退（那些 journal 记着这次撤销必须经过的中间状态），再撤目标那条；级联失败的条目保持可重试，目标不撤，结果报 `kind: 'partial'` 与 `cascaded` 计数。每次撤销产生的事件范围（`replayedFromSeq` / `replayedToSeq` / `replayedSurfaceSeqs`）会记进历史；再撤更早的一条时先用一个 `replace` marker 把那段重放切掉（`replayCutAt` 幂等标记），所以同一段对话不会在日志里出现两遍。每会话保留最近 10 份 completed journal（`MAX_UNDOABLE_JOURNALS`），不再是「新回退立刻回收旧撤销记录」。设置页每行都可撤销，较早的行会提示「会先回滚 N 次更新的回退」。证据：`tests/undo-cascade.test.ts`（级联 stamp、级联失败、切重放、日志可重载）、`tests/undo-restore.test.ts`、`tests/crash-safety.test.ts`、`tests/client-settings-section.test.ts`，宿主侧 S4 检查改为断言级联而非拒绝。

- **回退不再报「无法获取影响清单：HTTP 405」**：`/dsh-rewind` RPC 通道在 DSH `0.2.3-alpha.2`（cordis `4.2.0-alpha.1`）上根本没被挂载。`connection.rpc.handle` 在 effect 里用「读取 connection 时所在的那个 context」去解析 `webServer`，而 `webServer` 与 `connection` 由两个不同插件 fiber 提供 —— 该 context 只解析到 `connection`，取不到 `webServer`，注册抛 `connection: RPC channels require a WebServer`（cordis 4.0 上同一处抛 `cannot get property "webServer" without inject`），通道因此不存在，带凭据的客户端请求落到无方法路由上得到 405。现在插件在一个**同时注入 `connection` 与 `webServer`** 的 scope 里注册，并把服务 define site 重定基到该 scope，故 effect 内的 WebServer 查找能解析；通道随 scope 一起销毁。0.6.5 的「重定基到根上下文」不是修复：根上下文在真实宿主上同样解析不到 WebServer。
- 证据：`tests/host-rpc-register.test.ts` 用真实 cordis 复现注册与销毁；`scripts/verify-host.mjs` 的假宿主补上 `webServer` 座位（此前它只提供 `connection`，正是这个缺口让自动化门禁漏掉了线上故障）。
- **不再把「从不备份的文件」误报成「超过备份大小上限」**：`.png` / `.mp4` 等二进制、媒体扩展名本来就在采集策略的排除名单里（`src/snapshot-policy.ts` 的 `DEFAULT_EXCLUDED_EXTENSIONS`），它们从未进过快照，回退时确实无法还原——但提示语把两种不同的拒绝都写成了「超过备份大小上限」，于是一张 91 kB 的截图声称自己超过了 8 MiB 的上限。现在 `uncovered` 的两类原因（`excluded` 策略排除 / 真的超过单文件上限）分别渲染，回退确认框与 `/rewind` 输出都会说明真实原因，八种语言同步补齐文案。证据：`tests/client-confirm.test.ts` 的两条用例分别断言「策略排除」与「超上限」不会被混为一谈。
- **确认框不再声称「对话无法恢复」**：原文案说「对话与工作区文件会同时回退，且对话无法恢复」，与插件自己的撤销能力矛盾 —— 设置页历史里的「恢复到回退之前」会还原文件，并通过 `replayDialog` 把撤回的对话作为新一轮重新发布（`src/index.ts` 的 `undo` endpoint，`undoHint` 也一直这样写）。文案改为「对话与文件同时回退、后续消息从本会话截断；回退可在设置历史里撤销一次，那会还原文件并把撤回的对话作为新一轮重发」。键名由 `confirm.irreversible` 改为 `confirm.afterRewind`，八种语言同步。证据：`tests/client-confirm.test.ts` 断言对话框携带 `confirm.afterRewind`。
- **设置页不再给出点了必然失败的撤销按钮**：历史账本里的 `undoable` 是回退结束时的判断、之后不再改写，所以只要撤销记录在磁盘上消失（例如被更新的回退回收、或超出每会话保留的上限），页面仍会显示可点的撤销按钮、点下去才拿到 `rewind/undo-unavailable`（「这次回退的撤销记录已不可用」）。现在 `history` endpoint 每次读取时按磁盘上仍然存在的 `completed` journal 重新推导该标记（`SnapshotStore.listUndoableOpIds`），并在 `undoRecordGone` 里说明原因；页面显示「撤销记录已失效 · 已被更新的回退取代」，不再渲染按钮，也不再退化成「仅对话回退」这种另一种错话。八种语言同步。证据：`tests/undo-record-view.test.ts` 覆盖 store 推导与 endpoint 改写两条链路，`tests/client-settings-section.test.ts` 断言该行既不显示按钮、也不谎称仅对话。

---

> DSH `>=0.2.1-alpha.3 <0.3.1-0` supported. Internal alpha.

### Fixes
- **Undo is layered now (rewind A → rewind B → undo B → undo A, or straight to undo A)**: every still-live rewind can be undone, not just the chain tail. Undoing an older one first rolls the newer rewinds back newest-to-oldest (their journals hold the intermediate states this undo has to pass through), then undoes the target; a cascade that stops early leaves the entries retryable, does not undo the target, and reports `kind: 'partial'` with a `cascaded` count. Each undo records the log span it republished (`replayedFromSeq` / `replayedToSeq` / `replayedSurfaceSeqs`); undoing a still-earlier rewind cuts that span back out with a `replace` marker (idempotent `replayCutAt` stamp), so no dialogue appears twice in the log. A session keeps its newest `MAX_UNDOABLE_JOURNALS` (10) completed journals instead of retiring the previous undo record the moment a newer rewind starts. Every history row is undoable, and an older row says "rolls back N newer rewind(s) first". Evidence: `tests/undo-cascade.test.ts` (cascade stamping, cascade failure, replay cutting, log reloads), `tests/undo-restore.test.ts`, `tests/crash-safety.test.ts`, `tests/client-settings-section.test.ts`; the host suite's S4 check now asserts the cascade instead of a refusal.

- **A rewind no longer fails with "无法获取影响清单: HTTP 405"**: the `/dsh-rewind` RPC channel was never mounted on DSH `0.2.3-alpha.2` (cordis `4.2.0-alpha.1`). `connection.rpc.handle` mounts its route inside an effect that resolves `webServer` from the context the Connection service is read from, and `webServer` and `connection` are provided by two different plugin fibres — that context only resolves `connection`, so the registration threw `connection: RPC channels require a WebServer` (the same read throws `cannot get property "webServer" without inject` on cordis 4.0). The channel therefore did not exist and an authorised client request fell through to a method-less route as 405. The plugin now registers from a scope that injects **both** `connection` and `webServer`, re-basing the service's define site onto that scope, so the WebServer lookup inside the effect resolves; the route unmounts with the scope. 0.6.5's "re-base onto the root context" was not a fix: the root resolves no WebServer on a live host either.
- Evidence: `tests/host-rpc-register.test.ts` reproduces registration and disposal on the real cordis, and `scripts/verify-host.mjs` now seats a `webServer` in its fake host (it previously provided only `connection` — exactly the gap that let the live failure slip past the automated gate).
- **A file that is never backed up no longer reports itself as "over the backup size limit"**: binary and media extensions such as `.png` and `.mp4` are excluded by capture policy (`DEFAULT_EXCLUDED_EXTENSIONS` in `src/snapshot-policy.ts`), so they were never snapshotted and a rewind genuinely cannot restore them — but the message described both refusals as "over the backup size limit", which had a 91 kB screenshot claiming to exceed an 8 MiB cap. The two reasons (`excluded` by policy vs. genuinely over the per-file cap) now render as different lines in both the confirm dialog and the `/rewind` output, with all eight locales updated. Evidence: the two `tests/client-confirm.test.ts` cases assert that a policy exclusion and a real cap refusal are never conflated.
- **The settings page no longer offers an undo that is guaranteed to fail**: The ledger's `undoable` is the judgement made when that rewind finished and is never rewritten, so whenever the undo record has left the disk (recycled by a newer rewind, or dropped past the per-session retention cap) the page still showed a clickable undo that only failed with `rewind/undo-unavailable` ("the undo record for this rewind is no longer available"). The `history` endpoint now re-derives the flag from the `completed` journals still on disk (`SnapshotStore.listUndoableOpIds`), reports `undoRecordGone` for the affected rows, and the page shows "Undo record gone · replaced by a newer rewind" with no button — instead of falling back to "conversation only", which would be a different lie. All eight locales updated. Evidence: `tests/undo-record-view.test.ts` covers the store derivation and the endpoint rewrite, and `tests/client-settings-section.test.ts` asserts the row renders neither a button nor the conversation-only copy.

**Full Changelog**: https://github.com/NoneadChina/dsh-nonead-prompt-rewind/compare/v0.6.5...v0.6.6

## [0.6.5] - 2026-11-26

> 适配 DSH `>=0.2.1-alpha.3 <0.3.1-0`（内测版）

本版汇总了自 `v0.5.5` 以来的主要变更（0.6.2 的兼容改动并入本版发布）。

### 其他变更

- **DSH 验证基线前进到 `0.2.3-alpha.2`**（当前 alpha 线）：37 个 `@deepseek-ai/dsh-*` devDependency 全部钉到该版本，三个伴生包随之升到 cordis `4.2.0-alpha.1`、cosmokit `1.10.0-alpha.1`、schemastery `3.20.0-alpha.1`。
- **声明范围收敛到实测下界 `0.2.1-alpha.3`**：`verify:compat` 从 3 个代表版本扩到声明范围内的全部 17 个可安装版本（`0.2.1-alpha.3`…`rc.5`、`0.2.2-alpha.2`…`rc.5`、`0.2.3-alpha.1` / `0.2.3-alpha.2`），逐个钉版本跑三套类型检查与全量测试，全部通过。`0.2.1-alpha.1` / `0.2.1-alpha.2` 可安装但缺 marker-aware token fold（`stateVersion 6`），回退后 token 统计会回落到截断面（`12` 而非 `48`），插件无法从外部修正，因此不纳入声明范围；两者改以 `--unclaimed` 保留实测记录，若日后通过，脚本会提示收回声明。
- **适配 cordis 4.2 的根上下文变更**：cordis 4.2 把应用根上下文从继承属性 `ctx.root` 改到 symbol 槽 `ctx[Context.root]`，沿用旧写法会直接编译失败（`TS2576`）。插件现在优先读该 symbol、取不到再回退旧属性，因此编译在两代 cordis 上都成立。**勘误（见 0.6.6）**：根上下文重定向本身不足以挂载通道 —— 在 `0.2.3-alpha.2` 实测仍报 `connection: RPC channels require a WebServer`，设置页仍显示「宿主 RPC 不可用」；真正的修复是改为在注入 `connection` + `webServer` 的 scope 上注册。

---

> DSH `>=0.2.1-alpha.3 <0.3.1-0` supported. Internal alpha.

### Chores

- **The DSH verification baseline moves to `0.2.3-alpha.2`** (the current alpha line): all 37 `@deepseek-ai/dsh-*` devDependencies are pinned to it, and the three companion packages move to cordis `4.2.0-alpha.1`, cosmokit `1.10.0-alpha.1` and schemastery `3.20.0-alpha.1`.
- **The declared range narrows to its measured floor, `0.2.1-alpha.3`**: `verify:compat` now runs every installable release inside the range — all 17, from `0.2.1-alpha.3` through `0.2.1-rc.5`, `0.2.2-alpha.2` through `0.2.2-rc.5`, and `0.2.3-alpha.1` / `0.2.3-alpha.2` — pinning each tree and running the three typecheck configs plus the full suite; all pass. `0.2.1-alpha.1` and `0.2.1-alpha.2` install but predate the marker-aware token fold (`stateVersion 6`), so a rewind there publishes `12` where the pre-cut log says `48`; the plugin cannot correct a host-side fold from outside, so they are recorded as unclaimed and re-measured with `--unclaimed` — the script says so if they ever start passing and belong back in the claimed set.
- **Adapted to cordis 4.2's root-context move**: cordis 4.2 replaced the inherited `ctx.root` property with the `ctx[Context.root]` symbol slot, which broke compilation outright (`TS2576`). The plugin now reads that symbol first and falls back to the old property, so it compiles on both cordis generations. **Erratum (see 0.6.6)**: re-basing onto the root context is not enough to mount the channel — on `0.2.3-alpha.2` it still throws `connection: RPC channels require a WebServer` and the settings page still reports "host RPC unavailable"; the actual fix registers from a scope that injects `connection` and `webServer`.

**Full Changelog**: https://github.com/NoneadChina/dsh-nonead-prompt-rewind/compare/v0.5.5...v0.6.5

## [0.6.1] - 2026-11-22

> 适配 DSH `>=0.2.1-0 <0.3.1-0`（内测版）

本版汇总了自 `v0.5.5` 以来的主要变更。

### 新增功能

- **撤销会把回退掉的对话也送回来**：每次回退记录被遮蔽的用户与助手消息，撤销时在日志尾部追加一个**新回合**（`turn/start` … `turn/end`，turn 号取日志的下一个），把这些消息按原顺序重新发布；文件没有改动的纯对话回退同样可撤销，当前回合尚未结束时撤销返回 `rewind/undo-busy`。
- **快照采集默认只收源码与文本**：跳过 `.dsh-tmp`、`.dsh-project-memory` 等宿主簿记目录，构建/渲染目录与浏览器 profile，以及媒体、压缩包、模型、可执行文件等后缀；首见扫描的单文件阈值 1 MiB，工具写入前仍为 8 MiB，可用 `snapshotBinaries` 放开二进制。
- **快照有了字节预算**：每会话 256 MiB、全库 2 GiB，超出后按最旧优先逐出到 80%；仍在保留窗口内的会话与撤销记录不会被逐出。
- **新增回退地平线**：每会话保留最近 7 天或最新 30 组，更早目标只回退对话并在预览里标明文件不可用；有效窗口自动取「地平线天数」与「不活跃时间」的较大值。
- **快照存储升级到 v3**：`objects/<sha256>` 全局对象池让跨会话相同字节共享一份，可压缩文本用 brotli 打包；新增 `/snapshot-auto-cleanup migrate` 与 `gc`（默认预演）。

### 问题修复

- **回退与撤销不再写坏会话日志**：回放的 turn 号此前取「最新日志 turn + 1,000,000」以避开 agent 的内存计数器，但 DSH 的加载校验要求 turn 号从 1 起严格连续、且只在**重新加载**时校验——每次「回退 + 撤销」都会留下下次打开就报 `SessionFormatError: turn/start does not open the expected turn` 的日志。现在写入日志的**下一个** turn 号，并在提交 `turn/start` **之前**校验、推进活动 agent 的回合计数器（`phase.lastTurn`）；agent 未暴露可用计数器时**先失败、不落盘任何回放事件**，由页面提示重载后重试（文件半仍然成功）。
- **回退标记的 `sourceEventSeqs` 一律写扁平数字**：加载校验要求它逐个覆盖被 replace 遮蔽的每一个 surface 节点，旧版把分组（`[start, end]`）原样写进日志，重载时报 `replacement sourceEventSeqs omit a shadowed surface node`；现在写入前展开扁平序列、为空即拒绝。
- **压缩进行中不再写入回放回合**：加载校验禁止 `turn/start`/`turn/end` 跨越未关闭的 `compaction/start`，而运行时 append 不检查这条关系；撤销现在先读日志，压缩未结束就拒绝对话回填（文件半照常恢复），`session/end-seed` 之后视为已放弃的压缩不再阻塞。
- **回放中途失败也会补齐 step/end**：`finally` 在写 `turn/end` 前先关闭仍打开的 step，不再留下「有 turn/end、无 step/end」的日志（加载报 `turn/end does not match the open turn with no open step`）。
- **回退不再动宿主的记忆与工程簿记**：采集与还原排除 `.dsh`、`.dsh-tmp`、`.dsh-project-memory` 等宿主托管目录，回退只处理用户文件，不会因为簿记文件被改写而误报「回退后已改动」。
- **撤销记录不再被后台清理误删**：每个会话保留最新一份已完成回退日志，直到被使用或被新的回退取代；此前下一次写入触发清理后，一秒前的回退就无法撤销。
- **预算逐出不再让撤销误报「回退后已改动」**：撤销按回退前内容的 SHA-256 指纹判定，指纹齐全的回退不再依赖被逐出的旧快照；部分失败的撤销可以直接重试。
- **清空会话后不再把「快照已过期」显示成「无文件」**：删除会话快照时留下墓碑，预览与撤销据此给出明确原因。

### 体验优化

- **「回退历史」页更如实地展示状态**：每行标出「可撤销」或「已被更新的回退取代」，失败提示改为错误样式并带 live region，首屏用骨架占位并补上空态引导。

### 其他变更

- **自动清理不再只跑一次**：由每个挂载只检查一次改为每小时复审，并在超出预算时立即触发；活动会话保护从一个会话扩展到所有在驱动会话。
- **依赖声明补全，版本地板可验证**：`peerDependencies` 补上插件实际 import 的 5 个包（`dsh-agent`、`dsh-api-session-controller`、`dsh-client-ui-conversation`、`dsh-client-ui-input-trigger`、`dsh-client-ui-session`）；新增 `npm run verify:compat`，把依赖分别钉到 `0.2.1-rc.5` 与 `0.2.2-rc.5` 各跑三套类型检查与全量测试（两条线均通过），附件读取对两版签名自适应。`0.2.0` 线缺 `dsh-error` / `dsh-working-directory`，`0.3.x` 尚未发布，两者都不在声明范围内。
- **已损坏的会话可以修回**：`scripts/session-decode.mjs` 解码 → 按出现顺序重排 `turn`/`step` → `scripts/session-encode.mjs` 重新编码，即可让受影响的日志重新满足校验；原文件保持备份。

---

> DSH `>=0.2.1-0 <0.3.1-0` supported. Internal alpha.

This release summarizes the main changes since `v0.5.5`.

### New Features

- **Undo brings the rewound conversation back**: each rewind records the shadowed user and assistant messages, and undo appends a **new turn** (`turn/start` … `turn/end`, numbered with the log's next turn) that republishes them in order; a conversation-only rewind with no file work is undoable as well, and an undo during an open turn returns `rewind/undo-busy`.
- **Capture defaults to source and text**: host bookkeeping directories such as `.dsh-tmp` and `.dsh-project-memory`, build/render directories, browser profiles, and media, archive, model and executable extensions are skipped; the first-seen scan caps a file at 1 MiB while tool writes keep the 8 MiB cap, and `snapshotBinaries` opts back into binary files.
- **Snapshots have byte budgets**: 256 MiB per session and 2 GiB per store, evicting oldest-first down to 80%; sessions still inside the retention window and undo records are never evicted.
- **A retention horizon was added**: each session keeps the last 7 days or the newest 30 anchor groups; older targets rewind the conversation only and the preview marks their files unavailable. The effective window is the larger of the horizon and the inactivity limit.
- **Snapshot storage moved to v3**: a store-wide `objects/<sha256>` pool shares identical bytes across sessions and compressible text is brotli-packed; `/snapshot-auto-cleanup migrate` and `gc` were added (dry-run by default).

### Bug Fixes

- **A rewind or undo no longer writes a log the harness cannot load**: the replay used to number its turn `newest logged turn + 1,000,000` so it could not collide with the agent's in-memory counter, but DSH validation requires turns to run consecutively from 1 and only checks this on **reload** — so every rewind plus undo left a log that failed on the next open with `SessionFormatError: turn/start does not open the expected turn`. The replay now writes the log's **next** turn, validating and advancing the driving agent's turn counter (`phase.lastTurn`) **before** it commits `turn/start`; when the agent exposes no usable counter it **fails first and persists no replay event**, and the page asks for a reload (the file half still succeeds).
- **The cut marker's `sourceEventSeqs` are always flat numbers**: validation requires the list to cover every surface node the replacement shadowed; the previous version wrote groups (`[start, end]`) verbatim and a reload failed with `replacement sourceEventSeqs omit a shadowed surface node`. The list is now flattened before writing, and an empty one is refused.
- **No replay turn is written while a compaction is open**: validation forbids `turn/start`/`turn/end` crossing an unclosed `compaction/start`, while runtime `append` does not check it. Undo now reads the log first and refuses the dialogue half while a compaction is open (the file half still restores); a compaction abandoned by `session/end-seed` no longer blocks.
- **A replay that fails midway still closes its step**: `finally` closes any open step before writing `turn/end`, so a log never ends with `turn/end` and no `step/end` (which loads as `turn/end does not match the open turn with no open step`).
- **A rewind no longer touches the harness's own bookkeeping**: capture and restore skip host-managed directories (`.dsh`, `.dsh-tmp`, `.dsh-project-memory`), so a rewind only handles user files and no longer reports "changed after the rewind" because a bookkeeping file was rewritten.
- **The undo record is no longer reclaimed by background pruning**: each session keeps its newest completed restore journal until it is used or superseded; previously the next write's cleanup made a rewind that was seconds old impossible to undo.
- **Budget eviction no longer makes undo report "changed after the rewind"**: undo compares a SHA-256 fingerprint of the restored bytes, so fingerprinted rewinds no longer depend on evicted snapshots, and a partially applied undo can be retried directly.
- **Clearing a session no longer shows "expired snapshots" as "no files"**: deleting a session's snapshots leaves a tombstone, which the preview and undo report as an explicit reason.

### Improvements

- **The rewind history page now shows status honestly**: each row is marked undoable or superseded by a newer rewind, failures use the error style with a live region, and the first paint uses skeletons with empty-state guidance.

### Chores

- **Automatic cleanup no longer runs once per mount**: it re-checks hourly and fires immediately when a budget is exceeded, and active-session protection covers every driving session instead of one.
- **Package declarations are complete and the version floor is verifiable**: `peerDependencies` now names the five DSH packages the plugin actually imports (`dsh-agent`, `dsh-api-session-controller`, `dsh-client-ui-conversation`, `dsh-client-ui-input-trigger`, `dsh-client-ui-session`), and `npm run verify:compat` pins the tree to `0.2.1-rc.5` and `0.2.2-rc.5` in turn, rerunning every typecheck config and the whole suite (both lines pass). The attachment read adapts to both signatures. The `0.2.0` line is not claimed — it lacks `dsh-error` / `dsh-working-directory` — and no `0.3.x` release exists yet.
- **A corrupted session can be repaired**: decode with `scripts/session-decode.mjs`, reorder `turn`/`step` in occurrence order, then re-encode with `scripts/session-encode.mjs` to make an affected log pass validation again; the original file stays backed up.

**Full Changelog**: https://github.com/NoneadChina/dsh-nonead-prompt-rewind/compare/v0.5.5...v0.6.1

## [0.5.5] - 2026-11-19

> 适配 DSH `>=0.2.1-0 <0.3.1-0`（内测版）

### 其他变更

- **DSH 验证基线前进到 `0.2.2-rc.5`**（当前内测线）：36 个 `@deepseek-ai/dsh-*` devDependency 全部钉到该版本；声明范围不变，`0.2.2` 线此前各版本与 `0.2.1-0` 线仍准入，缺失能力继续由 `caps` 运行时探测降级。
- **devDependencies 补齐 `@deepseek-ai/dsh-error`**：rc 线的 `dsh-llm` 在模块加载时直接 import 该包，并把它声明为自身的 peer；本仓库以 `legacy-peer-deps` 安装、不会自动拉取 peer，缺包时测试会在加载 `dsh-llm` 处报 `Cannot find package` 失败。该包只被本仓库的测试与构建使用，插件本身从不 import 它。
- 双基线实测：`0.2.2-rc.5` 与 `0.2.2-rc.4` 上 `npm run check` 均通过（后者在隔离副本中验证）；两版本之间 239 个运行时代码文件与 638 个类型声明文件逐字节相同，差异只在 46 个包清单的版本号字段。

---

> DSH `>=0.2.1-0 <0.3.1-0` supported. Internal alpha.

### Chores

- **The DSH verification baseline moves to `0.2.2-rc.5`** (the current internal line): all 36 `@deepseek-ai/dsh-*` devDependencies are pinned to it. The declared range is unchanged, so every earlier `0.2.2` build and the `0.2.1-0` line stay admitted and missing capabilities keep degrading through the runtime `caps` probe.
- **`@deepseek-ai/dsh-error` added to devDependencies**: the rc line's `dsh-llm` imports that package at module load and declares it as one of its own peers, and this repository installs with `legacy-peer-deps`, which does not pull peers automatically — without it the test run fails while loading `dsh-llm` with `Cannot find package`. The package is used only by this repository's tests and build; the plugin itself never imports it.
- Verified on both baselines: `npm run check` passes on `0.2.2-rc.5` and on `0.2.2-rc.4` (the latter in an isolated copy); across the two versions all 239 runtime JS files and 638 declaration files are byte-identical, differing only in the version fields of 46 package manifests.

**Full Changelog**: https://github.com/NoneadChina/dsh-nonead-prompt-rewind/compare/v0.5.4...v0.5.5

## [0.5.4] - 2026-11-06

> 适配 DSH `>=0.2.1-0 <0.3.1-0`（内测版）

### 问题修复

- **撤销回退之后，文件不再脱离追踪。** 设置页「恢复到回退之前」和 `/rewind` 一样直接改写工作区，但没有把改写后的状态同步给宿主的文件观察缓存：撤销之后对该文件的下一次写入会被判定为「版本已过期」而失败，而失败的那次写入会丢弃回退前的备份，于是这个文件从此不再产生检查点。现在撤销与回退共用同一套收尾——同步文件观察、失效该会话的轮次锚点缓存、把被恢复的路径重新纳入追踪，撤销后继续编辑的文件会照常进入回退链。

---

> DSH `>=0.2.1-0 <0.3.1-0` supported. Internal alpha.

### Bug Fixes

- **A file no longer drops out of checkpointing after an undone rewind.** The history page's "restore to before this rewind" writes the worktree directly, exactly like `/rewind`, but it never re-synced the host's file-observation cache: the session's next write of that file was judged stale and failed, and that failed call discards its before-capture — so the file stopped producing checkpoints. Undo and rewind now share one settle step (re-emit the observations, drop the session's turn-anchor cache, re-track the restored paths), so editing a file after an undo keeps it in the rewind chain.

**Full Changelog**: https://github.com/NoneadChina/dsh-nonead-prompt-rewind/compare/v0.5.3...v0.5.4

## [0.5.3] - 2026-11-05

> 适配 DSH `>=0.2.1-0 <0.3.1-0`（内测版）

### 体验优化

- **设置导航里的「回退历史」换上了自己的图标**：一条绕回自身的线 + 左向箭头（「撤销/回退」一笔成形），不再回落到外壳的中性默认字形；它和页面标题里的品牌图标是两件东西，前者说明页面是什么，后者说明插件是谁。

### 其他变更

- **快照自动清理改为默认开启，失活阈值默认 3 天**（原为默认关闭 / 30 天）。超过 3 天没有任何写入的已结束会话，其快照目录会在下一次挂载时被回收；活动会话与对话日志始终不受影响。配置卡片可改回任意天数或关闭，`/snapshot-auto-cleanup off` 同样有效。

### 问题修复

- **回退目标无效时不再吞掉未读插话。** `/rewind @<不存在的序号>`、指向非用户消息、或已被压缩的目标都会被拒绝；此前「丢弃待投递插话」发生在目标校验之前，一次输错的命令会连带丢掉尚未发送的插话。现在只有确认要回退时才丢弃。
- **文件恢复被新版本快照格式拒绝时，历史记录不再标成「完成」。** 对话已回退、文件未动的回退在回退历史里记为「部分完成」，并保留被拒原因，避免看起来两者都回退了。
- **自动清理不再删除仍可恢复的快照目录。** 含未完成（或无法解析）的恢复日志的会话目录现在会被跳过——这类日志是中断回退的恢复凭据，此前整目录回收会把它们一并删掉；由更新版本写入的快照（store 版本更高）同样不再被旧版本清理。
- **撤销只部分成功时不再锁死记录。** 此前即使有文件撤销失败也会写入「已撤销」，导致该条既不能重试也不能回滚；现在只有完全成功才标记，失败时保留可重试状态，并提示原因。
- **恢复写入前复检目标是否变成了符号链接。** 规划阶段已拒绝链接路径，但「规划→写入」之间路径被替换为链接时，写入会穿过链接改到工作区之外；现在每次写入前重新检查并跳过。
- **已跳过（例如父目录被移动）的路径不再让回退历史显示「可撤销」**——这类回退没有产生恢复日志，撤销按钮本不该出现。
- **输入 `/rewind` 时不再可能未经确认就回退最近一条。** 候选列表的可用性此前读本地对话快照、列表本身却来自宿主：快照尚未挂载时命令会落到宿主的无参路径直接执行。现在快照不可用只会放行选择器，不会直接回退。
- **确认框会列出「超过备份上限、无法还原」的文件**，不再显示成「无需还原」。
- **设置页切换会话后，旧的清空/撤销/存档响应不再覆盖新会话的内容**；复制历史失败时也会给出提示，而不是静默。
- **明确了「自动清理」与「显式清空」的边界**：自动清理永远不会删除由更新版本写入的快照；`/snapshot-auto-cleanup run --current --apply` 作为用户的逃生口仍可删除，并在输出里点名被删掉的 store 版本。

---

> DSH `>=0.2.1-0 <0.3.1-0` supported. Internal alpha.

### Improvements

- **The Settings navigation entry for Rewind history carries its own glyph**: a line that loops back on itself under a left arrow — undo in one stroke — instead of the shell's neutral default. It is a different mark from the brand tile in the page heading: one says what the page is, the other says whose plugin it is.

### Chores

- **Snapshot auto-cleanup now defaults to on with a 3-day idle cutoff** (previously off / 30 days). A finished session with no writes for 3 days has its snapshot directory reclaimed on the next mount; the active session and the conversation log are never touched. The configuration card and `/snapshot-auto-cleanup off` still turn it off.

### Bug Fixes

- **A refused rewind target no longer consumes unread steering messages.** `/rewind @<missing seq>`, a target that is not a human user message, or one shadowed by compaction is rejected; the pending-steering drop used to run before that validation, so one mistyped command also discarded messages the user had not sent yet. It now runs only once the rewind is certain to cut the surface.
- **A file restore refused by a newer snapshot format is no longer recorded as a clean success.** A rewind whose conversation moved but whose files were refused now shows "partial" in Rewind history, with the reason kept, instead of looking as if both halves had rolled back.
- **Auto-cleanup no longer reclaims a snapshot directory that still holds a live recovery record.** A session with a non-terminal (or unreadable) restore journal is skipped by the age sweep — that journal is the only way to finish an interrupted rewind — and a store written by a newer build is left alone too.
- **A partially failed undo no longer locks the record.** The entry used to be stamped "restored" even when some files failed, leaving it neither retryable nor rollback-able; only a fully applied undo is stamped now, and a failure keeps the entry retryable with the reason shown.
- **The restore re-checks the target right before writing.** Planning already refuses links, but a path swapped for one between planning and the write would write through it, outside the workspace; each write now re-checks and skips.
- **Paths that were skipped (e.g. a moved parent directory) no longer mark the rewind as undoable** — no restore journal exists for them, so the undo action was guaranteed to fail.
- **A bare `/rewind` can no longer rewind the newest message without confirmation.** The picker's availability read the local chat snapshot while its list comes from the host; with the snapshot not yet mounted, the command fell through to the host's direct path. An unavailable snapshot now only allows the picker to open.
- **The confirmation dialog lists files that exceed the backup cap** instead of claiming there is nothing to restore.
- **A session switch no longer lets a stale clear/undo/archive response overwrite the new session's page**, and a failed "copy as JSON" now reports itself instead of failing silently.
- **The automatic-sweep vs explicit-clear boundary is now spelled out**: the age sweep never removes a snapshot directory written by a newer build; `/snapshot-auto-cleanup run --current --apply` remains the user's escape hatch and names the store version it deleted.

**Full Changelog**: https://github.com/NoneadChina/dsh-nonead-prompt-rewind/compare/v0.5.2...v0.5.3

## [0.5.2] - 2026-11-04

> 适配 DSH `>=0.2.1-0 <0.3.1-0`（内测版）

### 兼容性

- **DSH 验证基线前进到 `0.2.2-alpha.3`**（当前内测线）：36 个 `@deepseek-ai/dsh-*` devDependency 全部钉到该版本；声明范围不变，`0.2.2-alpha.2` 与 `0.2.1-0` 线仍准入，缺失能力继续由 `caps` 运行时探测降级。
- 双基线实测：`0.2.2-alpha.3` 与 `0.2.2-alpha.2` 上 `npm run check` 均通过（后者在隔离副本中验证）。

---

> DSH `>=0.2.1-0 <0.3.1-0` supported

### Compatibility

- **The DSH verification baseline moves to `0.2.2-alpha.3`** (the current internal line): all 36 `@deepseek-ai/dsh-*` devDependencies are pinned to it. The declared range is unchanged, so `0.2.2-alpha.2` and the `0.2.1-0` line stay admitted and missing capabilities keep degrading through the runtime `caps` probe.
- Verified on both baselines: `npm run check` passes on `0.2.2-alpha.3` and on `0.2.2-alpha.2` (the latter in an isolated copy).

**Full Changelog**: https://github.com/NoneadChina/dsh-nonead-prompt-rewind/compare/v0.5.1...v0.5.2

## [0.5.1] - 2026-11-02

> 适配 DSH `>=0.2.1-0 <0.3.1-0`（内测版）

### 版本线重设

- **版本号初始化为 `0.5.1`**（原为 `0.21.0-alpha.1`）。本仓库已从上游 `dsh-rewind` 派生为 `dsh-nonead-prompt-rewind`，版本线在这里重新开始：`0.5.x` 是本项目自己的版本，**不是**上游 `0.20.x` 的续号。下方 `0.20.x` 及更早条目是上游历史，仅作留存。

### 破坏性变更

- **包名改为 `dsh-nonead-prompt-rewind`**（原 `dsh-rewind-plugin`）。安装名与插件页的条目 id 随之变化：已安装旧版的配置与备份目录**不会自动迁移**，需要重新安装并重新设置。命令 `/rewind`、`/undo`、撤销与历史的 RPC 通道、备份目录名、日志前缀与样式前缀均保持不变，已有快照数据无需移动。

### 新功能

- **回退只需要一次确认。** 去掉「仅回退对话 / 回退对话和文件」的模式选择：点 `↶` 后弹出确认框，列出将被还原或删除的文件；确认一次，对话与文件同时回退。
- **设置面板新增「回退」页**（设置 → 回退）：按工作区列出最近 10 次回退，含时间、目标消息与文件数。选中链尾的一条可**恢复到回退之前**——只还原文件，每条仅一次；若回退之后又有文件被改动，撤销会被拒绝而不是覆盖你的修改。
- **回退历史按工作区分区**，互不可见，各自保留最新 10 条。
- 同一页提供备份开关与自动清理配置（与插件页卡片共用同一份暂存改动）。

### 兼容性

- 适配 DSH `>=0.2.1-0 <0.3.1-0`；宿主缺失的能力按运行时探测降级，设置页会写明缺什么，而不是静默失效。

### 问题修复

- **Windows 上回退的备份日志从未写入。** 日志里的相对路径带反斜杠，被安全校验拒绝，而写入失败又被静默吞掉——结果崩溃恢复与「撤销回退」在 Windows 上完全不可用。引用统一为 POSIX 形式后恢复正常。
- 回退刚完成、立刻打开设置页时可能读不到这条记录；历史写入改为在命令返回前完成。

---

> DSH `>=0.2.1-0 <0.3.1-0` supported

### Breaking

- **Version line reset to `0.5.1`** (was `0.21.0-alpha.1`): this repository descends from upstream `dsh-rewind` but is its own product now, so the `0.5.x` line starts here — it does **not** continue upstream's `0.20.x`. The upstream entries below are kept for history only.
- **Renamed to `dsh-nonead-prompt-rewind`** (was `dsh-rewind-plugin`). The install name and the plugin-entry id changed; an existing install's settings and backup directory are **not** migrated automatically. The `/rewind` and `/undo` commands, the rewind RPC channel, the snapshot directory names, the log prefix and the style prefix are unchanged, so existing snapshots keep working.

### Added

- **One confirmation, no mode choice.** The `↶` button opens a single dialog listing the files to restore or delete; confirming rewinds the conversation and the files together.
- **A Rewind page in Settings** listing the last 10 rewinds per workspace, with an one-shot "restore to before this rewind" on the newest entry (files only; refused when a file changed afterwards).
- Rewind history is partitioned per workspace and capped at 10 entries each.

### Fixed

- **The restore journal was never written on Windows** — a backslash in the stored relative path was rejected by the safety check and the failure was swallowed, so crash recovery and undo did not work there. Refs are now POSIX.
- A history read right after a rewind could miss the entry it had just created.

首个自有版本。上游 `0.20.x` 及更早的历史见下方条目。

**Full Changelog**: https://github.com/NoneadChina/dsh-nonead-prompt-rewind/releases/tag/v0.5.1

## [0.20.0-alpha.2] - 2026-11-02

> 适配 DSH `>=0.2.2-alpha.2 <0.3.0-0`（内测版）

### 问题修复

- **撤回未读插话时，插话自己的图片也会回到输入框。** 此前只回填文字，重发会丢掉图片；沿用已读消息的图片回填通道。 (#68) @slev-agent @SiriLee

---

> DSH `>=0.2.2-alpha.2 <0.3.0-0` supported. Internal alpha.

### Bug Fixes

- **Withdrawing an unread steering message now restores its own images to the composer.** Only the text came back before, so re-sending silently dropped the pictures; the existing image-restore path is reused. (#68) @slev-agent @SiriLee

**Full Changelog**: https://github.com/SiriLee/dsh-rewind/compare/v0.20.0-alpha.1...v0.20.0-alpha.2

## [0.20.0-alpha.1] - 2026-10-28

> 适配 DSH `>=0.2.2-alpha.2 <0.3.0-0`（内测版）

### 问题修复

- **图片回填适配 DSH 0.2.2。** 撤回带图消息时按宿主校验的完整图片引用读取，图片在进入输入框时上传，不再因引用校验而丢失。 @SiriLee

### 体验优化

- **插件页新增功能配图。** 详情区用中英各一张 SVG 配图展示核心操作，配置卡紧随其后。 @SiriLee
- **新增西班牙语、法语、德语、俄语、巴西葡萄牙语界面。** 跟随 DSH 上游支持的语言；原有的日语译文自然生效，无需额外安装语言包。宿主命令文案、客户端弹层与设置卡、插件卡片元数据都跟随宿主语言；详情配图仍为中英双语，其他语言回退英文图。译文由 AI 生成，欢迎母语者更正。 (#63) @SiriLee

### 其他变更

- **适配 DSH `0.2.2-alpha.2`。** 最低 Node.js 提升到 24.9；0.19.1 继续支持 0.2.1 线。 @SiriLee

---
