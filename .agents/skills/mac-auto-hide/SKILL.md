---
name: mac-auto-hide
description: 在 Mac 上查看、自动隐藏或恢复顶部系统菜单栏和程序坞（Dock）。适用于“按我的习惯处理电脑的 bar”“上下两栏都收起来”“隐藏底部 Dock”“只在全屏时隐藏菜单栏”等请求。应用内工具栏、网页导航和窗口全屏操作不在此范围。
---

# 设置 Mac 菜单栏和程序坞

只改用户指定的栏。用户询问能否隐藏时，说明选项即可。若“底部菜单”可能指应用内控件，结合当前窗口和 Dock 所在边缘判断，仍不明确时先问清楚。

## 按我的习惯处理 bar

- 用户要求按个人习惯设置这台 Mac 的上下两栏或整套 bar 时，顶部选择「始终」自动隐藏（`always`），底部按 [mac-dock-review](../mac-dock-review/SKILL.md) 的个人设置批量处理。由该 Skill 一次完成 Dock 设置，避免重复写入。
- 若只安装了本 Skill，整套设置可通过「系统设置 → 桌面与程序坞」和 Dock 菜单完成。Dock 放在底部并自动隐藏，图标大小 44，关闭放大及「在程序坞中显示建议 App 和最近使用的 App」。只固定本机可用的「备忘录」和 Clash for Windows，保留「下载」及其他文件夹。只移除多余的固定应用入口，不退出或卸载应用。用 `defaults read com.apple.dock tilesize` 核对大小。
- 若只要求自动隐藏上下两栏，按下方步骤设置菜单栏 `always` 和 Dock 自动隐藏即可。单独指定一栏或某个选项时，只改所指项目。用户当次指定的值优先。不要调整屏幕缩放。

## 顶部菜单栏

在本 Skill 目录运行 `osascript scripts/menu-bar.applescript status`。将 `status` 换成下表参数即可修改。脚本会打开系统设置，读取原值，按需选择并回读结果。

| 用户意图 | 参数 |
| --- | --- |
| 在桌面和全屏中都自动隐藏 | `always` |
| 仅在桌面自动隐藏 | `desktop` |
| 桌面常显，仅全屏时自动隐藏 | `fullscreen` |
| 始终显示 | `never` |

脚本按简体中文或英文控件名称定位。若系统版本、语言或布局不同，在「系统设置 → 菜单栏」中按“自动隐藏和显示菜单栏”的实际标签选择并复核。旧版系统可在「控制中心」中查找。脚本缺少辅助功能权限时，可通过已获授权的界面工具直接核对和设置。若仍无法操作，说明缺少的权限。以设置页回读的选项为准，单独读取 `_HIHideMenuBar` 无法确认完整模式。

## 程序坞

先读取自动隐藏状态和所在边缘。要自动隐藏用 `true`，要常显用 `false`。仅在原值不同且用户要求修改时执行第二条命令，再重复第一条核对。

```sh
osascript -e 'tell application "System Events" to get {autohide, screen edge} of dock preferences'
osascript -e 'tell application "System Events" to set autohide of dock preferences to true'
```

## 结果与恢复

分别报告各栏的原值和核实后的状态。自动隐藏后，将指针移到屏幕顶部或 Dock 所在边缘即可唤出。恢复时使用之前确认的原值。若历史状态未知，区分“始终显示”和“恢复原样”，不要猜测原值。只完成一项时明确指出另一项的失败原因。
