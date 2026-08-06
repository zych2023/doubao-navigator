# 豆包对话导航条 / Doubao Chat Navigator

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Greasy Fork](https://img.shields.io/badge/Greasy%20Fork-安装脚本-green)](https://greasyfork.org/zh-CN/scripts/你的脚本ID)

在豆包网页版对话页面右侧添加 pill 形状导航条，**类似 ChatGPT 的对话导航功能**。悬停预览问题内容，点击快速跳转到对应提问位置。

> Add pill-shaped navigation dots to Doubao web chat. Hover to preview questions, click to jump — just like ChatGPT.

---

## ✨ 效果预览

打开 [豆包网页版](https://www.doubao.com/chat)，对话右侧会出现一排扁长形 pill 导航标记：

```
┌──────────────────────────────────────┐
│  豆包对话页面                          │
│  ┌─────────────────────────┐   ┌──┐  │
│  │  🧑 帮我写排序脚本        │   │ ▬ │  │
│  │  🤖 好的，这是快速排序...  │   │ ▬ │  │  ← pill 导航条
│  │  🧑 能不能加注释？        │   │ ▬ │  │    悬停弹出预览
│  │  🤖 当然，加了详细注释...  │   │ ▬ │  │    点击直接跳转
│  └─────────────────────────┘   └──┘  │
└──────────────────────────────────────┘
```

## 🎯 功能

- **Pill 导航标记**：每个用户提问对应一个扁长圆角矩形（pill），只显示你的提问，不显示 AI 回复
- **悬停预览**：鼠标悬停 pill 时弹出 tooltip，显示问题前 25 个字
- **点击跳转**：点击 pill 瞬间跳转到对应提问（无动画，秒定位）
- **自动跟随**：滚动对话时自动高亮当前可见区域对应的 pill
- **切换对话自动刷新**：在侧边栏切换对话时导航条自动更新
- **响应式隐藏**：窄屏（< 768px）自动隐藏，不影响移动端体验

## 📥 安装

### 方式一：Greasy Fork（推荐）

1. 安装 [Tampermonkey](https://www.tampermonkey.net/) 浏览器扩展
2. 访问 [Greasy Fork 脚本页]() → 点击 **安装此脚本**

> 通过 Greasy Fork 安装可自动接收脚本更新。

### 方式二：手动安装

1. 安装 [Tampermonkey](https://www.tampermonkey.net/)
2. 打开 Tampermonkey 面板 → **创建新脚本**
3. 将 [`doubao-navigator.user.js`](doubao-navigator.user.js) 全部内容粘贴进去
4. `Ctrl+S` 保存

## 🔧 使用

1. 打开 [doubao.com/chat](https://www.doubao.com/chat)
2. 开始对话，右侧自动出现 pill 导航条
3. 鼠标悬停 pill → 查看问题预览
4. 点击 pill → 跳转到对应提问

## 🐛 调试

如果导航条没出现，打开浏览器控制台（F12），运行：

```js
window.__doubaoNavigator.getState()
```

查看 `questionCount` 是否为 0 以及 `scroller` 是否正确。

## 📄 许可

MIT License
