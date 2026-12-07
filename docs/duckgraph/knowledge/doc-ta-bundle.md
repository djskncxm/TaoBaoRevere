<!-- duckgraph:document version=1 id=doc-ta-bundle node=74612d62756e646c65 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`initAppBundle()` 只在 `isMainProcess()` 为 true 时执行：`d51.f(new AnonymousClass1())`，而 `d51.f()` 的实现就是 try 里 `runnable.run()`，没有 Thread.start 或 Handler.post。因此主进程在当前线程同步进入 Runnable。

## Runnable 内部
- 构造 Flexa：`com.alibaba.flexa.compat.a.b(...).f(null).g(null).d(true).e(false).b(true).a()`。
- 把 Flexa 对象交给 `AppBundle.j()`。
- 内部后续注册回调和提交任务才分别算延迟执行。

## 注意
`d51.f()` 捕获 Throwable，Runnable 内失败会结束本次 AppBundle 初始化并返回，`onCreate()` 仍能继续 bootstrap；这个捕获不是事务回滚，前面成功登记的服务或修改过的字段可能还在。

## 依据
- 源码：`decompiled/sources/com/taobao/tao/TaobaoApplication.java` 第 251–259 行；`decompiled/sources/tb/d51.java` 第 70–80 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md` 第 970–1008、1080 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-ta-bundle -->
