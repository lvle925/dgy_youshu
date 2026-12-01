import { ActionButton } from "@/app/AccessContext";
import { useMemo, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Building2, Download, FileText, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DataTable, InlineProgress, TagPills, type DataColumn } from "@/../src/components/shared/DataTable";
import { MetricCard } from "@/../src/components/shared/MetricCard";
import { StatBar } from "@/../src/components/shared/StatBar";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { districts, parks, companies } from "../../../src/data/mock.js";
import { useBusinessCollection } from "@/lib/useBusinessCollection";
import { getParkCategory, streetTownRecords } from "@/lib/parksBuildingsData";
import { FormDialog, FormField, NativeSelect, PageHeading, PageSection, SearchField, SectionTabs, StatusValue } from "@/pages/PagePrimitives";

type Row = Record<string, any> & { id: string | number };
const parkTabs = ["开发区", "街镇", "产业园区", "产业载体"];

export function ParksBuildingsPage() {
  const data = useBusinessCollection<Row>({ key: "youshu-parks-buildings", seed: parks, apiCollection: "parksBuildings" });
  const companyData = useBusinessCollection<Row>({ key: "youshu-parks-companies", seed: companies, apiCollection: "companyArchives" });
  const navigate = useNavigate();
  const [tab, setTab] = useState("产业载体");
  const [keyword, setKeyword] = useState("");
  const [district, setDistrict] = useState("");
  const [type, setType] = useState("");
  const [buildingRange, setBuildingRange] = useState("");
  const [enterpriseRange, setEnterpriseRange] = useState("");
  const [operatingRange, setOperatingRange] = useState("");
  const [customRanges, setCustomRanges] = useState<Record<string, { min: string; max: string }>>({});
  const [view, setView] = useState<"card" | "table">("card");
  const [detail, setDetail] = useState<Row | null>(null);
  const [report, setReport] = useState<Row | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState({ name: "", district: "浦东新区", type: "特色产业园", address: "", area: "", buildings: "", enterprises: "", occupancy: "" });
  const parkRows = useMemo(() => {
    const sourceRows = data.source !== "loading" && data.rows.length === 0
      ? [...parks, ...streetTownRecords] as Row[]
      : data.rows;
    const categorizedRows = sourceRows.map((row): Row => ({ ...row, category: getParkCategory(row) }));
    if (categorizedRows.some((row) => row.category === "街镇")) return categorizedRows;
    return [...categorizedRows, ...streetTownRecords.map((row): Row => ({ ...row, category: getParkCategory(row) }))];
  }, [data.rows, data.source]);
  const companyRows = companyData.source !== "loading" && companyData.rows.length === 0
    ? companies as Row[]
    : companyData.rows;
  const filtered = useMemo(() => parkRows.filter((row) => {
    const buildings = Number(row.buildings ?? 0);
    const enterprises = Number(row.enterprises ?? 0);
    const operating = Number(row.operatingEnterprises ?? Math.round(enterprises * 0.92));
    const rangeMatch = (value: number, range: string, small: number, medium: number, key: string) => {
      if (!range) return true;
      if (range === "自定义") {
        const { min = "", max = "" } = customRanges[key] ?? {};
        return (min === "" || value >= Number(min)) && (max === "" || value <= Number(max));
      }
      return range === "低" ? value < small : range === "中" ? value >= small && value <= medium : value > medium;
    };
    return row.category === tab && (!keyword || String(row.name).includes(keyword)) && (!district || row.district === district) && (!type || row.type === type) && rangeMatch(buildings, buildingRange, 15, 30, "buildings") && rangeMatch(enterprises, enterpriseRange, 150, 350, "registered") && rangeMatch(operating, operatingRange, 150, 350, "operating");
  }), [buildingRange, customRanges, district, enterpriseRange, keyword, operatingRange, parkRows, tab, type]);
  async function addPark(event: FormEvent<HTMLFormElement>) { event.preventDefault(); if (!form.name.trim()) return toast.warning("请填写载体名称"); try { await data.createRecord({ ...form, buildings: Number(form.buildings) || 0, enterprises: Number(form.enterprises) || 0, occupancy: Number(form.occupancy) || 0 } as Omit<Row, "id">); setAddOpen(false); setForm({ ...form, name: "", address: "", area: "", buildings: "", enterprises: "", occupancy: "" }); toast.success("园区载体已保存"); } catch (cause) { toast.error(cause instanceof Error ? cause.message : "保存失败"); } }
  const directlyAssociatedCompanies = detail ? companyRows.filter((company) => company.park === detail.name) : [];
  const representativeCompanies = detail
    ? (directlyAssociatedCompanies.length
        ? directlyAssociatedCompanies
        : companyRows.filter((company) => company.district === detail.district)
      ).slice(0, 3)
    : [];
  const columns: DataColumn<Row>[] = [
    { key: "name", header: "载体名称", sortable: true, primary: true, subtext: (row) => `${row.district || "—"} · ${row.address || "地址待补充"}` },
    { key: "type", header: "载体类型", cell: (row) => <TagPills tags={[row.type, row.area].filter(Boolean)} max={2} /> },
    { key: "buildings", header: "楼宇数", sortable: true },
    { key: "area", header: "建筑面积" },
    { key: "enterprises", header: "注册企业数", sortable: true },
    { key: "operatingEnterprises", header: "经营企业数", sortable: true, cell: (row) => row.operatingEnterprises ?? Math.round(Number(row.enterprises ?? 0) * 0.92) },
    { key: "occupancy", header: "入驻率", sortable: true, cell: (row) => <InlineProgress value={Number(row.occupancy ?? 0)} label={`${row.occupancy ?? 0}%`} /> },
    { key: "report", header: "操作", cell: (row) => <Button size="sm" variant="outline" onClick={() => setReport(row)}><FileText data-icon="inline-start" />导出报告</Button> },
  ];
  function clearFilters() { setKeyword(""); setDistrict(""); setType(""); setBuildingRange(""); setEnterpriseRange(""); setOperatingRange(""); setCustomRanges({}); }
  return <div className="business-page parks-buildings-page"><PageHeading title="园区楼宇" description="管理开发区、街镇、产业园区与产业载体空间信息" source={data.source} actions={<ActionButton action="新增" onClick={() => setAddOpen(true)}><Plus data-icon="inline-start" />新增载体</ActionButton>} /><div className="business-metric-grid"><MetricCard title="载体总数" value={filtered.length} description="当前筛选范围" icon={<Building2 />} emphasis="primary" /><MetricCard title="楼宇总数" value={filtered.reduce((sum, row) => sum + Number(row.buildings || 0), 0)} description="已登记楼宇" variant="surface" /><MetricCard title="注册企业数" value={filtered.reduce((sum, row) => sum + Number(row.enterprises || 0), 0).toLocaleString()} description="园区企业总量" variant="surface" /><MetricCard title="经营企业数" value={filtered.reduce((sum, row) => sum + Number(row.operatingEnterprises ?? Math.round(Number(row.enterprises || 0) * 0.92)), 0).toLocaleString()} description="持续经营企业" variant="surface" /></div><PageSection title="园区空间清单" description="按照园区层级、行政区域和空间指标筛选载体"><SectionTabs items={parkTabs.map((item) => ({ key: item, label: item, count: parkRows.filter((row) => row.category === item).length }))} value={tab} onChange={setTab} /><div className="business-toolbar parks-filter-toolbar"><SearchField value={keyword} onChange={setKeyword} placeholder="搜索园区、楼宇或道路" /><NativeSelect label="行政区域" value={district} onChange={setDistrict} options={districts} /><NativeSelect label="园区类型" value={type} onChange={setType} options={["街镇", "特色产业园", "综合园区", "产业基地", "开发区"]} /><NativeSelect label="楼宇数" value={buildingRange} onChange={setBuildingRange} options={["低", "中", "高", "自定义"]} /><NativeSelect label="注册企业数" value={enterpriseRange} onChange={setEnterpriseRange} options={["低", "中", "高", "自定义"]} /><NativeSelect label="经营企业数" value={operatingRange} onChange={setOperatingRange} options={["低", "中", "高", "自定义"]} /><div className="business-view-switch"><Button size="sm" variant={view === "card" ? "default" : "outline"} onClick={() => setView("card")}>卡片</Button><Button size="sm" variant={view === "table" ? "default" : "outline"} onClick={() => setView("table")}>列表</Button></div>{(keyword || district || type || buildingRange || enterpriseRange || operatingRange) && <Button variant="ghost" size="sm" onClick={clearFilters}>重置筛选</Button>}</div><div className="park-custom-ranges">{([{ key: "buildings", label: "楼宇数", value: buildingRange }, { key: "registered", label: "注册企业数", value: enterpriseRange }, { key: "operating", label: "经营企业数", value: operatingRange }] as const).filter((item) => item.value === "自定义").map((item) => <div key={item.key}><span>{item.label}</span><Input type="number" min="0" aria-label={`${item.label}最小值`} placeholder="最小值" value={customRanges[item.key]?.min ?? ""} onChange={(event) => setCustomRanges((current) => ({ ...current, [item.key]: { min: event.target.value, max: current[item.key]?.max ?? "" } }))} /><span>至</span><Input type="number" min="0" aria-label={`${item.label}最大值`} placeholder="最大值" value={customRanges[item.key]?.max ?? ""} onChange={(event) => setCustomRanges((current) => ({ ...current, [item.key]: { min: current[item.key]?.min ?? "", max: event.target.value } }))} /></div>)}</div>{view === "table" ? <DataTable columns={columns} data={filtered} openRowDetails={false} onRowClick={setDetail} detailTitle="载体详情" /> : <div className="park-card-grid">{filtered.map((park) => <button key={park.id} type="button" className="park-card" onClick={() => setDetail(park)}><div className="park-card-top"><span className="park-card-icon"><Building2 /></span><StatusValue value={park.type} /></div><strong>{park.name}</strong><span className="park-card-address">{park.district} · {park.address}</span><div className="park-card-metrics"><span><b>{park.buildings}</b>栋楼宇</span><span><b>{park.enterprises}</b>家企业</span><span><b>{park.occupancy}%</b>入驻率</span></div><div className="park-occupancy"><i style={{ width: `${Math.min(100, Number(park.occupancy))}%` }} /></div></button>)}</div>}{!filtered.length && <div className="business-empty-hint"><Building2 /><strong>没有匹配的园区载体</strong><span>可重置区域、类型与空间指标后重新查找。</span><Button variant="outline" onClick={clearFilters}>重置筛选</Button></div>}</PageSection>
    <FormDialog open={addOpen} onOpenChange={setAddOpen} title="新增园区载体" onSubmit={addPark}><FormField label="载体名称" required><Input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required /></FormField><FormField label="所在区域"><NativeSelect bare label="所在区域" allowEmpty={false} value={form.district} onChange={(value) => setForm({ ...form, district: value })} options={districts} /></FormField><FormField label="载体类型"><NativeSelect bare label="载体类型" allowEmpty={false} value={form.type} onChange={(value) => setForm({ ...form, type: value })} options={["街镇", "特色产业园", "综合园区", "产业基地", "开发区"]} /></FormField><FormField label="地址"><Input value={form.address} onChange={(event) => setForm({ ...form, address: event.target.value })} /></FormField><FormField label="建筑面积"><Input value={form.area} onChange={(event) => setForm({ ...form, area: event.target.value })} placeholder="例如 12.6 万㎡" /></FormField><FormField label="楼宇数量"><Input type="number" min="0" value={form.buildings} onChange={(event) => setForm({ ...form, buildings: event.target.value })} /></FormField><FormField label="注册企业数"><Input type="number" min="0" value={form.enterprises} onChange={(event) => setForm({ ...form, enterprises: event.target.value })} /></FormField><FormField label="入驻率 %"><Input type="number" min="0" max="100" value={form.occupancy} onChange={(event) => setForm({ ...form, occupancy: event.target.value })} /></FormField></FormDialog>
    <Sheet open={Boolean(detail)} onOpenChange={(open) => !open && setDetail(null)}><SheetContent side="right" className="business-detail-sheet"><SheetHeader><SheetTitle>{detail?.name}</SheetTitle><SheetDescription>{detail?.district} · {detail?.type}</SheetDescription></SheetHeader>{detail && <><p className="business-detail-intro">{detail.intro || "园区载体信息"}</p><div className="business-metric-grid compact"><MetricCard title="建筑面积" value={detail.area || "待补充"} /><MetricCard title="楼宇数量" value={detail.buildings ?? "—"} /><MetricCard title="注册企业" value={detail.enterprises ?? "—"} /><MetricCard title="经营企业" value={detail.operatingEnterprises ?? Math.round(Number(detail.enterprises ?? 0) * 0.92)} /><MetricCard title="入驻率" value={`${detail.occupancy ?? 0}%`} /></div><p className="business-muted">{detail.address} · 运营负责人 {detail.manager || "待分配"}</p><PageSection title="代表企业"><div className="park-representative-list">{representativeCompanies.map((company) => <button type="button" key={company.id} onClick={() => navigate(`/subsidy/company/${company.id}`)}><span>{String(company.name).slice(0, 1)}</span><strong>{company.shortName || company.name}</strong><small>{company.industry} · {company.scale}企业</small></button>)}</div><Button variant="outline" onClick={() => navigate(`/subsidy/index`, detail.category === "街镇" ? { state: { region: detail.district } } : { state: { park: detail.name } })}>更多跳转</Button></PageSection><Button variant="outline" onClick={() => { const id = detail.id; setDetail(null); navigate(`/park/detail/${id}`); }}>查看园区详情</Button></>}</SheetContent></Sheet>
    <Dialog open={Boolean(report)} onOpenChange={(open) => !open && setReport(null)}><DialogContent className="park-report-dialog"><DialogHeader><DialogTitle>园区运营报告</DialogTitle><DialogDescription>报告内容根据当前园区空间档案生成</DialogDescription></DialogHeader>{report && <div className="park-report-preview"><div className="park-report-brand">有数计划 · 园区空间</div><h2>{report.name}</h2><p>{report.district} · {report.type} · {report.address}</p><div className="park-report-metrics"><span><strong>{report.buildings}</strong>楼宇</span><span><strong>{report.enterprises}</strong>注册企业</span><span><strong>{report.operatingEnterprises ?? Math.round(Number(report.enterprises ?? 0) * 0.92)}</strong>经营企业</span><span><strong>{report.occupancy}%</strong>入驻率</span></div><p>{report.intro || "园区载体运营概览与招商空间信息。"}</p></div>}<DialogFooter><Button variant="outline" onClick={() => setReport(null)}>关闭</Button><Button onClick={() => { window.print(); toast.success("报告已发送至打印预览"); }}><Download data-icon="inline-start" />打印 / 下载</Button></DialogFooter></DialogContent></Dialog>
  </div>;
}
