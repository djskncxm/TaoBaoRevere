# 淘宝启动分析（DuckGraph 项目入口）

打开 `docs/` 作为项目根目录：

```sh
duckgraph /home/duck/NewCode/Android/Projects/TaoBao2/docs
```

入口图：`TaobaoApplication 启动总览`（`ta-startup`）。

## 目录结构

```text
TaoBao2/docs/
├── duckgraph/
│   ├── project.xml       所有图、节点、关系、入口
│   ├── knowledge/        每个节点的理解文档
│   ├── README.md         本说明
│   ├── open-questions.md 待验证问题
│   ├── provenance.md     原文来源与行数
│   └── audit.md          关系边审计与修正记录
└── 淘宝分析/             原有长文，保持不动
```

源码在 `docs/` 外层，所以 `docs/duckgraph/project.xml` 里的源码路径是 `../../decompiled/...`，打开项目后会按节点路径直接读取；文件树只显示 `docs/` 内的文件，源码仍可通过节点“查看源码”打开。

## 传统长文和图谱怎么配合

- `docs/淘宝分析/`：保留原有叙述、推理、反编译坑和证据。它回答“为什么这样判断”，不搬进图谱。
- `docs/duckgraph/project.xml`：只放代码节点、执行关系、条件分支和导航入口。它回答“启动走到哪、下一步是谁”。
- `docs/duckgraph/knowledge/`：每个节点一段结论 + 关键步骤 + 原文行号。需要细节时按行号回长文，不在节点里重复整篇。
- `docs/duckgraph/open-questions.md`、`provenance.md`、`audit.md`：待验证问题、来源记录、关系边审计与本次修正记录。

维护顺序建议：先在长文里补充推理 → 在图里补节点/边 → 在节点文档写“结论 + 原文行号”。不要反过来把长文整段粘进节点文档，否则又会出现两份会漂移的万字文。

## 图目录

| 图 ID | 名称 | 用途 |
| --- | --- | --- |
| `ta-startup` | TaobaoApplication 启动总览 | 从 Manifest 到 attach、onCreate 的主路径 |
| `ta-attach-flow` | attachBaseContext · 进程分类与安装检查 | 主进程/非主进程/隔离/`:fixdoat`/安装检查 |
| `ta-prelaunch` | PreLaunch · 崩溃初始化与进程分派 | s9t.run、三种实现、热修复入口 |
| `ta-sp` | SharedPreferences · 预取、FastSP 与 QueuedWork | i1d、lq4、n1x、m7l、FastSpFactory、AsyncSharedPreferences |
| `ta-bootstrap` | bootstrap · 代理选择与延迟启动 | gi2、va7、b8t、c8t、tao.e/f、rx6 |
| `ta-oncreate` | onCreate · 父类、AppBundle 与代理通知 | PanguApplication、initAppBundle、bootstrap.onCreate |
| `ta-appbundle` | AppBundle · Flexa 与 ClassLoader | Flexa、AppBundle.j/k、InjectClassLoader |
| `ta-hotfix` | 热修复 · IpChange 与补丁加载 | 补丁入口、补丁加载、replaceField |
| `mf-components` | Manifest · Application 与组件入口 | application、appComponentFactory、Welcome、NetworkService |

## 读图顺序

1. `ta-startup`：先看 attachBaseContext 和 onCreate 两条主路径。
2. `ta-attach-flow`：跟进程分类、安装检查、隔离与 `:fixdoat` 分支。
3. `ta-prelaunch`：看 s9t 如何按进程选 v0i/x42/xui，以及崩溃初始化。
4. `ta-bootstrap`：看 gi2/va7 如何选代理，b8t/c8t 如何延迟到真实启动。
5. `ta-oncreate`：看父类、AppBundle、bootstrap.onCreate 的先后。
6. `ta-appbundle`：看 Flexa 构造和 LoadedApk.mClassLoader 替换。
7. `ta-sp`：看系统 SP 预取、FastSP 和 QueuedWork 修改。
8. `ta-hotfix`：看 `$ipChange` 补丁入口；这里很多结论需要运行时确认。
9. `mf-components`：Manifest 的组件入口和原文摘要。

## 阅读约定

- 关系类型：`Call` 是源码直接调用；`Trace` 是分析/执行顺序；`Jump` 是条件或返回路径；`DataFlow` 是数据/配置依赖；`代理选择`、`动态分派`、`后续事件` 是自定义语义。
- 条件文字针对完整布尔表达式；true/false 是表达式的结果，不是函数名的字面意思。条件可能来自中间方法、工厂选择或后续回调，具体作用域见节点文档；事件说明不作为布尔条件。
- Jump 指回所属函数节点可表示 return（包括补丁分派后返回），不表示递归调用；热修复图中 false 分支回到 attach 节点表示继续普通实现。
- 总览图省略安装失败、`:fixdoat`、隔离返回等门槛，展示的是可能路径；完整条件以详情图为准。
- `c8t.onCreate → jc.k` 和 `xs80 → i1d.b` 用 Trace 表示包含中间方法的链路；未知补丁实现不建立已确认的动态分派目标边。
- 节点理解状态统一保留为“未阅读”，由你按自己的判断设置；整理结论不等于你已经理解。
- 所有函数节点绑定当前 `../decompiled/sources` 的函数原型；代码片段节点使用行范围。重新反编译后，函数原型或行号可能变化，需要“重新关联代码”。
- `../decompiled/` 在 `.gitignore` 中；分享项目时要另外提供反编译源码，否则节点只能看到文档、无法跳转源码。
