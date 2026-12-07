<!-- duckgraph:document version=1 id=doc-ta-process-test node=74612d70726f636573732d74657374 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`TextUtils.equals(sProcessName, sPackageName)` 用来区分主进程：
- true：执行 `i1d.c(context, this.getter)` 预取系统 SP，并把 `isIsolatedProcess` 设为 false。
- false：调用 `d51.e()` 判断当前是否为隔离进程。

## 注意
进程名与包名不同只说明“非主进程”，不等于隔离进程；隔离身份由 `d51.e()` 决定。

## 依据
- 源码：`decompiled/sources/com/taobao/tao/TaobaoApplication.java` 第 316–321 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md` 第 66–87、232–238 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-ta-process-test -->
