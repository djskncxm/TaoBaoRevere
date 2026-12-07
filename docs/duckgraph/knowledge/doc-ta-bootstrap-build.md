<!-- duckgraph:document version=1 id=doc-ta-bootstrap-build node=74612d626f6f7473747261702d6275696c64 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`new gi2.b(this, b8lVar).a()` 构造 bootstrap；三参构造器只是 synthetic 转发，最终进入两参 `gi2` 构造。`bootstrap.e(this)` 是 `q41` 接口的 attach 阶段通知，不是再次调用 Android `attachBaseContext()`。

## 注意
真正的代理在 `gi2` 内部；Hook 或打印 `this.bootstrap` 只会看到 `gi2`，需要继续看它的内部字段才能知道选的是谁。

## 依据
- 源码：`decompiled/sources/com/taobao/tao/TaobaoApplication.java` 第 352–354 行；`decompiled/sources/tb/gi2.java` 第 38–47、77 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md` 第 685–708 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-ta-bootstrap-build -->
