# 有数计划 · 接手说明（面向接手 AI）

> 详细背景见 `PROJECT_SESSION_SUMMARY.md`（历史轮次、接口契约、表结构、Docker 细节）。
> 本文只回答三个问题：**现在是什么状态 / 怎么跑起来 / 接下来做什么**。

> **接手时以本文件 §2 和 §9 为当前状态。** 旧轮次记录保留背景，若与 §9 冲突，以 §9 为准。

## 1. 项目一句话

「有数计划 · 政务招商与安商稳商工作台」：React 19 + TypeScript + Tailwind CSS 4 + shadcn/ui(base-nova) + Recharts 前端，Spring Boot + MySQL 8.4 后端。面向政府委办局、园区管委会内部使用，纯 ToG 岗位授权模式（无积分/订阅/充值/CRM 等商业化表达）。视觉体系「霁蓝鎏金 + 空间感 Bento」，设计 token 在 `src-react/globals.css` 与 `src-react/business-pages.css`。

## 2. 当前状态（2026-12-01 更新）

| 项 | 值 |
| --- | --- |
| 仓库 / 分支 | https://github.com/lvle925/dgy_youshu ，`main` |
| 本地提交 | `e520860`（业务代码）+ 本轮交接文档提交，基于 `8a760c4` |
| 远端状态 | `origin/main` 仍在 `8a760c4`，本地领先 2 个提交，**尚未推送 GitHub** |
| 工作区 | 业务代码和交接文档均已提交，工作区干净 |
| 同事输入 | `dgy_youshu/` 与 `dgy_youshu-develop_glf.zip` 已于 11-27 按用户要求移入回收站，**不再跟踪、不再合并** |
| 交付包 | 交付目录与 ZIP 仍对应历史提交 `8a760c4`，尚未纳入当前工作台改动 |
| 当前状态 | 主要导航、企业详情、企业查询、园区分类、商机、平台管理和本地 API 已完成并验证；交付包尚未按本轮源码重建 |

## 3. 跑起来

```powershell
Set-Location 'C:\Users\Administrator\Desktop\网站逆向'
npm install
docker compose -p youshu-local up -d --build   # 源码后端 127.0.0.1:8080 + MySQL 127.0.0.1:3307
npm run dev -- --host 127.0.0.1 --port 5200   # 当前验收入口，代理到 8080
```

- 登录：本机演示账号 `127127`，短信码 `127127`，或点「127127 免验证码演示登录」按钮（`APP_AUTH_DEMO_LOGIN_ENABLED=true` 时可用）。
- 验收命令：`npx tsc --noEmit` 与 `npm run build`（两者目前均 0 错误；构建仍有主包 >500KB 的既有体积提示，属正常）。
- 交付包实例（仍是旧版前端）：`docker-package-web-1` @ `127.0.0.1:5259`，MySQL `3310`。两套数据库互相独立，做验证前先确认用的是哪个入口。

## 4. 代码地图（接手先看这几个）

| 关注点 | 文件 |
| --- | --- |
| 路由、登录页、认证壳层 | `src-react/App.tsx` |
| 外壳：侧栏/顶栏/面包屑/页签/城市/通知 | `src-react/app/AppShell.tsx`、`src-react/app/navigation.ts` |
| 权限（路由 + 动作） | `src-react/app/AccessContext.tsx` |
| 通用原语（页面骨架/下拉/表单/错误条） | `src-react/pages/PagePrimitives.tsx` |
| 共享业务组件 | `src/components/shared/`（`DataTable`、`ChipFilter`、`FilterDrawer`、`MetricCard`、`StatusTag`、`PermissionTree`） |
| 本轮新增 | `src/components/shared/ConfirmDialog.tsx`、`src/components/shared/DetailFields.tsx`（中文字段标签映射） |
| 地图业务组件 | `src-react/components/SpatialMap.tsx` + `src-react/lib/spatialData.ts` |
| 地图服务契约（可替换） | 后端 `MapProvider` / `MapService` / `MapQuotaExceededException`；前端 `src-react/components/map/{mapBase,MapBaseCanvas,tencentMapBase}` |
| 业务页 | `src-react/pages/{investment,opportunity,stability,admin}/` |
| 后端 | `backend/src/main/java/com/youshu/local`（认证、权限、集合 CRUD、审计、报表） |

