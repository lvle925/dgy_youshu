import { ActionButton } from "@/app/AccessContext";
import { useBusinessCollection } from "@/lib/useBusinessCollection";
import { DataTable, InlineProgress, TagPills, type DataColumn } from "@/../src/components/shared/DataTable";
import { DetailFields } from "@/../src/components/shared/DetailFields";
import { MetricCard } from "@/../src/components/shared/MetricCard";
import { StatusTag } from "@/../src/components/shared/StatusTag";
import { ChipFilter, matchesChipFilter, type ChipFilterValue } from "@/../src/components/shared/ChipFilter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useNavigate } from "react-router-dom";
import { Plus } from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { useReportExport } from "@/app/ReportQueue";
import { campusList, companies, platformUsers, policies } from "../../../src/data/mock.js";
import { useCurrentCity } from "@/app/CityContext";
import { isShanghaiArea } from "@/lib/cityData";
import { stableHash } from "@/lib/companyDetailData";
import { noticeExtra, remainingLabel, subsidyTypeOptions, policyRegionOptions } from "@/lib/policyExtraData";
import { annualReports, cultivationRows, cultivationTypes, expiryRows, type AnnualReport, type CultivationRow, type ExpiryRow } from "@/lib/stabilityData";
import { FormDialog, FormField, InlineError, NativeSelect, PageHeading, PageSection, SearchField, SectionTabs } from "@/pages/PagePrimitives";

type Row = Record<string, any> & { id: string | number };
const companyPool = companies.map((item: { name: string }) => item.name);
const scoreBands = ["85+", "70-84", "<70"];
const matchScore = (score: number, band: string) => band === "85+" ? score >= 85 : band === "70-84" ? score >= 70 && score < 85 : score < 70;
const cultivationGroups = [{ key: "type", label: "培育类型", options: cultivationTypes }];

