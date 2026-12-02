# MosaicCollage v1.1

把图片排成方形、心形、五角星等轮廓，或按证件照 / 朋友圈等预设排版，导出为 PNG / JPG。

纯本地应用：**零依赖、零构建、无服务端**，图片不会上传。双击 `index.html` 即可运行，也可以推到 GitHub 开启 Pages。使用较新版本的 Chromium / Edge / Firefox / Safari。

v1.1 的重点是**把工具本体与站点设计语言分离**：Shizuku Grid 现在只是一份可替换的主题包，工具自身由配置与注册接口驱动。

## 快速开始

1. 下载或克隆本仓库。
2. 双击 `index.html`，用浏览器打开即可使用。
3. GitHub Pages：仓库设置 → Pages → Deploy from a branch，选择主分支根目录。

## 项目结构

```
MosaicCollage v1.1/
├─ index.html                      界面结构
├─ assets/
│  ├─ css/
│  │  ├─ app.css                   结构与交互样式，不含配色
│  │  └─ themes/
│  │     └─ shizuku-grid.css       默认附带的主题包（可整份替换）
│  └─ js/
│     ├─ config.js                 工具配置默认值与 MC_CONFIG 覆盖入口
│     ├─ theme.js                  昼 / 夜 / 自动三态，先于样式执行
│     ├─ core.js                   常量 / 形状与预设注册表 / 全局状态
│     ├─ range.js                  自定义滑块（横向手势才改值）
│     ├─ layout.js                 分页 / 槽位 / 单格 / 画布尺寸计算
│     ├─ render.js                 画布绘制 / 状态栏 / 缩略图 / 控件渲染
│     ├─ import.js                 图片导入 / 画布坐标命中
│     ├─ editor.js                 12×12 自定义形状编辑器
│     ├─ exporter.js               PNG pHYs / JPG JFIF 元数据、命名与下载
│     └─ app.js                    事件绑定 / 启动
├─ README.md                       本说明
└─ LICENSE                         GNU General Public License v2 完整正文
```

`config.js` 与 `theme.js` 在 `<head>` 中先于样式加载；其余 8 个模块按上表顺序在 `</body>` 前加载，共享 `window.MC`，没有打包器、没有依赖清单。

## v1.1 变更

- **主题包化**：`tokens.css` 移入 `assets/css/themes/shizuku-grid.css`，`app.css` 只描述结构与交互。换肤只需改 `index.html` 里的一条 `<link>`。
- **配置集中**：品牌、主题键、导出前缀、图片/网格上限、默认尺寸与预设全部收进 `config.js`，支持 `MC_CONFIG` 覆盖。
- **主题解耦**：主题状态由工具自己的 `mosaic-theme-mode` 保存；旧的 `ps-theme-mode` 只做一次性迁移。`?theme=light|dark|auto` 仍可强制。
- **注册式扩展**：形状与预设不再写死在源码/HTML 中，提供 `MC.registerShape()` 与 `MC.registerPreset()`。
- **去除站点痕迹**：删掉「返回站点」链接与 `MOSAIC / GR` 站点代号，标题不再带站点名。
- **导出兼容**：文件名前缀仍默认 `MOSAICGR`，只是改为可配置，避免破坏已有习惯。

## 主题包契约

主题包就是一份 CSS，必须定义以下变量；`app.css` 与画布绘制都读它们。复制 `shizuku-grid.css` 改值即可做自己的主题。

```css
:root{
  --paper:#f5fafd; --paper-2:#e8f1f7; --surface:#ffffff;
  --ink:#14232c;   --ink-2:#3a5464;   --ink-3:#7c93a1;
  --line:#d6e4ed;  --line-2:#e6f0f6;
  --accent:#7ba9c1; --accent-ink:#10202a;
  --f-sans:...;    --f-mono:...;
  --grid:22px;     --ease:cubic-bezier(.16,1,.3,1);
  --ink2:var(--ink-2); --panel:var(--surface); --muted:var(--paper-2);
}
html[data-theme=dark]{ /* 同一组变量的夜间取值 */ }
```

`--paper` / `--ink` / `--accent` 还会被导出背景与画布选中框直接读取，所以不要只改 CSS 选择器而漏掉变量。

## 扩展配置

