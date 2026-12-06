<!-- duckgraph:document version=1 id=doc-tb-patch-load node=70617463682d6c6f6164 -->

## 初步分析

<!-- duckgraph:begin id=analysis-1 kind=analysis author=ai -->
## 整理摘要
加载 $ipReplace 并创建对象，经 replaceField 写回原类字段；实际补丁是否存在需运行时确认。

## 代码定位
/home/duck/NewCode/Android/Projects/TaoBao2/decompiled/sources/com/android/alibaba/ip/runtime/AbstractPatchesLoaderImpl.java
第 68–119 行；源文件 SHA-256：5124f9c98b2c7d9bc42a5aebcaf3a1c9de24a21225855dde6eda753cc3a7d961

## 图谱入口
所有节点和关系均在项目根目录 duckgraph.xml 的同一张大图中，无需切换专题 XML。

## 证据边界
整理依据是现有文档与本地反编译文本，不代表动态验证。理解状态保留未阅读，交由你确认。Trace/阅读顺序/后续事件等边不等于直接调用。

<!-- duckgraph:end id=analysis-1 -->

## 我的笔记

<!-- duckgraph:begin id=notes-1 kind=notes author=user -->
## 原笔记出处
/home/duck/NewCode/Android/Projects/TaoBao2/docs/淘宝分析/杂项/热修复IpChange.md

# 淘宝热修复：IpChange

`com.android.alibaba.ip.runtime.IpChange` 是热修复的方法分发接口。大量类中的 `$ipChange` 字段和 `ipc$dispatch()` 调用，是为运行时替换方法逻辑预留的入口。

## 1. 常见代码怎么读

```java
public interface IpChange {
    Object ipc$dispatch(String methodId, Object[] args);
}
```

以 `TaobaoApplication` 内部的 Runnable 为例，常见结构如下：

```java
public static volatile transient IpChange $ipChange;

public void run() {
    IpChange ipChange = $ipChange;
    if (ipChange instanceof IpChange) {
        ipChange.ipc$dispatch("5c510192", new Object[]{this});
    } else {
        // APK 中原本的业务逻辑
    }
}
```

含义：有补丁对象就交给补丁执行，否则执行原本的方法。另一种写法是在分发后直接 `return`，原始逻辑放在判断后面。

| 代码 | 含义 |
| --- | --- |
| `IpChange` | 补丁分发器接口 |
| `$ipChange` | 当前类的静态补丁对象字段，未设置时通常为 `null` |
| `ipc$dispatch()` | 依据方法标识调用补丁逻辑 |
| `"5c510192"` | 方法标识，不是接口地址或请求参数 |
| `new Object[]{this, ...}` | 当前实例和方法参数；静态方法不需要传入 `this` |
| 返回的 `Object` | 由调用处转换成原方法所需的返回类型 |

这里的 `ipc$dispatch` 不代表 Binder 跨进程调用。应根据实际实现判断，不能仅凭名字里的 `ipc` 推断。

## 2. 为什么找不到实现或赋值

`IpChange` 本身只有方法声明。实际实现可能位于运行时加载的补丁 DEX 中，因此只分析原始 APK，不一定能找到实现类。

此外，补丁对象通过反射写入字段，并不一定出现直接的 `$ipChange = patch` 赋值语句。

本项目中的加载证据位于：

- [IpChange.java](../../../decompiled/sources/com/android/alibaba/ip/runtime/IpChange.java)
- [AbstractPatchesLoaderImpl.java](../../../decompiled/sources/com/android/alibaba/ip/runtime/AbstractPatchesLoaderImpl.java)

`AbstractPatchesLoaderImpl.fixBaseFeatureClazz()` 的核心过程可以简化为：

```java
// 以下为便于理解的简化代码。
Object patch = classLoader.loadClass(className + "$ipReplace").newInstance();
Class<?> original = classLoader.loadClass(className);
replaceField(original, "$ipChange", patch);
```

`replaceField()` 实际通过反射设置静态字段：

```java
Field field = cls.getDeclaredField(fieldName);
field.setAccessible(true);
obsoleted(field.get(null)); // 处理旧补丁对象
field.set(null, patch);    // null 表示访问静态字段，不需要实例
```

加载器还支持按方法设置 `$ipChange$` 加方法标识哈希值形式的字段；并非所有补丁都只写入单一的 `$ipChange` 字段。

## 3. 调用过程

```text
补丁加载器
  → 加载 原类名$ipReplace
  → 创建补丁对象
  → 反射写入原类的 $ipChange 字段

业务方法被调用
  → 读取 $ipChange
      ├─ 没有补丁：执行 APK 中原始逻辑
      └─ 有补丁：ipc$dispatch(方法标识, 参数数组)
                   → 执行对应的补丁逻辑
```

加载器存在只能证明应用具备这套热修复机制，不能据此认定某个类在运行时一定已加载补丁。

## 4. 逆向分析时怎么处理

1. 静态阅读业务逻辑时，先看 `else` 分支或分发判断之后的原始实现，避免每次都追进 `IpChange` 接口。
2. 如果运行时行为与 APK 中的逻辑不一致，检查目标类 `$ipChange` 的实际值。
3. 如果字段非空，查看对象的实际类名及 ClassLoader，再定位对应补丁及其 `ipc$dispatch()` 实现。
4. 搜索补丁加载过程时，关注 `$ipReplace`、`replaceField`、`fixBaseFeatureClazz`、`getPatchedClasses` 等线索；仅搜索直接赋值容易遗漏反射调用。

注意：补丁类中方法标识如何映射到具体实现，需要以实际补丁代码为准。单凭接口声明无法还原补丁业务逻辑。

<!-- duckgraph:end id=notes-1 -->

<!-- duckgraph:document-end id=doc-tb-patch-load -->
