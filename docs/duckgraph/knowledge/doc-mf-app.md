<!-- duckgraph:document version=1 id=doc-mf-app node=6d662d617070 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`AndroidManifest.xml` 的 `<application android:name="com.taobao.tao.TaobaoApplication" ...>` 指定了进程级 Application；同一标签还设置了 `android:appComponentFactory="com.taobao.appbundle.runtime.AppBundleComponentFactory"` 等属性。

## 清单分析摘要
- Activity：文档统计 487 个；主入口是 `com.taobao.tao.welcome.Welcome`，带 MAIN/LAUNCHER intent-filter。
- Provider：文档统计 14 份，属于跨进程数据共享接口，暂不作为主线。
- Service：`anetwork.channel.aidl.NetworkService` 声明了 `anetwork.channel.aidl.IRemoteNetworkGetter`，是 MTOP/anetwork 网络框架的入口，后续值得单独看。
- Receiver：文档判断暂不重要，遇到再看。
- `appComponentFactory`：文档记录为壳常用的组件实例化兜底；原作者笔记提到“主要是兜底实现，没有风控点和埋点”，这是笔记观点，未在本次重新验证。

## 依据
- 源码：`decompiled/resources/AndroidManifest.xml` 第 289–303 行；Welcome 声明第 4944–4960 行；NetworkService 第 5589–5595 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/一、Manifest分析.md` 第 1–65 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-mf-app -->
