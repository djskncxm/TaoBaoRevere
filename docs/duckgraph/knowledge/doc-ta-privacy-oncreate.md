<!-- duckgraph:document version=1 id=doc-ta-privacy-oncreate node=74612d707269766163792d6f6e637265617465 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`b8t.onCreate()` 普通分支为空；它不在这里继续启动，而是依靠 attach 阶段注册的 Welcome SP 变化监听，在 `shouldcreateprovision` 改变且条件通过时调用 `b8t.q()`，再由 `l()` 恢复真实代理。

## 注意
不能把“空 onCreate”理解成应用初始化结束；隐私代理的后续动作由配置变化事件触发。

## 依据
- 源码：`decompiled/sources/tb/b8t.java` 第 112–116 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md` 第 1108–1118、738–743 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-ta-privacy-oncreate -->
