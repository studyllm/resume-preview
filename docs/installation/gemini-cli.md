# Gemini CLI

此配置按 [Gemini CLI 官方文档](https://geminicli.com/docs/tools/mcp-server/)编写，实际会话调用待测。

This configuration follows the official guide. A live Gemini CLI session is still untested.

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

将对应系统的示例合并到项目的 `.gemini/settings.json` 或用户的 `~/.gemini/settings.json`。已有 `mcpServers` 时，只添加或修改下面的 `resume-preview` 条目。

Merge the example for your OS into the project's `.gemini/settings.json` or the user's `~/.gemini/settings.json`. If `mcpServers` already exists, add or edit only the `resume-preview` entry.

### macOS / Linux

```json
{
  "mcpServers": {
    "resume-preview": {
      "command": "npx",
      "args": ["-y", "@studyllm/resume-preview@3.2.2"]
    }
  }
}
```

### Windows

```json
{
  "mcpServers": {
    "resume-preview": {
      "command": "cmd.exe",
      "args": ["/d", "/c", "npx", "-y", "@studyllm/resume-preview@3.2.2"]
    }
  }
}
```

## Verify

重开 Gemini CLI 会话并运行 `/mcp`。确认 `resume-preview` 已连接，且列出 `resume_preview` 和 `resume_export`。发送[首次体验提示词](README.md#first-preview)，打开工具返回的 URL。页面显示虚构简历后，首次预览才算完成。连接失败见 [FAQ](faq.md#connection)。

Reopen Gemini CLI and run `/mcp`. Confirm the server is connected and both tools are listed. Send the [first-run prompt](README.md#first-preview) and open the URL returned by the tool. The preview is verified when the sample appears. See the [FAQ](faq.md#connection) if the connection fails.
