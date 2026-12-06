<!-- duckgraph:document version=1 id=doc-tb-manifest node=6d616e6966657374 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 整理摘要
组件声明的静态入口。原笔记中的组件数量和推测保留为原始记录，本次不把“未维护”等猜测转换为图谱事实。

## 代码定位
/home/duck/NewCode/Android/Projects/TaoBao2/decompiled/resources/AndroidManifest.xml
第 290–305 行；源文件 SHA-256：b14bc6273875eda70486e6d9fa39547c950b3ccd62e4c30b2b3a6566c861108b

## 图谱入口
所有节点和关系均在项目根目录 duckgraph.xml 的同一张大图中，无需切换专题 XML。

## 证据边界
整理依据是现有文档与本地反编译文本，不代表动态验证。理解状态保留未阅读，交由你确认。Trace/阅读顺序/后续事件等边不等于直接调用。

<!-- duckgraph:end id=analysis-1 -->

## 我的笔记

<!-- duckgraph:begin id=notes-1 kind=notes author=user -->
## 原笔记出处
/home/duck/NewCode/Android/Projects/TaoBao2/docs/淘宝分析/1_应用外侧分析/一、Manifest分析.md

# Manifest 文件分析

首先肯定是四大件了，看看都用了什么以及名字叫什么，之前我对清单文件不屑一顾，觉得这玩意随便看看就行了，开发看的我看没用
现在才觉得这玩意也是非常非常有用的，操作系统首要知道的就是这里面的东西

## TaobaoApplication

Application 是 Android 应用进程级别的全局对象，也是四大组件之外一个非常重要的应用基础类，这个类也是有生命周期的
它启动比四大件启动早，很多很多安卓教程上来就是直接四大件走起了，这玩意甚至是后期快结束了，才告诉你，有这个东西

这东西我会专门写一篇，这个涉及的东西非常多，方法也非常非常多

## 四大组件的使用

### activity

首先就是 activity 了，一共有 487 个，也是非常非常多啊，当然了，普通用户用到的最多也就 30 个左右，我猜测最起码有 100 个都不维护了，但是也没删掉，对于主 activity 来说，常规我们来看两个声明

```xml
<intent-filter>
	<action android:name="android.intent.action.MAIN"/>
	<category android:name="android.intent.category.LAUNCHER"/>
</intent-filter>
```

第一个是说明这个所在是 activity 是主页面，第二个说明这个可以从桌面启动，这个也是应用的入口，淘宝这个是

```
com.taobao.tao.welcome.Welcome
```

一个非常非常简单的包装层，实际内容还不知道在什么地方被包装着

### provider

**跨进程的数据共享接口** 它把应用内部的数据（SQLite 数据库、文件、SharedPreferences、内存对象等）封装成统一的 **URI + CRUD 接口**让其他应用或本应用其他进程通过 `ContentResolver` 来查询、插入、更新、删除数据，这个被创建了 14 份这个可以简单理解成数据库

这个不是非常重要，实在是用到了再说，比如存设备注册，或者是缓存信息

### service

这个就非常非常重要了，因为阿里的网络框架是声明到这里了，MTOP SDK 通过它去发请求

```xml
<service
	android:name="anetwork.channel.aidl.NetworkService"
	android:exported="false">
	<intent-filter>
		<action android:name="anetwork.channel.aidl.IRemoteNetworkGetter"/>
	</intent-filter>
</service>
```

做了一个接口，有意思的，到时候会详细去看

### receiver

这个也不咋重要，遇见再说吧

---

### appComponentFactory

这个东西吧，在壳方面使用的牛逼，这个还是今天(2026.12.2)才知道的，由共同维护者`zhou`佬提醒
我看了看，主要是兜底实现，是没有风控点和埋点的

<!-- duckgraph:end id=notes-1 -->

<!-- duckgraph:document-end id=doc-tb-manifest -->
