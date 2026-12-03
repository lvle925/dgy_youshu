# 有数计划 · 政务招商与安商稳商工作台

**面向地方政府委办局与产业园区管委会的纯 ToG 数字化招商稳商工作台。** 将产业招商、项目流转、企业服务和内部治理放进同一套可审计、可授权、可持续扩展的工作流程。

| 业务域 | 解决的工作问题 |
| --- | --- |
| 智慧招商 | 政策、产业链、园区载体、企业与商机分散，难以形成统一研判视图 |
| 商机洞察 | 企业信号缺少统一匹配、归属保护和从线索到落地的推进记录 |
| 安商稳商 | 企业迁移风险、诉求受理、走访办理与超期督办缺少闭环 |
| 平台管理 | 部门、角色、数据范围、敏感信息授权和操作审计各自割裂 |

![有数计划政务工作台首页](docs/screenshots/features/home.png)

> 当前仓库提供可运行的本地政务演示环境。业务数据为合成样例，真实短信、外呼、工商和政务数据源需由部署单位配置服务接口与凭据。

## 产品设计与亮点

- **霁蓝、黛青、鎏金 Bento 视觉体系**：面向政务内部工作的空间式信息编排、统一状态与权限交互。指标卡支持「主锚点 + 辅卡」层次（霁蓝鎏金强调条、微渐变底、柔光图标），表格提供双行富信息单元格、语义色阶内联进度条（入驻率、风险评分等）与核心标签胶囊组，行 hover 带左侧指示条反馈。
- **差异化业务工作流视图**：项目线索提供「表格 / 阶段看板」双视图，五阶段招商作战板按意愿度色带分卡并支持快捷推进；迁移预警以「风险态势分布横条」替代单调数字卡，点击风险色段直接联动列表筛选；首页图表采用顶部微圆角柱、平滑曲线加淡色面积渐变、极轻虚线网格与带色点单位的悬浮卡片 Tooltip。
- **对齐原版的全量业务视图**：企业查询与商机地图共用约 40 维高级筛选抽屉（13 组 271 标签、顶部已选条件 chips）；企业详情初始态常驻 9 大类 46 子标签矩阵、聚焦态大类内同页纵向堆叠，含股权树状图与供应链链路图；安商稳商六页补齐载体 / 楼宇 / 组织 / 角色管理、迁出 / 消亡 / 企业负责人档案、年报申报 / 科技培育 / 政策到期 / 智能匹配保障、全景洞察全局 / 用户视角与指标配置等多 Tab 业务视图。
- **腾讯位置服务真实地图**：商机地图底图接入腾讯地图 JS API GL，渲染真实路网、水系与 POI；地址定位与关键词联想经服务端签名后调用腾讯位置服务地理编码与地点检索接口，未配置凭据时自动回退到离线示意底图与本地检索。
- **纯 GeoJSON 围栏与圈选契约**：园区围栏与用户圈选统一使用 GeoJSON Feature/Polygon 与 `[lng, lat]` 坐标，选区判定完全在经纬度空间完成，与底图投影方式解耦，离线示意底图与真实底图共用同一套筛选口径。
- **层级化导航与多页签**：面包屑按「工作台 > 分组 > 子分组 > 当前页」四级展开，页签支持自动滚入视野与「关闭右侧」，便于在 30+ 业务页面间连续作业。
- **统一表单与表格交互**：所有业务下拉统一使用同一套选择器组件，表格提供吸顶表头、骨架屏与空态重置，列表在数据加载、失败与无结果三种状态下分别呈现。
- **中文字段与确认交互**：业务详情抽屉统一按中文标签渲染，不直接暴露 `parkId`、`departmentId` 等内部技术字段；破坏性操作统一使用自定义确认弹窗并写入审计记录。
- **授权直出与敏感信息留痕**：项目和企业信息按岗位授权展示，联系人手机号默认掩码。具备授权的用户查看明文号码时立即写入 MySQL 审计日志。
- **全量 MySQL 审计与行级隔离**：业务修改、登录安全事件、导出和敏感信息查阅进入 `op_log`。园区管理员按授权园区访问，专员可限制为仅本人负责。
- **等保三员分立**：系统管理员维护账号和菜单，安全保密员维护数据范围和敏感信息授权，安全审计员只读核查及导出审计记录。后端对日志和明文权限执行强制隔离。
- **可恢复的政务演示**：启用演示登录后，右上角账号菜单提供二次确认的数据恢复操作，并记录审计。账号、部门、角色、系统策略与已有审计日志会保留。

