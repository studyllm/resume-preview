# Resume Preview 首次使用体验基线

审计日期：2026-12-02（Asia/Shanghai）。范围：路线图 S1-00。产品行为以当前源码、现有测试和单独标注的发布包实测为准。使用隔离的 `XDG_CONFIG_HOME` 测试，截图只含虚构简历。

## 版本与环境

| 项目          | 基线                                                                                                                                                                                                                                   |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Git           | 本地 `main`、本地追踪分支及 `git ls-remote origin refs/heads/main` 均为 `c4d094b7a6f44701b7686f8b48390572fd304891`。用远端只读核对代替拉取。                                                                                           |
| npm           | 官方 registry 返回唯一 dist-tag `latest → 3.2.2`，与仓库 package 和插件 manifest 一致。                                                                                                                                                |
| 运行环境      | Windows x64，系统 build 26200，Node.js 24.18.0，npm 11.16.0；本地截图 Chromium 156.0.8078.47。                                                                                                                                         |
| Node 最低声明 | `>=22.13.0`；锁定 Puppeteer 和 Puppeteer Core 均声明 `>=22.12.0`。没有运行最低版本实测。                                                                                                                                               |
| 运行时依赖    | 声明 MCP SDK `^1.18.2`、Puppeteer `^25.16.0`（同时 override）、ws `^8.18.3`。lockfile 与现有安装的对应版本是 1.32.2、25.16.0、8.23.0，浏览器管理器锁定 3.2.6。                                                                         |
| 锁文件        | lockfile v3，SHA-256 `8594577F6AE21F70CD4ADA3C814B0FAF44826832F441F511F7738661D571A35E`。根包名称仍是旧的非 scoped 形式 `resume-preview`。Vitest 锁定 5.1.1，本机已有依赖实跑为 5.1.0，TypeScript 为 7.0.2。仓库测试记录基于已有依赖。 |

## 现有项目能力与安装路径

- npm ESM 包，`resume-preview` bin 指向带 shebang 的 `build/index.js`。构建由 `tsc` 和静态资源复制脚本组成，`files` 选取 build 内 JS、HTML、CSS、JSON、SVG。发布前构建，Skill 随 Git 插件分发。
- Claude Code marketplace 与插件名均为 `resume-preview`。插件 manifest 通过 `npx -y @studyllm/resume-preview` 启动。仓库根 `.mcp.json` 和 `.cursor/mcp.json` 用于源码开发，执行 `node build/index.js`，依赖先安装并构建。
- README 与官网提供 Claude Code 插件、npm 全局安装、其他 MCP 客户端接入说明。官网已有中英双语、安装标签页、复制按钮、FAQ 和静态工作流展示。已发布 SkillHub 内容与客户端实际 UI 接入未验证。
- `skills/resume/SKILL.md` 和 `.claude/skills/resume/SKILL.md` 的 SHA-256 相同。frontmatter 声明 `resume` 和两种工具的直接、插件及旧 `mermaid` 命名。正文已有结构、同 ID 全量更新、导出与排错；没有 MCP 缺失时的完整安装、重新加载与文本降级流程。
- 默认 stdio，`-v` / `--version` 输出版本优先于其他参数；`--serve` 注册已有预览文件、打开简历库并输出 URL。其余参数没有显式解析。协议消息走 stdout，运行诊断走 stderr，业务日志写本地文件。官网交互 Demo、发布 CLI Demo、Doctor、Setup 均为路线图目标。
- 简历库现有列表、搜索、静态查看和确认后删除。预览包含缩放、平移、连接状态、时间显示及下载入口。界面语言按 `?lang=` → Accept-Language → 中文默认选择，存储的简历语言独立控制正文和导出。

## MCP 实际契约

