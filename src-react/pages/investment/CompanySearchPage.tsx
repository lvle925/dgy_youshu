import { ActionButton } from "@/app/AccessContext";
import { useReportExport } from "@/app/ReportQueue";
import { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, Building2, Filter, Plus, Search, X } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DataTable, type DataColumn } from "@/../src/components/shared/DataTable";
import { MetricCard } from "@/../src/components/shared/MetricCard";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { companies, districts, industriesShort } from "../../../src/data/mock.js";
import { useBusinessCollection } from "@/lib/useBusinessCollection";
import { InlineError, NativeSelect, PageHeading, SearchField } from "@/pages/PagePrimitives";
import { CompanySummary } from "./companySummary";
import { companyProfile, cultivationSignals, type CultivationKind } from "@/lib/companyDetailData";

type Row = Record<string, any> & { id: string | number };
type FilterField = { key: string; label: string; placeholder?: string; options?: string[] };

function companyTags(row: Row): string[] {
  if (Array.isArray(row.tags)) return row.tags.map(String);
  if (typeof row.tags === "string") return row.tags.split(/[|、,，]/).map((tag: string) => tag.trim()).filter(Boolean);
  return [];
}

const filterGroups: Array<{ key: string; label: string; fields: FilterField[] }> = [
  { key: "region", label: "所属区域", fields: [
    { key: "region", label: "所属地区", options: ["上海市", "浦东新区", "徐汇区", "闵行区", "杨浦区", "临港新片区", "江苏省", "浙江省"] },
    { key: "developmentZone", label: "所属开发区", options: ["张江高科技园区", "临港新片区", "漕河泾开发区", "虹桥商务区"] },
    { key: "park", label: "所属园区", options: ["张江人工智能岛", "漕河泾科技绿洲", "临港新片区东方芯港", "松江G60科创云廊"] },
    { key: "registeredAddress", label: "注册地址", placeholder: "输入道路、楼宇或园区" },
    { key: "businessAddress", label: "经营地址", placeholder: "输入经营地址关键词" },
  ] },
  { key: "product", label: "产品服务", fields: [
    { key: "industry", label: "国民行业", options: industriesShort },
    { key: "strategicIndustry", label: "战新行业", options: ["新一代信息技术", "高端装备制造", "新材料", "生物产业", "新能源汽车", "节能环保"] },
    { key: "supplyChain", label: "供应链", options: ["集成电路", "工业软件", "智能制造", "生命健康", "新能源"] },
  ] },
  { key: "clue", label: "项目线索", fields: [
    { key: "projectDemand", label: "项目需求", options: ["厂房空间", "研发办公", "产业合作", "融资服务", "人才招聘"] },
    { key: "projectClue", label: "项目线索", options: ["计划扩产", "拟迁入", "新增投资", "项目落地"] },
  ] },
  { key: "research", label: "研发投入", fields: [
    { key: "rdRatio", label: "研发费用占比", options: ["3% 以上", "5% 以上", "10% 以上"] },
    { key: "rdExpense", label: "研发费用", options: ["50 万元以上", "100 万元以上", "500 万元以上"] },
    { key: "rdStaffRatio", label: "研发人员占比", options: ["10% 以上", "20% 以上", "30% 以上"] },
    { key: "rdStaffCount", label: "研发人员数量", options: ["5 人以上", "20 人以上", "50 人以上"] },
  ] },
  { key: "business", label: "经营情况", fields: [
    { key: "turnover", label: "营业额等级", options: ["100 万元以下", "100–500 万元", "500–2,000 万元", "2,000 万元以上"] },
    { key: "socialSecurity", label: "社保人数", options: ["20 人以下", "20–100 人", "100 人以上"] },
    { key: "tags", label: "企业标签", options: ["高新技术企业", "专精特新", "科技型中小企业", "创新型中小企业", "上市企业"] },
  ] },
];

