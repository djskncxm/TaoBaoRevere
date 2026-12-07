<!-- duckgraph:document version=1 id=doc-ta-fast-submit node=74612d666173742d7375626d6974 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
主进程在 `attachBaseContext()` 末尾提交第二批 SP 预加载：`j1o0.a(this)` 生成名称列表，`FastSpFactory.a(context).a()` 为 true 时追加 `exl.KEY`、`home_pass_params`、`home_device`；每个名称包成 `TaobaoApplication.c` 交给 `Coordinator.execute()`。

## 注意
`Coordinator.execute` 是线程池提交，不是当前线程直接 run；主线程提交后继续，不等待全部预加载结束。任务体是 `TaobaoApplication.c.run()`，在图中单独用 `ta-fast-runnable` 节点表示。`n1x.a()` 里通过 `n1x.d/e/f` 的 `m7l.a("MemKeeper")` 也可能提前触发 FastSP 工厂初始化。

## 依据
- 源码：`decompiled/sources/com/taobao/tao/TaobaoApplication.java` 第 343–350 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md` 第 644–683 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-ta-fast-submit -->
