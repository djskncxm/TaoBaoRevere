<!-- duckgraph:document version=1 id=doc-ta-bundle node=74612d62756e646c65 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`initAppBundle()` 本身很短：方法开头先看 `$ipChange`，普通分支才判断 `isMainProcess()`；只有主进程执行 `d51.f(new AnonymousClass1())`。`d51.f()` 的实现是 try 里直接 `runnable.run()`，没有 Thread.start、Handler.post 或线程池提交，所以主进程在当前线程同步进入 Runnable。

## Runnable 内部
- `AnonymousClass1.run()`（本文件第 65–80 行）的普通分支只有一条链：取 AppBundle 单例，构造 Flexa Builder（`f(null)`、`g(null)`、`d(true)`、`e(false)`、`b(true)`），`a()` 构造 Flexa，再交给 `AppBundle.j()`。
- 内部后续注册回调和提交任务才分别算延迟执行。

## 注意
`d51.f()` 捕获 Throwable，Runnable 内未被局部捕获、传播到这里的异常会中断剩余初始化并返回，`onCreate()` 仍能继续 bootstrap；这个捕获不是事务回滚，前面成功登记的服务或修改过的字段可能还在。

## 依据
- 源码：`decompiled/sources/com/taobao/tao/TaobaoApplication.java` 第 251–259、65–80 行；`decompiled/sources/tb/d51.java` 第 70–82 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md` 第 970–1008、1080 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-ta-bundle -->
