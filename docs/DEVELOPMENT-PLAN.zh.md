# 开发计划：当前状态与后续路线图

> 本文件描述 **0.7.0** 的基线与下一步工作，不记录已完成的过程叙事。
> 机制细节见 [开发指南](DEVELOPMENT-GUIDE.zh.md)；变更历史见 [CHANGELOG](../CHANGELOG.md)；
> 兼容性结论见 [compat/audit](compat/audit.md)。

## 1. 当前基线

| 项 | 现状 | 事实来源 |
| --- | --- | --- |
| 版本 | `0.7.0` | [package.json](../package.json) |
| 定位 | 同窗口就地回退对话 + 写前快照还原工作区文件 | [README](../README.md) |
| 包形态 | 双面插件（host `lib/index.js` + client `lib/client.js`），一个 bundle row | `cordis.patch.yml`、`package.json` |
| 运行环境 | Node `>=24.9.0`，DSH `>=0.2.1-alpha.3 <0.5.0-0` | `engines` |
| 能力面 | 4 个命令、7 个 RPC 端点、4 个 UI 槽位、8 种界面语言 | `src/index.ts`、`src/client/index.ts` |
| 交互 | 单阶段确认（无模式选择），对话与文件同时回退 | `src/client/confirm.ts`、`src/index.ts` |
| 存储上限 | 单文件 8 MiB（自动首见扫描 1 MiB）、每会话 100 个消息组、每工作区 10 条历史 | `src/snapshot.ts`、`src/snapshot-policy.ts`、`src/history.ts` |
| 测试规模 | 52 个 `*.test.ts`；`verify-host` 编号组 `1`…`17`（含 `4b`–`4l`、`8b`–`8c`、`12b`）、137 个 `check(...)` | `tests/`、`scripts/verify-host.mjs` |
| 全检命令 | `npm run check`（typecheck + build + test + verify:host + pack --dry-run） | `package.json` |
| 验证基线 | devDependencies 钉 `0.4.0-rc.1` | `package.json`、[compat/audit](compat/audit.md) |
| 发布自动化 | **缺失**：仓库没有 `.github/workflows/` | 仓库根目录 |
| 文档 | README 中英 + AGENTS + SECURITY + docs/ 17 篇 Markdown；相对链接为手动维护 | `docs/README.md` |

### 已知缺口

1. **没有 CI，发布全靠手动**：仓库没有 `.github/workflows/`；[release/release.md](release/release.md) 已如实写明"手动发布、Trusted Publisher 未配置"，因此每次发布都依赖本地 `npm run check` 与人工步骤。`node scripts/changelog-extract.mjs v0.6.2` 当前已通过（0.5.1 时代那次 `Full Changelog` 行校验失败已修好并写进模板）。
2. **验证口径**：[compat/audit.md](compat/audit.md) 的 `Version scope` 已写明"验证基线 = `0.4.0-rc.1`、声明范围内 29 个版本逐个实测通过、`0.2.1-alpha.1`/`alpha.2` 记录为 unclaimed"；仍需在每次基线前进或范围变化时同步该段、本文 §1 与 [compat/versions.md](compat/versions.md) 的数字。
3. **界面语言只有 8 种且译文为 AI 生成**；新增语言目前需要同时改两份字典 + 一个 `locale/*.json`，没有生成器或校验清单。
4. **性能与体验的已知点**：长会话/大仓库下的边界复查要对每个 tracked 路径 `stat`；设置页历史列表无虚拟化；回填等待窗口 20 秒；已回退轮次在右侧导航里仍留"未加载"刻度（README 已知问题）。
5. **文档与事实容易漂移**：模块表、命令清单、语言数、测试数、上限值在 README / AGENTS / docs 多处手写，没有链接/事实一致性检查（`verify:host` 只验宿主行为；原先唯一的配图校验已随预览图下线一并移除）。

---

## 2. 待办

每项按「目标 → 验收标准 → 可直接执行的第一步」描述。顺序建议即编号顺序。

### 2.1 补齐 CI 工作流与发布自动化

**目标**：每个 push / PR 都跑 `npm run check`；打 tag 后能自动发布并附 provenance，同时把 [release/release.md](release/release.md) 从"手动流程"升级为与之匹配的自动化说明。

**验收标准**

- 仓库存在 `.github/workflows/ci.yml`，在 push 与 PR 上跑 `npm ci` + `npm run check`，覆盖 Node 24 与 `engines.node` 边界版本。
- 存在发布工作流：触发于 `v*` tag → 校验 tag 与 `package.json` 版本一致 → 跑全检 → 先跑 `node scripts/changelog-extract.mjs <tag>`（失败即中止）→ `npm publish --provenance` → 用抽取结果创建 GitHub Release；已发布版本跳过（幂等）。
- `release/release.md` 与 `.github/workflows/` 实况一致（不再需要"未来工作流"清单），Trusted Publisher 段落在配置完成后可用。
- 一次 `workflow_dispatch` 干跑（不发布）能跑通。
- 发布前置：`node scripts/changelog-extract.mjs <tag>` 先通过（`v0.6.7` 已通过）；compare 基线是 `v0.6.6`——`v0.6.0` 从未发布，`v0.6.1` 已发到 npm 但未打 tag，`v0.6.2` 的兼容改动并入 0.6.5，`v0.6.5` 与 `v0.6.6` 已提交并打 tag 但均未发到 npm。

