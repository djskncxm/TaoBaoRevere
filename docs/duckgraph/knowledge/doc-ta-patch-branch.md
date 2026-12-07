<!-- duckgraph:document version=1 id=doc-ta-patch-branch node=74612d70617463682d6272616e6368 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`attachBaseContext()` 开头的 `$ipChange` 判断决定本次调用是否被热修复接管：`ipChange instanceof IpChange` 为 true 时调用 `ipc$dispatch("1eb0a9a8", ...)` 并直接 return；false 才进入普通实现。

## 注意
- 图谱中的所有流程都按普通分支整理，不能把普通分支的执行结果当成补丁执行结果。
- 补丁对象的具体类、补丁 DEX 是否真的加载，需要运行时确认。

## 依据
- 源码：`decompiled/sources/com/taobao/tao/TaobaoApplication.java` 第 301–305 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md` 第 301–305、377–380 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-ta-patch-branch -->
