<!-- duckgraph:document version=1 id=doc-ta-install-branch node=74612d696e7374616c6c2d6272616e6368 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`attachBaseContext()` 在保存 `sApplication = this` 后进入安装/隔离分支：
- `isIsolatedProcess == true`：用 `getProcessNameIsolate(context)` 补进程名，跳过 `s11.h()`。
- 否则执行 `s11.h(context)`；失败则 `Process.killProcess(Process.myPid())` 并 return。

## 注意
`getProcessNameIsolate()` 名字像每次都查，实际 `sProcessName` 非 null 就直接返回缓存。

## 依据
- 源码：`decompiled/sources/com/taobao/tao/TaobaoApplication.java` 第 322–328 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md` 第 274–300、404–413 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-ta-install-branch -->