export function GuaranteePage() {
  const { city } = useCurrentCity();
  const connected = isShanghaiArea(city);
  const enqueue = useReportExport();
  const navigate = useNavigate();
  const campusData = useBusinessCollection<Row>({ key: "youshu-campus-list", seed: campusList, apiCollection: "campusList" });
  const policyData = useBusinessCollection<Row>({ key: "youshu-guarantee-policies", seed: policies, apiCollection: "policies" });
  const campuses = connected ? campusData.rows.filter(row => city === "上海市" || row.district === city) : [];
  const campusNames = campuses.map(row => String(row.name));
  const [tab, setTab] = useState("annual");

  const annual = useMemo(() => connected ? annualReports(companyPool, campusList as any, platformUsers) : [], [connected]);
  const [annualYear, setAnnualYear] = useState("");
  const [annualStatus, setAnnualStatus] = useState("");
  const [annualPark, setAnnualPark] = useState("");
  const [annualOwner, setAnnualOwner] = useState("");
  const [annualKeyword, setAnnualKeyword] = useState("");
  const [annualDetail, setAnnualDetail] = useState<AnnualReport | null>(null);
  const annualFiltered = annual.filter(row => (!annualYear || String(row.year) === annualYear) && (!annualStatus || row.status === annualStatus) && (!annualPark || row.campus === annualPark) && (!annualOwner || row.owner === annualOwner) && (!annualKeyword || row.company.includes(annualKeyword)));
  const annualSubmitted = annual.filter(row => row.status === "已报送").length;
  const annualUnsent = annual.filter(row => row.status === "未报送").length;
  const annualOverdue = annual.filter(row => row.status === "逾期未报").length;

  const cultivation = useMemo(() => connected ? cultivationRows(companyPool, platformUsers) : [], [connected]);
  const [cultivationChips, setCultivationChips] = useState<ChipFilterValue>({});
  const [cultivationKeyword, setCultivationKeyword] = useState("");
  const [cultivationBand, setCultivationBand] = useState("");
  const [cultivationOwner, setCultivationOwner] = useState("");
  const cultivationFiltered = cultivation.filter(row => matchesChipFilter(row, cultivationGroups, cultivationChips, (item, key) => key === "type" ? item.type : undefined)
    && (!cultivationKeyword || row.company.includes(cultivationKeyword)) && (!cultivationBand || matchScore(row.score, cultivationBand)) && (!cultivationOwner || row.owner === cultivationOwner));

  const expiry = useMemo(() => connected ? expiryRows(companyPool, campusList as any, platformUsers) : [], [connected]);
  const [expiryKeyword, setExpiryKeyword] = useState("");
  const [expiryStatus, setExpiryStatus] = useState("");
  const [expiryOwner, setExpiryOwner] = useState("");
  const [expiryPark, setExpiryPark] = useState("");
  const expiryFiltered = expiry.filter(row => (!expiryKeyword || row.company.includes(expiryKeyword)) && (!expiryStatus || row.status === expiryStatus) && (!expiryOwner || row.owner === expiryOwner) && (!expiryPark || row.campus === expiryPark));

  const [matchKeyword, setMatchKeyword] = useState("");
  const [matchSubsidy, setMatchSubsidy] = useState("");
  const [matchRegion, setMatchRegion] = useState("");
  const [matchRemaining, setMatchRemaining] = useState("");
  const matchRows = useMemo(() => (connected ? policyData.rows : []).map(row => ({ id: row.id, row, extra: noticeExtra({ id: String(row.id) }) })), [connected, policyData.rows]);
  const offline = [policyData, campusData].find((item) => item.source === "unavailable");
  const matchFiltered = matchRows.filter(({ row, extra }) => (!matchKeyword || `${row.name} ${row.org}`.includes(matchKeyword))
    && (!matchSubsidy || extra.subsidyType === matchSubsidy) && (!matchRegion || extra.region === matchRegion)
    && (!matchRemaining || (matchRemaining === "已截止" ? extra.remainingDays < 0 : extra.remainingDays >= 0)));

  function exportCurrent() {
    if (tab === "annual") enqueue("年报申报台账.csv", [{ header: "企业名称", value: row => row.company }, { header: "所属园区", value: row => row.campus }, { header: "负责人", value: row => row.owner }, { header: "报送年度", value: row => row.year }, { header: "年报状态", value: row => row.status }, { header: "报送日期", value: row => row.date }, { header: "注册地址", value: row => row.address }], annualFiltered);
    else if (tab === "cultivation") enqueue("科技企业培育台账.csv", [{ header: "企业代码", value: row => row.code }, { header: "企业", value: row => row.company }, { header: "培育类型", value: row => row.type }, { header: "打分卡", value: row => row.score }, { header: "负责人", value: row => row.owner }, { header: "培育建议", value: row => row.suggestion }], cultivationFiltered);
    else if (tab === "expiry") enqueue("政策到期提醒.csv", [{ header: "企业名称", value: row => row.company }, { header: "获批政策", value: row => row.policy }, { header: "获批日期", value: row => row.approved }, { header: "到期日期", value: row => row.expiry }, { header: "剩余天数", value: row => row.remaining }, { header: "所属园区", value: row => row.campus }, { header: "负责人", value: row => row.owner }], expiryFiltered);
    else if (tab === "match") enqueue("政策智能匹配.csv", [{ header: "文件标题", value: ({ row }) => row.name }, { header: "组织部门", value: ({ row }) => row.org }, { header: "补贴类型", value: ({ extra }) => extra.subsidyType }, { header: "发布日期", value: ({ row }) => row.date }, { header: "申报截止", value: ({ extra }) => extra.deadline }, { header: "剩余天数", value: ({ extra }) => extra.remainingDays }], matchFiltered);
  }

  return <div className="business-page">
    <PageHeading title="企服保障" description="年报申报、科技企业培育、政策到期提醒与政策智能匹配" source={policyData.source} actions={<ActionButton action="导出" variant="outline" onClick={exportCurrent}>导出台账</ActionButton>} />
    <InlineError message={offline ? offline.error || "数据服务暂不可用，请稍后重试" : undefined} onRetry={() => { void policyData.refresh(); void campusData.refresh(); }} />
    <PageSection title="企服保障视图">
      <SectionTabs value={tab} onChange={setTab} items={[{ key: "annual", label: "年报申报", count: annual.length }, { key: "cultivation", label: "科技企业培育", count: cultivation.length }, { key: "expiry", label: "政策到期提醒", count: expiry.length }, { key: "match", label: "政策智能匹配", count: matchRows.length }, { key: "requests", label: "诉求督办" }]} />
      {tab === "annual" && <>
        <div className="business-metric-grid five">
          <MetricCard title="未申报总数" value={annualUnsent + annualOverdue} emphasis="primary" />
          <MetricCard title="已报送" value={annualSubmitted} />
          <MetricCard title="未报送" value={annualUnsent} />
          <MetricCard title="逾期未报" value={annualOverdue} hint={<StatusTag value="高风险" tone="danger" />} />
          <MetricCard title="申报率" value={annual.length ? `${(annualSubmitted / annual.length * 100).toFixed(2)}%` : "0%"} />
        </div>
        <div className="business-toolbar">
          <small className="form-help">数据更新 {new Date().getFullYear()} 年 · 全局</small>
          <NativeSelect label="报送年度" value={annualYear} onChange={setAnnualYear} options={["2025", "2026"]} />
          <NativeSelect label="报送状态" value={annualStatus} onChange={setAnnualStatus} options={["已报送", "未报送", "逾期未报"]} />
          <NativeSelect label="所属园区" value={annualPark} onChange={setAnnualPark} options={campusNames} />
          <NativeSelect label="负责人" value={annualOwner} onChange={setAnnualOwner} options={platformUsers} />
          <SearchField value={annualKeyword} onChange={setAnnualKeyword} placeholder="搜索企业名称" />
        </div>
        <DataTable columns={[
          { key: "company", header: "企业名称", primary: true, sortable: true },
          { key: "campus", header: "所属园区" },
          { key: "owner", header: "负责人" },
          { key: "status", header: "年报状态", cell: row => <StatusTag value={row.status} tone={row.status === "已报送" ? "success" : row.status === "逾期未报" ? "danger" : "warning"} /> },
          { key: "date", header: "报送日期", sortable: true, cell: row => row.date || "—" },
          { key: "history", header: "报送历史", cell: row => `${row.history} 次` },
          { key: "address", header: "注册地址" },
          { key: "action", header: "操作", cell: row => <ActionButton action="编辑" size="sm" variant="ghost" onClick={() => setAnnualDetail(row)}>详情</ActionButton> },
        ] as DataColumn<AnnualReport>[]} data={annualFiltered} openRowDetails={false} />
        {!connected && <p className="business-empty-hint">{city} 暂未接入企服保障数据</p>}
      </>}
      {tab === "cultivation" && <>
        <ChipFilter groups={cultivationGroups} value={cultivationChips} onChange={setCultivationChips} onSearch={setCultivationKeyword} onReset={() => { setCultivationChips({}); setCultivationKeyword(""); }} keywordPlaceholder="搜索企业名称" />
        <div className="business-toolbar">
          <NativeSelect label="匹配度" value={cultivationBand} onChange={setCultivationBand} options={scoreBands} />
          <NativeSelect label="负责人" value={cultivationOwner} onChange={setCultivationOwner} options={platformUsers} />
        </div>
        <DataTable columns={[
          { key: "code", header: "企业代码" },
          { key: "company", header: "企业", primary: true, sortable: true },
          { key: "tags", header: "已获标签", cell: row => <TagPills tags={row.tags} max={2} /> },
          { key: "score", header: "打分卡", sortable: true, cell: row => <span className="campus-occupancy-cell"><b>{row.score}</b><InlineProgress value={row.score} label={`${row.score} 分`} /></span> },
          { key: "suggestion", header: "培育建议" },
        ] as DataColumn<CultivationRow>[]} data={cultivationFiltered} openRowDetails={false} />
        {!connected && <p className="business-empty-hint">{city} 暂未接入企服保障数据</p>}
      </>}
      {tab === "expiry" && <>
        <div className="business-metric-grid">
          {cultivationTypes.map(type => <MetricCard key={type} title={`距离${type}到期`} value={expiry.filter(row => row.type === type && row.remaining >= 0 && row.remaining <= 365).length} hint={`比去年增长 ${1 + stableHash(type) % 6} 家`} />)}
        </div>
        <div className="business-toolbar">
          <SearchField value={expiryKeyword} onChange={setExpiryKeyword} placeholder="搜索企业名称" />
          <NativeSelect label="获取状态" value={expiryStatus} onChange={setExpiryStatus} options={["已获取", "申报中"]} />
          <NativeSelect label="负责人" value={expiryOwner} onChange={setExpiryOwner} options={platformUsers} />
          <NativeSelect label="所属园区" value={expiryPark} onChange={setExpiryPark} options={campusNames} />
        </div>
        <DataTable columns={[
          { key: "company", header: "企业名称", primary: true, sortable: true },
          { key: "policy", header: "获批政策" },
          { key: "expiryStatus", header: "到期状态", cell: row => { const label = remainingLabel(row.remaining); return <StatusTag value={label.text} tone={label.tone} />; } },
          { key: "approved", header: "获批日期", sortable: true },
          { key: "expiry", header: "到期日期", sortable: true },
          { key: "remaining", header: "剩余天数", sortable: true, cell: row => row.remaining < 0 ? "已截止" : `${row.remaining} 天` },
          { key: "campus", header: "所属园区" },
          { key: "owner", header: "负责人" },
        ] as DataColumn<ExpiryRow>[]} data={expiryFiltered} openRowDetails={false} />
        {!connected && <p className="business-empty-hint">{city} 暂未接入企服保障数据</p>}
      </>}
      {tab === "match" && <>
        <div className="business-toolbar">
          <SearchField value={matchKeyword} onChange={setMatchKeyword} placeholder="搜索文件标题或组织部门" />
          <NativeSelect label="补贴类型" value={matchSubsidy} onChange={setMatchSubsidy} options={subsidyTypeOptions} />
          <NativeSelect label="地区" value={matchRegion} onChange={setMatchRegion} options={policyRegionOptions} />
          <NativeSelect label="剩余天数" value={matchRemaining} onChange={setMatchRemaining} options={["已截止", "未截止"]} />
        </div>
        <DataTable columns={[
          { key: "name", header: "文件标题", primary: true, cell: ({ row }) => row.name },
          { key: "org", header: "组织部门", cell: ({ row }) => row.org },
          { key: "subsidyType", header: "补贴类型", cell: ({ extra }) => extra.subsidyType },
          { key: "date", header: "发布日期", sortable: true, cell: ({ row }) => row.date },
          { key: "deadline", header: "申报截止", cell: ({ extra }) => extra.deadline },
          { key: "remaining", header: "剩余天数", cell: ({ extra }) => { const label = remainingLabel(extra.remainingDays); return <StatusTag value={label.text} tone={label.tone} />; } },
          { key: "companies", header: "可申企业", cell: ({ extra }) => extra.companies.toLocaleString() },
          { key: "action", header: "操作", cell: ({ row }) => <ActionButton action="编辑" size="sm" variant="ghost" onClick={() => navigate(`/policy/detail/${row.id}`)}>查看详情</ActionButton> },
        ] as DataColumn<{ id: string | number; row: Row; extra: ReturnType<typeof noticeExtra> }>[]} data={matchFiltered} openRowDetails={false} />
        {!connected && <p className="business-empty-hint">{city} 暂未接入政策数据</p>}
      </>}
      {tab === "requests" && <RequestsLedger />}
    </PageSection>
    <Sheet open={Boolean(annualDetail)} onOpenChange={open => !open && setAnnualDetail(null)}><SheetContent side="right" className="business-detail-sheet"><SheetHeader><SheetTitle>{annualDetail?.company}</SheetTitle><SheetDescription>{annualDetail?.year} 年度年报 · {annualDetail?.status}</SheetDescription></SheetHeader>{annualDetail && <><DetailFields row={annualDetail as unknown as Row} exclude={["id"]} /><PageSection title="报送历史" description={`累计 ${annualDetail.history} 次`}><DataTable columns={[{ key: "year", header: "年度" }, { key: "date", header: "报送日期" }, { key: "status", header: "状态" }]} data={Array.from({ length: annualDetail.history }, (_, index) => ({ id: `${annualDetail.id}-H${index}`, year: annualDetail.year - index, date: index === 0 ? annualDetail.date || "—" : `${annualDetail.year - index}-06-30`, status: index === 0 ? annualDetail.status : "已报送" }))} openRowDetails={false} /></PageSection></>}</SheetContent></Sheet>
  </div>;
}

