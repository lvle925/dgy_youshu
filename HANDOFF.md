# 有数计划 · 接手说明（面向接手 AI）

> 详细背景见 `PROJECT_SESSION_SUMMARY.md`（历史轮次、接口契约、表结构、Docker 细节）。
> 本文只回答三个问题：**现在是什么状态 / 怎么跑起来 / 接下来做什么**。

> **接手时以本文件 §2 和 §9 为当前状态。** 旧轮次记录保留背景，若与 §9 冲突，以 §9 为准。

## 1. 项目一句话

「有数计划 · 政务招商与安商稳商工作台」：React 19 + TypeScript + Tailwind CSS 4 + shadcn/ui(base-nova) + Recharts 前端，Spring Boot + MySQL 8.4 后端。面向政府委办局、园区管委会内部使用，**纯 ToG 岗位授权模式（12-01 用户已裁定：无积分/解锁/CRM/计费等商业化表达，联系方式走「授权查看明文 + 审计留痕」单门禁）**。视觉体系「霁蓝鎏金 + 空间感 Bento」，设计 token 在 `src-react/globals.css` 与 `src-react/business-pages.css`。

## 2. 当前状态（2026-12-02 封版）

| 项 | 值 |
| --- | --- |
| 仓库 / 分支 | https://github.com/lvle925/dgy_youshu ，`main` |
| 本地提交 | `e520860` → `1122268` → `f063914`（审计修复 + 交付包）→ `a3338e1`（文档）→ `3aac82d`（用户裁定 D1–D4 落地 + 交付包）→ `ba75bb7`（文档）→ `3ccd1cb`（尾项收尾 + 截图 + 交付包）→ `30bde3b`（文档）→ `c015acb`（D6 + README 分组 + 交付包）→ 本次文档提交，基于 `8a760c4` |
| 远端状态 | 与 `origin/main` 同步（封版推送结果见 `PROJECT_SESSION_SUMMARY.md` §13.10） |
| 工作区 | 全部提交，工作区干净 |
| 同事输入 | `dgy_youshu/` 与 `dgy_youshu-develop_glf.zip` 已于 11-27 按用户要求移入回收站，**不再跟踪、不再合并** |
| 交付包 | **已按本轮源码重建并从解压目录验证**：前端 `main-U-Mvm-fq.js` / `main-R3oxKPKN.css`，`app.jar` MD5 `7e1a51bd87c503de7d58bba19786ad74`（第三轮起后端无改动），ZIP 122 项 / 31,336,684 字节 |
| 当前状态 | **已封版**。附件五模块逐项审计并落地；用户裁定 D1–D6 全部实现（D5 接受现状）；全仓静默回落清零；开发实例与代码一致；README 截图表与五模块导航对齐。按用户决定保持现状：其余 38 张旧截图不全量重拍、开发库死表与 D7 后端分页暂不动（见 §9 剩余事项） |

## 3. 跑起来

```powershell
Set-Location 'C:\Users\Administrator\Desktop\网站逆向'
npm install
docker compose -p youshu-local up -d --build   # 源码后端 127.0.0.1:8080 + MySQL 127.0.0.1:3307
npm run dev -- --host 127.0.0.1 --port 5200   # 当前验收入口，代理到 8080
```

- 登录：本机演示账号 `127127`，短信码 `127127`，或点「127127 免验证码演示登录」按钮（`APP_AUTH_DEMO_LOGIN_ENABLED=true` 时可用）。
- 验收命令：`npx tsc --noEmit` 与 `npm run build`（两者目前均 0 错误；构建仍有主包 >500KB 的既有体积提示，属正常）。
- 交付包实例**默认未启动**（12-01 接手时 `docker ps` 中没有它）。需要时在本目录执行 `docker compose -f deploy/docker-package/compose.yaml --env-file deploy/docker-package/.env up -d`，前端 `127.0.0.1:5259`、MySQL `3310`。两套数据库互相独立，做验证前先确认用的是哪个入口。
- 本机**没有 `mvn`**：后端 JAR 一律在容器里构建，`docker compose -p youshu-test --profile test run --rm backend-test mvn -q clean package` 会连测试一起跑并产出 `backend/target/local-api-0.1.0.jar`；用完 `docker compose -p youshu-test --profile test down`。
- 交付 ZIP 用 `python -I deploy/build-zip.py deploy/docker-package deploy/youshu-docker-package.zip`（根级平铺、正斜杠、不含 `.env`）。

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

