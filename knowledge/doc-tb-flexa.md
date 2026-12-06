<!-- duckgraph:document version=1 id=doc-tb-flexa node=666c657861 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 整理摘要
服务表注册和 SplitCompat 初始化。构造本身有动作，不是只保存 Builder 参数。

## 代码定位
/home/duck/NewCode/Android/Projects/TaoBao2/decompiled/sources/com/alibaba/flexa/compat/a.java
第 142–205 行；源文件 SHA-256：3a3a7b7b53a33948b79bc0bf20cde55c3334bff46e97eacb865979b9a04fe8f4

## 图谱入口
所有节点和关系均在项目根目录 duckgraph.xml 的同一张大图中，无需切换专题 XML。

## 证据边界
整理依据是现有文档与本地反编译文本，不代表动态验证。理解状态保留未阅读，交由你确认。Trace/阅读顺序/后续事件等边不等于直接调用。

<!-- duckgraph:end id=analysis-1 -->

## 我的笔记

<!-- duckgraph:begin id=notes-1 kind=notes author=user -->
## 原笔记出处
/home/duck/NewCode/Android/Projects/TaoBao2/docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md，第 1010–1034 行：Flexa 构造：先装服务表，再初始化 SplitCompat

### Flexa 构造：先装服务表，再初始化 SplitCompat

构造要求 context 非 null，否则抛 IllegalStateException。这里传的是外部 Application，不为空。随后 `iia.a(sApplication)` 判断海外 TTID，和 attach 阶段热修复入口用的是同一个渠道判断

`d62` 管理两张 Map，一张存接口到对象，一张存接口到构造器：c() 登记实现类的 Constructor，d() 登记现成对象，e() 通过类名反射取得 Constructor。以后调用 a() 才按需要 `Constructor.newInstance()` 并缓存。所以登记类和实例化服务不能混为一谈

当前传入 null 的几项会登记默认实现：l0c 对应 i07，qcq 用 new icq，日志服务 wnc 对应 FlexaLogger。jvc 按渠道选择海外 rk40 或国内 jdq，trd 按渠道登记 GooglePlaySplitInstallManagerFactory 或 t67；其他管理器和适配器也在这里登记。海外路径设置 ok40、mk40 的适配实现，国内路径满足 `n1r.b(context)` 时调用 nk40.f 做 WebView 资源相关适配

接着 `acq.Q(context, false, false, true, true, overseas)` 创建 SplitCompat，并用 AtomicReference 的 CAS 安装单例，已经设置就记录日志返回。这里仍然会先执行 new acq，再尝试 CAS，不是检测完才构造

新建成功时保存渠道和几个标志，海外渠道尝试创建 pk40，然后 y() 继续初始化。y() 在主进程里创建 SplitLoaderInternal、SplitApkChecker 和相关适配器，保存到 SplitLoaderHolder。它还有这样一段

```java
tcq task = new tcq(context);
if (this.d) {
    irt.b().schedule(task, 1L, TimeUnit.SECONDS);
} else {
    task.run();
}
```

this.d 就是前面的 z2，这次传 false，所以这里同步执行。tcq.run() 最后走 `scq.j(context).a(true) → hjq.a(true) → hjq.b()`，创建 StateUpdatedReceiver 并调用 **AndroidX LocalBroadcastManager.registerReceiver()**。这是进程内广播监听，不是 Context.registerReceiver，也不会在这里向 AMS 注册系统广播

国内路径还登记 wbq 的监听，并安排 30 秒后的维护任务；场景服务都存在且 `n1r.v(context)` 满足时，初始化 FeatureSceneInfoGenerator 对应的场景信息。这里任务先记入口，不展开 30 秒后做的事情。海外路径如果 mk40.b() 允许，还会调用对应资源适配器的 a(context)

<!-- duckgraph:end id=notes-1 -->

<!-- duckgraph:document-end id=doc-tb-flexa -->
