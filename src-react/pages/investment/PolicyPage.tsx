import { matchPolicies } from "./policyMatch";
import { policyApprovals } from "@/lib/companyDetailData";
import { useCurrentCity } from "@/app/CityContext";
import { ActionButton, useAllowedAction } from "@/app/AccessContext";
import { useReportExport } from "@/app/ReportQueue";
import { districtsFor } from "@/lib/cityData";
import { useMemo, useState, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Download, Plus, Search, Target } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ChipFilter, matchesChipFilter, type ChipFilterGroup, type ChipFilterValue } from "@/../src/components/shared/ChipFilter";
import { DataTable, type DataColumn } from "@/../src/components/shared/DataTable";
import { MetricCard } from "@/../src/components/shared/MetricCard";
import { StatBar } from "@/../src/components/shared/StatBar";
import { StatusTag } from "@/../src/components/shared/StatusTag";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { companies, districts, industriesShort, levels, policies, policyNotices, policyPublicList, policyTopics } from "../../../src/data/mock.js";
import { useBusinessCollection } from "@/lib/useBusinessCollection";
import { FormDialog, FormField, NativeSelect, PageHeading, PageSection, SearchField, SectionTabs, StatusValue } from "@/pages/PagePrimitives";
import { readStoredIds } from "./policyDetails";
import { PolicyDetails } from "./policyDetails";
import {
  approvalYearBands, industryNationalAliases, matchesAmountBand, matchesYearBand, nationalIndustryOptions,
  noticeExtra, policyRegionOptions, publicExtra, remainingLabel, subsidyAmountBands, subsidyTypeOptions,
  topModes, topicExtra,
} from "@/lib/policyExtraData";
import "./PolicyPage.css";

type Row = Record<string, any> & { id: string | number };

const policyGroups: ChipFilterGroup[] = [
  { key: "district", label: "地区", options: ["上海市", ...districts], limit: 8 },
  { key: "type", label: "补贴类型", options: subsidyTypeOptions, limit: 8 },
  { key: "level", label: "级别", options: levels, limit: 4 },
  { key: "industry", label: "补贴行业", options: nationalIndustryOptions, limit: 5 },
];

const publicGroups: ChipFilterGroup[] = [
  { key: "region", label: "地区", options: policyRegionOptions, limit: 8 },
  { key: "subsidyType", label: "补贴类型", options: subsidyTypeOptions, limit: 8 },
  { key: "level", label: "级别", options: levels, limit: 4 },
];

const topicGroups: ChipFilterGroup[] = [
  { key: "region", label: "地区", options: policyRegionOptions, limit: 8 },
  { key: "subsidyType", label: "补贴类型", options: subsidyTypeOptions, limit: 8 },
  { key: "level", label: "级别", options: levels, limit: 4 },
  { key: "amountBand", label: "补贴金额", options: subsidyAmountBands, limit: 5 },
  { key: "yearBand", label: "获批年份", options: approvalYearBands, limit: 3 },
];

function selectedValues(row: Row, key: string) {
  if (key === "industry") {
    const raw = String(row.industry ?? "").split(/[；;,，]/).filter(Boolean);
    return [...raw, ...raw.map((value) => industryNationalAliases[value]).filter(Boolean)];
  }
  return row[key];
}

function plainSelected(row: Row, key: string) {
  return row[key];
}

function topicSelected(row: Row, key: string) {
  if (key === "amountBand") return subsidyAmountBands.filter((band) => matchesAmountBand(Number(row.budgetWan) || 0, band));
  if (key === "yearBand") return approvalYearBands.filter((band) => matchesYearBand(Number(row.year) || 0, band));
  return row[key];
}

function matchesKeyword(row: Row, keyword: string) {
  const needle = keyword.trim().toLowerCase();
  if (!needle) return true;
  return [row.name, row.title, row.org, row.district, row.region, row.industry, row.type, row.subsidyType, row.level, row.field, row.publicList]
    .some((value) => String(value ?? "").toLowerCase().includes(needle));
}

function inRange(value: string, from: string, to: string) {
  if (from && value < from) return false;
  if (to && value > to) return false;
  return true;
}

