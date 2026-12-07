<!-- duckgraph:document version=1 id=doc-ta-idle node=74612d69646c65 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`jc.k()` 先检查是否已设置过，否则设置静态标志并创建 `MessageQueue.IdleHandler`：API ≥ 23 通过 `Looper.getMainLooper().getQueue().addIdleHandler()` 注册；低版本先 `Handler.post` 到主线程，再 `Looper.myQueue().addIdleHandler()`。

## 注意
空闲回调以后执行时，`nca.f == 0` 才设置 WARM 并通知观察器，然后返回 false，不继续保留这个 IdleHandler。它不是 100ms 后直接执行完整启动，也不是在 onCreate 里阻塞等待消息队列空闲。

## 依据
- 源码：`decompiled/sources/tb/jc.java` 第 221–260 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md` 第 1135–1139 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-ta-idle -->
