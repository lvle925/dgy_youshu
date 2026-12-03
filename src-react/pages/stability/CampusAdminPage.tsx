import { ActionButton } from "@/app/AccessContext";
import { useMemo, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Building2, Download, Plus, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DataTable, InlineProgress, type DataColumn } from "@/../src/components/shared/DataTable";
import { MetricCard } from "@/../src/components/shared/MetricCard";
import { StatBar } from "@/../src/components/shared/StatBar";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { campusList, companies, districts, platformUsers } from "../../../src/data/mock.js";
import { useCurrentCity } from "@/app/CityContext";
import { isShanghaiArea } from "@/lib/cityData";
import { useBusinessCollection } from "@/lib/useBusinessCollection";
import { useReportExport } from "@/app/ReportQueue";
import { buildingsFor, campusRoles, campusStaffFor, type Building, type CampusStaff } from "@/lib/stabilityData";
import { FormDialog, FormField, InlineError, NativeSelect, PageHeading, PageSection, SearchField, SectionTabs, StatusValue } from "@/pages/PagePrimitives";
import "./CampusAdminPage.css";

type Row = Record<string, any> & { id: string | number };
const companyPool = companies.map((item: { name: string }) => item.name);

export function CampusAdminPage() {
  const data = useBusinessCollection<Row>({ key: "youshu-campus-list", seed: campusList, apiCollection: "campusList" });
  const { city } = useCurrentCity();
  const navigate = useNavigate();
  const enqueue = useReportExport();
  const [tab, setTab] = useState("carriers");
  const [keyword, setKeyword] = useState("");
  const [district, setDistrict] = useState("");
  const [status, setStatus] = useState("");
  const [view, setView] = useState("table");
  const [selected, setSelected] = useState<Row | null>(null);
  const [editing, setEditing] = useState<Row | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState({ name: "", district: "", buildings: "", enterprises: "", area: "", occupancy: "", manager: "", status: "运营中" });
  const campuses = isShanghaiArea(city) ? data.rows.filter(row => city === "上海市" || row.district === city) : [];
  const filtered = campuses.filter((row) => (!keyword || String(row.name).includes(keyword)) && (!district || row.district === district) && (!status || row.status === status));

  const [buildingKeyword, setBuildingKeyword] = useState("");
  const [buildingTab, setBuildingTab] = useState("list");
  const [extraBuildings, setExtraBuildings] = useState<Building[]>([]);
  const [buildingFormOpen, setBuildingFormOpen] = useState(false);
  const [buildingForm, setBuildingForm] = useState({ name: "", campus: "", leaseForm: "整租", totalArea: "", status: "空置" });
  const buildingImport = useRef<HTMLInputElement>(null);
  const buildings = useMemo(() => [...buildingsFor(campuses as any, companyPool), ...extraBuildings], [campuses, extraBuildings]);
  const shownBuildings = buildings.filter(row => !buildingKeyword || row.name.includes(buildingKeyword) || row.campus.includes(buildingKeyword));
  const buildingCounts = {
    total: shownBuildings.length,
    settled: shownBuildings.filter(row => row.status === "已入住").length,
    vacant: shownBuildings.filter(row => row.status === "空置").length,
    rented: shownBuildings.filter(row => row.status === "已出租").length,
  };

  const [staff, setStaff] = useState<CampusStaff[]>(() => campusStaffFor(campusList as any, platformUsers));
  const [staffKeyword, setStaffKeyword] = useState("");
  const [staffCampus, setStaffCampus] = useState("");
  const [staffRole, setStaffRole] = useState("");
  const [staffSuperior, setStaffSuperior] = useState("");
  const [staffStatus, setStaffStatus] = useState("");
  const [staffFormOpen, setStaffFormOpen] = useState(false);
  const [staffForm, setStaffForm] = useState({ name: "", campus: "", role: "", superior: "", account: "", status: "启用" });
  const shownStaff = staff.filter(row => (!staffKeyword || row.name.includes(staffKeyword)) && (!staffCampus || row.campus === staffCampus) && (!staffRole || row.role === staffRole) && (!staffSuperior || row.superior === staffSuperior) && (!staffStatus || row.status === staffStatus));

  const [roleRows, setRoleRows] = useState(campusRoles);

  const columns: DataColumn<Row>[] = [
    { key: "name", header: "园区载体", sortable: true, primary: true, subtext: row => `${row.district || "区域待补充"} · 运营负责人 ${row.manager || "待分配"}` },
    { key: "address", header: "园区地址", cell: row => row.address || `${row.district || "上海市"}产业载体园区` },
    { key: "addressMonitor", header: "地址监控", cell: row => <StatusValue value={row.addressMonitor === false ? "未开启" : "监控中"} /> },
    { key: "fence", header: "电子围栏", cell: row => <StatusValue value={row.fence === "未配置" || !row.fence ? "未绘制" : "已绘制"} /> },
    { key: "enterprises", header: "入驻企业 / 入驻率", sortable: true, cell: row => <span className="campus-occupancy-cell"><b>{row.enterprises ?? 0} 家</b><InlineProgress value={Number(row.occupancy ?? 0)} label={`${row.occupancy ?? 0}%`} /></span> },
    { key: "areaMu", header: "占地面积（亩）", sortable: true, cell: row => row.areaMu ?? Math.round(parseFloat(String(row.area ?? "0")) * 1500) },
    { key: "status", header: "状态", cell: row => <StatusValue value={row.status} /> },
    { key: "action", header: "操作", cell: row => <ActionButton action="编辑" size="sm" variant="outline" onClick={() => openEdit(row)}>编辑</ActionButton> },
  ];
  function openEdit(row?: Row) { setEditing(row ?? null); setForm(row ? { name: row.name, district: row.district, buildings: String(row.buildings ?? ""), enterprises: String(row.enterprises ?? ""), area: row.area ?? "", occupancy: String(row.occupancy ?? ""), manager: row.manager ?? "", status: row.status ?? "运营中" } : { name: "", district: city, buildings: "", enterprises: "", area: "", occupancy: "", manager: "", status: "运营中" }); setFormOpen(true); }
  async function saveCampus(event: FormEvent<HTMLFormElement>) { event.preventDefault(); if (!form.name.trim()) return toast.warning("请填写园区名称"); const payload = { ...form, buildings: Number(form.buildings) || 0, enterprises: Number(form.enterprises) || 0, occupancy: Number(form.occupancy) || 0 }; try { if (editing) await data.updateRecord(editing.id, payload); else await data.createRecord(payload as Omit<Row, "id">); setFormOpen(false); toast.success(editing ? "园区信息已更新" : "园区已创建"); } catch (cause) { toast.error(cause instanceof Error ? cause.message : "园区保存失败"); } }

  function saveBuilding(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!buildingForm.name.trim() || !buildingForm.campus) return toast.warning("请填写楼宇名称并选择园区载体");
    const campus = campuses.find(row => row.name === buildingForm.campus);
    const totalArea = Number(buildingForm.totalArea) || 12000;
    setExtraBuildings(current => [...current, {
      id: `LOCAL-B${Date.now()}`, name: buildingForm.name.trim(), campus: buildingForm.campus, district: campus?.district ?? "",
      properties: 1, settled: 0, occupancy: 0, totalArea, wholeArea: Math.round(totalArea * 0.4),
      leaseForm: buildingForm.leaseForm, status: buildingForm.status, floors: 12, height: "4.2 m", load: "300 kg/㎡", elevators: 4, enterprises: [],
    }]);
    setBuildingFormOpen(false);
    toast.success("楼宇已创建");
  }
  async function importBuildings(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const lines = (await file.text()).replace(/^﻿/, "").trim().split(/\r?\n/).slice(1).filter(line => line.trim());
      const added = lines.map((line, index) => {
        const [name, campus, status] = line.split(",").map(cell => cell.trim());
        return {
          id: `IMP-B${Date.now()}-${index}`, name, campus, district: campuses.find(row => row.name === campus)?.district ?? "",
          properties: 1, settled: 0, occupancy: 0, totalArea: 10000, wholeArea: 4000, leaseForm: "整租",
          status: status || "空置", floors: 10, height: "4.0 m", load: "250 kg/㎡", elevators: 2, enterprises: [],
        } as Building;
      }).filter(row => row.name && row.campus);
      if (!added.length) throw new Error("CSV 未包含有效楼宇行（楼宇名称,园区载体,状态）");
      setExtraBuildings(current => [...current, ...added]);
      toast.success(`已导入 ${added.length} 栋楼宇`);
    } catch (cause) { toast.error(cause instanceof Error ? cause.message : "导入失败"); }
    finally { event.target.value = ""; }
  }

  function saveStaff(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!staffForm.name.trim() || !staffForm.campus) return toast.warning("请填写姓名并选择园区载体");
    setStaff(current => [...current, { ...staffForm, id: `LOCAL-S${Date.now()}`, created: new Date().toLocaleDateString("sv-SE"), disabledAt: "" }]);
    setStaffFormOpen(false);
    toast.success("园区员工已创建");
  }

  const buildingColumns: DataColumn<Building>[] = [
    { key: "name", header: "楼宇", primary: true, subtext: row => row.campus },
    { key: "properties", header: "物业数", sortable: true },
    { key: "settled", header: "已入驻", sortable: true },
    { key: "occupancy", header: "入驻率", sortable: true, cell: row => <InlineProgress value={row.occupancy} label={`${row.occupancy}%`} /> },
    { key: "totalArea", header: "总面积（㎡）", sortable: true, cell: row => row.totalArea.toLocaleString() },
    { key: "wholeArea", header: "整栋面积（㎡）", cell: row => row.wholeArea.toLocaleString() },
    { key: "leaseForm", header: "租赁形式" },
    { key: "status", header: "状态", cell: row => <StatusValue value={row.status} /> },
  ];

  return <div className="business-page">
    <PageHeading title="园区管理" description="维护园区载体、楼宇、组织与角色信息" source={data.source} actions={tab === "carriers" ? <ActionButton action="新增" onClick={() => openEdit()}><Plus data-icon="inline-start" />新增园区</ActionButton> : tab === "buildings" ? <ActionButton action="新增" onClick={() => { setBuildingForm({ name: "", campus: campuses[0]?.name ?? "", leaseForm: "整租", totalArea: "", status: "空置" }); setBuildingFormOpen(true); }}><Plus data-icon="inline-start" />新增楼宇</ActionButton> : tab === "staff" ? <ActionButton action="新增" onClick={() => { setStaffForm({ name: "", campus: campuses[0]?.name ?? "", role: "招商专员", superior: campuses[0]?.manager ?? "", account: "", status: "启用" }); setStaffFormOpen(true); }}><Plus data-icon="inline-start" />新增员工</ActionButton> : undefined} />
    <InlineError message={data.source === "unavailable" ? data.error || "数据服务暂不可用，请稍后重试" : undefined} onRetry={() => void data.refresh()} />
    <PageSection title="园区管理视图">
      <SectionTabs value={tab} onChange={setTab} items={[{ key: "carriers", label: "载体管理", count: campuses.length }, { key: "buildings", label: "楼宇管理", count: buildings.length }, { key: "staff", label: "组织管理", count: staff.length }, { key: "roles", label: "角色管理", count: roleRows.length }]} />
      {tab === "carriers" && <>
        <StatBar scope={keyword || district || status ? "当前筛选结果" : "全库总量"} items={[{ label: "园区载体", value: filtered.length, suffix: "个" }, { label: "楼宇", value: filtered.reduce((sum, row) => sum + Number(row.buildings || 0), 0), suffix: "栋" }, { label: "入驻企业", value: filtered.reduce((sum, row) => sum + Number(row.enterprises || 0), 0), suffix: "家" }, { label: "平均入驻率", value: filtered.length ? (filtered.reduce((sum, row) => sum + Number(row.occupancy || 0), 0) / filtered.length).toFixed(1) : "0.0", suffix: "%", tone: "success" }, { label: "运营中", value: filtered.filter((row) => row.status === "运营中").length, suffix: "个" }]} />
        <div className="business-toolbar"><SearchField value={keyword} onChange={setKeyword} placeholder="搜索园区名称" /><NativeSelect label="所在区域" value={district} onChange={setDistrict} options={districts} /><NativeSelect label="运营状态" value={status} onChange={setStatus} options={["运营中", "建设中", "暂停运营"]} /><div className="business-view-switch"><Button size="sm" variant={view === "card" ? "default" : "outline"} onClick={() => setView("card")}>卡片</Button><Button size="sm" variant={view === "table" ? "default" : "outline"} onClick={() => setView("table")}>列表</Button></div></div>
        {view === "table" ? <DataTable columns={columns} data={filtered} openRowDetails={false} onRowClick={setSelected} detailTitle="园区详情" /> : <div className="campus-card-grid">{filtered.map((row) => <article key={row.id} className="campus-card"><button type="button" className="campus-card-main" onClick={() => setSelected(row)}><div><span className="campus-card-icon"><Building2 /></span><StatusValue value={row.status} /></div><strong>{row.name}</strong><small>{row.district} · 运营负责人 {row.manager}</small><div className="campus-card-values"><span><b>{row.buildings}</b>栋楼宇</span><span><b>{row.enterprises}</b>家企业</span><span><b>{row.occupancy}%</b>入驻率</span></div><div className="park-occupancy"><i style={{ width: `${Math.min(100, Number(row.occupancy))}%` }} /></div></button><div className="campus-card-actions"><Button size="sm" variant="outline" onClick={() => { setTab("buildings"); setBuildingKeyword(row.name); }}>楼宇管理</Button><ActionButton action="编辑" size="sm" variant="ghost" onClick={() => openEdit(row)}>编辑</ActionButton></div></article>)}</div>}
        {!filtered.length && <p className="business-empty-hint">{city} 暂无园区载体数据</p>}
      </>}
      {tab === "buildings" && <>
        <SectionTabs value={buildingTab} onChange={setBuildingTab} items={[{ key: "design", label: "设计中", count: shownBuildings.filter(row => row.status === "设计中").length }, { key: "list", label: "列表", count: shownBuildings.length }, { key: "features", label: "楼宇特征", count: shownBuildings.length }, { key: "enterprises", label: "企业信息", count: shownBuildings.reduce((sum, row) => sum + row.enterprises.length, 0) }]} />
        <div className="business-toolbar">
          <SearchField value={buildingKeyword} onChange={setBuildingKeyword} placeholder="搜索楼宇或园区名称" />
          <input ref={buildingImport} type="file" accept=".csv,text/csv" className="sr-only" onChange={event => void importBuildings(event)} />
          <ActionButton action="新增" variant="outline" onClick={() => buildingImport.current?.click()}><Upload data-icon="inline-start" />导入</ActionButton>
          <ActionButton action="导出" variant="outline" onClick={() => enqueue("楼宇台账.csv", [{ header: "楼宇", value: row => row.name }, { header: "园区载体", value: row => row.campus }, { header: "物业数", value: row => row.properties }, { header: "已入驻", value: row => row.settled }, { header: "入驻率", value: row => row.occupancy }, { header: "总面积", value: row => row.totalArea }, { header: "整栋面积", value: row => row.wholeArea }, { header: "租赁形式", value: row => row.leaseForm }, { header: "状态", value: row => row.status }], shownBuildings)}><Download data-icon="inline-start" />导出</ActionButton>
        </div>
        <p className="campus-building-summary">共 {buildingCounts.total} 栋楼，已入住 {buildingCounts.settled} 栋，空置 {buildingCounts.vacant} 栋，已出租 {buildingCounts.rented} 栋</p>
        {buildingTab === "list" && <div className="campus-building-grid">{shownBuildings.map(row => <article className="campus-building-card" key={row.id}><div><strong>{row.name}</strong><StatusValue value={row.status} /></div><small>{row.campus}</small><div className="campus-building-values"><span><b>{row.properties}</b>物业数</span><span><b>{row.settled}</b>已入驻</span><span><b>{row.occupancy}%</b>入驻率</span><span><b>{row.totalArea.toLocaleString()}</b>总面积㎡</span><span><b>{row.wholeArea.toLocaleString()}</b>整栋面积㎡</span><span><b>{row.leaseForm}</b>租赁形式</span></div><div className="park-occupancy"><i style={{ width: `${row.occupancy}%` }} /></div></article>)}</div>}
        {buildingTab === "design" && <DataTable columns={buildingColumns} data={shownBuildings.filter(row => row.status === "设计中")} openRowDetails={false} />}
        {buildingTab === "features" && <DataTable columns={[{ key: "name", header: "楼宇", primary: true, subtext: row => row.campus }, { key: "floors", header: "楼层", sortable: true }, { key: "height", header: "层高" }, { key: "load", header: "承重" }, { key: "elevators", header: "电梯数", sortable: true }, { key: "leaseForm", header: "租赁形式" }]} data={shownBuildings} openRowDetails={false} />}
        {buildingTab === "enterprises" && <DataTable columns={[{ key: "company", header: "企业", primary: true }, { key: "building", header: "楼宇" }, { key: "campus", header: "园区载体" }, { key: "area", header: "使用面积（㎡）" }]} data={shownBuildings.flatMap(row => row.enterprises.map((company, index) => ({ id: `${row.id}-E${index}`, company, building: row.name, campus: row.campus, area: 300 + (index * 137) % 1200 })))} openRowDetails={false} />}
        {!shownBuildings.length && <p className="business-empty-hint">当前筛选暂无楼宇</p>}
      </>}
      {tab === "staff" && <>
        <div className="business-toolbar">
          <SearchField value={staffKeyword} onChange={setStaffKeyword} placeholder="搜索姓名" />
          <NativeSelect label="园区载体" value={staffCampus} onChange={setStaffCampus} options={campuses.map(row => String(row.name))} />
          <NativeSelect label="园区角色" value={staffRole} onChange={setStaffRole} options={campusRoles.map(row => row.name)} />
          <NativeSelect label="所属上级" value={staffSuperior} onChange={setStaffSuperior} options={[...new Set(staff.map(row => row.superior))]} />
          <NativeSelect label="园区状态" value={staffStatus} onChange={setStaffStatus} options={["启用", "停用"]} />
        </div>
        <DataTable columns={[
          { key: "name", header: "姓名", primary: true },
          { key: "campus", header: "园区载体" },
          { key: "role", header: "角色" },
          { key: "superior", header: "上级" },
          { key: "account", header: "绑定账号" },
          { key: "status", header: "状态", cell: row => <StatusValue value={row.status} /> },
          { key: "created", header: "创建日期", sortable: true },
          { key: "disabledAt", header: "停用日期", cell: row => row.disabledAt || "—" },
          { key: "action", header: "操作", cell: row => <div className="table-action-buttons"><ActionButton action="编辑" size="sm" variant="ghost" onClick={() => setStaff(current => current.map(item => item.id === row.id ? { ...item, status: item.status === "启用" ? "停用" : "启用", disabledAt: item.status === "启用" ? new Date().toLocaleDateString("sv-SE") : "" } : item))}>{row.status === "启用" ? "停用" : "启用"}</ActionButton><ActionButton action="删除" size="sm" variant="ghost" onClick={() => setStaff(current => current.filter(item => item.id !== row.id))}>删除</ActionButton></div> },
        ]} data={shownStaff} openRowDetails={false} />
      </>}
      {tab === "roles" && <DataTable columns={[
        { key: "name", header: "角色名称", primary: true },
        { key: "status", header: "状态", cell: row => <StatusValue value={row.status} /> },
        { key: "created", header: "创建时间", sortable: true },
        { key: "action", header: "操作", cell: row => <ActionButton action="编辑" size="sm" variant="ghost" onClick={() => setRoleRows(current => current.map(item => item.id === row.id ? { ...item, status: item.status === "启用" ? "停用" : "启用" } : item))}>{row.status === "启用" ? "停用" : "启用"}</ActionButton> },
      ]} data={roleRows} openRowDetails={false} />}
    </PageSection>

    <FormDialog open={formOpen} onOpenChange={setFormOpen} title={editing ? "编辑园区" : "新增园区"} onSubmit={saveCampus}><FormField label="园区名称" required><Input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required /></FormField><FormField label="所在区域"><NativeSelect bare label="所在区域" allowEmpty={false} value={form.district || city} onChange={(value) => setForm({ ...form, district: value })} options={districts} /></FormField><FormField label="楼宇数量"><Input type="number" min={0} value={form.buildings} onChange={(event) => setForm({ ...form, buildings: event.target.value })} /></FormField><FormField label="入驻企业"><Input type="number" min={0} value={form.enterprises} onChange={(event) => setForm({ ...form, enterprises: event.target.value })} /></FormField><FormField label="载体面积"><Input value={form.area} onChange={(event) => setForm({ ...form, area: event.target.value })} /></FormField><FormField label="入驻率 %"><Input type="number" min="0" max="100" value={form.occupancy} onChange={(event) => setForm({ ...form, occupancy: event.target.value })} /></FormField><FormField label="运营负责人"><NativeSelect bare label="运营负责人" allowEmpty={false} value={form.manager || platformUsers[0] || ""} onChange={(value) => setForm({ ...form, manager: value })} options={platformUsers} /></FormField><FormField label="运营状态"><NativeSelect bare label="运营状态" allowEmpty={false} value={form.status} onChange={(value) => setForm({ ...form, status: value })} options={["运营中", "建设中", "暂停运营"]} /></FormField></FormDialog>
    <FormDialog open={buildingFormOpen} onOpenChange={setBuildingFormOpen} title="新增楼宇" onSubmit={saveBuilding}><FormField label="楼宇名称" required><Input value={buildingForm.name} onChange={event => setBuildingForm({ ...buildingForm, name: event.target.value })} required /></FormField><FormField label="园区载体" required><NativeSelect bare label="园区载体" allowEmpty={false} value={buildingForm.campus} onChange={value => setBuildingForm({ ...buildingForm, campus: value })} options={campuses.map(row => String(row.name))} /></FormField><FormField label="租赁形式"><NativeSelect bare label="租赁形式" allowEmpty={false} value={buildingForm.leaseForm} onChange={value => setBuildingForm({ ...buildingForm, leaseForm: value })} options={["整租", "散租"]} /></FormField><FormField label="总面积（㎡）"><Input type="number" min={0} value={buildingForm.totalArea} onChange={event => setBuildingForm({ ...buildingForm, totalArea: event.target.value })} /></FormField><FormField label="状态"><NativeSelect bare label="状态" allowEmpty={false} value={buildingForm.status} onChange={value => setBuildingForm({ ...buildingForm, status: value })} options={["空置", "已出租", "已入住", "设计中"]} /></FormField></FormDialog>
    <FormDialog open={staffFormOpen} onOpenChange={setStaffFormOpen} title="新增园区员工" onSubmit={saveStaff}><FormField label="姓名" required><Input value={staffForm.name} onChange={event => setStaffForm({ ...staffForm, name: event.target.value })} required /></FormField><FormField label="园区载体" required><NativeSelect bare label="园区载体" allowEmpty={false} value={staffForm.campus} onChange={value => setStaffForm({ ...staffForm, campus: value })} options={campuses.map(row => String(row.name))} /></FormField><FormField label="园区角色"><NativeSelect bare label="园区角色" allowEmpty={false} value={staffForm.role} onChange={value => setStaffForm({ ...staffForm, role: value })} options={campusRoles.map(row => row.name)} /></FormField><FormField label="所属上级"><Input value={staffForm.superior} onChange={event => setStaffForm({ ...staffForm, superior: event.target.value })} /></FormField><FormField label="绑定账号"><Input value={staffForm.account} onChange={event => setStaffForm({ ...staffForm, account: event.target.value })} /></FormField><FormField label="状态"><NativeSelect bare label="状态" allowEmpty={false} value={staffForm.status} onChange={value => setStaffForm({ ...staffForm, status: value })} options={["启用", "停用"]} /></FormField></FormDialog>

    <Sheet open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}><SheetContent side="right" className="business-detail-sheet"><SheetHeader><SheetTitle>{selected?.name}</SheetTitle><SheetDescription>{selected?.district} · 园区运营</SheetDescription></SheetHeader>{selected && <><div className="business-metric-grid compact"><MetricCard title="楼宇" value={selected.buildings} /><MetricCard title="企业" value={selected.enterprises} /><MetricCard title="面积" value={selected.area} /><MetricCard title="入驻率" value={selected.occupancy === undefined || selected.occupancy === null || selected.occupancy === "" ? "—" : `${selected.occupancy}%`} /></div><dl className="business-detail-list"><div><dt>占地面积</dt><dd>{selected.area || "—"}</dd></div><div><dt>地址监控</dt><dd>{selected.addressMonitor === false ? "未开启" : "监控中"}</dd></div><div><dt>电子围栏</dt><dd>{selected.fence === "未配置" || !selected.fence ? "未绘制" : "已绘制"}</dd></div><div><dt>相关人员</dt><dd>{Array.isArray(selected.staff) ? selected.staff.join("、") : selected.staff || selected.manager || "—"}</dd></div></dl><PageSection title="楼宇清单" description="园区空间信息"><DataTable columns={buildingColumns} data={buildings.filter(row => row.campus === selected.name)} openRowDetails={false} /></PageSection><Button variant="outline" onClick={() => { const campus = selected; setSelected(null); navigate("/myCampus/corporateArchives/index", { state: { park: campus.name } }); }}>查看企业档案</Button></>}</SheetContent></Sheet>
  </div>;
}