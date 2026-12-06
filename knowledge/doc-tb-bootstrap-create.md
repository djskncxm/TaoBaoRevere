<!-- duckgraph:document version=1 id=doc-tb-bootstrap-create node=626f6f7473747261702d637265617465 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 整理摘要
转发已有代理，appComplete 仅代表此调用点返回，不代表所有启动任务完成。

## 代码定位
/home/duck/NewCode/Android/Projects/TaoBao2/decompiled/sources/tb/gi2.java
第 58–75 行；源文件 SHA-256：918c919a4b32a1578e3a250f836c51296bfeadd64844b575234fa9bd03f9bee0

## 图谱入口
所有节点和关系均在项目根目录 duckgraph.xml 的同一张大图中，无需切换专题 XML。

## 证据边界
整理依据是现有文档与本地反编译文本，不代表动态验证。理解状态保留未阅读，交由你确认。Trace/阅读顺序/后续事件等边不等于直接调用。

<!-- duckgraph:end id=analysis-1 -->

## 我的笔记

<!-- duckgraph:begin id=notes-1 kind=notes author=user -->
## 原笔记出处
/home/duck/NewCode/Android/Projects/TaoBao2/docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md，第 1086–1107 行：bootstrap.onCreate：对象早在 attach 阶段选好了

### bootstrap.onCreate：对象早在 attach 阶段选好了

```java
q41 bootstrap = this.bootstrap;
if (bootstrap != null) {
    bootstrap.onCreate();
}
```

先判 null，没创建过就跳过，并不会在这里补建。正常创建时 this.bootstrap 是 gi2，真正的代理在 gi2 内部，所以 Hook 或打印 this.bootstrap 的类只会看到 gi2，还要看它的 f18856a 才知道这次选的是谁

```java
// gi2.onCreate() 普通分支的顺序
开始 Trace 和日志;
if (this.c) 记录 lifeCycle#onCreate 的 uptimeMillis;
this.f18856a.onCreate();
if (this.c) 记录 lifeCycle#appComplete 的 uptimeMillis;
结束 Trace;
```

c 表示这次是否通过首次初始化 CAS，并不是“是否主进程”。这里没有 try/finally 包住代理，代理抛异常时后面的完成时间和 Trace.end 不一定会执行。appComplete 也只表示这个调用点的结束，不等于所有启动任务都完成了

<!-- duckgraph:end id=notes-1 -->

<!-- duckgraph:document-end id=doc-tb-bootstrap-create -->
