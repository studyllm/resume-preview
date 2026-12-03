# OpenCode

OpenCode v2 与 v1 的 MCP 配置层级不同。先运行 `opencode --version` 确认版本。以下示例按[官方 MCP 文档](https://opencode.ai/docs/mcp-servers/)及[迁移指南](https://opencode.ai/docs/migrate-v1/)编写，实际会话调用待测。

OpenCode v2 and v1 use different MCP config structures. Run `opencode --version` to check your version first. The examples follow the official MCP and migration guides. A live OpenCode session is still untested.

## Environment

需要本机客户端、Node.js 22.13.0+、npm 和 npx。在系统终端检查：

You need the local client, Node.js 22.13.0+, npm, and npx. Check them in your terminal:

```sh
node -v
npm -v
npx --version
```

Windows PowerShell 若拦截脚本，使用 `npm.cmd -v` 和 `npx.cmd --version`。使用 npx 时，首次启动会按需下载固定版本。

If PowerShell blocks the shims, use `npm.cmd -v` and `npx.cmd --version`. The first npx launch fetches the pinned version if needed.

## Configure

将示例合并到项目根目录的 `opencode.json` 或已有的 `opencode.jsonc`。保留其他配置和已有服务。

Merge the example into the project root's `opencode.json` or its existing `opencode.jsonc`. Keep the rest of the config and any existing servers.

### V2 · macOS / Linux

```json
{
  "mcp": {
    "servers": {
      "resume-preview": {
        "type": "local",
        "command": ["npx", "-y", "@studyllm/resume-preview@3.2.2"]
      }
    }
  }
}
```

### V2 · Windows

```json
{
  "mcp": {
    "servers": {
      "resume-preview": {
        "type": "local",
        "command": ["cmd.exe", "/d", "/c", "npx", "-y", "@studyllm/resume-preview@3.2.2"]
      }
    }
  }
}
```

### V1

v1 直接把服务放在 `mcp` 下，无需 `servers` 层。下例适用于 macOS 和 Linux。Windows 复制上一个示例中的 `command` 数组到同一位置。

V1 places the server directly under `mcp`. The example below is for macOS and Linux. On Windows, copy the `command` array from the preceding example into the same field.

```json
{
  "mcp": {
    "resume-preview": {
      "type": "local",
      "command": ["npx", "-y", "@studyllm/resume-preview@3.2.2"]
    }
  }
}
```

## Verify

重新打开项目并运行 `opencode mcp list` 检查连接。在 OpenCode v2 会话中也可用 `/mcps` 查看。发送[首次体验提示词](README.md#first-preview)，确认会话能调用 `resume_preview`。打开实际返回的 URL，确认页面显示虚构简历。连接失败见 [FAQ](faq.md#connection)。

Reopen the project and run `opencode mcp list` to check the connection. In a v2 session, you can also use `/mcps`. Send the [first-run prompt](README.md#first-preview) and verify the session calls `resume_preview`. Open the returned URL and confirm the sample appears. See the [FAQ](faq.md#connection) if the connection fails.