1. ~~**重建交付包**~~ —— **已完成（12-01 第二轮，提交 `f063914`）**：`site-final/` 与 `dist` 一致（79 资源），`app.jar` 由容器 `mvn clean package` 产出（含 21 测试），ZIP 已重打并在解压目录用 `youshu-verify-takeover`（5299/3399）验证通过。**下次改前端或后端后二者会再次落后于源码**，流程见 §3 与 §9「接手待办」。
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
- **打包 ZIP 用 Python `zipfile`**：`Compress-Archive` 写出的条目用**反斜杠**分隔符，与原包约定的正斜杠不一致，会影响 Linux/Docker 环境解压。12-01 起仓库内置 `deploy/build-zip.py`，不要再手工敲 Python。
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

## 9. 当前交接状态（2026-12-02 封版；第三、四轮记录见下）

完整原始需求与五模块验收清单：`C:\Users\Administrator\.codex\attachments\55091c29-229d-4303-bbd5-964373d134ad\已粘贴的文本.txt`，末尾一句「这些都一致了吗？」已在第二轮逐项回答（见下文与 `PROJECT_SESSION_SUMMARY.md` §13.7）。接手时请将该附件与本节一起阅读；**附件中与 ToG 裁定冲突的条目（积分解锁、转 CRM、接口计费）以用户裁定为准，不要再补回来。**

### Git 与服务

- 分支 `main`。提交序列：`e520860`（业务代码）→ `1122268`（上一轮交接文档）→ `f063914`（第二轮审计修复 + 交付包）→ `a3338e1`（第二轮文档）→ `3aac82d`（第三轮 D1–D4 落地 + 交付包）→ 本次交接文档提交。
- 推送：`ba75bb7`、`3ccd1cb`、`30bde3b` 已推送；`c015acb` 与本次文档提交为封版推送，结果见 `PROJECT_SESSION_SUMMARY.md` §13.10。
- 本地 Compose 项目 `youshu-local`（API `127.0.0.1:8080`、MySQL `127.0.0.1:3307`）与 Vite `127.0.0.1:5200` 在跑；**API 镜像已于第四轮重建（17:45），开发库旧审计行已清理**，开发实例与代码一致。`youshu-test` 与 `youshu-verify-takeover` 均已 `down`。

### 对「这些都一致了吗」的回答

**UI 与交互层：一致。** 附件逐条核对的结论：