function RequestsLedger() {
  const data = useBusinessCollection<Row>({ key: "youshu-service-requests", seed: [], apiCollection: "serviceRequests" });
  const enqueue = useReportExport();
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState("");
  const [status, setStatus] = useState("");
  const [park, setPark] = useState("");
  const [selected, setSelected] = useState<Row | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [assigning, setAssigning] = useState<Row | null>(null);
  const [assign, setAssign] = useState({ departmentId: "", owner: "", dueAt: "" });
  const [form, setForm] = useState({ name: "", title: "", category: "政策服务", park: "", parkId: "", priority: "普通", dueAt: "", description: "" });
  const isOverdue = (row: Partial<Row>) => row.status !== "已办结" && Boolean(row.dueAt) && String(row.dueAt) < new Date().toISOString().slice(0, 10);
  const overdueCount = data.rows.filter(isOverdue).length;
  const filtered = data.rows.filter((row) => (!keyword || `${row.name} ${row.title} ${row.company}`.includes(keyword)) && (!status || (status === "超期督办" ? isOverdue(row) : row.status === status)) && (!park || row.park === park));
  const statusOptions = ["待派单", "办理中", "已办结", "超期督办"];
  const columns: DataColumn<Row>[] = [
    { key: "name", header: "诉求企业", sortable: true },
    { key: "title", header: "企业诉求", sortable: true },
    { key: "category", header: "事项类别" },
    { key: "park", header: "所属园区" },
    { key: "owner", header: "承办人员", cell: (row) => row.owner || "待派单" },
    { key: "dueAt", header: "办理期限", sortable: true },
    { key: "supervision", header: "督办状态", cell: (row) => isOverdue(row) ? <StatusTag value="超期督办" tone="danger" /> : row.status === "已办结" ? <StatusTag value="已办结" tone="success" /> : <StatusTag value={row.priority === "督办" ? "重点督办" : "按期办理"} tone={row.priority === "督办" ? "warning" : "neutral"} /> },
    { key: "status", header: "办理状态", cell: (row) => <StatusTag value={row.status} tone={row.status === "已办结" ? "success" : isOverdue(row) ? "danger" : row.status === "办理中" ? "warning" : "neutral"} /> },
    { key: "action", header: "操作", cell: (row) => <div className="table-action-buttons">
      {row.status === "待派单" && <ActionButton action="编辑" size="sm" onClick={() => { setAssigning(row); setAssign({ departmentId: row.departmentId || "", owner: row.owner || "", dueAt: row.dueAt || "" }); }}>派单</ActionButton>}
      {row.status === "办理中" && <ActionButton action="编辑" size="sm" variant="outline" onClick={() => navigate("/myCampus/visitManage/index", { state: { company: row.name || row.company, serviceRequestId: row.id, park: row.park, parkId: row.parkId, departmentId: row.departmentId } })}>创建走访</ActionButton>}
    </div> },
  ];
  async function createRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.name.trim() || !form.title.trim() || !form.dueAt) return toast.warning("请填写企业、诉求内容和办理期限");
    try {
      const row = await data.createRecord({ ...form, company: form.name, status: "待派单", createdAt: new Date().toISOString().slice(0, 10), source: "企业诉求受理" } as Omit<Row, "id">);
      setCreateOpen(false);
      setForm({ ...form, name: "", title: "", dueAt: "", description: "" });
      toast.success(`已受理企业诉求 ${row.id}`);
    } catch (cause) { toast.error(cause instanceof Error ? cause.message : "诉求受理失败"); }
  }
  async function assignRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!assigning || !assign.departmentId.trim() || !assign.owner.trim()) return toast.warning("请选择承办部门并填写执行人");
    try {
      await data.updateRecord(assigning.id, { departmentId: assign.departmentId.trim(), owner: assign.owner.trim(), dueAt: assign.dueAt || assigning.dueAt, assignedAt: new Date().toISOString(), status: "办理中" });
      setAssigning(null);
      toast.success("诉求已派单至承办部门");
    } catch (cause) { toast.error(cause instanceof Error ? cause.message : "派单失败"); }
  }
  const parks = useMemo(() => [...new Set(data.rows.map((row) => String(row.park ?? "")).filter(Boolean))], [data.rows]);
  return <>
    <div className="business-metric-grid">
      <MetricCard title="在办诉求" value={data.rows.filter((row) => row.status !== "已办结").length} description="待派单与办理中" />
      <MetricCard title="待派单" value={data.rows.filter((row) => row.status === "待派单").length} description="等待部门承办" />
      <MetricCard title="已办结" value={data.rows.filter((row) => row.status === "已办结").length} description="已完成走访与反馈" />
      <MetricCard title="超期督办" value={overdueCount} description="按办理期限自动识别" />
    </div>
    <div className="business-toolbar"><SearchField value={keyword} onChange={setKeyword} placeholder="企业、诉求或事项类别" /><NativeSelect label="办理状态" value={status} onChange={setStatus} options={statusOptions} /><NativeSelect label="所属园区" value={park} onChange={setPark} options={parks} /><ActionButton action="导出" variant="outline" onClick={() => enqueue("企业诉求与督办台账.csv", [{ header: "企业", value: row => row.name || row.company }, { header: "诉求", value: row => row.title }, { header: "承办部门", value: row => row.departmentId }, { header: "承办人", value: row => row.owner }, { header: "办理期限", value: row => row.dueAt }, { header: "状态", value: row => isOverdue(row) ? "超期督办" : row.status }], filtered)}>导出诉求台账</ActionButton><ActionButton action="新增" onClick={() => setCreateOpen(true)}><Plus data-icon="inline-start" />受理企业诉求</ActionButton></div>
    <DataTable columns={columns} data={filtered} openRowDetails={false} onRowClick={setSelected} detailTitle="企业诉求详情" />
    <Sheet open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}><SheetContent side="right" className="business-detail-sheet"><SheetHeader><SheetTitle>{selected?.title}</SheetTitle><SheetDescription>{selected?.name} · {isOverdue(selected ?? {}) ? "超期督办" : selected?.status}</SheetDescription></SheetHeader>{selected && <><DetailFields row={selected} exclude={["description"]} /><p className="business-detail-prose">{selected.description}</p>{selected.status === "办理中" && <Button onClick={() => navigate("/myCampus/visitManage/index", { state: { company: selected.name || selected.company, serviceRequestId: selected.id, park: selected.park, parkId: selected.parkId, departmentId: selected.departmentId } })}>派生走访工单</Button>}</>}</SheetContent></Sheet>
    <FormDialog open={createOpen} onOpenChange={setCreateOpen} title="受理企业诉求" description="提交后进入部门派单队列，完整过程将写入审计记录" onSubmit={createRequest}>
      <FormField label="企业名称" required><Input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required /></FormField>
      <FormField label="诉求事项" required><Input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} required /></FormField>
      <FormField label="事项类别"><NativeSelect bare label="事项类别" allowEmpty={false} value={form.category} onChange={(value) => setForm({ ...form, category: value })} options={["政策服务", "人才服务", "载体保障", "用工服务", "融资服务", "其他诉求"]} /></FormField>
      <FormField label="所属园区"><NativeSelect bare label="所属园区" allowEmpty={false} value={form.park || parks[0] || ""} onChange={(value) => setForm({ ...form, park: value, parkId: value })} options={parks.length ? parks : ["未指定园区"]} /></FormField>
      <FormField label="办理期限" required><Input type="date" value={form.dueAt} onChange={(event) => setForm({ ...form, dueAt: event.target.value })} required /></FormField>
      <FormField label="优先级"><NativeSelect bare label="优先级" allowEmpty={false} value={form.priority} onChange={(value) => setForm({ ...form, priority: value })} options={["普通", "督办"]} /></FormField>
      <FormField label="诉求说明"><Input value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></FormField>
    </FormDialog>
    <FormDialog open={Boolean(assigning)} onOpenChange={(open) => !open && setAssigning(null)} title="派单至承办部门" description={assigning?.title} onSubmit={assignRequest}>
      <FormField label="承办部门" required><Input value={assign.departmentId} onChange={(event) => setAssign({ ...assign, departmentId: event.target.value })} required placeholder="例如 企业服务处" /></FormField>
      <FormField label="承办人员" required><Input value={assign.owner} onChange={(event) => setAssign({ ...assign, owner: event.target.value })} required /></FormField>
      <FormField label="办理期限"><Input type="date" value={assign.dueAt} onChange={(event) => setAssign({ ...assign, dueAt: event.target.value })} /></FormField>
    </FormDialog>
  </>;
}