### 5 分钟演示动线

1. **首页 Bento 态势与城市切换**：查看招商、政策、企业服务与园区空间概览，切换服务地区。
2. **商机大厅 11 条规则精准匹配**：查看命中信号，打开企业详情，并把匹配对象纳入项目线索。
3. **项目线索推进与敏感号码审计**：演示公海认领、撞单提示、阶段时间轴，再由授权角色查看明文号码并核对审计记录。
4. **迁移预警双因素归因与走访督办**：对照推力和拉力信号记录企业反馈，将高风险企业转为走访督办工单，完成后回写诉求办理。
5. **三员权限与操作日志**：演示不同角色的权限边界，使用安全审计员只读查看并导出操作日志。

## 功能截图

全部工作台页面截图按 1440 × 900 视口采集，六张模块总览为 1440 × 598。截图取自**当前交付包**（`deploy/youshu-docker-package.zip` 解压后 compose 启动的实例），与仓库源码一致。完整的原尺寸截图索引包含首页、各业务页面、详情抽屉、地图圈选、登录、安全查阅、诉求派单、运行简报和演示恢复相关页面。

![智慧招商页面总览](docs/screenshots/features/investment-overview.png)

![商机洞察页面总览](docs/screenshots/features/opportunity-overview.png)

![安商稳商页面总览](docs/screenshots/features/stability-overview.png)

![平台管理页面总览](docs/screenshots/features/admin-overview.png)

![详情页面与核心交互总览](docs/screenshots/features/details-overview.png)

![登录与业务流程交互总览](docs/screenshots/features/workflow-overview.png)

<details>
<summary>查看所有原尺寸页面截图</summary>

#### 首页

| 页面 | 截图 |
| --- | --- |
| 首页与 Bento 工作台 | [查看截图](docs/screenshots/features/home.png) |

#### 智慧招商

| 页面 | 截图 |
| --- | --- |
| 政策管理与项目匹配 | [查看截图](docs/screenshots/features/policy.png) |
| 产业图谱 | [查看截图](docs/screenshots/features/industry-chart.png) |
| 供应链 | [查看截图](docs/screenshots/features/supply-chain.png) |
| 园区楼宇 | [查看截图](docs/screenshots/features/parks-buildings.png) |
| 商机地图与 GeoJSON 围栏圈选 | [查看截图](docs/screenshots/features/business-map.png) |
| 商机地图圈选结果名单（轻遮罩对照围栏） | [查看截图](docs/screenshots/features/map-results-drawer.png) |
| 企业查询 | [查看截图](docs/screenshots/features/company-search.png) |
| 招投标查询 | [查看截图](docs/screenshots/features/bidding.png) |

#### 商机洞察

| 页面 | 截图 |
| --- | --- |
| 商机摸排 | [查看截图](docs/screenshots/features/business-investigate.png) |
| 企业扩张 | [查看截图](docs/screenshots/features/enterprise-expansion.png) |
| 商机大厅 | [查看截图](docs/screenshots/features/business-hall.png) |
| AI 外呼任务 | [查看截图](docs/screenshots/features/ai-outbound-tasks.png) |
| AI 通话记录 | [查看截图](docs/screenshots/features/ai-outbound-records.png) |
| AI 外呼数据看板 | [查看截图](docs/screenshots/features/ai-outbound-dashboard.png) |
| 项目线索 | [查看截图](docs/screenshots/features/project-clues.png) |

#### 安商稳商

