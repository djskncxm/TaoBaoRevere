<!-- duckgraph:document version=1 id=doc-tb-create-isolated node=6372656174652d69736f6c61746564 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 整理摘要
父类 onCreate 已执行，随后才跳过 AppBundle 和 bootstrap。

## 代码定位
/home/duck/NewCode/Android/Projects/TaoBao2/decompiled/sources/com/taobao/tao/TaobaoApplication.java
第 454–456 行；源文件 SHA-256：f01d4a3be7a71fe230b048bbe5f55261f59c8e2d6f5cd5ee5529a2be3a791344

## 图谱入口
所有节点和关系均在项目根目录 duckgraph.xml 的同一张大图中，无需切换专题 XML。

## 证据边界
整理依据是现有文档与本地反编译文本，不代表动态验证。理解状态保留未阅读，交由你确认。Trace/阅读顺序/后续事件等边不等于直接调用。

<!-- duckgraph:end id=analysis-1 -->

## 我的笔记

<!-- duckgraph:begin id=notes-1 kind=notes author=user -->
## 原笔记出处
/home/duck/NewCode/Android/Projects/TaoBao2/docs/淘宝分析/1_应用外侧分析/二、TaobaoApplication分析.md，第 957–969 行：隔离进程到这里退出

### 隔离进程到这里退出

```java
super.onCreate();
if (this.isIsolatedProcess) {
    return;
}
```

所以隔离进程已经做过上面的 debuggable 检查、生命周期回调注册和 Context 保存，随后才跳过 AppBundle 和 bootstrap。普通子进程不会因为“不是主进程”就在这里退出，要继续往下走

还有一个细节，attachBaseContext 里提前 return 只结束那个方法，不自动取消系统后续 onCreate。比如 `:fixdoat` 如果进程仍然活着，也可能走这里的父类初始化；它不是主进程，会跳过 initAppBundle 的实际工作，bootstrap 没创建则也跳过代理调用。killProcess 是另一回事，正常结束进程后当然不会继续生命周期

<!-- duckgraph:end id=notes-1 -->

<!-- duckgraph:document-end id=doc-tb-create-isolated -->
