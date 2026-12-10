# 安装指南 / Setup guides

使用本机 **Node.js 22.13.0+** 和 npm。选择一条接入路径，并在客户端实际调用工具。安装验证覆盖见[兼容表](compatibility.md)。

Use local **Node.js 22.13.0+** and npm. Choose one route and invoke a tool from the client. See the [compatibility matrix](compatibility.md) for verification coverage.

## 主路径：3 步 / Main path: 3 steps

1. **查环境** —— 在终端运行 `node -v`、`npm -v`、`npx --version`，确认 Node.js ≥ 22.13.0。
   Check the environment: run `node -v`, `npm -v`, and `npx --version` and confirm Node.js 22.13.0 or later.
2. **按客户端装一次** —— 打开下表里对应的那份指南，复制其中的安装或注册命令执行一次。使用 `npx` 的路线按需下载固定版本 `@studyllm/resume-preview@3.2.2`，通常无需提前全局安装。
   Install once for your client: open that client's guide below and run its install or registration command once. `npx` routes fetch the pinned version as needed, so a global install is usually unnecessary.
3. **重开会话并验证** —— 重载或重开客户端，确认能看到 `resume_preview` 和 `resume_export`，再运行下面的[首次预览](#first-preview)。看到工具实际返回的 URL 里显示虚构简历，才算完成。
   Reopen and verify: reload the client, confirm `resume_preview` and `resume_export` are visible, then run the [first preview](#first-preview) below. It is done when the tool's returned URL shows the fictional resume.

| 客户端 / Client                      | 安装路径 / Setup                                        |
| ------------------------------------ | ------------------------------------------------------- |
| Claude Code                          | [插件或 MCP-only / Plugin or MCP-only](claude-code.md)  |
| Cursor                               | [项目级或全局 JSON / Project or global JSON](cursor.md) |
| Codex CLI                            | [注册命令或 TOML / CLI registration or TOML](codex.md)  |
| Gemini CLI                           | [项目或用户 JSON / Project or user JSON](gemini-cli.md) |
| OpenCode                             | [v1 / v2 本地 MCP / Local MCP](opencode.md)             |
| 其他本地客户端 / Other local clients | [通用 stdio / Generic stdio](stdio.md)                  |

## MCP 与 Skill 怎么选 / Choosing between MCP and Skill

**MCP** 提供实时预览和导出工具；**Skill** 只指导 AI 怎么写、怎么调用工具。只想预览或导出，装 MCP 就够了。
**MCP** supplies the preview and export tools; the **Skill** only guides how the AI writes and calls them. MCP alone is enough for preview and export.

| 安装方式 / Setup route                  | MCP      | Skill    | 适用场景 / When to use it                                                              |
| --------------------------------------- | -------- | -------- | -------------------------------------------------------------------------------------- |
| Claude Code 插件 / Claude Code plugin   | 有 / Yes | 有 / Yes | Claude Code 用户首选，一次配置 / Recommended for Claude Code users                     |
| 单独接入 MCP / MCP only                 | 有 / Yes | 无 / No  | 只需要预览和导出 / You only need preview and export                                    |
| 单独安装 Agent Skill / Agent Skill only | 无 / No  | 有 / Yes | 写作和润色，预览、导出需另接 MCP / Writing and editing; add MCP for preview and export |
| MCP + Agent Skill                       | 有 / Yes | 有 / Yes | 客户端同时支持两种能力，分别配置 / Your client supports both                           |

配置直接运行 `resume-preview` 或指向全局安装的包入口时，先完成[全局安装](stdio.md#global-install)；Windows 上客户端不继承 PATH 或无法运行 `.cmd` 时，改用[绝对路径](stdio.md#windows-absolute-paths)。
If your config launches `resume-preview` directly or points to the globally installed package entry, [install it globally](stdio.md#global-install) first; on Windows, use [absolute paths](stdio.md#windows-absolute-paths) when the client lacks your PATH or cannot run a `.cmd` shim.

## First preview

连接后，在同一客户端会话按顺序复制三条提示词。请用虚构样例完成首次体验。若工具不可用，先查看[连接排查](faq.md#connection)。

Once connected, copy the three prompts in order into the same client session. Use fictional data for the first run. If the tools are unavailable, see [connection troubleshooting](faq.md#connection).

### 中文：创建、修改、导出

**1. 创建并打开预览**

```text
请用 resume_preview 创建并预览一份标注「虚构示例」的中文 Java 后端工程师简历。姓名用林示例，邮箱用 lin@example.com。写一段简短的自我评价、一条虚构项目经历和一组技术技能。使用本次会话新生成的唯一 resume_id 和 locale=zh-CN，不读写任何已有简历，不询问个人信息。成功后给我工具实际返回的预览 URL 和本次 ID；失败请告知原因。
```

打开返回的 URL，确认页面显示样例，再保持该标签页打开。

**2. 只修改一段，确认热更新**

```text
请只修改刚才虚构简历的自我评价，突出分布式系统设计，并保留「虚构示例」字样。复用刚才的 resume_id，把修改后的完整内容传给 resume_preview，保留其他字段和简历语言。工具返回成功后提醒我查看原标签页是否显示新内容；如果工具失败，请告知原因。
```

**3. 导出并确认文件**

```text
请用 resume_export 将刚才的虚构简历导出为 PDF。复用同一个 resume_id，选择不会覆盖已有文件的新路径，使用 format=pdf 和 .pdf 扩展名。成功后告诉我工具返回的文件路径。PDF 失败时请说明实际错误，并提供导出独立 HTML 后用浏览器打印为 PDF 的选项。
```

### English: create, revise, export

**1. Create and open the preview**

```text
Use resume_preview to create an English Java backend engineer resume labeled “Fictional example.” Use Alex Example and alex@example.com. Add a short summary, one fictional project, and a skills group. Generate a unique resume_id for this run and set locale=en. Leave all existing resumes alone and do not ask for personal data. On success, give me the URL returned by the tool and the new ID. If the call fails, tell me why.
```

Open the returned URL. Confirm it displays the sample and leave that tab open.

**2. Revise only the summary and check live reload**

```text
Revise only the summary of the fictional resume we just made to emphasize distributed systems design. Keep the “Fictional example” label. Call resume_preview with the same resume_id and the complete updated content. Preserve the language and every other field. If the tool succeeds, ask me to check the original tab for the new text. If it fails, tell me why.
```

**3. Export and check the file**

```text
Use resume_export to save the fictional resume as a PDF. Reuse the same resume_id and choose a new .pdf path that will not overwrite any file. Use format=pdf. On success, give me the path returned by the tool. If PDF export fails, report the actual error and offer standalone HTML followed by printing to PDF in a browser.
```

### Import an existing resume

如果已经有简历，可以单独使用下面的导入提示词。开始预览后，再提出具体修改或导出要求。客户端能否读取 PDF 或 Word 取决于所提供的文件工具。可以先删除不想发送给模型服务的个人信息。

```text
请只读取我这次明确指定的简历文件或粘贴的内容。若客户端无法读取这个 PDF 或 Word 文件，请让我粘贴文本。不要修改原文件，不要编造经历、业绩或数字。用新的 resume_id 创建预览副本，成功后给我工具实际返回的 URL。若要覆盖已有工作区，请先征求我的同意。
```

Use this separate prompt if you already have a resume. Once the preview is ready, ask for specific edits or an export. PDF and Word reading depend on the client's file tools. Redact any details you do not want sent to a model provider.

```text
Read only the resume file I explicitly identify or the text I paste. If the client cannot read the PDF or Word file, ask me to paste the text. Leave the source unchanged and preserve the facts. Do not invent work history, achievements, or metrics. Create a preview copy under a fresh resume_id and give me the URL returned by the tool. Ask me before overwriting an existing workspace.
```

验收时以实际页面内容及导出文件为准。 If a step fails, see the [setup FAQ](faq.md).

安装或首次体验遇到问题，可提交脱敏后的平台、客户端版本、执行命令和阻塞步骤。请移除简历正文、真实路径与凭据。 For feedback, include your OS, client version, install command, and the failing step. Remove resume data, private paths, and credentials. [反馈安装问题 / Report a setup issue](https://github.com/studyllm/resume-preview/issues)
