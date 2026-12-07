<!-- duckgraph:document version=1 id=doc-ta-tao-create node=74612d74616f2d637265617465 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`tao.e.onCreate()` 中：
- `this.c.y().h(LauncherRuntime.g)`：日志名是 onAppAttach，但实际调用位置就是代理的 onCreate，不能按日志名移回 attachBaseContext。
- 中间无参 `h()`：读取 `LauncherRuntime.k`，值为 0 或 4 返回；其他值调用调度器 `c(null)` 并把代理的 f 设为 true。
- `this.c.y().d(LauncherRuntime.g)`。
- `BootstrapMode.d(1024)` 时 `this.c.d().p()`，主进程入口是 `m-privacy-kernel`。

## 注意
这些名字是分组/任务图入口，不是 Android 方法名；当前只是把任务交给调度器，不能写成“全部完成”。

## 依据
- 源码：`decompiled/sources/com/taobao/android/launcher/bootstrap/tao/e.java` 第 126–138 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md` 第 1141–1168 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-ta-tao-create -->
