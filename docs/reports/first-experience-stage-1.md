# S1-06：阶段一验收与发布准备

- 验收日期为 2026-12-03（Asia/Shanghai）。
- 验收对象为 `main` @ `76681f6`（`@studyllm/resume-preview` 3.2.2）。
- **阶段二准入条件尚未满足。**

本报告只做验证和发布准备；未执行 `npm publish`、`git push` 或正式发布。

## 修复复验（2026-12-03）

**仍不满足进入阶段二条件。剩余 P0 是 Windows 默认冷安装未能取得可用的 Chromium。** 以下为修复后证据，后文保留初次验收记录。

| 检查                     | 修复后结果                                                                                                                                                                                                                                                                  |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 公共安装入口             | 仓库内的官网 HTML、双语 Markdown、README、Skill 和 `llms.txt` 统一指向客户端指南与虚构简历三步提示词。插件启动参数固定为 3.2.2。已部署官网和 npm 页面仍待正式发布流程更新。                                                                                                 |
| 旧 README 的来源         | 原报告提到的 3.2.1 示例和旧故障排查来自公开旧快照。验收时本地双语 README 已有新的安装章节和 FAQ。此次进一步修正了预览 URL 和显示姓名说明。                                                                                                                                  |
| 构建、类型、格式、单测   | 构建、独立 `tsc --noEmit`、Prettier 通过。可启动 Chromium 的环境中，单测 264 通过、2 跳过。                                                                                                                                                                                 |
| 实际打包                 | `npm pack` 与 dry-run 均成功。候选包 39 项，含 bin、预览资源、安装指南及 README 演示媒体。清洁构建排除了两个旧模块。lockfile 根包名称已同步。                                                                                                                               |
| 默认 Windows 冷装        | 使用空 npm 和浏览器缓存安装候选 tarball，约 89.6 秒后 npm 返回 0，CLI 和 MCP 握手显示 3.2.2。Puppeteer 25.19.0 的两个浏览器归档均截断，Chrome 收到 95,252,204 / 214,931,627 字节，Headless Shell 收到 54,655,836 / 127,879,225 字节。npm 的成功退出码未覆盖浏览器安装失败。 |
| Windows 安装备选与首体验 | 新临时前缀和空 npm 缓存，设置 `PUPPETEER_SKIP_DOWNLOAD=true` 后约 29 秒安装成功。候选包 CLI 和 MCP 握手均为 3.2.2，使用已有 Chromium 时 MCP E2E 45/45 通过，包括实际网页、同 ID 热更新、PDF/HTML。另用系统 Chrome 对冷装后的候选包指定浏览器路径，MCP E2E 同样 45/45。      |
| 官网复验                 | 本地官网 E2E 49/49 通过，含中英切换、移动端、媒体、锚点及安装命令显示与复制内容和包版本一致。                                                                                                                                                                               |

客户端登录态下逐条粘贴提示词、macOS/Linux 及 Windows 默认下载成功样本仍待补测。候选版本暂保留 3.2.2，以便指南继续引用已发布的版本。正式发布前应统一更新版本引用并重跑候选包检查。

## 范围与记录来源

仓库中没有独立命名为 `S1-00` 至 `S1-05` 的任务卡或执行日志。本验收以以下可追溯证据还原各任务的交付与状态：

- `docs/first-experience-baseline.md`：S1-00 基线、安装复现和已知限制；
- `76681f6 docs: 改善 Resume Preview 首次使用体验`：阶段一的主要实现提交；
- `README.md`、`README.en.md`、`docs/installation/`、`docs/index.*`、`docs/llms.txt`、`skills/resume/SKILL.md`；
- `.claude/dev/e2e-mcp.mjs`、`.claude/dev/e2e-web.mjs`、现有单元测试和本次命令输出；
- npm、GitHub 和 M8ven（README 徽章目标）的公开页面。

未找到原始验收标准时，下表将阶段目标拆分为可观测标准；“未验”不等于失败，但不能作为完成证据。

## S1-00 至 S1-05 验收矩阵

