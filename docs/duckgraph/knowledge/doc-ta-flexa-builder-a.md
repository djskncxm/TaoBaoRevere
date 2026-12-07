<!-- duckgraph:document version=1 id=doc-ta-flexa-builder-a node=74612d666c6578612d6275696c6465722d61 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`Flexa.Builder.a()` 的普通分支直接 `new a(this.f2514a, null, this.b, null, this.d, this.c, this.f, this.e, this.g, null)`，把 Builder 字段传给 Flexa 构造器并返回 Flexa 对象。

## 注意
`AnonymousClass1.run()` 调用的是 Builder 的 `a()`，不是直接 `new Flexa`；`f(null)`、`g(null)`、`d(true)`、`e(false)`、`b(true)` 只是先写 Builder 字段。构造本身在 `a()` 里发生。

## 依据
- 源码：`decompiled/sources/com/alibaba/flexa/compat/a.java` 第 67–70 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md` 第 985–1008 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-ta-flexa-builder-a -->