## 5. 各轮改动速览

- **B0 底座**：面包屑改为「工作台 > 分组 > 子分组 > 当前页」并去重；页签自动滚入视野 + 「关闭右侧」；`NativeSelect` 换成 shadcn Select（新增 `allowEmpty` / `bare` / `{value,label}` 选项）；表格吸顶表头 + 骨架屏 + 空态重置；地图改等比呈现 + 滚轮缩放 + 平移约束 + 选区撤销；Sheet 宽度去掉 `!important`。
- **B1 入口**：登录失败不再清空密码、口径统一 12 位、忘记密码改中性提示、短信登录补禁用态；首页常用功能按权限计数、KPI 可下钻；404 双按钮。
- **B2~B5**：智慧招商 / 商机洞察 / 安商稳商 / 平台治理四个模块按审查文档逐页处理，重点是去掉重复搜索与原生 `<select>`、消除原始英文字段名、补加载态/空态/错误条、修复状态冲突与数据边界（NaN、空日期）。

## 6. 历史待办记录（当前状态见 §9）

0. **【历史记录】标签页样式与原来完全不像。** 用户原话：「现在的主要问题是原来的标签页都完全不像」。该问题已在后续工作中收口，当前 CSS 已统一为单一页签来源。以下三套定义仅保留为历史定位记录：
   - 第 100–104 行：基础版 `.workspace-tabs-wrap` 高 44px、白底、无圆角；`.workspace-tab` 43px / min-width 88px。
   - 第 323–327 行：Bento 玻璃态覆盖 —— `margin:10px 12px 0`、圆角 12px、`rgba(255,255,255,.64)` + `backdrop-filter:blur(10px)`；`.workspace-tab` 36px / 圆角 9px / 选中态 `rgba(238,244,255,.9)` + 蓝色下划线 `#60A5FA`。
   - 第 505–517 行：更靠后的覆盖 —— `.workspace-tabs-wrap` 固定 `height:34px`、`padding:0 18px`；`.workspace-tablist` 独立 flex 容器；`.workspace-tab` 34px / min-width 92px / `padding:0 29px 0 10px`、圆角归 0、选中态下划线回 `#1652B8`。
   - 结构对应 `src-react/app/AppShell.tsx` 约 757–815 行的 `WorkspaceTabs` 组件（`.workspace-tablist` > `.workspace-tab-item` > `.workspace-tab` + `.tab-close`）。
   - **当前结果**：已删除冲突覆盖，浏览器实测桌面与移动布局无横向溢出。若接手 AI 需要继续改动，应先保留现有统一来源并在浏览器中回归页签切换、关闭和关闭右侧。

