<!-- duckgraph:document version=1 id=doc-ta-bundle-k node=74612d62756e646c652d6b -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`AppBundle.k()` 调用 `InjectClassLoader.Companion.inject(originalClassLoader, application)`：新 `PathClassLoader` 的 dexPath 是空字符串，parent 是原 ClassLoader；随后找 `LoadedApk`，反射替换 `LoadedApk.mClassLoader`，并把当前线程的 contextClassLoader 设为新 ClassLoader。

## 注意
- 不是在 `k()` 里指定一个下载 DEX 的路径；它是为之后缺类、资源或 native 库的分包处理留入口。
- 不会把已经加载的所有 Class 重新加载一遍。
- `k()` 在注入期间捕获 Exception 后只打印异常并正常返回，调用者 `j()` 仍继续执行后面的主进程判断、对象创建和生命周期监听注册。
- 只有未被内层处理、继续传播到外层 `d51.f()` 的 Throwable 才会中断剩余 Runnable；这不是事务回滚，前面成功登记的服务或修改过的字段可能还在。

## 依据
- 源码：`decompiled/sources/com/taobao/appbundle/a.java` 第 217–237、243–261 行；`decompiled/sources/com/taobao/appbundle/runtime/InjectClassLoader.java` 第 107–118 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md` 第 1062–1084 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-ta-bundle-k -->
