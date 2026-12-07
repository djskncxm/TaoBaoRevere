<!-- duckgraph:document version=1 id=doc-ta-queuedwork node=74612d717565756564776f726b -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`AsyncSharedPreferences.e()` 名为 ANR 适配，实际在改系统 `QueuedWork`：API < 26 或已经优化过直接返回；否则反射 `QueuedWork`，保存原 Handler，用 `ProxyLinkList` 替换 `sWork` 和 `sFinishers`，创建 `HandlerThread("tbp-queued-work-looper")` 和绑定该线程的 Handler，发送消息 12331，并在自检时移除原 Handler 的消息 1。

## 关键差异
- `sWork = new ProxyLinkList(原工作列表)` 的 `isWork = true`；`sFinishers = new ProxyLinkList()` 的 `isWork = false`。
- 工作任务转给 VExecutors 创建的线程池（大小 2，线程名 `tbuprofen-thread`）；finishers 的 `add()` 直接返回 true、`size()` 返回 0，看起来像空列表。
- JADX 把 `ProxyLinkList.isWork` 还原成固定 false；应按 DEX 的两个构造器常量 0/1 理解。

## 图中关系
与 `i1d.b()` 的边是机制关联：系统 SP 的 apply 异步收尾涉及 QueuedWork，不表示这里直接调用 SP 缓存方法，也不是布尔分支。

## 边界
失败时会尝试回退到新的 LinkedList 和原 Handler，并停止自建 HandlerThread；这是新建列表，不是原对象原样装回。外层有 catch，通常不会直接中断 Application 初始化。

## 依据
- 源码：`decompiled/sources/com/taobao/android/tbuprofen/adapter/anr/AsyncSharedPreferences.java` 第 216–260 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md` 第 558–589 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-ta-queuedwork -->