| 页面 | 截图 |
| --- | --- |
| 全景洞察 | [查看截图](docs/screenshots/features/panoramic-insight.png) |
| 园区管理 | [查看截图](docs/screenshots/features/campus-admin.png) |
| 企业档案与多维筛选 | [查看截图](docs/screenshots/features/corporate-archives.png) |
| 迁移预警 | [查看截图](docs/screenshots/features/migration-warning.png) |
| 企服保障 | [查看截图](docs/screenshots/features/guarantee.png) |
| 走访管理 | [查看截图](docs/screenshots/features/visit-manage.png) |

#### 平台管理

| 页面 | 截图 |
| --- | --- |
| 人员管理 | [查看截图](docs/screenshots/features/members.png) |
| 成员新增编辑与授权表单 | [查看截图](docs/screenshots/features/members-form.png) |
| 部门与组织架构 | [查看截图](docs/screenshots/features/departments.png) |
| 角色管理与权限配置 | [查看截图](docs/screenshots/features/roles.png) |
| 三员权限边界与角色配置 | [查看截图](docs/screenshots/features/role-permissions.png) |
| 操作日志 | [查看截图](docs/screenshots/features/logs.png) |
| 操作日志统计 | [查看截图](docs/screenshots/features/log-statistics.png) |
| 门店装修（系统与门户配置） | [查看截图](docs/screenshots/features/system-settings.png) |
| 接口监测（调用记录 / 已开通接口 / 接口密钥） | [查看截图](docs/screenshots/features/interface-monitoring.png) |

#### 详情与流程状态

| 状态 | 截图 |
| --- | --- |
| 政策详情 | [查看截图](docs/screenshots/features/policy-detail.png) |
| 企业详情 | [查看截图](docs/screenshots/features/company-detail.png) |
| 园区详情 | [查看截图](docs/screenshots/features/park-detail.png) |
| 项目线索详情 | [查看截图](docs/screenshots/features/clue-detail.png) |
| 政策详情右侧抽屉 | [查看截图](docs/screenshots/features/policy-detail-drawer.png) |
| 项目线索明文查阅审计 | [查看截图](docs/screenshots/features/project-sensitive-phone.png) |
| 企业诉求派单与督办 | [查看截图](docs/screenshots/features/service-requests.png) |
| 企业诉求详情抽屉 | [查看截图](docs/screenshots/features/guarantee-detail.png) |
| 运行简报预览 | [查看截图](docs/screenshots/features/run-brief.png) |
| 账号菜单与演示恢复确认 | [查看截图](docs/screenshots/features/demo-reset-confirmation.png) |

#### 登录与交互

| 状态 | 截图 |
| --- | --- |
| 短信演示登录与 `127127` 入口 | [查看截图](docs/screenshots/login.png) |
| 账号密码与人机验证 | [查看截图](docs/screenshots/login-password.png) |
| 通知中心右侧抽屉 | [查看截图](docs/screenshots/notifications.png) |
| 商机地图多边形圈选 | [查看截图](docs/screenshots/map.png) |
| AI 外呼话术配置引导 | [查看截图](docs/screenshots/features/ai-outbound-setup.png) |
| 账号菜单与退出入口 | [查看截图](docs/screenshots/features/account-menu.png) |

</details>

## 架构与运行边界

| 能力 | 当前交付 | 生产接入方式 |
| --- | --- | --- |
| 前端工作台 | React 19、TypeScript、Tailwind CSS 4、shadcn/ui、Recharts | 按政府内网域名部署静态资源，API 使用同源代理或内网网关 |
| 业务 API | Java 21、Spring Boot 3.4.5、Spring JDBC | 部署至政务云或单位内网应用区 |
| 持久化 | MySQL 8.4，包含初始化 SQL 和合成演示数据 | 配置正式实例、备份、权限账号、TLS 与保留策略 |
| 登录验证码 | 本地演示免验证码入口；密码登录 Cloudflare Turnstile 测试密钥或绑定 Session 的图片验证码 | 接入单位认可的人机校验服务及正式短信网关，并关闭演示登录 |
| 电话外呼 | AI 话术、任务、记录和看板演示数据持久化 | 对接经审批的语音服务、线路、录音存储和转写服务 |
| 企业与政务数据 | 本地合成企业、园区、政策及风险样例 | 对接获准的工商、信用、招投标、政策、用工和园区系统数据接口 |
| 地图底图 | 腾讯地图 JS API GL 真实瓦片，未配置凭据时回退离线 SVG 示意图 | 切换为政务内网 GIS 瓦片服务，继续沿用 `[lng, lat]` 与 GeoJSON 围栏契约 |
| 地图服务 | 腾讯位置服务 WebService 地址解析、关键词联想与园区边界（服务端签名，凭据不入前端） | 迁至内网地图网关，保留签名与缓存策略 |

