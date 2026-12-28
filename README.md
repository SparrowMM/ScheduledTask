# ScheduledTask

五个可复用的 Codex Skill，涵盖 TODO 工具优化、aiems TODO 子任务、Mac 桌面归档、菜单栏自动隐藏和程序坞整理。Mac 的个人偏好可以在不同电脑上复用。

| Skill | 使用场景 | 原任务节奏（北京时间） |
| --- | --- | --- |
| [`$todo-review-schedule`](.agents/skills/todo-review-schedule/SKILL.md) | 每轮新开项目执行聊天，处理一项带「让AI做」标签的子任务，交付 AI 审核，累计三项推送 | 每 20 分钟 |
| [`$todo-batch-schedule`](.agents/skills/todo-batch-schedule/SKILL.md) | 复用项目执行聊天，每轮处理一项明确委托的子任务，同一上游累计三项推送，远端验证后逐项勾选 | 每 25 分钟 |
| [`$mac-desktop-archive`](.agents/skills/mac-desktop-archive/SKILL.md) | 在当前 Mac 上按文件类型整理桌面顶层，截图按月归档 | 每月 1 日 10:00 |
| [`$mac-auto-hide`](.agents/skills/mac-auto-hide/SKILL.md) | 按个人习惯配置 Mac 上下两栏，也可单独查看、设置或恢复自动隐藏状态 | 按需执行 |
| [`$mac-dock-review`](.agents/skills/mac-dock-review/SKILL.md) | 批量应用 Dock 偏好，或按需调整图标大小、固定项目和最近使用开关 | 按需执行 |

## 安装和调用

克隆本仓库后，在仓库中打开 Codex 即可调用。要在另一个项目中使用，将所需的完整 Skill 目录复制或链接到该项目的 `.agents/skills/`。要让本机所有项目可用，放到 `~/.agents/skills/`。同一个 Skill 选一个安装位置即可。[Codex Skill 搜索路径](https://learn.chatgpt.com/docs/build-skills#where-codex-loads-local-skills)

先在目标项目手动试跑一轮。要定期运行，再在 Codex 中为对应聊天建立定时任务，保存调用提示和项目参数，并按需要设定频率。TODO 调度需要能使用 Codex 的项目和聊天工具，并让本机执行聊天访问已登录的工作台。桌面归档需要当前 Mac 的桌面读写权限。调整菜单栏和程序坞时，macOS 可能要求执行工具获得自动化或辅助功能权限。

## 在另一台 Mac 上沿用这套设置

在另一台 Mac 上打开本仓库的最新版，或同时更新 `mac-auto-hide` 和 `mac-dock-review` 两个 Skill 目录，然后在 Codex 中输入下面这句话。

> 按我的习惯处理这台 Mac 的 bar。

顶部菜单栏在桌面和全屏时都自动隐藏。底部 Dock 自动隐藏，图标大小为 44，关闭放大和最近使用。固定应用只留「备忘录」和 Clash for Windows，保留「下载」文件夹。找不到的应用会跳过。不会安装或卸载应用，也不会更改屏幕缩放。

只想查看变化时，可以说「预览这台 Mac 的 Dock 和我的习惯有哪些差异，先不修改」。只改一项时直接说明，例如「只把 Dock 图标调到 44」。

## 调用示例

替换尖括号内的值。多个项目请各用独立的状态文件和执行聊天，状态记录留在本机。工作台登录在执行环境中完成，配置和提示只填写普通工作台地址。

- AI 审核流程

  `$todo-review-schedule 运行一轮。Codex 项目=<项目绝对路径>，仓库=<仓库根目录>，上游仓库=<owner/repo>，推送目标=origin/main，工作台=<HTTPS 地址>，工作区=<名称>，主任务=<精确标题>，调度和交付记录=<本机私有路径>，时区=Asia/Shanghai。`
- 批量推送后勾选流程

  `$todo-batch-schedule 运行一轮。Codex 项目=<项目名或项目 ID>，执行聊天=<聊天 ID 和 hostId>，仓库=<仓库根目录>，上游仓库=<owner/repo>，工作台=<HTTPS 地址>，主任务=<精确标题>，执行记录=<本机私有路径>。按仓库说明选择测试及隔离验收命令。`
- 桌面归档

  `$mac-desktop-archive 在本机整理桌面，归档到桌面下的「桌面归档」。`
- 菜单栏和程序坞

  `$mac-auto-hide 帮我自动隐藏顶部菜单栏和底部程序坞，记下原来的设置，方便之后恢复。`
- 按个人习惯批量整理程序坞

  `$mac-dock-review 按我的习惯配置这台 Mac 的 Dock，顶部菜单栏不动。`
- 逐项整理程序坞

  `$mac-dock-review 帮我精简 Dock，一个个跟我确认，我来判断开关。`

沿用 aiems 的批量推送流程时，可将下面的命令作为项目测试配置，按改动范围执行。

| 改动范围 | 命令 |
| --- | --- |
| EMS 前端 | `npm --prefix apps/ems run check` 和 `npm --prefix apps/ems test` |
| EMS 后端 | `python3 -m unittest discover -s apps/ems/tests -v` |
| 部署代码 | `python3 -m unittest discover -s deploy/ems -v` |
| 隔离功能验收 | `python3 apps/ems/server.py --port <空闲端口> --db <临时数据库路径>`，用测试数据从功能入口核对验收条件 |