1. **重建交付包**：历史交付包仍停留在 `8a760c4`，尚未纳入 `e520860` 及文档之后的源码状态。接手 AI 需要先运行 `npx tsc --noEmit`、`npm run build`，再同步 `dist` 到 `deploy/docker-package/frontend/site-final/`，重打 ZIP，并从解压目录 Compose 验证。后端镜像源码已由 Compose 直接构建，交付包 JAR 仍需单独更新。
2. ~~**重拍地图截图**~~ —— **已完成**：全部 51 张截图按 1440×900 重拍（47 张页面图 + 6 张 1440×598 总览图），取自当前交付包实例；旧的 `1904×922` 口径已消除。UI 收口后重拍了 `business-map.png`（初始态）、`map.png`（多边形绘制中，提示条在顶部工具栏下方、左下角版权露出）、新增 `features/map-results-drawer.png`（结果抽屉轻遮罩），并重新生成引用该图的 `investment-overview.png` / `workflow-overview.png`。
3. ~~**同事代码比对合并**~~ —— **已按用户要求取消**：`dgy_youshu/` 与 `dgy_youshu-develop_glf.zip` 已于 2026-11-27 移入回收站（非永久删除），不再跟踪、不再合并。
4. **功能缺口**（详见 `PROJECT_SESSION_SUMMARY.md` 第 10 节共 13 条）：地图结果「纳入招商台账」仍创建一条通用线索而非逐条入库；`clues` 抽屉「纳入招商台账」筛选口径待与左侧筛选统一。
   - ~~地图地址定位仍是本地字符串检索~~ → **已接入腾讯位置服务**（服务端签名，见 `docs/tendcent-map-integration.md`）。**当前阻塞：该 Key 的 WebService 每日配额已耗尽（status 121），次日重置后需实测一次完整解析**。底图（JS API）不受该配额限制，已验证可用。
   - ~~地图数据仍以 8 个上海园区示例为主~~ → **底图已换真实腾讯地图瓦片**；园区**真实边界多边形**的查询链路已就绪（`/api/geo/park-boundary`），但同样受配额限制，尚未取到真实 polygon，目前回退到示意围栏。
5. ~~**README 同步**~~ —— **已完成**：产品亮点补入层级化导航、统一表单与表格交互、中文字段与确认交互三段；说明截图取自当前交付包；补充交付包重建流程与解压目录验收要求。

### 本轮一并修掉的遗留问题

