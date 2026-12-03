# Claude Code

需要 Claude Code、Node.js 22.13.0+ 和 npm。推荐插件，它同时提供简历 Skill 和 MCP。已有手动条目时，在插件和 MCP-only 中保留一种。

You need Claude Code, Node.js 22.13.0+, and npm. The recommended plugin bundles the resume Skill and MCP server. If you previously registered the server manually, choose one route to keep.

## Plugin

在 **Claude Code 会话内**输入。安装时可选作用域，个人使用可选 User。 In the **Claude Code session**, enter the commands below. Choose User scope for a personal install.

```text
/plugin marketplace add studyllm/resume-preview
/plugin install resume-preview@resume-preview
```

按界面提示运行 `/reload-plugins`，也可启动新会话。插件通过 npx 启动其 manifest 固定的 npm 包版本。想自行指定其他包版本时，使用下面的 MCP-only 路径。更新插件时在 `/plugin` 中检查 marketplace 和插件版本。

Use `/reload-plugins` when prompted, or start a new session. The plugin uses npx to launch the package version pinned in its manifest. Use MCP-only to choose a different package version yourself. Check the marketplace and plugin version from `/plugin` when updating.

## MCP-only

在**系统终端**注册需要的作用域。以下使用 `user`（所有项目）。`local` 只作用于当前项目的个人配置，`project` 会写入可共享的 `.mcp.json`。

Register the server in a **system terminal**. The example uses `user` scope (all projects). `local` keeps it personal to the current project, and `project` writes to the shared `.mcp.json`.

```sh
claude mcp add --transport stdio --scope user resume-preview -- npx -y @studyllm/resume-preview@3.2.2
```

Windows 优先使用[绝对路径方式](stdio.md#windows-absolute-paths)。先取得两个变量，再在同一个 PowerShell 中注册。

On Windows, prefer [absolute paths](stdio.md#windows-absolute-paths). Resolve both variables there and register from the same PowerShell session.

```powershell
claude mcp add --transport stdio --scope user resume-preview -- "$resumeNode" "$resumeEntry"
```

## Verify

MCP-only 可用 `claude mcp list` 或 `claude mcp get resume-preview` 检查健康状态。在会话里打开 `/mcp`，找到手动条目或插件下的 `resume-preview`，检查连接和工具。然后运行[首次预览](README.md#first-preview)。安装、作用域冲突或连接失败见 [FAQ](faq.md)。

For MCP-only, use `claude mcp list` or `claude mcp get resume-preview` for a health check. In the session, open `/mcp`, find the manually configured server or the server under the plugin, and check its status and tools. Run the [first preview](README.md#first-preview). See the [FAQ](faq.md) for installation, scope conflicts, and connection errors.

[Claude Code 官方插件说明 / Plugin docs](https://code.claude.com/docs/en/discover-plugins) · [Claude Code MCP docs](https://code.claude.com/docs/en/mcp)
