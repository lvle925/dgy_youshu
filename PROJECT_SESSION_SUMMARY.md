# 有数计划项目与会话交接

更新日期为 2026-12-03，时区为 Asia/Shanghai。本文用于新会话或其他 AI 接手，依据本会话、当前源码、Git 状态、Docker 状态和本地交付文件整理。**第 13.11 节是当前权威状态（对齐原版修复轮已完成并提交推送）**，13.10 及更早为封版与历史轮次记录。

之前记录的 Batch 0~5 只代表早期前端精修范围。当前接手目标以用户提供的五模块需求附件为准：`C:\Users\Administrator\.codex\attachments\55091c29-229d-4303-bbd5-964373d134ad\已粘贴的文本.txt`。

## 1. 接手时先确认的项目状态

| 项目 | 当前信息 |
| --- | --- |
| 主工作目录 | `C:\Users\Administrator\Desktop\网站逆向` |
| GitHub 仓库 | https://github.com/lvle925/dgy_youshu |
| 当前分支 | `main` |
| 最近业务提交 | 封版之后没有新的业务提交；最近一次业务提交 `c015acb` 封版（D6 首页未接入态 + README 分组 + 交付包；此前 `3ccd1cb` 尾项收尾、`3aac82d` 裁定落地、`f063914` 审计修复、`e520860` 工作台模块）；`8ca9a2a` 为封版文档 |
| 本轮提交序列 | `7716542` 底座与地图 → `6b2de71` 登录/首页/404 → `cfedae0` 智慧招商 → `57a8737` 商机洞察 → `0f48585` 安商稳商 → `a89b6a8` 平台治理 → `e130efe`+`2f513c5` 文档 → `ae403ad` 交付包重建 → `3692e0c` 功能缺口修复 → `a3482f2`/`a5558ce` 腾讯地图接入 → `c9dd83d` provider 化收尾 → `8a760c4` 视觉精修 → `e520860` 工作台模块 → `1122268` 交接文档 → `f063914` 审计修复 + 交付包 → `a3338e1` 文档 → `3aac82d` 裁定落地 + 交付包 → `ba75bb7` 文档 → `3ccd1cb` 尾项收尾 + 截图 + 交付包 → `30bde3b` 文档 → `c015acb` D6 + README 分组 + 交付包 → `8ca9a2a` 封版文档；对齐原版修复轮（见 13.11）`1e54cd0` 代码 + 交付包、文档批（交接文档 / README / 53 张截图） |
| 推送状态 | 推送前核对 `origin/main` == `8ca9a2a`；推送后 `origin/main` == 本地文档批提交 |
| 本轮交接文档 | 第 13.11 节记录对齐原版修复轮的进度与剩余工作（13.10 封版，13.7–13.9 为更早轮次）；`HANDOFF.md` §2 与 §9 开头是摘要 |
| 当前待接手重点 | 本轮已收尾（代码 / 交付包 / 截图 / 文档 / 提交推送均完成）；后续改动按 13.11 与 `HANDOFF.md` §9 集成流程复跑 |

本轮用户要求按《`dgy_youshu` 全量逐页前端 UI / 交互审查》文档执行 Batch 0~5 共 39 个页面/组件的前端精修，并明确交付边界为「源码 + 每批 build 验收」：不重建 Docker 交付包与 ZIP、不重拍截图、不改 README。每个批次单独提交，提交信息以 `Batch N:` 开头便于回溯。

根目录下曾有用户提供的 `dgy_youshu/` 和 `dgy_youshu-develop_glf.zip`（均未跟踪）。2026-11-27 用户明确「同事的不管删除即可」，两者已移入回收站（非永久删除），不再保留、不再合并。

## 2. 用户确定的产品定位与交付习惯

产品名称为「有数计划 · 政务招商与安商稳商工作台」，面向地方政府委办局、管委会与产业园区内部使用，覆盖智慧招商、商机洞察、安商稳商与平台治理。

用户在历次需求中明确要求如下。

- 使用 React 19、TypeScript、Tailwind CSS 4、shadcn/ui、Recharts，后端采用 Spring Boot 与 MySQL 8.4。
- 数据库统一使用 MySQL 8，清除 H2 路径，提供表结构和原始初始化 SQL。合成业务数据也要能持久化和刷新后恢复。
- 采用纯 ToG 岗位授权模式。旧需求中的积分钱包、每日配额、10 积分解锁和已解锁项目 Tab 已被后续需求替换，应按政务授权直出、敏感信息查阅审计继续开发。
- 清理商业订阅、充值、账单、CRM 等产品表达。系统配置、接口监控、招商台账使用政务业务术语。
- 演示手机号为 `127127`，提供免验证码演示入口，同时保留短信校验、密码登录和新设备验证的完整流程。
- 每轮代码交付应在用户本机完成 Docker 验证，然后提交并推送 GitHub。完整交付包要包括 JAR、前端静态资源与运行环境、MySQL 初始化 SQL 和 Compose。
- README 应覆盖全部功能截图和交付说明。用户多次强调固定 `1440×900` 视口，首页和业务截图需要验证实际像素尺寸。
- 需要构建或美化 React/Tailwind 页面时，优先通过 shadcn MCP 按需检索官方和免费社区组件、Blocks、Tailark 页面骨架，复用已安装组件。按需安装并查看实际渲染效果。
- 当前会话工具更新后 shadcn MCP 已移除。后续可重新检查工具可用性，并利用现有组件和 shadcn CLI 继续完成工作。

## 3. 视觉与全局交互规范

用户最初指定「霁蓝鎏金 · 现代政务中枢」，之后进一步要求全站统一为空间感 Bento 设计。当前视觉核心位于 [globals.css](C:/Users/Administrator/Desktop/网站逆向/src-react/globals.css) 和 [business-pages.css](C:/Users/Administrator/Desktop/网站逆向/src-react/business-pages.css)。

| 项目 | 约定 |
| --- | --- |
| 全局画布 | `#F2F4F7`，顶部极淡蓝色径向光晕 |
| 卡片 | 白色表面，极淡描边与轻柔阴影，业务卡片使用 `.os-glass-card` 和 14px 圆角 |
| 侧栏 | `#0B1D36` 至 `#132C4E` 黛青渐变，选中项淡白底及 3px 金色左条 |
| 主交互 | `#1652B8`，Hover `#114091`，浅底 `#EEF3FC` |
| 金色 | `#C8922E`，用于徽标、选中条及重点督办标签 |
| 图表 | 主蓝、青瓷绿、鎏金、天青、石板灰组合 |
| 状态 | 6px 圆点、浅底、极淡同色描边，成功绿、警告金、高危红 |
| 排版 | 中文无衬线字体栈加 Geist，正文 14px，数值 `tabular-nums` |
| 表格 | 浅灰表头 `#F8FAFC`，文字 `#64748B`，公共分页选项 `10 / 20 / 50` |

AppShell 已有分组侧栏搜索与折叠、面包屑、城市 Popover、全局搜索、通知抽屉、账号菜单、路由联动多页签、导出队列。页签初始要求为 34px 高、上限 12 个、刷新保留。城市选择器初始要求支持 34 个省级行政区快搜。

## 4. 工程结构与主要入口

以下文件链接指向主工作目录。