function DateRange({ label, from, to, onFrom, onTo }: {
  label: string;
  from: string;
  to: string;
  onFrom: (value: string) => void;
  onTo: (value: string) => void;
}) {
  return (
    <span className="policy-date-range">
      <span className="policy-filter-label">{label}</span>
      <Input type="date" value={from} onChange={(event) => onFrom(event.target.value)} aria-label={`${label}起`} />
      <span aria-hidden="true">→</span>
      <Input type="date" value={to} onChange={(event) => onTo(event.target.value)} aria-label={`${label}止`} />
    </span>
  );
}

const money = (value: number) => value.toLocaleString("zh-CN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function PolicyPage() {
  const collection = useBusinessCollection<Row>({ key: "youshu-policies", seed: policies, apiCollection: "policies" });
  const companyData = useBusinessCollection<Row>({ key: "youshu-policy-companies", seed: companies, apiCollection: "companyArchives" });
  const location = useLocation();
  const [tab, setTab] = useState(() => (location.state as { tab?: string } | null)?.tab ?? "project");
  const [filter, setFilter] = useState<ChipFilterValue>({});
  const [appliedKeyword, setAppliedKeyword] = useState("");
  const [tabKeyword, setTabKeyword] = useState("");
  const [appliedTabKeyword, setAppliedTabKeyword] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [policyForm, setPolicyForm] = useState({ name: "", org: "", level: "市级", type: "研发投入", district: "浦东新区", deadline: "" });
  const { city } = useCurrentCity();
  const enqueue = useReportExport();
  const canEdit = useAllowedAction("编辑");
  // 不再在后端为空/异常时静默回落内置数据（12-01 裁定 D4，与商机地图一致）。
  const policyRows = collection.rows;
  const companyRows = companyData.rows;
  const [submitted, setSubmitted] = useState(false);
  const [matchIndustry, setMatchIndustry] = useState("");
  const [matchRegion, setMatchRegion] = useState("");
  const [matchName, setMatchName] = useState("");
  const [matchResults, setMatchResults] = useState<Row[]>([]);
  const [poster, setPoster] = useState<Row | null>(null);
  const [approvedPolicy, setApprovedPolicy] = useState<Row | null>(null);
  const [fundedOpen, setFundedOpen] = useState(false);
  const [intentIds, setIntentIds] = useState<string[]>(() => readStoredIds("youshu-policy-intents"));
  const [followIds, setFollowIds] = useState<string[]>(() => readStoredIds("youshu-policy-follows"));
  const [noticeOrg, setNoticeOrg] = useState("");
  const [noticeType, setNoticeType] = useState("");
  const [noticePubFrom, setNoticePubFrom] = useState("");
  const [noticePubTo, setNoticePubTo] = useState("");
  const [noticeDeadFrom, setNoticeDeadFrom] = useState("");
  const [noticeDeadTo, setNoticeDeadTo] = useState("");
  const [publicFilter, setPublicFilter] = useState<ChipFilterValue>({});
  const [topicFilter, setTopicFilter] = useState<ChipFilterValue>({});
  const navigate = useNavigate();
  const filtered = useMemo(() => policyRows.filter((row) =>
    matchesChipFilter(row, policyGroups, filter, selectedValues) &&
    matchesKeyword(row, appliedKeyword),
  ), [filter, appliedKeyword, policyRows]);
  const approvals = useMemo(() => filtered.flatMap((policy) => policyApprovals(policy, companyRows).map((approval) => ({ ...approval, policyId: String(policy.id) }))), [filtered, companyRows]);
  const companyTotals = new Map<string, { count: number; amount: number }>();
  approvals.forEach((approval) => { const previous = companyTotals.get(String(approval.companyId)) ?? { count: 0, amount: 0 }; companyTotals.set(String(approval.companyId), { count: previous.count + 1, amount: previous.amount + approval.amount }); });
  const totalAmount = approvals.reduce((sum, approval) => sum + approval.amount, 0);
  const fundedRows = useMemo(() => Array.from(companyTotals.entries())
    .map(([id, total]) => ({ id, name: String(companyRows.find((company) => String(company.id) === id)?.name ?? id), count: total.count, amount: money(total.amount) }))
    .sort((a, b) => b.count - a.count), [companyTotals, companyRows]);
  const districtOptions = useMemo(() => [...new Set([city, ...districtsFor(city)])], [city]);
  const noticeRows = useMemo(() => (policyNotices as Row[]).map((row): Row => ({ ...row, ...noticeExtra({ id: String(row.id) }) })), []);
  const noticeOrgOptions = useMemo(() => [...new Set(noticeRows.map((row) => String(row.org)))], [noticeRows]);
  const noticeFiltered = useMemo(() => noticeRows.filter((row) =>
    matchesKeyword(row, appliedTabKeyword) &&
    (!noticeOrg || row.org === noticeOrg) &&
    (!noticeType || row.subsidyType === noticeType) &&
    inRange(String(row.date), noticePubFrom, noticePubTo) &&
    inRange(String(row.deadline), noticeDeadFrom, noticeDeadTo),
  ), [noticeRows, appliedTabKeyword, noticeOrg, noticeType, noticePubFrom, noticePubTo, noticeDeadFrom, noticeDeadTo]);
  const noticeMaxAmount = noticeFiltered.reduce((max, row) => Math.max(max, Number(row.amount) || 0), 0);
  const publicRows = useMemo(() => (policyPublicList as Row[]).map((row): Row => ({ ...row, ...publicExtra({ id: String(row.id), count: Number(row.count) || 0 }) })), []);
  const publicFiltered = useMemo(() => publicRows.filter((row) =>
    matchesChipFilter(row, publicGroups, publicFilter, plainSelected) && matchesKeyword(row, appliedTabKeyword),
  ), [publicRows, publicFilter, appliedTabKeyword]);
  const topicRows = useMemo(() => (policyTopics as Row[]).map((row): Row => ({ ...row, ...topicExtra({ id: String(row.id), budget: String(row.budget) }) })), []);
  const topicFieldOptions = useMemo(() => [...new Set(topicRows.map((row) => String(row.field)))], [topicRows]);
  const topicGroupsWithField = useMemo(() => [...topicGroups, { key: "field", label: "科技类型", options: topicFieldOptions, limit: 6 }], [topicFieldOptions]);
  const topicFiltered = useMemo(() => topicRows.filter((row) =>
    matchesChipFilter(row, topicGroupsWithField, topicFilter, topicSelected) && matchesKeyword(row, appliedTabKeyword),
  ), [topicRows, topicGroupsWithField, topicFilter, appliedTabKeyword]);
  const columns: DataColumn<Row>[] = [
    { key: "name", header: "政策项目名称", sortable: true, cell: (row) => <strong>{row.name}</strong> },
    { key: "level", header: "级别", sortable: true },
    { key: "org", header: "组织部门" },
    { key: "stars", header: "推荐等级", sortable: true, cell: (row) => <span className="policy-stars" aria-label={`${row.stars} 星推荐`}>{"★".repeat(Number(row.stars) || 0)}<span>{"★".repeat(Math.max(0, 5 - (Number(row.stars) || 0)))}</span></span> },
    { key: "type", header: "补贴类型" },
    { key: "companies", header: "获批企业", sortable: true, cell: (row) => <button className="business-link" onClick={() => setApprovedPolicy(row)}>{Number(row.companies || 0).toLocaleString()}</button> },
    { key: "industry", header: "补贴行业" },
    { key: "deadline", header: "申报截止", sortable: true },
    { key: "status", header: "状态", cell: (row) => <StatusValue value={row.status ?? "申报中"} /> },
    { key: "follow", header: "关注", cell: (row) => { const rowId = String(row.id); const followed = followIds.includes(rowId); return <Button size="sm" variant={followed ? "secondary" : "outline"} onClick={() => { const next = followed ? followIds.filter((item) => item !== rowId) : [...followIds, rowId]; setFollowIds(next); localStorage.setItem("youshu-policy-follows", JSON.stringify(next)); toast.success(followed ? "已取消政策关注" : "已加入政策关注"); }}>{followed ? "已关注" : "关注"}</Button>; } },
    { key: "action", header: "操作", cell: (row) => <Button size="sm" variant="outline" onClick={() => navigate("/policy/detail/" + row.id)}>查看政策</Button> },
  ];
  function openAdd() {
    setPolicyForm({ name: "", org: "", level: "市级", type: "研发投入", district: city, deadline: "" });
    setAddOpen(true);
  }
  async function savePolicy(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!policyForm.name.trim() || !policyForm.org.trim()) return toast.warning("请填写政策名称和组织部门");
    try {
      await collection.createRecord({
        ...policyForm, stars: 4, companies: 0, industry: "制造业；信息传输、软件和信息技术服务业", date: new Date().toISOString().slice(0, 10), amount: 0, status: "申报中", hot: 0,
      } as Omit<Row, "id">);
      setAddOpen(false);
      setPolicyForm({ name: "", org: "", level: "市级", type: "研发投入", district: city, deadline: "" });
      toast.success("政策已保存");
    } catch (cause) { toast.error(cause instanceof Error ? cause.message : "政策保存失败"); }
  }
  function runMatch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (matchName.trim().length < 5) return toast.warning("企业名称不少于 5 个字符");
    setMatchResults(matchPolicies(policyRows, { name: matchName.trim(), industry: matchIndustry.trim(), region: matchRegion.trim(), city }));
    setSubmitted(true);
  }
  function resetNotice() {
    setTabKeyword(""); setAppliedTabKeyword(""); setNoticeOrg(""); setNoticeType("");
    setNoticePubFrom(""); setNoticePubTo(""); setNoticeDeadFrom(""); setNoticeDeadTo("");
  }
  return (
    <div className="business-page">
      <PageHeading title="政策管理" description="管理政策项目、通知文件、公示名单与申报匹配" source={collection.source} actions={<ActionButton action="新增" onClick={openAdd}><Plus data-icon="inline-start" />新增政策</ActionButton>} />
      <PageSection error={collection.source === "unavailable" ? collection.error || "政策服务暂不可用，请稍后重试" : undefined} onRetry={() => void collection.refresh()}>
        <SectionTabs items={[{ key: "project", label: "政策项目", count: policyRows.length }, { key: "notice", label: "通知文件", count: policyNotices.length }, { key: "public", label: "公示名单", count: policyPublicList.length }, { key: "topic", label: "项目课题", count: policyTopics.length }, { key: "match", label: "一键政策匹配" }]} value={tab} onChange={setTab} />
        {tab === "project" && <>
          <ChipFilter groups={policyGroups} value={filter} onChange={setFilter} onSearch={setAppliedKeyword} onReset={() => { setFilter({}); setAppliedKeyword(""); }} keywordPlaceholder="搜索政策名称、发文机构、区域或行业" />
          <div className="business-toolbar"><span className="business-result-count">筛选结果 {filtered.length} 条</span><ActionButton action="导出" variant="outline" onClick={() => enqueue("政策项目.csv", [{ header: "政策名称", value: (row: Row) => row.name }, { header: "级别", value: (row: Row) => row.level }, { header: "组织部门", value: (row: Row) => row.org }, { header: "补贴类型", value: (row: Row) => row.type }, { header: "地区", value: (row: Row) => row.district }, { header: "获批企业", value: (row: Row) => row.companies }, { header: "申报截止", value: (row: Row) => row.deadline }, { header: "状态", value: (row: Row) => row.status }], filtered)}><Download data-icon="inline-start" />导出</ActionButton></div>
          <div className="business-metric-grid five policy-kpi-grid"><MetricCard title="政策条数" value={filtered.length.toLocaleString()} description="条" /><MetricCard title="资助企业总数" value={companyTotals.size.toLocaleString()} description="家 · 点击查看明细" onClick={() => setFundedOpen(true)} /><MetricCard title="资助总额合计" value={money(totalAmount)} description="万元" /><MetricCard title="MAX 单个企业获批政策最多" value={companyTotals.size ? Math.max(...Array.from(companyTotals.values(), (value) => value.count)).toLocaleString() : "0"} description="单家企业获批项目数" /><MetricCard title="MAX 单个企业资助总额最高" value={companyTotals.size ? `${money(Math.max(...Array.from(companyTotals.values(), (value) => value.amount)))} 万元` : "0 万元"} description="单家企业获批金额" /></div>
          <StatBar scope={Object.values(filter).some((items) => items.length) || appliedKeyword ? "当前筛选" : "全库口径"} items={[{ label: "覆盖企业", value: filtered.reduce((sum, row) => sum + Number(row.companies || 0), 0).toLocaleString(), suffix: "家" }, { label: "平均推荐等级", value: filtered.length ? (filtered.reduce((sum, row) => sum + Number(row.stars || 0), 0) / filtered.length).toFixed(1) : "0.0", suffix: "星" }, { label: "即将截止", value: filtered.filter((row) => row.deadline && row.deadline >= new Date().toISOString().slice(0, 10)).length, suffix: "项", tone: "gold" }]} />
          <DataTable columns={columns} data={filtered} detailTitle="政策详情" renderDetails={(row) => <div className="business-detail-prose"><h3>{row.name}</h3><p>{row.org} · {row.level} · {row.district}</p><p>申报截止：{row.deadline || "以发布通知为准"}</p><p>扶持力度：{row.amount ? Number(row.amount).toLocaleString() + " 万元（记录金额）" : row.type + " · 以申报通知为准"}</p><PolicyDetails row={row} /><div className="business-toolbar"><Button variant="outline" onClick={() => navigate("/policy/detail/" + row.id)}>打开完整政策</Button><ActionButton action="导出" onClick={() => setPoster(row)}>生成海报</ActionButton></div></div>} />
        </>}
        {tab === "notice" && <>
          <div className="policy-tab-filters">
            <SearchField value={tabKeyword} onChange={setTabKeyword} placeholder="请输入通知文件标题" />
            <NativeSelect bare label="组织部门" value={noticeOrg} onChange={setNoticeOrg} options={noticeOrgOptions} placeholder="组织部门" />
            <NativeSelect bare label="补贴类型" value={noticeType} onChange={setNoticeType} options={subsidyTypeOptions} placeholder="补贴类型" />
            <DateRange label="发布日期" from={noticePubFrom} to={noticePubTo} onFrom={setNoticePubFrom} onTo={setNoticePubTo} />
            <DateRange label="申报截止" from={noticeDeadFrom} to={noticeDeadTo} onFrom={setNoticeDeadFrom} onTo={setNoticeDeadTo} />
            <Button variant="outline" onClick={() => setAppliedTabKeyword(tabKeyword)}><Search data-icon="inline-start" />搜索</Button>
            <Button variant="ghost" onClick={resetNotice}>重置</Button>
          </div>
          <StatBar scope={appliedTabKeyword || noticeOrg || noticeType || noticePubFrom || noticePubTo || noticeDeadFrom || noticeDeadTo ? "当前筛选" : "全库口径"} items={[
            { label: "政策条数", value: noticeFiltered.length.toLocaleString(), suffix: "条" },
            { label: "可申报政策", value: noticeFiltered.filter((row) => Number(row.remainingDays) > 0).length.toLocaleString(), suffix: "条" },
            { label: "MAX 最高补贴金额", value: `${money(noticeMaxAmount)} 万元`, tone: "gold" },
            { label: "主要补贴类型", value: topModes(noticeFiltered.map((row) => String(row.subsidyType)), 3).join("、") || "—" },
            { label: "主要补贴行业", value: topModes(noticeFiltered.map((row) => String(row.nationalIndustry)), 1)[0] || "—" },
          ]} />
          <DataTable columns={[
            { key: "title", header: "通知文件标题", sortable: true, cell: (row) => <strong>{row.title}</strong> },
            { key: "org", header: "组织部门" },
            { key: "companies", header: "可申企业数量", sortable: true, cell: (row) => Number(row.companies).toLocaleString() },
            { key: "subsidyType", header: "补贴类型" },
            { key: "amount", header: "补贴金额", sortable: true, cell: (row) => row.amount == null ? "未公开" : `${money(Number(row.amount))} 万元` },
            { key: "date", header: "发布日期", sortable: true },
            { key: "deadline", header: "申报截止日", sortable: true, cell: (row) => { const label = remainingLabel(Number(row.remainingDays)); return <span className="policy-deadline-cell">{row.deadline}<StatusTag value={label.text} tone={label.tone} /></span>; } },
          ]} data={noticeFiltered} detailTitle="通知详情" emptyText="暂无通知文件" />
        </>}
        {tab === "public" && <>
          <ChipFilter groups={publicGroups} value={publicFilter} onChange={setPublicFilter} onSearch={setAppliedTabKeyword} onReset={() => { setPublicFilter({}); setAppliedTabKeyword(""); }} keywordPlaceholder="请输入公示名单名称" />
          <StatBar scope={Object.values(publicFilter).some((items) => items.length) || appliedTabKeyword ? "当前筛选" : "全库口径"} items={[
            { label: "政策数量", value: publicFiltered.length.toLocaleString(), suffix: "条" },
            { label: "资助企业数量", value: publicFiltered.reduce((sum, row) => sum + Number(row.count || 0), 0).toLocaleString(), suffix: "家" },
            { label: "资助总额合计", value: `${money(publicFiltered.reduce((sum, row) => sum + Number(row.amountTotal || 0), 0))} 万元` },
            { label: "MAX 单个企业资助总额最高", value: `${money(publicFiltered.reduce((max, row) => Math.max(max, Number(row.maxCompanyAmount || 0)), 0))} 万元`, tone: "gold" },
          ]} />
          <DataTable columns={[
            { key: "title", header: "公示名单标题", sortable: true, cell: (row) => <strong>{row.title}</strong> },
            { key: "org", header: "组织部门" },
            { key: "count", header: "可申企业数量", sortable: true, cell: (row) => Number(row.count).toLocaleString() },
            { key: "subsidyType", header: "资助类型" },
            { key: "date", header: "发布日期", sortable: true },
          ]} data={publicFiltered} detailTitle="公示名单" emptyText="暂无公示名单" />
        </>}
        {tab === "topic" && <>
          <ChipFilter groups={topicGroupsWithField} value={topicFilter} onChange={setTopicFilter} onSearch={setAppliedTabKeyword} onReset={() => { setTopicFilter({}); setAppliedTabKeyword(""); }} keywordPlaceholder="请输入项目课题" />
          <DataTable columns={[
            { key: "title", header: "课题设置", sortable: true, cell: (row) => <strong>{row.title}</strong> },
            { key: "companies", header: "获批企业", sortable: true },
            { key: "level", header: "级别" },
            { key: "budgetWan", header: "补贴金额", sortable: true, cell: (row) => `${Number(row.budgetWan).toLocaleString()} 万元` },
            { key: "year", header: "获批年份", sortable: true },
            { key: "publicList", header: "公示名单" },
            { key: "subsidyType", header: "补贴类型" },
            { key: "org", header: "组织部门" },
            { key: "intent", header: "操作", cell: (row) => { const registered = intentIds.includes(String(row.id)); return canEdit && <Button size="sm" variant="outline" onClick={() => { const next = registered ? intentIds.filter((id) => id !== String(row.id)) : [...intentIds, String(row.id)]; setIntentIds(next); localStorage.setItem("youshu-policy-intents", JSON.stringify(next)); toast.success(registered ? "已取消申报意向" : `已登记「${row.title}」申报意向`); }}>{registered ? "已登记意向" : "登记意向"}</Button>; } },
          ]} data={topicFiltered} emptyText="暂无项目课题" />
        </>}
        {tab === "match" && <div className="policy-match-layout">
          <form className="policy-match-form" onSubmit={runMatch}><h2>企业政策匹配</h2><p>按企业档案、行业和区域筛选政策，查看匹配依据。</p><FormField label="企业名称" required><Input value={matchName} onChange={(event) => setMatchName(event.target.value)} placeholder="输入企业全称" /></FormField><FormField label="所属行业"><Input placeholder="行业关键词，可从企业档案补全" value={matchIndustry} onChange={event => setMatchIndustry(event.target.value)} list="policy-industries" /><datalist id="policy-industries">{industriesShort.map(value => <option key={value} value={value} />)}</datalist></FormField><FormField label="所在区域"><Input placeholder={city} value={matchRegion} onChange={event => setMatchRegion(event.target.value)} list="policy-districts" /><datalist id="policy-districts">{[city, ...districtsFor(city)].map(value => <option key={value} value={value} />)}</datalist></FormField><Button type="submit" disabled={matchName.trim().length < 5}><Target data-icon="inline-start" />开始匹配</Button>{matchName.trim().length < 5 && <p className="policy-match-hint">请输入企业全称（不少于 5 个字符），行业与区域可选填。</p>}</form>
          <PageSection title="匹配结果" description={matchResults.length ? `找到 ${matchResults.length} 项符合条件的政策` : "填写企业信息后开始匹配"}>{matchResults.length ? <DataTable columns={[{ key: "name", header: "政策项目" }, { key: "level", header: "级别" }, { key: "type", header: "补贴类型" }, { key: "deadline", header: "截止日期" }, { key: "fit", header: "匹配度", sortable: true, cell: (row) => <StatusTag value={row.fit + " 分"} tone={row.fit >= 75 ? "success" : "warning"} /> }, { key: "basis", header: "匹配依据" }]} data={matchResults} /> : <div className="business-empty-hint"><Target /><span>{submitted ? "未找到符合条件的政策" : "匹配结果将在此显示"}</span></div>}</PageSection>
        </div>}
      </PageSection>
      <FormDialog open={addOpen} onOpenChange={setAddOpen} title="新增政策" description="添加后将纳入政策服务台账，并按授权范围同步。" onSubmit={savePolicy}>
        <FormField label="政策项目名称" required><Input value={policyForm.name} onChange={(event) => setPolicyForm({ ...policyForm, name: event.target.value })} required /></FormField>
        <FormField label="组织部门" required><Input value={policyForm.org} onChange={(event) => setPolicyForm({ ...policyForm, org: event.target.value })} required /></FormField>
        <FormField label="政策级别"><NativeSelect bare label="政策级别" allowEmpty={false} value={policyForm.level} onChange={(value) => setPolicyForm({ ...policyForm, level: value })} options={levels} /></FormField>
        <FormField label="补贴类型"><NativeSelect bare label="补贴类型" allowEmpty={false} value={policyForm.type} onChange={(value) => setPolicyForm({ ...policyForm, type: value })} options={subsidyTypeOptions} /></FormField>
        <FormField label="所在地区"><NativeSelect bare label="所在地区" allowEmpty={false} value={policyForm.district} onChange={(value) => setPolicyForm({ ...policyForm, district: value })} options={districtOptions} /></FormField>
        <FormField label="申报截止"><Input type="date" value={policyForm.deadline} onChange={(event) => setPolicyForm({ ...policyForm, deadline: event.target.value })} /></FormField>
      </FormDialog>
      <Dialog open={Boolean(poster)} onOpenChange={(open) => !open && setPoster(null)}><DialogContent className="max-w-md"><DialogHeader><DialogTitle>政策海报预览</DialogTitle><DialogDescription>海报内容根据所选政策实时生成</DialogDescription></DialogHeader>{poster && <div className="policy-poster"><span>有数计划 · 政策服务</span><h2>{poster.name}</h2><p>{poster.org} · {poster.level} · {poster.district}</p><strong>{poster.type}</strong><small>申报截止 {poster.deadline || "以主管部门通知为准"}</small></div>}<Button onClick={() => { window.print(); }}>打印 / 保存海报</Button></DialogContent></Dialog>
      <Dialog open={Boolean(approvedPolicy)} onOpenChange={(open) => !open && setApprovedPolicy(null)}><DialogContent className="policy-approved-dialog"><DialogHeader><DialogTitle>获批企业明细</DialogTitle><DialogDescription>{approvedPolicy?.name} · 展示 {approvedPolicy ? policyApprovals(approvedPolicy, companyRows).length : 0} 家企业</DialogDescription></DialogHeader>{approvedPolicy && <DataTable columns={[{ key: "name", header: "企业名称" }, { key: "district", header: "所属区域" }, { key: "amount", header: "获批金额" }, { key: "date", header: "获批日期" }]} data={policyApprovals(approvedPolicy, companyRows).map((row) => ({ ...row, amount: `${row.amount} 万元` }))} openRowDetails={false} />}</DialogContent></Dialog>
      <Dialog open={fundedOpen} onOpenChange={setFundedOpen}><DialogContent className="policy-approved-dialog"><DialogHeader><DialogTitle>资助企业明细</DialogTitle><DialogDescription>当前筛选范围内共 {companyTotals.size} 家企业获得资助</DialogDescription></DialogHeader><DataTable columns={[{ key: "name", header: "企业名称" }, { key: "count", header: "获批政策数", sortable: true }, { key: "amount", header: "资助总额（万元）", sortable: true }]} data={fundedRows} openRowDetails={false} /></DialogContent></Dialog>
    </div>
  );
}