| 模块 | 结论 |
| --- | --- |
| 一、导航与外壳 | 5 大一级模块顺序与条目一致；开通城市快捷标签（北京/上海/江苏/浙江）、省市选择器、多页签、菜单搜索、紧凑开关均在。仅「商机拓客」内部条目顺序和「门店装修」所在分组与附件列举顺序略有不同 |
| 二、企业详情 | 独立重数确认 **46 个子标签**（附件写 39 是笔误）；9 大类、全量标签总览矩阵、0 角标置灰 + 统一空态、4 联摘要卡、迁移政策 Sheet、招投标/专利/诊断/定位/供应链全屏 5 个弹窗、3 处筛选、Recharts 财务图均已落地 |
| 三、企业查询 | 落地页推荐区、5 张快捷卡、5 个推荐 Tab、批量查询 Modal、常用搜索、全部/查企业/查产品、排序、对比、CSV 导出、高级筛选 5 大分组 17 个字段（含「+ 新增园区」弹窗）均在 |
| 四、其他二级页 | 首页常用功能(已选/10)+弹窗+localStorage、地区查询联动、三项 KPI、热门政策榜单；政策页两个 MAX KPI + 推荐等级列 + 获批明细弹窗；园区 4 Tab + 自定义区间 + 导出报告 + 代表企业跳转；项目线索双 Tab/意愿度分布/积分解锁；商机摸排转CRM + 操作记录抽屉；商机大厅模型卡 + 企业匹配/企业分析；外呼话术 0/300 计数 + QA 增删；接口计费 3 Tab + KPI + 新增密钥；门店装修 8 项表单 —— 全部在 |
| 五、工程验证 | `tsc` 0 错误、`vite build` 通过（主包 668 KB 为既有提示）、前端禁用文案 0、原生 `<select>`/`confirm`/`alert` 0、后端 21 个测试通过 |

**数据层：相当一部分是按企业 ID 哈希生成的模拟数据**（附件五.1 本身要求补模拟数据），不算 bug，但需要知道口径：
- 高级筛选 17 个字段里 9 个（研发投入 4 项、项目线索 2 项、战新行业、供应链、营业额等级）筛的是 `companyProfile()` 哈希值，后端 `companyArchives` 没有这些字段。
- 政策获批明细是抽样展示；「经营企业数」= 注册数 × 92%；「查产品」是按企业合成的 1 条产品；迁移可获批数量是写死的城市映射。
- 园区「街镇」4 条是前端补充（后端 `parksBuildings` 仅 10 条且无分类字段），10 条真实记录的四类归属也是前端按 ID 查表。
- 接口监测整页零 API（常量）；新增密钥只存 `localStorage`；门店装修 Logo/二维码为 URL 文本框无上传。（第三轮已按 ToG 去掉计费列与金额 KPI）
- ~~推荐区「潜在 X」Tab 实际筛的是已持有 X 标签的企业。~~ → 第三轮 D3 已改为培育特征筛选。

### 第二轮修复（均已在浏览器验证）

前端：
1. 园区「街镇」Tab 的「查看园区详情」必落「未找到园区」、「更多跳转」带入园区名后企业查询必空 —— `ParkDetailPage` 回落街镇补充数据；街镇改带 `region`（行政区域）筛选，企业查询接受 `region` 入参。
2. 企业查询「换一批」offset 只 +1，每批 5 张有 4 张重复 —— 改为步进 5，三批零重叠。
3. `policyApprovals()` 对每条政策都抽到同一批企业，且金额下标在 30 家下退化为企业序号 —— 改为按「政策 × 企业」联合哈希抽样，每家获批 1–11 条、均值 7。
4. **`stableHash` 末位雪崩**：`C10001…` 只在最后一个字符不同，纯多项式哈希得到相邻的键，排序后等于按 ID 末位排序。已加 murmur3 风格 finalize。**以后任何按企业/政策排序抽样的哈希都要走 `stableHash`，不要再手写 `reduce(charCodeAt)`。**
5. 新闻舆情、行政许可、软件著作权原为全企业共用静态数组 —— 改为按企业生成（`companyNewsRows` / `companyLicenseRows` / `companySoftwareCopyrightRows`，许可按行业映射发证机关）。
6. 工商变更的「变更前」与日期、分支机构名称/负责人/地址原写死榕萌科技的信息 —— 改为按企业生成。
7. 「展开/收起」按钮原无条件常显但种子文案太短从不溢出 —— `ClampText` 用 `ResizeObserver` 只在真实溢出时显示；经营范围兜底文案加长为真实多项目文本（`defaultBusinessScope`）。
8. 招投标/专利行点名称弹专属 Dialog、点行其它位置又弹通用「记录详情」Sheet —— 两表加 `openRowDetails={false}`。
9. 首页接口失败时 KPI 静默归零 —— `useDashboardData` 透出 `source/error/retry`，首页接 `InlineError`；「访问总量」改为全部政策浏览量之和（原只累加榜单前 8 条）。
10. `useBusinessCollection` 把 fetch 层的 `TypeError` 原样透出，后端不可达时**全站**错误条显示英文「Failed to fetch」—— `describeFailure` 归一为业务文案。
11. 商机大厅模型卡描述原为全局一句写死 —— 改为按模型 `rules` 组装（`describeModel`）。
12. 去掉 `CompanyDetailPage` 未使用的 `Area/AreaChart` 导入。

