<!-- duckgraph:document version=1 id=doc-ta-main-prelaunch node=74612d6d61696e2d7072656c61756e6368 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`v0i.b()` 是主进程 PreLaunch 的后半段，顺序为 `g → f → iia.q → AB 初始化 → e`。`v0i.g()` 里 `ppo.b()` 单例、`f()` 保存版本、`e()` 保存 Application、`d()` 通过反射 `MessageQueue.mMessages` 遍历消息链表，偷看主线程接下来要启动的组件。

## 注意
这是偷看消息队列，不是在启动 Activity；旧系统和新系统 Activity 启动消息格式不同，分别用 `diq`/`ciq` 解析。取不到上下文时允许为 null，后面的启动代理会补默认上下文。

## 依据
- 源码：`decompiled/sources/tb/v0i.java` 第 19–30、38–51 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md` 第 478、485–497 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-ta-main-prelaunch -->
