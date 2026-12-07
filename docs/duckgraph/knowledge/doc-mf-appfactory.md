<!-- duckgraph:document version=1 id=doc-mf-appfactory node=6d662d617070666163746f7279 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`android:appComponentFactory="com.taobao.appbundle.runtime.AppBundleComponentFactory"` 指定组件实例化工厂；它位于 `<application>` 标签属性中，不是普通组件。

## 注意
原文第 62–65 行记录：这类工厂在壳方案里很常用，原作者听共同维护者提醒后了解到它“主要是兜底实现，没有风控点和埋点”。这是笔记中的判断，本次没有重新验证其实现。

## 依据
- 源码：`decompiled/resources/AndroidManifest.xml` 第 303 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/一、Manifest分析.md` 第 62–65 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-mf-appfactory -->