**第一步**：在仓库根建 `.github/workflows/ci.yml`，内容为 `actions/checkout@v4` + `actions/setup-node@v4`（`node-version: 24`）+ `npm ci` + `npm run check`；先只做 CI，不碰发布，跑通一次 PR 再继续。

### 2.2 0.3.0 / 0.4.0 线已适配（后续新版本沿用）

**现状**：0.3.0 线六个版本（`0.3.0-alpha.1`、`0.3.0-rc.1`…`0.3.0-rc.5`）与 0.4.0 线四个版本（`0.4.0-alpha.1`…`alpha.3`、`0.4.0-rc.1`）已加入 `CLAIMED_MATRIX`，各自钉依赖树通过三套 typecheck + 全量测试；基线已到 `0.4.0-rc.1`（伴生包随之升级：cordis `4.3.0`、cosmokit `1.11.0`、schemastery `3.21.0`；`0.4.0-alpha.2` 起命令 UI 类型拆到新包 `dsh-client-commands`，上游 re-export 不声明依赖，插件将其钉为 devDependency——纯类型、构建期擦除）。`engines.dsh` 与 21 个 peer 范围的封顶随之前进到 `>=0.2.1-alpha.3 <0.5.0-0`，覆盖 0.2.1 / 0.2.2 / 0.2.3 / 0.3.0 / 0.4.0 五条线。

**已落的适配**：`0.3.0-alpha.1` 把投影 state cell 移到 `SessionDataService` 上（`ArraySessionData` 必须绑定持有注册单元的服务，`sessionProjections.checkpoint` 被移除）。插件运行路径不构造会话、不读投影行，因此只改测试与宿主验证：`tests/session-core.ts` 增加内存 `SessionDataService` + `SessionStore`（注册 `toolUpdates` / `requestHeader` / `requestContext` 状态定义），checkpoint 行改由 `getStates()` 重建；`scripts/verify-host.mjs` 使用同一服务，并给从未 `enter()` 进真实 store 的内存会话一个 no-op `sessions.flush`（否则 `/compact` 的持久化检查失败）。`rc.2` 首轮唯一失败是既有 `snapshot-horizon` 防抖竞态（35 个 anchor 循环跨过 1s 的提交路径自动 prune），测试改为在 store 上配置 `retentionDays: 0`，重测通过。

**后续步骤**（新 tag 出现时）：`npm view @deepseek-ai/dsh dist-tags --json` 查新版本与伴生包版 → `npm run verify:compat -- <tag>` → 失败项逐条落到 [compat/audit.md](compat/audit.md) 不变量表 → 改契约或加两代都实测通过的 shim → 把版本加入 `CLAIMED_MATRIX` 与 [compat/versions.md](compat/versions.md) 表，再同步基线数字。

### 2.3 在 compat/audit 写明验证基线

**目标**：读者能一眼分清"声明范围"与"验证范围"。

**验收标准**

- `compat/audit.md` 的 Targeted version 段落补两句：验证基线 = `0.4.0-rc.1`；0.2.1 线的可用性由 `scripts/probe-caps.mjs` 与 `caps` RPC 在运行时判定，不是逐版本验证。
- 同时说明 `engines.dsh` 自 DSH 0.2.1-alpha.4 起是唯一准入判据、peer 范围是给旧宿主的兜底。
- 本文 §1 与 [开发指南](DEVELOPMENT-GUIDE.zh.md) §1.4 的表述与之一致。

**第一步**：打开 `docs/compat/audit.md`，在 Targeted version 引用块下补一段"验证口径"；改完运行 `npm run check` 确认现有门禁仍全绿（脚本不校验文档链接，这部分靠 2.6 的 `verify-docs`）。

### 2.4 更多界面语言

**目标**：把语言数从 8 扩到社区常用语种（候选：`ko`、`it`、`nl`、`tr`、`pl`），且新增语言不改任何接线代码。

**验收标准**

- 新增语言的 `HOST_DICTS` / `CLIENT_DICTS` 条目键集与 `en` 完全一致（类型层面即可保证）。
- `locale/<tag>.json` 通过 `tests/package-layout.test.ts` 的格式校验（两空格 JSON + 末尾换行 + `meta.title` / `meta.description`）。
- `npm run check` 全绿；设置页、确认框、命令输出在该语言下无英文残留（抽查 10 条）。
- [开发指南](DEVELOPMENT-GUIDE.zh.md) §9.1 的步骤仍然是完整的（缺步骤就补文档）。

