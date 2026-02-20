# ChatGPT DeepResearch FullScreen

一个用于 ChatGPT DeepResearch 页面优化的 Chrome 扩展：

- 全宽显示内容，减少两侧空白。
- 左侧目录固定显示（无需 hover 才出现）。
- 表格自动拉满并换行，尽量减少横向滚动。
- 右上角提供一键 `下载 HTML` 与 `导出 PDF`。

## 安装

1. 打开 Chrome，进入 `chrome://extensions`。
2. 开启右上角「开发者模式」。
3. 点击「加载已解压的扩展程序」。
4. 选择本项目根目录。

## 使用

- 打开 `https://chatgpt.com` 的 DeepResearch 结果页。
- 插件会自动注入样式和目录。
- 点击右上角按钮可导出。

## 说明

- `导出 PDF` 调用浏览器打印能力（`window.print()`），可在打印弹窗选择「另存为 PDF」。
- `下载 HTML` 会将当前主内容导出为独立 HTML 文件。
