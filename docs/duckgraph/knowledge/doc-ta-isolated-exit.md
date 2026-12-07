<!-- duckgraph:document version=1 id=doc-ta-isolated-exit node=74612d69736f6c617465642d65786974 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
隔离进程执行完 PreLaunch 后，在 `attachBaseContext()` 中立即 return，跳过 `b8l` 启动参数、主进程内存优化、第二批 FastSP、bootstrap 构造与 `bootstrap.e(this)`。

## 注意
隔离进程前面也没有进入主进程的 `i1d.c()` SP 预取分支；它走的是一条更少初始化的启动路径。

## 依据
- 源码：`decompiled/sources/com/taobao/tao/TaobaoApplication.java` 第 333–335 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md` 第 341–343 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-ta-isolated-exit -->
