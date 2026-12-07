<!-- duckgraph:document version=1 id=doc-mf-network node=6d662d6e6574776f726b -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`anetwork.channel.aidl.NetworkService` 是 `android:exported="false"` 的 Service，带 `anetwork.channel.aidl.IRemoteNetworkGetter` intent-filter；原文判断阿里的网络框架/MTOP SDK 通过它发请求。

## 注意
这是清单层的入口声明，实际调用链、Binder 实现和 MTOP 初始化仍需单独分析；本次未展开。

## 依据
- 源码：`decompiled/resources/AndroidManifest.xml` 第 5589–5595 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/一、Manifest分析.md` 第 40–54 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-mf-network -->