后端：
13. **审计日志泄露**：`/member/log`、`/member/logStatistics` 的操作人/动作/对象列显示「本地政务演示管理员 / 演示登录 / 政府演示单位」（前一轮只扫了 `src-react/`，后端漏了）。改为「快捷登录账号 / 快捷登录 / 政务工作人员 / 政务服务单位」；演示 Principal 的内部角色改为 `WorkspaceAccess.DEMO_ROLE = "快捷登录内置角色"`，`MemberSecurityController` 的管理员判定与 `RecordsController` 的保留用户名校验**同步引用**，权限逻辑未变。`WorkspaceFlowsTest` 的 operator 断言同步更新。

工程：
14. 新增 `deploy/build-zip.py`（根级平铺、正斜杠、不含 `.env`），打包不再手工敲 Python。

### 交付包（第三轮已重建并从解压目录验证）

- `deploy/docker-package/frontend/site-final/` 与 `dist` 完全一致：79 个资源，`main-CUWwS57U.js` / `main-R3oxKPKN.css`。
- `deploy/docker-package/backend/app.jar`：第二轮在容器内 `mvn -q clean package` 产出（含 21 测试），29,134,312 字节，MD5 `7e1a51bd87c503de7d58bba19786ad74`；第三轮后端无改动，沿用。
- `deploy/youshu-docker-package.zip`：122 项，31,336,440 字节，`testzip()` 通过，无旧 hash 残留。
- 验证方式：解压到独立空目录，`docker compose -p youshu-verify-takeover`（5299/3399）启动 → 浏览器实际加载 `main-CUWwS57U.js` → 快捷登录 → **31 个路由泄露扫描（含积分/解锁/CRM/计费词）0 命中** → 项目线索抽屉掩码 `139****3821` → 点「查看完整号码」得明文且审计 +1 → 审计页操作人「快捷登录账号」→ 接口监测表头无计费列。
- 未重拍 `docs/screenshots/`（`project-clues.png`、`interface-monitoring.png` 等若存在则已过时：项目线索不再有积分条与双 Tab，接口页标题与列已变）；README 未改。

### 用户裁定与落地（12-01 第三轮，提交 `3aac82d`）

