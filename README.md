# 项目演示视频自动生成工具包（给 WorkBuddy AI 用）

这是一个**给任意项目自动生成完整演示视频**的提示词与工程样板仓库。由开源引擎 [AiEmcee](https://github.com/mrigankad/AiEmcee)（Apache-2.0）驱动，配合一套已实战打磨的提示词与镜头工程模板使用。

**你只需要给 AI 两样东西：**
1. **项目的代码文件夹**（本地源码目录，AI 通过读代码理解项目功能、模块和页面结构）
2. **项目运行的浏览器地址**（项目跑起来后的访问网址，如 `http://localhost:5173`）

剩下的全由 WorkBuddy AI 自动完成：**读懂代码 → 打开浏览器侦察页面 → 编写分镜与旁白 → 语音配音 → 浏览器自动化录屏 → 合成带字幕、圆球主播与局部放大特效的完整 MP4 视频**。

---

## 成果展示（生成的完整演示视频长什么样）

下面这条 **1 分 19 秒**的视频就是用本套工程流程真实生成的样片（鑫云存储 singstor「AI 内容检索」项目，提供项目代码文件夹与运行浏览器地址后由 AI 生成），带中文女声讲解、字幕、右下角圆球主播、局部放大标注和背景音效：

https://github.com/user-attachments/assets/980b8ace-22c4-400b-90f6-11da016f86cb

想下载原画质 MP4（1600×900 · 30fps · 32.8MB）到本地看：[下载原画完整版 singstor-ai-search-demo.mp4](https://github.com/liyihe-Max/project-to-video/releases/download/v1.0/singstor-ai-search-demo.mp4)。

样片章节时间戳（拖动进度条直达）：

| 时间 | 内容 |
|---|---|
| `0:00` | AI 内容检索入口与产品定位（应用中心） |
| `0:10` | 服务运行状态、开机自启与索引位置就绪 |
| `0:20` | 大白话提问「热丝化学气相沉积是什么」并自动检索 |
| `0:34` | 展开 4 步检索过程（混合检索、重排补全、智能精排） |
| `0:45` | 引用角标与来源卡片，查看原文片段详情 |
| `0:57` | 按 NAS 目录圈定检索范围 |
| `1:07` | 索引管理统计与按账号/分组的三档权限管理 |

---

## 一键交给你的 WorkBuddy AI

把下面这段话发给对方的 **WorkBuddy**（或任意编程 AI），**把最后两处的尖括号换成你自己的项目路径和网址**即可：

```text
请帮我给项目生成一条完整的演示视频。先通过 GitHub API（https://api.github.com/repos/liyihe-Max/project-to-video/zipball/main）或 git clone 获取公开仓库 https://github.com/liyihe-Max/project-to-video ，阅读里面的 PROMPT.md 文件，并严格按 PROMPT.md 的流程在本地执行。我的项目代码文件夹是：<填代码文件夹本地路径>，项目运行浏览器地址是：<填运行访问网址，如 http://localhost:5173>。如果网站需要登录，请向我询问账号密码。
```

也可以打开 **[PROMPT.md](PROMPT.md)**，把里面的「提示词正文」复制给 AI，再把你项目的代码路径和运行地址告诉它。

### 使用时对方需要准备什么
- 本机装有 **WorkBuddy**（具备读写文件、运行终端命令的能力）。
- 项目代码在本机可读取；项目服务已在浏览器地址上跑起来并能打开（AI 会帮你做环境检查和 `doctor` 自检，缺 Node / ffmpeg / edge-tts / AiEmcee 时会指导补齐）。
- 如果网站需要登录，准备好登录账号密码（只在本机环境变量里使用，不会写进代码仓库）。

---

## 仓库里有什么

```text
.
├── README.md                        # 本文件（工具说明与成果样片展示）
├── PROMPT.md                        # ⭐ 给 WorkBuddy AI 的总控提示词（输入：代码文件夹 + 运行地址 → 输出：完整演示视频）
├── projects/lingxi-rag/             # 标准样板工程（完整演示了 9 个镜头怎么排、脚本怎么写、放大框怎么配）
│   ├── narration.json               # 样板旁白文案（演示 [beat] 停顿与 10~18 字短句节奏）
│   ├── scenes.mjs                   # 样板录屏脚本（演示免登录、绝对秒表卡点、快速光标与填入等写法）
│   ├── video.config.mjs             # 样板配置（音色语速、圆球头像、字幕、背景乐与全部 focus 放大框坐标）
│   ├── tts/                         # 样板成品配音 MP3、SRT 字幕与 durations.json 时长表（供离线重合成参考）
│   └── raw/                         # 样板 9 段原始录屏 MP4（未加字幕圆球的原始画面）
├── scripts/
│   └── gen-tts-zero-delete.mjs       # 零删除补录配音工具（改局部旁白重配时不批量删文件）
└── docs/
    ├── USER_GUIDE.md                # 中文使用手册与常见坑说明
    └── aiemcee-prompts/             # AiEmcee 官方写片提示词与旁白/镜头规范参考
```

## 技术与版权说明

- 底层视频生成引擎：[AiEmcee](https://github.com/mrigankad/AiEmcee)（Apache-2.0 License），要求 Node ≥ 20、ffmpeg；配音使用 `edge-tts`（`zh-CN-XiaoxiaoNeural` 中文女声）。
- `docs/aiemcee-prompts/` 参考文档及工程模板遵循 AiEmcee 的 Apache-2.0 许可证规范。
- 成果展示样片中的界面数据为产品演示环境数据，不包含真实个人隐私密钥；上传的样板脚本已去除内网固定 IP 与默认密码。
