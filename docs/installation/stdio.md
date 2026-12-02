# 通用本地 stdio / Generic local stdio

需要 Node.js 22.13.0+、npm，以及支持启动本地 stdio 服务的客户端。服务使用本机进程与回环地址。启动后终端可能保持等待，这是 stdio 服务的正常行为。

You need Node.js 22.13.0+, npm, and a client that can launch local stdio processes. The server runs locally and serves previews on loopback. A server that stays waiting in a terminal may simply be waiting for MCP requests.

## Launch

先在系统终端检查版本。仅检查版本的命令会退出。 On Windows PowerShell, use `npm.cmd` and `npx.cmd` if the PowerShell shims are blocked.

```sh
node -v
npm -v
npx -y @studyllm/resume-preview@3.2.2 --version
```

在支持直接运行 npx 的客户端中使用以下 argv。删掉 `--version` 才会默认进入 stdio。将字段放入客户端自己的配置格式。

For a client that can launch npx directly, use the following executable and arguments in its native format. Omit `--version` for stdio mode.

```text
command: npx
args: ["-y", "@studyllm/resume-preview@3.2.2"]
```

### Global install

已有全局安装可以继续用。终端安装与版本检查如下。默认冷安装及不同平台的验证范围见[兼容表](compatibility.md)。

You can keep an existing global installation. To install and check the pinned version in your terminal:

```sh
npm install -g @studyllm/resume-preview@3.2.2
resume-preview --version
```

客户端能在 PATH 中启动该命令时，将 executable 设为 `resume-preview`，参数为空。Windows 上也可直接用下节的绝对路径方式。更新前先执行 `npm view @studyllm/resume-preview dist-tags`，选择明确版本，并在安装或修改配置后重新检查版本与连接。

If the client can launch the global command from PATH, use `resume-preview` with no arguments. On Windows, the absolute-path setup below avoids shim lookup. To update, check the tags with `npm view @studyllm/resume-preview dist-tags`, choose a version explicitly, and recheck the version and the connection after switching.

## Windows absolute paths

全局安装成功后，可在 PowerShell 中找出实际 Node 和包入口。绝对路径可用于客户端不继承 PATH、无法运行 `.cmd`，或 npx 解析到了旧版本的场景。

After a successful global installation, resolve both paths in PowerShell. This route also applies when the client lacks your PATH, cannot launch a `.cmd` shim, or npx resolves an old version.

```powershell
$resumeNode = (Get-Command node.exe).Source
$resumeEntry = Join-Path (npm.cmd root -g) '@studyllm/resume-preview/build/index.js'
& $resumeNode $resumeEntry --version
```

将 `$resumeNode` 的值作为 command，`$resumeEntry` 的值作为唯一参数。带空格的路径仍是一个参数。写入 JSON 时可使用正斜杠，如 `C:/Program Files/nodejs/node.exe`。 Use the value of `$resumeNode` as the command and the value of `$resumeEntry` as its sole argument. A path with spaces is still one argument. In JSON, forward slashes avoid backslash escaping.

## Verify

按客户端说明重新加载配置，确认工具可用并运行[首次预览](README.md#first-preview)。支持 stdio 的其他客户端只按各自文档配置，当前覆盖见[兼容表](compatibility.md)。启动失败或版本异常见 [FAQ](faq.md)。

Reload the client configuration, verify tool availability, and run the [first preview](README.md#first-preview). Consult your client's docs for its config format and the [matrix](compatibility.md) for tested combinations. See the [FAQ](faq.md) if startup fails or the version differs.
