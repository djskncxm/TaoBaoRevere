<!-- duckgraph:document version=1 id=doc-tb-create node=637265617465 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 整理摘要
先执行父类，再对隔离进程提前返回；非隔离路径初始化 AppBundle 并调用已有 bootstrap。

## 代码定位
/home/duck/NewCode/Android/Projects/TaoBao2/decompiled/sources/com/taobao/tao/TaobaoApplication.java
第 445–462 行；源文件 SHA-256：f01d4a3be7a71fe230b048bbe5f55261f59c8e2d6f5cd5ee5529a2be3a791344

## 图谱入口
所有节点和关系均在项目根目录 duckgraph.xml 的同一张大图中，无需切换专题 XML。

## 证据边界
整理依据是现有文档与本地反编译文本，不代表动态验证。理解状态保留未阅读，交由你确认。Trace/阅读顺序/后续事件等边不等于直接调用。

<!-- duckgraph:end id=analysis-1 -->

## 我的笔记

<!-- duckgraph:begin id=notes-1 kind=notes author=user -->
## 原笔记出处
/home/duck/NewCode/Android/Projects/TaoBao2/docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md，第 874–899 行：onCreate

## onCreate

接着生命周期往下看，这次先把 Application 自己的 onCreate 走完，里面提交的启动任务先记入口，不继续展开每个 Launcher，否则 Application 还没看完就又跑去别的地方了

```java
public void onCreate()
{
    IpChange ipChange = $ipChange;
    if (ipChange instanceof IpChange) {
        ipChange.ipc$dispatch("18a7a6c2", new Object[] { this });
        return;
    }
    super.onCreate();
    if (this.isIsolatedProcess) {
        return;
    }
    initAppBundle();
    q41 bootstrap = this.bootstrap;
    if (bootstrap != null) {
        bootstrap.onCreate();
    }
}
```

就这几行，分三块：父类初始化、主进程 AppBundle 初始化、把 onCreate 通知给启动代理。开头还是热修复接管，有补丁就 dispatch 后返回，下面讨论普通分支。系统正常创建 Application 时先 attach，再调用 onCreate，通常在主线程执行；不是 attach 最后一行自己直接调用这个方法

<!-- duckgraph:end id=notes-1 -->

<!-- duckgraph:document-end id=doc-tb-create -->
