# 墨 · INK｜小五的作品集

[打开在线作品](https://gyf0311.github.io/xiaowu-ink-lab/) · [查看源代码](https://github.com/GYF0311/xiaowu-ink-lab)

滚动页面看落墨、晕染、观山、留白和钤印。翻到卷后，试试[车辆识别评测和采购核量](https://gyf0311.github.io/xiaowu-ink-lab/#tools)。想把它改成自己的主页，可以先换掉一段项目介绍，写清楚自己解决了什么问题，再放一个访客能亲手试用的例子。

改作品介绍看 `index.html`，调配色和排版看 `style.css`，滚动进度与试算逻辑在 `site.js`，水墨绘制在 `ink.js`。

## 本地预览

下载并解压整个项目，在浏览器里打开 `index.html`，保持各文件的相对位置。也可以在项目目录运行 `python3 -m http.server 8000 --bind 127.0.0.1`，访问 [本地预览](http://127.0.0.1:8000/)。按 Ctrl+C 关闭服务。

## 用 GitHub Pages 发布自己的版本

1. 在 GitHub 新建一个公开仓库，把 `index.html`、样式、脚本和引用的资源一起放到 `main` 分支根目录。先检查文件，只上传可以公开的内容。资源用相对路径引用，避免在项目子路径下失效。
2. 打开仓库的 **Settings → Pages**，在 **Build and deployment** 下选 **Deploy from a branch**，选择 **main** 和 **/ (root)**，保存。详见 [GitHub 官方发布说明](https://docs.github.com/zh/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)。
3. 等 **Actions** 里的 Pages 部署成功，从 **Settings → Pages → Visit site** 打开网站。项目站的默认网址格式为 `https://用户名.github.io/仓库名/`。
4. 后续在本地预览改动，确认后将改过的文件提交并推送到 `main`，Pages 会重新发布。用电脑无痕窗口和手机打开公网链接，检查动画、手势和作品入口。若线上仍是旧版，先对照部署记录里的提交号，再刷新缓存。

## 水墨叙事参考

参考了 [KirinJin2046 的 ink-scrollytelling.skill](https://github.com/KirinJin2046/ink-scrollytelling.skill)。以下为[该参考项目的授权原文](https://github.com/KirinJin2046/ink-scrollytelling.skill/blob/main/LICENSE)。

```text
MIT License

Copyright (c) 2026 KirinJin2046

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
