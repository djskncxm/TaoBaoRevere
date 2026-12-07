<!-- duckgraph:document version=1 id=doc-ta-sto node=74612d73746f -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`sto.b()` 检查 API ≥ 23 且反射拿到了 `MessageQueue.postSyncBarrier()` 与 `removeSyncBarrier(int)`；它是确认消息同步屏障能力，不是检查某个类随便存在。

## 注意
后续 `sto.c()` / `sto.f()` 会对主 Looper 的 MessageQueue 调用这两个系统方法；屏障用于控制同步消息与异步消息调度，不是凭空多出一条线程。

## 依据
- 源码：`decompiled/sources/tb/sto.java` 第 25–34 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md` 第 730–732、834 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-ta-sto -->