| 任务                 | 可观测验收标准                                                                     | 证据                                                                                      | 结果                                                                  |
| -------------------- | ---------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| S1-00 基线           | 记录当前安装、包、客户端、浏览器及已知限制                                         | `first-experience-baseline.md` 覆盖 Windows、Node/npm、发布包、MCP/网页 E2E 和限制        | 通过                                                                  |
| S1-01 安装路径       | Node 前置条件、客户端分流、固定包版本、Windows 路径/排障可操作                     | `docs/installation/{README,claude-code,codex,cursor,stdio,faq}.md`；3.2.2 固定 `npx` 路径 | 文档本身通过；官网副本不一致，见 P0                                   |
| S1-02 安装验证       | 已安装入口可报版本、stdio 握手和两工具可见                                         | 基线记录的隔离 3.2.2 包：版本、initialize、tools/list 通过；本次构建通过                  | 部分通过；默认冷装、macOS/Linux 和已登录客户端会话未验                |
| S1-03 首次体验提示词 | 有可复制、虚构、创建→修改→导出三步提示词，且不承诺超出工具契约的结果               | `docs/installation/README.md#first-preview`；README 链接到该锚点                          | 通过（文档路径）；官网未呈现同一受控路径                              |
| S1-04 Skill          | Skill 能识别工具是否可用、缺失时指导安装、使用虚构样例、保留完整内容更新与导出降级 | `skills/resume/SKILL.md`；与 `.claude/skills/resume/SKILL.md` SHA-256 一致                | 通过                                                                  |
| S1-05 官网与演示     | 双语页面、真实 MCP 演示媒体、反馈入口、基本网页 E2E                                | `docs/index.html`、`docs/media/first-experience.mp4`、`e2e-web.mjs`                       | 页面和资源存在；本次网页 E2E 未运行到，且安装内容陈旧，未通过发布验收 |

## 一致性检查

### 已一致的部分

- `package.json`、`.claude-plugin/plugin.json` 都声明 **3.2.2**。
- 两份 `resume` Skill 文件内容哈希相同；Skill 指向当前安装指南和三步虚构提示词。
- README 与安装指南使用 `@studyllm/resume-preview@3.2.2`、Node.js `>=22.13.0`，并分别给出 Claude Code、Cursor、Codex 和通用 stdio 的配置。
- 包的 `bin` 为 `build/index.js`；本次 `npm pack --dry-run --json` 的 31 个文件包含入口、运行时 JS、预览 HTML/CSS/JS、字典和 SVG。
- Markdown 相对链接静态检查通过（README、docs、skills 和插件目录中的 `.md`/`.html`/`.txt`）。

### P0：公共入口的首次路径不一致

以下公开入口仍保留旧指南，而非阶段一受控路径：

- `docs/index.md`、`docs/index.en.md` 和 `docs/index.html` 仍要求先做未固定版本的全局安装，再以 `command: "resume-preview"` 配置；它们未复用 `docs/installation/README.md` 的客户端分流、固定 3.2.2 `npx` 命令和三条首次提示词。
- `docs/llms.txt` 也宣称“所有 MCP 客户端”可通过全局命令接入，未表达 Windows shim/PATH、固定版本及兼容性矩阵的限制。
- 根 README 的快速开始已经更新，但后续保留的旧“快速开始/排障”内容仍描述全局安装为必做、示例版本为 3.2.1，并把 Puppeteer 模块缺失与浏览器下载问题混为一类。npm 页面展示的 README 因此也可能向新用户暴露旧路径。

影响：用户从官网、搜索索引或 npm README 进入时可能安装到非受控版本，或在 Windows/PATH 环境中得到误导性的“连接不上”结论，无法稳定到达首次预览提示词。这直接违背“README、官网、Skill 和实际 npm 包一致”的阶段验收要求。

**P0 解除条件：** 以 `docs/installation/README.md` 作为唯一安装与首体验来源，官网 HTML/Markdown、`llms.txt` 和 README 中遗留章节只链接或同步该来源；将所有示例统一到发布候选版本；重新跑网页与发布包验证。

### P1 / 后续问题

