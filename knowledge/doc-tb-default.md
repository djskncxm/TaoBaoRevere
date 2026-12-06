<!-- duckgraph:document version=1 id=doc-tb-default node=64656661756c74 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 整理摘要
普通实现只记录日志。

## 代码定位
/home/duck/NewCode/Android/Projects/TaoBao2/decompiled/sources/tb/rx6.java
第 37–45 行；源文件 SHA-256：73478fb0e32ad6d39ebaebf8ac52c9050f96cb58b5842e3497c44775353869b7

## 图谱入口
所有节点和关系均在项目根目录 duckgraph.xml 的同一张大图中，无需切换专题 XML。

## 证据边界
整理依据是现有文档与本地反编译文本，不代表动态验证。理解状态保留未阅读，交由你确认。Trace/阅读顺序/后续事件等边不等于直接调用。

<!-- duckgraph:end id=analysis-1 -->

## 我的笔记

<!-- duckgraph:begin id=notes-1 kind=notes author=user -->
## 原笔记出处
/home/duck/NewCode/Android/Projects/TaoBao2/docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md，第 734–737 行：默认代理 rx6：真的只有日志

### 默认代理 rx6：真的只有日志

重复构造 bootstrap 时选到它，构造里记录重复初始化警告，f()、e()、onCreate() 的普通分支都只打日志。这个分支可以到这里结束，没有隐藏着另一次正常初始化

<!-- duckgraph:end id=notes-1 -->

<!-- duckgraph:document-end id=doc-tb-default -->
