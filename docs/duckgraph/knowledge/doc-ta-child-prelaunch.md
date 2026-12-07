<!-- duckgraph:document version=1 id=doc-ta-child-prelaunch node=74612d6368696c642d7072656c61756e6368 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`x42.b()` 是普通子进程 PreLaunch 的后半段，顺序为 `f → iia.q → AB 初始化 → zgg.a → e`。`zgg.a()` 里会通过 `ApplicationInvoker` 手动构造另一个 `TaoApplication`：`ClassLoader.loadClass`、`newInstance`、反射 `Application.attach`、再反射 `onCreate`。

## 注意
这不是系统又创建了一个进程，也不是 Manifest 换了入口，而是应用自己在当前进程手动构造另一个 Application 对象。`TaoApplication.onCreate()` 有静态 `sInit` 防重复。`u9a.b()`、`fx4.n()`、`safeclean.d.j()` 的注册/保存动作也不等于已经执行了异常恢复或清理。

## 依据
- 源码：`decompiled/sources/tb/x42.java` 第 49–78 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md` 第 478–483、540–556 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-ta-child-prelaunch -->