| 工具             | 必填                                                  | 可选                                                                                                      | 响应                                                                                                                        |
| ---------------- | ----------------------------------------------------- | --------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `resume_preview` | `resume_id: string`、`content: object \| JSON string` | `template`、`theme` 只接受 `default`。 `locale` 为 `zh-CN` / `en`，省略时优先沿用存储值，新简历默认中文。 | `content[{ type: "text", text }]`，含工作文件路径。无活跃 WS 时给实际 URL，并声称已开浏览器；已有连接时只返回自动刷新文案。 |
| `resume_export`  | `resume_id: string`、`save_path: string`              | `format: "pdf" \| "html"`，默认 PDF；`refresh: boolean`，默认 false。                                     | 文本含调用者传入的保存路径及格式。校验扩展名与格式一致。                                                                    |

已知工具业务失败通常返回文本加 `isError: true`。未知工具和逃出 handler 的异常由 SDK 转成协议级错误。无 `structuredContent`、output schema 或稳定错误码。内容字段为 `basics`、`summary`、`experience`、`projects`、`education`、`skills`、`extras`，类型见 `src/types.ts`。只验证顶层对象和 1 MiB 上限，`basics.name` 在文档中写为必填，运行时允许缺失。更新需使用相同 ID 并重发完整内容，没有 MCP 读取、列表、删除或局部更新工具。

## 预览、存储与导出

- 数据根目录为 `$XDG_CONFIG_HOME/resume-preview`，未配置时用 `HOME` / `USERPROFILE` / 临时目录下的 `.config/resume-preview`。启动会尝试迁移旧 `claude-mermaid` 目录。每份简历位于 `resumes/<slug>/`，内容和选项分别为 `resume.json` 和 `options.json`，派生产物是 `resume.html`（正文片段）、`resume.export.html`、`resume.pdf`。原 ID 最长 200 字符，非安全字符的 ID 映射到 ASCII 名称加 6 位哈希后缀。
- 预览只绑定 `127.0.0.1`，逐个探测 3737–3747，再启动 HTTP 与 WebSocket。运行时 URL 使用实际端口。预览写 HTML 并注册文件监听，当前连接收到 `reload` 后整页刷新。掉线时每 2 秒重试、最多 30 次，连接恢复时无版本校对。静态查看、下载与库分别使用 `/resume/view/<slug>`、`/resume/export/<slug>?format=pdf|html`、`/`，库使用 `/api/resumes`。
- HTML 和 PDF 共用内容 renderer。独立 HTML 内联样式且无工具栏脚本。MCP 导出按内容 mtime 和 `refresh` 管理缓存，再复制到目标路径；网页下载请求在服务端重新生成并发送附件。PDF 先判断是否需要 CJK 字体，然后由按需启动的共享 headless Chrome 生成 A4 PDF，渲染队列串行、每次关页。Windows 检查已知字体，其他平台尝试 `fc-list`；明确缺失时拒绝，探测不可用时告警后继续。工具栏 PDF 下载仍依赖同一服务端 Chromium。
- Puppeteer 在运行时静态导入，Chrome 按需启动。默认安装脚本下载 Chrome for Testing 和 Headless Shell，普通预览及 HTML 导出无需启动 Chromium，但仍需 Puppeteer 模块能被导入。

## 已发现的问题与路线图对照

