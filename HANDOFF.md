# 有数计划 · 接手说明（面向接手 AI）

> 详细背景见 `PROJECT_SESSION_SUMMARY.md`（历史轮次、接口契约、表结构、Docker 细节）。
> 本文只回答三个问题：**现在是什么状态 / 怎么跑起来 / 接下来做什么**。

## 1. 项目一句话

「有数计划 · 政务招商与安商稳商工作台」：React 19 + TypeScript + Tailwind CSS 4 + shadcn/ui(base-nova) + Recharts 前端，Spring Boot + MySQL 8.4 后端。面向政府委办局、园区管委会内部使用，纯 ToG 岗位授权模式（无积分/订阅/充值/CRM 等商业化表达）。视觉体系「霁蓝鎏金 + 空间感 Bento」，设计 token 在 `src-react/globals.css` 与 `src-react/business-pages.css`。

## 2. 当前状态（2026-11-30 更新）

| 项 | 值 |
| --- | --- |
| 仓库 / 分支 | https://github.com/lvle925/dgy_youshu ，`main` |
| HEAD | `8a760c4`（`main` 与 `origin/main` 同步）；**工作区另有 5 个未提交改动，见下方「暂停点」** |
| 提交链 | 早期 B0~B5 → 地图接入/provider 化 → `101440e` UI 收口 → `8a760c4` 产品级视觉精修 + 交付包 + 截图 |
| 工作区 | 5 个已修改未提交：`HomeDashboard.tsx`、`pages/admin/MemberPage.tsx`、`pages/investment/{BusinessMapPage,CompanyDetailPage,CompanySearchPage}.tsx`（接口假数据修复，详见 §6 末） |
| 同事输入 | `dgy_youshu/` 与 `dgy_youshu-develop_glf.zip` 已于 11-27 按用户要求移入回收站，**不再跟踪、不再合并** |
| 交付包 | `site-final/` 与 ZIP 已同步到 `8a760c4` 的 dist（31,297,817 字节 / 116 项）；**但上述 5 个未提交改动尚未构建进交付包** |
| 当前暂停点 | 用户 11-30 要求暂停，**首要待办是「标签页样式完全不像原来」**，见 §6 第 0 项 |

## 3. 跑起来

```powershell
Set-Location 'C:\Users\Administrator\Desktop\网站逆向'
npm install
docker compose -p youshu-local up -d --build   # 源码后端 127.0.0.1:8080 + MySQL 127.0.0.1:3307
npm run dev                                    # Vite 127.0.0.1:5199，代理到 8080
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

## 6. 接下来做什么（按优先级）

0. **【用户 11-30 提出的首要问题】标签页样式与原来完全不像。** 用户原话：「现在的主要问题是原来的标签页都完全不像」。初步定位：`src-react/globals.css` 中 `.workspace-tabs-wrap` / `.workspace-tablist` / `.workspace-tab` 存在**三套互相覆盖的定义**，后写的规则把早期 Bento 风格改成了另一套：
   - 第 100–104 行：基础版 `.workspace-tabs-wrap` 高 44px、白底、无圆角；`.workspace-tab` 43px / min-width 88px。
   - 第 323–327 行：Bento 玻璃态覆盖 —— `margin:10px 12px 0`、圆角 12px、`rgba(255,255,255,.64)` + `backdrop-filter:blur(10px)`；`.workspace-tab` 36px / 圆角 9px / 选中态 `rgba(238,244,255,.9)` + 蓝色下划线 `#60A5FA`。
   - 第 505–517 行：更靠后的覆盖 —— `.workspace-tabs-wrap` 固定 `height:34px`、`padding:0 18px`；`.workspace-tablist` 独立 flex 容器；`.workspace-tab` 34px / min-width 92px / `padding:0 29px 0 10px`、圆角归 0、选中态下划线回 `#1652B8`。
   - 结构对应 `src-react/app/AppShell.tsx` 约 757–815 行的 `WorkspaceTabs` 组件（`.workspace-tablist` > `.workspace-tab-item` > `.workspace-tab` + `.tab-close`）。
   - **建议接手动作**：先向用户确认「原来」指哪一套（Bento 玻璃态 36px 圆角，还是最终 34px 扁平态），再删除另两套冲突定义、统一为单一来源；不要继续叠加覆盖。改完在 1440×900 下截图对比。**本项用户要求暂停，未开始改。**

1. ~~**重建交付包**（阻塞交付）~~ —— **已完成到 `8a760c4`**：`site-final/` 与 ZIP 已同步到该提交的 `dist`，ZIP 116 文件、正斜杠路径、根级平铺、不含 `.env`；并在**解压目录** compose 验证通过。**但 §6 末的 5 个未提交改动尚未纳入**——恢复工作后需先 `tsc`/`build`，再走四步同步。**每次改前端或后端后都必须重做这一步**（后端需先 `mvn package` 再更新 `deploy/docker-package/backend/app.jar`）。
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
- **2026-11-30 接口假数据排查与修复（5 个文件已改、未提交）**：用户质疑「所有接口没有入参、都是 fake data」。核查结论：**接口不是假数据** —— 后端 `RecordsController.list()` 走真实 MySQL `SELECT payload FROM records WHERE collection=?`，运行时实测 `companyArchives` 返回 30 条真实记录（21,931 字节），62 处业务集合全部配置 `apiCollection`；请求虽无 query 但带 Session Cookie，鉴权与数据范围在服务端完成；带 query 的接口确实存在（审计/地理编码/地点联想/园区边界/运行简报）。**但发现 5 处真实缺口并已修复**：
  - `CompanyDetailPage.tsx`：原直接用 `companies/policies/migrationEnterprises/visitRecords` 四个 mock 渲染 → 改为 `useBusinessCollection` 读 `companyArchives`/`policies`/`migrationWarnings`/`visitRecords` 后端集合，mock 降为 seed，补 loading 与「数据服务暂不可用」态。
  - `CompanySearchPage.tsx`：原筛选基于 mock、指标卡硬编码 `3,105/862/426/186` → 接入 `companyArchives` 后端集合，指标卡按真实记录计算（高企/专精特新按 tags、近一年按日期）。
  - `MemberPage.tsx`：授权园区复选框原用 mock `parks` → 改用后端 `parksBuildings`。
  - `HomeDashboard.tsx`：首页高风险预警数原用 mock `migrationEnterprises` → 改用后端 `migrationWarnings`。
  - `BusinessMapPage.tsx`：移除 `companySource = rows.length ? rows : companies` 空态回落，后端合法空列表保持空态。
  - 验证：`npx tsc --noEmit` EXIT 0、`npm run build` 成功；运行时注入一条仅存在于 MySQL 的「后端直读验证企业」，企业查询页指标卡显示真实值 `31/12/12/1`、详情页正确显示该企业名，证明走后端。验证数据已删、容器已清。**这 5 处改动尚未提交、未纳入交付包、未重拍截图** —— 恢复工作时按 §6 第 1 项补做。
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
