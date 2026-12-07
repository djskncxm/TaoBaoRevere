<!-- duckgraph:document version=1 id=doc-ta-mini-prelaunch node=74612d6d696e692d7072656c61756e6368 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`xui.b()` 的普通分支是空的。隔离/GPU 进程的 `run()` 仍然执行父类共同的崩溃监控初始化 `s9t.c()`，只是没有额外的子类初始化。

## 注意
所以 MiniPreLaunch 不是整个 run 都为空；执行完 PreLaunch 后，隔离进程在 attachBaseContext 中立即 return，不创建 bootstrap。

## 依据
- 源码：`decompiled/sources/tb/xui.java` 第 25–28 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md` 第 330–343 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-ta-mini-prelaunch -->