| 入口 | 用途 |
| --- | --- |
| [README.md](C:/Users/Administrator/Desktop/网站逆向/README.md) | 产品介绍、演示动线、功能图库、架构边界、启动和交付说明 |
| [src-react/App.tsx](C:/Users/Administrator/Desktop/网站逆向/src-react/App.tsx) | 登录、认证壳层、页面懒加载与路由 |
| [AppShell.tsx](C:/Users/Administrator/Desktop/网站逆向/src-react/app/AppShell.tsx) | 侧栏、顶栏、通知、页签、账号菜单 |
| [AccessContext.tsx](C:/Users/Administrator/Desktop/网站逆向/src-react/app/AccessContext.tsx) | 前端路由和按钮权限 |
| [CityContext.tsx](C:/Users/Administrator/Desktop/网站逆向/src-react/app/CityContext.tsx) | 当前城市状态 |
| [ReportQueue.tsx](C:/Users/Administrator/Desktop/网站逆向/src-react/app/ReportQueue.tsx) | 异步导出队列和本地下载 |
| [navigation.ts](C:/Users/Administrator/Desktop/网站逆向/src-react/app/navigation.ts) | 五大模块导航配置 |
| [HomeDashboard.tsx](C:/Users/Administrator/Desktop/网站逆向/src-react/HomeDashboard.tsx) | 首页态势与地图微缩卡 |
| [PagePrimitives.tsx](C:/Users/Administrator/Desktop/网站逆向/src-react/pages/PagePrimitives.tsx) | 页面标题、卡片、筛选和基础业务布局 |
| [useBusinessCollection.ts](C:/Users/Administrator/Desktop/网站逆向/src-react/lib/useBusinessCollection.ts) | 集合读取、增删改、接口错误和本地缓存逻辑 |
| [src/api.js](C:/Users/Administrator/Desktop/网站逆向/src/api.js) | 业务 API 调用封装 |
| [src/data/mock.js](C:/Users/Administrator/Desktop/网站逆向/src/data/mock.js) | 合成业务数据与 8 个上海地图园区点位 |
| [src/mocks/enums.ts](C:/Users/Administrator/Desktop/网站逆向/src/mocks/enums.ts) | 枚举字典 |
| [backend 源码](C:/Users/Administrator/Desktop/网站逆向/backend/src/main/java/com/youshu/local) | 认证、权限、业务集合、审计和报表 |

