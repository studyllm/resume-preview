// Run after npm run build. Usage: node .claude/dev/record-first-experience.mjs <ffmpeg>
// Captures real browser and PDF output from isolated MCP requests. No account or model is used.
import { execFile } from "node:child_process";
import { chmod, copyFile, mkdir, mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { delimiter, join, resolve } from "node:path";
import { promisify } from "node:util";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import puppeteer from "puppeteer";

const exec = promisify(execFile);
const ffmpeg = process.argv[2] || "ffmpeg";
const workspace = await mkdtemp(join(tmpdir(), "resume-demo-"));
const stub = join(workspace, "stub");
await mkdir(stub);
if (process.platform === "win32") {
  await copyFile(join(process.env.SystemRoot, "System32", "where.exe"), join(stub, "cmd.exe"));
} else {
  const opener = join(stub, process.platform === "darwin" ? "open" : "xdg-open");
  await writeFile(opener, "#!/bin/sh\nexit 0\n");
  await chmod(opener, 0o755);
}

const media = resolve("docs/media");
await mkdir(media, { recursive: true });
const client = new Client({ name: "first-experience-recording", version: "1" });
const resumeId = "demo-fictional";
const before = "Builds Java services for order tracking.";
const after = "Designs resilient distributed Java services for order tracking.";
const content = {
  basics: { name: "Alex Example", title: "Java Backend Engineer", email: "alex@example.com" },
  summary: before,
  projects: [
    { name: "Order tracking", highlights: ["Designed delivery events for a fictional store."] },
  ],
  skills: [{ category: "Backend", items: ["Java", "PostgreSQL", "Messaging"] }],
};
const call = async (name, args) => {
  const result = await client.callTool({ name, arguments: { resume_id: resumeId, ...args } });
  const reply = result.content?.find((part) => part.type === "text")?.text;
  if (result.isError || !reply) throw new Error(reply || name + " returned no result");
  return reply;
};

const template = `<!doctype html><meta charset="utf-8"><style>
  *{box-sizing:border-box}body{margin:0;background:#142433;color:#f5f7fa;font:18px "Segoe UI","Microsoft YaHei",sans-serif}
  main{width:960px;height:540px;padding:24px 30px;display:flex;flex-direction:column;gap:14px}
  header{font-size:13px;color:#b1e3d2;letter-spacing:.04em}h1{margin:0;font-size:26px}
  p{margin:0;font-size:17px}figure{margin:0;flex:1;min-height:0;display:grid;grid-template: minmax(0,1fr) / minmax(0,1fr);place-items:center;background:#223646;border-radius:8px;overflow:hidden}
  img{width:100%;height:100%;object-fit:contain}blockquote{max-width:680px;margin:26px;font-size:26px;line-height:1.45}
  blockquote span{display:block;margin-top:14px;color:#cde1e9}
  </style><main><header>RESUME PREVIEW · REAL MCP SDK CAPTURE · FICTIONAL DATA / 虚构数据</header>
  <h1 id="title"></h1><p id="caption"></p><figure id="media"></figure></main>`;

const scenes = [];
async function addScene(page, title, caption, seconds, png) {
  await page.bringToFront();
  const asset = png ? "data:image/png;base64," + Buffer.from(png).toString("base64") : "";
  await page.evaluate(
    async ({ title, caption, asset }) => {
      document.querySelector("#title").textContent = title;
      document.querySelector("#caption").textContent = caption;
      const figure = document.querySelector("#media");
      if (asset) {
        const image = new Image();
        image.src = asset;
        await image.decode();
        figure.replaceChildren(image);
      } else {
        const prompt = document.createElement("blockquote");
        prompt.textContent = "Create and preview a fictional Java engineer resume.";
        const translation = document.createElement("span");
        translation.textContent = "创建并预览一份虚构的 Java 工程师简历。";
        prompt.append(translation);
        figure.replaceChildren(prompt);
      }
    },
    { title, caption, asset }
  );
  const path = join(workspace, "scene-" + scenes.length + ".png");
  await page.screenshot({ path });
  scenes.push({ path, seconds });
  console.log("Captured scene " + scenes.length);
}

async function renderPdf(pdf, prefix) {
  try {
    await exec("pdftoppm", [
      "-f",
      "1",
      "-l",
      "1",
      "-scale-to",
      "920",
      "-singlefile",
      "-png",
      pdf,
      prefix,
    ]);
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    await exec(process.env.RESUME_DEMO_PYTHON || "python", [
      "-c",
      "import pymupdf,sys; doc=pymupdf.open(sys.argv[1]); assert len(doc)==1 and 'distributed' in doc[0].get_text(); doc[0].get_pixmap(matrix=pymupdf.Matrix(1.1,1.1),alpha=False).save(sys.argv[2])",
      pdf,
      prefix + ".png",
    ]);
  }
  return readFile(prefix + ".png");
}

let browser;
try {
  await client.connect(
    new StdioClientTransport({
      command: process.execPath,
      args: [resolve("build/index.js")],
      env: {
        ...process.env,
        XDG_CONFIG_HOME: workspace,
        CLAUDE_MERMAID_LOG_LEVEL: "OFF",
        PATH: stub + delimiter + process.env.PATH,
      },
    })
  );
  browser = await puppeteer.launch({ headless: true, protocolTimeout: 20000 });
  const stage = await browser.newPage();
  await stage.setViewport({ width: 960, height: 540 });
  await stage.setContent(template);
  await addScene(
    stage,
    "1  Create a fictional resume / 创建虚构简历",
    "This prompt maps to a real SDK tool call. 提示词对应下一个实际 SDK 调用。",
    4
  );

  const reply = await call("resume_preview", { content, locale: "en" });
  const url = reply.match(/http:\/\/localhost:\d+\/resume\/\S+/)?.[0];
  if (!url) throw new Error("The preview tool returned no URL");
  const preview = await browser.newPage();
  await preview.setViewport({ width: 940, height: 460 });
  await preview.goto(url + "?lang=en", { waitUntil: "networkidle0" });
  await preview.waitForFunction(
    (text) => document.querySelector(".resume-text")?.textContent === text,
    {},
    before
  );
  await preview.bringToFront();
  const initialPreview = await preview.screenshot();
  await addScene(
    stage,
    "2  A4 preview loaded / A4 预览已加载",
    "Chromium shows the tool's actual preview page. 浏览器加载了工具返回的实际预览。",
    5,
    initialPreview
  );

  await addScene(
    stage,
    "3  Revise the summary / 只修改自我评价",
    "Prompt: Emphasize distributed systems. 提示词：突出分布式系统设计。",
    4,
    initialPreview
  );
  await preview.bringToFront();
  await preview.evaluate(() => {
    window.__beforeUpdate = true;
  });
  await call("resume_preview", { content: { ...content, summary: after } });
  await preview.waitForFunction(
    (text) =>
      !window.__beforeUpdate && document.querySelector(".resume-text")?.textContent === text,
    { polling: 100, timeout: 10000 },
    after
  );
  await preview.bringToFront();
  await addScene(
    stage,
    "4  Same tab reloaded / 原标签页已刷新",
    "Same resume ID. The changed summary is visible in the original tab. 原标签页显示新文本。",
    5,
    await preview.screenshot()
  );
  await stage.screenshot({
    path: join(media, "first-experience-poster.webp"),
    type: "webp",
    quality: 80,
  });

  const pdf = join(workspace, "fictional-java-resume.pdf");
  await call("resume_export", { format: "pdf", save_path: pdf });
  if ((await readFile(pdf)).subarray(0, 5).toString() !== "%PDF-") throw new Error("Invalid PDF");
  await addScene(
    stage,
    "5  PDF exported / 已导出 PDF",
    "Opened the actual output file: fictional-java-resume.pdf. 已打开实际生成的 PDF。",
    6,
    await renderPdf(pdf, join(workspace, "pdf-page"))
  );

  const concat = scenes
    .map(({ path, seconds }) => "file '" + path.replaceAll("\\", "/") + "'\nduration " + seconds)
    .join("\n");
  const input = join(workspace, "scenes.txt");
  await writeFile(input, concat + "\nfile '" + scenes.at(-1).path.replaceAll("\\", "/") + "'\n");
  await exec(ffmpeg, [
    "-hide_banner",
    "-loglevel",
    "error",
    "-y",
    "-f",
    "concat",
    "-safe",
    "0",
    "-i",
    input,
    "-vf",
    "fps=24,format=yuv420p",
    "-c:v",
    "libx264",
    "-crf",
    "23",
    "-movflags",
    "+faststart",
    "-t",
    "24",
    join(media, "first-experience.mp4"),
  ]);
  console.log("Captured 24 seconds from verified MCP preview, WebSocket reload, and PDF output.");
} finally {
  await browser?.close();
  await client.close();
}
