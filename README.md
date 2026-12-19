# r6t5-classppt · ppt/extra

离线大屏授课插件开发分支。当前为 **M0 工程骨架**：编辑模式 Ribbon、任务窗格占位与原生放映入口；课堂活动、思维导图、网页嵌入等面板在后续提交中逐步实现。

> 产品与交互规划见 [`docs/offline-mvp.md`](docs/offline-mvp.md)。云端能力（R6T5 Cloud、随堂小测、二维码互动、开始上课/上课内核等）当前一律禁用；登录按钮保持占位，待 Logto 准备后接入。

## 目录

```text
apps/
  wps-addin/          # WPS 演示加载项（JSAPI + Ribbon XML）
  powerpoint-addin/   # PowerPoint Web 加载项（Office.js + Vite）
packages/
  shared/             # 两端共享的按钮 id / 文案 / 启用状态配置
```

## 版本基线（暂定）

- Windows + Microsoft Office 2021（PowerPoint 16.0）
- Windows + WPS 演示，安装包构建号 >= 29158（12.1.0 系列）

## 本地开发（待补充自动调试脚本）

两端均需在 **Windows + 对应办公软件**中调试，当前云仓库不提供可运行的 Office 宿主。

### WPS

1. 以 WPS 开放平台当前文档为准，安装 WPS 加载项开发/调试工具（或使用 `wpsjs` 脚手架生成一个“演示(wpp)”加载项外壳）。
2. 用本仓库 `apps/wps-addin/ribbon.xml`、`js/`、`taskpane.html` 覆盖脚手架对应文件。
3. 按 WPS 加载项方式启用/侧载，重启 WPS 演示，确认出现「R6T5 备课助手」选项卡。
4. M0 重点验证：Ribbon 显示、按钮回调、任务窗格打开、`SlideShowSettings.Run()` 原生放映。

参考：WPS 开放平台 <https://open.wps.cn/>

### PowerPoint

1. `cd apps/powerpoint-addin && npm install`。
2. 生成并信任本地开发证书（Vite/Office 加载项调试所需）。
3. 用 `npx office-addin-manifest validate manifest.xml` 校验清单。
4. 侧载 `manifest.xml`（共享文件夹目录或 `office-addin-debugging`），在 PowerPoint 2021 中打开。

> 手写 manifest 首次侧载前建议先跑官方校验；若校验器对图标/资源有额外要求，按提示补齐 `assets/` 图标。也可用 `yo office` 生成可运行外壳后迁移 `src/` 与本清单。

## 说明

- 「放映」不实现自研播放内核，直接调用/沿用 Office 原生放映与播放菜单。
- 放映态底部浮动工具栏为独立后续设计，与禁用的「开始上课（上课内核）」无关。
- 本分支暂不连接任何云端服务。
