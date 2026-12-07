<!-- duckgraph:document version=1 id=doc-mf-welcome node=6d662d77656c636f6d65 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`com.taobao.tao.welcome.Welcome` 在 Manifest 中声明为 Activity，带 `MAIN`/`LAUNCHER` intent-filter，是桌面启动入口；启动模式为 `singleTop`，屏幕方向设置为 `behind`。

## 注意
原文指出它“是非常非常简单的包装层，实际内容还不知道在什么地方被包装着”；具体页面逻辑在 `Welcome.onCreate()` 和 `HostController` 里。

## 依据
- 源码：`decompiled/resources/AndroidManifest.xml` 第 4944–4960 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/一、Manifest分析.md` 第 15–32 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-mf-welcome -->
