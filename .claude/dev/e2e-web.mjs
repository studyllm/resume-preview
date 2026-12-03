// E2E —— 官网 docs/index.html 的真实浏览器行为
//
//   node .claude/dev/e2e-web.mjs
//
// 覆盖：中英双语的渲染与切换、命令块标题条、语言泄漏、标签页、FAQ 折叠、
//       所有站内锚点、控制台报错、图片/脚本加载
//
// 语言泄漏检查是重点：英文页面的可见文本里出现中文，说明某个双语 span 漏了
// 翻译或写死了中文内容 —— 这类问题肉眼很容易放过。
import puppeteer from "puppeteer";
import { resolve } from "path";
import { readFile } from "fs/promises";

const url = "file://" + resolve("docs/index.html").split("\\").join("/");
const { name, version } = JSON.parse(await readFile("package.json", "utf-8"));
const packageSpec = `${name}@${version}`;
const browser = await puppeteer.launch({ headless: "new" });

const CJK = /[⺀-⻿　-〿぀-ヿ㐀-䶿一-鿿가-힯豈-﫿＀-￯]/;

const results = [];
const check = (name, ok, detail = "") => {
  results.push({ name, ok, detail });
  console.log(`${ok ? "  PASS" : "  FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
};

for (const [locale, expectLang, expectHero] of [
  ["zh-CN", "zh-CN", "让 AI 写简历"],
  ["en-US", "en", "Ask an AI for a resume"],
]) {
  console.log(`\n━━━ ${locale} ━━━`);
  const page = await browser.newPage();
  const errors = [];
  const failed = [];
  const videoRequests = [];
  page.on("pageerror", (e) => errors.push("pageerror: " + e.message));
  page.on("console", (m) => m.type() === "error" && errors.push("console: " + m.text()));
  page.on("requestfailed", (r) => failed.push(`${r.url()} — ${r.failure()?.errorText}`));
  page.on("request", (r) => {
    if (r.url().endsWith("/media/first-experience.mp4")) videoRequests.push(r.url());
  });

  await page.emulateLocale(locale);
  await page.setViewport({ width: 1280, height: 900 });
  await page.goto(url, { waitUntil: "load" });
  await new Promise((r) => setTimeout(r, 500));

  const state = await page.evaluate(() => {
    const vis = (e) => e.getClientRects().length > 0;
    const langSpans = [...document.querySelectorAll('span[lang="zh-CN"]')];
    const enSpans = [...document.querySelectorAll('span[lang="en"]')];
    return {
      lang: document.documentElement.lang,
      title: document.title,
      h1: document.querySelector("h1")?.innerText.replace(/\s+/g, " "),
      visibleZh: langSpans.filter(vis).length,
      visibleEn: enSpans.filter(vis).length,
      faqCount: document.querySelectorAll("#faq details").length,
      anchors: [...document.querySelectorAll('a[href^="#"]')].map((a) => a.getAttribute("href")),
      ids: [...document.querySelectorAll("[id]")].map((e) => e.id),
      imgCount: document.images.length,
      brokenImgs: [...document.images].filter((i) => !i.complete || i.naturalWidth === 0).length,
    };
  });

  check("html lang 正确", state.lang === expectLang, state.lang);
  check("标题是目标语言", state.h1?.includes(expectHero), state.h1);
  check(
    "可见语言与页面语言一致",
    expectLang === "en"
      ? state.visibleEn > 0 && state.visibleZh === 0
      : state.visibleZh > 0 && state.visibleEn === 0,
    `可见 zh=${state.visibleZh} en=${state.visibleEn}`
  );
  check("FAQ 条目数正确", state.faqCount === 9, String(state.faqCount));

  // 站内锚点
  const deadAnchors = state.anchors.filter((a) => a !== "#" && !state.ids.includes(a.slice(1)));
  check(
    "所有站内锚点都指向存在的元素",
    deadAnchors.length === 0,
    deadAnchors.join(", ") || "无失效锚点"
  );

  const external = await page.evaluate(() =>
    [...document.querySelectorAll("a[href^='http']")].map((a) => a.href)
  );
  check("外部链接数量合理", external.length >= 3, `${external.length} 个`);

  check("无 JS 报错", errors.length === 0, errors.join(" | "));
  check("无失败的网络请求", failed.length === 0, failed.join(" | "));
  check("无加载失败的图片", state.brokenImgs === 0, `${state.imgCount} 张图片`);
  check("首屏不预加载演示视频", videoRequests.length === 0);

  // 语言泄漏：英文页面的可见文本里不该残留中文
  if (expectLang === "en") {
    const leaks = await page.evaluate((cjkSrc) => {
      const cjk = new RegExp(cjkSrc);
      const vis = (e) => e.getClientRects().length > 0;
      const out = [];
      for (const el of document.querySelectorAll(
        "h1,h2,h3,p,li,summary,td,th,label,span.cmd-bar-title"
      )) {
        if (!vis(el)) continue;
        const t = (el.innerText || "").replace(/\s+/g, " ").trim();
        if (t && cjk.test(t)) out.push(`${el.tagName}: ${t.slice(0, 60)}`);
      }
      return out;
    }, CJK.source);
    check("英文页面可见文本无中文残留", leaks.length === 0, leaks.join(" | "));
  }

  // Exercise every client and OS pair and compare the rendered and copyable values.
  const combinations = await page.evaluate(() => {
    const select = (name) => [...document.querySelectorAll(`[name="${name}"]`)];
    const config = document.querySelector("#wizard-config");
    return select("install-client").flatMap((client) => {
      client.click();
      return select("install-os").map((os) => {
        os.click();
        return {
          client: client.value,
          os: os.value,
          displayed: config.querySelector("pre").textContent,
          copied: config.dataset.copy,
          hint: document.querySelector("#wizard-config-hint").textContent,
          verify: document.querySelector("#wizard-verify").textContent,
          windowsHelp: !document.querySelector("#wizard-windows-help").hidden,
        };
      });
    });
  });
  const expected = ({ client, os, displayed, copied, hint, verify, windowsHelp }) => {
    if (
      displayed !== copied ||
      !hint ||
      !verify ||
      windowsHelp !== (os === "win" && client !== "plugin")
    )
      return false;
    const command = os === "win" ? "cmd.exe" : "npx";
    const args = os === "win" ? ["/d", "/c", "npx", "-y", packageSpec] : ["-y", packageSpec];
    if (client === "plugin") {
      return (
        displayed ===
        "/plugin marketplace add studyllm/resume-preview\n/plugin install resume-preview@resume-preview"
      );
    }
    if (client === "claude") {
      return (
        displayed ===
        ["claude mcp add --transport stdio --scope user resume-preview --", command, ...args].join(
          " "
        )
      );
    }
    if (client === "codex") {
      return (
        displayed ===
        `[mcp_servers.resume-preview]\ncommand = "${command}"\nargs = ${JSON.stringify(args)}`
      );
    }
    const config = JSON.parse(displayed);
    const server = client === "stdio" ? config : config.mcpServers["resume-preview"];
    return server.command === command && JSON.stringify(server.args) === JSON.stringify(args);
  };
  check(
    "安装向导的 18 种组合显示并复制对应配置",
    combinations.length === 18 && combinations.every(expected)
  );
  await page.focus('[name="install-os"][value="linux"]');
  await page.keyboard.press("ArrowLeft");
  check(
    "操作系统选项支持键盘切换",
    await page.$eval('[name="install-os"]:checked', (radio) => radio.value === "mac")
  );

  // FAQ 折叠
  const faqOpen = await page.evaluate(() => {
    const d = document.querySelectorAll("#faq details")[0];
    d.open = true;
    const body = d.querySelector("p");
    return { open: d.open, hasBody: !!body && body.innerText.trim().length > 20 };
  });
  check("FAQ 条目可展开且有内容", faqOpen.open && faqOpen.hasBody);

  // 语言切换入口
  const switchLinks = await page.evaluate(() =>
    [...document.querySelectorAll(".lang-switch")].map((a) => ({
      text: a.textContent.trim(),
      href: a.getAttribute("href"),
      visible: a.getClientRects().length > 0,
    }))
  );
  const visibleLinks = switchLinks.filter((l) => l.visible);
  check("只显示一个语言切换入口", visibleLinks.length === 1, JSON.stringify(visibleLinks));
  check(
    "切换入口指向另一种语言",
    visibleLinks[0]?.href === (expectLang === "en" ? "?lang=zh-CN" : "?lang=en"),
    visibleLinks[0]?.href
  );

  // Capture the values sent to the clipboard by the two buttons.
  const copied = await page.evaluate(async () => {
    const payloads = [];
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: async (text) => payloads.push(text) },
    });
    const blocks = [...document.querySelectorAll("#install-wizard .cmd")];
    for (const block of blocks) block.querySelector("button").click();
    await Promise.resolve();
    return blocks.map((block, i) => ({
      payload: payloads[i],
      displayed: block.querySelector("pre").textContent,
      label: block.querySelector(`button [lang="${document.documentElement.lang}"]`).textContent,
    }));
  });
  check(
    "配置与体验提示词可分别复制，且提供本地化反馈",
    copied.length === 2 &&
      copied.every(
        ({ payload, displayed, label }) => payload === displayed && /copied|已复制/i.test(label)
      ) &&
      copied[1].payload.includes("resume_preview") &&
      copied[1].payload.includes(`locale=${expectLang}`) &&
      (expectLang === "en" ? !CJK.test(copied[1].payload) : CJK.test(copied[1].payload))
  );

  await page.setViewport({ width: 375, height: 812 });
  const demoState = await page.evaluate(() => {
    const video = document.querySelector("#demo video");
    const poster = document.querySelector(".hero-poster");
    return {
      heroLinks: [...document.querySelectorAll(".hero-cta a")].map((a) => a.getAttribute("href")),
      width: document.documentElement.scrollWidth,
      posterAlt: poster?.alt,
      videoReady:
        video?.controls && !video.autoplay && video.preload === "none" && video.playsInline,
    };
  });
  check("移动端无横向溢出", demoState.width <= 375, String(demoState.width));
  check("首屏仅有安装与演示入口", demoState.heroLinks.join(",") === "#install,#demo");
  check(
    "封面替代文本随语言切换",
    !!demoState.posterAlt && CJK.test(demoState.posterAlt) === (expectLang === "zh-CN")
  );
  check("视频按需播放并提供原生控制", demoState.videoReady);

  await page.focus('.hero-cta a[href="#demo"]');
  await page.keyboard.press("Enter");
  check("键盘可跳转到演示", new URL(page.url()).hash === "#demo");
  await page.focus("#demo summary");
  await page.keyboard.press("Enter");
  check("键盘可展开演示文字稿", await page.$eval("#demo details", (node) => node.open));
  const duration = await page.$eval(
    "#demo video",
    (video) =>
      new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error("video metadata timeout")), 10000);
        video.addEventListener(
          "loadedmetadata",
          () => {
            clearTimeout(timer);
            resolve(video.duration);
          },
          { once: true }
        );
        video.addEventListener(
          "error",
          () => {
            clearTimeout(timer);
            reject(new Error("video failed to load"));
          },
          { once: true }
        );
        video.load();
      })
  );
  check("演示媒体可加载且时长在 15–30 秒", duration >= 15 && duration <= 30, `${duration}s`);

  await page.close();
}

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n━━━ 结果：${results.length - failed.length}/${results.length} 通过 ━━━`);
if (failed.length) {
  for (const f of failed) console.log(`  ✗ ${f.name}${f.detail ? ` — ${f.detail}` : ""}`);
}
process.exit(failed.length ? 1 : 0);
