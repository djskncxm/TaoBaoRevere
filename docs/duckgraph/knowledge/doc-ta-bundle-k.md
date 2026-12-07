<!-- duckgraph:document version=1 id=doc-ta-bundle-k node=74612d62756e646c652d6b -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`AppBundle.k()` 调用 `InjectClassLoader.Companion.inject(originalClassLoader, application)`：新 `PathClassLoader` 的 dexPath 是空字符串，parent 是原 ClassLoader；随后找 `LoadedApk`，反射替换 `LoadedApk.mClassLoader`，并把当前线程的 contextClassLoader 设为新 ClassLoader。

## 注意
- 不是在 `k()` 里指定一个下载 DEX 的路径；它是为之后缺类、资源或 native 库的分包处理留入口。
- 不会把已经加载的所有 Class 重新加载一遍。
- `k()` 捕获 Exception；更外层 `d51.f()` 捕获 Throwable，失败会结束本次 AppBundle 初始化并返回，但前面成功登记的服务或修改过的字段可能还在。

## 依据
- 源码：`decompiled/sources/com/taobao/appbundle/a.java` 第 243–260 行；`decompiled/sources/com/taobao/appbundle/runtime/InjectClassLoader.java` 第 107–118 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md` 第 1062–1084 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-ta-bundle-k -->
