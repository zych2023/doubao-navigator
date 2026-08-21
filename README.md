# 豆包对话导航条 / Doubao Chat Navigator

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Greasy Fork](https://img.shields.io/badge/Greasy%20Fork-安装脚本-green)](https://greasyfork.org/zh-CN/scripts/590191-%E8%B1%86%E5%8C%85%E5%AF%B9%E8%AF%9D%E5%AF%BC%E8%88%AA%E6%9D%A1)

为豆包网页版对话添加右侧导航条，类似 ChatGPT 的对话导航功能。悬停预览问题，点击快速跳转。

> A Tampermonkey userscript that adds pill-shaped navigation dots to Doubao web chat — hover to preview, click to jump.

---

## 预览

![豆包对话导航条效果截图](详情.png)

打开 [豆包网页版](https://www.doubao.com/chat) 开始对话后，页面右侧会自动出现一排 pill 导航标记。

## 功能

- **Pill 导航标记**：每个用户提问对应一个扁长圆角矩形，仅标注提问，不包含 AI 回复
- **悬停预览**：鼠标悬停时弹出 tooltip，显示问题前 25 个字符
- **点击跳转**：点击 pill 即时滚动到对应提问位置（`instant` 模式，无过渡动画）
- **自动跟随**：滚动对话时自动高亮当前视野内对应的 pill
- **切换对话自动刷新**：侧边栏切换对话时导航条自动重建，无需手动刷新页面
- **响应式隐藏**：屏幕宽度 < 768px 时自动隐藏，不影响移动端使用

## 安装

> [!IMPORTANT]
> ⚠️重要提示：安装完 Tampermonkey（油猴）扩展后，必须开启浏览器扩展权限，否则脚本安装完成也不会生效。
> - 浏览器地址栏打开扩展管理：`chrome://extensions/`（Edge 为 `edge://extensions/`）
> - 找到 Tampermonkey，点击「详细信息」
> - 开启 **允许用户脚本 (Allow user scripts)** 开关
> - 网站访问权限设置为 **在所有网站上**
> - 刷新豆包网页，脚本才会正常工作。

### 方式一：Greasy Fork（推荐）

1. 安装 [Tampermonkey](https://www.tampermonkey.net/) 浏览器扩展
2. 访问 [Greasy Fork 脚本页](https://greasyfork.org/zh-CN/scripts/590191-%E8%B1%86%E5%8C%85%E5%AF%B9%E8%AF%9D%E5%AF%BC%E8%88%AA%E6%9D%A1) → 点击 **安装此脚本**

通过 Greasy Fork 安装可自动接收后续更新。

### 方式二：手动安装

1. 安装 [Tampermonkey](https://www.tampermonkey.net/)
2. Tampermonkey 面板 → 创建新脚本
3. 将 [`doubao-navigator.user.js`](doubao-navigator.user.js) 全部内容粘贴进去
4. `Ctrl+S` 保存

## 调试

如果导航条未出现，打开浏览器控制台（F12）运行：

```js
window.__doubaoNavigator.getState()
```

检查 `questionCount` 是否为 0，`scroller` 是否正确指向滚动容器。

## License

MIT
