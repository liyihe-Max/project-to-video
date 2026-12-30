import { defineProject } from "../../scripts/lib/defaults.mjs";

export default defineProject(import.meta.url, {
  name: "lingxi-rag-demo",
  output: "out/lingxi-rag-full-demo.mp4",

  tts: {
    voice: "zh-CN-XiaoxiaoNeural",
    rate: "+4%",
    pitch: "+0Hz",
    volume: "+0%",
    pauses: { sentence: 0.22, beat: 0.28 },
  },

  video: { width: 1600, height: 900, fps: 30 },

  capture: {
    baseUrl: process.env.BASE_URL ?? "http://127.0.0.1:8400",
    viewport: { width: 1600, height: 900 },
    deviceScaleFactor: 1,
    settleAfterNavigation: 0.6,
  },

  avatar: { enabled: true, size: 104, captions: true },

  sound: {
    music: { generate: "pad", volume: -14 },
    sfx: true,
    sfxGain: -4,
  },

  timing: {
    gap: 0.4,
    tailPad: 0.8,
    minPad: 0.5,
    introTail: 0,
    endHold: 1.6,
    fadeIn: 0.5,
    fadeOut: 0.8,
  },

  sequence: [
    {
      id: "01-intro",
      from: "capture",
      avatar: { mode: "corner", mood: "happy" },
      lowerThird: { kicker: "灵犀 RAG", title: "企业级知识引擎 · 数据不出内网" },
      focus: [
        { at: 0.3, until: 2.85, box: [0.365, 0.255, 0.27, 0.13], zoom: 1.45, label: "公司内部的智能知识库" },
        { at: 3.2, until: 5.35, box: [0.375, 0.249, 0.25, 0.30], zoom: 1.2, label: "提问就能出答案" },
        { at: 5.45, until: 7.5, box: [0.365, 0.375, 0.27, 0.065], zoom: 1.5, label: "权限分明 · 数据不出内网" },
      ],
    },
    {
      id: "02-login",
      from: "capture",
      avatar: { mode: "corner", mood: "focused" },
      lowerThird: { kicker: "开始使用", title: "账号密码登录工作台" },
      focus: [
        { at: 0.45, until: 2.68, box: [0.375, 0.425, 0.25, 0.185], zoom: 1.4, label: "输入用户名和密码" },
        { at: 2.78, until: 3.85, box: [0.375, 0.60, 0.25, 0.075], zoom: 1.5, label: "点击登录" },
      ],
    },
    {
      id: "03-kb",
      from: "capture",
      avatar: { mode: "corner", mood: "happy" },
      lowerThird: { kicker: "知识库", title: "法律法规库 · 原文已解析入库" },
      focus: [
        { at: 2.1, until: 5.0, box: [0.18, 0.62, 0.78, 0.25], zoom: 1.25, label: "5 份法律原文 · 全部解析完成" },
        { at: 5.15, until: 8.25, box: [0.175, 0.282, 0.78, 0.225], zoom: 1.22, label: "上传 PDF、Word、图片等文件" },
        { at: 8.4, until: 10.4, box: [0.18, 0.38, 0.55, 0.13], zoom: 1.35, label: "自动解析建成资料库" },
      ],
    },
    {
      id: "04-ask",
      from: "capture",
      avatar: { mode: "corner", mood: "focused" },
      lowerThird: { kicker: "智能问答", title: "大白话提问 · 本地模型生成" },
      focus: [
        { at: 0.15, until: 1.35, box: [0.007, 0.175, 0.129, 0.041], zoom: 1.6, label: "进入智能问答" },
        { at: 1.45, until: 2.55, box: [0.154, 0.082, 0.138, 0.039], zoom: 1.6, label: "新建会话" },
        { at: 2.65, until: 5.05, box: [0.339, 0.383, 0.323, 0.26], zoom: 1.3, label: "勾选「法律法规」知识库" },
        { at: 5.35, until: 9.8, box: [0.398, 0.84, 0.46, 0.08], zoom: 1.3, label: "用大白话直接提问" },
        { at: 9.85, until: 10.95, box: [0.78, 0.86, 0.16, 0.12], zoom: 1.5, label: "点击发送" },
        { at: 11.0, until: 12.92, box: [0.40, 0.13, 0.42, 0.32], zoom: 1.2, label: "生成回答并标出引用编号" },
      ],
    },
    {
      id: "05-cite",
      from: "capture",
      avatar: { mode: "corner", mood: "happy" },
      lowerThird: { kicker: "引用溯源", title: "每句结论都有原文可查" },
      focus: [
        { at: 1.2, until: 2.4, box: [0.405, 0.22, 0.40, 0.14], zoom: 1.3, label: "结论：试用期不得超过二个月" },
        { at: 4.2, until: 11.5, box: [0.32, 0.315, 0.36, 0.37], zoom: 1.3, label: "切片溯源：文件、页码、原文一目了然" },
      ],
    },
    {
      id: "06-eval",
      from: "capture",
      avatar: { mode: "corner", mood: "focused" },
      lowerThird: { kicker: "质量评测", title: "用真实成绩证明答得准" },
      focus: [
        { at: 0.2, until: 2.75, box: [0.007, 0.215, 0.129, 0.045], zoom: 1.6, label: "进入质量评测" },
        { at: 5.8, until: 8.45, box: [0.335, 0.393, 0.33, 0.055], zoom: 1.35, label: "支持八种常见格式（含图片 OCR）" },
        { at: 8.45, until: 11.05, box: [0.336, 0.273, 0.328, 0.08], zoom: 1.35, label: "逐字质检 + 双盲复核（另一模型交叉核对）" },
        { at: 11.95, until: 13.5, box: [0.325, 0.06, 0.35, 0.35], zoom: 1.22, label: "新建跑分：选知识库和现成考卷" },
        { at: 14.4, until: 17.15, box: [0.18, 0.258, 0.78, 0.225], zoom: 1.15, label: "历史实测成绩（银行基准库 100 份文档）" },
        { at: 17.15, until: 20.2, box: [0.572, 0.293, 0.381, 0.188], zoom: 1.3, label: "本地检索：正确率 92%（当前最优）" },
        { at: 20.2, until: 22.85, box: [0.183, 0.293, 0.381, 0.188], zoom: 1.3, label: "全云端：正确率 86%" },
        { at: 22.85, until: 26.05, box: [0.183, 0.496, 0.381, 0.186], zoom: 1.3, label: "切片过大（512）：正确率反降到 68%" },
      ],
    },
    {
      id: "07-debug",
      from: "capture",
      avatar: { mode: "corner", mood: "focused" },
      lowerThird: { kicker: "检索调试台", title: "不经过大模型 · 只看检索召回" },
      focus: [
        { at: 0.2, until: 2.6, box: [0.007, 0.258, 0.129, 0.045], zoom: 1.6, label: "进入检索调试台" },
        { at: 2.65, until: 6.25, box: [0.18, 0.13, 0.58, 0.06], zoom: 1.3, label: "分清「没召回」还是「召回了没答好」" },
        { at: 6.3, until: 9.5, box: [0.19, 0.225, 0.55, 0.145], zoom: 1.22, label: "勾选「法律法规」库并输入问题" },
        { at: 9.55, until: 10.6, box: [0.876, 0.234, 0.064, 0.041], zoom: 1.55, label: "点击测试召回" },
        { at: 10.6, until: 16.35, box: [0.183, 0.5, 0.77, 0.285], zoom: 1.18, label: "结果刷出：第 1 名就是劳动合同法原文" },
        { at: 16.35, until: 19.4, box: [0.188, 0.668, 0.335, 0.036], zoom: 1.5, label: "综合分 / 向量分 / 词面分都标清楚" },
        { at: 19.4, until: 22.95, box: [0.183, 0.5, 0.77, 0.105], zoom: 1.22, label: "已 rerank 重排 · 还能一键对比重排前" },
        { at: 22.95, until: 25.85, box: [0.183, 0.62, 0.77, 0.168], zoom: 1.22, label: "第十九条原文高亮命中，核对一眼便知" },
      ],
    },
    {
      id: "08-cost",
      from: "capture",
      avatar: { mode: "corner", mood: "happy" },
      lowerThird: { kicker: "成本看板", title: "每笔调用有账 · 本地模型零成本" },
      focus: [
        { at: 0.2, until: 1.25, box: [0.007, 0.302, 0.129, 0.045], zoom: 1.6, label: "进入成本看板" },
        { at: 1.9, until: 6.3, box: [0.215, 0.196, 0.71, 0.132], zoom: 1.22, label: "累计成本 / 调用次数 / Token / 耗时全记录" },
        { at: 6.45, until: 8.88, box: [0.215, 0.344, 0.417, 0.252], zoom: 1.3, label: "每日成本趋势" },
        { at: 8.88, until: 11.8, box: [0.642, 0.344, 0.278, 0.252], zoom: 1.32, label: "按用途拆分：钱花在哪项功能" },
        { at: 11.8, until: 21.45, box: [0.225, 0.800, 0.686, 0.042], zoom: 1.35, label: "内网本地模型：调用 2,830 次，成本 ¥0.0000" },
      ],
    },
    {
      id: "09-model",
      from: "capture",
      avatar: { mode: "corner", mood: "happy" },
      lowerThird: { kicker: "模型设置", title: "模型可切换 · 密钥有掩码 · 权限可管" },
      focus: [
        { at: 0.2, until: 2.65, box: [0.007, 0.345, 0.129, 0.045], zoom: 1.6, label: "进入模型设置" },
        { at: 2.7, until: 5.6, box: [0.573, 0.182, 0.38, 0.471], zoom: 1.2, label: "模型清单（只读）：云端与内网一目了然" },
        { at: 5.6, until: 8.35, box: [0.573, 0.35, 0.38, 0.28], zoom: 1.25, label: "Embedding 与 Rerank 都在内网本地跑" },
        { at: 8.35, until: 10.5, box: [0.19, 0.675, 0.365, 0.16], zoom: 1.25, label: "回答模型二选一（全局生效）" },
        { at: 10.5, until: 13.6, box: [0.196, 0.683, 0.174, 0.145], zoom: 1.35, label: "公网模型：DeepSeek-V3.1 · 准确率基准" },
        { at: 13.6, until: 16.85, box: [0.376, 0.683, 0.174, 0.145], zoom: 1.35, label: "内网模型：使用中 · 数据不出内网 · 零成本" },
        { at: 17.05, until: 22.5, box: [0.183, 0.364, 0.38, 0.153], zoom: 1.35, label: "API Key 只存服务端，页面只显示掩码" },
        { at: 22.5, until: 25.2, box: [0.19, 0.54, 0.5, 0.19], zoom: 1.2, label: "账号与权限：按角色和下载权限分开管" },
        { at: 25.2, until: 28.05, box: [0.426, 0.772, 0.164, 0.048], zoom: 1.5, label: "只读角色：只能浏览问答，禁止下载" },
      ],
    },
  ],
});