在 `config.js` **之前**定义 `window.MC_CONFIG`，只需写要覆盖的键：

```html
<script>
window.MC_CONFIG = {
  filePrefix: "MOSAIC",
  themeKey: "my-tool-theme",
  maxImages: 100,
  defaultCellW: 160,
  defaultCellH: 160
};
</script>
<script src="assets/js/config.js"></script>
```

可覆盖键见 `config.js` 顶部的 `DEFAULTS`：`version`、`brand`、`themeKey`、`legacyThemeKeys`、`defaultTheme`、`filePrefix`、`maxImages`、`maxGrid`、`shapeGrid`、`defaultShape`、`defaultCellW/H`、`defaultCanvasW/H`、`defaultPpi`、`presets`。

### 注册形状与预设

在 `core.js` 之后、`app.js` 之前插入脚本即可；预设下拉会在 `app.js` 启动时按注册表生成：

```html
<script src="assets/js/core.js"></script>
<script>
MC.registerShape("triangle", {
  name: "三角形",
  fn: function(x, y){ return y <= 1 - Math.abs(x); }
});
MC.registerPreset("quad-4", {
  id: "quad-4", name: "方形四格", group: "自定义",
  cols: 2, rows: 2, w: 500, h: 500, u: "px"
});
</script>
<!-- 其余模块…… -->
<script src="assets/js/app.js"></script>
```

`registerShape` 接受 `fn(x,y)` 解析函数，或 `mask` 布尔矩阵（尺寸等于 `shapeGrid`）；`registerPreset` 的第三个参数可指定下拉分组，缺省归入「自定义」。

## 功能

- **图片**：默认最多 60 张（可配置），点选或拖入 jpg / png / webp / gif。
- **预设**：一寸、二寸、朋友圈单图与九宫格；按 PPI 把毫米换算成像素。也可直接改行列做 n×n。
- **单格**：宽 / 高各带数值框与滑块，改动立即生效；「宽高联动」开启时保持当前比例。作用范围可选全局、单行、单列、单格。
- **画布**：可跟随内容，也可固定宽高；PPI / DPI 写入导出文件元数据（PNG pHYs / JPG JFIF），不改变像素尺寸。
- **形状**：方形、心形、五角星、圆形、六边形、菱形；默认 7×7 方形，行列可调（1–12）；12×12 格子编辑器可自定义，支持反选、清空、撤销。
- **摆放**：「按格子对齐」开关控制吸附网格或自由拖动；填充方式三选一；旋转范围可选画布或选中图片。
- **分页 / 批量（实验性）**：每页独立排布，设定每页张数后「自动排列」按批填槽；导出时逐页生成多张图片。
- **导出**：PNG 无损 / JPG 质量可调；背景可选透明、白、纸色、深色。
- **主题**：昼 / 夜 / 自动三态，状态存于 `mosaic-theme-mode`，`?theme=dark` 可强制。

## 命名规则

导出文件名：`MOSAICGR-YYYYMMDDHHmm.PNG`，多页时为 `MOSAICGR-YYYYMMDDHHmm_NN.PNG`（`NN` 从 01 起）。JPG 格式时扩展名为 `.JPG`。前缀由 `filePrefix` 配置。

## 说明

- 槽位边缘的方块感来自网格取舍，不是 bug。
- 预设形状按当前密度直接采样；心形顶部保留两个凸起和中间凹陷。
- 要更高分辨率，直接调大单格，或提高 PPI 后用毫米预设。
- 手机端竖向滑动交给浏览器滚动，只有横向拖动才改值或交换图片。
- 旧版本（v1.0）用户首次打开 v1.1 时，主题状态会从 `ps-theme-mode` 自动迁移到 `mosaic-theme-mode`。

## 许可

Copyright (C) 2026 GroundRLed

本程序是自由软件：你可以依据自由软件基金会发布的 GNU 通用公共许可证第 2 版的规定重新分发或修改它。

本程序本着“希望它有用”的目的发布，**不作任何担保**；甚至不隐含对适销性或特定用途适用性的担保。详情见 GNU 通用公共许可证。

你应当随本程序收到一份 GNU 通用公共许可证副本；如果没有，请查阅 <https://www.gnu.org/licenses/>。完整条款见 [LICENSE](LICENSE)。

SPDX-License-Identifier: GPL-2.0-only
