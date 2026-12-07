<!-- duckgraph:document version=1 id=doc-ta-prelaunch-crash node=74612d7072656c61756e63682d6372617368 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`s9t.c()` 准备启动时间、APP_ID、APP_KEY、渠道、当前进程和应用版本，调用 `wbr.b(...)`、`s0s.k(...)` 等初始化逻辑，并获取 `UncaughtCrashManager`。Java 未捕获异常这条线还能继续跟到 `k1s.b() → hyf.j() → ... → Thread.setDefaultUncaughtExceptionHandler(this)`。

## 边界
TCrash/UCCrash 的其他崩溃类型仍各有自己的实现，不能统统写成同一个 Thread 方法；本次没有递归展开它们的全部业务调用树。

## 依据
- 源码：`decompiled/sources/tb/s9t.java` 第 43–70 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md` 第 471–483 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-ta-prelaunch-crash -->