// 优质企业推荐：按培育特征筛选候选企业（已持有对应资质的不在列），判定见 cultivationSignals。
const recommendedTabs: Array<{ label: string; kind: CultivationKind }> = [
  { label: "潜在高新技术企业", kind: "high-tech" },
  { label: "潜在科技型中小企业", kind: "tech-sme" },
  { label: "潜在创新型中小企业", kind: "innovative-sme" },
  { label: "潜在专精特新", kind: "specialized" },
  { label: "潜在规上企业", kind: "above-scale" },
];
const commonSearches = ["高新技术企业", "专精特新", "智能制造", "浦东新区", "近一年新增"];
const quickActions = [
  { title: "企业项目课题", description: "查看产业项目与课题线索", action: "policy" },
  { title: "园区入驻企业", description: "按园区查看企业名录", action: "archives" },
  { title: "链上企业", description: "浏览产业链上下游企业", action: "supply" },
  { title: "商机地图", description: "在空间地图中发现商机", action: "map" },
  { title: "可触达企业", description: "筛选已有联络渠道的企业", action: "reachable" },
];

function matchesFilter(row: Row, key: string, value: string) {
  if (key === "region") return `${row.district ?? ""} ${row.region ?? ""} ${row.address ?? ""}`.includes(value);
  if (key === "park") return String(row.park ?? "").includes(value);
  if (key === "industry" || key === "tags") {
    const values = Array.isArray(row[key]) ? row[key].map(String) : [String(row[key] ?? row.industry ?? "")];
    return values.some((item) => item.includes(value));
  }
  if (key === "socialSecurity") {
    const count = Number(row.socialSecurity ?? 0);
    if (value === "20 人以下") return count < 20;
    if (value === "20–100 人") return count >= 20 && count <= 100;
    return count > 100;
  }
  const profile = companyProfile(row);
  if (key === "registeredAddress") return profile.address.includes(value);
  if (key === "businessAddress") return profile.businessAddress.includes(value);
  if (key === "recent") { const date = new Date(String(row.registerDate ?? "")); const since = new Date(); since.setFullYear(since.getFullYear() - 1); return !Number.isNaN(date.getTime()) && date >= since; }
  if (key === "reachable") return Boolean(row.contact || row.phone);
  if (key === "developmentZone") return profile.developmentZone === value;
  if (key === "strategicIndustry") return profile.strategicIndustry === value;
  if (key === "supplyChain") return profile.supplyChain.includes(value);
  if (key === "projectDemand") return profile.projectDemand === value;
  if (key === "projectClue") return profile.projectClue === value;
  if (key === "rdRatio") return profile.researchRatio >= Number.parseFloat(value);
  if (key === "rdExpense") return profile.researchExpense >= Number.parseFloat(value);
  if (key === "rdStaffRatio") return profile.researchStaffRatio >= Number.parseFloat(value);
  if (key === "rdStaffCount") return profile.researchStaff >= Number.parseFloat(value);
  if (key === "turnover") return value === "100 万元以下" ? profile.revenue < 100 : value === "100–500 万元" ? profile.revenue >= 100 && profile.revenue < 500 : value === "500–2,000 万元" ? profile.revenue >= 500 && profile.revenue < 2000 : profile.revenue >= 2000;
  return true;
}

