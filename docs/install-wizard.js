(() => {
  const wizard = document.querySelector("#install-wizard");
  const isChinese = document.documentElement.lang === "zh-CN";
  const translated = (zh, en) => (isChinese ? zh : en);
  const packageSpec = "@studyllm/resume-preview@3.2.2";
  const guides = "https://github.com/studyllm/resume-preview/blob/main/docs/installation/";

  const pluginCommands = [
    "/plugin marketplace add studyllm/resume-preview",
    "/plugin install resume-preview@resume-preview",
  ].join("\n");
  const serverJson = ({ command, args }) =>
    `{\n  "command": ${JSON.stringify(command)},\n  "args": ${JSON.stringify(args)}\n}`;
  const jsonConfig = (server) => {
    const [open, ...lines] = serverJson(server).split("\n");
    return [
      "{",
      '  "mcpServers": {',
      `    "resume-preview": ${open}`,
      ...lines.map((line) => "    " + line),
      "  }",
      "}",
    ].join("\n");
  };
  const mergeHint = (path) =>
    translated(
      `将此配置合并到 ${path} 的 mcpServers，保留已有条目。`,
      `Merge this into mcpServers in ${path}, keeping your existing entries.`
    );

  const routes = {
    plugin: {
      code: () => pluginCommands,
      hint: translated(
        "在 Claude Code 会话内依次执行这两条命令。",
        "Run these two commands in order inside Claude Code."
      ),
      verify: translated(
        "重启 Claude Code，在新会话运行 /mcp。",
        "Restart Claude Code and run /mcp in a new session."
      ),
      guide: "claude-code.md#plugin",
    },
    claude: {
      code: ({ command, args }) =>
        ["claude mcp add --transport stdio --scope user resume-preview --", command, ...args].join(
          " "
        ),
      hint: translated(
        "在系统终端运行注册命令。如果已启用插件，只保留一种接入方式。",
        "Run the registration command in a terminal. If the plugin is enabled, keep one setup route."
      ),
      verify: translated(
        "重开 Claude Code 会话并运行 /mcp。",
        "Open a new Claude Code session and run /mcp."
      ),
      guide: "claude-code.md#mcp-only",
    },
    cursor: {
      code: jsonConfig,
      hint: mergeHint(".cursor/mcp.json"),
      verify: translated(
        "重开 Cursor 工作区，在 Customize → MCPs 中确认此服务已启用并连接。",
        "Reopen the Cursor workspace. In Customize → MCPs, check that the server is enabled and connected."
      ),
      guide: "cursor.md",
    },
    codex: {
      code: ({ command, args }) =>
        `[mcp_servers.resume-preview]\ncommand = ${JSON.stringify(command)}\nargs = ${JSON.stringify(args)}`,
      hint: translated(
        "将此 TOML 配置加入 ~/.codex/config.toml。如果已有同名配置，请编辑该段。",
        "Add this TOML to ~/.codex/config.toml. If the section already exists, edit that section."
      ),
      verify: translated(
        "重开 Codex CLI 会话并运行 /mcp。",
        "Open a new Codex CLI session and run /mcp."
      ),
      guide: "codex.md",
    },
    gemini: {
      code: jsonConfig,
      hint: mergeHint(".gemini/settings.json"),
      verify: translated(
        "重开 Gemini CLI 会话并运行 /mcp。",
        "Open a new Gemini CLI session and run /mcp."
      ),
      guide: "gemini-cli.md",
    },
    stdio: {
      code: serverJson,
      hint: translated(
        "在客户端创建名为 resume-preview 的本地 stdio 服务，按客户端格式填写以下命令和参数。",
        "Create a local stdio server named resume-preview. Use the command and arguments below in your client's configuration format."
      ),
      verify: translated(
        "按客户端说明重载配置或重开会话，然后检查 MCP 服务列表。",
        "Reload the configuration or reopen the session, then check your client's MCP server list."
      ),
      guide: "stdio.md",
    },
  };

  function setCopyBlock(id, value) {
    const block = wizard.querySelector(id);
    block.querySelector("pre").textContent = value;
    block.dataset.copy = value;
  }

  function renderRoute() {
    const client = wizard.querySelector('[name="install-client"]:checked').value;
    const windows = wizard.querySelector('[name="install-os"]:checked').value === "win";
    const route = routes[client];
    const server = windows
      ? { command: "cmd.exe", args: ["/d", "/c", "npx", "-y", packageSpec] }
      : { command: "npx", args: ["-y", packageSpec] };

    setCopyBlock("#wizard-config", route.code(server));
    wizard.querySelector("#wizard-config-hint").textContent = route.hint;
    wizard.querySelector("#wizard-verify").textContent = route.verify;
    wizard.querySelector("#wizard-guide").href = new URL(route.guide, guides).href;
    wizard.querySelector("#wizard-windows-help").hidden = !windows || client === "plugin";
  }

  setCopyBlock(
    "#wizard-prompt",
    translated(
      "用 resume_preview 和新的 resume_id 创建一份标注「虚构示例」的 Java 后端简历，设置 locale=zh-CN。成功后发我工具返回的预览链接，失败时告诉我原因。",
      "Use resume_preview and a fresh resume_id to create a Java backend resume labeled “Fictional example.” Set locale=en. Give me the preview URL returned by the tool or report the error."
    )
  );
  wizard.addEventListener("change", renderRoute);
  renderRoute();
  wizard.hidden = false;
})();
