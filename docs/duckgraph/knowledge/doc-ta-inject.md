<!-- duckgraph:document version=1 id=doc-ta-inject node=74612d696e6a656374 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`InjectClassLoader.inject()` 创建 `InjectClassLoader("", originalClassloader)`，通过 `jra` 找 `LoadedApk`：先尝试已有 Application 的 `mLoadedApk`，否则反射 `ActivityThread.currentActivityThread()` 和 `ActivityThread.mPackages`，按包名取 WeakReference 里的 LoadedApk；拿不到再尝试 AppBundle 保存的 Application 的 `mLoadedApk`。最后写 `LoadedApk.mClassLoader` 并设置当前线程 contextClassLoader。

## 注意
新类继承 Android `PathClassLoader`；dexPath 为空，原 ClassLoader 作为 parent。它是后续分包缺类处理的入口，不是当前加载补丁 DEX 的地方。

## 依据
- 源码：`decompiled/sources/com/taobao/appbundle/runtime/InjectClassLoader.java` 第 107–118 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md` 第 1069–1080 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-ta-inject -->