**第一步**：复制 `src/client/locales.ts` 里 `en` 字典为模板新建一份字典，先只加 `src/locales.ts` 与 `src/client/locales.ts` 两份并登记进 `HOST_DICTS` / `CLIENT_DICTS`，跑 `npm run typecheck` 让编译器列出缺键。

### 2.5 性能与体验

**目标**：长会话、大仓库、多文件会话下，回退与设置页仍然"不卡、不误报"。

**验收标准**

- 边界复查：500 个 tracked 路径的会话里，一条用户消息的复查不阻塞消息落库（异步 + 失败不抛），并有一个基准测试或 verify-host 断言记录耗时量级。
- 设置页：历史列表在 10 条上限下无需虚拟化即可正常交互；`reload` 不重复请求（`loadSeq` 丢弃过期响应已有测试覆盖）。
- 回填：命令 20 秒窗口内成功率高；超时只写日志、不产生半回填（已有 `client-wait` 测试）。
- 右侧轮次导航的"未加载"刻度：要么在 README 的已知问题里保留，要么找到宿主侧可控的隐藏方式（找不到就明确写"不改"）。

**第一步**：用 `tests/helpers.ts` 造一个 500 路径、200 条消息的合成会话，在 `tests/snapshot-bytes.test.ts` 或新套件里给 `reconcileTracked` 计时，把当前数值记进本文件（作为后续对比基线）。

### 2.6 文档同步机制

**目标**：把"多处手写、容易漂移"的清单变成可校验的。

**验收标准**

- 新增 `scripts/verify-docs.mjs`（当前不存在）：校验两份中文文档与 docs/README 里所有**相对链接**存在；校验文档中出现的版本号、`8 MiB`、`100`、`10`、`52`、`8 种语言` 与 `package.json` / 源码常量 / `tests/` 实况一致。
- `npm run check` 或独立的 `npm run verify:docs` 跑它；CI（2.1）里也要跑。
- [开发指南](DEVELOPMENT-GUIDE.zh.md)、[docs/README](README.md)、[AGENTS](../AGENTS.md) 三处的模块清单不再互相矛盾（至少被脚本覆盖的部分）。

**第一步**：写 `scripts/verify-docs.mjs` 的第一条检查——遍历 `docs/**/*.md` 抽取 `](...)` 中的相对路径，`fs.access` 校验存在，非零退出即失败；先在本地跑一遍拿到当前断链清单。

---

## 3. 风险

| 风险 | 影响 | 缓解 |
| --- | --- | --- |
| DSH 版本线演进快 | `engines.dsh` 宽界可能掩盖行为差异 | 每次升线跑 `probe-caps` + `verify-host`；把结论写进 audit |
| 无 CI 时"本地绿"不可复现 | 发布质量取决于个人环境 | 2.1 优先落地；发布前手工贴 `npm run check` 输出 |
| 0.2.1 线降级不完整 | 用户装上后功能缺失但无提示 | `caps` 已在设置页上报；2.2 补实测表 |
| 存储增长 | 长会话/大文件占磁盘 | 采集策略（临时/渲染目录、媒体后缀、NUL 嗅探）、8 MiB 单文件/1 MiB 首见上限、100 组窗口、7 天/30 组保留地平线、256 MiB/会话与 2 GiB/全库预算、按龄清扫 |
| 多进程并发 | 两个宿主进程同时改同一工作区 | 已知边界：进程内互斥；跨进程锁列为候选（见 §4） |
| Windows 文件占用 | 卸载/清理时 `ENOTEMPTY`、文件被占 | `HistoryStore.dispose()` 已等待在途写；verify-host 对临时树拆除做重试 |
| 文档漂移 | 接手者按错信息改代码 | 2.6 的校验脚本 + "事实以源码为准"的写作约定 |

---

## 4. 不做的事

以下项在当前产品定位下**明确不做**；若要改变，先改定位与 [README](../README.md) 的"明确不做的事"。

- **不重放工具调用**：撤销会把被回退的 user/assistant 文本作为一个**新回合**重新发回（surface 没有 `replace` 的反操作；日志保留两份），但工具调用与结果不会重跑——恢复的是对话可见内容，不是执行历史。
- **不做整树 / Git 级快照**：不接管 git，也不备份整个工作区。
- **不追踪子代理会话**，也不在子代理内提供回退面。
- **不做 fork / 分支回退**：宿主已有"在新对话中分支"。
- **不做跨进程锁**（当前候选，不是本轮计划）：进程内互斥已够覆盖单进程场景；加锁需要新的存储与失效策略。
- **不引入第三方运行时依赖**：`@deepseek-ai/*` 保持 external，tarball 不携带宿主包。
- **不自建 UI 框架**：候选用宿主 `popupSelect`，设置面用宿主表单原语，确认框保持纯 DOM 小实现。
- **不改会话日志**：append-only 是硬约束，任何"清理旧标记"的想法都越界。
