<!-- duckgraph:document version=1 id=doc-ta-prelaunch-call node=74612d7072656c61756e63682d63616c6c -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`attachBaseContext()` 直接调用 `s9t.a(this, sPackageName, sProcessName, this.isIsolatedProcess).run()`；`run()` 在当前线程同步执行，没有 `Thread.start()` 或 `Handler.post()`。

## 注意
PreLaunch 内部的注册回调和提交任务才可能是后续异步执行，不能把这一行当成异步。

## 依据
- 源码：`decompiled/sources/com/taobao/tao/TaobaoApplication.java` 第 332 行；`decompiled/sources/tb/s9t.java` 第 72–82 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md` 第 304–316、330–341 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-ta-prelaunch-call -->