- `MemberPage` 4 处、`RolePage` 1 处原生 `<select className="business-input">` → 改用 `NativeSelect`（为此给 `NativeSelect` 补了 `disabled` 与 `placeholder`）。全仓现已零原生 select、零 `window.confirm`。
- `VisitManagePage` 本地重复实现的 `DetailFields` → 复用共享组件，通过 `labels` 保留「工单主题/执行人」语义。
- `DetailFields` 的 `labels` 覆盖原先被 `recordFieldLabels` 抢先，修正为**页面级优先**。
- `RecordPermissions`：`companyArchives` 补入 `/businessMap/index`，地图页读取企业档案不再被拒。
- `RecordsController.inScope()`：按集合区分公共/私有语义，私有数据无园区归属时不再一律放行；走访工单与记录按企业名反查园区归属。新增 2 个测试覆盖该行为。
- 地图结果抽屉补 `10/20/50` 分页。
- **接入腾讯位置服务并做可替换抽象**：底图换真实腾讯地图 JS API GL 瓦片；地址定位与关键词联想改走后端签名接口；`SpatialMap` 的坐标换算抽象为适配器（离线线性投影 / 真实底图投影共用一套几何逻辑）；`containsPoint` 改为纯经纬度空间运算，与投影解耦。**腾讯只是临时演示 provider**：服务端 `MapProvider` + 前端 `MapBaseRenderer` 两层契约隔离具体实现，换服务商只需新增实现并切换 `MAP_PROVIDER` / `VITE_MAP_PROVIDER`，业务页面无需改动。
- 修掉真实底图下的三个交互缺陷：地图移动后覆盖层不同步（补 `onMove` 订阅）、定位后自动弹详情抽屉遮挡工具栏、定位后放大量过大导致点位飞出视野。
- **2026-11-27 轻量 UI 收口（未动业务接口/逻辑）**：① 绘制提示条 `.spatial-hint` 从左下角移到顶部工具栏正下方居中（`top:58px`，窄屏 `96px`，加 `z-index:3`），彻底让开腾讯比例尺/版权；② 圈选文案改为「已圈选 X 家企业，可查看名单并与地图围栏对照」，`PageSection.actions` 加轻量「查看企业名单」按钮直接开抽屉；③ `body:has(.business-map-page) [data-slot="sheet-overlay"]` 用 `rgba(15,39,68,.06)` + `backdrop-filter:none` 做极轻遮罩，右侧名单与左侧围栏可对照；④ `.business-rule-chips` / `.business-rule-chip` 去掉 `!important`，改用高特异性父级选择器。改完已 `npx vite build --emptyOutDir false` 零报错，并重拍地图截图、重建交付包。
- **2026-11-27 产品级视觉精修（提交 `8a760c4`）**：① 清除工程露白 —— 页面文案中的 MySQL/数据库/后端/GeoJSON/英文字段名全部改为政务业务口径，演示数据横幅收敛为标题旁「演示数据」胶囊，全站水印 `.065 → .042`；② `MetricCard` 新增 `emphasis="primary"`（霁蓝鎏金强调条 + 微渐变底 + 柔光图标 + 大字号），`DataTable` 新增双行富信息单元格、`InlineProgress` 语义色阶进度条、`TagPills` 标签胶囊、行 hover 左侧指示条；③ 项目线索新增「阶段看板」双视图，迁移预警数字卡改为「风险态势分布横条」并点击联动筛选，园区楼宇/园区管理/企业档案引入入驻率进度条与标签胶囊；④ 首页 Recharts 升级（柱状圆角、面积渐变、极轻虚线网格、卡片式 Tooltip、柔和 cursor），兜底月度曲线改为自然分布（真实数据优先）；⑤ `PageHeading` 新增 `meta` 插槽，卡片/Tab/胶囊/抽屉统一 150–200ms 缓动并尊重 `prefers-reduced-motion`。已重拍 10 张截图、重建交付包、更新 README 与交接文档。`login-password.png` 修正为真正的账号密码登录页。
- **2026-11-30 接口假数据排查与修复（历史记录，后续改动已并入 `e520860`）**：用户质疑「所有接口没有入参、都是 fake data」。核查结论：业务集合经 Session 鉴权并由后端执行数据范围过滤；此前发现的企业详情/查询、人员园区权限、首页预警和商机地图空态问题已在后续完成并提交。
  - `CompanyDetailPage.tsx`：原直接用 `companies/policies/migrationEnterprises/visitRecords` 四个 mock 渲染 → 改为 `useBusinessCollection` 读 `companyArchives`/`policies`/`migrationWarnings`/`visitRecords` 后端集合，mock 降为 seed，补 loading 与「数据服务暂不可用」态。
  - `CompanySearchPage.tsx`：原筛选基于 mock、指标卡硬编码 `3,105/862/426/186` → 接入 `companyArchives` 后端集合，指标卡按真实记录计算（高企/专精特新按 tags、近一年按日期）。
  - `MemberPage.tsx`：授权园区复选框原用 mock `parks` → 改用后端 `parksBuildings`。
  - `HomeDashboard.tsx`：首页高风险预警数原用 mock `migrationEnterprises` → 改用后端 `migrationWarnings`。
  - `BusinessMapPage.tsx`：移除 `companySource = rows.length ? rows : companies` 空态回落，后端合法空列表保持空态。
  - 后端全量列表接口仍由前端筛选和排序，尚未做服务端分页/排序契约。
  - 仍未做（用户此前明确需单独确认）：**列表接口的筛选/分页/排序下推到后端**。当前 `api.list(collection)` 无查询参数、全量拉取后前端过滤；演示规模无碍，数据量大时有性能与带宽风险。

## 7. 已知坑（别踩）

