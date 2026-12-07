<!-- duckgraph:document version=1 id=doc-ta-ip-interface node=74612d69702d696e74657266616365 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`IpChange` 是方法分发接口，只声明 `Object ipc$dispatch(String str, Object[] objArr)`；它不是 Binder 接口。

## 注意
`attachBaseContext()` 调用 `ipc$dispatch("1eb0a9a8", ...)` 后直接 return。补丁实现及其后续调用目标未知，不能从这个接口推断它会再次进入原 APK 的 `attachBaseContext()`；图中不建立这条动态分派目标边。

存在 `IpChange` 加载器或看到 `$ipChange` 字段，不证明本次运行已经安装了补丁；需要运行时确认目标类的 `$ipChange` 是否非空、实际补丁类和 ClassLoader。

## 依据
- 源码：`decompiled/sources/com/android/alibaba/ip/runtime/IpChange.java` 第 6 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md` 第 379、511 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-ta-ip-interface -->