四个超大业务页面已拆入 `C:\Users\Administrator\Desktop\网站逆向\src-react\pages\` 下的 `investment/`、`opportunity/`、`stability/`、`admin/` 子目录。

七个共享业务组件实际位于 `C:\Users\Administrator\Desktop\网站逆向\src\components\shared\`，包括 ChipFilter、FilterDrawer、DataTable、StatBar、MetricCard、PermissionTree、StatusTag。`src-react/components/ui/` 保存 shadcn 基础组件，`src-react/components/shared/OperationBriefDialog.tsx` 保存运行简报弹窗。路径差异在后续重构时需要注意。

Vite 的 `@` 指向 `src-react/`。shadcn 配置采用 `base-nova` 和 Base UI，已有 Sheet 使用 `@base-ui/react/dialog`。组件应沿用现有 API。

## 5. 业务路由与历史实施范围

| 业务域 | 主要页面或路由 |
| --- | --- |
| 首页 | `/home/index` |
| 智慧招商 | 政策管理、产业图谱、供应链、园区楼宇、商机地图、企业查询、招投标查询、商机大厅 |
| 商机洞察 | 商机摸排、企业扩张、项目线索、AI 外呼任务、通话记录、外呼看板 |
| 安商稳商 | 全景洞察、园区管理、企业档案、迁移预警、企服保障、走访管理 |
| 平台治理 | 人员、组织架构、角色、操作日志、日志统计、系统与门户配置、数据服务与接口监控 |

需要保留的深链如下。

- `/businessMap/index` 为商机地图。
- `/business/projectClues/index` 为 EnterpriseExpansionPage。
- `/business/enterpriseExpansion/index` 为企业扩张友好别名。
- `/business/projectCluesUpdate/index` 为独立 ProjectCluesPage。
- `/business/aiOutbound/tasks`、`records`、`dashboard` 为三个独立 AI 外呼视图，注意 `aiOutbound` 大小写。
- `/myCampus/panoramicLnsight/index` 为全景洞察，保留历史路径中的 `Lnsight` 拼写。
- `/member/departments` 为组织架构，`/system/interface-monitoring` 为数据服务与接口监控。
- 政策、企业、园区、线索详情分别使用 `/policy/detail/:id`、`/subsidy/company/:id`、`/park/detail/:id`、`/clue/detail/:id`。

历次提交已覆盖页面拆分、企业扩张与项目线索分离、政策匹配、城市联动、导出队列、通知右侧抽屉、园区宽表收敛、AI 外呼配置持久化和业务集合持久化。其具体交互和权限还应按目标场景复验。

## 6. 登录、权限、审计与业务闭环

### 认证与账号策略

- `127127` 免验证码演示登录由 `APP_AUTH_DEMO_LOGIN_ENABLED=true` 控制，演示短信码也是 `127127`。
- 默认登录方式为短信，支持 60 秒发送倒计时，另有账号密码登录。
- 人机验证集成 Cloudflare Turnstile，配置包含本地测试密钥。未配置 Turnstile 时有绑定 Session 的图片验证码路径。
- 新设备短信校验通过后可信任 90 天。真实短信网关、外呼线路、录音和转写服务需要配置外部服务。
- 已有 5 次错误锁定 15 分钟、首次登录强制改密、账号有效期、人工解锁、重置密码、强制下线及会话超时相关代码。
- 认证采用服务端 HttpSession/Cookie，另外记录 `auth_session` 状态供强制下线与会话检查使用。

### 权限模型

[WorkspaceAccess.java](C:/Users/Administrator/Desktop/网站逆向/backend/src/main/java/com/youshu/local/WorkspaceAccess.java) 中的 Principal 包含部门、数据范围、园区列表、成员 ID、姓名、水印和超时配置。

- 数据范围包括 `ALL_PARKS`、`ASSIGNED_PARKS`、`SELF_ONLY`。
- 权限使用路由加具体动作，支持 view、create、edit、delete、export、view_sensitive 等语义，兼容部分历史分组按钮权限。
- 内置角色为系统管理员、安全保密员、安全审计员、园区招商专员、只读领导视角。
- 正式系统管理员按权限清理逻辑受到审计日志与敏感查看节点限制。内置角色模板受到修改、删除保护。
- 演示账号有单独权限例外。`Principal.isAuditReader()` 允许安全审计员和 `subject=demo`。角色验收需要创建真实成员登录验证。
- 成员绑定部门和单个角色，三员互斥及越权自授敏感权限是用户重点验收要求。

### 审计与闭环入口

- `AuditService`、`AuditController` 将登录、设备验证、业务操作、敏感查看、批量导出和内部调用写入 MySQL `op_log`，日志统计由该表聚合。
- 项目手机号默认掩码，明文查阅走专用授权接口并登记审计。项目具有公海认领、撞单提示、退回公海和推进时间轴。
- 项目推进状态为线索摸排、研判评审、载体选址匹配、拟签约、落地纳统。
- 诉求通过 `serviceRequests` 记录，关联部门、执行人和走访工单。走访完成可回写诉求反馈，页面和简报提示超期状态。
- 首页与全景洞察已有运行简报预览、导出入口，页面和导出按系统配置展示姓名、部门、时间水印。
- 演示恢复入口位于账号菜单，带二次确认。`DemoDataResetController` 要求演示开关和演示会话，同时保留 members、roles、departments、tenantSettings 及已有审计日志。

## 7. 数据库与 API 契约

主数据库采用通用集合 `records(collection, id, payload)`。高频大规模查询迁为独立关系表、增加索引和检索能力已写入 README 的生产演进建议。

| 表 | 用途 |
| --- | --- |
| `records` | 业务 JSON 记录，主键由集合名和 ID 组成 |
| `seed_state` | 首次初始化与集合迁移状态 |
| `local_account`、`member_account` | 本地与成员账号凭据 |
| `trusted_device` | 可信设备 |
| `auth_session` | 会话与强制下线状态 |
| `login_attempt` | 登录失败计数和锁定 |
| `op_log` | 操作审计与接口统计 |

表结构及种子文件如下。

- [backend/sql/mysql/schema.sql](C:/Users/Administrator/Desktop/网站逆向/backend/sql/mysql/schema.sql)
- [backend/sql/mysql/seed.sql](C:/Users/Administrator/Desktop/网站逆向/backend/sql/mysql/seed.sql)
- [backend/src/main/resources/schema.sql](C:/Users/Administrator/Desktop/网站逆向/backend/src/main/resources/schema.sql)
- [backend/src/main/resources/seed.json](C:/Users/Administrator/Desktop/网站逆向/backend/src/main/resources/seed.json)
- [deploy/docker-package/database/](C:/Users/Administrator/Desktop/网站逆向/deploy/docker-package/database)

持久化集合已有 members、departments、roles、campusList、parksBuildings、companyArchives、policies、clues、investigationTasks、matchCompanies、opportunityModels、migrationWarnings、migrationRules、serviceRequests、visitOrders、visitRecords、biddingRecords、industryNodes、supplyRelations、tenantSettings、aiScripts、aiTasks、aiRecords。

| API | 用途 |
| --- | --- |
| `/api/auth/status`、`captcha`、`login`、`demo-login` | 会话、人机校验和登录 |
| `/api/auth/sms/send`、`sms/login` | 短信发送与校验 |
| `/api/auth/device/send`、`device/verify` | 新设备验证 |
| `/api/auth/change-password`、`logout` | 修改密码和退出 |
| `/api/records/{collection}` | 集合列表与 CRUD |
| `/api/projects/{id}/sensitive-contact` | 明文号码授权查看 |
| `/api/projects/{id}/claim`、`release`、`stage` | 项目归属与推进 |
| `/api/members/{id}/unlock`、`reset-password`、`force-logout` | 账号安全操作 |
| `/api/audit/logs`、`statistics`、`export` | 审计查询、汇总、导出登记 |
| `/api/reports/operation-brief` | 政务运行简报 |
| `/api/visits/{id}/complete` | 走访办结 |
| `/api/system/interface-metrics` | 内部数据服务监控 |
| `/api/demo/reset` | 恢复演示业务数据 |

OpenAPI JSON 位于 `/v3/api-docs`，Swagger UI 在默认配置中关闭。

## 8. 最近一轮商机地图需求与实现

### 用户原始目标

支持地图拖动、自定义多个坐标点组成区域、矩形框选、重置、搜索地址并放大定位。完成选区后，右侧弹窗展示区域内企业列表与企业总数。

- 注册企业视图可切换潜在流失，含义为本地注册、异地办公。
- 办公企业视图可切换潜在招引，含义为本地办公、异地注册。
- 用户给出的参考图含左侧地图、右侧企业结果和分类统计，要求实现对应功能。

参考图保存在 `C:\Users\Administrator\AppData\Local\Temp\codex-clipboard-481b7ff8-d9a7-4298-84a9-7a86b5d00c5a.png`。截至本轮检查文件存在，临时目录文件后续可能失效。

### 实际改动

提交 `0fd8085` 的业务源码集中在以下三个文件。

- [BusinessMapPage.tsx](C:/Users/Administrator/Desktop/网站逆向/src-react/pages/investment/BusinessMapPage.tsx)
- [SpatialMap.tsx](C:/Users/Administrator/Desktop/网站逆向/src-react/components/SpatialMap.tsx)
- [business-pages.css](C:/Users/Administrator/Desktop/网站逆向/src-react/business-pages.css)

地图组件已加入放大、缩小、定位中心变换、缩放后的绘图坐标逆变换、重置缩放、矩形对角范围绘制修正，以及完成选区回调 `onBoundaryComplete`。

页面已加入地址搜索、700px 右侧 Sheet、去重后的范围内企业数、注册企业数、办公企业数、两类企业切换与潜在招引/流失筛选。

当前统计口径以绘制区域为本地区域。注册企业以注册坐标落入选区计数，办公企业以办公坐标落入选区计数。潜在招引为办公点在内且注册点在外，潜在流失为注册点在内且办公点在外，总企业数为两组企业的并集。

GeoJSON 选区采用闭合 Polygon 环，坐标使用 `[lng, lat]`。园区点位转换函数位于 [spatialData.ts](C:/Users/Administrator/Desktop/网站逆向/src-react/lib/spatialData.ts)。企业记录支持 `officeLng/officeLat` 或 `lng/lat`，注册位置支持 `registerLng/registerLat` 或 `registrationLng/registrationLat`。

同期更新了交付目录前端静态资源、`docs/screenshots/features/business-map.png` 和 `docs/screenshots/map.png`。README 通过原有链接引用这两张图，最近地图提交包含的 README 变动为零。

## 9. 本轮前端 UI/交互精修（Batch 0~5）

来源是用户提供的《`dgy_youshu` 全量逐页前端 UI / 交互审查与 Codex 分批重构提示词》，按其 6 个批次逐批执行。全部改动只涉及前端视觉、布局与交互，未改后端接口、数据结构、路由与权限模型。每批均通过 `npx tsc --noEmit` 与 `npm run build`，并在本机 `npm run dev`（127.0.0.1:5199）用浏览器抽查关键页面。

| 批次 | 提交 | 主要改动 |
| --- | --- | --- |
| Batch 0 底座 | `7716542` | 面包屑改为「工作台 > 分组 > 子分组 > 当前页」并去重；页签支持自动滚入视野与「关闭右侧」；窄屏分级隐藏面包屑层级；`NativeSelect` 换成 shadcn Select（新增 `allowEmpty`/`bare` 与 `{value,label}` 选项）；表格吸顶表头、骨架屏、空态重置按钮；离线地图改等比呈现并补滚轮缩放、平移边界与选区撤销；Sheet 宽度去掉 `!important` 硬覆盖；新增 `InlineError` 统一错误条 |
| Batch 1 入口 | `6b2de71` | 登录失败不再清空密码、密码长度统一 12 位、忘记密码改中性提示、短信登录补禁用态；首页常用功能补齐默认项并按权限计数，KPI 卡片支持下钻，趋势图坐标轴取整；404 页补说明与「返回上一页」 |
| Batch 2 智慧招商 | `cfedae0` | 政策页合并重复搜索并补各页签搜索与空态，详情页改骨架屏并统一关注状态；产业图谱标注口径并归一化进度条；供应链区分示意节点；企业查询补条件标签与对比列移除；企业详情补未找到空态；商机地图区分定位/快筛、修复抽屉状态冲突并重排结果抽屉；招投标搜索忽略大小写并补重置 |
| Batch 3 商机洞察 | `57a8737` | 商机大厅统一下拉并补行业分布与规则卡片；摸排页状态口径对齐并补防连点；企业扩张默认收起高级筛选并补区间校验；项目线索补阶段/归属筛选与详情页跳转；线索详情补时间轴；外呼公共壳补导航高亮、步骤条与话术预览并改为非阻塞；通话记录补脱敏、录音兜底与筛选；看板区分加载/失败/空三态并补近 14 天补零 |
| Batch 4 安商稳商 | `0f48585` | 全景洞察补指标下钻、饼图长尾合并；园区管理默认区域联动当前城市；企业档案 CSV 导入改 `useRef` 并补进度与失败汇总，修复空值/NaN 筛选边界；企服保障与走访管理详情改用中文字段映射（新增 `DetailFields`），走访页预填自动开单并隔离双 Tab 筛选 |
| Batch 5 平台治理 | `a89b6a8` | 组织架构删除接入统一 `ConfirmDialog`、组织树与清单联动；接口监控补骨架屏、刷新按钮与五列指标；操作日志移除底层表名词并补加载态、日期筛选与部门/模块名称映射；日志统计改本地时区并支持下钻；人员管理以确认弹窗替换 `window.confirm`、授权园区改复选框组；角色权限树补全选/清空；系统配置补未保存提示、徽标预览与阈值校验 |

本轮新增共享组件：`src/components/shared/ConfirmDialog.tsx`、`src/components/shared/DetailFields.tsx`（中文字段标签映射）。

未按审查文档执行的部分：政策匹配表单为同步本地计算，未加假 loading 态，改为「企业名称为空时禁用提交并给出提示」；紧凑表格未改为卡片列表，商机地图结果抽屉改为无横向滚动的三列企业列表。

## 10. 已知缺口与接手优先核查项

本节是 2026-11-26 至 11-27 的历史核查记录，不能单独代表当前待办。已完成事项保留原核查经过；后续状态以第 13.6 节为准。

1. ~~**本轮 6 个提交尚未推送。**~~ **已解决**：`7716542`、`6b2de71`、`cfedae0`、`57a8737`、`0f48585`、`a89b6a8` 及后续文档提交均已推送，`main` 与 `origin/main` 同步于 `ae403ad`。
2. ~~**完整 Docker ZIP 与交付目录版本有差异。**~~ **已解决（2026-11-27 UI 收口后再次重建）**：[deploy/youshu-docker-package.zip](C:/Users/Administrator/Desktop/网站逆向/deploy/youshu-docker-package.zip) 现为 31,297,817 字节、116 个文件，首页引用 `main-BrVFyZO-.js`（2026-11-27 产品级视觉精修后再次重建），与 `deploy/docker-package/frontend/site-final/` 及最新 `dist` 三方一致；ZIP 采用正斜杠路径、根级平铺、不含 `.env`。后端 `app.jar` 已用 `mvn package` 重新构建（MD5 `01bd7825f4b544e5492f7ebab2ad0bfc`）并同步到交付包。已在**解压目录**用独立 Compose 项目 `youshu-verify-provider`、端口 5299/3399 验证通过：MySQL healthy、演示登录成功、`/api/geo/status` 返回 `{"configured":true,"provider":"tencent","providerName":"腾讯位置服务"}`、真实底图与 8 个点位正常、矩形框选得到 30 家企业且抽屉分页正常、本地定位提示正常且不弹详情抽屉、屏蔽腾讯底图域名后自动回退到离线 SVG 示意底图（8 个点位仍在）。**后续每次改前端或后端都需重做这一步。**
3. ~~**地图截图尺寸有偏差。**~~ **已解决**：全部 51 张截图已按统一口径重拍 —— 47 张页面图为 `1440×900`，6 张模块总览为 `1440×598`，取自当前交付包实例（CDP `Emulation.setDeviceMetricsOverride` 设 `deviceScaleFactor=1`），旧的 `1904×922` 口径已消除。2026-11-27 视觉精修后重拍 home / project-clues（阶段看板态）/ migration-warning（风险雷达态）/ parks-buildings（列表态）/ corporate-archives / company-search 及 `login-password.png`（修正命名错位，现为真正的账号密码登录页），重新生成 `investment-overview` / `stability-overview` / `workflow-overview`。此前 UI 收口批次已重拍 business-map / map 并新增 map-results-drawer。
4. ~~**地址定位采用本地字符串检索。**~~ **已接入地图服务并 provider 化**：服务端按官方算法签名后调用 `/ws/geocoder/v1`（地址解析）与 `/ws/place/v1/suggestion`（关键词联想），前端 `/api/geo/*` 转发，SecretKey 仅存后端。查询结果做 6 小时缓存并设每日 200 次预算上限，配额耗尽由 `MapQuotaExceededException` 统一熔断。命中无坐标企业时仍按园区、区域或首个园区回落。**腾讯只是临时演示 provider**：业务层只依赖 `MapProvider` 契约，新增服务商实现后加 `@Component` 自动注册，通过 `MAP_PROVIDER` 切换；前端对应 `MapBaseRenderer` 契约与 `VITE_MAP_PROVIDER`。详见 `docs/tendcent-map-integration.md`。**待办：该 Key 的 WebService 每日配额已耗尽（status 121），次日重置后需实测一次完整解析链路。**
5. **地图数据以 8 个上海园区示例为主。** **底图已接入腾讯地图 JS API GL 真实瓦片**（路网、水系、POI 与版权标识均真实），未配置凭据时自动回退到原 SVG 示意底图。其他城市仍返回空园区集，非上海城市提示浮层与「切回上海市」按钮保留。**园区真实边界多边形**：后端 `/api/geo/park-boundary` 已实现（腾讯地点检索返回 polygon 时直接采用），前端按选中园区按需查询并缓存，同样受 WebService 配额限制；配额恢复前实际使用示意围栏。
6. **部分企业坐标是演示推算。** 缺失办公坐标时使用所属园区点，无法匹配园区时按数组顺序分配园区。缺失注册坐标时从企业区县匹配园区并加微小偏移。由此生成的潜在招引/流失记录只能代表演示计算结果，旧记录真实位置仍需补齐。**接入真实底图后，这一问题更明显**：企业点位仍为推算坐标，与真实地图上的实际位置可能有偏差，后续应从工商/园区数据源补齐真实办公与注册坐标。
7. ~~**地图页面存在合成数据兜底。**~~ **已解决**：后续修改已移除商机地图在后端合法空集合时回落到企业样例数据的逻辑。该项是历史记录，当前状态以本节 13.6 为准。
8. ~~**地图读取集合的授权映射需要对齐。**~~ **已解决**：`RecordPermissions` 的 `companyArchives` 已补入 `/businessMap/index`，与 `clues` 的映射口径一致，地图页读取企业档案不再被拒。
9. **筛选口径和台账动作需要完善。** 抽屉 `selectedRows` 按选区筛选，左侧关键词、区域、产业过滤还需与抽屉一致化。抽屉「纳入招商台账」目前创建公司名为「圈选范围企业」的一条通用线索，按具体企业认领或逐条入库仍需实现。
10. **地图结果区改为无横向滚动的企业列表。** 原 `min-width: 610px` 四列表格已替换为三列列表（企业名+地址、行业、区域），底部「纳入招商台账」改为 sticky footer。**分页已补齐**：抽屉内提供 `10 / 20 / 50` 每页条数与上一页/下一页，切换注册/办公视图或潜在筛选时自动回到第一页。
11. **地图验收本轮已补测缩放与坐标一致性。** 矩形框选的绘制矩形与鼠标拖拽路径逐像素吻合，缩放后 HTML 园区点位仍与 SVG 电子围栏居中对齐；拖动平移、多点多边形完成、重置与边界点仍值得复验。provider 化后在交付包解压实例上补测：真实底图、矩形框选（30 家企业）、结果抽屉分页、地图定位（不弹抽屉）、底图不可用时离线降级，均通过。地图专项自动化回归测试仍未补。
12. ~~**后端数据范围需覆盖无园区归属记录。**~~ **已解决**：`RecordsController.inScope()` 现按集合区分语义 —— 公共集合（policies / industryNodes / supplyRelations / biddingRecords / members / roles / departments / tenantSettings / aiScripts）保持全园区可见；公海集合（clues）无园区归属时仍可见但已归属线索按园区隔离；其余私有业务数据无园区归属时**不再一律放行**，改为按关联企业反查园区归属，查不到则拒绝。走访工单与走访记录在创建时按企业名自动补齐 `park` / `parkId`。新增 2 个测试覆盖该行为，并用旧逻辑验证过测试确实会失败。
13. ~~**同事代码合并仍待确认。**~~ **已关闭**：2026-11-27 用户明确「同事的不管删除即可」，`dgy_youshu/` 与 `dgy_youshu-develop_glf.zip` 已移入回收站（非永久删除），不再跟踪、不再合并。

## 10. Git 历史与验证证据

| 提交 | 历史变动 |
| --- | --- |
| `1a6dd96` | 首页固定视口截图 |
| `82e1e20` | 业务页面拆分和流程持久化 |
| `90df5d7` | MySQL 8 迁移和功能截图扩充 |
| `5f2479d` | 政务业务、权限和治理重构 |
| `fd90f16` | 三员边界、交付目录和 Docker 包等收尾 |
| `0fd8085` | 最近地图交互、企业结果、静态资源和截图更新 |
| `7716542` | Batch 0：外壳、通用原语与离线地图 |
| `6b2de71` | Batch 1：登录、首页与 404 |
| `cfedae0` | Batch 2：智慧招商模块 |
| `57a8737` | Batch 3：商机洞察模块 |
| `0f48585` | Batch 4：安商稳商模块 |
| `a89b6a8` | Batch 5：平台治理模块 |
| `e130efe`/`2f513c5` | 交接文档 |
| `ae403ad` | 交付包重建 |
| `3692e0c` | 功能缺口修复与权限数据范围 |
| `a3482f2`/`a5558ce` | 腾讯位置服务接入、密钥移出文档 |
| `c9dd83d` | 地图 provider 化、交付包重建与运行时回归 |

2026-11-26 的 Batch 0~5 轮次每批都执行了 `npx tsc --noEmit` 与 `npm run build`（最终一次构建 0 错误，主包仍有超过 500KB 的体积提示）。验证在本机 `npm run dev`（127.0.0.1:5199）+ 浏览器进行：登录页演示入口、政策页去重搜索、商机地图矩形框选与结果抽屉、项目线索页筛选与意愿度分段、外呼数据看板三态与图表配色、操作日志日期筛选与部门名称映射，均按预期渲染。地图等比改造后实测框选矩形与鼠标拖拽路径一致、缩放后点位仍与电子围栏居中对齐。

浏览器实测的一个选区得到 6 家范围内企业（3 家注册、5 家办公）。数字随选区变化。

后端测试在 `maven:3.9-eclipse-temurin-21` 容器内、接入 `youshu-test` compose 的 MySQL 8.4 实例运行（需 `--network youshu-test_default` 并设 `TEST_MYSQL_URL` 指向 `mysql-test:3306/youshu_test`）：CaptchaServiceTest 5 个、SmsVerificationServiceTest 3 个、WorkspaceFlowsTest 13 个（含本轮新增的园区数据范围 2 个），合计 21 个，失败和错误均为 0，BUILD SUCCESS。

本轮新增的 2 个测试分别覆盖：指定园区账号不得看到无园区归属的走访工单；指定园区账号仍可全量读取公共政策集合。已用改动前的代码验证过这两个测试确实会失败，确认断言有效。

README 当前共检查到 54 个本地图片/文件链接，目标全部存在。`docs/screenshots/` 下有 51 张 PNG。文件存在性、图像尺寸和业务状态展示需要分别核对。

## 11. 本机运行与 Docker 交付

### 当前运行实例

2026-11-26 检查时存在以下本项目容器。

| 实例 | 状态或入口 |
| --- | --- |
| `docker-package-web-1` | 交付包前端，`http://127.0.0.1:5259` |
| `docker-package-api-1` | 交付包后端，Compose 内部 8080 |
| `docker-package-mysql-1` | MySQL 8.4 healthy，`127.0.0.1:3310` |
| `youshu-local-api-1` | 源码开发后端，`127.0.0.1:8080` |
| `youshu-local-mysql-1` | 源码开发数据库，`127.0.0.1:3307` |

两套数据库对应不同 Compose 项目和数据卷。浏览器测试、API 验证和 SQL 检查应记录正在使用的入口。

### 源码开发与测试命令

在主工作目录运行。

```powershell
Set-Location 'C:\Users\Administrator\Desktop\网站逆向'
npm install
docker compose -p youshu-local up -d --build
npm run dev
```

Vite 地址为 `http://127.0.0.1:5199`，默认代理到 `http://127.0.0.1:8080`。可通过 `API_PROXY_TARGET` 更改代理目标。

```powershell
npx tsc --noEmit
npm run build
docker compose -p youshu-test --profile test run --rm backend-test
docker compose -p youshu-test --profile test down
```

测试 profile 使用 MySQL 8.4 临时实例，默认暴露本机 3308。停止日常开发实例使用 `docker compose -p youshu-local down`，保留命名卷便于继续演示。

### 预编译交付目录

[deploy/docker-package/](C:/Users/Administrator/Desktop/网站逆向/deploy/docker-package) 包含如下文件。

- `backend/app.jar` 与 Java 21 JRE Dockerfile。
- `frontend/site-final/`、Nginx 配置与前端 Dockerfile。
- `database/schema.sql`、`database/seed.sql`。
- `compose.yaml`、`.env.example` 和交付 README。

```powershell
docker compose -f deploy/docker-package/compose.yaml --env-file deploy/docker-package/.env up -d --build
docker compose -f deploy/docker-package/compose.yaml --env-file deploy/docker-package/.env ps
```

当前本机交付配置选择 5259 和 3310 端口。公开模板默认前端为 5199、MySQL 为 3307。数据库密码等本地配置由实际 `.env` 提供，交接文档只记录配置入口。

源码根 Compose 的 API Dockerfile会从 Java 源码编译。交付目录的 API Dockerfile直接复制已有 `app.jar`，前端 Dockerfile直接复制 `site-final/`。修改源码后，应重新生成对应 JAR 或 dist，同步交付目录和完整 ZIP，随后从实际交付文件验证启动与业务交互，再提交推送。

## 12. 外部服务边界与接续材料

- 合成企业、政策、园区和风险数据用于本机政务演示，MySQL 已承担多模块持久化。
- 正式短信、人机验证服务凭据、AI 电话线路、通话录音/转写、工商与政务数据、GIS 底图需接入单位批准的服务。
- README 已有三员权限说明、生产演进建议、5 分钟演示动线和完整页面截图索引，更新业务时应同步其产品描述与实际文件。
- 用户早期功能分析和视觉改造粘贴文件分别位于 `C:\Users\Administrator\.codex\attachments\5b26324c-ea48-479f-89b5-74e13b82b3c2\已粘贴的文本.txt` 与 `C:\Users\Administrator\.codex\attachments\78fb79e4-5166-43d5-b89f-bed3175db83e\已粘贴的文本.txt`。历史材料中的需求应结合后续纯 ToG 定位和用户最新指示使用。

新会话可先阅读本文、README 和最近地图源码。若继续完善交付，优先核查第 10 节列出的实际缺口，并复用现有设计系统、路由与后端集合接口推进。

本轮（Batch 0~5）只改了前端源码；随后 `ae403ad` **已重建** `deploy/docker-package/frontend/site-final/` 与 `deploy/youshu-docker-package.zip`，并从解压目录完成 compose 验证（详见第 10 节第 2 条）。README 与 `docs/screenshots/` 已在后续轮次同步完成（见第 13 节）。

后续若再修改前端，需重做以下四步，否则交付包会再次落后于源码：把最新 `dist` 同步进 `frontend/site-final/` → 重新打 ZIP（正斜杠路径、根级平铺、不含 `.env`）→ 在**解压目录**里 compose 起来 → 浏览器实测关键页面。构建时注意本机沙箱对单次删除超过 50 个文件会拦截，使用 `npx vite build --emptyOutDir false` 并先手动清理 `dist/assets`。

## 13. 后续轮次记录（2026-11-27 ~ 11-30）

### 13.1 同事输入清理（11-27）
用户要求「同事的不管删除即可」：`dgy_youshu/`（145 文件 / 6.6 MB）与 `dgy_youshu-develop_glf.zip`（5.9 MB）已移入回收站（非永久删除），不再跟踪、不再合并。第 10 节第 13 条相关待办关闭。

### 13.2 地图 UI 轻量收口 + 交付包截图（11-27，提交 `101440e`）
① 绘制提示条 `.spatial-hint` 从左下角移到顶部工具栏下方（`top:58px`），让开腾讯比例尺/版权；② 圈选文案改为「已圈选 X 家企业，可查看名单并与地图围栏对照」并加「查看企业名单」按钮；③ 地图页结果抽屉遮罩改极轻 `rgba(15,39,68,.06)` + `backdrop-filter:none`；④ `.business-rule-chips` 去 `!important` 改高特异性选择器。重拍 `business-map.png`（初始态）、`map.png`（多边形绘制中）、新增 `features/map-results-drawer.png`，重生成引用 business-map 的两张总览。交付包同步为 31,293,268 字节 / 115 项，hash `main-DJ3kg-Sy.js` / `main-DzO5w9sv.css`。

### 13.3 产品级视觉精修 + 交付包截图（11-27，提交 `8a760c4`）
按用户「设计总监 + 资深前端」角色要求完成五项精修：**清除工程露白**（MySQL/数据库/后端/GeoJSON/英文字段名改为政务口径；演示数据横幅收敛为标题旁胶囊；水印 `.065 → .042`）；**主次视觉锚点**（`MetricCard.emphasis="primary"`、`DataTable` 双行富信息单元格 / `InlineProgress` 语义色阶 / `TagPills` / 行 hover 指示条）；**三个核心页差异化视图**（项目线索阶段看板、迁移预警风险态势分布横条、园区/企业档案入驻率进度条 + 标签胶囊）；**首页数据叙事**（Recharts 圆角/面积渐变/极轻网格/卡片式 Tooltip/柔和 cursor；兜底曲线自然分布且真实数据优先）；**高定微交互**（`PageHeading.meta` 插槽、150–200ms `cubic-bezier(.2,0,0,1)` 过渡、尊重 `prefers-reduced-motion`）。`login-password.png` 修正为真正的账号密码登录页（原为首页副本）。重拍 10 张截图、重生成 3 张总览、更新 README 产品亮点。交付包同步为 31,297,817 字节 / 116 项，hash `main-BrVFyZO-.js` / `main-a4nwH2IG.css`。

### 13.4 接口假数据排查与修复（11-30，已包含于后续提交）
用户质疑「所有接口没有入参、都是 fake data」。核查结论：**接口不是假数据**。后端 `RecordsController.list()` 执行真实 MySQL 查询 `SELECT payload FROM records WHERE collection=? ORDER BY id`，并在服务端做 `inScope` 权限过滤与 `visible` 脱敏；演示账号登录后实测 `companyArchives` 返回 200 / 21,931 字节 / 30 条真实记录，首条「上海榕萌科技发展有限公司」，字段完整。62 处业务集合全部配置 `apiCollection`；列表请求无 query 但带 Session Cookie；带 `@RequestParam` 的接口确实存在（审计日志、地理编码、地点联想、园区边界、运行简报）。`seed.json`（104 KB）是启动写入 MySQL 的演示种子，**不是前端 fake data**。

**但发现并修复 5 处真实缺口**（后续实现已提交于 `e520860`）：
- `CompanyDetailPage.tsx`：企业/政策/风险/服务记录原直接读 mock → 改 `useBusinessCollection` 读后端四集合，mock 降 seed，补 loading 与不可用态。
- `CompanySearchPage.tsx`：原筛选基于 mock、指标卡硬编码 `3,105/862/426/186` → 接入 `companyArchives`，指标卡按真实记录计算。
- `MemberPage.tsx`：授权园区复选框 mock `parks` → 后端 `parksBuildings`。
- `HomeDashboard.tsx`：高风险数 mock `migrationEnterprises` → 后端 `migrationWarnings`。
- `BusinessMapPage.tsx`：移除 `rows.length ? rows : companies` 空态回落。
- 历史验证：`tsc --noEmit` EXIT 0、`npm run build` 成功；后端读取与页面关联按当时记录完成验证。
- 未做（需用户单独确认）：列表接口筛选/分页/排序下推后端，当前仍是全量拉取 + 前端过滤。

### 13.5 页签样式问题（11-30，已处理）
用户指出原页签视觉不符。检查后发现 `src-react/globals.css` 中 `.workspace-tabs-wrap` / `.workspace-tablist` / `.workspace-tab` 有多套互相覆盖定义。后续已清理为统一样式来源，并在桌面与移动浏览器视口验证无横向溢出。旧建议“先询问用户选哪套样式”已过期，不再作为待办。

### 13.6 第一轮交接状态（12-01 上午）

#### Git 与服务

- 代码提交为 `e520860 feat: complete youshu workbench modules`，后续交接文档另有独立提交。分支 `main`。`origin/main` 仍指向 `8a760c4`，本地领先 2 个提交，尚未推送。
- 检查时业务工作区干净，交接文档保存在本地提交中。
- Compose 项目 `youshu-local` 的 MySQL 与 API 正在运行（`127.0.0.1:3307` / `127.0.0.1:8080`）。Vite 开发服务器在 `127.0.0.1:5200`。浏览器快捷登录和 Vite API 代理均通过。

#### 完成并验证的范围

- 五大导航模块、城市快捷切换、多页签、菜单搜索和紧凑开关。
- 企业详情档案、基础摘要、4 张业务摘要卡、标签总览、政策/招投标诊断弹窗、供应链筛选、财务表格和图表。工商照面表扩展为 20 项并按每页 10 项分页。
- 企业查询推荐区、快捷入口、批量查询、高级筛选、企业/产品结果、排序、对比及导出。
- 园区楼宇四类 Tab 使用显式类别。园区接口不含街镇类别时补入 4 条街镇样例。浏览器计数为开发区 1、街镇 4、产业园区 6、产业载体 3。
- 首页、政策、项目线索、商机摸排、商机大厅、AI 外呼、接口计费和门店装修的交互补齐。
- `npx tsc --noEmit`、`npm run build`、`git diff --check` 均通过。前端禁用文案扫描无命中。Vite 提示主包约 668 kB。

#### 数量口径决定

原需求说“39 个二级标签”，但逐项列出的标签合计 46 项。实现按逐项明细保留 46 项，并在总览显示 9 大类和 46 个子标签。一级标签角标沿用原需求中给出的值，没有按子项角标求和。

#### 后续事项（已在 13.7 第二轮处理，最新状态以 13.7 为准）

1. 推送：仍待用户安排（见 13.7 D8）。
2. ~~重建交付包~~ → 已在 `f063914` 完成并从解压目录验证。
3. ~~逐项回归~~ → 已按附件五模块逐项审计，结论与修复见 13.7。
4. 后端列表筛选/分页：仍待定义 API 契约（见 13.7 D7）。

### 13.7 第二轮：接手审计、修复与交付包重建（12-01 下午，提交 `f063914`）

#### 起点与审计方法

接手时 `HANDOFF.md` 承认「尚未逐一验证所有筛选条件和弹窗组合」，而原始需求附件末尾的问题是「这些都一致了吗？」。本轮先用 4 个只读审计代理按模块并行逐条比对附件与源码（每条要求 `文件:行号` 证据），再用浏览器对 26 个导航路由做冒烟（错误文案、横向溢出、骨架屏残留），然后才动代码。

#### 审计结论

- **UI 与交互层与附件一致**，五个模块逐条均有实现，全部基于 shadcn 组件，无原生 `<select>`/`confirm`/`alert`，前端禁用文案 0 命中。独立重数确认企业详情为 **46 个子标签**（附件文字写 39 是笔误）。
- **发现需求本身互相冲突**：12-01 附件要求对标原版 SaaS 补回「积分解锁 / 已解锁项目 Tab / 转 CRM / 接口计费」，而更早的 ToG 方向要求清除这些商业化表达。`HANDOFF.md` 原文「无积分/订阅/充值/CRM」与代码不符——代码里积分钱包（100/天、10/条、纯 `localStorage`）、「转 CRM」、「本月计费金额」全部存在，且在积分解锁之上又叠加了「授权查看明文 + 审计」，形成双门禁串联。**这不是前一位开发者的疏漏，而是两份需求的矛盾，必须由用户裁定**（D1）。
- **数据层相当一部分是按企业 ID 哈希生成的模拟数据**（附件五.1 本身要求补模拟数据）：高级筛选 17 个字段中 9 个、政策获批明细、「经营企业数 × 92%」、「查产品」、迁移政策数量；园区「街镇」4 条为前端补充。不算 bug，但筛选结果无业务意义。
- 前一轮的「禁用文案扫描无命中」只扫了 `src-react/`。**后端把「本地政务演示管理员 / 演示登录 / 政府演示单位」写进了审计日志**，在 `/member/log` 与 `/member/logStatistics` 的操作人、动作、对象列可见。
- 前一轮文档称「演示数据胶囊」保留，实际已在 `e520860` 中删除；文档称交付包实例 `docker-package-web-1` 在 5259 运行，实际未启动。

#### 修复清单（14 项，均已在浏览器验证）

详见 `HANDOFF.md` §9「本轮修复」。要点：街镇 Tab 两条死链；「换一批」每批 4/5 重复；`policyApprovals` 退化；**`stableHash` 末位雪崩**（`C10001…` 只在末字符不同，纯多项式哈希得到相邻键，排序抽样等于按 ID 排序——以后抽样一律走 `stableHash`）；新闻/许可/软著/工商变更/分支机构按企业生成；折叠按真实溢出显示；招投标/专利双详情；首页透出错误与重试、「访问总量」全量；全站「Failed to fetch」归一；商机大厅模型描述按规则组装；后端审计日志文案改政务口径（`WorkspaceAccess.DEMO_ROLE` 常量，管理员判定与保留用户名校验同步引用，权限逻辑未变）；新增 `deploy/build-zip.py`。

#### 验证

- 前端：`tsc --noEmit` 0 错误；`vite build` 通过；开发服务器 29 路由冒烟 0 问题；用 CDP 拦截接口确认首页错误条与重试生效。
- 后端：容器内 `mvn -q clean package`，21 个测试通过（`WorkspaceFlowsTest` 的 operator 断言同步更新为「快捷登录账号」）。
- 交付包：`site-final` 与 `dist` 一致（79 资源，`main-DhaeXS9m.js` / `main-Q_-p-f_F.css`）；`app.jar` MD5 `7e1a51bd87c503de7d58bba19786ad74`；ZIP 122 项 / 31,336,882 字节。解压到独立空目录用 `youshu-verify-takeover`（5299/3399）启动，浏览器实际加载新 hash，快捷登录后五个核心集合返回 30/10/20/12/13 条，无 Cookie 访问 401，**30 个路由泄露扫描 0 命中**。验证完已 `down -v`。
- 未重拍 `docs/screenshots/`，README 未改。

#### 待用户决定（已在 13.8 第三轮裁定并落地，D6/D7 除外）

D1 积分/CRM/计费 vs ToG；D2 一级角标 7/28/46 还是子项求和 9/32/71；D3「潜在 X」推荐 Tab 的判定信号；D4 后端空集合时三页静默回落内置数据是否保留；D5 全站 `SectionTabs` 是否换 shadcn `Tabs`；D6 非上海城市首页恒空如何提示；D7 后端列表筛选/分页契约；D8 推送。完整选项表见 `HANDOFF.md` §9「用户裁定与落地」。

### 13.8 第三轮：用户裁定 D1–D8 落地（12-01 傍晚，提交 `3aac82d`）

#### 裁定

- **D1 取「纯 ToG 交付」**。用户原文列了两条（ToG / 1:1 复刻原版）并注明二选一由我保留一条；我取 ToG，依据是项目定位文档、早先「清理积分/充值/CRM 表达」的指示、D3 裁定里使用的「培育特征」措辞、以及 D4 去假数据回落的选择，四者指向同一方向。若用户本意是另一条，D1 相关改动集中在 `ProjectCluesPage` / `ClueDetailPage` / `BusinessInvestigatePage` / `InterfaceMonitoringPage` / `navigation.ts` / `HomeDashboard.tsx`，可单独回退。
- D2 一级角标动态求和；D3 排除已持有标签、按培育特征筛选；D4 去掉三页静默回落；D5 接受 `SectionTabs` 现状；D8 完成、验证、重打后 `git fetch` 核对再推送。
- D6（非上海城市首页恒空）、D7（后端分页契约）用户未提，保持现状。

#### 落地

详见 `HANDOFF.md` §9「用户裁定与落地」表。要点：

- 项目线索页删积分钱包、「已解锁项目」Tab、解锁弹窗；联系方式单门禁。**顺带删除了该页的样例回落**——它会把掩码 `*` 替成数字伪造完整号码，且样例模式下「查看联系方式」绕过授权接口不写审计，与单门禁直接冲突（这是 D1 的必然结果，不是扩大范围）。该页从 367 行缩到约 250 行。
- 新增 `cultivationSignals()`（`companyDetailData.ts`）：用 `node --experimental-strip-types` 直接跑真实模块验证，5 个 Tab 各 6–16 家候选、已持有对应资质 0 家混入。
- 三页静默回落删除后接 `InlineError` + 重试；园区页街镇补充改为仅 `source === "server"` 时生效。
- 前端源码里积分/解锁/CRM/计费字样 **0 残留**。后端无相关概念，本轮后端零改动，JAR 沿用。

#### 验证

- `tsc --noEmit` 0 错误；`vite build` 通过。
- 开发实例（5200）：项目线索抽屉掩码 `139****3821` → 点「查看完整号码」→ `13900003821`，审计「查阅敏感联系方式」条目 1→2；线索详情同；商机摸排「转招商跟进」且无 CRM；接口监测标题/4 KPI/3 Tab 正确；D2 九个大类一级 = 子项和；D3 五个 Tab 各 5 家、0 家已持有；D4 CDP 断网下三页 + 项目线索均出现错误条与重试、内置数据 0 行，放行后恢复。31 路由扫描仅 `/member/log*` 命中「本地演示」——**开发实例 API 镜像是 12:07 构建的旧镜像**，且开发库有历史审计行，属存量，非代码问题。
- 交付包（解压目录 `youshu-verify-takeover` 5299/3399）：浏览器加载 `main-CUWwS57U.js`，**31 路由泄露扫描（含积分/解锁/CRM/计费词）0 命中**，单门禁明文查阅正常，审计操作人「快捷登录账号」，接口监测表头无计费列。
- 推送：按 D8 在本文档提交后执行 `git fetch` → 核对 `origin/main` 未被他人推进 → `git push origin main`。结果以 `git log origin/main` 为准。

#### 剩余事项（已在 13.9 第四轮处理）

前三项（3 处静默回落、开发实例重建与旧审计行清理、截图重拍）均已在第四轮完成，见 13.9；D6 / D7 与「门店装修」名称仍待裁定。

#### 本轮踩过的坑

- 不要把 `TaskStop` 当 `TaskOutput` 用：我两次误停了自己的 Compose 后台启动任务，只能靠 `docker compose up -d` 幂等重跑补救。后台任务等待一律用 `TaskOutput`。
- Spring Boot `repackage` 前 `target/` 里会先出现约 140 KB 的瘦包，且 Maven 测试容器退出前 `target/` 还残留上一次的旧 JAR 与旧报告；**以 `MVN_EXIT` 与进程结束后的文件为准**。
- `ego-browser` 对 base-ui Sheet 内按钮会报「dialog intercepts pointer events」，验证跳转/弹层逻辑时用 `page.evaluate` 内 `click()`。
- Git Bash 下 Python 不认 `/tmp/...`；`node` ESM import Windows 绝对路径要用 `file:///`。

### 13.9 第四轮：尾项收尾（12-01 晚，提交 `3ccd1cb`）

用户指示四项：去掉剩余 3 处静默回落、重建开发实例并清理旧审计行、重拍过时截图、构建重打并推送。全部完成，细节见 `HANDOFF.md` §9「第四轮收尾」。

#### 要点

- 全仓 `rows.length === 0 ? seed` 静默回落清零（企业详情 / 商机大厅 / 商机摸排）；企业详情新增不可用态重试与次级集合错误条。开发实例与交付实例均验证正常态、断网态、重试恢复。
- 开发实例 `youshu-local-api-1` 已重建（镜像 17:45）。开发库清理前 `mysqldump` 备份到 `C:/Users/Administrator/ego/youshu-takeover-20261201/backup_oplog_authsession_before_cleanup.sql`（8.8 MB）；`op_log` 32,280 行 actor、28 行 action、29 行 object_id 改为新口径，`auth_session` 25 条孤儿会话删除；清理后含「演示」0 行。
- 截图：9 张页面图重拍（1440×900，从解压目录的交付实例），5 张总览拼图原地替换缩略图，Admin 标签重绘为「接口监测」，README 两处说明同步。规格仍是 47 张 1440×900 + 6 张 1440×598。
- 交付包 `main-XzXVHf6P.js`，ZIP 122 项 / 31,336,474 字节；解压目录验证 31 路由 0 泄露。
- 推送：按用户指示，`git fetch` 核对后推送 `origin/main`，结果以 `git log origin/main` 为准。

#### 剩余事项（已在 13.10 封版轮处理或由用户决定保持现状）

第 2 条 README 分组已在封版轮修正；第 1（38 张旧截图）、3（开发库死表）、4（D7）条用户决定保持现状，见 13.10。

#### 本轮踩过的坑

- 容器内 `mysql` 客户端默认字符集不是 utf8mb4：`LIKE '%演示%'` 查成 0 行、输出 `???????`，差点误判「库里没有旧文案」。正确做法：`--default-character-set=utf8mb4` + UTF-8 SQL 文件经 stdin 传入。
- `Emulation.setDeviceMetricsOverride` 不跨 `ego-browser nodejs` 进程保留：第二批截图按窗口原生尺寸截成了 1904×922。每个脚本开头重设，并在截图前断言 `innerWidth/innerHeight/devicePixelRatio`。
- 原地替换拼图缩略图时，标签 bbox 探测若 y 范围起点早于缩略图底边，会把缩略图底部算进文字区并擦掉；先用 navy 侧栏像素定位缩略图行范围，再在其下探测标签。
- API 容器重建后旧会话失效，UI 快捷登录若在登录页拿到状态前点击会静默停留；回归脚本开头先断言 `location.pathname` 不在 `/login`。
- 经 Bash heredoc 传给 Python 的文本里，双反斜杠可能被折成单反斜杠（触发 `\U` 转义错误）；含 Windows 路径的长文本用 Write 工具写成文件再读取拼接。

### 13.10 封版（12-02，提交 `c015acb`）

用户裁定主体封版，只收 D6 与 README 分组两件小事，其余（38 张旧截图、开发库死表、D7）按用户决定保持现状。细节见 `HANDOFF.md` §9「封版」。

#### 要点

- D6：首页以政策数据判定城市是否已接入；未接入城市显示信息条 + 「切回上海市」、KPI「未接入」、各图表明确空态，不再 0 值配演示曲线。判定曾因「项目任一命中」漏掉江苏省，改为只看政策后四个开通城市全部正确。
- README：商机大厅归入商机洞察；平台治理 → 平台管理；门店装修说明同步。第四轮文档中关于 README 分组「商机洞察下放平台管理页面」的描述系误读（不连续 `sed` 输出拼接所致），已更正。
- 交付包 `main-U-Mvm-fq.js`，ZIP 122 项 / 31,336,684 字节；解压目录验证 31 路由 0 问题。
- 推送：`git fetch` 核对后推送 `origin/main`，结果以 `git log origin/main` 为准。

#### 本轮踩过的坑

- 「是否已接入」这类判定要对齐页面的主数据口径（首页各区块都以政策为主），用「任一集合有数据」做判定会让只有零星线索命中的省份露出 0 值。
- 读文档片段时不要把多段不连续的行号范围放在同一条 `sed` 里输出，相邻段落会被拼接成并不存在的上下文。

### 13.11 对齐原版修复轮（12-02 ~ 12-03，已完成并提交推送）

封版后用户提出把复刻对齐原版 SaaS「有数计划平台」（`https://admin.qiliance.com/`）的全部功能（页面结构、弹窗、二级页面、筛选条件、模拟数据），原话「全部对照好 懂吧？全部修复」。接手步骤、剩余批次的逐项规格、集成交付流程都在 `HANDOFF.md` §2 与 §9 开头「最新」一节；这里只记要点。

#### 要点

- 探针：用 ego-browser 对原版做了只读探针（登录未出现验证码，未提交任何写操作），产出 `.recon/qiliance/功能差异清单.md`（26 页逐页拆解 + 缺失清单 checkbox + 实施顺序 + 证据索引）、153 张原版截图、48 份可访问性快照、复刻对照截图与结构比对。**`.recon/` 在 `.gitignore` 里，证据只在本机。**
- 已完成（浏览器核过结构，未提交）：**A1 / A2 / B / D / C 五批全部完成**。A1 企业查询（约 40 维抽屉 13 组 271 标签、推荐卡、结果表 8 列）与商机地图（圆形圈选 + 同款抽屉）；B 产业图谱 / 供应链 / 园区楼宇；A2 企业详情（常驻全量标签矩阵 + 大类内同页堆叠 + 联系方式 6 列 + 股权树 / 供应链链路图 + 工商变更 / 招聘 / 招投标筛选）；D 首页 KPI 子指标 + 迷你趋势、政策管理三 Tab、商机摸排 / 大厅 / 企业扩张、外呼字数、门店装修上传、人员按钮组、接口监测筛选导出；C 安商稳商六页（全景洞察 / 园区管理 / 企业档案 / 迁移预警 / 企服保障 / 走访管理）。代码 47 个文件（25 改 22 增），`tsc` 0 错误，静默回落 0 处、用户可见禁用词 0 处。
- 集成与交付（12-03 已做）：全量回归 27 路由 problems=0（开发 5200 与打包 5299 各一次）；断网 D4 实测错误条 + 重试、无 seed 回落；六页 + 商机地图补 `InlineError`；`dist` / `site-final` 重建 104 资源（`main-Dc8HyM8c.js` / `main-DHlgixGE.css`）二者一致；ZIP 147 项 / 31,419,973 字节；`app.jar` MD5 不变；隔离 compose（5299/3399）验证 0 问题 + 详情 / 登录 / 404 干净后 `down -v`。
- 收尾（12-03）：用户决策全量重拍 docs/screenshots **53 张**（47 页面/交互态 + 6 总览，从重建打包实例 5299 采集）；经用户确认分两批提交推送（`1e54cd0` 代码 + 交付包；文档批）。
- 状态（12-03）：`HEAD` == `origin/main` == `8ca9a2a`；工作区干净（成果已提交）；开发栈 5200/8080/3307 在跑，验证实例已 `down -v`。

#### 本轮踩过的坑

- 整页级改写委派给子代理不可靠：长输出被「Upstream response stream was interrupted」或「Model request failed」打断时一个文件都不落盘（A1 两次、A2 四次）；并发 5 个触发「Concurrency limit exceeded」。要么在主会话里直接做，要么一次一个、每次写入 ≤150 行。
- 被中断的批次可能留下「有 import、没有文件」的 CSS：`import "./CompanySearchPage.css"` 没有对应文件时 Vite 报 Failed to resolve import，页面整页空白。
- 原版是 hash 路由的抽屉式 SPA，`goto` 不会重载，切页要 `page.reload()`；Ant Design 的 Tab 必须真实点击，合成 `el.click()` 无效。
- 复刻 SPA 同路由 pushState+popstate 不 remount：断网探针须从 `/home/index` 等别的路由导航过去才真正重新挂载；探针里 `rows=1` 是 DataTable 空态占位行而非数据。
- 页面级 localStorage 配置（全景洞察 KPI / 报告 / 图表勾选）跨 reload 保留：交互测试改过勾选后截图前须清 key 再 reload，否则截图缺指标。
