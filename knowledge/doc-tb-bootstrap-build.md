<!-- duckgraph:document version=1 id=doc-tb-bootstrap-build node=626f6f7473747261702d6275696c64 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 整理摘要
构造 gi2 时已选择并绑定代理，随后 e(this) 是启动框架通知，不是再次调用 Android attachBaseContext。

## 代码定位
/home/duck/NewCode/Android/Projects/TaoBao2/decompiled/sources/com/taobao/tao/TaobaoApplication.java
第 352–354 行；源文件 SHA-256：f01d4a3be7a71fe230b048bbe5f55261f59c8e2d6f5cd5ee5529a2be3a791344

## 图谱入口
所有节点和关系均在项目根目录 duckgraph.xml 的同一张大图中，无需切换专题 XML。

## 证据边界
整理依据是现有文档与本地反编译文本，不代表动态验证。理解状态保留未阅读，交由你确认。Trace/阅读顺序/后续事件等边不等于直接调用。

<!-- duckgraph:end id=analysis-1 -->

## 我的笔记

<!-- duckgraph:begin id=notes-1 kind=notes author=user -->
## 原笔记出处
/home/duck/NewCode/Android/Projects/TaoBao2/docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md，第 685–709 行：最后一行之前，bootstrap 在构造时就开始干活了

### 最后一行之前，bootstrap 在构造时就开始干活了

```java
q41 delegate = new gi2.b(this, params).a();
this.bootstrap = delegate;
delegate.e(this);
```

`gi2.b` 是 Builder，a() 普通分支直接 new gi2。三参构造器多出来的 null 是 synthetic 转发，最后还是进两参构造器，别把它理解成三个不同的启动器

```text
gi2 构造
  → SystemClock.uptimeMillis() 记录时间
  → AtomicBoolean.compareAndSet(false, true)
      首次成功：va7.b(application, params) 选择真正代理
      已经初始化过：va7.c() → rx6 默认代理，只记录日志
  → 无论哪种代理，都调用它的 f(application, params) 绑定应用

gi2.e(this)
  → Trace / 日志 / 时间记录
  → 真正代理.e(this)
```

这里 `e(Context)` 只是 q41 接口约定的生命周期方法，不是又调用一次 Android `attachBaseContext()`。mBase 前面已经绑定好了，bootstrap 用混淆后的 e 来接收“现在进行到 attach 阶段”的通知

<!-- duckgraph:end id=notes-1 -->

<!-- duckgraph:document-end id=doc-tb-bootstrap-build -->
