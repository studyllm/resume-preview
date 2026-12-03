# Resume Preview MCP Server

[简体中文](README.md) | **English**

[![M8ven Score](https://m8ven.ai/badge/mcp/studyllm-resume-preview-g3yi8f?v=f98581f2db9075310b583086b7a61663)](https://m8ven.ai/mcp/studyllm-resume-preview-g3yi8f?s=readme)

Write your resume with AI, see each edit in a live A4 browser preview, and export the final version as PDF or standalone HTML.

[Quick Start](#quick-start) · [Client setup guides](docs/installation/README.md) · [Compatibility](docs/installation/compatibility.md)

![Live browser capture: the summary of a fictional resume refreshes after an MCP update](assets/readme-live-reload.gif)

[Watch the 24-second MCP workflow](docs/media/first-experience.mp4)

## Quick Start

### 1. Check your environment

Install **Node.js 22.13.0 or later**. Check Node and npm in your system terminal:

```sh
node -v
npm -v
```

If Windows PowerShell blocks the npm script, run `npm.cmd -v`. The first launch may download Puppeteer's browsers. If setup stalls during download, see the [browser and PDF troubleshooting guide](docs/installation/faq.md#browser).

### 2. Pick one setup route

| Client            | Install and configure                                                                                                                                                                                                                                   |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Claude Code       | Use the [recommended plugin](docs/installation/claude-code.md#plugin) to get the resume Skill. If you already registered the server manually, choose which route to keep. Use [MCP-only](docs/installation/claude-code.md#mcp-only) for just the tools. |
| Cursor            | [Configure project or global `mcp.json`](docs/installation/cursor.md).                                                                                                                                                                                  |
| Codex CLI         | [Register with `codex mcp add`, or edit TOML](docs/installation/codex.md).                                                                                                                                                                              |
| Other MCP clients | [Configure a local stdio process using the client's format](docs/installation/stdio.md).                                                                                                                                                                |

If your setup uses `npx` (including the Claude Code plugin), no global install is required. When your client first starts MCP, `npx` downloads version 3.2.2 from npm into its cache if needed, then runs it. The first download needs access to the npm registry.

You can run `npx -y @studyllm/resume-preview@3.2.2 --version` in a terminal first. This fetches the package if needed, prints the version, and exits. Reopen your client session to check the MCP tools. If your configuration runs `resume-preview` directly or points to the globally installed package entry, [install it globally](docs/installation/stdio.md#global-install) first.

### 3. Verify and open your first resume

Use the client guide to check for `resume_preview` and `resume_export`. Seeing the server name confirms that the configuration is recognized. Verify that `resume_preview` succeeds and that the URL it returns displays the page.

Copy the [fictional resume prompt](docs/installation/README.md#first-preview). If the server fails to start, the page stays blank, or the version differs from the one you expect, see the [setup FAQ](docs/installation/faq.md).

## ✨ Features

- 🔄 **Live Reload** - The open tab refreshes by itself every time the content changes
- 📐 **A4 Layout** - The resume is rendered as a real A4 page, in the browser and in the PDF
- 📤 **Two Export Formats** - Export to PDF or to a standalone HTML document
- 🧩 **Structured Content Model** - Sections you leave out are simply omitted from the page
- 🔤 **Plain Text, Always** - Content is escaped; HTML tags and scripts in it are never interpreted
- 🗂️ **Multiple Resumes** - One `resume_id` per resume, each with its own tab and its own slug
- 💾 **Persistent Working Files** - Resumes are stored under `~/.config/resume-preview/resumes`
- 🖥️ **Standalone Resume Library** - `resume-preview --serve` opens a browser library of every stored resume, with search and delete
- 🌍 **Two Independent Languages** - The page chrome follows the browser's language; the resume's own language is set per resume and decides the section headings and the exported document
- 🔎 **Review Tools** - Zoom, pan and export straight from the preview page, with a live connection indicator and a "last updated" stamp
- 🤖 **Built-in Skill** - The plugin ships a `resume` skill with the content model and wording guidance

## Architecture

![Architecture diagram: the layers and how they call each other](assets/architecture.readme.svg)

Both chains share the same code paths:

- **Preview** — `resume_preview` → layer by layer → the rendered result lands in `resumes/` → `live-server.ts` notices the change and pushes `reload` over the WebSocket
- **Export** — `resume_export` → the same rendering → written to `save_path`

The module and interface inventory lives in [`docs/api-list.md`](https://github.com/studyllm/resume-preview/blob/main/docs/api-list.md).

## 💡 Usage

Just ask for a resume. When installed as a plugin, the built-in `resume` skill gives your AI client the content model, the preview-iterate-export workflow, and the pitfalls worth avoiding.

[Copy the three prompts](docs/installation/README.md#first-preview) to create, revise, and export a fictional resume. You can also [start from an existing resume](docs/installation/README.md#import-an-existing-resume).

Send the complete content with the same `resume_id` for each revision. Keep the preview tab connected to see the update there. Use different IDs for separate resumes.

### Content Model

A resume is a JSON object. Include `basics.name` as the display name. Sections you leave out are omitted:

```json
{
  "basics": {
    "name": "Alex Morgan",
    "title": "Senior Backend Engineer",
    "email": "alex@example.com",
    "phone": "+1 555-0100",
    "location": "Shanghai",
    "links": [{ "label": "GitHub", "url": "https://github.com/example" }]
  },
  "summary": "Six years of backend experience, focused on high-traffic services and data pipelines.",
  "experience": [
    {
      "company": "Northwind Systems",
      "title": "Senior Backend Engineer",
      "start": "2023.07",
      "end": "Present",
      "location": "Shanghai",
      "highlights": [
        "Rebuilt the order system, cutting p99 latency from 800ms to 180ms",
        "Introduced a cell-based release process, shortening rollback from 20 minutes to 2"
      ]
    }
  ],
  "projects": [
    {
      "name": "Realtime Data Platform",
      "role": "Tech Lead",
      "period": "2024.01 - 2024.09",
      "highlights": ["Designed a streaming ETL pipeline handling 2B events per day"]
    }
  ],
  "education": [
    {
      "school": "Northwind University",
      "degree": "BSc Computer Science",
      "period": "2016.09 - 2020.06",
      "highlights": ["GPA 3.7 / 4.0"]
    }
  ],
  "skills": [
    { "category": "Backend", "items": ["Go", "Java", "PostgreSQL", "Kafka"] },
    { "category": "Infrastructure", "items": ["Kubernetes", "Terraform"] }
  ],
  "extras": [{ "label": "Certificates", "items": ["PMP"] }]
}
```

The `content` parameter accepts this object directly or as a JSON string holding the same object.
`start` and `end` are free-form strings (`"2023.07"`, `"Present"`); the page joins them with a short dash.

### Section Order and Headings

The order of the sections is fixed:

> Summary → Experience → Projects → Education → Skills → Extras

A section that is missing from the content is left out of the page — it is never rendered empty.

The headings follow the resume's own `locale`, not the browser's: `en` gives the headings above, `zh-CN` gives 自我评价 / 工作经历 / 项目经历 / 教育经历 / 专业技能 / 其他. The exported document always comes out in the language you set, no matter who opens it.

## 🎯 Live Reload

1. **First render:** open the URL returned by `resume_preview` and confirm the browser displays the resume.
2. **Make changes:** the AI client updates the content and calls `resume_preview` with the same `resume_id`
3. **Auto-refresh:** the browser notices the change over the WebSocket and reloads
4. **Status indicator:** green dot = connected, red dot = reconnecting

The live server uses ports 3737-3747 and picks an available one automatically. The page toolbar also offers zoom, pan, and a button to download the PDF or HTML directly.

> The server binds to `127.0.0.1` only and has **no authentication**. A resume holds personal data, so never expose the port to your LAN or the internet.

## 🖥️ Standalone Server

With the `--serve` flag you can start the preview server without an AI agent:

```bash
resume-preview --serve
```

It opens the resume library in your browser with every resume rendered so far. The library shows each resume's last-updated time and file size, lets you **search by id**, and lets you **delete** the ones you no longer need.

## 🛠️ Development

<details>
<summary>Connect MCP from a source checkout</summary>

Run these commands in your system terminal:

```sh
git clone https://github.com/studyllm/resume-preview.git
cd resume-preview
npm install
npm run build
```

Configure the client with your local `node` and the absolute path to `build/index.js`. For a JSON client, see the repository's [`.mcp.json`](https://github.com/studyllm/resume-preview/blob/main/.mcp.json). Codex uses [TOML](docs/installation/codex.md). For a global command, run `npm install -g .` after building.

</details>

```bash
# Install dependencies
npm install

# Build the project
npm run build

# Run the tests
npm test

# Watch mode for development
npm run dev

# Start the MCP server directly
npm start
```

## ❓ FAQ

**Where are resumes stored?** Under `~/.config/resume-preview/resumes/<slug>/` — the directory name is a slug derived from the `resume_id`, so a Chinese id such as `小王的简历` becomes something like `r-3f9a2b`.

**Which languages are supported?** Two, and they are independent of each other. The **page chrome** — the resume library, the toolbar, the dialogs — follows the request: `?lang=en` wins, then the browser's `Accept-Language`, then `zh-CN`. The **resume itself** — the section headings and the exported document — follows the `locale` you pass to `resume_preview`, which is stored with the resume and defaults to `zh-CN`. The export language never depends on the browser, so the same resume always exports the same way.

**Can the content contain HTML?** No, and deliberately so. Every value is escaped and printed as text, so markup shows up literally instead of being interpreted. Write plain text — this is the largest XSS surface of the product and it stays closed.

**Are there more templates or themes?** Not yet — `default` is the only template and the only theme implemented today. Both are whitelists in `src/constants.ts` (`RESUME_TEMPLATES` / `RESUME_THEMES`), so adding one is a matter of extending those lists and adding the matching resource.

## 📝 Troubleshooting

For npm installation, MCP connections, previews, and PDF export, see the [setup FAQ](docs/installation/faq.md).

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 🔗 Links

- [GitHub Repository](https://github.com/studyllm/resume-preview)
- [npm Package](https://www.npmjs.com/package/@studyllm/resume-preview)
- [Claude Code Documentation](https://docs.claude.com/claude-code)
- [MIT License](LICENSE)

## Upstream Project

This repository was renamed from `claude-mermaid` to `resume-preview` and now focuses on resumes
only. The upstream project (`claude-mermaid`) has a hosted deployment on
[Fronteir AI](https://fronteir.ai/mcp/veelenga-claude-mermaid). This repository is a renamed
fork and is not covered by it.
