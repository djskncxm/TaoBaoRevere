<!-- duckgraph:document version=1 id=doc-ta-prelaunch-select node=74612d7072656c61756e63682d73656c656374 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`s9t.a()` 按进程类型选择预启动实现：
- `str2.startsWith(":gpu_process") || z` → `xui`（MiniPreLaunch）。
- 否则 `TextUtils.equals(str, str2)` → `v0i`（MainPreLaunch）。
- 其余 → `x42`（BasicPreLaunch）。

## 注意
源码直接用了 `str2.startsWith()`，没有判空；不能把前面的进程名兜底当成一定成功。`str` 是包名，`str2` 是进程名，`z` 是 `isIsolatedProcess`。

## 依据
- 源码：`decompiled/sources/tb/s9t.java` 第 31–41 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md` 第 316–328 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-ta-prelaunch-select -->
