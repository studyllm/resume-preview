---
name: resume
description: Draft, revise, and tailor resumes or CVs. Use Resume Preview for live preview and PDF or HTML export when the MCP tools are available, and help with setup when needed. 支持简历撰写、润色、岗位定制、实时预览与导出，并在缺少 MCP 时提供安装引导。
allowed-tools: mcp__resume-preview__resume_preview, mcp__resume-preview__resume_export, mcp__plugin_resume-preview_resume-preview__resume_preview, mcp__plugin_resume-preview_resume-preview__resume_export, mcp__mermaid__resume_preview, mcp__mermaid__resume_export
---

# Resume Expert

## Check tool availability

- Before promising a preview or export, check which MCP tools the current session actually exposes. Resolve `resume_preview` and `resume_export` separately, including host- or plugin-prefixed names. An installed package, a listed server, and this frontmatter do not establish availability. For a text-only request, help with the text without prompting for setup.
- If a required tool is unavailable, explain that the Skill supplies resume guidance while the local MCP server supplies preview and export. Determine the client and operating system from the session or ask if unclear. Use the relevant setup guide for [Claude Code](https://github.com/studyllm/resume-preview/blob/main/docs/installation/claude-code.md), [Cursor](https://github.com/studyllm/resume-preview/blob/main/docs/installation/cursor.md), [Codex](https://github.com/studyllm/resume-preview/blob/main/docs/installation/codex.md), or [other stdio clients](https://github.com/studyllm/resume-preview/blob/main/docs/installation/stdio.md). In Claude Code, choose either the plugin or manual MCP registration.
- With a terminal and configuration access, show the exact proposed install or registration commands and affected config scope. Wait for explicit consent before installing software or changing configuration. Use documented commands. Do not request sudo, disable protections, or run opaque scripts. With no execution access, give manual steps. If the user declines, continue with text-only guidance and say which preview or export capability is unavailable.
- After setup, ask the user to reload or reopen the client as instructed by the guide. Check tool availability in the resulting session before attempting the operation. Do not assume a tool can be registered into the current session. If it is still absent, use the [connection FAQ](https://github.com/studyllm/resume-preview/blob/main/docs/installation/faq.md#connection) and offer a text draft.

The server stores resumes locally. The AI client may still send conversation text or file content to its model provider. Explain this when a user is about to share real resume data and suggest redacting details they prefer to keep private.

First-run prompts and fictional samples / 中英文体验提示词与虚构样例: [create, revise, export](https://github.com/studyllm/resume-preview/blob/main/docs/installation/README.md#first-preview). This guidance uses the Resume Preview 3.2.2 tool contract. Check [installation compatibility](https://github.com/studyllm/resume-preview/blob/main/docs/installation/compatibility.md) before assuming a client or OS combination works.

## Core Workflow

1. Draft a structured object. Read only the file or text the user supplies or explicitly selects. File reading depends on the client. If PDF or Word reading is unavailable, ask for pasted text. Preserve the source, facts, and user-supplied metrics.
2. For a new resume, imported copy, or demo, use a fresh unique `resume_id`. Use fictional data and example.com contacts in demos. Reuse an existing ID only for an intended update to that same resume. Confirm before overwriting an unrelated workspace or an existing export.
3. Call `resume_preview` with the full content and keep that copy in the session. There is no MCP read-back or patch tool. On revision, use the same ID and resend the entire object, changing only the requested fields.
4. Call `resume_export` when requested. Check the actual response for errors and report only what it confirms. On failure, report the cause and offer the still-available path. For PDF errors, offer HTML export and browser print. For unavailable tools or persistent connection failure, provide a plain-text draft or revision and explain any unavailable live preview or automatic export.

## Tool Usage

### resume_preview

Use it when the user wants to render or update a preview:

- `resume_id`: Identifier for this resume. **Reuse the same ID** for revisions so a connected browser tab can refresh. Use a different ID for a different resume (e.g. one per target job).
- `content`: The resume, as an object or as a JSON string with the same shape.
- `template`, `theme`: Only `default` is implemented today. Leave them out unless the user asks for something else.
- `locale`: The language of the resume itself — the section headings and the exported document. One of `zh-CN` (default) or `en`. Set it to the language of the job posting when it is not Chinese; omit it for revisions so the language the resume already has is kept.

**Key points**:

- The server can attempt to open a tab. A successful tool response confirms rendering, not that a tab opened or the page was seen. Pass the returned URL verbatim and have the user open it or confirm that the page displays the content.
- An already connected tab can refresh. A successful update may omit the URL. Reuse the previously returned URL if known and ask the user to confirm the new text in that tab. Do not guess the slug or port.
- Content is validated structurally only (an object, at most 1 MB). Unknown fields are ignored and missing sections are simply left out of the page, so you can send a partial resume.
- The page chrome (toolbar, gallery) follows the browser's language and can be switched with `?lang=en` in the URL. That never changes the resume itself — the resume's language is the `locale` you set.

### resume_export

Use once the content is final:

- `resume_id`: Must match the ID used in `resume_preview`.
- `save_path`: Where to write the file. **The extension must match the format** (`.pdf` / `.html`), and system directories are rejected.
- `format`: `pdf` (default) or `html`.
- `refresh`: Set to `true` to force a re-render. Normally unnecessary — the export already re-renders whenever the content changed since the last export.

**Key points**:

- PDF uses server-side Chromium and needs CJK font support for Chinese or other CJK text. A `zh-CN` resume needs it even if the entered content is Latin. The preview toolbar downloads a server-rendered PDF and depends on the same browser setup.
- Treat `isError: true`, a protocol error, or a missing response as a failed operation. On success, report the path returned by the tool. Avoid retrying when it is unclear whether the first call wrote a file.

## Content Model

Include `basics.name` for a usable resume. Omit unused sections.

| Field        | Shape                                                              |
| ------------ | ------------------------------------------------------------------ |
| `basics`     | `{ name, title, email, phone, location, links: [{ label, url }] }` |
| `summary`    | string — a short self-summary                                      |
| `experience` | `[{ company, title, start, end, location, highlights: [] }]`       |
| `projects`   | `[{ name, role, period, highlights: [] }]`                         |
| `education`  | `[{ school, degree, period, highlights: [] }]`                     |
| `skills`     | `[{ category, items: [] }]`                                        |
| `extras`     | `[{ label, items: [] }]`                                           |

`start`/`end` are free-form strings (`"2023.07"`, `"至今"`); they are joined with a dash.

## Writing Rules

- **Everything is plain text.** HTML in the content is escaped, not interpreted. Never write `<b>`, `<br>`, or any markup — use the structure instead (one `highlights` entry per bullet).
- **One achievement per bullet.** A `highlights` entry is a single line on the page; put the action and its result in one sentence.
- **Use supported metrics.** Preserve user-supplied numbers. Ask for missing evidence or describe the outcome qualitatively.
- **Section order is fixed**: 自我评价 → 工作经历 → 项目经历 → 教育经历 → 专业技能 → 其他. You cannot reorder or rename sections; if the user needs a different order, say so instead of pretending.
- **The section titles follow the resume's `locale`**: `zh-CN` gives 自我评价 / 工作经历 / 项目经历 / 教育经历 / 专业技能 / 其他, `en` gives Summary / Experience / Projects / Education / Skills / Extras. Set `locale` when the job posting is not in Chinese.
- **Tailor to the job**: keep one `resume_id` per target role so several versions can stay open side by side.
