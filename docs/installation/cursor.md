# Cursor

需要本机 Cursor IDE、Node.js 22.13.0+ 和 npm。打开实际工作目录，选择项目文件 `.cursor/mcp.json` 或全局文件 `~/.cursor/mcp.json`（Windows 对应用户主目录下的 `.cursor\mcp.json`）。保留已有服务，将此条目合并到 `mcpServers`。

You need the local Cursor IDE, Node.js 22.13.0+, and npm. Open the project folder and choose its `.cursor/mcp.json` or your global `~/.cursor/mcp.json`. Merge this entry into `mcpServers`, keeping existing entries.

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

Windows 上可使用[全局安装和绝对路径](stdio.md#windows-absolute-paths)。把 `command` 换成 Node 路径，`args` 换成仅含包入口路径的数组，每段路径是一个 JSON 字符串。

On Windows, you can use [a global install and absolute paths](stdio.md#windows-absolute-paths). Replace `command` with the Node path and `args` with the entry path as the sole item.

## Verify

打开 Cursor Settings → Open Customize → MCPs（旧版本菜单名可能不同）。选择该服务，确认正确的配置来源已启用，Local 显示 Connected 并列出两个工具。保存后若列表未更新，可重开工作目录或重启 Cursor。接着运行[首次预览](README.md#first-preview)。验证范围见[兼容表](compatibility.md)，连接异常见 [FAQ](faq.md)。

Open Cursor Settings → Open Customize → MCPs (older versions may use different labels). Enable the correct config source and check that Local shows Connected and lists both tools. If saving does not refresh the list, reopen the project or restart Cursor. Run the [first preview](README.md#first-preview). See the [matrix](compatibility.md) for coverage and the [FAQ](faq.md) for failures.

[Cursor MCP documentation](https://cursor.com/docs/mcp)
