# 淘宝完整分析图

直接用 DuckGraph 打开 TaoBao2 项目根目录。唯一活动图谱是根目录 `duckgraph.xml`，包含 65 个唯一代码节点和 82 条关系，覆盖应用入口、attach、SP、PreLaunch、bootstrap、onCreate、AppBundle、Welcome 与热修复。

## 阅读方式

- 全部内容在同一张图上，通过缩放、平移和侧栏节点列表定位，无需切换 XML。
- 节点右键查看实际源码或理解文档。所有源码路径相对于 XML，整个 TaoBao2 可以一起移动。
- Call 是具体调用；Trace 是分析/执行顺序；动态分派、异步任务、数据流等另标类型。
- 条件文字的 true/false 针对整个表达式，颜色仅作辅助。
- 原笔记在“我的笔记”，整理摘要在“初步分析”；未把原笔记猜测提升成事实，理解状态仍由你确认。

## 文件组织

- duckgraph.xml：唯一活动大图，节点不重复。
- knowledge/：每个节点的分析及原笔记摘录。
- docs/duckgraph/：整理说明、待验证问题、来源记录。
- .duckgraph/reference/docs/：原始 5 篇文档的完整副本。
- docs/duckgraph/history/before-merge.zip：合图前备份，不参与图谱扫描。

原有 docs、decompiled 和其他项目文件保留。未运行 APK、动态调试或重新核验 DEX；相关边界见 open-questions.md。源码与文档的 SHA-256 记录在 provenance.json，软件当前不会自动校验指纹。

项目入口已明确关闭其他 XML 的自动发现，打开 TaoBao2 直接加载根目录完整图。
