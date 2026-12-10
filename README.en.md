# Resume Preview MCP Server

[简体中文](README.md) | **English**

[![M8ven Score](https://m8ven.ai/badge/mcp/studyllm-resume-preview-g3yi8f?v=f98581f2db9075310b583086b7a61663)](https://m8ven.ai/mcp/studyllm-resume-preview-g3yi8f?s=readme)

Write your resume with AI, see each edit in a live A4 browser preview, and export the final version as PDF or standalone HTML.

[Quick Start](#quick-start) · [First Run](#first-run) · [Troubleshooting](#quick-troubleshooting)

![Live browser capture: the summary of a fictional resume refreshes after an MCP update](assets/readme-live-reload.gif)

[Watch the 24-second MCP workflow](docs/media/first-experience.mp4)

## Quick Start

> **The main path has 3 steps: ① check your environment → ② install once for your client → ③ reopen the session and verify.**
> Client commands, config files, and troubleshooting live in the [setup guides](docs/installation/README.md); this page keeps only the main path.

### Step 1 · Confirm your Node.js version

Run the commands below in a terminal and confirm Node.js is **22.13.0 or later** and that npm and npx work.

```sh
node -v
npm -v
npx --version
```

If PowerShell blocks the scripts, use `npm.cmd -v` and `npx.cmd --version`. [Environment help](docs/installation/faq.md#node-and-path)

- **PDF export** needs Chromium, which the first install may download. Chinese PDFs also need CJK fonts. [Browser and PDF help](docs/installation/faq.md#browser)
- **Cost and privacy**. MCP is free, needs no account or API key, and renders and stores resumes locally. Your AI client may charge for usage and send chats or files to a model provider under its own policy.

### Step 2 · Install once for your client

Open the guide for your client in the table below and run its installation or registration command once. Routes that use `npx` fetch the pinned version `@studyllm/resume-preview@3.2.2` as needed, so a global install is usually not required.

| Client                                            | Guide                                                         | How far it is verified                                                                                |
| ------------------------------------------------- | ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Claude Code (recommended, plugin ships the Skill) | [Plugin or MCP only](docs/installation/claude-code.md)        | Windows plugin registration and MCP-only connection verified. First call in a session pending         |
| Cursor                                            | [Project or global JSON](docs/installation/cursor.md)         | Windows project configuration, connection, and tool listing verified. First call in a session pending |
| Codex CLI                                         | [CLI or TOML](docs/installation/codex.md)                     | Windows configuration and App Server tool listing verified. First call in a session pending           |
| Gemini CLI                                        | [Project or user JSON](docs/installation/gemini-cli.md)       | Protocol-compatible in principle. Untested with this project                                          |
| OpenCode                                          | [Local MCP config for v1 / v2](docs/installation/opencode.md) | Protocol-compatible in principle. Untested with this project                                          |
| Other local clients                               | [Generic stdio](docs/installation/stdio.md)                   | Requires local stdio and a client-specific check                                                      |

Claude Code users can enter these two commands **inside the Claude Code session**; the plugin brings both the MCP server and the resume Skill:

```text
/plugin marketplace add studyllm/resume-preview
/plugin install resume-preview@resume-preview
```

MCP supplies the preview and export tools, while the Skill only guides how the AI writes and calls them — if you only need preview and export, MCP alone is enough. For MCP / Skill combinations, global installation, or Windows absolute paths, see the [setup guides](docs/installation/README.md).

### Step 3 · Reopen the session and verify the connection

Save the config, reload or reopen your client, send one prompt that makes the AI call `resume_preview`, and open the URL the tool returns.

1. Reload or reopen your client as described in the [setup guides](docs/installation/README.md). Check `/mcp` in Claude Code or Codex CLI, or open MCP settings in Cursor.
2. Find `resume-preview` and confirm the connection and the two tools, `resume_preview` and `resume_export`. A server name in a list confirms that the config was recognized.
3. Paste the first prompt from [First Run](#first-run). The first preview is done when the URL returned by the tool shows the sample resume.

If the server does not connect, the tools are not visible, or the browser does not open, start with [Quick Troubleshooting](#quick-troubleshooting); see the [compatibility matrix](docs/installation/compatibility.md) for setup, connection, and end-to-end coverage. Remote-only MCP clients cannot connect directly to this local stdio server.

## First Run

Copy these prompts into the same AI session in order. The GIF above shows a real live update, and the 24-second video covers creation, refresh, and export.

### Prompt 1 · Have the AI create a fictional sample resume

```text
Use resume_preview to create an English Java backend engineer resume labeled “Fictional example.” Use only fictional data, with a summary, work experience, and skills. Do not ask for personal data. Generate a fresh resume_id, set locale=en, and tell me the preview URL and ID after the tool succeeds.
```

**Expected**　Open the returned URL to see the sample resume. Leave that tab open.

### Prompt 2 · Change one section and watch the original tab refresh

```text
Change the sample resume to show 8 years of experience and add a fictional microservices project. Keep everything else. Call resume_preview with the same resume_id and the complete updated resume.
```

**Expected**　The connected tab refreshes and shows 8 years of experience and the new project.

### Prompt 3 · Export a PDF and check the file

```text
Use resume_export to save this resume as a PDF. Reuse the same resume_id and choose a new .pdf path that will not overwrite anything. Tell me the path returned by the tool. If it fails, explain the error and offer standalone HTML export.
```

**Expected**　The tool returns the save path and the PDF opens from that location. If Chromium or fonts are unavailable, export HTML and print it to PDF from your browser.

Already have a resume? Use the [import prompt](docs/installation/README.md#import-an-existing-resume). Chinese prompts are in the [setup guides](docs/installation/README.md#first-preview).

## Quick Troubleshooting

| Symptom                                             | Where to check                                                                                    |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `npx` is missing or Node.js is too old              | [Node.js version, PATH, and Windows shims](docs/installation/faq.md#node-and-path)                |
| First launch times out                              | [npm downloads and startup failures](docs/installation/faq.md#connection)                         |
| Chromium download is truncated on Windows           | [Use an existing Chrome installation](docs/installation/faq.md#windows-browser-download-recovery) |
| MCP is disconnected or the AI cannot call the tools | [Config, scope, tool visibility, and client logs](docs/installation/faq.md#connection)            |
| The tool succeeds but the browser does not open     | [Open the actual URL returned by the tool](docs/installation/faq.md#preview)                      |
| PDF export fails                                    | [Chromium, CJK fonts, and the HTML fallback](docs/installation/faq.md#browser)                    |
| The Skill is installed but preview is unavailable   | [Register MCP and check tool availability](docs/installation/README.md)                           |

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

## Tools and content model

- `resume_preview` creates or updates a preview. Updates reuse the same `resume_id` and send the complete content.
- `resume_export` saves the same resume as PDF or standalone HTML.

See the [tool parameters and API reference](https://github.com/studyllm/resume-preview/blob/main/docs/api-list.md).

<details>
<summary>Content JSON example and section order</summary>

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

</details>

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

## Architecture

![Architecture diagram: the layers and how they call each other](assets/architecture.readme.svg)

Both chains share the same code paths:

- **Preview** — `resume_preview` → layer by layer → the rendered result lands in `resumes/` → `live-server.ts` notices the change and pushes `reload` over the WebSocket
- **Export** — `resume_export` → the same rendering → written to `save_path`

The module and interface inventory lives in [`docs/api-list.md`](https://github.com/studyllm/resume-preview/blob/main/docs/api-list.md).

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
