// Zero-deletion narration builder for scenes 06~09 only.
// Uses AiEmcee's exact prosodyFor + masterChain pipeline, leaves part files on disk (never rmSync).
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import fs from "node:fs";
import path from "node:path";

import { pathToFileURL } from "node:url";
const AIEMCEE_HOME = process.env.AIEMCEE_HOME ?? process.cwd();
const { masterChain, prosodyFor, splitLine, spokenText } = await import(pathToFileURL(path.join(AIEMCEE_HOME, "scripts/lib/delivery.mjs")).href);
const { ff, ffAsync, pool, probe } = await import(pathToFileURL(path.join(AIEMCEE_HOME, "scripts/lib/ffmpeg.mjs")).href);

const execFileAsync = promisify(execFile);
const ROOT = process.env.PROJECT_DIR ?? path.join(AIEMCEE_HOME, "projects/lingxi-rag");
const ttsDir = path.join(ROOT, "tts");
const voice = "zh-CN-XiaoxiaoNeural";
const tts = { voice, rate: "+4%", pitch: "+0Hz", volume: "+0%", pauses: { sentence: 0.22, beat: 0.28 } };
const pauses = tts.pauses;
const HEAD = 0.06;
const TAIL = 0.12;

const lines = [
  {
    id: "06-eval",
    delivery: "explain",
    text: "系统还能给答题水平自动打分。[beat]点出卷，直接拿文档生成考卷。[beat]八种常见格式都能出考题。[beat]题目还会交给另一个模型交叉核对。[beat]新建跑分选好库和考卷就能测。[beat]不用凭感觉，这里有实测成绩。[beat]本地检索正确率达到百分之九十二。[beat]比全云端的百分之八十六还准。[beat]切片也不是越大越好，太大反掉分。",
  },
  {
    id: "07-debug",
    delivery: "explain",
    text: "那答错了，到底是谁的问题呢。[beat]来检索调试台，只查资料不让模型答题。[beat]勾上法律法规库，输入刚才那个问题。[beat]点测试召回，直接把原文翻出来看。[beat]你看第一名，就是劳动合同法第十九条。[beat]每段资料都标了向量分和词面分。[beat]系统还做了二次重排，把最准的排最前。[beat]答错题来这里一查，原因就清楚了。",
  },
  {
    id: "08-cost",
    delivery: "explain",
    text: "大家关心的花了多少钱，这里全记着。[beat]每笔模型调用的花费和耗时都有账。[beat]这里能看到每天的开销变化，[beat]还能看钱具体花在了哪项功能上。[beat]重点看这一行，内网本地模型。[beat]跑了两千八百多次，成本是零元。[beat]数据不出公司内网，日常用还不花调用费。",
  },
  {
    id: "09-model",
    delivery: "explain",
    text: "最后看管理员用的模型设置。[beat]这里列着系统正在用的所有模型。[beat]找资料的模型都在内网本地跑。[beat]回答模型可以二选一。[beat]选公网模型，走的是准确率基准。[beat]选内网模型，资料不出内网还免费。[beat]接口密钥只存在服务器上，[beat]页面上只显示掩码，安全放心。[beat]下面的账号权限也能分开管，[beat]只读账号只能看，不能下载资料。",
  },
];

async function speak(text, prosody, dest) {
  for (let attempt = 1; ; attempt++) {
    try {
      await execFileAsync("edge-tts", [
        "--voice", voice,
        `--rate=${prosody.rate}`,
        `--pitch=${prosody.pitch}`,
        `--volume=${prosody.volume}`,
        "--text", text,
        "--write-media", dest,
      ], { windowsHide: true });
      if (!fs.existsSync(dest) || fs.statSync(dest).size === 0) throw new Error("empty audio");
      return;
    } catch (e) {
      if (attempt >= 6) throw e;
      console.warn(`  edge-tts retry ${attempt}/5 for "${text.slice(0, 10)}"`);
      await new Promise((r) => setTimeout(r, 800 * attempt));
    }
  }
}

function gapWav(seconds, dest) {
  ff(["-f", "lavfi", "-i", "anullsrc=channel_layout=mono:sample_rate=48000", "-t", seconds.toFixed(3), "-y", dest]);
  return dest;
}