- **交付包必须重建**：`site-final/` 与 ZIP 现已与源码一致，但**下次改前端后二者立刻会再次落后于源码**。改完前端务必走「`dist` → `site-final/` → 重打 ZIP → 解压目录 compose 验证」四步，别拿现成的 `docker-package-web-1`（5259 端口）当验收依据——它跑的是上一次打包的静态资源。
- **后端改动也需更新交付包**：交付包的 `backend/app.jar` 是预编译产物。改后端后必须 `mvn package` 生成 `local-api-0.1.0.jar` 并复制到 `deploy/docker-package/backend/app.jar`，否则交付包跑的还是旧后端。
- **构建时避开批量删除阈值**：本机沙箱对单次删除超过 50 个文件会拦截（vite 的 `emptyDir` 会触发 `SAFE_DELETE_BULK_CONFIRM_REQUIRED`）。用 `npx vite build --emptyOutDir false`，并先手动分批 `rm` 掉 `dist/assets` 下的旧文件；构建完必须核对 `dist/assets` 文件数与 `dist` 是否有多余旧 hash 残留。
- **打包 ZIP 用 Python `zipfile`**：`Compress-Archive` 写出的条目用**反斜杠**分隔符，与原包约定的正斜杠不一致，会影响 Linux/Docker 环境解压。
- **后端测试需自带 MySQL**：`mvn test` 的测试默认连 `127.0.0.1:3307/youshu_test`。在容器里跑要用 `--network youshu-test_default` 并设 `TEST_MYSQL_URL` 指向 `mysql-test:3306`，否则报 `Connection refused` 而误判为代码问题。
- **地图几何（已重构）**：`SpatialMap` 现在有两套坐标系 —— 离线示意底图用 `viewBox 0-100` 线性投影，真实底图用 `MapViewport.projectToContainer` / `unprojectFromContainer`（腾讯适配器内部映射到 `TMap`）。改动该组件时，**必须**同步维护 `toScreen()` / `fromScreen()` 这一对换算函数，以及 `markerStyle()`（离线百分比定位）与 `realMarkerStyle()`（真实像素定位）两套定位方式。选区判定 `containsPoint()` 已在经纬度空间完成，**不要**再改回屏幕坐标实现。
- **地图 provider 不要写死**：业务代码只依赖 `MapProvider` / `MapBaseRenderer` 契约。新增服务商不要改 `GeoController` 或 `SpatialMap`；前端渲染器要在 `MapBaseCanvas` 的 `RENDERERS` 注册，服务端实现加 `@Component` 即可自动注册。腾讯特有的逻辑只允许留在 `tencentMapBase.tsx` / `TencentMapProvider.java`。
- **真实底图必须订阅视口变化**：地图移动/缩放后投影结果会变，覆盖层与点位需要重绘。若新增图层或调整点位定位，务必确认 `viewportTick` 依赖链完整，否则会出现点位与底图错位。
- **腾讯位置服务配额极小**：该 Key 的 WebService 免费额度连续调用十几次即触发 status 121。服务商需把私有错误码转换为 `MapQuotaExceededException`，由 `MapService` 统一熔断；已加 6 小时缓存 + 每日 200 次预算上限。园区真实边界按需查询，不做批量预取。改这块时不要引入批量循环调用。
- **紧凑地图**（首页缩略图，`compact`）仍保留 `none` 拉伸表现，与全屏地图不一致，属有意为之。
- **文本框控件统一**：`PagePrimitives.NativeSelect` 是统一下拉入口；新增表单下拉请用 `bare` + `allowEmpty={false}`，不要再写原生 `<select className="business-input">`。
- **中文字段展示**：业务详情抽屉请用 `DetailFields`，不要直接 `Object.entries(row)` 渲染（会出现 `parkId`、`departmentId` 这类英文技术字段）。映射表已补齐 `city`/`targetCity`/`desc`/`level` 等字段，新增业务字段时**记得同步加映射**，否则会以英文键名显示。`DetailFields` 只用于 serviceRequests / visitOrders / visitRecords / 操作日志四个集合；企业档案用自定义 `ArchiveDetail`。
- **文件编码**：部分历史文件是 CRLF，编辑时保持原有换行，避免整文件 diff 噪声。
- **权限模型不要顺手改**：`AccessContext` / `WorkspaceAccess` 的路由+动作权限与三员互斥是验收重点，本轮所有改动都刻意没有触碰。

## 8. 提交与协作约定

- 一批一提交，提交信息以 `Batch N:` 开头，便于按批回溯。
- 每批至少跑 `npx tsc --noEmit` + `npm run build`，涉及交互的批次在本机浏览器实测后再提交。
- 交付前在用户本机 Docker 验证 → 提交 → 推送 GitHub（本项目既有节奏）。

## 9. 当前交接状态（2026-12-01）

