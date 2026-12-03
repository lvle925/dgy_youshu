import { useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Plus, Settings2 } from "lucide-react";
import { DataTable, type DataColumn } from "@/../src/components/shared/DataTable";
import { OperationBriefDialog } from "@/components/shared/OperationBriefDialog";
import { MetricCard } from "@/../src/components/shared/MetricCard";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { campusList, companies, migrationEnterprises, visitOrders } from "../../../src/data/mock.js";
import { useCurrentCity } from "@/app/CityContext";
import { usePrincipal } from "@/app/AccessContext";
import { useBusinessCollection } from "@/lib/useBusinessCollection";
import { stableHash } from "@/lib/companyDetailData";
import { reportQualifications } from "@/lib/stabilityData";
import { InlineError, NativeSelect, PageHeading, PageSection, StatusValue } from "@/pages/PagePrimitives";
import "./PanoramicInsightPage.css";

type Row = Record<string, any> & { id: string | number };
type ConfigKey = string;

const chartPalette = ["#1652B8", "#147A4C", "#C8922E", "#5C8ED5", "#64748B"];
const kpiOptions = [
  { key: "settled", label: "入驻企业总数" },
  { key: "aboveScale", label: "规上企业数" },
  { key: "tech", label: "科技类企业数" },
  { key: "tax", label: "园区总税收（万元）" },
  { key: "revenue", label: "园区总营收（万元）" },
];
const reportOptions = [
  { key: "avgYears", label: "平均入驻时长" },
  { key: "szx", label: "专精特新企业数" },
  { key: "gx", label: "高新企业数" },
  { key: "kjx", label: "科技型中小企业数" },
  { key: "cxx", label: "创新型中小企业数" },
];
const chartOptions = [
  { key: "settleTrend", label: "入驻企业数量趋势" },
  { key: "migrationTrend", label: "迁移趋势" },
];

function belongsToCity(row: Row, city: string) {
  const location = String(row.city ?? row.targetCity ?? row.region ?? row.district ?? "");
  return location ? location.includes(city) || city.includes(location) || city === "上海市" : city === "上海市";
}
function readConfig(key: string, fallback: ConfigKey[]) {
  try { const raw = localStorage.getItem(key); if (raw) { const parsed = JSON.parse(raw); if (Array.isArray(parsed)) return parsed as ConfigKey[]; } } catch { /* 读取失败回退默认全显 */ }
  return fallback;
}
function round2(value: number) { return Math.round(value * 100) / 100; }
function money(value: number) { return value.toLocaleString("zh-CN", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }

function ConfigDialog({ open, onOpenChange, title, options, value, onChange }: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  options: Array<{ key: string; label: string }>;
  value: ConfigKey[];
  onChange: (next: ConfigKey[]) => void;
}) {
  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent className="max-w-md"><DialogHeader><DialogTitle>{title}</DialogTitle><DialogDescription>勾选要在看板中展示的指标，配置仅保存在本机</DialogDescription></DialogHeader><div className="panoramic-config-list">{options.map((option) => <label key={option.key}><input type="checkbox" checked={value.includes(option.key)} onChange={() => onChange(value.includes(option.key) ? value.filter((item) => item !== option.key) : [...value, option.key])} /><span>{option.label}</span></label>)}</div><div className="operation-brief-actions"><Button onClick={() => onOpenChange(false)}>完成</Button></div></DialogContent></Dialog>;
}

