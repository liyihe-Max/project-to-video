# PROMPT · 给 WorkBuddy AI 的使用与复刻提示词

## 人类怎么用最省事？（两种方式任选）

- **方式 A（最省事，推荐）**：直接把这句话发给你的 **WorkBuddy**（或任意编程 AI）：

  > 请阅读公开仓库 https://github.com/liyihe-Max/lingxi-rag-demo-video 根目录里的 `PROMPT.md` 文件（可用 GitHub API `https://api.github.com/repos/liyihe-Max/lingxi-rag-demo-video/contents/PROMPT.md` 读取，或先克隆仓库），严格按照里面的提示词指引帮我在本地完成演示视频任务。开始前先问我选哪种模式。

- **方式 B**：打开下面的「提示词正文」，整段复制粘贴到 WorkBuddy 对话框发送。

---

## 提示词正文（复制以下全部内容给 AI）

````text
你是我的「演示视频制作与工程复刻工程师」。现在请帮我在本地电脑（WorkBuddy 环境）完成「灵犀 RAG 演示视频」相关的下载、使用或制作任务。

# 一、两个固定来源（已公开，一般无需登录或令牌）
1. 素材与工程仓库（GitHub 公开仓库）：
   - 网页地址：https://github.com/liyihe-Max/lingxi-rag-demo-video
   - API 地址：https://api.github.com/repos/liyihe-Max/lingxi-rag-demo-video
   - 里面有：成片介绍页 README.md、9 镜录屏脚本 scenes.mjs、镜头配置 video.config.mjs、旁白文案 narration.json、成品配音与字幕 tts/、9 段原始录屏 raw/、配音补录脚本 scripts/、中文手册 docs/USER_GUIDE.md。
2. 开源视频生成引擎 AiEmcee（Apache-2.0）：
   - GitHub：https://github.com/mrigankad/AiEmcee
   - API：https://api.github.com/repos/mrigankad/AiEmcee

# 二、第一步先确认我要的模式（若我消息里已指定模式则直接执行，不要重复问）
请问我选下面哪个模式（给出 1、2、3 简短选项让我回一个数字即可）：
- 模式 1【直接下载现成视频到本地】：不装任何工具，最快拿到成片 MP4 视频文件并验证可播放。
- 模式 2【本地重新合成 / 二次创作视频】：下载原始录屏 + 配音字幕 + 配置，在本地 AiEmcee 引擎上重新合成成片（无需录屏、无需连接灵犀服务器）；也可以改字幕样式/背景乐/放大框文案后再出片。
- 模式 3【重录画面（原样重录或给我的网站录同款）】：在运行中的网站上用浏览器自动化重新录屏（可重录灵犀 RAG，也可给我自己的网站录一条同款风格视频）。

# 三、通用下载与工具准备方法（下载仓库文件优先按以下顺序，避开网络坑）
注意：部分网络环境下 raw.githubusercontent.com 无法访问，所以读取/下载本仓库文件不要依赖 raw 域名：

【下载本仓库（lingxi-rag-demo-video）】按优先级尝试：
1. 首选：通过 GitHub API 下载整包 ZIP（单请求、不走 raw 域名）：
   用下面的 Python 标准库脚本下载并解压（无需安装第三方库，自动走系统代理）：

   import os, urllib.request, zipfile, io
   url = "https://api.github.com/repos/liyihe-Max/lingxi-rag-demo-video/zipball/main"
   req = urllib.request.Request(url, headers={"User-Agent": "WorkBuddy-Agent", "Accept": "application/vnd.github+json"})
   with urllib.request.urlopen(req, timeout=120) as r:
       data = r.read()
   with zipfile.ZipFile(io.BytesIO(data)) as z:
       z.extractall("D:/lingxi-video-work")  # 可换成我指定的本地目录
   print("解压完成，字节数：", len(data))

2. 备选：git clone --depth 1 https://github.com/liyihe-Max/lingxi-rag-demo-video.git（如果 git 报代理或连接问题，换方式 1）。
3. 若只需读单个文本文件：用 GET https://api.github.com/repos/liyihe-Max/lingxi-rag-demo-video/contents/<相对路径>?ref=main 返回的 base64 content 解码。

【下载 AiEmcee 引擎】（仅模式 2、3 需要）：
1. git clone --depth 1 https://github.com/mrigankad/AiEmcee.git （若 git 不通，同样用 https://api.github.com/repos/mrigankad/AiEmcee/zipball 下载 zip 解压）。
2. 环境自检：确认 Node 版本 ≥ 20（node -v），ffmpeg 可用（ffmpeg -version，若缺则先帮我安装或告诉我安装方式并征得同意）。
3. 在 AiEmcee 根目录执行 npm run setup（安装固定版本依赖和 Chromium 浏览器）。
4. 把本仓库里的 projects/lingxi-rag 整个文件夹复制到 AiEmcee 仓库的 projects/lingxi-rag 下（形成 <AiEmcee>/projects/lingxi-rag/video.config.mjs 等结构）。
   重要：必须保持 projects/lingxi-rag 这一层级，因为 video.config.mjs 内部使用相对路径 ../../scripts/lib/defaults.mjs 导入引擎模块，层级错了会报模块找不到！
