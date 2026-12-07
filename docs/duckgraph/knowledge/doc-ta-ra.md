<!-- duckgraph:document version=1 id=doc-ta-ra node=74612d7261 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`ra.a()` 反射 `ActivityThread.currentActivityThread()` 取得 ActivityThread，再取 `mH`（系统主线程 Handler）和 `mCallback`，调用传入的包装器生成新 Callback 并写回 `mH.mCallback`。

## 注意
它接管的是系统 Handler 的 Callback 入口，不是替换 Looper，也不是新开主线程；反射异常会捕获并返回 false。

## 依据
- 源码：`decompiled/sources/tb/ra.java` 第 61–77 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md` 第 779–787 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-ta-ra -->
