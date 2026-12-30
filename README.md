# 灵犀 RAG 演示视频 · 成果展示与 AI 自动录片工程

这是一个**纯演示视频工程仓库**：收录了「灵犀 RAG」完整产品演示视频的**成片成果**、**全部录屏脚本与镜头配置**、**配音与字幕素材**、**原始录屏片段**，以及一份给 **WorkBuddy AI** 直接使用的**复刻提示词**。

> 仓库内**不包含灵犀 RAG 业务系统代码**。想直接看视频，点开下面播放器即可；想让 AI 下载、重合成或给你的项目录同款片，直接看下方「一键交给 AI」。

---

## 成果展示 1：完整版演示视频（2 分 34 秒 · 六大模块全覆盖）

带中文语音讲解、字幕、圆球主播与局部放大特效，覆盖**知识库问答 → 引用溯源 → 质量评测 → 检索调试台 → 成本看板 → 模型设置与账号权限**。

https://github.com/user-attachments/assets/f4668a59-f1ec-4740-ae61-933333d9915a

**章节时间戳**（拖动进度条直达对应模块）：

| 时间 | 内容 |
|---|---|
| `0:00` | 项目简介与登录进入 |
| `0:14` | 知识库管理（上传文档与解析） |
| `0:25` | 新建会话并提问 |
| `0:38` | 点击引用编号，溯源原文切片 |
| `0:50` | **质量评测**（文档出卷、交叉复核、批量跑分） |
| `1:17` | **检索调试台**（召回与重排分数拆解） |
| `1:43` | **成本看板**（开销统计与本地模型零调用成本） |
| `2:05` | **模型设置与账号权限**（本地推理配置与只读权限演示） |

## 成果展示 2：日常精简版（50 秒 · 快节奏概览）

适合开场暖场、群聊快速预览，聚焦登录、知识库、智能问答与引用溯源主链路。

https://github.com/user-attachments/assets/8f0720ba-7f29-4c08-b7f5-f36e63cc1733

---

## 视频文件下载（高清原画 / 本地收藏 / AI 自动下载）

所有成片也上传在 **[Release v1.0](https://github.com/liyihe-Max/lingxi-rag-demo-video/releases/tag/v1.0)** 中，以下直链可直接下载到本地：

| 视频版本 | 大小 | 特点 | 下载直链 |
|---|---|---|---|
| **原画完整版** | 83.4 MB | 1600×900 · 30fps · 最高画质（推荐下载后用本地播放器看，拖动最快） | [下载 lingxi-rag-full-hd.mp4](https://github.com/liyihe-Max/lingxi-rag-demo-video/releases/download/v1.0/lingxi-rag-full-hd.mp4) |
| **日常精简版** | 25.6 MB | 50 秒快节奏版本，原始码率 | [下载 lingxi-rag-50s.mp4](https://github.com/liyihe-Max/lingxi-rag-demo-video/releases/download/v1.0/lingxi-rag-50s.mp4) |
| **网页流畅版** | 9.3 MB | 1600×900，网页拖动极快（上方第一个内嵌播放器就是它） | [下载 lingxi-rag-full-smooth.mp4](https://github.com/liyihe-Max/lingxi-rag-demo-video/releases/download/v1.0/lingxi-rag-full-smooth.mp4) |

---

## 一键交给 AI：用提示词让 WorkBuddy 下载并使用本项目

**最简单的用法（一句话搞定）**：把下面这句话原样发给你的 **WorkBuddy**（或其他编程 AI）：

```text
请帮我完成一个演示视频工程任务：先通过 GitHub API（https://api.github.com/repos/liyihe-Max/lingxi-rag-demo-video/zipball/main）或 git clone 获取公开仓库 https://github.com/liyihe-Max/lingxi-rag-demo-video ，阅读里面的 PROMPT.md 文件，然后严格按 PROMPT.md 里的指引帮我在本地执行。开始前先问我想要哪种模式。
```

也可以打开 **[PROMPT.md](PROMPT.md)**，把里面的「提示词正文」整段复制给 AI。AI 会自动引导你选择三种模式之一：

1. **直接下载成片视频到本地**：无需安装任何环境，AI 下载原画/精简版 MP4 并验证文件完整可播。
2. **在本地重合成或二次创作**：用仓库自带的 9 段原始录屏 + 成品配音字幕 + 镜头特效配置，在本地 **AiEmcee** 引擎上**不用重新录屏、不用连接灵犀服务器**，约 2~3 分钟重新合成出带圆球、字幕、背景乐的完整视频，也可以改字幕样式、背景乐、放大框文案后重出片（本流程已实测通过）。
3. **换网站 / 重录同款视频**：AI 参考现成的镜头脚本和参数模板，按你提供的新网站地址与功能亮点改写成新脚本，给你的项目录一条同款风格的讲解视频。若你的电脑已部署灵犀 RAG（或可访问目标内网），也能原样重录这 9 个镜头。

---

## 目录结构说明

```text
.
├── README.md                        # 本文件（成果展示与下载入口）
├── PROMPT.md                        # ⭐ 给 WorkBuddy AI 的总控提示词（三种模式自动引导）
├── projects/lingxi-rag/             # 标准 AiEmcee 工程目录（可直接复制到 AiEmcee 的 projects/ 下）
│   ├── narration.json               # 9 镜中文旁白文案（[beat] 控制停顿）
│   ├── scenes.mjs                   # 9 镜浏览器自动化录屏脚本（已去除硬编码内网 IP 与默认密码）
│   ├── video.config.mjs             # 音色语速、圆球头像、字幕、背景乐与全部放大框坐标配置
│   ├── tts/                         # 9 段成品旁白 MP3、SRT 字幕、take 参数与 durations.json 时长表
│   └── raw/                         # 9 段原始录屏 MP4（未加字幕圆球的干净画面，共约 28MB）
├── scripts/
│   └── gen-tts-zero-delete.mjs       # 零删除补录配音脚本（防误删碎片文件，支持环境变量指定路径）
└── docs/
    ├── USER_GUIDE.md                # 详细中文使用手册与常见问题
    └── aiemcee-prompts/             # AiEmcee 官方写片提示词与旁白/镜头规范参考
```

## 技术与版权说明

- 视频生成引擎使用开源项目 **[AiEmcee](https://github.com/mrigankad/AiEmcee)**（Apache-2.0 License，需 Node ≥ 20、ffmpeg；重新配音时另需 Python 包 `edge-tts`）。
- `docs/aiemcee-prompts/` 目录内的参考文档及 `projects/lingxi-rag/` 下的工程配置遵循 AiEmcee 的 Apache-2.0 许可证规范，版权归原作者及本项目整理者所有。
- 演示画面中的界面数据为产品演示环境数据，不包含真实个人隐私密钥。
