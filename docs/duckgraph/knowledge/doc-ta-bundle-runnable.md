<!-- duckgraph:document version=1 id=doc-ta-bundle-runnable node=74612d62756e646c652d72756e6e61626c65 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`TaobaoApplication.AnonymousClass1.run()` 的普通分支（第 79–81 行）只有一条链：`com.taobao.appbundle.a.Companion.a()` 取 AppBundle 单例；右边先构造 Flexa Builder，`f(null)`、`g(null)`、`d(true)`、`e(false)`、`b(true)` 依次写字段，最后 `a()` 构造 Flexa；再把 Flexa 对象传给 `AppBundle.j()`。

## 注意
- Flexa 的构造发生在 Builder 的 `a()` 里，不是只装一个参数包；图中单列 `ta-flexa-builder-a` 承接这一跳。
- `run()` 本身没有另开线程；它之所以同步执行，是因为 `d51.f()` 直接调用了 `runnable.run()`。
- `AppBundle.j()` 也是这个 Runnable 直接调用的；不要把它画成 Flexa 构造器调用。
- 本文件有两个同签名的 `public void run()`（另一个是 FastSP 预加载用的 `TaobaoApplication.c`），所以这个节点按行范围绑定，避免函数原型歧义。

## 依据
- 源码：`decompiled/sources/com/taobao/tao/TaobaoApplication.java` 第 65–80 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md` 第 985–1008 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-ta-bundle-runnable -->