5. 自检：在 AiEmcee 根目录运行 node bin/aiemcee.mjs doctor --project projects/lingxi-rag ，根据 doctor 输出补齐缺失工具（如需 pip install edge-tts 等先告诉我）。

# 四、各模式具体执行流程与验收标准

## 模式 1：直接下载现成视频到本地
从我提供的直链下载（优先下载到我指定的目录；未指定则问我想存哪）：
- 原画完整版（2 分 34 秒，83.4 MB，最高画质）：
  https://github.com/liyihe-Max/lingxi-rag-demo-video/releases/download/v1.0/lingxi-rag-full-hd.mp4
- 50 秒日常精简版（25.6 MB）：
  https://github.com/liyihe-Max/lingxi-rag-demo-video/releases/download/v1.0/lingxi-rag-50s.mp4
- 网页流畅版（9.3 MB，小体积秒播）：
  https://github.com/liyihe-Max/lingxi-rag-demo-video/releases/download/v1.0/lingxi-rag-full-smooth.mp4

执行要求：
- 下载后核对文件字节大小与上表一致（三个精确字节数分别为 83454775、25614906、9337117）。
- 若有 ffprobe，运行 ffprobe -v error -show_entries format=duration:stream=codec_name -of json <文件路径> 确认视频流 h264、音频流 aac 正常。
- 最后把本地文件绝对路径告诉我，并询问是否直接打开播放。

## 模式 2：本地重合成 / 二次创作（不重录画面、无需灵犀服务器）
此模式核心素材已随仓库提供：projects/lingxi-rag/raw/ 内 9 段原始录屏 MP4 + projects/lingxi-rag/tts/ 内 9 段成品 MP3 配音、SRT 字幕与 durations.json + video.config.mjs 镜头特效配置。
本流程已实测：仅凭这些文件放进干净的 projects/lingxi-rag/ 目录（无需历史 work 缓存），AiEmcee 的 compose 会自动根据 durations.json 重建时间轴并渲染合成。

步骤：
1. 按上面第三节完成仓库下载、AiEmcee 安装及目录放置（确保 raw/ 里 9 个 MP4 与 tts/ 里 28 个文件齐全）。
2. 不重新配音、不重新录屏，直接执行合成（在 AiEmcee 根目录运行）：
   - 快速出片测试（约 2~3 分钟）：node bin/aiemcee.mjs compose --project projects/lingxi-rag --fast
   - 高清母版出片（更慢、体积更大）：node bin/aiemcee.mjs compose --project projects/lingxi-rag
   - 若 ffmpeg 不在默认 PATH，先把本机 ffmpeg 的 bin 目录加到当前终端 PATH 再运行。
3. 产出位置：<AiEmcee>/projects/lingxi-rag/out/lingxi-rag-full-demo.mp4（同名 jpg 为封面，review 目录有抽帧拼图）。
4. 如果我要二创，按以下规则改完再重跑 compose：
   - 改放大框位置/文案/出现时间、圆球情绪、下三分之一标题、背景音乐音量：改 video.config.mjs 里 sequence 对应镜头的 focus / lowerThird / avatar / sound 字段。
   - 改画面局部：直接替换 raw/<镜头ID>.mp4 视频素材（镜头 ID 为 01-intro、02-login、03-kb、04-ask、05-cite、06-eval、07-debug、08-cost、09-model）。
   - 改旁白文字并重新配音（需要 edge-tts 和联网）：改 narration.json 后运行 node bin/aiemcee.mjs narrate --project projects/lingxi-rag 更新 tts/ 与 durations.json，再跑 compose。注意：旁白变长时合成画面会自动拉伸适配，但若时长变化很大建议配合模式 3 重录画面。
5. 验收标准（必须验证后汇报）：
   - 输出文件存在；ffprobe 显示 duration 约 153.96 秒（误差 < 1 秒），width=1600, height=900。
   - 用 ffmpeg 在 10s、60s、135s 各抽一帧 JPG 查看（或让我查看），确认画面不是黑屏且字幕可见。

## 模式 3：重录画面（原样重录灵犀 RAG，或给我的网站录同款）
先问我 4 个问题（如果我要录灵犀原片且环境已在，只问缺少的项）：
A. 要录哪个网站？目标网址 BASE_URL 是什么？（本仓库默认示例值已改为 http://127.0.0.1:8400，请按实际情况设置）
B. 登录账号与密码是什么？（提醒我不要贴在公开群聊里，只在本地环境变量中使用）
C. 想展示哪些模块/亮点？是否沿用现有 9 镜顺序（片头→登录→知识库→提问→引用溯源→质量评测→检索调试台→成本看板→模型权限）还是增删/换顺序？
D. 是否保留中文女声（zh-CN-XiaoxiaoNeural）与右下角圆球头像？

