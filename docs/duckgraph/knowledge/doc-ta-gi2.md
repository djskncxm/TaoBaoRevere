<!-- duckgraph:document version=1 id=doc-ta-gi2 node=74612d676932 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`gi2` 构造时先记录 uptime，再用 `AtomicBoolean.compareAndSet(false, true)` 判断是否首次初始化：
- 首次成功：`va7.b(application, params)` 选择真实代理。
- 已经初始化过：`va7.c()` → `rx6` 默认代理，只记录日志。
- 无论哪种代理，随后都调用它的 `f(application, params)` 绑定应用。

## 注意
CAS 的布尔值 `c` 表示“是否首次初始化”，不是“是否主进程”。

## 依据
- 源码：`decompiled/sources/tb/gi2.java` 第 77–88 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md` 第 695–708 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-ta-gi2 -->
