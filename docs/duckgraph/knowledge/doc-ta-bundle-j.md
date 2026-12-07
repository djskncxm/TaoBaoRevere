<!-- duckgraph:document version=1 id=doc-ta-bundle-j node=74612d62756e646c652d6a -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 结论
`AppBundle.j()` 先保存 Application 并 `BundleInfoManager.instance().init(application)`，然后检查 `isFlexaEnabled()`。为 true 才继续：初始化动态部署配置 `q48`，根据 `q48.a(application)` 分两条路径，最后都调用 `k()`；主进程还会创建安装控制对象和 `al9` 生命周期监听器，并注册到 Application。

## 分支
- `q48.a(application)` 为 true：当前版本没有 `deploy_version_<version>` 记录且本地部署集合非空时，给 `bcq`/`rdq` 登记回调。
- 否则：取当前动态部署版本；`s11.f()` 进程名必须等于包名；部署版本和 feature 集合非空时，`schedule(..., 500ms)` 再登记 `bcq` 回调。

## 注意
- `flexaEnabled` 和 `appBundleEnabled` 是两个字段；`BundleInfoGenerator` 静态初值里 flexaEnabled=true、appBundleEnabled=false，不能拿另一个 false 断言这里不执行。
- 500ms 是调度延迟，不是当前线程睡眠，也不保证精确在半秒时执行。
- 没满足条件不提交这组任务，但两支后面都会继续 `k()`。

## 依据
- 源码：`decompiled/sources/com/taobao/appbundle/a.java` 第 188–238 行。
- 原文：`docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md` 第 1035–1060 行。
<!-- duckgraph:end id=analysis-1 -->

<!-- duckgraph:document-end id=doc-ta-bundle-j -->
