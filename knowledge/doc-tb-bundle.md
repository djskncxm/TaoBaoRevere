<!-- duckgraph:document version=1 id=doc-tb-bundle node=62756e646c65 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 整理摘要
d51.f 直接 runnable.run；内部后续异步注册另外区分。

## 代码定位
/home/duck/NewCode/Android/Projects/TaoBao2/decompiled/sources/com/taobao/tao/TaobaoApplication.java
第 251–259 行；源文件 SHA-256：f01d4a3be7a71fe230b048bbe5f55261f59c8e2d6f5cd5ee5529a2be3a791344

## 图谱入口
所有节点和关系均在项目根目录 duckgraph.xml 的同一张大图中，无需切换专题 XML。

## 证据边界
整理依据是现有文档与本地反编译文本，不代表动态验证。理解状态保留未阅读，交由你确认。Trace/阅读顺序/后续事件等边不等于直接调用。

<!-- duckgraph:end id=analysis-1 -->

## 我的笔记

<!-- duckgraph:begin id=notes-1 kind=notes author=user -->
## 原笔记出处
/home/duck/NewCode/Android/Projects/TaoBao2/docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md，第 970–1009 行：initAppBundle：看到 Runnable 别急着当异步

### initAppBundle：看到 Runnable 别急着当异步

```java
private void initAppBundle() {
    // 省略热修复分支
    if (isMainProcess()) {
        d51.f(new AnonymousClass1());
    }
}
```

isMainProcess() 还是前面那条 `"com.taobao.taobao".equals(getProcessName(sApplication))`，普通子进程直接结束这个方法，但结束后还要回到 onCreate 看 bootstrap

`d51.f()` 的实现就是 try 里面 `runnable.run()`，catch(Throwable) 打印异常，没有 Thread.start，也没有 Handler.post。所以主进程在当前线程同步进入这个 Runnable，内部之后注册回调和提交任务才分别算延迟执行

```java
com.taobao.appbundle.a.Companion.a().j(
    com.alibaba.flexa.compat.a.b(TaobaoApplication.this)
        .f(null)
        .g(null)
        .d(true)
        .e(false)
        .b(true)
        .a()
);
```

这串太像密码了，先拆开：`Companion.a()` 取 AppBundle 对象，右边先创建 Flexa 的 Builder，设置参数，最后 a() 构造 Flexa 对象，然后把这个对象传给 AppBundle.j()。Builder.a() 的构造过程本身就做了初始化，不能把它当成只装了一个参数包

| 链式调用            | 实际写入 Builder 字段 | 传到 Flexa 构造器                    |
| ------------------- | --------------------- | ------------------------------------ |
| f(null)             | d = null              | jvc 服务没有传自定义实现，走默认选择 |
| g(null)             | b = null              | qcq 服务没有传自定义实现，走默认实现 |
| d(true)             | e = true              | 第三个布尔参数 z3                    |
| e(false)            | c = false             | 第一个布尔参数 z                     |
| b(true)             | g = true              | 第四个布尔参数 z4                    |
| 没有调用 c(boolean) | f 默认 false          | 第二个布尔参数 z2                    |

跟到当前构造和 `acq.Q()`，能确认传进去的布尔顺序是 false、false、true、true，再加一个根据海外渠道判断出来的值。这里宁可按字段和参数对应着记，也不要凭 d/e/b 给每个开关硬起名字；第一个 z 在当前 Q() 普通实现里甚至没有被使用

<!-- duckgraph:end id=notes-1 -->

<!-- duckgraph:document-end id=doc-tb-bundle -->
