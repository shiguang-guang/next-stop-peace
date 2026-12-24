# 平安夜列车

点亮树顶的星星，坐上绕树的小火车。漫游到雪山钟楼可以许愿，弧光湖可以写一张本机梦迹，雪松站可以填写并保存一张 1080 × 1440 的车票。

## 运行

在包含 `build.py` 的目录使用 Python 3.11 和 Node.js 24（本机验证环境）。构建使用 Python 标准库，Node.js 用于脚本语法检查和手势测试，无需安装 npm 包。

```sh
python -B build.py
node tests/swipe.mjs
```

在支持 WebGL 2 的浏览器中打开生成的 `site/index.html`。如果 3D 初始化失败，页面会提供一个内嵌二维入口，仍可写梦迹并保存。也可以从当前目录运行下列命令，只为本站成品提供本机预览。

```sh
python -m http.server 8080 --bind 127.0.0.1 --directory site
```

浏览器访问 `http://127.0.0.1:8080/`，完成后按 Ctrl+C 停止预览。静态托管时仅发布 `site` 内的 `index.html`，它内嵌所有运行资源。修改后重新构建。

## 文件位置

- `profiles/ridge.json` 保存网页标题、初始配色编号与候选祝福。网页标题与票面标题分开排版。
- `src/world.js`、`src/pine.js`、`src/jewels.js` 负责场景、圣诞树和挂饰。
- `src/rail/station.html` 和 `station.css` 负责中文界面。
- `src/rail/land.js`、`train.js`、`night.js` 负责月台、列车和雪夜。
- `src/rail/controls.js`、`card.js`、`dream.js`、`fallback.js`、`main.js` 负责操作、车票、梦迹、本机降级页和渲染循环。
- `tools/winter.py` 使用固定随机种子绘制雪山，已附生成的 `assets/pass.webp`。只有重新绘制时才需要安装 NumPy、SciPy 和 Pillow，运行 `python tools/winter.py` 会替换该图。

## 体验和数据

手指左滑向左看，右滑向右看。漫游时用摇杆或 WASD，乘车时可切换车头与树的视角。车票通过浏览器在设备上生成，分享图片时会显示填写的称呼、祝福与落款。刷新后会恢复默认值。没有订单、支付和统计接口。

## 许可范围

本目录为独立的基础体验版工程。Three.js r187 的 MIT 许可保存在 [vendor/three/LICENSE](vendor/three/LICENSE)，并随单文件网页一起分发。项目其余部分尚未指定开源许可证。