export function PanoramicInsightPage() {
  const { city } = useCurrentCity();
  const principal = usePrincipal();
  const [view, setView] = useState<"global" | "user">("global");
  const [carrier, setCarrier] = useState("");
  const [district, setDistrict] = useState("");
  const [kpiConfig, setKpiConfig] = useState<ConfigKey[]>(() => readConfig("youshu-panoramic-kpi", kpiOptions.map((item) => item.key)));
  const [reportConfig, setReportConfig] = useState<ConfigKey[]>(() => readConfig("youshu-panoramic-report", reportOptions.map((item) => item.key)));
  const [chartConfig, setChartConfig] = useState<ConfigKey[]>(() => readConfig("youshu-panoramic-charts", chartOptions.map((item) => item.key)));
  const [kpiOpen, setKpiOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [chartOpen, setChartOpen] = useState(false);
  const campusData = useBusinessCollection<Row>({ key: "youshu-campus-list", seed: campusList, apiCollection: "campusList" });
  const archiveData = useBusinessCollection<Row>({ key: "youshu-company-archives", seed: (companies as Row[]).map((row, index) => ({ ...row, archiveStatus: index === 9 ? "已迁出" : index === 19 ? "已消失" : "正常经营" })), apiCollection: "companyArchives" });
  const migrationData = useBusinessCollection<Row>({ key: "youshu-migration-enterprises", seed: migrationEnterprises as Row[], apiCollection: "migrationWarnings" });
  const visitData = useBusinessCollection<Row>({ key: "youshu-visit-orders", seed: visitOrders as Row[], apiCollection: "visitOrders" });
  const offline = [campusData, archiveData, migrationData, visitData].find((item) => item.source === "unavailable");

  const campusRows = useMemo(() => campusData.rows.filter((row) => belongsToCity(row, city)), [campusData.rows, city]);
  const archiveRows = useMemo(() => archiveData.rows.filter((row) => belongsToCity(row, city)), [archiveData.rows, city]);
  const migrationRows = useMemo(() => migrationData.rows.filter((row) => belongsToCity(row, city)), [migrationData.rows, city]);
  const viewCampus = useMemo(() => view === "user" ? campusRows.filter((row) => String(row.manager ?? "") === (principal?.displayName || principal?.user || "")) : campusRows, [campusRows, view, principal]);
  const scopedCampus = viewCampus.filter((row) => !carrier || row.name === carrier);
  const campusNames = scopedCampus.map((row) => String(row.name));
  const scopedArchives = archiveRows.filter((row) => (!carrier || row.park === carrier) && (view !== "user" || campusNames.includes(String(row.park))));
  const scopedMigration = migrationRows.filter((row) => (!carrier || row.park === carrier) && (view !== "user" || campusNames.includes(String(row.park))));
  const scopedVisits = visitData.rows.filter((row) => !carrier || row.park === carrier);
  const districts = useMemo(() => [...new Set(campusRows.map((row) => String(row.district ?? "")).filter(Boolean))].sort(), [campusRows]);
  const parksView = campusRows.filter((row) => !district || row.district === district);

  const settledTotal = scopedCampus.reduce((sum, row) => sum + Number(row.enterprises ?? 0), 0);
  const aboveScale = scopedArchives.filter((row) => row.scale === "大型" || row.scale === "中型").length;
  const techCount = scopedArchives.filter((row) => (Array.isArray(row.tags) ? row.tags : []).some((tag: string) => /高新|专精特新|科技型|创新型/.test(tag))).length;
  const taxTotal = round2(scopedCampus.reduce((sum, row) => sum + Number(row.enterprises ?? 0) * 115.34, 0));
  const revenueTotal = round2(scopedCampus.reduce((sum, row) => sum + Number(row.enterprises ?? 0) * 481.25, 0));
  const avgYears = scopedArchives.length ? (scopedArchives.reduce((sum, row) => sum + (2026 - Number(String(row.settleDate ?? "2021").slice(0, 4))), 0) / scopedArchives.length).toFixed(1) : "0.0";
  const kpiValues: Record<string, { value: string; description: string }> = {
    settled: { value: settledTotal.toLocaleString(), description: "当前数据范围入驻企业" },
    aboveScale: { value: aboveScale.toLocaleString(), description: "中型及以上规模企业" },
    tech: { value: techCount.toLocaleString(), description: "具备科技资质标签" },
    tax: { value: money(taxTotal), description: "园区企业税收合计" },
    revenue: { value: money(revenueTotal), description: "园区企业营收合计" },
  };
  const reportValues: Record<string, string> = {
    avgYears: `${avgYears} 年`,
    szx: String(reportQualifications[0].value),
    gx: String(reportQualifications[1].value),
    kjx: String(reportQualifications[2].value),
    cxx: String(reportQualifications[3].value),
  };
  const settleTrend = useMemo(() => {
    const step = Math.max(1, Math.round(settledTotal * 0.008));
    return Array.from({ length: 12 }, (_, index) => { const date = new Date(); date.setDate(1); date.setMonth(date.getMonth() - (11 - index)); const current = settledTotal - (11 - index) * step; return { month: `${date.getMonth() + 1}月`, current, previous: Math.round(current * 0.93) }; });
  }, [settledTotal]);
  const migrationTrend = useMemo(() => Array.from({ length: 8 }, (_, index) => { const date = new Date(); date.setDate(1); date.setMonth(date.getMonth() - (7 - index)); return { month: `${date.getMonth() + 1}月`, count: scopedMigration.filter((row) => stableHash("migbar", String(row.id)) % 8 === index).length }; }), [scopedMigration]);

  const campusColumns: DataColumn<Row>[] = [
    { key: "name", header: "园区名称" },
    { key: "buildings", header: "楼宇数", sortable: true },
    { key: "enterprises", header: "入驻企业", sortable: true },
    { key: "area", header: "载体面积" },
    { key: "occupancy", header: "入驻率", sortable: true, cell: (row) => row.occupancy === undefined || row.occupancy === null || row.occupancy === "" ? "—" : `${row.occupancy}%` },
    { key: "status", header: "运营状态", cell: (row) => <StatusValue value={row.status} /> },
  ];
  const visitColumns: DataColumn<Row>[] = [{ key: "title", header: "工单主题", sortable: true }, { key: "source", header: "触发来源" }, { key: "owner", header: "执行人" }, { key: "planDate", header: "计划走访日期", sortable: true }, { key: "priority", header: "优先级", cell: (row) => <StatusValue value={row.priority} /> }, { key: "status", header: "工单状态", cell: (row) => <StatusValue value={row.status} /> }];
  const riskColumns: DataColumn<Row>[] = [{ key: "name", header: "企业名称", sortable: true }, { key: "risk", header: "风险等级", cell: (row) => <StatusValue value={row.risk} /> }, { key: "score", header: "综合评分", sortable: true }, { key: "drive", header: "风险驱动" }, { key: "park", header: "所属载体" }];
  const riskView = [...scopedMigration].sort((a, b) => Number(b.score ?? 0) - Number(a.score ?? 0));

  function saveConfig(key: string, next: ConfigKey[], setter: (value: ConfigKey[]) => void) { setter(next); try { localStorage.setItem(key, JSON.stringify(next)); } catch { /* 本机存储不可用时仅本次会话生效 */ } }

  return <div className="business-page">
    <PageHeading title="全景洞察" description={`${city} · 园区运行、企业培育与迁移风险总览`} source={campusData.source} actions={<OperationBriefDialog />} />
    <div className="business-toolbar panoramic-toolbar">
      <span className="panoramic-toolbar-label">看板视角：</span>
      <div className="panoramic-view-switch" role="tablist" aria-label="看板视角">
        <button type="button" role="tab" aria-selected={view === "global"} className={view === "global" ? "is-active" : ""} onClick={() => setView("global")}>全局视角</button>
        <button type="button" role="tab" aria-selected={view === "user"} className={view === "user" ? "is-active" : ""} onClick={() => setView("user")}>用户视角</button>
      </div>
      <NativeSelect label="园区载体" value={carrier} onChange={setCarrier} options={campusRows.map((row) => String(row.name))} placeholder="选择载体" />
      <Button variant="outline" onClick={() => setKpiOpen(true)}><Settings2 data-icon="inline-start" />看板配置</Button>
    </div>
    <InlineError message={offline ? offline.error || "数据服务暂不可用，请稍后重试" : undefined} onRetry={() => { void campusData.refresh(); void archiveData.refresh(); void migrationData.refresh(); void visitData.refresh(); }} />
    {scopedCampus.length === 0 && <p className="business-empty-hint">{view === "user" ? `当前账号在 ${city} 暂无名下园区载体` : `${city} 暂未接入全景洞察数据`}</p>}
    <div className="business-metric-grid five">{kpiOptions.filter((item) => kpiConfig.includes(item.key)).map((item) => <MetricCard key={item.key} title={item.label} value={kpiValues[item.key].value} description={kpiValues[item.key].description} />)}</div>
    <PageSection title="园区运营概览" description="企业入驻时长与科技资质结构" actions={<Button variant="outline" size="sm" onClick={() => setReportOpen(true)}>指标定制</Button>}>
      <div className="panoramic-overview-grid">{reportOptions.filter((item) => reportConfig.includes(item.key)).map((item) => <div className="panoramic-overview-tile" key={item.key}><span>{item.label}</span><strong>{reportValues[item.key]}</strong></div>)}</div>
    </PageSection>
    <PageSection title="梯度培育" description="入驻企业增长与迁移风险走势" actions={<Button variant="outline" size="sm" onClick={() => setChartOpen(true)}><Plus data-icon="inline-start" />配置序列</Button>}>
      <div className="business-chart-grid">
        {chartConfig.includes("settleTrend") && <div className="panoramic-chart-block"><strong>入驻企业数量趋势</strong>{settledTotal ? <div className="business-chart"><ResponsiveContainer width="100%" height="100%"><LineChart data={settleTrend} margin={{ left: 0, right: 12, top: 8, bottom: 8 }}><CartesianGrid vertical={false} stroke="#e7ebf0" strokeDasharray="3 5" /><XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fill: "#64748b", fontSize: 11 }} /><YAxis tickLine={false} axisLine={false} tick={{ fill: "#64748b", fontSize: 11 }} /><Tooltip /><Legend /><Line type="monotone" dataKey="current" name="本期" stroke={chartPalette[0]} strokeWidth={2} dot={{ r: 2 }} /><Line type="monotone" dataKey="previous" name="同期" stroke="#94A3B8" strokeWidth={1.5} strokeDasharray="5 4" dot={false} /></LineChart></ResponsiveContainer></div> : <p className="business-empty-hint">当前范围暂无入驻企业</p>}</div>}
        {chartConfig.includes("migrationTrend") && <div className="panoramic-chart-block"><strong>迁移趋势</strong>{scopedMigration.length ? <div className="business-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={migrationTrend} margin={{ left: 0, right: 12, top: 8, bottom: 8 }}><CartesianGrid vertical={false} stroke="#e7ebf0" strokeDasharray="3 5" /><XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fill: "#64748b", fontSize: 11 }} /><YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: "#64748b", fontSize: 11 }} /><Tooltip /><Bar dataKey="count" name="迁移企业数" radius={[4, 4, 0, 0]}>{migrationTrend.map((item, index) => <Cell key={item.month} fill={item.count >= 3 ? "#B8322E" : index % 3 === 2 ? "#5C8ED5" : chartPalette[0]} />)}</Bar></BarChart></ResponsiveContainer></div> : <p className="business-empty-hint">当前范围暂无迁移预警企业</p>}</div>}
      </div>
    </PageSection>
    <PageSection title="走访工单" description={`当前范围 ${scopedVisits.length} 条工单`}>
      <DataTable columns={visitColumns} data={scopedVisits} openRowDetails={false} />
    </PageSection>
    <PageSection title="迁移风险" description={`当前范围 ${riskView.length} 家预警企业`}>
      <DataTable columns={riskColumns} data={riskView} openRowDetails={false} />
    </PageSection>
    <PageSection title="园区运行监测" description={`${city} · 载体入驻与运营状态`}>
      <div className="business-toolbar"><NativeSelect label="按区域筛选园区运行表" value={district} onChange={setDistrict} options={districts} /></div>
      <DataTable columns={campusColumns} data={parksView} detailTitle="园区运行概况" />
    </PageSection>
    <ConfigDialog open={kpiOpen} onOpenChange={setKpiOpen} title="看板配置" options={kpiOptions} value={kpiConfig} onChange={(next) => saveConfig("youshu-panoramic-kpi", next, setKpiConfig)} />
    <ConfigDialog open={reportOpen} onOpenChange={setReportOpen} title="指标定制" options={reportOptions} value={reportConfig} onChange={(next) => saveConfig("youshu-panoramic-report", next, setReportConfig)} />
    <ConfigDialog open={chartOpen} onOpenChange={setChartOpen} title="配置序列" options={chartOptions} value={chartConfig} onChange={(next) => saveConfig("youshu-panoramic-charts", next, setChartConfig)} />
  </div>;
}