当前项目**不能替代部署单位的等保测评或生产安全配置**。上线前需按单位要求完成身份源、网络分区、密码与密钥、短信及 GIS 服务、数据来源授权、日志保留和灾备配置。

### 生产演进建议

当前 `records(collection, id, payload)` 通用集合有利于快速交付和中小规模园区按业务集合持久化。若接入省市级百万企业全库，或出现 30+ 维度高频组合筛选，可将 `enterprise`、`policy`、`project_lead` 等高频对象迁为独立关系表，增加面向查询条件的组合索引，并按检索需求引入全文检索。地图渲染可替换为天地图、高德或腾讯内网瓦片，继续沿用 `[lng, lat]` 与 GeoJSON 围栏。

## 5 分钟内启动演示

准备 Node.js 20.19+、Docker Desktop 和网络连接。首次运行会拉取 MySQL 8.4 镜像并构建 Spring Boot API。

```bash
npm install
docker compose -p youshu-local up -d --build
npm run dev
```

打开 <http://127.0.0.1:5199>。前端 Vite 通过 `/api` 连接 `127.0.0.1:8080`，MySQL 绑定 `127.0.0.1:3307`。Compose 会在数据库健康检查通过后启动 API。

本地演示的环境变量如下。

```dotenv
APP_AUTH_DEMO_LOGIN_ENABLED=true
APP_AUTH_DEMO_PHONE=127127
APP_AUTH_DEMO_SMS_CODE=127127
APP_AUTH_DEVICE_VERIFICATION_ENABLED=true
APP_AUTH_TURNSTILE_SITE_KEY=1x00000000000000000000AA
APP_AUTH_TURNSTILE_SECRET_KEY=1x0000000000000000000000000000000AA
MYSQL_HOST_PORT=3307
MYSQL_USER=youshu
MYSQL_PASSWORD=youshu_local
MYSQL_ROOT_PASSWORD=youshu_root_local
# 地图服务商（可选，留空则地图回退到离线示意底图）
MAP_PROVIDER=tencent
TENCENT_MAP_KEY=
TENCENT_MAP_SECRET_KEY=
```

登录页预填 `127127`，点免验证码入口即可进入。也可发送本地演示短信并输入 `127127`。账号密码登录使用 Compose 内置的 Cloudflare 测试站点密钥。测试密钥只用于本机验收，部署时替换为正式服务配置，并设置 `APP_AUTH_DEMO_LOGIN_ENABLED=false`。

### 地图服务接入（当前为腾讯位置服务）

商机地图的底层能力已做成**可替换服务商架构**。当前接入的腾讯位置服务只是**演示用临时方案**，
业务页面与接口并不绑定腾讯：服务端通过 `MapProvider` 契约、前端通过 `MapBaseRenderer` 契约访问地图，
更换为政务内网 GIS、天地图、高德或自建服务时，新增实现并切换 `MAP_PROVIDER` / `VITE_MAP_PROVIDER` 即可，
调用方无需改动。替换步骤见 [腾讯位置服务接入说明](docs/tendcent-map-integration.md) 的「可替换服务商架构」。

- `MAP_PROVIDER` 选择服务端 WebService 实现，`VITE_MAP_PROVIDER` 选择前端底图渲染器，两者名称保持一致；当前均为 `tencent`。
- `TENCENT_MAP_KEY` 同时用于前端 JS API 与后端 WebService；`TENCENT_MAP_SECRET_KEY` **仅存在于后端**，用于计算请求签名，不得写入前端代码或提交到仓库。
- SecretKey 与 Key 需属于同一账号下的同一应用；WebService 调用需在控制台开启 SN 校验。
- 凭据缺失或调用失败时，地图自动回退到离线示意底图与本地园区匹配，业务流程不受影响。
- 免费额度按接口独立计算且很小，因此服务端对查询结果做 6 小时缓存，并设置每日调用预算上限；配额耗尽后由契约异常触发熔断，直到次日重置。园区真实边界按需查询（选中园区时），不做批量预取。
- 签名算法、JS API 调用契约与新增服务商步骤见 [地图接入说明](docs/tendcent-map-integration.md)。

