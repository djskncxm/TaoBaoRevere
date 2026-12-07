<!-- duckgraph:document version=1 id=doc-ta-delegate-normal node=74612d64656c65676174652d6e6f726d616c -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`va7.d()` 是常规/NG 代理选择：只有 `BootstrapMode.p()` 和 `va7.a(context)` 同时成立才选 `tao.f`，否则选 `tao.e`。过程中会写入能力位 8。

## 注意
`va7.a()` 要求启动类型为 0 或 1，且 `sto.b()` 可用；类型 1 会直接加 262144 位返回 true，类型 0 才继续检查首页路由/Themis 启动条件。能力位组合的完整运行场景仍未追完。

## 依据
- 源码：`decompiled/sources/tb/va7.java` 第 61–76 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md` 第 730 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-ta-delegate-normal -->
