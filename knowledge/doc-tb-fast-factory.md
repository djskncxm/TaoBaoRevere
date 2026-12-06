<!-- duckgraph:document version=1 id=doc-tb-fast-factory node=666173742d666163746f7279 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 整理摘要
根据名单和文件开关选择实现，不能把所有 SharedPreferences 都当作系统实现。

## 代码定位
/home/duck/NewCode/Android/Projects/TaoBao2/decompiled/sources/com/taobao/android/boutique/fastsp/adapter/factory/FastSpFactory.java
第 72–80 行；源文件 SHA-256：1037d171e7c2b318dbefb3723ffd2b186bbb9d48f9dc0e152ff8d537b19db7b9

## 图谱入口
所有节点和关系均在项目根目录 duckgraph.xml 的同一张大图中，无需切换专题 XML。

## 证据边界
整理依据是现有文档与本地反编译文本，不代表动态验证。理解状态保留未阅读，交由你确认。Trace/阅读顺序/后续事件等边不等于直接调用。

<!-- duckgraph:end id=analysis-1 -->

## 我的笔记

<!-- duckgraph:begin id=notes-1 kind=notes author=user -->
## 原笔记出处
/home/duck/NewCode/Android/Projects/TaoBao2/docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md，第 644–684 行：第二批 SP：这次走 FastSP，不是前面那张缓存表

### 第二批 SP：这次走 FastSP，不是前面那张缓存表

```java
for (String name : j1o0.a(this)) {
    Coordinator.execute(new TaobaoApplication.c(name));
}
```

`j1o0.a()` 创建名称列表，包含 apm、newNav、MetricKitConfig、umid_token_store、Welcome 等。如果 `FastSpFactory.a(context).a()` 为 true，再加 exl.KEY、home_pass_params、home_device，正好和前面 i1d.c() 读文件开关的条件反着来

`Coordinator.execute(Runnable)` 给任务默认优先级 30，交给 `CoordThreadPoolExecutor`。它继承虚拟线程适配层 `StubThreadPoolExecutor`，下面仍以线程池 execute 机制调度，不能把 `execute` 当成当前线程直接 run。`TaobaoApplication.c.run()` 普通分支只有 `m7l.a(外部Application, name, 0)`，这里才开始真正获取配置对象

```text
m7l.a(context, name, mode)
  → ConcurrentHashMap 按完整 name 查缓存，有就返回
  → 没有，按 (hash ^ (hash >>> 16)) & 31 选一把锁
  → synchronized 后再查一遍缓存
  → FastSpFactory.create(context, name, mode)
  → 缓存新对象并返回
```

32 把锁是让不同名字的初始化能并发，同一个锁桶会串行；不是说只有 32 个 SP。这个缓存按完整名称，和前面 `i1d.f19955a` 仅用 hashCode 的 SparseArray 是两张表

FastSpFactory 构造时检查 files/fastsp_performance_opt，创建 files/fast_kv 目录，并定位 shared_prefs。API >= 24 用 `Context.getDataDir()`，低版本从 files 的父目录推。目标路径分别是 `fast_kv/<name>.kv` 和 `shared_prefs/<name>.xml`

不在名单里的名称直接 new BackupFastSp；在它自己的名单里的名称 new xs80。这个名单和 j1o0 的预加载名单不是一回事

```text
xs80 构造
  → fastsp_performance_opt 存在：创建 BackupFastSp
  → 不存在：context.getSharedPreferences(name, mode)
      → 当前 context 是 TaobaoApplication
      → TaobaoApplication.getSharedPreferences()
      → i1d.b() 查前面的系统 SP 缓存
      → 没命中经 getter 调父类 → ContextWrapper → ContextImpl
```

BackupFastSp 这支则是自定义 SharedPreferences 实现，构造时直接 `loadFromDisk()`：有 .bak 就尝试恢复；`c6g.b(xml, kv)` 优先读 kv，没有 kv 才读 xml，两者都没有就空 HashMap。XML 这条明确落到 `FileInputStream → BufferedInputStream → XML解析`，读取异常记录后用空 Map。它不是必须兜回 Android SharedPreferencesImpl，所以“实现 SharedPreferences 接口”和“底层就是系统 SP”要分开看

主线程提交完任务就继续，不在这个 for 里等待全部预加载结束。不过前面的 `n1x.a()` 也用了 `m7l.a("MemKeeper")`，所以 FastSP 工厂有可能在那时已经初始化了，不是一定到这个 for 才创建

<!-- duckgraph:end id=notes-1 -->

<!-- duckgraph:document-end id=doc-tb-fast-factory -->
