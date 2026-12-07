<!-- duckgraph:document version=1 id=doc-ta-deferred-create node=74612d64656665727265642d637265617465 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`c8t.onCreate()` 记录 `ngNextAppCreate` 和 `CreateTime`，再调用 `a()`：
- 非主进程（`this.g == false`）：直接 `jc.k()` 后返回。
- 主进程：标记 `ngPreWarm=false`，向主 Looper 的 Handler 发送 100ms 延迟消息；消息类型 100 到达时标记 `ngPreWarm=true`，再调用 `jc.k()`。

## 注意
图中 `oc-deferred-idle-sub` 是 Trace：非主进程路径为 `onCreate() → a() → jc.k()`，不是直接调用。`oc-deferred-idle-msg` 是后续事件，条件 `message.what == 100` 属于 `handleMessage()` 收到消息时的判断。

当前直接动作是“延迟安装空闲观察，再通知观察器”，不是 Handler 回调里直接调用真实代理的 onCreate。Activity 触发 `c8t.l()` 时可能 `removeMessages(100)`，这条延迟消息不保证一定执行。

## 依据
- 源码：`decompiled/sources/tb/c8t.java` 第 172–199、280–293 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md` 第 1120–1139 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-ta-deferred-create -->
