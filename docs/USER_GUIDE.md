# 中文使用手册（人看版）

本仓库用于展示「灵犀 RAG」演示视频成果，并提供完整的录片工程文件，方便任何人配合 **WorkBuddy AI** 在本地查看、重合成或二创演示视频。

## 一、三种使用方式速查

| 我想做什么 | 怎么做 | 是否需要跑网站 | 预计耗时 |
|---|---|---|---|
| 看视频 / 把视频存到本地 | 直接看 `README.md` 里的内嵌播放器，或下载 Release `v1.0` 里的 MP4 | 不需要 | 几秒到 1 分钟 |
| 改字幕/放大框/背景乐后重新出片 | 把 `PROMPT.md` 里的提示词发给 WorkBuddy，选**模式 2**（或手动按下面第三节跑命令） | **不需要**（用自带 `raw/` 原始录屏） | 约 2~3 分钟合成 |
| 给我的系统录一条同款视频 | 发给 WorkBuddy 选**模式 3**，告诉 AI 你的网站地址、账号与亮点 | 需要你的网站在本机可访问 | 取决于模块数量 |

## 二、为什么对方 AI 拿到仓库就能跑？

1. **目录已按 AiEmcee 规范摆好**：`projects/lingxi-rag/` 就是 AiEmcee 引擎要求的工程目录结构，AI 只需把它原样拷进 AiEmcee 的 `projects/` 文件夹即可，无需手工拼装。
2. **素材自包含**：
   - `raw/` 里 9 段 MP4 是已经录好的干净画面；
   - `tts/` 里 9 段 MP3 是已经生成好的成品配音，`durations.json` 是精确到毫秒的时间表；
   - `video.config.mjs` 记录了每一段镜头该在什么时候放大哪个框、配什么标签文案。
   - 因此重出片时引擎只读这些本地文件，不依赖原始服务器的在线状态。
3. **脚本已做安全净化**：上传副本的 `scenes.mjs` 和 `video.config.mjs` 默认地址改为本机 `http://127.0.0.1:8400`，登录密码只从环境变量 `LINGXI_PASS` 读取，不含内网 IP 和明文默认密码。

## 三、手动命令行速查（不通过 AI 也能自己跑）

前置要求：Node ≥ 20、ffmpeg 已加入 PATH；模式 2 无需 edge-tts，重录配音需 `pip install edge-tts`。

```bash
# 1. 获取 AiEmcee 引擎
git clone --depth 1 https://github.com/mrigankad/AiEmcee.git
cd AiEmcee
npm run setup

# 2. 把本仓库 projects/lingxi-rag 整个拷入 AiEmcee/projects/ 下
# （Windows 终端可用 Copy-Item -Recurse，Linux/macOS 用 cp -r）

# 3. 自检 + 直接合成（无需重录画面）
node bin/aiemcee.mjs doctor --project projects/lingxi-rag
node bin/aiemcee.mjs compose --project projects/lingxi-rag --fast
# 输出：projects/lingxi-rag/out/lingxi-rag-full-demo.mp4

# 4. 若要重录灵犀画面，先设置环境变量再 capture（Bash 写法示例）
export BASE_URL="http://127.0.0.1:8400"
export LINGXI_USER="admin"
export LINGXI_PASS="你的密码"
node bin/aiemcee.mjs capture --project projects/lingxi-rag
node bin/aiemcee.mjs compose --project projects/lingxi-rag
```

## 四、常见问题

- **提示找不到 `../../scripts/lib/defaults.mjs`**：把 `projects/lingxi-rag` 整个拷到了错误层级（比如直接放在仓库根目录）。必须位于 `<AiEmcee>/projects/lingxi-rag/video.config.mjs`。
- **录屏时动作比说话慢、对不上**：高负载下慢速逐字输入和多次长距离鼠标移动会膨胀耗时。项目脚本已使用 `clk.until` 绝对时间卡点、快速光标滑入与 `fill()` 输入，自定义镜头时建议沿用这套辅助函数（参考 `scenes.mjs` 中的实现）。
- **放大特效弹出后字幕和圆球不见了**：不是渲染丢了，是触发了圆球避让（放大框右下角伸进了右下角保留区）。把 `focus` 框的 `y + h` 调到 `0.73` 以内即可。
- **只改了部分文案不想重录全部配音**：可以用 `scripts/gen-tts-zero-delete.mjs`（设置环境变量 `AIEMCEE_HOME` 指向 AiEmcee 目录、`PROJECT_DIR` 指向工程目录后运行 `node scripts/gen-tts-zero-delete.mjs`），它复用引擎的语音切分与主链路处理参数，不会批量删除中间文件。