- `npm run format:check` 失败：`docs/first-experience-baseline.md` 未通过 Prettier。
- `npm pack` 仍包含无对应 `src/` 模块的历史产物 `build/diagram-service.js` 和 `build/mermaid-cli.js`。不会使入口缺失，但应在清洁构建目录中验证并移除或说明其必要性。
- `package-lock.json` 的根包名仍是旧的非 scope 名称 `resume-preview`（见基线）；需确认其是否影响发布再修正。
- `docs/index.*` 的全局安装示例与插件 manifest 的无版本 `npx` 路径不具有可复现性；插件路径应由插件发布策略明确版本更新方式。

## 本次验证结果

| 检查           | 命令/方法                                     | 结果                                                                                  |
| -------------- | --------------------------------------------- | ------------------------------------------------------------------------------------- |
| 构建与类型检查 | `npm run build`（`tsc` + `copy-preview.mjs`） | 通过                                                                                  |
| 格式检查       | `npm run format:check`                        | 失败：仅 `docs/first-experience-baseline.md` 报 Prettier 风格问题                     |
| 单元测试       | `npm test -- --run`                           | 19 个文件中 18 通过；266 个测试中 262 通过、2 跳过、2 失败                            |
| 失败详情       | PDF font gate                                 | Chromium 启动返回 Windows 代码 `3221225506`；两项 PDF 测试均未到业务断言              |
| MCP E2E        | `npm run test:e2e`                            | 工具契约、中文/英文预览、落盘内容均通过；启动浏览器真实加载时同样以 `3221225506` 失败 |
| 官网 E2E       | `node .claude/dev/e2e-web.mjs`                | 未单独执行：它位于串行 `test:e2e` 的 MCP 浏览器步骤之后，本次未到达                   |
| 发布包         | `npm pack --dry-run --json`                   | 通过；31 文件，53,760 B 压缩、190,221 B 解包；入口与预览资源齐全                      |
| 链接           | PowerShell 静态解析 Markdown 相对链接         | 通过；未对第三方 URL 作实时健康检查                                                   |

浏览器启动失败与基线中已记录的 Windows `3221225506` 一致。它不能证明产品缺陷，但使本机无法为“浏览器已显示首次预览”“页面热更新”和“官网 E2E”提供本次独立证据。

## 安装与首次体验：优化前后

| 环节       | 优化前的公开路径                                         | 阶段一目标路径                                                    | 当前判定                              |
| ---------- | -------------------------------------------------------- | ----------------------------------------------------------------- | ------------------------------------- |
| 选择客户端 | 通用全局安装与统一 JSON；不同客户端混在一起              | Claude Code 插件/MCP-only、Cursor、Codex、通用 stdio 分开         | 新指南已完成，官网未同步              |
| 版本可复现 | 多数命令未固定版本，示例仍出现 3.2.1                     | 固定 `@studyllm/resume-preview@3.2.2`，可用 `--version` 校验      | README/安装指南完成；公共旧入口仍失败 |
| Windows    | 依赖 PATH 和 npm shim，故障原因混杂                      | `npm.cmd`/`npx.cmd`、Node 与入口绝对路径、FAQ 分流                | 新指南完成；冷装仍无成功样本          |
| 首次调用   | 简短自然语言示例，未要求虚构数据、完整更新或实际结果核对 | 可复制的创建→修改→导出提示词，虚构数据，检查工具实际返回 URL/路径 | 新指南与 Skill 完成；官网入口未统一   |
| 成功定义   | 服务列出/工具调用即倾向视为成功                          | 预览 URL 实际显示内容、更新在原标签显示、导出文件存在才算成功     | 文档契约已改进；本机浏览器复验受阻    |

## 仍存在的用户体验问题

1. **P0：入口分叉。** 官网、搜索索引和 npm README 可能引导到旧全局安装流，无法保证用户得到固定的包与首次提示词。
2. **P0：默认 Windows 冷安装无成功证据。** Puppeteer 可能下载约 327 MiB 的浏览器归档；基线冷装约四分钟后被中止，不能承诺时长或成功率。
3. **P1：真实客户端首调覆盖不足。** Claude Code 插件会话、Cursor 登录态、Codex TUI/IDE 调用，以及 macOS/Linux 均未完成端到端首调。
4. **P1：浏览器依赖的错误边界不清晰。** 本机 `3221225506` 阻断 PDF 与浏览器验证；用户需得到可操作、可区分“模块不可导入/浏览器未下载/浏览器启动失败”的提示。
5. **P2：发布包卫生。** 历史构建文件随包发布；应使用干净目录构建并审计清单。

