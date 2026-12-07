<!-- duckgraph:document version=1 id=doc-ta-privacy node=74612d70726976616379 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`b8t.f()` 绑定隐私代理：保存 Application 和参数、设置 LauncherRuntime、通过 `b2n.d()` 注册 Welcome SP 变化监听，再执行 `lc0.d(...)`。`lc0.d()` 会通过 `ra.a()` 把 `ActivityThread.mH.mCallback` 包装成隐私消息代理。

## 注意
`onCreate()` 普通分支为空；它已经在 attach 注册好监听，后续 `shouldcreateprovision` 变化且条件通过时，监听器调用 `b8t.q()`，再由 `l()` 恢复真实代理。

## 依据
- 源码：`decompiled/sources/tb/b8t.java` 第 54–66、112–116 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md` 第 738–763、1108–1118 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-ta-privacy -->
