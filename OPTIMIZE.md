# OPTIMIZE

## 现状审查
- 技术栈：零构建原生 HTML/CSS/JS PWA（Web Audio 合成 + Service Worker），无 npm 依赖。
- 5 个 JS 文件 `node --check` 全部通过；`node tools/verify-synth.js` 全部 PASS。
- 未发现 bug、控制台报错或 README 承诺未实现的功能。

## 改动
- `index.html`：给「收藏名称」输入框和隐藏的「导入收藏」文件框补 `aria-label`（自动检查中仅这两个控件无可访问名称）。
- `sw.js`：缓存名升到 `xiaomian-v17`，让已安装用户拿到新 `index.html`；`README.md` 同步。
- 已 rebase 到上游 main（含 v16 的新声轨与修复），缓存名最终为 `xiaomian-v17`。
- 新增 `.gitignore`（`node_modules/`、`.DS_Store`）。
- 数据兼容：未改任何 localStorage 键或结构。

## 验证（无头 Chrome，CDP 驱动，随机端口，仅关闭自己启动的进程）
- 桌面 1280×800 与手机 390×844 视口：首启引导跳过、选月龄、选场景、开始/停止播放、倒计时走动、延长、定时芯片、安抚加强、音色、展开声轨、试听、睡眠锦囊开关、夜灯进入/退出（含防误触二次确认与真实触摸长按解锁）、主题切换、保存收藏、导出记录。
- 无横向溢出；无 console error/warning、无未捕获异常；Service Worker 注册并激活；断网重载页面正常（17 条声轨渲染，已在合并上游新版后复测）。
- 夜灯里的播放键需「再点确认」是设计行为，不是 bug。

## 仍未做 / 注意
- GitHub Pages 的工作流只在 `baby-sleep-aid.zip` 变化时部署，且部署内容取自 zip。按要求未动 zip，所以本次源码改动不会上线；线上目前是旧版（HTTP 200，内容与 zip 一致）。要上线需重新打 zip。
- 未做：真机 iOS/Android 息屏准点结束测试、Lighthouse 评分、`app.js`(约 116KB) 压缩/拆分、自动化单元测试。