### 五类内置政务角色测试说明

默认快捷登录入口以受限配置的「快捷登录账号」（界面显示为政务工作人员）身份进入，方便浏览全模块。人员记录提供园区专员和只读领导视角的组织样例。要验证真实角色差异，请在人员管理中新建具有登录账号的成员并从角色列表分配以下角色。设置个人测试密码后，首次密码登录须强制修改。

| 角色 | 建议测试方式 | 权限边界 |
| --- | --- | --- |
| 系统管理员 | 新建测试成员并绑定“系统管理员” | 管账号、菜单和单位系统配置，不能读取、导出或删改审计日志，不能给本人授予敏感号码明文权限 |
| 安全保密员 | 新建测试成员并绑定“安全保密员” | 维护数据范围和敏感信息授权，不能读取或导出审计日志 |
| 安全审计员 | 新建测试成员并绑定“安全审计员” | 只读查看操作日志和统计，并可导出审计台账 |
| 园区招商专员 | 使用人员管理中的园区招商专员角色，设置指定园区范围 | 查看授权园区业务，按权限推进线索和走访，不得越园区读取 |
| 只读领导视角 | 使用只读领导视角角色 | 查看获授权的全域业务和汇总，不具备业务新增、编辑、删除权限 |

演示成员记录不附带通用明文密码。这样可直接验证三员角色权限，同时避免 README 或初始化数据发放固定账号口令。系统管理员与安全审计员两个账号不应由同一人员共用。

### 演示数据恢复

仅在服务端 `APP_AUTH_DEMO_LOGIN_ENABLED=true` 且当前会话通过 `127127` 演示登录时，右上角账号菜单显示“恢复初始政务演示数据”。确认后恢复 `seed.json` 中的业务集合并写入 `op_log`。保留成员、角色、部门、系统策略和已有审计记录。演示期间发生的线索、跟进、园区业务和 AI 外呼数据会被覆盖。

### 关闭与数据卷

退出 Vite 开发进程后执行：

```bash
docker compose -p youshu-local down
```

该命令会保留 `youshu-local_youshu_mysql_data` MySQL 数据卷。首次创建 MySQL 卷时自动执行 [schema.sql](backend/sql/mysql/schema.sql) 与 [seed.sql](backend/sql/mysql/seed.sql)。手动导入时可以运行：

```bash
mysql --host 127.0.0.1 --port 3307 --user youshu --password --database=youshu < backend/sql/mysql/schema.sql
mysql --host 127.0.0.1 --port 3307 --user youshu --password --database=youshu < backend/sql/mysql/seed.sql
```

## 权限、审计与 API

权限按页面路由和具体操作进行后端校验。数据范围包含 `ALL_PARKS`、`ASSIGNED_PARKS` 和 `SELF_ONLY`。敏感联系方式列表默认掩码，明文读取经过专用授权并留审计记录。内置三员角色不可修改或删除。运行时角色权限会清除越权的审计与敏感查看节点。

操作日志与系统监控由 MySQL `op_log` 聚合。日志明细、统计与导出仅安全审计员可调用。关键 API 包括：

- `/api/auth/*`：登录、验证码、会话状态、登出与密码变更。
- `/api/records/{collection}`：按授权路由访问持久化业务集合。
- `/api/projects/{id}/sensitive-contact`、`claim`、`release`、`stage`：敏感号码与项目推进闭环。
- `/api/audit/logs`、`/api/audit/statistics`、`/api/audit/export`：安全审计员日志查询、统计和导出。
- `/api/demo/reset`：仅本地演示会话可恢复业务演示数据。
- `/api/system/interface-metrics`：系统调用量、成功率和耗时监控。
- `/api/reports/operation-brief`、`/api/visits/{id}/complete`：运行简报及走访办结。