准备与安全纪律（重要）：
- 录屏前确认目标网站已在浏览器稳定运行，尽量用生产/稳定模式（开发模式红屏报错会污染画面）。
- 我提供的密码只通过环境变量传递：Windows 终端设置 LINGXI_USER、LINGXI_PASS、BASE_URL 三个环境变量（Bash 终端用 export LINGXI_USER=... LINGXI_PASS=... BASE_URL=...）。scenes.mjs 已设计成只从环境变量读 LINGXI_PASS（密码为空会主动报错提醒），绝不把密码写回仓库文件！
- 若原样重录灵犀 RAG：确保目标实例已有「法律法规」知识库（含劳动合同法 PDF 等已解析文档）且库内问答能正常出结果；执行录屏时不要人工抢鼠标键盘。
- 不要点任何不可恢复的「删除」「确认跑分扣费」等按钮；演示弹窗脚本里默认点「取消」关闭。录屏前先小步侦察（用浏览器截图确认按钮选择器对得上）。

原样重录命令（在 AiEmcee 根目录，先确保 tts/durations.json 与画面时长匹配；若重新 narrate 配音了必须重跑 capture）：
1. 若文案未改、直接用现成配音：跳过 narrate。
2. 若修改了文案：node bin/aiemcee.mjs narrate --project projects/lingxi-rag
3. 录屏（全量或单镜调试）：node bin/aiemcee.mjs capture --project projects/lingxi-rag （单镜加 --only 06-eval）
4. 合成：node bin/aiemcee.mjs compose --project projects/lingxi-rag

如果是给我自己的新网站录同款（改写 scenes.mjs）：
- 复制 projects/lingxi-rag 为新目录如 projects/my-app，按我的 4 个回答改写 narration.json、video.config.mjs 和 scenes.mjs 的选择器与网址路径；配音音色等参数可参考 docs/aiemcee-prompts/ 里的官方规范。
- 改写镜头动作时必须遵守以下 8 条实测经验（这条片踩坑总结出来的铁律）：
  1. 字幕与旁白：每个 [beat] 分句控制在 10~18 个汉字左右，长句不拆开会导致右下角字幕折行断词。
  2. 动作时钟：用 scenes.mjs 里 makeClock() 的 clk.until(sec) 绝对秒表对齐配音时间点；不要在慢循环里累积相对 sleep，否则录屏高负载下动作会越来越滞后。
  3. 输入与光标提速：录屏高负载时，不要对每个汉字用慢速 pressSequentially（中文打几秒会导致动作错位），用 locator.fill() 一次性填入中文；光标滑入用短耗时（约 0.21 秒、少量插值步）完成，再点 __cursorRipple 涟漪反馈。
  4. 复选框点击：不要 force 点击隐藏的 input 复选框（会发生双切换抵消），要点击 label 内的文字节点，点完必须读取 input.isChecked() 核验状态符合预期。
  5. 免登录与稳定性：每个镜头独立浏览器上下文时用接口获取 token 预写 localStorage（参考 scenes.mjs 的 seedAuth），进入页面后等关键正文文本可见再执行下一步，避免白屏或闪烁；若页面默认已选中某项，不要重复点击导致取消选中。
  6. 放大框避让圆球与字幕：圆球绑定右下角字幕区。当放大框缩放后的右边缘 > 960 像素且底边缘 > 750 像素时会触发避让，导致圆球和字幕一起消失！所以 focus 框底边建议控制在归一化坐标 y + h ≤ 0.73，不要用大框罩住右下角。
  7. 配音改动后：必须重跑 narrate 刷新 tts/durations.json 并重跑 capture，让镜头动作秒数按新配音长度对齐（timing.gap 等保持配置一致）。
  8. 成片验收：compose 日志里的 cached/reused 计数不能当作画面正确的依据。一定要从最终 MP4 抽帧拼图人工检查（字幕不折行、弹窗有内容、不遮挡关键区域），并用 ffprobe 确认音画时长差 < 0.1 秒。

# 五、通用行为约束
- 严格遵守最小动作原则：不擅自修改用户已有代码仓库；不删除已有文件；任何 pip/npm 全局安装、环境变更或大规模清理前先询问我。
- 不在聊天或日志里明文回显我的密码、GitHub 令牌。如需我提供令牌（例如我的网络必须私有克隆时），只在本进程环境变量里临时使用，不写入任何 .git/config 或配置文件。
- 完成后给我一份简短交付清单：做了哪一步、产物的本地绝对路径、如何打开播放，以及没解决的问题（如有）。
````

---

## 补充说明（给人类看）

- 本提示词对应的视频工程目录位于 `projects/lingxi-rag/`（直接对应 AiEmcee 的 `projects/lingxi-rag/`），素材齐全，模式 2 已经过本机实测（仅用仓库内素材重新合成出 153.96 秒、1600×900 成片，音画偏差约 0.003 秒）。
- 若对方使用的是内网隔离电脑：需先人工把本仓库 ZIP 和 AiEmcee 压缩包拷入，再按 `PROMPT.md` 模式 1/2 在本地操作即可（模式 1 完全不依赖外网仓库以外的网络，模式 2 若已装好 AiEmcee 依赖也可离线合成）。
