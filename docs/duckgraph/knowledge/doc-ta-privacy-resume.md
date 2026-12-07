<!-- duckgraph:document version=1 id=doc-ta-privacy-resume node=74612d707269766163792d726573756d65 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`b8t.l()` 在隐私同意后恢复真实代理：先 `va7.d()` 创建正常代理，注销自己的 Activity 回调并暂存/清理回调列表，再调用正常代理的 `f()`、`e()`、`onCreate()`；如果已经记录过 Activity，则补发 Created/Started/Resumed。

## 注意
补发通过 `kb0` 反射调用 `Application.dispatchActivityCreated/Started/Resumed`。这是以后事件触发的路径，不是当前 attach 一定执行到这些 dispatch。

## 依据
- 源码：`decompiled/sources/tb/b8t.java` 第 84–110 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md` 第 765–773 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-ta-privacy-resume -->