## 增长数据快照

统计时点：2026-12-03（Asia/Shanghai）。这是一次快照，不可与未来快照直接推导日增量。

| 渠道             | 当前可见数据                                                  | 周期/抓取时间                                    | 数据限制                                                                           |
| ---------------- | ------------------------------------------------------------- | ------------------------------------------------ | ---------------------------------------------------------------------------------- |
| GitHub           | 1 star、0 fork、0 watcher、14 commits、3 个开放 PR            | GitHub 仓库公开页，当日读取                      | 只反映公开计数；无克隆、访问、独立访客或历史趋势；PR 数不等于活跃贡献者            |
| npm              | 3.2.2、Public、0 dependents、**80 weekly downloads**          | npm 页面显示的滚动最近 7 天；搜索抓取为 2–4 天前 | 页面抓取存在延迟；下载量不是独立用户/成功安装/留存，且无法由本次请求取得逐日明细   |
| SkillHub / M8ven | README 有 M8ven 徽章，目标为 `studyllm-resume-preview-g3yi8f` | 本次验收日                                       | 可用检索无法访问目标详情页，未取得评分、安装数、收藏或统计周期；不得以徽章推断增长 |

公开来源：GitHub 仓库页、[npm 包页](https://www.npmjs.com/package/@studyllm/resume-preview)。本报告未把搜索引擎缓存时间当作事件发生时间。

## CHANGELOG 草稿（未写入正式 CHANGELOG）

```md
## 3.2.3 — First-run experience hardening (draft)

- Unified the website, README, agent index, and setup guides around one version-pinned installation path for Claude Code, Cursor, Codex, and generic stdio clients.
- Added copyable fictional create, revise, and export prompts; they verify actual tool-returned URLs and export paths instead of assuming a browser opened.
- Documented Windows npm shim/PATH recovery, absolute Node entry paths, browser-download expectations, and a compatibility matrix with explicit untested environments.
- Added an actual MCP workflow video, poster, setup-issue entry point, and web E2E coverage.
- Audited the publish tarball and removed unsupported stale build artifacts before release.

Known limitations: default cold installs, macOS/Linux, and logged-in client-session first calls require separate verification.
```

上述草稿中的“统一”和“移除”在 P0/P1 关闭前尚未发生，不能直接用于发布。

## 发布说明草稿（未发布）

```md
# Resume Preview 3.2.3

This release makes the first-run path more predictable. Choose your client-specific setup guide, install the pinned package version, and use the included fictional prompts to create, revise, and export a sample resume before sharing real data.

Highlights:

- Clear setup paths for Claude Code, Cursor, Codex, and other local stdio clients
- Safer Windows troubleshooting with absolute-path fallback
- Copyable fictional first-run prompts and explicit success checks
- Updated compatibility notes and setup-issue reporting

Before upgrading, check Node.js 22.13.0+ and review the compatibility matrix. PDF export needs a working local Chromium and appropriate CJK fonts for Chinese resumes.
```

## 进入阶段二的门槛

**当前状态：不通过。**

进入阶段二前至少完成：

1. 关闭 P0：统一官网 HTML/Markdown、`llms.txt`、README 全文和 npm README 的安装及首次体验内容，并在候选版本上复查。
2. 在可启动 Chromium 的干净 Windows 环境，或另一受支持环境，完成发布包的冷安装、SDK 握手、浏览器实际预览、热更新和 PDF/HTML 导出；记录版本和耗时。
3. 让 `npm run format:check` 通过，并重新运行 `npm test -- --run` 与 `npm run test:e2e`；网页 E2E 必须实际执行。
4. 在干净构建目录复跑 `npm pack --dry-run --json`，处理或明确批准历史构建文件。
5. 补齐至少一个真实 Claude Code/Cursor/Codex 登录态会话的首次工具调用，或在兼容性矩阵中继续明确标为未验。

在上述条件完成并复验前，不应标记阶段一完成，也不应发布新包。
