<!-- duckgraph:document version=1 id=doc-ta-delegate-process node=74612d64656c65676174652d70726f63657373 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`va7.g()` 处理非主进程分派：channel 的特殊出口仍保留在代码里，但当前 `ADaemon.optChannelSyncLaunch()` 固定返回 true，因此 channel 和其他非主进程都会走 `c8t`。

## 注意
具体条件包含 channel 名称和 `TextUtils.equals(b8lVar.f15072a, b8lVar.b)`，不要简化成“非主进程一律 c8t”而不看条件。

## 依据
- 源码：`decompiled/sources/tb/va7.java` 第 87–99 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md` 第 717–724 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-ta-delegate-process -->
