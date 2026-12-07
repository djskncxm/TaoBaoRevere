<!-- duckgraph:document version=1 id=doc-ta-tao-e node=74612d74616f2d65 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`tao.e` 是常规启动代理。`e()` 先设置 UT 采集延迟，再通过 `g()` 注册启动状态、调用 `sgg.Q()` 提交任务图、注册跨 Activity 生命周期回调；`onCreate()` 中调用 `h(LauncherRuntime.g)`（日志名是 onAppAttach，但实际调用位置在 onCreate），再执行无参 `h()` 和 `d(LauncherRuntime.g)`，能力位含 1024 时提交隐私内核任务。

## 注意
`sgg.Q()` 在部分进程是空实现，不能把所有进程的任务都算到本次启动；具体 Launcher 的业务由任务图决定，本次没有递归展开。

## 依据
- 源码：`decompiled/sources/com/taobao/android/launcher/bootstrap/tao/e.java` 第 62–97、126–138 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md` 第 808–834、1141–1168 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-ta-tao-e -->