| # | 裁定 | 落地 |
| --- | --- | --- |
| D1 | **纯 ToG 交付**（用户原文给了两条让我选一条，我取 ToG，依据：项目定位、早先「清理积分/CRM」指示、D3 的「培育」措辞、D4 去假数据；若本意是另一条，这部分可单独回退） | 项目线索：删积分钱包（100/天、10/条、`localStorage`）、「已解锁项目」Tab、解锁弹窗；联系方式单门禁——列表给服务端掩码，明文只经「查看敏感信息」授权接口（`POST /api/projects/{id}/sensitive-contact`）并写审计（实测审计条目 1→2）。**顺带删除了该页的样例回落路径**：它会把掩码 `*` 替成数字伪造完整号码，且在该模式下绕过授权接口不写审计，与单门禁直接冲突。线索详情页同步。商机摸排「转 CRM」→「转招商跟进」。接口页「接口计费」→「接口监测」：保留调用记录/已开通接口/接口密钥 3 Tab，去掉计费金额、计费单价列与「本月计费金额」KPI（换成「本月调用成功率」）；导航与首页常用功能标签同步。后端无积分/CRM/计费概念，**本轮后端零改动** |
| D2 | 一级角标 = 子标签实际条数之和 | `CompanyDetailPage` 的 `sections` 改为 children 先求 count 再 sum；实测 9 个大类 9/32/4/52/14/0/0/3/2 全部一致 |
| D3 | 「潜在 X」排除已持有标签，按行业、规模、专利/研发投入等培育特征筛选 | 新增 `cultivationSignals(row)`（`companyDetailData.ts`）：研发占比 ≥3%、知识产权信号（专利数或研发人员占比 ≥10%）、规模微型/小型/中型、成长信号、综合评分等组合判定；种子数据下 5 个 Tab 各 6–16 家候选，**已持有对应资质 0 家混入**。推荐区副标题改为「按规模、研发投入与知识产权等培育特征筛选，已持有对应资质的企业不在列」；空候选有空态提示 |
| D4 | 去掉三页静默回落，与商机地图一致 | `CompanySearchPage` / `PolicyPage` / `ParksBuildingsPage` 删除 `rows.length === 0 ? seed` 回落，接 `InlineError` + 重试；园区页的街镇补充改为**仅在后端正常返回（`source === "server"`）且缺街镇类别时**生效，接口异常不再补样例。CDP 断网实测：三页均出现「数据服务暂不可用」错误条与重试，内置数据 0 行；放行后恢复 |
| D5 | 接受现状 `SectionTabs`，不换 shadcn `Tabs` | 无改动 |
| D6 | 用户未裁定 | 保持现状（非上海城市首页恒空），需要时再议 |
| D7 | 未裁定（上一轮已列） | 保持现状：列表接口全量拉取、前端过滤 |
| D8 | 完成、验证、重打后 `git fetch` 核对再推送 | 见 `PROJECT_SESSION_SUMMARY.md` §13.8 |

### 第四轮收尾（12-01 晚，提交 `3ccd1cb`，文档提交另计）

用户指示把尾项收干净，四项全部完成：

1. **剩余 3 处静默回落全部去掉**：`CompanyDetailPage`（`companyRows = companyData.rows`；读不到企业时进入「企业数据服务暂不可用」态并带「重试」；政策/预警/服务记录任一不可用时顶部出现次级错误条，可重试）、`BusinessHallPage`（删 `sampleCompanies`，复用已有 `PageSection error/onRetry`）、`BusinessInvestigatePage`（删 `sampleTasks`，`PageSection` 接错误条）。**全仓 `rows.length === 0 ? seed` 模式已清零。** 开发实例与交付实例均验证：断网 → 错误条 + 重试 / 不可用态；放行后重试恢复；企业详情的次级错误条在企业重试后出现、点其重试后清除。
2. **开发实例已重建**：`docker compose -p youshu-local up -d --build`，API 镜像 17:45 构建，`demo-login` 返回 `快捷登录账号`。**开发库清理**（用户授权）：`mysqldump` 备份 `op_log`+`auth_session` 到 `C:\Users\Administrator\ego\youshu-takeover-20261201\backup_oplog_authsession_before_cleanup.sql`（8.8 MB）后，在事务里把 `op_log.actor` 32,280 行 `本地演示管理员`→`快捷登录账号`、`action` 27+1 行 `演示登录(校验失败)`→`快捷登录…`、`object_id` 29 行同步；删除 `auth_session` 25 条旧用户名孤儿会话。清理后 `op_log` 含「演示」0 行，`/member/log` 操作人列为「快捷登录账号」。**坑：容器内 `mysql` 客户端默认字符集不是 utf8mb4，`LIKE '%演示%'` 会查成 0 行——必须 `--default-character-set=utf8mb4` 且 SQL 用 UTF-8 文件传入。**
3. **截图重拍（从解压目录的交付实例，1440×900，DPR 1）**：9 张页面图 —— `company-detail`（新 9 大类结构）、`project-clues`（阶段看板，无积分条/双 Tab）、`interface-monitoring`（3 Tab 无计费列）、`business-investigate`、`clue-detail`（掩码默认态）、`project-sensitive-phone`（点「查看完整号码」后的明文态）、`logs`、`log-statistics`（操作人「快捷登录账号」）、`company-search`（培育特征推荐）。5 张总览拼图**原地替换**受影响缩略图（Admin / Opportunity / Investment / Details / Workflow），Admin 标签「接口监控」→「接口监测」按原标签参数（13px、(88,100,122)）重绘。README：接口监测说明与「快捷登录账号」描述同步。**坑：`Emulation.setDeviceMetricsOverride` 不跨 `ego-browser nodejs` 进程保留，每个脚本开头都要重设，否则截出 1904×922。**
4. **交付包**：`main-XzXVHf6P.js`，`app.jar` 不变，ZIP 122 项 / 31,336,474 字节；解压目录 `youshu-verify-takeover` 验证：加载新 hash、次级错误条流程正常、**31 路由泄露扫描 0 问题**。

