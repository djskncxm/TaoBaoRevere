<!-- duckgraph:document version=1 id=doc-tb-memory node=6d656d6f7279 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 整理摘要
64 位进程跳过。libpatrons.so 是 JNI 分析边界，不能按 Java 名称推断 native 内存操作。

## 代码定位
/home/duck/NewCode/Android/Projects/TaoBao2/decompiled/sources/tb/n1x.java
第 16–37 行；源文件 SHA-256：c0f8067bebae05718b970bf875dbe0efe9f8ba1c4cafc4abe913c06bfbf06e5b

## 图谱入口
所有节点和关系均在项目根目录 duckgraph.xml 的同一张大图中，无需切换专题 XML。

## 证据边界
整理依据是现有文档与本地反编译文本，不代表动态验证。理解状态保留未阅读，交由你确认。Trace/阅读顺序/后续事件等边不等于直接调用。

<!-- duckgraph:end id=analysis-1 -->

## 我的笔记

<!-- duckgraph:begin id=notes-1 kind=notes author=user -->
## 原笔记出处
/home/duck/NewCode/Android/Projects/TaoBao2/docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md，第 605–643 行：n1x.a：32 位进程的内存优化

### n1x.a：32 位进程的内存优化

```java
if (c()) {
    return;
}
boolean defaultEnabled = b(map);
if (d(application, defaultEnabled)) new n11().a();
if (Build.VERSION.SDK_INT <= 30) {
    if (e(application, defaultEnabled)) new dos().a();
    if (f(application, defaultEnabled)) new m1x(application).b();
}
```

第一个 c() 判断是不是 64 位进程。API >= 23，`zsw.a()` 最终是 `Process.is64Bit()`；更早的版本反射 `VMRuntime.getRuntime().is64Bit()`，失败默认 true，跳过优化。这里判断的是当前进程位数，不是手机 CPU 支不支持 64 位

`b(map)` 读 appVersion，按点分割超过 3 段就 true，这个结果只影响开关的默认值，不要自行给版本类型取名字。三个开关都读 `MemKeeper` 配置里的字符串，再和 `"true"` 比较

| 开关                     | defaultEnabled 为 true / false 时的默认值 | 动作                                                |
| ------------------------ | ----------------------------------------- | --------------------------------------------------- |
| shouldHookApkMap         | "true" / "false"                          | n11 → \_Patrons.reuseDupApkMap()                    |
| shouldHookTTF            | "true" / "false"                          | dos → \_Patrons.shrinkTTF(new int[0])，仅 API <= 30 |
| shouldHookWebViewFactory | "true" / "false"                          | m1x.b()，仅 API <= 30                               |

前两项在 `_Patrons` 内还检查 native 库是否加载、是否已经执行，没加载或已经执行就返回 0。真正进入的是应用自己的 native `reuseApkMap()` 和 `shrinkTTF(int, int[])`，库名 `patrons`。这是 `libpatrons.so` 的 JNI 边界，不是 Android SDK 方法，Java 只能确认调用意图和参数，不能凭名字就写出它到底 munmap 了哪块内存

WebView 这条更绕：先调用 native `deleteWebViewReservation()`，返回值大于 0 才继续，否则只打印 failed；之后读 `shouldUseNewCookieManager`，默认字符串 true，初始化自带 CookieSyncManager，再反射改 `android.webkit.WebViewFactory.sProviderInstance`

```text
旧 sProviderInstance
  → 包进 z1n 这个 InvocationHandler
  → Proxy.newProxyInstance(... WebViewFactoryProvider ...)
  → 新代理写回 WebViewFactory.sProviderInstance
```

代理以后被调用时，开启 Cookie 开关就把 `getCookieManager()` 指到自带 CookieManagerAdapter；debuggable 条件满足时还代理 `getStatics()`；其他调用保留原 provider，没有原对象才反射 getFactoryClass/getProviderClass，按系统版本构建 provider，再 Method.invoke 转发。这里不是把所有 WebView 方法永久禁用了，而是替换 provider 入口并按需加载

接着按 API 版本反射 `nativeLoadWithRelroFile`，API >= 26 从 `WebViewLibraryLoader` 找，旧系统从 `WebViewFactory` 找，传入 `"~~~ForReleaseWebViewReservation~"` 和 `/dev/null` 这些特殊参数。这才是这一支明确到达的 Android Framework native 入口，实际效果仍受系统实现影响。`m1x.b()` 捕获 Throwable 并打印，所以失败可以继续启动

<!-- duckgraph:end id=notes-1 -->

<!-- duckgraph:document-end id=doc-tb-memory -->
