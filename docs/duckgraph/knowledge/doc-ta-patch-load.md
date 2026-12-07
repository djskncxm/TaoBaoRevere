<!-- duckgraph:document version=1 id=doc-ta-patch-load node=74612d70617463682d6c6f6164 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`fixBaseFeatureClazz(str)` 从当前 ClassLoader 加载 `str + "$ipReplace"` 并 `newInstance()`，再加载原类；如果目标名带 `|`，按后缀 hash 逐个 `replaceField(cls, "$ipChange$<hash>", patch)`，否则 `replaceField(cls, "$ipChange", patch)`。

## 注意
实际补丁是否存在、加载哪个补丁类、目标类的 `$ipChange` 是否被写回，都需要运行时确认；不能从加载器存在推断已装补丁。异常路径返回 false 并回调 `onLoadResult`。

## 依据
- 源码：`decompiled/sources/com/android/alibaba/ip/runtime/AbstractPatchesLoaderImpl.java` 第 68–118 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md` 第 508–511 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-ta-patch-load -->
