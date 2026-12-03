# Resume Preview — Live resume previews for any MCP client

[简体中文](index.md) | **English**

resume-preview is an MCP server that renders a resume in your browser and reloads it over a WebSocket every time the content changes. One A4 page, refreshed in place while you rewrite the wording, exported to PDF or HTML when it is ready.

Free and open source · MIT license · requires an MCP client that supports local stdio.

- Website: https://studyllm.github.io/resume-preview/
- GitHub: https://github.com/studyllm/resume-preview
- npm: https://www.npmjs.com/package/@studyllm/resume-preview
- Structured index for agents: https://studyllm.github.io/resume-preview/llms.txt
- The Chinese markdown version of this page: https://studyllm.github.io/resume-preview/index.md

## How it works

A local render loop with four moving parts:

1. **The AI client calls a tool.** When you ask for a resume, the AI client calls `resume_preview` with the content and a `resume_id` that names the session.
2. **It renders the page.** The server writes the content to a working file and fills the HTML template, escaping every value so the page is plain text.
3. **It serves the resume locally.** The server attempts to open a browser window. If no window opens, use the URL returned by the tool.
4. **It reloads live over WebSocket.** Every later call with the same `resume_id` re-renders the file and pushes a reload down a WebSocket. A green dot means the tab is connected; red means it is reconnecting.

## Features

- **Live reload** — the browser refreshes automatically as the content changes, with a status dot showing the WebSocket connection.
- **A4 layout** — the page you review in the browser is the page the PDF prints.
- **PDF and HTML export** — a print-ready PDF, or a standalone HTML document you can open and edit.
- **Plain text, always** — every value in the content is escaped; HTML tags and scripts are never interpreted.
- **Section model** — include `basics.name` as the display name, and any section you leave out is omitted from the page.
- **Multiple resumes** — give each resume its own `resume_id` and work on several at once.
- **Two independent languages** — the page chrome follows the browser's language; the resume's own language is set per resume and decides the section headings and the exported document.
- **Persistent working files** — resumes are kept under `~/.config/resume-preview/resumes`, so they survive between sessions.
- **Standalone resume library** — run `resume-preview --serve` to open a browser library of every stored resume, no agent required. Search by id, see when each one was last updated, delete the ones you no longer need.
- **Review tools** — zoom, pan and export straight from the preview page, with a live connection indicator and a "last updated" stamp.
- **Built-in resume skill** — the Claude Code plugin ships a skill with the content model and the preview-iterate-export workflow.

## Installation

