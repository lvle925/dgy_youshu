import { useReportExport } from "@/app/ReportQueue";
import { ActionButton } from "@/app/AccessContext";
import { useMemo, useRef, useState, type FormEvent } from "react";
import { useLocation } from "react-router-dom";
import { Download, Filter, Plus, Share2, SlidersHorizontal, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DataTable, TagPills, type DataColumn } from "@/../src/components/shared/DataTable";
import { FilterDrawer } from "@/../src/components/shared/FilterDrawer";
import { MetricCard } from "@/../src/components/shared/MetricCard";
import { StatusTag } from "@/../src/components/shared/StatusTag";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { campusList, companies, districts, platformUsers, visitOrders } from "../../../src/data/mock.js";
import { useCurrentCity } from "@/app/CityContext";
import { isShanghaiArea } from "@/lib/cityData";
import { useBusinessCollection } from "@/lib/useBusinessCollection";
import { stableHash } from "@/lib/companyDetailData";
import { deadRows, movedOutRows, type ArchiveExit } from "@/lib/stabilityData";
import { FormDialog, FormField, InlineError, NativeSelect, PageHeading, PageSection, SearchField, SectionTabs, StatusValue } from "@/pages/PagePrimitives";

type Row = Record<string, any> & { id: string | number };
const companyPool = companies.map((item: { name: string }) => item.name);
const optionalColumns = [
  { key: "scale", label: "企业规模" },
  { key: "socialSecurity", label: "社保人数" },
  { key: "settleDate", label: "入驻日期" },
  { key: "registerDate", label: "注册日期" },
  { key: "tags", label: "企业标签" },
  { key: "archiveStatus", label: "经营状态" },
];

