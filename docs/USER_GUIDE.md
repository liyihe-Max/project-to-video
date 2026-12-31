# 中文使用手册（人看版）

本工具包的作用：**根据一个项目的代码文件夹和运行浏览器地址，让 WorkBuddy AI 自动生成一条完整的项目演示视频**（中文配音 + 字幕 + 圆球主播 + 局部放大标注 + 背景音效）。

## 一、输入与输出是什么？

- **你需要提供**：
  1. **项目代码文件夹**：本地源码所在目录（AI 靠读代码摸清项目有哪些页面、菜单、按钮和亮点）。
  2. **项目运行的浏览器地址**：项目跑起来后的访问网址（例如 `http://localhost:5173` 或 `http://192.168.x.x:8400`）。
  3. （视情况）**登录配合（三选一）**：① 给 AI 测试账号密码（只放本机环境变量，全自动后台登录）；② 不想给密码就说「弹窗我自己登录」，AI 只弹一个全新的独立窗口让你亲手登录一次，登录态自动保存到本机 `auth-state.json`，后续全部后台免登录；③ 网站本身免登录则直接开跑。
- **最终得到**：一条 MP4 演示视频文件（默认 1600×900），保存在本机 AiEmcee 目录下的 `projects/<你的项目名>/out/` 文件夹里。

> **不占用你的鼠标和键盘**：整个录制过程在 AI 自己启动的后台独立浏览器里完成（默认无窗口模式），不会弹窗打扰你、也不会移动你的鼠标，录制期间你可以正常办公。视频里看到的鼠标移动和点击波纹是网页内演示动画，成片效果和真人操作一样。

## 二、最省事的使用方法

打开仓库首页 `README.md`，复制里面「一键交给你的 WorkBuddy AI」的提示词块，把代码路径和网址改成你自己的，发给你电脑上的 WorkBuddy 即可。

AI 会自动完成以下 6 步，不用你懂代码细节：
1. **读代码懂项目**：分析你的源码路由、菜单和页面组件，提炼真实的功能亮点和演示模块顺序。
2. **浏览器侦察**：打开你给的运行地址（需要登录就用你给的账号登录），截图确认真实按钮和输入框位置。
3. **写分镜和旁白**：参考仓库里的样板工程，写出适合你项目的镜头脚本和讲解文案。
4. **配音与录屏**：调用引擎生成中文语音和字幕时间轴，再用浏览器自动化像真人一样点击、输入、操作并录屏。
5. **合成出片**：合成带配音、字幕、圆球和放大框的视频。
6. **抽帧验收**：检查没有黑屏、字幕不折行、圆球正常，最后把本地视频路径交给你。

## 三、样板工程文件说明（都在 `projects/lingxi-rag/` 下）

仓库里保留了生成“灵犀 RAG 2 分 34 秒样片”时的真实工程，供 AI 照着改写成你项目的脚本，你也可以自己看：

| 文件 / 目录 | 作用 |
|---|---|
| `narration.json` | 旁白文案，用 `[beat]` 控制停顿节奏（一句 10~18 个汉字字幕最漂亮） |
| `scenes.mjs` | 浏览器自动化录屏脚本（演示了怎么免登录、怎么卡点、怎么快速填中文、怎么点复选框） |
| `video.config.mjs` | 音色语速、圆球样式、字幕、背景音效，以及每个镜头放大框出现的时间与位置坐标 |
| `tts/` | 样板片成品 MP3 配音、SRT 字幕、时长表 `durations.json` |
| `raw/` | 样板的 9 段原始录屏画面（未加字幕与圆球） |

## 四、使用前提与环境

- 电脑装有 **WorkBuddy**，能联网下载 GitHub 上的开源引擎 [AiEmcee](https://github.com/mrigankad/AiEmcee)。
- 基础工具：Node ≥ 20、ffmpeg（AI 会先运行自检命令 `doctor`，发现缺工具会告诉你并征得同意后安装）。
- 配音工具：Python 包 `edge-tts`（免费调用微软语音接口，需要能连外网；`pip install edge-tts`）。
- 项目本身已经在浏览器地址上正常运行（若没启动，AI 会读代码帮你启动或提示你怎么启动）。

## 五、常见问题

- **AI 录视频的时候我能继续用电脑吗？会被抢鼠标吗？**
  可以，不会被抢鼠标。工具默认强制使用后台独立浏览器（AiEmcee `capture` 为无窗口模式 + 网页内虚拟光标），并在提示词里明令禁止使用系统鼠标控制（如 `pyautogui`、桌面截屏采集）去操作你的日常浏览器。你可以随意切换其他窗口办公。

- **`auth-state.json`（登录态文件）安全吗？**
  它里面保存的是登录后的 Cookie 和 localStorage 令牌，等同于已登录的通行证。**只保存在你自己电脑的工程目录里**，不要提交到 GitHub 或发给陌生人；过期后重新跑一次登录采集命令即可。

- **为什么要同时给代码文件夹和网址？**
  光看运行网址只能看到当前一屏，不知道项目还有哪些深层菜单和隐藏功能；光看代码又不知道真实渲染出来按钮在哪、弹窗长什么样。两者结合，AI 才能既不漏掉亮点，又能准确点中页面元素。
- **录出来的视频会不会乱点、破坏我的数据？**
  提示词里写了严格纪律：默认不点真实删除或扣费按钮，演示弹窗一律点「取消」关闭，测试产生的临时会话等数据会清理。如果你的项目有特别敏感的页面，可以在给 AI 发提示词时加一句“不要碰某某菜单”。
- **默认密码和内网地址安全吗？**
  上传的样板脚本已经删掉了默认密码和内网固定 IP，密码只从运行时的环境变量 `LINGXI_PASS` 临时读取，不会写进任何文件。

## 六、手动命令行速查（给想自己掌控命令的用户）

```bash
# 1. 安装 AiEmcee
git clone --depth 1 https://github.com/mrigankad/AiEmcee.git
cd AiEmcee
npm run setup
pip install edge-tts

# 2. 参照本仓库 projects/lingxi-rag 新建自己的工程目录 projects/my-app
# （务必放在 AiEmcee 的 projects/ 下一级，保持 video.config.mjs 里的相对导入有效）

# 3. 自检 -> 配音 -> 录屏 -> 合成（--fast 快速预览，满意后去掉 --fast 出高清母版）
node bin/aiemcee.mjs doctor --project projects/my-app
node bin/aiemcee.mjs narrate --project projects/my-app
node bin/aiemcee.mjs capture --project projects/my-app
node bin/aiemcee.mjs compose --project projects/my-app --fast

# 4.（可选）不方便把密码给 AI 时，采集一次登录态供后台无头录制复用：
node /path/to/project-to-video/scripts/bg-session.mjs login --url http://localhost:5173/login --out projects/my-app/auth-state.json
# 然后在 projects/my-app/scenes.mjs 每个镜头函数开头、跳转目标网址之前调用：
#   import { applySavedAuth } from "/path/to/project-to-video/scripts/bg-session.mjs";
#   await applySavedAuth(s.page.context(), "projects/my-app/auth-state.json 的绝对路径");
```