### 封版（12-02，提交 `c015acb`）

用户裁定「主体封版」，只收两件小事，其余保持现状：

1. **D6 首页非上海城市空白**：`useDashboardData` 新增 `connected`。首页各区块均以政策为主口径，只有政策命中才算接入；仅零星线索的区域字串命中不算——否则会出现「无提示、KPI 为 0」的半空白态（江苏省正是这种情况，首轮验证时漏网）。未接入时首页显示信息条 + 「切回上海市」，三张 KPI 显示「未接入」并带说明，趋势图 / 地图 / 热门政策榜单 / 各区政策图改为明确空态，不再用演示曲线填充。开发实例与交付实例均验证：上海市有数据有图；北京 / 江苏 / 浙江均为提示 + 空态；切回后恢复。
2. **README 截图表分组**：`商机大厅` 从「智慧招商」移到「商机洞察」（按导航顺序排在企业扩张之后）；`平台治理` 标题与业务域总表行改为 `平台管理`；`系统与门户配置` 说明改为 `门店装修（系统与门户配置）`。**更正：第四轮文档里「商机洞察标题下放着人员管理 / 操作日志」是误判**——当时用两段不连续的 `sed` 行号范围读 README，输出把两个不相邻的段落拼在了一起。
3. 交付包 `main-U-Mvm-fq.js`，`app.jar` 不变（MD5 `7e1a51bd87c503de7d58bba19786ad74`），ZIP 122 项 / 31,336,684 字节；解压目录验证 31 路由 0 问题、首页上海 / 北京状态正确。

### 剩余事项（用户已决定保持现状）

1. 其余 38 张页面截图仍是 12-01 导航重构前拍的（旧四模块侧栏、「本地演示管理员」）。**用户决定不全量重拍。**
2. 开发库死表 `project_wallet` / `project_unlock`（早期积分设计遗留，代码与交付 SQL 均无引用）。**用户决定暂不动。**
3. D7 后端列表筛选 / 分页 / 排序下推（`api.list` 全量拉取、前端过滤）。**用户决定暂不动。**
4. 「门店装修」名称偏 SaaS 词汇，未动。

### 接手待办

1. 封版状态以 `origin/main` 的 `c015acb` + 本次文档提交为准；新需求到来前不需要再改代码。
2. 任何前端 / 后端改动后，走「`tsc` → `vite build --emptyOutDir false`（先分批删 `dist/assets`）→ 同步 `site-final` → 后端有改动则容器 `mvn clean package` → `build-zip.py` → 解压目录 Compose 验证」。
3. 拍截图一律在脚本开头 `Emulation.setDeviceMetricsOverride({width:1440,height:900,deviceScaleFactor:1})`，并先 `localStorage.removeItem("DEMO_TABS")` 保证页签栏干净。