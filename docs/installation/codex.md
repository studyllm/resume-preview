# Codex CLI

需要本机 Codex CLI、Node.js 22.13.0+ 和 npm。Codex 的用户配置使用 `~/.codex/config.toml`，可信项目也可以使用 `.codex/config.toml`。选择 CLI 注册或手动编辑对应的 TOML 文件。

You need the local Codex CLI, Node.js 22.13.0+, and npm. Codex uses `~/.codex/config.toml` for user config and can read `.codex/config.toml` in a trusted project. Choose CLI registration or edit the applicable TOML file.

## Register

在系统终端运行。 `--` 后面的内容是服务器命令和参数。 Run in your terminal. Everything after `--` is the server command and its arguments.

```sh
codex mcp add resume-preview -- npx -y @studyllm/resume-preview@3.2.2
codex mcp list
```

等效的 TOML / Equivalent TOML:

```toml
[mcp_servers.resume-preview]
command = "npx"
args = ["-y", "@studyllm/resume-preview@3.2.2"]
```

Windows 上可在 [全局安装并解析绝对路径](stdio.md#windows-absolute-paths)后，在同一个 PowerShell 中注册。 On Windows, resolve [the absolute paths](stdio.md#windows-absolute-paths) and register from the same PowerShell session.

```powershell
codex mcp add resume-preview -- "$resumeNode" "$resumeEntry"
```

手动编辑 TOML 时，将 `command` 换成 Node 路径，`args` 换成仅含包入口路径的数组。 When editing TOML manually, set `command` to the Node path and `args` to an array containing only the entry path. Forward slashes work in Windows paths.

## Verify

`codex mcp list` 只列出已配置的服务。启动或重开 Codex 会话，在 TUI 用 `/mcp` 核对该服务及工具，再运行[首次预览](README.md#first-preview)。IDE 扩展的入口见官方文档。本项目的验证范围见[兼容表](compatibility.md)；异常见 [FAQ](faq.md)。

`codex mcp list` lists configured servers. Open a new Codex session and use `/mcp` in the TUI to check the server and tools before running the [first preview](README.md#first-preview). For the IDE extension, follow the official guide. See the [matrix](compatibility.md) for verification scope and the [FAQ](faq.md) for failures.

[OpenAI Codex MCP documentation](https://developers.openai.com/codex/mcp)