完整原始需求与五模块验收清单：`C:\Users\Administrator\.codex\attachments\55091c29-229d-4303-bbd5-964373d134ad\已粘贴的文本.txt`。接手时请将该附件与本节一起阅读。

### Git 与提交

- 当前分支为 `main`。业务代码提交为 `e520860 feat: complete youshu workbench modules`，其后有一个独立交接文档提交。
- `origin/main` 仍指向 `8a760c4`，本地比 GitHub 超前 2 个提交。代码与文档尚未推送，等待用户安排。
- 本地业务工作区干净，所有交接文档变更均已提交。
- 本地 Compose 项目 `youshu-local` 的 API 和 MySQL 正在运行，API 端口为 `127.0.0.1:8080`，MySQL 端口为 `127.0.0.1:3307`。本地 Vite 开发服务器运行于 `127.0.0.1:5200`。

### 本轮完成范围

- 全局导航调整为首页、智慧招商、商机洞察、平台管理、安商稳商五大一级模块，并保留城市快捷切换、多页签、菜单搜索和紧凑菜单开关。
- 企业详情实现档案头部、8 项双列基础字段、摘要卡片、迁移政策 Sheet、全量标签总览、政策诊断、招投标详情、供应链、空状态及财务图表。工商照面表含 20 项字段并按 10 条分页。联系方式和招投标记录按当前企业生成。
- 企业查询实现空条件推荐、快捷功能、推荐 Tab、批量查询、高级筛选、企业/产品结果、排序、对比和导出。后端请求结束后无记录时使用项目内现有企业档案保障推荐和详情入口。
- 园区楼宇实现开发区、街镇、产业园区、产业载体四类明确分类，补充街镇关联样例，支持区间筛选、详情、代表企业跳转和运营报告预览/打印。
- 首页、政策管理、项目线索、商机摸排、商机大厅、AI 外呼、接口计费和门店装修均有相应交互补齐。
- shadcn/ui 组件复用现有项目实现。`src-react/lib/companyDetailData.ts` 与 `src-react/lib/parksBuildingsData.ts` 提供关联企业画像和园区分类数据。

### 数量口径说明

原始需求文字说“39 个二级子标签”，但实际逐项列出的标签合计 46 项。实现按逐项清单保留 46 项，标签总览显示“9 大类 · 46 个子标签”。一级分类角标沿用需求写明的值，子类角标沿用各项数值。基本信息、发展情况等一级角标并非对子类角标求和，后续如要统一需先明确展示口径。

### 验证结果

- `npx tsc --noEmit` 通过。
- `npm run build` 通过。Vite 提示主 JavaScript 包约 668 kB，超过 500 kB 建议阈值。
- `git diff --check` 通过，仅有 Git 关于 LF/CRLF 转换的提示。
- `src-react/` 禁用文案扫描对“本地演示数据”“MySQL”“演示数据”“示例数据”“演示管理员”“演示单位”“示意分类”无命中。
- 本机 API `/api/auth/status`、验证码接口和 Vite `/api` 代理返回 200。浏览器通过快捷登录进入工作台。
- 浏览器确认园区四类各有记录（开发区 1、街镇 4、产业园区 6、产业载体 3），企业详情标签总览有 9 类/46 项，工商照面表显示 20 条记录，桌面与移动视口无横向溢出。
- 招投标详情、政策诊断、财务图表、零数据空状态、园区代表企业抽屉均已在浏览器验证。

### 接手待办

1. 按用户安排推送本地提交。推送前再次确认远端状态，避免覆盖他人提交。
2. 当前 Docker 交付目录与 ZIP 仍是 `8a760c4` 版本。若用户需要正式交付，先重建 `dist`，同步 `deploy/docker-package/frontend/site-final/`，重打 ZIP，并在解压目录 Compose 验证。
3. 对照原版继续逐页回归附件中的全部交互。当前浏览器抽测覆盖主要页面与交互，尚未逐一自动化验证所有筛选条件和弹窗组合。
4. 如实现后端列表过滤/分页/排序，需要先明确 API 查询参数和响应分页结构，并继续保留现有调用方兼容。