启动后可在 <http://127.0.0.1:8080/v3/api-docs> 查看 OpenAPI JSON。业务集合以 `records(collection, id, payload)` 存储，审计记录位于专用 `op_log` 表。其余登录会话、可信设备和锁定数据表如下。

| 表 | 用途 |
| --- | --- |
| `records` | 政策、企业线索、园区、组织、角色及业务记录 |
| `seed_state` | 记录初始化集合，防止服务启动时重复覆盖演示数据 |
| `local_account`、`member_account` | 本机管理员和内部成员认证凭据 |
| `auth_session` | 服务端会话状态及强制下线 |
| `trusted_device` | 90 天受信设备令牌摘要 |
| `login_attempt` | 连续失败次数与 15 分钟锁定 |
| `op_log` | 认证、业务操作、敏感信息读取、导出与 API 请求审计 |

## 验证

### 完整 Docker 交付包

仓库提供可直接下载的 [完整 Docker 交付包](deploy/youshu-docker-package.zip)，以及可审阅的 [Docker 交付目录](deploy/docker-package/)。压缩包包含 Spring Boot 可执行 JAR、React 静态前端、Nginx 配置、MySQL 8.4 表结构与初始化数据、环境变量模板和 Docker Compose 文件。下载并解压至 `docker-package` 目录后：

```bash
cd docker-package
cp .env.example .env
# 修改 MYSQL_PASSWORD 与 MYSQL_ROOT_PASSWORD
docker compose up -d
```

入口默认为 <http://127.0.0.1:5199>，MySQL 绑定 <http://127.0.0.1:3307>，可通过 `.env` 中的 `WEB_HOST_PORT` 与 `MYSQL_HOST_PORT` 调整。MySQL 通过命名卷持久化，API 仅在 Compose 内部网络开放，由 Nginx 转发 `/api`。演示验证码配置用于本地演示，部署前应关闭免验证码演示登录并替换验证码服务密钥。交付说明见 [Docker 包 README](deploy/docker-package/README.md)。

交付包中的前端静态资源与仓库 `dist/` 保持一致。**修改前端源码后必须重新同步交付目录并重新打包**，否则压缩包会滞后于源码：

```bash
npx vite build                       # 生成最新 dist
rm -rf deploy/docker-package/frontend/site-final/assets
cp -r dist/assets deploy/docker-package/frontend/site-final/
cp dist/index.html deploy/docker-package/frontend/site-final/
```

验收命令如下：

```bash
npx tsc --noEmit
npm run build
docker compose -p youshu-test --profile test run --rm backend-test
docker compose -p youshu-test --profile test down
docker compose -p youshu-package-verify -f deploy/docker-package/compose.yaml up -d --build
docker compose -p youshu-package-verify -f deploy/docker-package/compose.yaml down -v
```

测试使用独立 MySQL 8.4 临时容器，不读写本机演示数据库卷。打包验收使用独立端口和数据库卷，验收后删除该临时卷；**验收须在压缩包解压目录中执行**，以确保压缩包本身可用，而非仅验证仓库内的交付目录。截图文件位于 `docs/screenshots/`，README 所有本地图片与文件链接均应存在。

后端测试在容器内运行，需与 compose 的测试 MySQL 同网络：

```bash
docker compose -p youshu-test --profile test up -d mysql-test
docker run --rm --network youshu-test_default \
  -v "$PWD/backend:/app" -w /app maven:3.9-eclipse-temurin-21 \
  -e TEST_MYSQL_URL='jdbc:mysql://mysql-test:3306/youshu_test?useUnicode=true&characterEncoding=utf8&serverTimezone=Asia/Shanghai&allowPublicKeyRetrieval=true' \
  -e TEST_MYSQL_USERNAME=youshu_test -e TEST_MYSQL_PASSWORD=youshu_test_password \
  mvn -DskipTests=false test
docker compose -p youshu-test --profile test down -v
```

更多会话交接信息见 [PROJECT_SESSION_SUMMARY.md](PROJECT_SESSION_SUMMARY.md)。
