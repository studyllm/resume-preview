# 安装与连接 FAQ / Setup FAQ

## Node and PATH

先运行 `node -v` 和 `npm -v`，确认 Node 至少为 22.13.0。Windows PowerShell 若拦截 `.ps1`，在终端使用 `npm.cmd` 或 `npx.cmd`。可用 `where.exe node`、`where.exe resume-preview`（Windows）或 `command -v node`、`command -v resume-preview`（macOS / Linux）检查 PATH 上的命令。客户端缺少 PATH、无法运行 shim、或 npx 返回旧版本时，使用[绝对路径](stdio.md#windows-absolute-paths)，确认输出期望版本后再注册。

Check `node -v` and `npm -v`. Node must be 22.13.0 or later. If PowerShell blocks a `.ps1` shim, use `npm.cmd` or `npx.cmd` in your terminal. Use `where.exe` on Windows or `command -v` on macOS / Linux to check which executable is on PATH. If the client lacks PATH, cannot run the shim, or npx returns an old version, use [absolute paths](stdio.md#windows-absolute-paths) and check the version before registering.

## Connection

- **找不到服务 / Missing server.** 确认作用域和配置文件，检查 JSON/TOML 语法后重开会话。Claude Code 选择插件或手动配置之一。已经看到条目但仍未连接时，检查客户端日志和实际 executable / args。 Confirm the scope and config file, check its syntax, and reopen the session. In Claude Code, keep either the plugin or the manual entry. If the entry is present but disconnected, inspect the client's logs and verify the executable and arguments.
- **显示已配置但工具不可用 / Configured, no tools.** Codex `mcp list` 只列配置。Claude Code 的 `mcp list` 还执行健康检查。仍需在实际会话核对工具并运行[首次预览](README.md#first-preview)。 Codex `mcp list` lists configuration. Claude Code's command also checks health. Confirm the tools in the actual session and run the [first preview](README.md#first-preview).
- **启动连不上或超时 / Startup failure or timeout.** 首次 npx 可能安装依赖和下载浏览器。先在系统终端运行[版本检查](stdio.md#launch)。安装已完成但仍异常时，检查客户端是否信任项目、启动程序是否在 PATH，以及是否误把 JSON、TOML 或斜杠命令粘到终端。 The first npx run can install dependencies and download browsers. First run the [version check](stdio.md#launch) in a terminal. If startup still fails, verify project trust, the client's PATH, and whether each command or config snippet was entered in the right place.

## Preview

使用工具实际返回的 URL，端口为 3737–3747 中当前实例的监听端口。在运行 MCP 的同一台机器上打开。工具成功但未打开窗口时，手动打开该链接。连接状态掉线时先刷新页面，再在同一会话使用同一 ID 更新一次。若仍失败，检查客户端日志及端口占用。

Use the URL returned by the tool. Its port is the listening port for the current instance in the 3737–3747 range. Open it from the machine running MCP. If no browser window opens, open the link manually. If live reload is disconnected, refresh the page and try one update with the same ID in the same session. Check client logs and port availability if it still fails.

## Browser

- **安装停在 Chromium 下载 / Browser download stalls.** npm registry 和浏览器归档来源不同。检查安装日志最后一步，确认当前网络允许访问两者，或换到可访问的网络重试。若已经有可用的兼容 Chrome，可参照 Puppeteer 文档，以 `PUPPETEER_EXECUTABLE_PATH` 指定路径。安装时显式设置 `PUPPETEER_SKIP_DOWNLOAD=true` 可跳过自动下载，且需在 MCP 服务启动环境提供该浏览器路径才能验证 PDF。 npm and browser downloads use separate hosts. Check the final install log step and retry on a network that can reach both. With an existing compatible Chrome, you can explicitly set `PUPPETEER_SKIP_DOWNLOAD=true` during installation and set `PUPPETEER_EXECUTABLE_PATH` in the MCP process environment for PDF.
- **`Cannot find package 'puppeteer'`.** 这是 Node 找不到 npm 模块。检查是否装齐依赖、是否启动了正确的包入口。 Node cannot resolve the module. Check dependency installation and the package entry path.
- **找不到 Chrome / Chrome executable missing.** 检查 Puppeteer 的浏览器下载是否完成，以及 MCP 进程能否访问该缓存或配置的浏览器路径。 Check that Puppeteer's browser download completed and that the MCP process can access its cache or the configured executable.
- **Chrome 已找到但无法启动 / Chrome found but fails to launch.** 在运行 MCP 的系统账户和环境下检查该浏览器能否启动。反馈时附上错误码和脱敏日志。 Check whether Chrome can launch under the same account and environment as the MCP server. Include the error code and redacted logs when reporting the issue.
- **缺少 CJK 字体 / Missing CJK fonts.** 中文 PDF 还需要运行环境中有可用的 CJK 字体。若 PDF 暂时不可用，可用 `resume_export` 选择 `format: "html"` 和 `.html` 文件名，再用浏览器打印保存 PDF。 Chinese PDF output also needs CJK fonts. If PDF is unavailable, export with `format: "html"` and an `.html` filename, then print to PDF in a browser.

[Puppeteer configuration](https://pptr.dev/guides/configuration) · [安装指南 / Setup guides](README.md)

## Windows browser download recovery

如果安装日志出现浏览器归档下载截断，即使 npm 退出码为 0，也应再验证一次 PDF。可以在能访问浏览器归档的网络上重试。已有可运行的 Chrome 时，可跳过 Puppeteer 自动下载。

If the log reports a truncated browser archive, verify PDF export even if npm exits successfully. Retry on a network that can reach the archive host, or skip the automatic download and use a working Chrome.

1. 在用于安装的 PowerShell 中设置 `$env:PUPPETEER_SKIP_DOWNLOAD = 'true'`，再执行 [stdio 指南的全局安装命令](stdio.md#global-install)。按[绝对路径步骤](stdio.md#windows-absolute-paths)确认包入口版本。

   In the PowerShell session used for installation, set `$env:PUPPETEER_SKIP_DOWNLOAD = 'true'`, then follow the [global install](stdio.md#global-install) and [absolute-path version check](stdio.md#windows-absolute-paths).

2. 在 MCP 服务器的启动环境设置 `PUPPETEER_EXECUTABLE_PATH` 为可用的 `chrome.exe` 完整路径，例如 `C:/Program Files/Google/Chrome/Application/chrome.exe`。可以填写客户端支持的 MCP 环境变量字段，或从设置了该变量的终端重新启动客户端。

   Set `PUPPETEER_EXECUTABLE_PATH` in the MCP server's launch environment to the full path of a working `chrome.exe`, for example `C:/Program Files/Google/Chrome/Application/chrome.exe`. Use the client's MCP environment settings if available, or restart the client from a terminal with that variable set.

3. 重开会话并运行[首次体验](README.md#first-preview)。先确认浏览器显示虚构简历，再打开导出的 PDF 验证结果。

   Reopen the session and run the [first-run workflow](README.md#first-preview). Check the preview in your browser, then open the exported PDF.

这条备选路径在 Windows 上用候选包及已有 Chromium 验证过。默认冷安装的浏览器下载仍待复验。

The fallback was tested on Windows with a candidate package and an existing Chromium. The default cold-install browser download still needs a successful rerun.