export function CorporateArchivesPage() {
  const enqueue = useReportExport();
  const location = useLocation();
  const { city } = useCurrentCity();
  const connected = isShanghaiArea(city);
  const visitOrderData = useBusinessCollection<Row>({ key: "youshu-visit-orders", seed: visitOrders, apiCollection: "visitOrders" });
  const campusData = useBusinessCollection<Row>({ key: "youshu-campus-list", seed: campusList, apiCollection: "campusList" });
  const seed: Row[] = (companies as Row[]).map((row, index) => ({ ...row, archiveStatus: index === 9 ? "已迁出" : index === 19 ? "已消失" : "正常经营", registerCapital: row.regCapital, businessChange: ["无提示", "已更名", "未匹配"][index % 3], recruitment: ["增长", "稳定", "下降"][index % 3], patents: [0, 3, 12, 24, 38][index % 5] }));
  const data = useBusinessCollection<Row>({ key: "youshu-company-archives", seed, apiCollection: "companyArchives" });
  const offline = [data, campusData, visitOrderData].find((item) => item.source === "unavailable");
  const campuses = connected ? campusData.rows.filter(row => city === "上海市" || row.district === city) : [];
  const [tab, setTab] = useState("settled");
  const monthKey = new Date().toISOString().slice(0, 7);
  const settledRows = connected ? data.rows : [];
  const monthSettled = settledRows.filter(row => String(row.settleDate ?? "").startsWith(monthKey)).length;
  const monthRegistered = settledRows.filter(row => String(row.registerDate ?? "").startsWith(monthKey)).length;
  const archiveStats = {
    settled: settledRows.length,
    migrated: settledRows.filter((row) => row.archiveStatus === "已迁出").length,
    vanished: settledRows.filter((row) => row.archiveStatus === "已消失").length,
    avgYears: settledRows.length ? (settledRows.reduce((sum, row) => sum + Math.max(0, new Date().getFullYear() - Number(String(row.settleDate ?? "").slice(0, 4))), 0) / settledRows.length).toFixed(1) : "0.0",
    retention: settledRows.length ? `${((settledRows.filter((row) => row.archiveStatus === "正常经营").length / settledRows.length) * 100).toFixed(1)}%` : "0%",
  };
  const delta = (label: string) => (stableHash(city, label) % 5) - 2;

  const [movedOut, setMovedOut] = useState<ArchiveExit[]>(() => movedOutRows(companyPool, campusList as any, platformUsers));
  const [dead, setDead] = useState<ArchiveExit[]>(() => deadRows(companyPool, campusList as any, platformUsers));
  const shownMovedOut = connected ? movedOut : [];
  const shownDead = connected ? dead : [];
  const [exitKeyword, setExitKeyword] = useState("");
  const [exitFrom, setExitFrom] = useState("");
  const [exitTo, setExitTo] = useState("");
  const [exitOwner, setExitOwner] = useState("");
  const [exitCampus, setExitCampus] = useState("");
  const [exitTarget, setExitTarget] = useState<{ kind: "out" | "dead"; row: ArchiveExit } | null>(null);
  const [exitForm, setExitForm] = useState({ date: "", situation: "", owner: "" });
  const filterExit = (rows: ArchiveExit[]) => rows.filter(row => (!exitKeyword || row.company.includes(exitKeyword)) && (!exitFrom || row.date >= exitFrom) && (!exitTo || row.date <= exitTo) && (!exitOwner || row.owner === exitOwner) && (!exitCampus || row.campus === exitCampus));
  const movedOutFiltered = filterExit(shownMovedOut);
  const deadFiltered = filterExit(shownDead);
  const exitAvgYears = (rows: ArchiveExit[]) => rows.length ? (rows.reduce((sum, row) => sum + 2 + stableHash(row.id) % 6, 0) / rows.length).toFixed(1) : "0.0";

  const requestedPark = (location.state as { park?: string } | null)?.park;
  const matchingPark = requestedPark
    ? String(seed.find((row) => String(row.park).includes(requestedPark))?.park ?? requestedPark)
    : "";
  const initialDrawerValue: Record<string, string[]> = matchingPark ? { park: [matchingPark] } : {};
  const [drawerValue, setDrawerValue] = useState(initialDrawerValue);
  const [keyword, setKeyword] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selected, setSelected] = useState<Row | null>(null);
  const [importOpen, setImportOpen] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importProgress, setImportProgress] = useState({ done: 0, total: 0, failed: 0 });
  const csvInputRef = useRef<HTMLInputElement>(null);
  const [shareOpen, setShareOpen] = useState(false);
  const [metricsOpen, setMetricsOpen] = useState(false);
  const [visibleOptional, setVisibleOptional] = useState<string[]>(["scale", "socialSecurity", "settleDate", "registerDate"]);
  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({ name: "", park: "", industry: "", scale: "小型", settleDate: "" });
  const groups = [
    { key: "district", label: "注册区域", options: districts },
    { key: "park", label: "所属园区", options: [...new Set(data.rows.map((row) => row.park))] },
    { key: "industry", label: "所属行业", options: [...new Set(data.rows.map((row) => row.industry))] },
    { key: "scale", label: "企业规模", options: ["微型", "小型", "中型", "大型", "超大型"] },
    { key: "archiveStatus", label: "经营状态", options: ["正常经营", "已迁出", "已消失"] },
    { key: "businessChange", label: "工商变更", options: ["无提示", "已注销", "已吊销", "已迁出", "未匹配", "已更名"] },
    { key: "recruitment", label: "招聘趋势", options: ["增长", "稳定", "下降"] },
    { key: "patents", label: "知识产权", options: ["0", "1-5", "6-20", "20+"] },
    { key: "socialSecurity", label: "社保人数", options: ["1-10", "11-50", "51-200", "200+"] },
    { key: "registerDate", label: "注册年限", options: ["1 年内", "1-3 年", "3-5 年", "5 年以上"] },
  ];
  const archiveConditions = drawerValue;
  const filtered = settledRows.filter((row) => (!keyword || `${row.name} ${row.code}`.includes(keyword)) && groups.every((group) => !archiveConditions[group.key]?.length || archiveConditions[group.key].some((item) => {
    const raw = String(row[group.key] ?? "");
    if (group.key === "patents") { const count = Number(raw); if (!Number.isFinite(count)) return false; return item === "0" ? count === 0 : item === "1-5" ? count >= 1 && count <= 5 : item === "6-20" ? count >= 6 && count <= 20 : count > 20; }
    if (group.key === "socialSecurity") { const count = Number(raw); if (!Number.isFinite(count)) return false; return item === "1-10" ? count <= 10 : item === "11-50" ? count > 10 && count <= 50 : item === "51-200" ? count > 50 && count <= 200 : count > 200; }
    if (group.key === "registerDate") {
      const year = Number(raw.slice(0, 4));
      if (!Number.isFinite(year) || year <= 0) return false;
      const years = new Date().getFullYear() - year;
      return item === "1 年内" ? years <= 1 : item === "1-3 年" ? years > 1 && years <= 3 : item === "3-5 年" ? years > 3 && years <= 5 : years > 5;
    }
    return raw.includes(item);
  })));
  const settledColumns = useMemo<DataColumn<Row>[]>(() => [
    { key: "code", header: "企业代码" },
    { key: "name", header: "企业", sortable: true, primary: true, subtext: (row) => `${row.industry || "行业待补充"} · ${row.park || "园区待分配"}` },
    ...optionalColumns.filter(column => visibleOptional.includes(column.key)).map((column): DataColumn<Row> => {
      if (column.key === "tags") return { key: "tags", header: "企业标签", cell: (row) => <TagPills tags={Array.isArray(row.tags) ? row.tags : String(row.tags ?? "").split("|").filter(Boolean)} max={2} /> };
      if (column.key === "archiveStatus") return { key: "archiveStatus", header: "经营状态", cell: (row) => <StatusValue value={row.archiveStatus} /> };
      if (column.key === "socialSecurity") return { key: "socialSecurity", header: "社保人数", sortable: true };
      return { key: column.key, header: column.label, sortable: true };
    }),
    { key: "action", header: "操作", cell: (row) => <ActionButton action="编辑" size="sm" variant="ghost" onClick={() => void requestServiceFollowUp(row)}>服务跟进</ActionButton> },
  ], [visibleOptional]);
  async function importCsv(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const file = csvInputRef.current?.files?.[0];
    if (!file) return toast.warning("请选择 CSV 文件");
    const lines = (await file.text()).split(/\r?\n/).filter(Boolean);
    const headers = (lines.shift() ?? "").split(",").map((value) => value.trim());
    const records = lines.map((line) => {
      const values = line.split(",").map((value) => value.trim());
      return Object.fromEntries(headers.map((header, index) => [header, values[index] ?? ""]));
    }).filter((row) => row.name || row.company);
    if (!records.length) return toast.warning("CSV 中没有可导入的企业记录");
    setImporting(true);
    setImportProgress({ done: 0, total: records.length, failed: 0 });
    let done = 0;
    let failed = 0;
    for (const row of records) {
      try {
        await data.createRecord({ ...row, name: row.name || row.company, archiveStatus: row.archiveStatus || "正常经营", tags: row.tags ? String(row.tags).split("|") : [] } as Omit<Row, "id">);
      } catch {
        failed += 1;
      }
      done += 1;
      setImportProgress({ done, total: records.length, failed });
    }
    setImporting(false);
    toast.success(`已导入 ${done - failed} 家企业档案${failed ? `，${failed} 条失败` : ""}`);
    if (!failed) setImportOpen(false);
  }
  async function createArchive(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!createForm.name.trim()) return toast.warning("请填写企业名称");
    try {
      await data.createRecord({ ...createForm, archiveStatus: "正常经营", tags: [], socialSecurity: 0, code: `91310${Date.now() % 1000000}MA` } as Omit<Row, "id">);
      setCreateOpen(false);
      toast.success("企业档案已创建");
    } catch (cause) { toast.error(cause instanceof Error ? cause.message : "创建失败"); }
  }
  async function requestServiceFollowUp(row: Row) {
    const planDate = new Date();
    planDate.setDate(planDate.getDate() + 7);
    try {
      await visitOrderData.createRecord({
        title: `企业服务跟进 · ${row.name}`,
        company: row.name,
        source: "企业档案",
        owner: String(platformUsers[0]),
        planDate: planDate.toISOString().slice(0, 10),
        priority: row.archiveStatus === "已迁出" ? "高" : "中",
        note: `园区：${row.park}。请核实经营状态、企业诉求及可提供的服务。`,
        status: "待走访",
        creator: localStorage.getItem("DEMO_USER") || "平台管理员",
        created: new Date().toISOString().slice(0, 10),
      });
      toast.success(`已为 ${row.name} 创建服务跟进工单`);
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "创建服务跟进失败");
    }
  }
  function saveExit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!exitTarget) return;
    const patch = { date: exitForm.date, situation: exitForm.situation, owner: exitForm.owner };
    if (exitTarget.kind === "out") setMovedOut(current => current.map(row => row.id === exitTarget.row.id ? { ...row, ...patch } : row));
    else setDead(current => current.map(row => row.id === exitTarget.row.id ? { ...row, ...patch } : row));
    setExitTarget(null);
    toast.success("记录已更新");
  }
  const exitColumns = (kind: "out" | "dead"): DataColumn<ArchiveExit>[] => [
    { key: "company", header: kind === "out" ? "迁出企业" : "消亡企业", primary: true },
    { key: "campus", header: "园区载体" },
    { key: "owner", header: "负责人" },
    { key: "date", header: kind === "out" ? "迁出时间" : "消亡时间", sortable: true },
    { key: "situation", header: kind === "out" ? "迁出情况" : "消亡情况", cell: row => <StatusTag value={row.situation} tone={row.situation === "外省" || row.situation === "注销" ? "warning" : "neutral"} /> },
    { key: "action", header: "操作", cell: row => <div className="table-action-buttons"><ActionButton action="编辑" size="sm" variant="ghost" onClick={() => { setExitTarget({ kind, row }); setExitForm({ date: row.date, situation: row.situation, owner: row.owner }); }}>编辑</ActionButton><ActionButton action="删除" size="sm" variant="ghost" onClick={() => { if (kind === "out") setMovedOut(current => current.filter(item => item.id !== row.id)); else setDead(current => current.filter(item => item.id !== row.id)); toast.success("记录已删除"); }}>删除</ActionButton></div> },
  ];
  const exitToolbar = <div className="business-toolbar">
    <SearchField value={exitKeyword} onChange={setExitKeyword} placeholder="搜索企业名称" />
    <Input type="date" aria-label="时间区间起" value={exitFrom} onChange={event => setExitFrom(event.target.value)} />
    <Input type="date" aria-label="时间区间止" value={exitTo} onChange={event => setExitTo(event.target.value)} />
    <NativeSelect label="负责人" value={exitOwner} onChange={setExitOwner} options={[...new Set([...shownMovedOut, ...shownDead].map(row => row.owner))]} />
    <NativeSelect label="园区载体" value={exitCampus} onChange={setExitCampus} options={campuses.map(row => String(row.name))} />
  </div>;

  return <div className="business-page"><PageHeading title="企业档案" description="从工商、招聘、经营和知识产权等维度查看园区企业画像" source={data.source} actions={<>
    <ActionButton action="新增" variant="outline" onClick={() => setShareOpen(true)}><Share2 data-icon="inline-start" />分享看板</ActionButton>
    <ActionButton action="新增" variant="outline" onClick={() => setImportOpen(true)}><Upload data-icon="inline-start" />批量导入</ActionButton>
    <ActionButton action="导出" variant="outline" onClick={() => enqueue("企业档案.csv", [{ header: "企业名称", value: row => row.name }, { header: "行业", value: row => row.industry }, { header: "区域", value: row => row.district }, { header: "园区", value: row => row.park }], filtered)}><Download data-icon="inline-start" />导出</ActionButton>
    <ActionButton action="新增" onClick={() => { setCreateForm({ name: "", park: campuses[0]?.name ?? "", industry: "", scale: "小型", settleDate: new Date().toISOString().slice(0, 10) }); setCreateOpen(true); }}><Plus data-icon="inline-start" />新增</ActionButton>
  </>} />
    <PageSection title="企业档案视图">
      <InlineError message={offline ? offline.error || "数据服务暂不可用，请稍后重试" : undefined} onRetry={() => { void data.refresh(); void campusData.refresh(); void visitOrderData.refresh(); }} />
      <SectionTabs value={tab} onChange={setTab} items={[{ key: "settled", label: "入驻企业", count: archiveStats.settled }, { key: "out", label: "迁出企业", count: shownMovedOut.length }, { key: "dead", label: "消亡企业", count: shownDead.length }, { key: "owners", label: "企业负责人", count: 0 }]} />
      {tab === "settled" && <>
        <div className="business-metric-grid six">
          <MetricCard title="入驻企业数" value={archiveStats.settled.toLocaleString()} delta={delta("settled")} deltaLabel="较上月" emphasis="primary" />
          <MetricCard title="入驻时长" value={`${archiveStats.avgYears}年`} delta={delta("years")} deltaLabel="较上月" />
          <MetricCard title="留存率" value={archiveStats.retention} delta={delta("retention")} deltaLabel="较上月" />
          <MetricCard title="当月入驻" value={monthSettled} delta={delta("month")} deltaLabel="较上月" />
          <MetricCard title="其中注册" value={monthRegistered} delta={delta("register")} deltaLabel="较上月" />
          <MetricCard title="其中迁入" value={Math.max(0, monthSettled - monthRegistered)} delta={delta("movein")} deltaLabel="较上月" />
        </div>
        <div className="business-toolbar"><SearchField value={keyword} onChange={setKeyword} placeholder="企业名称或统一社会信用代码" /><Button variant="outline" onClick={() => setDrawerOpen(true)}><Filter data-icon="inline-start" />更多筛选</Button><Button variant="outline" onClick={() => setMetricsOpen(true)}><SlidersHorizontal data-icon="inline-start" />自定义指标</Button></div>
        <DataTable columns={settledColumns} data={filtered} openRowDetails={false} onRowClick={setSelected} detailTitle="企业档案" renderDetails={(row) => <ArchiveDetail row={row} onFollowUp={() => void requestServiceFollowUp(row)} />} />
        {!connected && <p className="business-empty-hint">{city} 暂未接入企业档案数据</p>}
      </>}
      {tab === "out" && <>
        <div className="business-metric-grid six">
          <MetricCard title="迁出企业数" value={shownMovedOut.length} emphasis="primary" />
          <MetricCard title="平均入驻时长" value={`${exitAvgYears(shownMovedOut)}年`} />
          <MetricCard title="当月迁出" value={shownMovedOut.filter(row => row.date.startsWith(monthKey)).length} />
          <MetricCard title="其中本市" value={shownMovedOut.filter(row => row.situation === "本市").length} />
          <MetricCard title="其中本省" value={shownMovedOut.filter(row => row.situation === "本省").length} />
          <MetricCard title="其中外省" value={shownMovedOut.filter(row => row.situation === "外省").length} />
        </div>
        {exitToolbar}
        <DataTable columns={exitColumns("out")} data={movedOutFiltered} openRowDetails={false} />
        {!connected && <p className="business-empty-hint">{city} 暂未接入企业档案数据</p>}
      </>}
      {tab === "dead" && <>
        <div className="business-metric-grid five">
          <MetricCard title="消亡企业数" value={shownDead.length} emphasis="primary" />
          <MetricCard title="入驻时长" value={`${exitAvgYears(shownDead)}年`} />
          <MetricCard title="当月消亡" value={shownDead.filter(row => row.date.startsWith(monthKey)).length} />
          <MetricCard title="其中迁出" value={shownDead.filter(row => row.situation === "迁出").length} />
          <MetricCard title="其中注销" value={shownDead.filter(row => row.situation === "注销").length} />
        </div>
        {exitToolbar}
        <DataTable columns={exitColumns("dead")} data={deadFiltered} openRowDetails={false} />
        {!connected && <p className="business-empty-hint">{city} 暂未接入企业档案数据</p>}
      </>}
      {tab === "owners" && <p className="business-empty-hint">暂无企业负责人备案记录，企业完成负责人备案后将在此展示。</p>}
    </PageSection>
    <FilterDrawer open={drawerOpen} onOpenChange={setDrawerOpen} title="企业高级筛选" groups={groups} value={drawerValue} onChange={setDrawerValue} onQuery={() => setDrawerOpen(false)} onReset={() => setDrawerValue({})} />
    <Sheet open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}><SheetContent side="right" className="business-detail-sheet"><SheetHeader><SheetTitle>{selected?.name}</SheetTitle><SheetDescription>企业全景档案 · {selected?.industry}</SheetDescription></SheetHeader>{selected && <ArchiveDetail row={selected} onFollowUp={() => void requestServiceFollowUp(selected)} />}</SheetContent></Sheet>
    <Dialog open={shareOpen} onOpenChange={setShareOpen}><DialogContent className="max-w-lg"><DialogHeader><DialogTitle>分享看板</DialogTitle><DialogDescription>{city} · 企业档案运行看板摘要</DialogDescription></DialogHeader><dl className="business-detail-list"><div><dt>入驻企业数</dt><dd>{archiveStats.settled.toLocaleString()}</dd></div><div><dt>平均入驻年限</dt><dd>{archiveStats.avgYears} 年</dd></div><div><dt>留存率</dt><dd>{archiveStats.retention}</dd></div><div><dt>累计迁出</dt><dd>{archiveStats.migrated}</dd></div><div><dt>消亡企业</dt><dd>{archiveStats.vanished}</dd></div></dl><Button variant="outline" onClick={() => { navigator.clipboard?.writeText(`${window.location.origin}${location.pathname}`).then(() => toast.success("看板链接已复制")).catch(() => toast.error("复制失败，请手动复制地址栏链接")); }}>复制看板链接</Button></DialogContent></Dialog>
    <Dialog open={metricsOpen} onOpenChange={setMetricsOpen}><DialogContent className="max-w-md"><DialogHeader><DialogTitle>自定义指标</DialogTitle><DialogDescription>选择入驻企业表展示的指标列。</DialogDescription></DialogHeader><div className="park-checkbox-group">{optionalColumns.map(column => <label key={column.key}><input type="checkbox" checked={visibleOptional.includes(column.key)} onChange={event => setVisibleOptional(current => event.target.checked ? [...current, column.key] : current.filter(key => key !== column.key))} /><span>{column.label}</span></label>)}</div></DialogContent></Dialog>
    <FormDialog open={createOpen} onOpenChange={setCreateOpen} title="新增企业档案" onSubmit={createArchive}><FormField label="企业名称" required><Input value={createForm.name} onChange={event => setCreateForm({ ...createForm, name: event.target.value })} required /></FormField><FormField label="所属园区"><NativeSelect bare label="所属园区" allowEmpty={false} value={createForm.park} onChange={value => setCreateForm({ ...createForm, park: value })} options={campuses.map(row => String(row.name))} /></FormField><FormField label="所属行业"><Input value={createForm.industry} onChange={event => setCreateForm({ ...createForm, industry: event.target.value })} /></FormField><FormField label="企业规模"><NativeSelect bare label="企业规模" allowEmpty={false} value={createForm.scale} onChange={value => setCreateForm({ ...createForm, scale: value })} options={["微型", "小型", "中型", "大型", "超大型"]} /></FormField><FormField label="入驻日期"><Input type="date" value={createForm.settleDate} onChange={event => setCreateForm({ ...createForm, settleDate: event.target.value })} /></FormField></FormDialog>
    <FormDialog open={Boolean(exitTarget)} onOpenChange={open => !open && setExitTarget(null)} title={exitTarget?.kind === "out" ? "编辑迁出记录" : "编辑消亡记录"} onSubmit={saveExit}><FormField label="时间"><Input type="date" value={exitForm.date} onChange={event => setExitForm({ ...exitForm, date: event.target.value })} /></FormField><FormField label="情况"><NativeSelect bare label="情况" allowEmpty={false} value={exitForm.situation} onChange={value => setExitForm({ ...exitForm, situation: value })} options={exitTarget?.kind === "out" ? ["本市", "本省", "外省"] : ["迁出", "注销"]} /></FormField><FormField label="负责人"><Input value={exitForm.owner} onChange={event => setExitForm({ ...exitForm, owner: event.target.value })} /></FormField></FormDialog>
    <Dialog open={importOpen} onOpenChange={setImportOpen}><DialogContent className="max-w-lg"><DialogHeader><DialogTitle>批量导入企业档案</DialogTitle><DialogDescription>CSV 首行请按列填写企业名称、所在区域、所属行业、企业规模、社保人数、所属园区与企业标签。</DialogDescription></DialogHeader><form onSubmit={importCsv} className="archive-import-form"><input ref={csvInputRef} id="archive-csv" type="file" accept=".csv,text/csv" required /><p>标签字段可用竖线分隔，例如 高新技术企业|专精特新。</p>{importing && <div className="archive-import-progress"><div className="archive-import-bar"><i style={{ width: `${importProgress.total ? (importProgress.done / importProgress.total) * 100 : 0}%` }} /></div><span>正在导入 {importProgress.done} / {importProgress.total}{importProgress.failed ? ` · ${importProgress.failed} 条失败` : ""}</span></div>}<div><Button type="button" variant="outline" onClick={() => setImportOpen(false)}>取消</Button><Button type="submit" disabled={importing}>{importing ? "导入中…" : "导入 CSV"}</Button></div></form></DialogContent></Dialog></div>;
}

