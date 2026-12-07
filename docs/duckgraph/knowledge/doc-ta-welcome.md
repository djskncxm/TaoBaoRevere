<!-- duckgraph:document version=1 id=doc-ta-welcome node=74612d77656c636f6d65 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`Welcome.onCreate()` 本身页面逻辑很少：先 `HostController.create(this, bundle)`，再 `onPreCreate(bundle)`；为 true 时只调父类 `onCreate()` 后返回，否则继续 `welController.onCreate(bundle)`。

## 后续路径（原文）
- `HostController` 有 A/B 两个实现：A 做启动检查和跳转，B 可直接承载主界面；正常点桌面图标不能直接认定一定选 B。
- B → `uor.b()` → `ATB`/`BTBMainController` → `TBFragmentTabHost` → `HomepageFragment`。
- ATB 直接初始化 TabHost；BTB 中间多一层 `TBMainFragment`。`uor.b()` 不创建首页，首页类名在导航配置里注册，选中 Tab 后由 `doTabChanged()` 的 `Fragment.instantiate()` 创建。
- `LauncherRuntime.m`：`m = 有全新安装位(1024) || 没有NG调度位(8) || 有Themis冷启动位(4)`；`createController()` 在 m 为 false 时才选 B。能力组合如何产生还没追完。

## 边界
本次只把 Welcome 作为 Manifest 入口节点保留，没有为 A/B Controller、TabHost 和首页再建深入图；后续可按同一方式展开。

## 依据
- 源码：`decompiled/sources/com/taobao/tao/welcome/Welcome.java` 第 186–206 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/三、Welcome分析.md` 第 1–27 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-ta-welcome -->
