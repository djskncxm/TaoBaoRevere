<!-- duckgraph:document version=1 id=doc-ta-create-isolated node=74612d6372656174652d69736f6c61746564 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`super.onCreate()` 之后判断 `this.isIsolatedProcess`，为 true 直接 return。隔离进程已经完成父类的 debuggable 检查、生命周期回调注册和 Global Context 保存，随后跳过 `initAppBundle()` 和 `bootstrap.onCreate()`。

## 注意
attachBaseContext 里提前 return 只结束那个方法，不自动取消系统后续 onCreate；`:fixdoat` 如果进程仍活着，也可能走到这里的父类初始化。

## 依据
- 源码：`decompiled/sources/com/taobao/tao/TaobaoApplication.java` 第 453–456 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md` 第 957–968 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-ta-create-isolated -->
