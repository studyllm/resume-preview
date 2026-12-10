# Resume Preview MCP Server

**简体中文** | [English](README.en.md)

[![M8ven Score](https://m8ven.ai/badge/mcp/studyllm-resume-preview-g3yi8f?v=f98581f2db9075310b583086b7a61663)](https://m8ven.ai/mcp/studyllm-resume-preview-g3yi8f?s=readme)

用 AI 写简历时，浏览器会实时显示修改后的 A4 排版，定稿后可导出 PDF 或独立 HTML。

[快速开始](#快速开始) · [首次体验](#首次体验) · [安装问题速查](#安装问题速查)

![真实浏览器画面：同一份虚构简历的自我评价在 MCP 更新后自动刷新](assets/readme-live-reload.gif)

[观看 24 秒完整工具链演示](docs/media/first-experience.mp4)

## 快速开始

> **主路径共 3 步：① 查环境 → ② 按客户端装一次 → ③ 重开会话验证。**
> 各客户端的命令、配置文件和排障细节统一放在[安装指南](docs/installation/README.md)，本页只留主路径。

### 第 1 步 · 确认 Node.js 版本

在终端运行下面的命令，确认 Node.js 不低于 **22.13.0**，且 npm、npx 可用。

```sh
node -v
npm -v
npx --version
```

PowerShell 拦截脚本时，用 `npm.cmd -v` 和 `npx.cmd --version`。[环境排查](docs/installation/faq.md#node-and-path)

- **PDF 导出**需要 Chromium，首次安装可能下载它。中文 PDF 还需要 CJK 字体。[浏览器与 PDF 排查](docs/installation/faq.md#browser)
- **费用与隐私**：MCP 免费，无需账号或 API Key，简历在本机渲染并保存。AI 客户端可能收费，并按自身政策向模型提供商发送对话或文件。

### 第 2 步 · 按你的客户端装一次

打开下表里对应的那份指南，复制其中的安装或注册命令执行一次。使用 `npx` 的路线会按需下载固定版本 `@studyllm/resume-preview@3.2.2`，通常无需提前全局安装。

| 客户端                              | 指南                                                   | 已验证到哪一步                                         |
| ----------------------------------- | ------------------------------------------------------ | ------------------------------------------------------ |
| Claude Code（推荐，插件自带 Skill） | [插件或 MCP-only](docs/installation/claude-code.md)    | Windows 已验证插件登记和 MCP-only 连接。会话首调待测   |
| Cursor                              | [项目或全局 JSON](docs/installation/cursor.md)         | Windows 已验证项目配置、连接和工具列表。会话首调待测   |
| Codex CLI                           | [CLI 或 TOML](docs/installation/codex.md)              | Windows 已验证配置与 App Server 工具列表。会话首调待测 |
| Gemini CLI                          | [项目或用户 JSON](docs/installation/gemini-cli.md)     | 理论兼容，未实测本项目                                 |
| OpenCode                            | [v1 / v2 本地 MCP 配置](docs/installation/opencode.md) | 理论兼容，未实测本项目                                 |
| 其他本地客户端                      | [通用 stdio](docs/installation/stdio.md)               | 需支持启动本地 stdio 进程，并逐一验证                  |

Claude Code 用户在 **Claude Code 会话内**输入这两条命令即可，插件同时带上 MCP 和简历 Skill：

```text
/plugin marketplace add studyllm/resume-preview
/plugin install resume-preview@resume-preview
```

MCP 提供实时预览和导出工具，Skill 只指导 AI 怎么写、怎么调用工具 —— 只想预览或导出，装 MCP 就够了。要选 MCP / Skill 的组合、全局安装或 Windows 绝对路径，见[安装指南](docs/installation/README.md)。

### 第 3 步 · 重开会话，验证连接

保存配置后重载或重开客户端，在会话里发一条提示词让 AI 调用 `resume_preview`，再打开工具返回的 URL。

1. 按[客户端指南](docs/installation/README.md)重载或重开客户端。Claude Code 和 Codex CLI 可在会话中查看 `/mcp`，Cursor 在 MCP 设置中检查。
2. 找到 `resume-preview`，确认连接正常且能看到 `resume_preview` 和 `resume_export`。只看到服务名，表示配置已被识别。
3. 粘贴[首次体验](#首次体验)的第一条提示词。打开工具返回的 URL 并看到示例简历，才算完成首次预览。

连不上、工具不可见或浏览器没打开，先看[安装问题速查](#安装问题速查)；完整的安装、连接和端到端测试范围见[兼容表](docs/installation/compatibility.md)。客户端仅支持远程 MCP 时，无法直接接入本项目的本地 stdio 服务。

## 首次体验

在同一个 AI 会话依次复制下面三条提示词。页首 GIF 展示了真实热更新，24 秒演示包含创建、刷新和导出。

### 第 1 条 · 让 AI 创建一份虚构示例简历

```text
请用 resume_preview 创建一份标注「虚构示例」的中文 Java 后端工程师简历。只用虚构资料，包含自我评价、工作经历和技术技能，不向我索取个人信息。使用新的 resume_id 并设置 locale=zh-CN，成功后发给我工具返回的预览链接和 ID。
```

**预期结果**　打开工具返回的链接，浏览器显示示例简历。保持标签页打开。

### 第 2 条 · 改一段内容，看原标签页自动刷新

```text
将这份示例简历的工作年限改为 8 年，并增加一个虚构的微服务架构项目。保留其余内容，复用刚才的 resume_id，把更新后的完整简历传给 resume_preview。
```

**预期结果**　保持连接的原标签页自动刷新，显示 8 年经验和新的微服务项目。

### 第 3 条 · 导出 PDF 并确认文件

```text
请用 resume_export 将同一份简历导出为 PDF。使用刚才的 resume_id 和不会覆盖已有文件的新 .pdf 路径，告诉我工具返回的保存位置。如果失败，请说明错误，并提供独立 HTML 导出选项。
```

**预期结果**　工具返回保存路径，该路径下能打开 PDF。缺少可用的 Chromium 或字体时，可先导出 HTML，再用浏览器打印为 PDF。

已有简历可使用[导入提示词](docs/installation/README.md#import-an-existing-resume)。英文提示词见[安装指南](docs/installation/README.md#first-preview)。

## 安装问题速查

| 遇到的问题                        | 去哪里排查                                                                    |
| --------------------------------- | ----------------------------------------------------------------------------- |
| 找不到 `npx`，或 Node.js 版本过低 | [Node.js 版本、PATH 和 Windows shim](docs/installation/faq.md#node-and-path)  |
| 首次启动超时                      | [npm 下载与启动超时](docs/installation/faq.md#connection)                     |
| Windows 冷安装时浏览器下载截断    | [使用已有 Chrome](docs/installation/faq.md#windows-browser-download-recovery) |
| MCP 未连接，或 AI 调不到工具      | [配置、作用域、工具列表与客户端日志](docs/installation/faq.md#connection)     |
| 工具调用成功，浏览器却没打开      | [用实际返回的 URL 手动打开预览](docs/installation/faq.md#preview)             |
| PDF 导出失败                      | [Chromium、CJK 字体和 HTML 备选](docs/installation/faq.md#browser)            |
| 安装了 Skill 但无法预览           | [注册 MCP 并确认工具可见](docs/installation/README.md)                        |

## ✨ 功能特性

- 🔄 **实时刷新** - 内容一改，已打开的标签页就自己刷新
- 📐 **A4 版式** - 简历在浏览器和 PDF 里都是真实的 A4 页面
- 📤 **两种导出格式** - 导出 PDF，或导出成独立 HTML 文档
- 🧩 **结构化内容模型** - 你没写的板块会直接从页面上消失
- 🔤 **始终是纯文本** - 内容被转义，里面的 HTML 标签和脚本永远不会被解释
- 🗂️ **多份简历** - 每份简历一个 `resume_id`，各有各的标签页和 slug
- 💾 **持久化的工作文件** - 简历存放在 `~/.config/resume-preview/resumes`
- 🖥️ **独立简历库** - `resume-preview --serve` 打开浏览器简历库，列出所有已存简历，支持搜索和删除
- 🌍 **两套彼此独立的语言** - 页面框架跟随浏览器语言；简历自身的语言按份设置，决定分节标题和导出的文档
- 🔎 **审阅工具** - 在预览页里缩放、平移、导出，附带连接状态指示和"最后更新"时间戳
- 🤖 **内置技能** - 插件自带 `resume` 技能，包含内容模型和措辞建议

## 工具与内容模型

- `resume_preview` 创建或更新预览。更新时复用同一个 `resume_id`，提交完整内容。
- `resume_export` 将同一份简历保存为 PDF 或独立 HTML。

详见[工具参数与 API 参考](https://github.com/studyllm/resume-preview/blob/main/docs/api-list.md)。

<details>
<summary>内容 JSON 示例与分节顺序</summary>

### 内容模型

简历是一个 JSON 对象。请提供 `basics.name` 作为显示姓名，未填写的板块会从页面省略：

```json
{
  "basics": {
    "name": "张小明",
    "title": "高级后端工程师",
    "email": "zhang@example.com",
    "phone": "138-0000-0000",
    "location": "上海",
    "links": [{ "label": "GitHub", "url": "https://github.com/example" }]
  },
  "summary": "六年后端经验，专注于高并发服务与数据管道建设。",
  "experience": [
    {
      "company": "某某科技有限公司",
      "title": "高级后端工程师",
      "start": "2023.07",
      "end": "至今",
      "location": "上海",
      "highlights": [
        "主导订单系统重构，接口 P99 延迟从 800ms 降到 180ms",
        "搭建单元化发布流程，回滚时间从 20 分钟缩短到 2 分钟"
      ]
    }
  ],
  "projects": [
    {
      "name": "实时数据平台",
      "role": "技术负责人",
      "period": "2024.01 - 2024.09",
      "highlights": ["设计流式 ETL 链路，支撑日均 20 亿条事件"]
    }
  ],
  "education": [
    {
      "school": "某某大学",
      "degree": "计算机科学与技术 学士",
      "period": "2016.09 - 2020.06",
      "highlights": ["GPA 3.7 / 4.0"]
    }
  ],
  "skills": [
    { "category": "后端", "items": ["Go", "Java", "PostgreSQL", "Kafka"] },
    { "category": "基础设施", "items": ["Kubernetes", "Terraform"] }
  ],
  "extras": [{ "label": "证书", "items": ["PMP"] }]
}
```

`content` 参数既可以直接接受这个对象，也可以接受装着同样对象的 JSON 字符串。
`start` 和 `end` 是自由格式的字符串（`"2023.07"`、`"至今"`），页面用一个短横线把它们连起来。

### 分节顺序与标题

分节的顺序是固定的：

> 自我评价 → 工作经历 → 项目经历 → 教育经历 → 专业技能 → 其他

内容里没有的板块会从页面上省略 —— 绝不会渲染出一个空板块。

标题跟随简历自身的 `locale`，而不是浏览器的：`zh-CN` 就是上面这些标题，`en` 则是 Summary → Experience → Projects → Education → Skills → Extras。导出的文档始终是你设定的那个语言，与谁打开它无关。

</details>

## 🎯 实时刷新

1. **首次渲染：** 打开 `resume_preview` 实际返回的 URL，确认浏览器显示简历。
2. **做出修改：** AI 客户端更新内容，并用同一个 `resume_id` 调用 `resume_preview`
3. **自动刷新：** 浏览器通过 WebSocket 感知变化并重新加载
4. **状态指示：** 绿点 = 已连接，红点 = 正在重连

实时服务使用 3737-3747 端口，并自动挑一个可用端口。页面工具栏上还提供缩放、平移，以及直接下载 PDF / HTML 的按钮。

> 服务只绑定 `127.0.0.1`，且**没有任何鉴权**。简历含个人信息，绝不要把端口暴露到局域网或公网。

## 🖥️ 独立服务模式

用 `--serve` 参数可以不起 AI agent，只启动预览服务：

```bash
resume-preview --serve
```

它会在浏览器里打开简历库，列出此前渲染过的所有简历。简历库会显示每份简历的最后更新时间和文件大小，可以**按 ID 搜索**，也能**删除**不再需要的。

## 🛠️ 开发

<details>
<summary>从源码接入 MCP</summary>

在系统终端执行：

```sh
git clone https://github.com/studyllm/resume-preview.git
cd resume-preview
npm install
npm run build
```

在客户端配置中使用本机 `node` 和 `build/index.js` 的绝对路径。使用 JSON 的客户端可参考仓库的 [`.mcp.json`](https://github.com/studyllm/resume-preview/blob/main/.mcp.json)，Codex 使用 [TOML](docs/installation/codex.md)。如需全局命令，在构建后运行 `npm install -g .`。

</details>

```bash
# 安装依赖
npm install

# 构建项目
npm run build

# 运行测试
npm test

# 开发监听模式
npm run dev

# 直接启动 MCP 服务
npm start
```

## ❓ 常见问题

**简历存放在哪里？** 在 `~/.config/resume-preview/resumes/<slug>/` 下 —— 目录名是由 `resume_id` 推导出的 slug，所以像 `小王的简历` 这样的中文 ID 会变成类似 `r-3f9a2b` 的东西。

**支持哪些语言？** 两种，而且彼此独立。**页面框架** —— 简历库、工具栏、对话框 —— 跟随请求：`?lang=en` 优先，其次浏览器的 `Accept-Language`，最后 `zh-CN`。**简历本身** —— 分节标题和导出的文档 —— 跟随你传给 `resume_preview` 的 `locale`，它与简历一起存储，默认 `zh-CN`。导出语言永远不依赖浏览器，所以同一份简历每次导出都一样。

**内容支持 HTML 吗？** 不支持，而且是刻意的。每个值都会被转义后按文本打印。写纯文本就好；内容里的标记会原样显示 —— 这是本产品最大的 XSS 面，它会一直关着。

**还有别的模板或主题吗？** 目前没有 —— `default` 是唯一实现的模板，也是唯一实现的主题。两者都是 `src/constants.ts` 里的白名单（`RESUME_TEMPLATES` / `RESUME_THEMES`），所以新增一个只需要扩展这两个列表并加上对应的资源文件。

## 架构

![架构图：分层模块与调用关系](assets/architecture.readme.svg)

两条链路共用同一套代码路径：

- **预览** — `resume_preview` → 逐层处理 → 渲染结果落进 `resumes/` → `live-server.ts` 监听到变化，用 WebSocket 推 `reload`
- **导出** — `resume_export` → 走同一套渲染 → 落盘到 `save_path`

模块与接口清单见 [`docs/api-list.md`](https://github.com/studyllm/resume-preview/blob/main/docs/api-list.md)。

## 🤝 参与贡献

欢迎贡献！请尽管提交 Pull Request。

## 🔗 相关链接

- [GitHub 仓库](https://github.com/studyllm/resume-preview)
- [npm 包](https://www.npmjs.com/package/@studyllm/resume-preview)
- [Claude Code 文档](https://docs.claude.com/claude-code)
- [MIT 许可证](LICENSE)

## 上游项目

本仓库从 `claude-mermaid` 改名而来，现在只专注简历。上游项目（`claude-mermaid`）在 [Fronteir AI](https://fronteir.ai/mcp/veelenga-claude-mermaid) 上有托管部署。本仓库是改名后的 fork，不在它的服务范围内。
