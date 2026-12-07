<!-- duckgraph:document version=1 id=doc-ta-patch-field node=74612d70617463682d6669656c64 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`replaceField(Class cls, String str, Object obj)`：`cls.getDeclaredField(str)` → `setAccessible(true)` → 对旧值执行 `obsoleted()` → `declaredField.set(null, obj)`，即写回静态字段。

## 注意
`Field.set(null, patch)` 设置的是静态字段；`str` 可能是 `$ipChange`，也可能是 `$ipChange$<hash>`。它不负责创建补丁对象，补丁对象由 `fixBaseFeatureClazz()` 加载。

## 依据
- 源码：`decompiled/sources/com/android/alibaba/ip/runtime/AbstractPatchesLoaderImpl.java` 第 156–161 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md` 第 508–511 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-ta-patch-field -->