| 对应任务      | 现有基础及需要验证或优化的差异                                                                                                                                                                                                                                         |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| S1-01 / S1-02 | 现有安装说明可复用。README 把 `Cannot find package 'puppeteer'` 与找不到浏览器混为一类，需要区分。示例有旧 CLI 版本号，README 使用 Codex JSON 配置通例但未取得真实客户端证据，应按客户端核对。Windows PowerShell npm shim、带空格/中文路径和未继承 PATH 未覆盖。       |
| S1-03 / S1-04 | Skill 已有三步示例工作流，应复用并加上可复制、虚构、隔离的提示词。文档关于必填姓名、首开一定成功、返回总有 URL、同 ID 一定复用标签页的说法均超过真实契约。工具栏 PDF 由后端渲染，浏览器只发起下载。应以工具实际结果报告成功。                                          |
| S1-05 / S2-07 | 官网已有双语静态演示和安装信息，可沿用。该演示无真实 MCP 交互，现有官网 E2E 也没有验证线上站点、外链响应或移动端。                                                                                                                                                     |
| S2-01 / S2-06 | 已有版本、独立库、默认 stdio、stderr 和业务 `isError`，无需重写。当前参数用 `includes` 判定。启动浏览器只发起请求，WS 活动只代表既有连接，均不能证明新版本已显示。路径可能进入错误文本或日志。                                                                         |
| S2-03         | 已有 loopback、逐端口探测、实际 URL、CSP、正文转义和 slug 防护。源码仍有探测后再绑定的竞态，未见 HTTP Host / WS Origin 校验，以及跨进程写入协调。当前重连只有固定间隔，缺少版本同步。这里记录的是源码审阅差距，未执行安全复现。                                        |
| S2-05         | 已有共享浏览器、串行 PDF、关页、缺字体判断和 HTML 备选。安装期下载仍有成本，系统 Chrome/Edge 自动选择、导出依赖延迟导入和稳定缺浏览器错误属于后续优化。                                                                                                                |
| S3-05 / S3-06 | CI 已有 Ubuntu Node 22/24/25 单元矩阵及构建、格式、类型检查。发布 workflow 校验插件版本并执行单测、构建和发布。现有 `test:e2e` 跑仓库构建产物；独立 registry 验证脚本未接入发布门禁，且本地与 registry MCP 脚本都直接复制 Windows 的 `where.exe`，不能作为跨平台现状。 |

## 实际测试结果

命令在仓库根目录运行。Windows 使用 `npm.cmd`。对比保留沙箱环境的首次结果和授权后的原命令复跑结果。

| 命令                           | 沙箱内                                                                                                 | 沙箱外                                                                     |
| ------------------------------ | ------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------- |
| `npm.cmd test -- --run`        | 18 个文件通过、1 个失败。262 通过、2 失败、2 跳过。两个失败都在 PDF 测试，Chrome 启动返回 3221225506。 | 19 个文件通过，264 通过、2 跳过，退出 0。两项跳过由 Windows 平台条件触发。 |
| `npm.cmd run test:e2e`         | 构建、stdio 工具枚举、中英文落盘通过。在 MCP 浏览器启动处以 3221225506 退出，串联命令未运行 Web 脚本。 | 构建通过，MCP 44/44，官网 31/31，退出 0。                                  |
| `node .claude/dev/e2e-web.mjs` | 单独运行也在启动 Chrome 时以 3221225506 失败。                                                         | 已由上面的 E2E 命令执行。                                                  |

MCP E2E 实际检查了 SDK 握手、真实页面绘制、中英文两套语言互不影响、WebSocket 连接、同 ID 更新让 DOM 显示新内容、库搜索、PDF 文件头和 HTML 导出。PDF 文件是 32,818 字节，Windows 单测还覆盖中英文真实 PDF 生成。该测试不评估跨页排版质量或终端用户客户端体验。官网 E2E 通过本地 `file://` 检查双语、标签页、FAQ、锚点及复制。

![基线截图：Windows 无界面 Chromium 打开的虚构简历，显示实时刷新工具栏](first-experience-baseline-preview.png)

截图用现有 renderer、HTTP 和 WebSocket 的构建产物渲染同一类虚构数据，Chromium 访问实际 loopback URL，截图前校验 DOM 中的中文姓名。前述 E2E 独立验证了从工具调用到实际浏览器重载的整条链路。

## 发布包复现

官方 registry 与 GitHub 在沙箱内报 DNS 解析失败，授权联网后重新查询成功。安装复现采用独立临时全局前缀，分别为全局安装和 npx 设独立 npm 缓存、Puppeteer 缓存，并将 app 配置指向临时目录。测试固定 3.2.2，避免 dist-tag 在复现期间变化。

`npm.cmd pack @studyllm/resume-preview@3.2.2 --pack-destination <临时目录> --json` 成功。发布包 55,006 字节，解包 193,145 字节，共 31 项，包含 bin、模板、JS/CSS、字典和图标。没有源码、仓库 lockfile 或 Skill。多带了 `build/diagram-service.js` 与 `build/mermaid-cli.js`，当前 `src/` 无对应模块。构建脚本只替换 `build/preview`，应在后续发布门禁使用清洁目录验证。

