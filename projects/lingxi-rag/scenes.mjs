import fs from "node:fs";

const USERNAME = process.env.LINGXI_USER ?? "admin";
const PASSWORD = process.env.LINGXI_PASS ?? "";
const KEEP_SESSION_NAME = "法律法规咨询";
const TEMP_SESSION_NAME = "演示提问";
const QUESTION = "劳动合同签约时间一年以上未满三年的，那这样试用期最长是多久";

const durations = JSON.parse(
  fs.readFileSync(new URL("./tts/durations.json", import.meta.url), "utf8"),
);

const sleep = (ms) => new Promise((r) => setTimeout(r, Math.max(0, ms)));

function makeClock() {
  const t0 = Date.now();
  return {
    at() { return (Date.now() - t0) / 1000; },
    async until(sec) {
      const left = sec - (Date.now() - t0) / 1000;
      if (left > 0) await sleep(left * 1000);
    },
  };
}

async function getToken() {
  if (!PASSWORD) throw new Error("请先设置环境变量 LINGXI_PASS（登录密码），不要把密码写进仓库。");
  const base = process.env.BASE_URL ?? "http://127.0.0.1:8400";
  const r = await fetch(`${base}/rag/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: USERNAME, password: PASSWORD }),
  });
  const j = await r.json();
  if (!j.ok) throw new Error("login API failed");
  return { token: j.token, user: j.user };
}

/** Pre-seed localStorage auth token so a fresh scene context lands logged-in. */
async function seedAuth(s) {
  const { token, user } = await getToken();
  await s.page.addInitScript(([t, u]) => {
    localStorage.setItem("lingxi_auth_token_v1", t);
    localStorage.setItem("lingxi_auth_user_v1", JSON.stringify(u));
  }, [token, user]);
}

async function fastGoto(s, selector) {
  await s.page.goto(s.config.capture.baseUrl, { waitUntil: "domcontentloaded", timeout: 20000 });
  await s.page.locator(selector).first().waitFor({ state: "visible", timeout: 15000 });
}

async function cursorClick(s, locator, opts = {}) {
  await locator.waitFor({ state: "visible", timeout: opts.timeout ?? 12000 });
  await locator.scrollIntoViewIfNeeded();
  await sleep(100);
  const box = await locator.boundingBox();
  if (!box) return;
  const x = box.x + box.width * (opts.rx ?? 0.5);
  const y = box.y + box.height / 2;
  await s.cursorTo(x, y, opts.ms ?? 360);
  await s.page.evaluate(([a, b]) => window.__cursorRipple(a, b), [x, y]);
  await sleep(80);
  await locator.click({ force: true });
  await sleep(opts.after ?? 250);
}

async function fastFill(s, selector, text, delay = 35) {
  const loc = s.page.locator(selector).first();
  await loc.waitFor({ state: "visible", timeout: 12000 });
  const box = await loc.boundingBox();
  await s.cursorTo(box.x + Math.min(60, box.width * 0.25), box.y + box.height / 2, 280);
  await s.page.evaluate(([a, b]) => window.__cursorRipple(a, b), [box.x + 20, box.y + box.height / 2]);
  await loc.click({ force: true });
  await loc.fill("");
  await loc.pressSequentially(text, { delay });
}

/** Toggle a dataset <label> row inside the new-session modal, verified by input.checked. */
async function setDatasetChecked(s, name, wantChecked) {
  const labels = s.page.locator(".modal label").filter({ has: s.page.locator("input.checkbox") }).filter({ hasText: name });
  const n = await labels.count();
  let target = null;
  for (let i = 0; i < n; i++) {
    const cand = labels.nth(i);
    const names = await cand.locator('span[style*="flex: 1"]').allInnerTexts();
    if (names.some((t) => t.trim() === name)) { target = cand; break; }
  }
  if (!target) target = labels.first();
  await target.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
  await sleep(150);
  const checked = await target.locator("input.checkbox").isChecked();
  if (checked !== wantChecked) {
    const span = target.locator('span[style*="flex: 1"]').first();
    await cursorClick(s, (await span.count()) ? span : target, { ms: 300, after: 180 });
  }
}

async function pointAt(s, boxOrSelector, ms = 420, rx = 0.5, ry = 0.5) {
  if (Array.isArray(boxOrSelector)) {
    const [nx, ny, nw, nh] = boxOrSelector;
    await s.cursorTo((nx + nw * rx) * 1600, (ny + nh * ry) * 900, ms);
    return;
  }
  await s.moveTo(boxOrSelector, { ms, timeout: 8000 }).catch(() => {});
}

const wrap = (id, fn) => async (s) => {
  await fn(s, makeClock());
};

// Shared fixed-wall-clock cursor glide + safe helpers for scenes 06~09
async function fastGlide(s, x, y, totalMs = 210) {
  const x0 = s.x, y0 = s.y;
  const steps = 5;
  const t0 = Date.now();
  for (let i = 1; i <= steps; i++) {
    const p = i / steps;
    const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
    const nx = x0 + (x - x0) * e;
    const ny = y0 + (y - y0) * e;
    await s.page.evaluate(([a, b]) => { window.__cursorTo(a, b); }, [nx, ny]);
    await s.page.mouse.move(nx, ny);
    await sleep((totalMs * i) / steps - (Date.now() - t0));
  }
  s.x = x; s.y = y;
}

async function glideBox(s, bx, ms = 210, rx = 0.5, ry = 0.5) {
  const [nx, ny, nw, nh] = bx;
  await fastGlide(s, (nx + nw * rx) * 1600, (ny + nh * ry) * 900, ms);
}

async function qClick(s, locator, afterMs = 200) {
  await locator.waitFor({ state: "visible", timeout: 10000 });
  await locator.scrollIntoViewIfNeeded().catch(() => {});
  const box = await locator.boundingBox();
  if (!box) return;
  const x = box.x + box.width / 2, y = box.y + box.height / 2;
  await fastGlide(s, x, y, 200);
  await s.page.evaluate(([a, b]) => window.__cursorRipple(a, b), [x, y]);
  await locator.click({ force: true, timeout: 8000 });
  await sleep(afterMs);
}

async function smoothScrollMain(s, targetTop, totalMs = 900) {
  const steps = 14;
  const cur = await s.page.evaluate(() => {
    const el = document.querySelector(".main-scroll");
    return el ? el.scrollTop : 0;
  });
  const t0 = Date.now();
  for (let i = 1; i <= steps; i++) {
    const p = i / steps;
    const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
    const y = cur + (targetTop - cur) * e;
    await s.page.evaluate((v) => {
      const el = document.querySelector(".main-scroll");
      if (el) el.scrollTop = v;
    }, y);
    await sleep((totalMs * i) / steps - (Date.now() - t0));
  }
}

export const SCENES = {
  "01-intro": wrap("01-intro", async (s, clk) => {
    await s.goto("/");
    await clk.until(0.9);
    await pointAt(s, ".login-brand", 420);
    await clk.until(2.35);
    await pointAt(s, ".login-title", 420);
    await clk.until(3.05);
    await pointAt(s, ".login-card", 450, 0.5, 0.45);
    await clk.until(5.4);
    await pointAt(s, ".login-sub", 450);
    await clk.until(7.62);
  }),

  "02-login": wrap("02-login", async (s, clk) => {
    await s.page.goto(s.config.capture.baseUrl, { waitUntil: "domcontentloaded", timeout: 20000 });
    await s.page.locator('input[placeholder="请输入用户名"]').first().waitFor({ state: "visible", timeout: 15000 });
    await clk.until(0.45);
    await fastFill(s, 'input[placeholder="请输入用户名"]', USERNAME, 40);
    await fastFill(s, 'input[placeholder="请输入密码"]', PASSWORD, 42);
    await clk.until(2.65);
    const btn = s.page.locator(".login-btn").first();
    const bb = await btn.boundingBox();
    await s.cursorTo(bb.x + bb.width / 2, bb.y + bb.height / 2, 280);
    await s.page.evaluate(([a, b]) => window.__cursorRipple(a, b), [bb.x + bb.width / 2, bb.y + bb.height / 2]);
    await sleep(60);
    await btn.click({ force: true });
    await s.page.locator('button.nav-item:has-text("知识库")').first().waitFor({ state: "visible", timeout: 10000 }).catch(() => {});
    await clk.until(4.4);
    await pointAt(s, [0.30, 0.38, 0.30, 0.2], 480);
    await clk.until(5.86);
  }),

  "03-kb": wrap("03-kb", async (s, clk) => {
    await seedAuth(s);
    await fastGoto(s, ".ds-card");
    await clk.until(0.6);
    const lawCard = s.page.locator(".ds-card", { hasText: "法律法规" }).first();
    await lawCard.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
    await cursorClick(s, lawCard, { ms: 340, after: 160 });

    await s.page.locator('button:has-text("去问答")').first().waitFor({ state: "visible", timeout: 10000 }).catch(() => {});
    await clk.until(2.1);
    await pointAt(s, "text=中华人民共和国网络安全法.pdf", 400);
    await clk.until(3.35);
    await pointAt(s, "text=中华人民共和国劳动合同法.pdf", 430);
    await clk.until(5.15);
    // Hover upload drop zone & buttons only — never click upload (would open OS file dialog)
    await pointAt(s, [0.175, 0.282, 0.78, 0.225], 450, 0.5, 0.55);
    await clk.until(6.8);
    await pointAt(s, [0.175, 0.282, 0.78, 0.225], 400, 0.62, 0.42);
    await clk.until(8.4);
    await pointAt(s, "button:has-text(\"选择文件上传\")", 420);
    await clk.until(9.35);
    await pointAt(s, [0.36, 0.40, 0.42, 0.04], 420, 0.4, 0.5);
    await clk.until(10.42);
  }),

  "04-ask": wrap("04-ask", async (s, clk) => {
    const log = (m) => console.log(`    [04 ${clk.at().toFixed(2)}s] ${m}`);

    // Fixed-wall-clock glide (5 steps), immune to CDP round-trip buildup during screencast
    const fastGlide = async (x, y, totalMs = 210) => {
      const x0 = s.x, y0 = s.y;
      const steps = 5;
      const t0 = Date.now();
      for (let i = 1; i <= steps; i++) {
        const p = i / steps;
        const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        const nx = x0 + (x - x0) * e;
        const ny = y0 + (y - y0) * e;
        await s.page.evaluate(([a, b]) => {
          window.__cursorTo(a, b);
        }, [nx, ny]);
        await s.page.mouse.move(nx, ny);
        const targetMs = (totalMs * i) / steps;
        await sleep(targetMs - (Date.now() - t0));
      }
      s.x = x; s.y = y;
    };

    const qClick = async (locator, afterMs = 200) => {
      await locator.waitFor({ state: "visible", timeout: 10000 });
      await locator.scrollIntoViewIfNeeded();
      const box = await locator.boundingBox();
      if (!box) return;
      const x = box.x + box.width / 2, y = box.y + box.height / 2;
      await fastGlide(x, y, 210);
      await s.page.evaluate(([a, b]) => window.__cursorRipple(a, b), [x, y]);
      await locator.click({ force: true, timeout: 8000 });
      await sleep(afterMs);
    };

    const qFill = async (locator, text, holdMs = 120) => {
      await locator.waitFor({ state: "visible", timeout: 8000 });
      await locator.fill(text);
      await sleep(holdMs);
    };

    const setDs = async (name, want) => {
      const labels = s.page.locator(".modal label").filter({ has: s.page.locator("input.checkbox") }).filter({ hasText: name });
      const n = await labels.count();
      let target = null;
      for (let i = 0; i < n; i++) {
        const cand = labels.nth(i);
        const names = await cand.locator('span[style*="flex: 1"]').allInnerTexts();
        if (names.some((t) => t.trim() === name)) { target = cand; break; }
      }
      if (!target) target = labels.first();
      await target.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
      await sleep(80);
      if ((await target.locator("input.checkbox").isChecked()) !== want) {
        const span = target.locator('span[style*="flex: 1"]').first();
        await qClick((await span.count()) ? span : target, 150);
      }
      log(`setDs(${name}) -> ${await target.locator("input.checkbox").isChecked()}`);
    };

    await seedAuth(s);
    await fastGoto(s, 'button.nav-item:has-text("智能问答")');
    log("workbench loaded");
    await clk.until(0.3);
    await qClick(s.page.locator('button.nav-item:has-text("智能问答")').first(), 250);
    await s.page.locator(".session-item").first().waitFor({ state: "visible", timeout: 8000 }).catch(() => {});
    log("smart chat open");

    await clk.until(1.4);
    await qClick(s.page.locator('button:has-text("新建会话")').first(), 220);
    await s.page.locator(".modal").first().waitFor({ state: "visible", timeout: 6000 });
    log("modal open");

    await qFill(s.page.locator(".modal input.input").first(), TEMP_SESSION_NAME, 220);
    log("name filled");
    await clk.until(2.6);
    await setDs("500题大测试", false);
    await setDs("法律法规", true);

    await clk.until(4.65);
    await qClick(s.page.locator('.modal button:has-text("创建会话")').first(), 200);
    await s.page.locator(".modal").first().waitFor({ state: "detached", timeout: 8000 }).catch(() => {});
    log("session created, active=" + (await s.page.locator(".session-item.active").first().innerText().catch(() => "?")));

    const taLoc = s.page.locator('textarea[placeholder*="输入问题"]').first();
    await taLoc.waitFor({ state: "visible", timeout: 8000 });
    await clk.until(5.6);
    // Chunked fill: 3 segments look like natural typing without per-char React re-render overhead
    const p1 = "劳动合同签约时间一年以上";
    const p2 = "未满三年的，那这样";
    await taLoc.click({ force: true });
    await qFill(taLoc, p1, 320);
    await qFill(taLoc, p1 + p2, 320);
    await qFill(taLoc, QUESTION, 200);
    log("question typed");

    await clk.until(9.85);
    await qClick(s.page.locator('button:has-text("发送")').last(), 220);
    log("send clicked");

    const bx = (0.40 + 0.42 * 0.35) * 1600, by = (0.14 + 0.28 * 0.45) * 900;
    await fastGlide(bx, by, 300);
    await clk.until(12.95);
  }),

  "05-cite": wrap("05-cite", async (s, clk) => {
    const log = (m) => console.log(`    [05 ${clk.at().toFixed(2)}s] ${m}`);

    const fastGlide = async (x, y, totalMs = 210) => {
      const x0 = s.x, y0 = s.y;
      const steps = 5;
      const t0 = Date.now();
      for (let i = 1; i <= steps; i++) {
        const p = i / steps;
        const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        const nx = x0 + (x - x0) * e;
        const ny = y0 + (y - y0) * e;
        await s.page.evaluate(([a, b]) => { window.__cursorTo(a, b); }, [nx, ny]);
        await s.page.mouse.move(nx, ny);
        await sleep((totalMs * i) / steps - (Date.now() - t0));
      }
      s.x = x; s.y = y;
    };

    const glideBox = async (bx, ms = 210, rx = 0.5, ry = 0.5) => {
      const [nx, ny, nw, nh] = bx;
      await fastGlide((nx + nw * rx) * 1600, (ny + nh * ry) * 900, ms);
    };

    await seedAuth(s);
    await fastGoto(s, 'button.nav-item:has-text("智能问答")');
    await s.page.click('button.nav-item:has-text("智能问答")');

    // Ensure 法律法规咨询 is the active session; avoid redundant click (prevents loading flash)
    const activeName = await s.page.locator(".session-item.active").first().innerText().catch(() => "");
    if (!activeName.includes(KEEP_SESSION_NAME)) {
      const item = s.page.locator('.session-item .s-name:text-is("' + KEEP_SESSION_NAME + '")').first();
      await item.waitFor({ state: "visible", timeout: 12000 });
      await item.click({ force: true });
    }
    // Wait for the ACTUAL answer text of this session, not just any cite chip
    await s.page.locator("text=试用期不得超过二个月").first().waitFor({ state: "visible", timeout: 12000 });
    log("answer text visible, active=" + activeName);

    await clk.until(1.05);
    await glideBox([0.415, 0.24, 0.30, 0.05], 210, 0.72, 0.6);
    await clk.until(2.42);

    // Click chip [0] reliably inside the active bubble
    let chip = s.page.locator(".cite-chip").filter({ hasText: /^0$/ }).last();
    if (!(await chip.count())) chip = s.page.locator(".cite-chip").last();
    const cb = await chip.boundingBox();
    if (cb) {
      await fastGlide(cb.x + cb.width / 2, cb.y + cb.height / 2, 220);
      await s.page.evaluate(([a, b]) => window.__cursorRipple(a, b), [cb.x + cb.width / 2, cb.y + cb.height / 2]);
      await chip.click({ force: true, timeout: 8000 });
    }
    log("chip clicked");

    // Wait until the trace modal is REALLY on screen
    await s.page.locator(".modal").first().waitFor({ state: "visible", timeout: 8000 });
    await s.page.locator("text=切片溯源").first().waitFor({ state: "visible", timeout: 8000 }).catch(() => {});
    log("trace modal visible");

    await clk.until(4.3);
    await glideBox([0.339, 0.343, 0.25, 0.03], 200, 0.4, 0.5);
    await clk.until(6.2);
    await glideBox([0.338, 0.388, 0.135, 0.036], 200, 0.5, 0.5);
    await clk.until(7.3);
    await glideBox([0.472, 0.392, 0.10, 0.028], 200, 0.3, 0.5);
    await clk.until(8.3);
    await glideBox([0.339, 0.433, 0.323, 0.10], 210, 0.35, 0.35);
    await clk.until(10.05);
    await glideBox([0.339, 0.433, 0.323, 0.195], 220, 0.5, 0.45);
    await clk.until(11.58);
  }),

  // 06: 质量评测 — open 出卷 & 新建跑分任务 modals and CANCEL them (never submit), then show baseline cards
  "06-eval": wrap("06-eval", async (s, clk) => {
    const log = (m) => console.log(`    [06 ${clk.at().toFixed(2)}s] ${m}`);
    const CJ = {
      modal: [0.325, 0.199, 0.35, 0.601],
      formatText: [0.335, 0.393, 0.33, 0.055],
      reviewText: [0.337, 0.275, 0.325, 0.062],
    };
    const cardLocal = [0.572, 0.293, 0.381, 0.188];
    const cardCloud = [0.183, 0.293, 0.381, 0.188];
    const card512 = [0.183, 0.496, 0.381, 0.186];

    await seedAuth(s);
    await fastGoto(s, ".ds-card");
    await clk.until(0.2);
    await qClick(s, s.page.locator('button.nav-item:has-text("质量评测")').first(), 200);
    await s.page.getByRole("button", { name: "新建跑分任务", exact: true }).first().waitFor({ state: "visible", timeout: 10000 });
    log("eval page open");

    await clk.until(2.8);
    await qClick(s, s.page.getByRole("button", { name: "出卷", exact: true }).first(), 200);
    await s.page.locator(".modal").first().waitFor({ state: "visible", timeout: 8000 });
    log("chujuan modal open");

    await clk.until(5.8);
    await glideBox(s, CJ.formatText, 200, 0.45, 0.5);
    await clk.until(8.45);
    await glideBox(s, CJ.reviewText, 200, 0.45, 0.5);

    await clk.until(11.05);
    await qClick(s, s.page.locator(".modal button").filter({ hasText: /^取消$/ }).first(), 150);
    await s.page.locator(".modal").first().waitFor({ state: "detached", timeout: 5000 }).catch(() => {});
    log("chujuan modal cancelled");

    await clk.until(11.48);
    await qClick(s, s.page.getByRole("button", { name: "新建跑分任务", exact: true }).first(), 200);
    await s.page.locator(".modal").first().waitFor({ state: "visible", timeout: 8000 });
    log("task modal open");

    await clk.until(12.05);
    await glideBox(s, [0.336, 0.168, 0.313, 0.133], 200, 0.4, 0.5);
    await clk.until(13.55);
    await qClick(s, s.page.locator(".modal button").filter({ hasText: /^取消$/ }).first(), 150);
    await s.page.locator(".modal").first().waitFor({ state: "detached", timeout: 5000 }).catch(() => {});
    log("task modal cancelled, modals left=" + await s.page.locator(".modal").count());

    await clk.until(14.4);
    await glideBox(s, cardLocal, 220, 0.3, 0.35);
    await clk.until(17.15);
    await glideBox(s, cardLocal, 200, 0.3, 0.55);
    await clk.until(20.2);
    await glideBox(s, cardCloud, 220, 0.3, 0.55);
    await clk.until(22.85);
    await glideBox(s, card512, 220, 0.3, 0.55);
    await clk.until(26.1);
  }),

  // 07: 检索调试台 — pure retrieval only (POST /api/v1/retrieval), no LLM, no userdata writes
  "07-debug": wrap("07-debug", async (s, clk) => {
    const log = (m) => console.log(`    [07 ${clk.at().toFixed(2)}s] ${m}`);
    const Q = "劳动合同签约时间一年以上未满三年的，试用期最长是多久？";

    await seedAuth(s);
    await fastGoto(s, ".ds-card");
    await clk.until(0.2);
    await qClick(s, s.page.locator('button.nav-item:has-text("检索调试台")').first(), 200);
    await s.page.locator(".rl-query").first().waitFor({ state: "visible", timeout: 10000 });
    log("debug page open");

    await clk.until(2.65);
    await glideBox(s, [0.183, 0.148, 0.372, 0.025], 220, 0.4, 0.5);

    await clk.until(6.35);
    const lawChip = s.page.locator(".rl-chip", { hasText: "法律法规" }).first();
    const clsBefore = await lawChip.getAttribute("class");
    if (!/\bon\b/.test(clsBefore || "")) {
      await qClick(s, lawChip, 180);
    }
    log("law chip on? cls=" + (await lawChip.getAttribute("class")));

    // Type question in 3 visual chunks (fast fill, never press Enter)
    const qLoc = s.page.locator(".rl-query").first();
    await qLoc.click({ force: true });
    await clk.until(7.15);
    const p1 = "劳动合同签约时间一年以上";
    const p2 = "劳动合同签约时间一年以上未满三年的，试用期";
    await qLoc.fill(p1);
    await sleep(320);
    await qLoc.fill(p2);
    await sleep(320);
    await qLoc.fill(Q);
    log("question filled");

    // Move cursor to 测试召回 button and click at ~9.65s
    const testBtn = s.page.locator('button.btn-primary').filter({ hasText: /^测试召回$/ }).first();
    const tb = await testBtn.boundingBox();
    await clk.until(9.2);
    await fastGlide(s, tb.x + tb.width / 2, tb.y + tb.height / 2, 220);
    await clk.until(9.65);
    await s.page.evaluate(([a, b]) => window.__cursorRipple(a, b), [tb.x + tb.width / 2, tb.y + tb.height / 2]);
    await testBtn.click({ force: true, timeout: 8000 });
    log("测试召回 clicked");

    // Wait until actual result card (.rl-chunk) is in DOM
    await s.page.locator(".rl-chunk").first().waitFor({ state: "visible", timeout: 20000 });
    log("FIRST .rl-chunk VISIBLE");

    // Glide to #1 card title/first line
    const card1 = s.page.locator(".rl-chunk").first();
    const c1 = await card1.boundingBox();
    if (c1) {
      await fastGlide(s, c1.x + c1.width * 0.22, c1.y + c1.height * 0.3, 220);
    }

    await clk.until(16.35);
    await glideBox(s, [0.187, 0.655, 0.4, 0.04], 210, 0.45, 0.5);
    await clk.until(19.4);
    await glideBox(s, [0.878, 0.516, 0.063, 0.031], 220, 0.5, 0.5); // hover 对比重排前 only, never click
    await clk.until(21.3);
    await glideBox(s, [0.58, 0.516, 0.1, 0.035], 200, 0.5, 0.5); // point at 已 rerank 重排 badge area
    await clk.until(22.95);
    await glideBox(s, [0.187, 0.695, 0.74, 0.082], 220, 0.35, 0.45);
    await clk.until(25.9);
  }),

  // 08: 成本看板 — read-only, cursor hover only, never touch price edit
  "08-cost": wrap("08-cost", async (s, clk) => {
    const log = (m) => console.log(`    [08 ${clk.at().toFixed(2)}s] ${m}`);
    const statRow = [0.215, 0.196, 0.71, 0.132];
    const trend = [0.215, 0.344, 0.417, 0.252];
    const byUsage = [0.642, 0.344, 0.278, 0.252];
    const byModel = [0.215, 0.614, 0.705, 0.235];
    const localRow = [0.225, 0.79, 0.686, 0.05];

    await seedAuth(s);
    await fastGoto(s, ".ds-card");
    await clk.until(0.2);
    await qClick(s, s.page.locator('button.nav-item:has-text("成本看板")').first(), 200);
    await s.page.locator("text=累计成本").first().waitFor({ state: "visible", timeout: 10000 });
    await sleep(500);
    log("cost page open");

    await clk.until(1.25);
    await glideBox(s, statRow, 220, 0.1, 0.5);
    await clk.until(4.4);
    await glideBox(s, statRow, 240, 0.5, 0.5);
    await clk.until(6.45);
    await glideBox(s, trend, 220, 0.42, 0.35);
    await clk.until(8.88);
    await glideBox(s, byUsage, 220, 0.45, 0.4);
    await clk.until(11.8);
    await glideBox(s, byModel, 240, 0.3, 0.6);
    await clk.until(14.5);
    await glideBox(s, localRow, 220, 0.84, 0.5); // point at ¥0.0000 on the local model row
    await clk.until(18.2);
    await glideBox(s, localRow, 240, 0.2, 0.5); // slide to local model name
    await clk.until(21.5);
  }),

  // 09: 模型设置 — hover only, NEVER click model switch cards / save / eye / selects. Scroll .main-scroll smoothly.
  "09-model": wrap("09-model", async (s, clk) => {
    const log = (m) => console.log(`    [09 ${clk.at().toFixed(2)}s] ${m}`);
    const modelList = [0.573, 0.182, 0.38, 0.471];
    const modelListLocal = [0.573, 0.35, 0.38, 0.28];
    const cloudOpt = [0.196, 0.683, 0.174, 0.145];
    const localOpt = [0.376, 0.683, 0.174, 0.145];

    await seedAuth(s);
    await fastGoto(s, ".ds-card");
    await clk.until(0.2);
    await qClick(s, s.page.locator('button.nav-item:has-text("模型设置")').first(), 200);
    await s.page.locator(".answer-model-opt").first().waitFor({ state: "visible", timeout: 10000 });
    await sleep(600);
    log("model page open");

    await clk.until(2.7);
    await glideBox(s, modelList, 220, 0.5, 0.35);
    await clk.until(5.6);
    await glideBox(s, modelListLocal, 220, 0.45, 0.5);
    await clk.until(8.35);
    await glideBox(s, [0.19, 0.675, 0.365, 0.16], 220, 0.5, 0.5);
    await clk.until(10.5);
    await glideBox(s, cloudOpt, 220, 0.5, 0.5); // HOVER only
    await clk.until(13.6);
    await glideBox(s, localOpt, 220, 0.5, 0.5); // HOVER only (使用中)
    await clk.until(15.95);
    await smoothScrollMain(s, 493, 950);
    log("scrolled to bottom (scrollTop=493)");

    await clk.until(17.05);
    await glideBox(s, [0.183, 0.364, 0.38, 0.153], 220, 0.45, 0.3); // 安全说明 card line 1
    await clk.until(20.0);
    await glideBox(s, [0.183, 0.364, 0.38, 0.153], 200, 0.45, 0.45);

    await clk.until(22.5);
    await glideBox(s, [0.19, 0.53, 0.765, 0.43], 240, 0.45, 0.25); // 账号与权限 header area
    await clk.until(25.15);
    await glideBox(s, [0.415, 0.758, 0.178, 0.072], 220, 0.5, 0.5); // xiaoli row: 角色=只读, 下载=禁止 (hover only, no click!)
    await clk.until(28.05);
  }),
};
