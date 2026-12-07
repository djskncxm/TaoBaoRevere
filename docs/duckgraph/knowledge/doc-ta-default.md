<!-- duckgraph:document version=1 id=doc-ta-default node=74612d64656661756c74 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`rx6` 是重复初始化 bootstrap 时选到的默认代理：构造里记录重复初始化警告，`f()`、`e()`、`onCreate()` 的普通分支都只打日志。

## 注意
这个分支没有隐藏着另一次正常初始化，可以在这里结束。

## 依据
- 源码：`decompiled/sources/tb/rx6.java` 第 37–46 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md` 第 734–736 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-ta-default -->
