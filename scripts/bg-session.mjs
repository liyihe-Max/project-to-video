/**
 * bg-session.mjs — 后台独立浏览器登录态采集与免登录复用工具（不占用物理鼠标键盘）
 *
 * 解决什么问题：
 *   后台无头（headless）浏览器是一个全新环境，默认没有网站的登录状态。
 *   如果直接操作用户日常浏览器或桌面鼠标，会打断用户办公。
 *   本工具提供两步标准流程：
 *     1) 首次登录采集（login）：只在屏幕上弹出一个全新的独立浏览器窗口，让用户自己输密码或扫码；
 *        检测到登录成功后自动保存登录态（Cookie + localStorage）并关闭窗口。
 *        全程不读取用户已有浏览器、不模拟物理鼠标。
 *     2) 后台注入复用（applySavedAuth）：在 AiEmcee 的 scenes.mjs 每个镜头函数开头调用，
 *        把保存的 Cookie 与 localStorage 注入该镜头的独立浏览器上下文，在页面脚本运行前就写好登录态，
 *        使后台无头录制（AiEmcee capture，默认 headless）全程免登录。
 *
 * CLI 用法（需本机可解析到 playwright 包，或设置 PLAYWRIGHT_MODULE 环境变量指向 playwright/index.mjs）：
 *   node bg-session.mjs login --url http://localhost:5173/login --out auth-state.json [--success /dashboard] [--timeout 180]
 *
 * scenes.mjs 代码内用法（每个镜头统一在第一次跳转页面前调用）：
 *   import { applySavedAuth } from "<本仓库绝对路径>/scripts/bg-session.mjs";
 *   // 在 SCENES["01-intro"] = async (s) => { ... } 内部、第一次页面 goto 之前：
 *   await applySavedAuth(s.page.context(), "<工程目录绝对路径>/auth-state.json");
 */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

/**
 * 把 Playwright storageState 格式的登录态注入一个 BrowserContext。
 * 必须在目标页面第一次 goto 之前调用（addInitScript 会在之后每次页面加载、网页脚本执行前运行）。
 */
export async function applySavedAuth(context, statePath) {
  const abs = path.resolve(statePath);
  if (!fs.existsSync(abs)) {
    throw new Error(`未找到登录态文件: ${abs}。请先运行 bg-session.mjs login 采集，或确认 auth-state.json 路径正确。`);
  }
  const state = JSON.parse(fs.readFileSync(abs, "utf8"));
  if (Array.isArray(state.cookies) && state.cookies.length > 0) {
    await context.addCookies(state.cookies);
  }
  const origins = Array.isArray(state.origins) ? state.origins : [];
  if (origins.length > 0) {
    await context.addInitScript((originEntries) => {
      try {
        for (const entry of originEntries) {
          if (entry.origin === window.location.origin && Array.isArray(entry.localStorage)) {
            for (const item of entry.localStorage) {
              try { window.localStorage.setItem(item.name, item.value); } catch {}
            }
          }
        }
      } catch {}
    }, origins);
  }
  return state;
}

/** 从 auth-state.json 里提取摘要，便于调试排查 */
export function inspectAuthState(statePath) {
  const state = JSON.parse(fs.readFileSync(path.resolve(statePath), "utf8"));
  return {
    cookieCount: (state.cookies || []).length,
    origins: (state.origins || []).map((o) => ({ origin: o.origin, keys: (o.localStorage || []).map((x) => x.name) })),
  };
}

/**
 * 轮询检测登录是否完成并保存 storageState（不关闭 browser，由调用方决定何时关闭）。
 * 返回 { loggedIn, out, state }。
 */
export async function waitAndSaveAuth(context, page, { out, startUrl, successRule = "", timeoutSec = 180 }) {
  const start = Date.now();
  let loggedIn = false;
  while (Date.now() - start < timeoutSec * 1000) {
    if (page.isClosed()) break;
    const cur = page.url();
    const leftLoginPage = cur !== startUrl && !/\/login|signin|sign-in|passport/i.test(cur);
    const matchSuccess = successRule ? cur.includes(successRule) : false;
    let storageSignal = false;
    try {
      storageSignal = await page.evaluate(() => {
        const keys = Object.keys(window.localStorage || {});
        return keys.some((k) => /token|sid|auth|session|ticket/i.test(k) && String(window.localStorage.getItem(k) || "").length >= 8);
      }).catch(() => false);
    } catch {}
    if (matchSuccess || (leftLoginPage && storageSignal)) {
      loggedIn = true;
      break;
    }
    await new Promise((r) => setTimeout(r, 1500));
  }
  await page.waitForTimeout(1500).catch(() => {});
  const state = await context.storageState();
  const abs = path.resolve(out);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  fs.writeFileSync(abs, JSON.stringify(state, null, 2), "utf8");
  return { loggedIn, out: abs, state };
}

async function runLoginCli() {
  const args = process.argv.slice(2);
  const getOpt = (name, def = "") => {
    const i = args.indexOf(`--${name}`);
    return i >= 0 && args[i + 1] ? args[i + 1] : def;
  };
  const url = getOpt("url");
  const out = path.resolve(getOpt("out", "auth-state.json"));
  const successRule = getOpt("success", "");
  const timeoutSec = Number(getOpt("timeout", "180")) || 180;
  if (!url) {
    console.error("缺少参数 --url <登录页地址>");
    process.exit(2);
  }

  let playwright;
  if (process.env.PLAYWRIGHT_MODULE) {
    playwright = await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE).href);
  } else {
    playwright = await import("playwright");
  }
  const { chromium } = playwright;

  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  console.log("已弹出独立登录窗口，请在该窗口内完成登录（输密码或扫码均可）。");
  console.log("登录成功后本窗口会自动关闭并保存登录态文件，全程不会控制你的鼠标。");
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 45000 }).catch(() => {});
  const startUrl = page.url();

  const { loggedIn } = await waitAndSaveAuth(context, page, { out, startUrl, successRule, timeoutSec });
  const info = inspectAuthState(out);
  await browser.close().catch(() => {});

  if (!loggedIn) {
    console.warn(`警告：在 ${timeoutSec} 秒内未自动确认到登录跳转，已兜底保存当前 Cookie/localStorage 到 ${out}`);
    console.warn("后续镜头若仍跳登录页，请检查 --success 参数或改用环境变量账号密码自动登录。");
    process.exit(3);
  }
  console.log(`登录态已保存：${out}（Cookie ${info.cookieCount} 条，localStorage 源 ${info.origins.length} 个）`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  runLoginCli().catch((e) => {
    console.error("bg-session 执行失败：", e?.message || e);
    process.exit(1);
  });
}
