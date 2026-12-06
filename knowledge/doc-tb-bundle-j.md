<!-- duckgraph:document version=1 id=doc-tb-bundle-j node=62756e646c652d6a -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 整理摘要
flexaEnabled 与 appBundleEnabled 是不同字段。500ms schedule 是提交，不保证精确执行时间。

## 代码定位
/home/duck/NewCode/Android/Projects/TaoBao2/decompiled/sources/com/taobao/appbundle/a.java
第 188–241 行；源文件 SHA-256：ff08057891652c71fba49d9bbcf4492055300514d7767a14f31c4aa5ad638959

## 图谱入口
所有节点和关系均在项目根目录 duckgraph.xml 的同一张大图中，无需切换专题 XML。

## 证据边界
整理依据是现有文档与本地反编译文本，不代表动态验证。理解状态保留未阅读，交由你确认。Trace/阅读顺序/后续事件等边不等于直接调用。

<!-- duckgraph:end id=analysis-1 -->

## 我的笔记

<!-- duckgraph:begin id=notes-1 kind=notes author=user -->
## 原笔记出处
/home/duck/NewCode/Android/Projects/TaoBao2/docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md，第 1035–1061 行：AppBundle.j：读组件清单，登记更新监听

### AppBundle.j：读组件清单，登记更新监听

Flexa 构造成功后才进 `com.taobao.appbundle.a.j(flexa)`，先保存 Application，再 `BundleInfoManager.instance().init(application)`，随后检查 isFlexaEnabled()

清单初始化也是有分支的：已经 mInit 就返回；Context 或应用版本为空也返回；版本等于 FeatureInfoGenerator.appVersion 就用生成的 Java 清单，否则 `d49.a(context)` 读 assets 下的 `bundleInfo-<版本>.json`。读取落点是 `AssetManager.open()`、InputStream 和 JSON 解析，失败还有尝试回退和由已有 BundleListing 转成 DynamicFeatureInfo 的逻辑

当前 `BundleInfoGenerator` 静态初值里 flexaEnabled 为 true，而 appBundleEnabled 为 false，这是两个字段。j() 检查的是 flexaEnabled，不能拿另一个 false 就断言下面不执行。字段可变，热修复也可能改方法，所以这里说的是 APK 里的初始值

flexaEnabled 为 false，j() 到此结束，但前面 Flexa 构造做过的工作不会撤销。为 true 才继续拿分包管理器，初始化 q48 动态部署配置，它会经 PackageManager 取版本，打开 dynamicdeploy_features 和按版本分开的备份 SP

随后两条路径

```text
q48.a(application) 为 true
  → 当前版本没有 deploy_version_<version> 记录，并且本地部署集合非空
  → 给 bcq 和 rdq 登记回调

否则
  → 取当前动态部署版本
  → s11 缓存的进程名必须等于包名
  → 部署版本非空，feature 集合非空
  → ScheduledExecutorService.schedule(..., 500ms)
  → 再登记一个 bcq 回调
```

没满足条件就不提交这组任务，但两支后面都会继续 k()，不是没有动态更新就不装 ClassLoader。这里 schedule 只是提交，500ms 是调度延迟，不是当前线程睡眠，也不保证精确在半秒时执行

<!-- duckgraph:end id=notes-1 -->

<!-- duckgraph:document-end id=doc-tb-bundle-j -->
