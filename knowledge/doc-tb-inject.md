<!-- duckgraph:document version=1 id=doc-tb-inject node=696e6a656374 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 整理摘要
新 PathClassLoader 使用空 dexPath 和原 parent，后续缺类处理才展开。

## 代码定位
/home/duck/NewCode/Android/Projects/TaoBao2/decompiled/sources/com/taobao/appbundle/runtime/InjectClassLoader.java
第 107–118 行；源文件 SHA-256：6b986d4fcea638a54041cf67b36ca350d0d4856d13583dec1aeaf7b8a5ab4c2a

## 图谱入口
所有节点和关系均在项目根目录 duckgraph.xml 的同一张大图中，无需切换专题 XML。

## 证据边界
整理依据是现有文档与本地反编译文本，不代表动态验证。理解状态保留未阅读，交由你确认。Trace/阅读顺序/后续事件等边不等于直接调用。

<!-- duckgraph:end id=analysis-1 -->

## 我的笔记

<!-- duckgraph:begin id=notes-1 kind=notes author=user -->
## 原笔记出处
/home/duck/NewCode/Android/Projects/TaoBao2/docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md，第 1062–1085 行：AppBundle.k：直接改 LoadedApk 的 ClassLoader

### AppBundle.k：直接改 LoadedApk 的 ClassLoader

```text
application.getClassLoader()
  → TaobaoApplication 重写：海外渠道返回 TaobaoApplication.class.getClassLoader()
  → 其他渠道走父类 ContextWrapper / ContextImpl

InjectClassLoader.Companion.inject(originalClassLoader, application)
  → new InjectClassLoader("", originalClassLoader)
  → 找 LoadedApk
  → 反射 LoadedApk.mClassLoader = 新 ClassLoader
  → Thread.currentThread().setContextClassLoader(新 ClassLoader)
```

新类继承的是 Android `PathClassLoader`，这里 dexPath 传空字符串，原 ClassLoader 作为 parent，不是在这行直接指定一个下载 DEX 的路径。它为之后找不到类、资源或 native 库时的分包处理留了入口

找 LoadedApk 的过程通过 jra：尝试已有 Application 的 mLoadedApk，否则反射 `ActivityThread.currentActivityThread()` 和 `ActivityThread.mPackages`，按包名取 WeakReference 里的 LoadedApk；拿不到还尝试 AppBundle 保存的 Application 的 mLoadedApk。最终字段写入的是 Framework LoadedApk.mClassLoader，同时改当前线程的 contextClassLoader，**没有把已经加载的所有 Class 重新加载一遍**

k() 捕获 Exception 打印。更外层 d51.f() 捕获 Throwable，因此整个 Runnable 内部失败会结束本次 AppBundle 初始化并返回，TaobaoApplication.onCreate() 仍能继续 bootstrap。这个捕获不是事务回滚，前面成功登记的服务或修改过的字段可能还在

回到 j()，最后再用 s11.f() 的进程名和包名比较，符合主进程时创建安装控制相关对象、al9 生命周期监听器，把 SplitLoaderHolder 的活动/Tab 监听接进去，再调用 Application.registerActivityLifecycleCallbacks(al9)。这条注册链同样经过 TaobaoApplication、ApplicationCompat 的包装，最终到系统 Application 的回调列表

至此当前的 initAppBundle 调用结束。下载、安装、Activity 缺类时占位替换等行为是后面回调触发的事，这里先不展开

<!-- duckgraph:end id=notes-1 -->

<!-- duckgraph:document-end id=doc-tb-inject -->
