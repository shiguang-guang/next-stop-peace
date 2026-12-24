# 下一站，平安

一个面向朋友的免费冬日互动网页。树顶亮起后，列车沿雪线驶向湖边。你可以停下来许愿，也可以写一段只保存在本机的梦迹。

## 直接体验

打开 [在线体验页](https://shiguang-guang.github.io/next-stop-peace/) 即可体验，无需安装或登录。推荐使用较新的手机或桌面浏览器。微信和 QQ 内置浏览器可能受 WebGL 能力与网络环境影响，遇到空白页时可复制链接到系统浏览器打开。

## 想看或运行源码

完整源码在 [`eve-express/`](eve-express/)，入口为 `build.py`。需要 Python 3.11 和 Node.js 24。构建和测试命令如下。

```sh
cd eve-express
python -B build.py
node tests/swipe.mjs
```

构建会在 `eve-express/site/index.html` 生成单文件体验页。仓库根目录的 `index.html` 是当前公开体验版，用于 GitHub Pages。

## 隐私与范围

这是独立的公开基础体验版。三份私人定制作品及其姓名、信件和专属交互没有放入本仓库。梦迹和车票内容只在使用者自己的浏览器中生成，本项目不提供账号、上传、统计或支付服务。

## 一起改进

如果你对这个小作品有想法，欢迎在 GitHub 提交 Issue 分享建议，或提交 Pull Request 一起改进。我们想从这次分享开始，慢慢聚起一群因兴趣相遇、愿意一起动手的朋友，让作品在彼此的想法里继续生长。提交 Issue 或 Pull Request 需要 GitHub 账号。

## 许可

本仓库中的项目原创代码与页面内容按 MIT License 发布，详见 [`LICENSE`](LICENSE)。第三方依赖的许可见 [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) 和 `eve-express/vendor/three/LICENSE`。
