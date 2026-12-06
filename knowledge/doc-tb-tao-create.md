<!-- duckgraph:document version=1 id=doc-tb-tao-create node=74616f2d637265617465 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 整理摘要
日志名 onAppAttach 的实际调用发生在 onCreate；保留实际调用位置。

## 代码定位
/home/duck/NewCode/Android/Projects/TaoBao2/decompiled/sources/com/taobao/android/launcher/bootstrap/tao/e.java
第 125–138 行；源文件 SHA-256：db8580a028dc81ed025bd8e90e7f01193876245a2cd01be17801d02ba3521157

## 图谱入口
所有节点和关系均在项目根目录 duckgraph.xml 的同一张大图中，无需切换专题 XML。

## 证据边界
整理依据是现有文档与本地反编译文本，不代表动态验证。理解状态保留未阅读，交由你确认。Trace/阅读顺序/后续事件等边不等于直接调用。

<!-- duckgraph:end id=analysis-1 -->

## 我的笔记

<!-- duckgraph:begin id=notes-1 kind=notes author=user -->
## 原笔记出处
/home/duck/NewCode/Android/Projects/TaoBao2/docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md，第 1141–1169 行：tao.e：方法名像 attach，实际在 onCreate 里调

### tao.e：方法名像 attach，实际在 onCreate 里调

```java
this.c.y().h(LauncherRuntime.g);
h();
this.c.y().d(LauncherRuntime.g);
if (BootstrapMode.d(1024)) {
    this.c.d().p();
}
```

this.c 是 sgg 调度运行时，y() 返回生命周期接口。这里第一个 h(context) 在主进程实现里日志叫 onAppAttach，但实际调用位置就是代理的 onCreate，不能按日志名称把它移回前面的 attachBaseContext

| sgg 实现          | h(context) 对应的任务图入口 | d(context) |
| ----------------- | --------------------------- | ---------- |
| a1i，主进程       | m-a-head，再 m-a-tail       | m-a-c      |
| xi3，channel      | c-create                    | 普通分支空 |
| spo，safemode     | s-a                         | 普通分支空 |
| rsu，UC 相关进程  | u-a                         | 普通分支空 |
| yxq，support/tool | st-a                        | 普通分支空 |
| icx，widget       | wdg-create                  | 普通分支空 |
| bd8，默认         | y() 返回空生命周期实现 j47  | 无业务动作 |

这些名字是分组/任务图入口，不是 Android 方法名。当前生命周期调用到这里会把相应任务交给调度器；具体每个 Launcher 的实现按前面定的范围暂时不展开，也不把“提交”写成“全部完成”

中间那个无参 h() 是 tao.e 自己的方法，读取 LauncherRuntime.k：值为 0 或 4 就返回；其他值调用调度器 `c(null)`，然后把代理的 f 设成 true。主进程 c(Activity) 对应 onSchemaWaked，入口 m-s-w，这里参数明确是 null，不是创建了一个 Activity

最后能力位含 1024 时，走 iqk.p()，主进程实现 a1i.p() 对应 onPrivacyKernelLoad，入口 m-privacy-kernel。tao.f.onCreate() 也只有这个条件分支，所以两种代理都会在对应隐私恢复场景通知调度器，但并不是每次启动都调用 p()

<!-- duckgraph:end id=notes-1 -->

<!-- duckgraph:document-end id=doc-tb-tao-create -->
