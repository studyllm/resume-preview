# Resume Preview MCP Server

**简体中文** | [English](README.en.md)

[![M8ven Score](https://m8ven.ai/badge/mcp/studyllm-resume-preview-g3yi8f?v=f98581f2db9075310b583086b7a61663)](https://m8ven.ai/mcp/studyllm-resume-preview-g3yi8f?s=readme)

用 AI 写简历时，浏览器会实时显示修改后的 A4 排版，定稿后可导出 PDF 或独立 HTML。

[快速开始](#快速开始) · [客户端安装指南](docs/installation/README.md) · [兼容表](docs/installation/compatibility.md)

![真实浏览器画面：同一份虚构简历的自我评价在 MCP 更新后自动刷新](assets/readme-live-reload.gif)

[观看 24 秒完整工具链演示](docs/media/first-experience.mp4)

## 快速开始

### 1. 检查环境

安装 **Node.js 22.13.0 或更高版本**。在系统终端检查 Node 和 npm：

```sh
node -v
npm -v
```

若 Windows PowerShell 拒绝执行 npm 脚本，用 `npm.cmd -v`。首次运行可能下载 Puppeteer 浏览器。若安装停在下载阶段，见 [安装与 PDF 排查](docs/installation/faq.md#browser)。

### 2. 选择一种接入方式

| 客户端          | 安装和配置                                                                                                                                                                                   |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Claude Code     | 推荐 [插件安装](docs/installation/claude-code.md#plugin)，自带简历 Skill。已有手动注册时，先选定要保留的接入方式。只需要工具时，选择 [MCP-only](docs/installation/claude-code.md#mcp-only)。 |
| Cursor          | [配置项目级或全局 `mcp.json`](docs/installation/cursor.md)。                                                                                                                                 |
| Codex CLI       | [用 `codex mcp add` 注册，或编辑 TOML](docs/installation/codex.md)。                                                                                                                         |
| 其他 MCP 客户端 | [按客户端要求配置本地 stdio 命令](docs/installation/stdio.md)。                                                                                                                              |

如果接入方式使用 `npx`（Claude Code 插件也使用它），无需先全局安装包。客户端首次启动 MCP 时，`npx` 会按需从 npm 下载 3.2.2 到缓存并运行。首次下载需要能访问 npm registry。

也可以先在终端运行 `npx -y @studyllm/resume-preview@3.2.2 --version`。它会按需下载并检查版本，随后退出。重开客户端会话后，再检查 MCP 工具是否可用。如果配置直接运行 `resume-preview` 或指向全局安装的包入口，请先完成[全局安装](docs/installation/stdio.md#global-install)。

### 3. 验证并打开第一份简历

按客户端指南检查 `resume_preview` 和 `resume_export` 是否可用。只在列表中看到服务名，表示配置已被识别；成功调用 `resume_preview` 并打开它返回的 URL 后，才能确认预览可用。

复制[第一份虚构简历提示词](docs/installation/README.md#first-preview)。如果客户端启动失败、加载不出页面或版本与预期不同，查看[安装与连接 FAQ](docs/installation/faq.md)。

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

## 架构

![架构图：分层模块与调用关系](assets/architecture.readme.svg)

两条链路共用同一套代码路径：

- **预览** — `resume_preview` → 逐层处理 → 渲染结果落进 `resumes/` → `live-server.ts` 监听到变化，用 WebSocket 推 `reload`
- **导出** — `resume_export` → 走同一套渲染 → 落盘到 `save_path`

模块与接口清单见 [`docs/api-list.md`](https://github.com/studyllm/resume-preview/blob/main/docs/api-list.md)。

## 💡 使用

直接开口要简历就行。装成插件后，内置的 `resume` 技能会把内容模型、"预览—迭代—导出"的工作流，以及该避开的坑都告诉 AI 客户端。

[复制三步体验提示词](docs/installation/README.md#first-preview)，创建、修改并导出一份虚构简历。也可[从已有简历导入](docs/installation/README.md#import-an-existing-resume)。

每次修改都用同一个 `resume_id` 提交完整内容。保持预览标签页连接，即可在原标签页看到更新。不同简历使用不同 ID。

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

## 📝 故障排查

遇到 npm 安装、MCP 连接、预览或 PDF 导出问题，请查看[安装与连接 FAQ](docs/installation/faq.md)。

## 🤝 参与贡献

欢迎贡献！请尽管提交 Pull Request。

## 🔗 相关链接

- [GitHub 仓库](https://github.com/studyllm/resume-preview)
- [npm 包](https://www.npmjs.com/package/@studyllm/resume-preview)
- [Claude Code 文档](https://docs.claude.com/claude-code)
- [MIT 许可证](LICENSE)

## 上游项目

本仓库从 `claude-mermaid` 改名而来，现在只专注简历。上游项目（`claude-mermaid`）在 [Fronteir AI](https://fronteir.ai/mcp/veelenga-claude-mermaid) 上有托管部署。本仓库是改名后的 fork，不在它的服务范围内。