function ArchiveDetail({ row, onFollowUp }: { row: Row; onFollowUp: () => void }) {
  return <div className="archive-detail"><div className="business-company-summary"><div className="business-company-mark">{String(row.name).slice(0, 1)}</div><div><h3>{row.name}</h3><p>{row.industry} · {row.scale}企业</p></div></div><dl className="business-detail-list"><div><dt>统一社会信用代码</dt><dd>{row.code}</dd></div><div><dt>注册资本</dt><dd>{row.regCapital}</dd></div><div><dt>注册地址</dt><dd>{row.address}</dd></div><div><dt>所属园区</dt><dd>{row.park}</dd></div><div><dt>社保人数</dt><dd>{row.socialSecurity} 人</dd></div><div><dt>工商变更</dt><dd>{row.businessChange}</dd></div><div><dt>知识产权</dt><dd>{row.patents} 项</dd></div><div><dt>招聘趋势</dt><dd>{row.recruitment}</dd></div><div><dt>经营状态</dt><dd><StatusValue value={row.archiveStatus} /></dd></div></dl><div className="business-chip-row">{(row.tags ?? []).map((tag: string) => <StatusTag key={tag} value={tag} tone="info" />)}</div><Button variant="outline" onClick={onFollowUp}>发起企业服务跟进</Button></div>;
}