export function CompanySearchPage() {
  const enqueue = useReportExport();
  const location = useLocation();
  const initialState = location.state as { keyword?: string; preset?: string; park?: string; region?: string } | null;
  const [keyword, setKeyword] = useState(() => String(initialState?.keyword ?? ""));
  // 园区/街镇「更多跳转」带入的筛选条件：园区名匹配 park，街镇只有行政区域故匹配 region。
  const [filters, setFilters] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    if (initialState?.park) initial.park = initialState.park;
    if (initialState?.region) initial.region = initialState.region;
    return initial;
  });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [compare, setCompare] = useState<Row[]>([]);
  const [batchOpen, setBatchOpen] = useState(false);
  const [batchInput, setBatchInput] = useState("");
  const [batchRows, setBatchRows] = useState<Row[] | null>(null);
  const [parkOpen, setParkOpen] = useState(false);
  const [parkInput, setParkInput] = useState("");
  const [customParks, setCustomParks] = useState<string[]>([]);
  const [activeRecommendation, setActiveRecommendation] = useState<CultivationKind>(recommendedTabs[0].kind);
  const [recommendationOffset, setRecommendationOffset] = useState(0);
  const [resultType, setResultType] = useState("all");
  const [sort, setSort] = useState("relevance");
  const [searched, setSearched] = useState(Boolean(initialState?.keyword || initialState?.preset || initialState?.park || initialState?.region));
  const data = useBusinessCollection<Row>({ key: "youshu-company-search", seed: companies as Row[], apiCollection: "companyArchives" });
  const navigate = useNavigate();
  // 不再在后端为空/异常时静默回落内置数据（12-01 裁定 D4，与商机地图一致）：异常走错误条 + 重试，无结果走空态。
  const searchRows = data.rows;
  const activeConditions = Object.entries(filters).filter(([, value]) => value);
  const hasSearch = Boolean(keyword.trim() || activeConditions.length || batchRows || searched);
  const filteredCompanies = useMemo(() => {
    const sourceRows = batchRows ?? searchRows;
    const found = sourceRows.filter((row) => {
      const profile = companyProfile(row);
      const searchable = `${row.name} ${row.code} ${row.industry} ${profile.product}`.toLowerCase();
      return (!keyword || searchable.includes(keyword.trim().toLowerCase())) && activeConditions.every(([key, value]) => matchesFilter(row, key, value));
    });
    if (sort === "social") return [...found].sort((left, right) => Number(right.socialSecurity ?? 0) - Number(left.socialSecurity ?? 0));
    if (sort === "capital") return [...found].sort((left, right) => Number.parseFloat(String(right.regCapital ?? "0")) - Number.parseFloat(String(left.regCapital ?? "0")));
    return found;
  }, [activeConditions, batchRows, keyword, searchRows, sort]);
  const highTechCount = searchRows.filter((row) => companyTags(row).includes("高新技术企业")).length;
  const specialtyCount = searchRows.filter((row) => companyTags(row).includes("专精特新")).length;
  const recentCount = searchRows.filter((row) => Number(String(row.registerDate ?? "").slice(0, 4)) >= new Date().getFullYear() - 1).length;
  const recommendationRows = searchRows.filter((row) => cultivationSignals(row)[activeRecommendation]);
  const recommendedBatch = recommendationRows.length ? Array.from({ length: Math.min(5, recommendationRows.length) }, (_, i) => recommendationRows[(recommendationOffset + i) % recommendationRows.length]) : [];
  const matchingCompanyIds = new Set(filteredCompanies.map(row => String(row.id)));
  const activeProducts = searchRows.filter(row => (!batchRows && !activeConditions.length) || matchingCompanyIds.has(String(row.id))).map(row => ({ id: `product-${row.id}`, companyId: row.id, name: companyProfile(row).product, company: String(row.name), category: String(row.industry ?? ""), service: "产品与技术服务", region: String(row.district ?? "") })).filter((row) => !keyword || `${row.name} ${row.company} ${row.category} ${row.service}`.toLowerCase().includes(keyword.trim().toLowerCase()));
  const visibleCompanies = resultType === "product" ? [] : filteredCompanies;
  const sortedProducts = [...activeProducts].sort((left, right) => {
    const leftCompany = searchRows.find((row) => String(row.id) === String(left.companyId));
    const rightCompany = searchRows.find((row) => String(row.id) === String(right.companyId));
    if (sort === "social") return Number(rightCompany?.socialSecurity ?? 0) - Number(leftCompany?.socialSecurity ?? 0);
    if (sort === "capital") return Number.parseFloat(String(rightCompany?.regCapital ?? "0")) - Number.parseFloat(String(leftCompany?.regCapital ?? "0"));
    return 0;
  });
  const visibleProducts = resultType === "company" ? [] : sortedProducts;
  const companyColumns: DataColumn<Row>[] = [
    { key: "name", header: "企业名称", sortable: true, cell: (row) => <button className="business-link" onClick={() => navigate(`/subsidy/company/${row.id}`)}>{row.name}</button> },
    { key: "industry", header: "所属行业" },
    { key: "scale", header: "企业规模" },
    { key: "district", header: "所在区域" },
    { key: "socialSecurity", header: "社保人数", sortable: true },
    { key: "regCapital", header: "注册资本" },
    { key: "tags", header: "企业标签", cell: (row) => <span>{companyTags(row).join("、")}</span> },
    { key: "compare", header: "对比", cell: (row) => <Button size="sm" variant="outline" onClick={() => toggleCompare(row)}>{compare.some((item) => item.id === row.id) ? "已加入" : "加入对比"}</Button> },
  ];
  const productColumns: DataColumn<(typeof activeProducts)[number]>[] = [
    { key: "name", header: "产品 / 服务", sortable: true },
    { key: "company", header: "所属企业", cell: (row) => <button className="business-link" onClick={() => { navigate(`/subsidy/company/${row.companyId}`); }}>{row.company}</button> },
    { key: "category", header: "产业分类" },
    { key: "service", header: "服务类型" },
    { key: "region", header: "所在区域" },
  ];

  function toggleCompare(row: Row) {
    if (compare.some((item) => item.id === row.id)) {
      setCompare((current) => current.filter((item) => item.id !== row.id));
      return;
    }
    if (compare.length >= 4) {
      toast.warning("最多对比 4 家企业");
      return;
    }
    setCompare((current) => [...current, row]);
  }

  function clearSearch() {
    setKeyword("");
    setFilters({});
    setBatchRows(null);
    setBatchInput("");
    setSearched(false);
    setResultType("all");
  }

  function applyBatchSearch() {
    const queries = [...new Set(batchInput.split(/[\n,，;；\t]/).map((item) => item.trim()).filter(Boolean))];
    if (queries.length === 0) return toast.warning("请粘贴企业名称或统一社会信用代码");
    const results = searchRows.filter((row) => queries.some((query) => `${row.name} ${row.code}`.toLowerCase().includes(query.toLowerCase())));
    setBatchRows(results);
    setKeyword("");
    setFilters({});
    setSearched(true);
    setResultType("company");
    setBatchOpen(false);
    toast.success(`已匹配 ${results.length} 家企业`);
  }

  function selectQuickAction(action: string) {
    if (action === "policy") navigate("/policy/index", { state: { tab: "topic" } });
    if (action === "archives") navigate("/myCampus/corporateArchives/index");
    if (action === "supply") navigate("/industryChain/industrySupply/index");
    if (action === "map") navigate("/businessMap/index");
    if (action === "reachable") {
      setFilters({ reachable: "有" });
      setKeyword("");
      setSearched(true);
    }
  }

  function applyCommonSearch(value: string) {
    if (value === "高新技术企业" || value === "专精特新") setFilters((current) => ({ ...current, tags: value }));
    else if (value === "浦东新区") setFilters((current) => ({ ...current, region: value }));
    else if (value === "近一年新增") setFilters((current) => ({ ...current, recent: "近一年" }));
    else setKeyword(value);
    setSearched(true);
  }

  function addPark() {
    const value = parkInput.trim();
    if (!value) return toast.warning("请填写园区名称");
    if (!customParks.includes(value)) setCustomParks((current) => [...current, value]);
    setFilters((current) => ({ ...current, park: value }));
    setParkInput("");
    setParkOpen(false);
    toast.success("园区已加入筛选条件");
  }

  function updateFilter(key: string, value: string) {
    setFilters((current) => ({ ...current, [key]: value }));
    setSearched(true);
  }

  return (
    <div className="business-page company-search-page">
      <PageHeading title="企业查询" description="检索企业工商信息、产品服务与产业发展画像" source={data.source} actions={<><Button variant="outline" onClick={() => setBatchOpen(true)}>批量查询</Button><ActionButton action="导出" variant="outline" onClick={() => enqueue("企业名录.csv", [{ header: "企业名称", value: (row: Row) => row.name }, { header: "行业", value: (row: Row) => row.industry }, { header: "区域", value: (row: Row) => row.district }, { header: "注册资本", value: (row: Row) => row.regCapital }], filteredCompanies)}>导出企业</ActionButton></>} />
      <InlineError message={data.source === "unavailable" ? data.error || "企业档案服务暂不可用，请稍后重试" : undefined} onRetry={() => void data.refresh()} />
      <div className="business-metric-grid"><MetricCard title="企业总量" value={searchRows.length.toLocaleString()} description="当前授权范围企业库" icon={<Building2 />} emphasis="primary" hint="企业名录" /><MetricCard title="高新技术企业" value={highTechCount.toLocaleString()} description="重点科技企业" variant="surface" /><MetricCard title="专精特新企业" value={specialtyCount.toLocaleString()} description="创新型企业" variant="surface" /><MetricCard title="近一年新增" value={recentCount.toLocaleString()} description="按登记日期统计" variant="surface" /></div>

      <section className="company-search-panel">
        <div className="company-search-main"><SearchField value={keyword} onChange={(value) => { setKeyword(value); setBatchRows(null); }} placeholder="输入企业名称、统一社会信用代码或产品关键词" onKeyDown={(event) => { if (event.key === "Enter") setSearched(true); }} /><Button onClick={() => setSearched(true)}><Search data-icon="inline-start" />查询企业</Button><Button variant="outline" onClick={() => setDrawerOpen(true)}><Filter data-icon="inline-start" />高级筛选{activeConditions.length > 0 && <Badge variant="secondary">{activeConditions.length}</Badge>}</Button><Button variant="ghost" onClick={() => setBatchOpen(true)}>批量查询</Button></div>
        <div className="company-common-searches"><span>常用搜索</span>{commonSearches.map((item) => <button type="button" key={item} onClick={() => applyCommonSearch(item)}>{item}</button>)}</div>
      </section>

      {!hasSearch ? <div className="company-search-landing">
        <section className="company-quick-section"><header><div><h2>热门功能推荐</h2><p>快速进入常用企业服务</p></div></header><div className="company-quick-grid">{quickActions.map((item) => <button type="button" key={item.action} onClick={() => selectQuickAction(item.action)}><span><Building2 /></span><strong>{item.title}</strong><small>{item.description}</small><ArrowRight /></button>)}</div></section>
        <section className="company-recommendation-section"><header><div><h2>优质企业推荐</h2><p>按规模、研发投入与知识产权等培育特征筛选，已持有对应资质的企业不在列</p></div><Button variant="outline" size="sm" disabled={recommendationRows.length < 2} onClick={() => { setRecommendationOffset((current) => current + 5); }}>换一批</Button></header><div className="company-recommendation-tabs" role="tablist">{recommendedTabs.map((tab) => <button type="button" role="tab" aria-selected={activeRecommendation === tab.kind} className={activeRecommendation === tab.kind ? "is-active" : ""} key={tab.kind} onClick={() => { setActiveRecommendation(tab.kind); setRecommendationOffset(0); }}>{tab.label}</button>)}</div><div className="company-recommendation-grid">{recommendedBatch.map((row) => <article key={row.id}><div className="company-recommendation-mark">{String(row.name).slice(0, 1)}</div><button type="button" className="business-link" onClick={() => navigate(`/subsidy/company/${row.id}`)}>{row.shortName ?? row.name}</button><p>{row.industry} · {row.district}</p><div>{companyTags(row).slice(0, 2).map((tag) => <Badge key={tag} variant="outline">{tag}</Badge>)}</div></article>)}</div>{!recommendedBatch.length && <div className="business-empty-hint"><strong>暂无符合培育特征的企业</strong><span>可切换其他培育方向查看候选企业。</span></div>}</section>
      </div> : <section className="company-search-results"><header className="company-results-heading"><div><h2>检索结果</h2><p>匹配到 {resultType === "product" ? activeProducts.length : resultType === "company" ? filteredCompanies.length : filteredCompanies.length + activeProducts.length} 条信息</p></div><div className="company-result-actions"><NativeSelect label="排序方式" value={sort} onChange={setSort} options={[{ value: "relevance", label: "综合排序" }, { value: "social", label: "社保人数优先" }, { value: "capital", label: "注册资本优先" }]} /><Button variant="ghost" onClick={clearSearch}><X data-icon="inline-start" />清空条件</Button></div></header>
        {activeConditions.length > 0 && <div className="business-chip-row">{activeConditions.map(([key, value]) => <button key={key} type="button" className="chip-filter-selected-chip" onClick={() => updateFilter(key, "")}>{filterGroups.flatMap((group) => group.fields).find((field) => field.key === key)?.label ?? (key === "recent" ? "成立时间" : key === "reachable" ? "触达资源" : key)}：{value}<X aria-hidden="true" /></button>)}</div>}
        <div className="company-result-tabs" role="tablist"><button type="button" role="tab" aria-selected={resultType === "all"} className={resultType === "all" ? "is-active" : ""} onClick={() => setResultType("all")}>全部 <Badge variant="secondary">{filteredCompanies.length + activeProducts.length}</Badge></button><button type="button" role="tab" aria-selected={resultType === "company"} className={resultType === "company" ? "is-active" : ""} onClick={() => setResultType("company")}>查企业 <Badge variant="secondary">{filteredCompanies.length}</Badge></button><button type="button" role="tab" aria-selected={resultType === "product"} className={resultType === "product" ? "is-active" : ""} onClick={() => setResultType("product")}>查产品 <Badge variant="secondary">{activeProducts.length}</Badge></button></div>
        {visibleCompanies.length > 0 && <div className="company-result-table"><DataTable columns={companyColumns} data={visibleCompanies} detailTitle="企业档案摘要" renderDetails={(row) => <CompanySummary row={row} />} /></div>}
        {visibleProducts.length > 0 && <div className="company-result-table"><DataTable columns={productColumns} data={visibleProducts} openRowDetails={false} /></div>}
        {!visibleCompanies.length && !visibleProducts.length && <div className="business-empty-hint"><Search /><strong>没有找到符合条件的企业或产品</strong><span>调整搜索词或筛选条件后再次查询。</span><Button variant="outline" onClick={clearSearch}>清空搜索条件</Button></div>}
      </section>}

      {compare.length > 0 && <section className="company-compare-section" id="company-compare"><header><div><h2>企业对比</h2><p>最多选择 4 家企业进行横向比较</p></div><Button variant="outline" onClick={() => setCompare([])}>清空对比</Button></header><div className="compare-table" style={{ gridTemplateColumns: `110px repeat(${compare.length}, minmax(120px, 1fr))` }}><div className="compare-label">企业名称</div>{compare.map((row) => <div key={row.id} className="compare-title"><strong>{row.shortName || row.name}</strong><button type="button" aria-label={`移出对比 ${row.name}`} onClick={() => toggleCompare(row)}><X aria-hidden="true" /></button></div>)}<div className="compare-label">所属行业</div>{compare.map((row) => <span key={row.id}>{row.industry}</span>)}<div className="compare-label">企业规模</div>{compare.map((row) => <span key={row.id}>{row.scale}</span>)}<div className="compare-label">社保人数</div>{compare.map((row) => <span key={row.id}>{row.socialSecurity} 人</span>)}<div className="compare-label">注册资本</div>{compare.map((row) => <span key={row.id}>{row.regCapital}</span>)}<div className="compare-label">园区</div>{compare.map((row) => <span key={row.id}>{row.park}</span>)}</div></section>}

      <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}><SheetContent side="right" className="company-filter-sheet"><SheetHeader><SheetTitle>企业高级筛选</SheetTitle><SheetDescription>组合企业区域、产业、项目、研发和经营信息查找目标企业。</SheetDescription></SheetHeader><div className="company-filter-groups">{filterGroups.map((group) => <section key={group.key}><h3>{group.label}</h3>{group.fields.map((field) => <div className="company-filter-field" key={field.key}>{field.options ? <NativeSelect label={field.label} value={filters[field.key] ?? ""} onChange={(value) => setFilters((current) => ({ ...current, [field.key]: value }))} options={field.key === "park" ? [...field.options, ...customParks] : field.options} /> : <label><span>{field.label}</span><Input value={filters[field.key] ?? ""} onChange={(event) => setFilters((current) => ({ ...current, [field.key]: event.target.value }))} placeholder={field.placeholder} /></label>}{field.key === "park" && <Button variant="outline" size="icon" aria-label="新增园区" onClick={() => setParkOpen(true)}><Plus /></Button>}</div>)}</section>)}</div><SheetFooter><Button variant="outline" onClick={() => setFilters({})}>重置</Button><Button onClick={() => { setSearched(true); setDrawerOpen(false); }}>查询企业</Button></SheetFooter></SheetContent></Sheet>
      <Dialog open={batchOpen} onOpenChange={setBatchOpen}><DialogContent className="company-batch-dialog"><DialogHeader><DialogTitle>批量查询企业</DialogTitle><DialogDescription>每行填写一个企业名称或统一社会信用代码，支持同时检索多家企业。</DialogDescription></DialogHeader><Textarea rows={8} value={batchInput} onChange={(event) => setBatchInput(event.target.value)} placeholder={"上海榕萌科技发展有限公司\n91310100100000001A"} /><DialogFooter><Button variant="outline" onClick={() => setBatchOpen(false)}>取消</Button><Button onClick={applyBatchSearch}>开始查询</Button></DialogFooter></DialogContent></Dialog>
      <Dialog open={parkOpen} onOpenChange={setParkOpen}><DialogContent className="max-w-sm"><DialogHeader><DialogTitle>新增园区</DialogTitle><DialogDescription>新增园区将加入本次查询条件。</DialogDescription></DialogHeader><Input value={parkInput} onChange={(event) => setParkInput(event.target.value)} placeholder="输入园区名称" /><DialogFooter><Button variant="outline" onClick={() => setParkOpen(false)}>取消</Button><Button onClick={addPark}>添加园区</Button></DialogFooter></DialogContent></Dialog>
    </div>
  );
}