| 场景                                                                                  | 实测结果                                                                                                                                                                                                                                                                                                                    |
| ------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 默认全局冷装：`npm.cmd install -g --prefix <临时前缀> @studyllm/resume-preview@3.2.2` | 空 npm / 浏览器缓存。依赖下载完成并进入 Puppeteer 25.19.0 postinstall。Windows x64 两个 ZIP 在观测期间均为 0 字节，约 4 分钟后手动中止。没有默认冷装成功耗时，原串行流程也未到达默认全局热装或默认 npx 冷/热步骤。                                                                                                          |
| 浏览器归档响应头                                                                      | Chrome for Testing 158.0.8127.88 的 Windows x64 归档 HEAD 返回 200。Chrome 214,931,627 字节，Headless Shell 127,879,225 字节，共 342,810,852 字节（约 327 MiB）。这是服务器声明的归档负载，实际完整传输量未测得，0 字节只是停滞时观察到的文件长度。                                                                         |
| 复用 npm 缓存的全局安装                                                               | 在新临时前缀用 `npm.cmd install -g --prefer-offline --prefix <临时前缀> @studyllm/resume-preview@3.2.2`，设置 `PUPPETEER_SKIP_DOWNLOAD=true`。安装 10.22 s，绝对路径运行生成的 `resume-preview.cmd --version` 得到 3.2.2。已安装入口通过 SDK initialize 和 tools/list，握手返回 3.2.2。                                     |
| 复用 npm 缓存的隔离 npx 启动                                                          | 排除 PATH 中旧 shim，切换到临时工作目录及空全局前缀，用 `node <npm目录>/bin/npx-cli.js -y --prefer-offline @studyllm/resume-preview@3.2.2 --version`，同样跳过下载。首跑 9.06 s，复跑 0.95 s，均为 3.2.2。去掉版本参数后的 SDK 握手也返回 3.2.2 和两个工具。这是复用 npm 下载缓存的样本。                                   |
| 宿主环境的 npx 与发布包脚本                                                           | 未隔离 PATH 时，命令 `npx.cmd -y --prefer-offline @studyllm/resume-preview@3.2.2 --version` 两次均输出 3.2.1，宿主 Node 目录确实存在旧全局 shim。原 `verify-npm-publish.mjs` 离线且空缓存时以 ENOTCACHED / Connection closed 失败。使用缓存复跑报告 11/11，但该脚本未校验 initialize 的版本，不能把这一组直接归属到 3.2.2。 |
| 固定 3.2.2 发布包核心探针                                                             | 从隔离 npx 缓存离线启动，并用 `PUPPETEER_EXECUTABLE_PATH` 指定已验证的本机 Chrome。initialize 明确返回 3.2.2，工具清单正确，真实预览 HTTP 200 且含样例姓名，PDF 18,381 字节并以 `%PDF-` 开头，HTML 4,749 字节且包含样例。探针输出检查结果后仍未自行退出，手动中止，进程退出行为待复现。                                     |

消费者解析出的 Puppeteer 25.19.0、ws 8.23.1 与仓库锁中的 25.16.0、8.23.0 不同。安装还输出 npm `allow-scripts` 关于 Puppeteer postinstall 的提示。样本仅来自 Windows，不能据此给出冷安装 P50/P90、真实用户成功率、macOS/Linux 结果或 Claude Code/Cursor/Codex 会话兼容性。

## 下一阶段实施建议

1. S1-01 / S1-02 优先用实际安装、握手和 Windows shim 结果确定可公开支持的命令，分别记录注册、SDK 握手与客户端会话真实调用。macOS、Linux 和精确最低 Node 版本需要独立补测。
2. S1-03 / S1-04 复用现有工具和 Skill，围绕虚构简历整理三条提示词。第二条仍需同 ID 加完整内容，PDF 失败可另调 HTML 导出。
3. S1-05 录真实创建、更新、导出，沿用现有官网入口与语言机制。声明浏览器实际加载才算首次预览，页面显示改动才算更新。
4. S2 以此基线针对安装成本、端口监听、断线同步、结果契约增量改进。保留原有 `--serve`、导出和存储兼容。