Requires Node.js 22.13.0 or later and npm. Choose Claude Code plugin or MCP-only, Cursor, Codex CLI, or generic stdio from the [client setup guides](https://github.com/studyllm/resume-preview/blob/main/docs/installation/README.md). See the [stdio guide](https://github.com/studyllm/resume-preview/blob/main/docs/installation/stdio.md) for Windows absolute paths and optional global installation.

Setups that use `npx`, including the Claude Code plugin, fetch the pinned package if needed when the client first starts MCP. Configurations that run `resume-preview` directly require a global install first.

Once both tools are available, [copy the three first-run prompts](https://github.com/studyllm/resume-preview/blob/main/docs/installation/README.md#first-preview) to create, revise, and export a fictional resume. See the [compatibility matrix](https://github.com/studyllm/resume-preview/blob/main/docs/installation/compatibility.md) for tested combinations.

[Watch the 24-second MCP workflow](media/first-experience.mp4) · [Report a setup issue](https://github.com/studyllm/resume-preview/issues)

## Tools reference

The server exposes exactly two tools.

### resume_preview — render the resume and open a live preview

| Parameter   | Type             | Default   | Description                                                                                                                                                              |
| ----------- | ---------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `resume_id` | string           | required  | Names the resume. May contain Chinese characters; the slug is derived from it.                                                                                           |
| `content`   | object or string | required  | The resume content — see the model below. Include `basics.name` as the display name.                                                                                     |
| `template`  | string           | `default` | Layout template. `default` is the only one implemented today.                                                                                                            |
| `theme`     | string           | `default` | Color and font theme. `default` is the only one implemented today.                                                                                                       |
| `locale`    | string           | `zh-CN`   | Language of the resume itself — the section headings and the exported document. One of `zh-CN`, `en`. Independent of the browser's language, and stored with the resume. |

### resume_export — save the resume to a path

| Parameter   | Type    | Default  | Description                                                                      |
| ----------- | ------- | -------- | -------------------------------------------------------------------------------- |
| `save_path` | string  | required | Destination path, e.g. `./docs/resume.pdf`. The extension must match the format. |
| `resume_id` | string  | required | Must match the `resume_id` used in `resume_preview`.                             |
| `format`    | string  | `pdf`    | One of `pdf`, `html`.                                                            |
| `refresh`   | boolean | `false`  | Re-render even when a cached artifact exists.                                    |

## Content model

Include `basics.name` as the display name. Everything else is optional and omitted from the page when missing.

| Section      | Shape                                                              |
| ------------ | ------------------------------------------------------------------ |
| `basics`     | `{ name, title, email, phone, location, links: [{ label, url }] }` |
| `summary`    | string — a short self-summary                                      |
| `experience` | `[{ company, title, start, end, location, highlights: [] }]`       |
| `projects`   | `[{ name, role, period, highlights: [] }]`                         |
| `education`  | `[{ school, degree, period, highlights: [] }]`                     |
| `skills`     | `[{ category, items: [] }]`                                        |
| `extras`     | `[{ label, items: [] }]`                                           |

The section order is fixed: Summary → Experience → Projects → Education → Skills → Extras. The headings follow the resume's own `locale` — `zh-CN` gives 自我评价 → 工作经历 → 项目经历 → 教育经历 → 专业技能 → 其他.

## FAQ

**Which clients are supported?** The Claude Code plugin includes the resume Skill. Clients that can launch local stdio processes use their own configuration format. See the [compatibility matrix](https://github.com/studyllm/resume-preview/blob/main/docs/installation/compatibility.md) for tested combinations.

**Which formats can be exported?** `pdf` and `html`. The PDF is a real A4 page printed by headless Chromium; the HTML is a standalone document. The file extension has to match the requested format.

**Does exporting to PDF need anything special?** Only when the **document actually contains
Chinese** — the machine needs a Chinese font installed, otherwise the Chinese characters would come
out as empty boxes. The export fails with a clear message instead of quietly writing a broken file.
A resume with `locale` set to `zh-CN` always counts as Chinese (its section headings are Chinese); a resume
written entirely in English exports fine on a machine without a Chinese font.

**Where are my resumes stored?** Under `~/.config/resume-preview/resumes/<slug>/`, logs under `~/.config/resume-preview/logs`. The `resume_export` tool writes the artifact to any path you choose.

**Which languages are supported?** Two, and they are independent of each other. The page chrome follows the request — `?lang=en` wins, then the browser's `Accept-Language`, then `zh-CN`. The resume itself follows the `locale` you pass to `resume_preview`, which is stored with the resume and decides the section headings and the exported document. The export never depends on the browser, so the same resume always exports the same way.

**What ports does it use?** The local preview server uses ports 3737–3747 and automatically picks the first one that is free. It binds to `127.0.0.1` only and has no authentication — a resume holds personal data, so never expose it to your LAN.

**Can I preview several resumes at once?** Yes. Give each one its own `resume_id`, such as `company-a` or `company-b`, and each gets its own live URL that reloads independently. Reuse the same `resume_id` to revise a resume in the tab you already have open.

**Can the content contain HTML?** No, and deliberately so. Every value is escaped and printed as text, so markup shows up literally instead of being interpreted.

**Is it free?** Yes. resume-preview is open source under the MIT license.

---

MIT licensed · built by [Vitalii Elenhaupt](https://github.com/veelenga) · [GitHub](https://github.com/studyllm/resume-preview) · [npm](https://www.npmjs.com/package/@studyllm/resume-preview) · [Claude Code docs](https://docs.anthropic.com/en/docs/claude-code)
