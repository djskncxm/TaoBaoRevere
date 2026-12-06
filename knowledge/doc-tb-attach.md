<!-- duckgraph:document version=1 id=doc-tb-attach node=617474616368 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 整理摘要
普通分支完成 Context 绑定、进程分类、预启动和 bootstrap。线程池及回调提交不等于完成。在同一画布继续沿进程、SP、PreLaunch 和 bootstrap 路径查看。

## 代码定位
/home/duck/NewCode/Android/Projects/TaoBao2/decompiled/sources/com/taobao/tao/TaobaoApplication.java
第 298–355 行；源文件 SHA-256：f01d4a3be7a71fe230b048bbe5f55261f59c8e2d6f5cd5ee5529a2be3a791344

## 图谱入口
所有节点和关系均在项目根目录 duckgraph.xml 的同一张大图中，无需切换专题 XML。

## 证据边界
整理依据是现有文档与本地反编译文本，不代表动态验证。理解状态保留未阅读，交由你确认。Trace/阅读顺序/后续事件等边不等于直接调用。

<!-- duckgraph:end id=analysis-1 -->

## 我的笔记

<!-- duckgraph:begin id=notes-1 kind=notes author=user -->
## 原笔记出处
/home/duck/NewCode/Android/Projects/TaoBao2/docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md，第 836–873 行：回到 attachBaseContext 的出口

### 回到 attachBaseContext 的出口

```text
热修复接管 → dispatch 后 return
普通分支
  → 绑定系统 Context、获取进程/包/版本
  → 主进程做 i1d.c；非主进程检测隔离身份
  → 隔离进程补取进程名；非隔离进程检查安装，失败 killProcess 后 return
  → :fixdoat 进程 return
  → 按进程选 PreLaunch 并直接 run
  → 隔离进程 return
  → 创建启动参数
  → 主进程：32 位内存优化 + 提交 FastSP 预加载
  → 构造 gi2，选择并绑定代理
  → bootstrap.e(this)
  → attachBaseContext 正常结束
```

这里方法结束，不代表全部启动任务结束，也不代表已经执行了系统后续的 Application.onCreate()。线程池任务、SP 变化监听、ActivityThread 消息代理和 Activity 回调都可能继续工作，后面分析 onCreate 时要接着这些状态看

目前这段已经把 `attachBaseContext()` 本体的分支和启动代理出口展开了，但“所有 SDK、所有任务递归到底”还不能画勾：EVO、TCrash/UCCrash，以及 m-launch / c-a 等任务图下的每个 Launcher 仍各有业务调用树；libpatrons.so 和外部热修复补丁也不能冒充已经还原成 Android 方法。上面写出的 Framework 落点是已找到的入口，遇到这几类边界就按实际边界记，不用一个“最终调用系统方法”把中间没读的代码糊过去

这一段对应的源码入口留在这里，后面继续追不至于找不到

- [s11：安装检查和旧系统修复](../../../decompiled/sources/tb/s11.java)
- [s9t：PreLaunch 分派](../../../decompiled/sources/tb/s9t.java)、[v0i：主进程](../../../decompiled/sources/tb/v0i.java)、[x42：普通进程](../../../decompiled/sources/tb/x42.java)
- [AsyncSharedPreferences：QueuedWork 修改](../../../decompiled/sources/com/taobao/android/tbuprofen/adapter/anr/AsyncSharedPreferences.java)
- [n1x：内存优化入口](../../../decompiled/sources/tb/n1x.java)、[m1x：WebView 代理](../../../decompiled/sources/tb/m1x.java)
- [m7l：FastSP 缓存](../../../decompiled/sources/tb/m7l.java)、[FastSpFactory](../../../decompiled/sources/com/taobao/android/boutique/fastsp/adapter/factory/FastSpFactory.java)
- [gi2：Bootstrap](../../../decompiled/sources/tb/gi2.java)、[va7：代理分派](../../../decompiled/sources/tb/va7.java)
- [b8t：隐私代理](../../../decompiled/sources/tb/b8t.java)、[c8t：延迟启动代理](../../../decompiled/sources/tb/c8t.java)
- [tao.e：常规代理](../../../decompiled/sources/com/taobao/android/launcher/bootstrap/tao/e.java)、[tao.f：NG 代理](../../../decompiled/sources/com/taobao/android/launcher/bootstrap/tao/f.java)
- [ra：ActivityThread 反射入口](../../../decompiled/sources/tb/ra.java)、[sto：MessageQueue 同步屏障](../../../decompiled/sources/tb/sto.java)

不由得感叹大厂对于代码的操作，神奇，奇妙啊

---

<!-- duckgraph:end id=notes-1 -->

<!-- duckgraph:document-end id=doc-tb-attach -->