function toSrt(cues) {
  const stamp = (s) => {
    const ms = Math.round(s * 1000);
    const h = String(Math.floor(ms / 3600000)).padStart(2, "0");
    const m = String(Math.floor((ms % 3600000) / 60000)).padStart(2, "0");
    const sec = String(Math.floor((ms % 60000) / 1000)).padStart(2, "0");
    return `${h}:${m}:${sec},${String(ms % 1000).padStart(3, "0")}`;
  };
  return cues.map((c, i) => `${i + 1}\n${stamp(c.start)} --> ${stamp(c.end)}\n${c.text}\n`).join("\n");
}

async function renderLine(line) {
  const parts = splitLine(line.text, pauses);
  // Unique non-reset dir per run: NO deletion
  const work = path.join(ttsDir, ".parts-06-09", `${line.id}-${Date.now()}`);
  fs.mkdirSync(work, { recursive: true });
  const intent = line.delivery ?? "explain";

  const pieces = [gapWav(HEAD, path.join(work, "head.wav"))];
  const cues = [];
  let t = HEAD;

  const takes = await Promise.all(parts.map(async (part, i) => {
    const raw = path.join(work, `${i}.mp3`);
    const wav = path.join(work, `${i}.wav`);
    await speak(part.text, prosodyFor(tts, intent, i, parts.length, part.text), raw);
    await ffAsync([
      "-i", raw,
      "-af",
      "silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.02," +
        "areverse,silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.04,areverse",
      "-ar", "48000", "-ac", "1", "-y", wav,
    ]);
    return wav;
  }));

  parts.forEach((part, i) => {
    const d = probe(takes[i]);
    pieces.push(takes[i]);
    cues.push({ start: t, end: t + d, text: part.text });
    t += d;
    if (part.pauseAfter > 0) {
      pieces.push(gapWav(part.pauseAfter, path.join(work, `gap-${i}.wav`)));
      t += part.pauseAfter;
    }
  });
  pieces.push(gapWav(TAIL, path.join(work, "tail.wav")));

  const list = path.join(work, "list.txt");
  fs.writeFileSync(list, pieces.map((p) => `file '${p.split(path.sep).join("/")}'`).join("\n"));
  const joined = path.join(work, "joined.wav");
  ff(["-f", "concat", "-safe", "0", "-i", list, "-c", "copy", "-y", joined]);
  const mp3 = path.join(ttsDir, `${line.id}.mp3`);
  const srt = path.join(ttsDir, `${line.id}.srt`);
  ff(["-i", joined, "-af", masterChain(tts.master), "-ar", "48000", "-ac", "1", "-c:a", "libmp3lame", "-b:a", "192k", "-y", mp3]);

  fs.writeFileSync(srt, toSrt(cues));
  const takeKey = JSON.stringify({
    v: 2, text: line.text, voice, rate: tts.rate, pitch: tts.pitch, volume: tts.volume,
    intent, preset: null, contour: null, pauses, master: tts.master ?? null,
  });
  fs.writeFileSync(path.join(ttsDir, `${line.id}.take.json`), takeKey);
  fs.writeFileSync(path.join(ttsDir, `${line.id}.txt`), spokenText(line.text));
  const seconds = Math.round(probe(mp3) * 1000) / 1000;
  console.log(`BUILT ${line.id}: ${seconds}s (${parts.length} cues)`);
  return { id: line.id, seconds };
}

const results = await pool(lines, 2, renderLine);
const durationsPath = path.join(ttsDir, "durations.json");
const durations = JSON.parse(fs.readFileSync(durationsPath, "utf8"));
for (const r of results) durations[r.id] = r.seconds;
fs.writeFileSync(durationsPath, `${JSON.stringify(durations, null, 2)}\n`);
console.log("durations.json updated:", JSON.stringify(durations));
const total = Object.values(durations).reduce((a, b) => a + b, 0);
console.log(`Total narration: ${total.toFixed(1)}s, + 9*gap(0.4)=3.6s + endHold(1.6)=1.6s => ~${(total + 3.6 + 1.6).toFixed(1)}s film`);
