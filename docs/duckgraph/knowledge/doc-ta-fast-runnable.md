<!-- duckgraph:document version=1 id=doc-ta-fast-runnable node=74612d666173742d72756e6e61626c65 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`TaobaoApplication.c.run()` 的普通分支只有 `m7l.a(TaobaoApplication.this, this.e, 0)`。它就是 `attachBaseContext()` 主进程分支里 `Coordinator.execute(new c(name))` 提交的 FastSP 预加载任务体。

## 注意
`Coordinator.execute` 只是提交任务，`run()` 由线程池以后执行；不要把它画成 attach 当前线程直接调用 `m7l.a()`。本文件有两个同签名的 `public void run()`，所以这个节点按行范围绑定。

## 依据
- 源码：`decompiled/sources/com/taobao/tao/TaobaoApplication.java` 第 138–157、343–350 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md` 第 644–683 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-ta-fast-runnable -->
