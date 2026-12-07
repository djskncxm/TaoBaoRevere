<!-- duckgraph:document version=1 id=doc-ta-bootstrap-create node=74612d626f6f7473747261702d637265617465 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`onCreate()` 中如果 `this.bootstrap != null`，调用 `bootstrap.onCreate()`。正常创建时 `this.bootstrap` 是 `gi2`，真正的代理在 `gi2` 内部；`gi2.onCreate()` 的顺序是：开始 Trace/日志 → 若 `this.c` 记录 `lifeCycle#onCreate` uptime → `f18856a.onCreate()` → 若 `this.c` 记录 `lifeCycle#appComplete` uptime → 结束 Trace。

## 注意
- `appComplete` 只表示这个调用点结束，不等于所有启动任务完成。
- 没有 try/finally 包住代理，代理抛异常时后面的完成时间和 `Trace.end` 不一定会执行。
- 代理类型不同，`onCreate()` 的行为不同：rx6 只打日志、b8t 为空、c8t 安排启动观察、tao.e 发调度生命周期事件、tao.f 只在 1024 位时提交隐私内核任务。

## 依据
- 源码：`decompiled/sources/com/taobao/tao/TaobaoApplication.java` 第 457–461 行；`decompiled/sources/tb/gi2.java` 第 59–75 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md` 第 1086–1118 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-ta-bootstrap-create -->
