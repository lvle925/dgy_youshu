import { ActionButton } from "@/app/AccessContext";
import { useReportExport } from "@/app/ReportQueue";
import { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Building2, Download, LayoutGrid, List, Search, SlidersHorizontal, X } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DataTable, type DataColumn } from "@/../src/components/shared/DataTable";
import { MetricCard } from "@/../src/components/shared/MetricCard";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { companies } from "../../../src/data/mock.js";
import { useBusinessCollection } from "@/lib/useBusinessCollection";
import { InlineError, NativeSelect, PageHeading } from "@/pages/PagePrimitives";
import { CompanySummary } from "./companySummary";
import { companyTagList, cultivationSignals, type CompanyRecord, type CultivationKind } from "@/lib/companyDetailData";
import {
  companyFilterOptionSources,
  filterProfile,
  listCompanyConditions,
  matchesCompanyFilter,
  removeCompanyCondition,
  type CompanyCondition,
  type CompanyFilterRanges,
  type CompanyFilterValue,
} from "@/lib/companyFilterOptions";
import { CompanyFilterDrawer } from "@/components/shared/CompanyFilterDrawer";
import "./CompanySearchPage.css";

type Row = Record<string, any> & { id: string | number };

/** 单维度过滤：全部维度（含自定义区间、「包含 / 不包含」开关）均由此参与匹配。 */
function matchesFilter(row: Row, key: string, value: CompanyFilterValue, ranges: CompanyFilterRanges) {
  return matchesCompanyFilter(row, key, value, ranges);
}

/** 全部维度逐一参与过滤，维度之间为「且」；只填了自定义区间的维度同样参与。 */
function matchesAllFilters(row: Row, value: CompanyFilterValue, ranges: CompanyFilterRanges) {
  return [...new Set([...Object.keys(value), ...Object.keys(ranges)])].every((key) => matchesFilter(row, key, value, ranges));
}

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
const sortOptions = [
  { value: "relevance", label: "综合排序" },
  { value: "capital", label: "注册资本优先" },
  { value: "revenue", label: "营业额优先" },
  { value: "tax", label: "纳税额优先" },
  { value: "social", label: "参保人数优先" },
  { value: "established", label: "成立年限优先" },
];

/** 结果排序比较器：数值维度均取企业画像派生值；缺少任一比较对象时不调整顺序。 */
function compareCompanies(sort: string) {
  const metrics: Record<string, (row: Row) => number> = {
    social: (row) => Number(row.socialSecurity ?? 0),
    capital: (row) => filterProfile(row).capital,
    revenue: (row) => filterProfile(row).revenue,
    tax: (row) => filterProfile(row).tax,
    established: (row) => filterProfile(row).establishedYears,
  };
  const read = metrics[sort];
  if (!read) return () => 0;
  return (left?: Row, right?: Row) => (left && right ? read(right) - read(left) : 0);
}

type TagTone = "blue" | "teal" | "cyan" | "violet" | "rose" | "pink" | "green" | "amber" | "gray";
type CardTag = { label: string; tone: TagTone };
const tagToneRules: Array<[RegExp, TagTone]> = [
  [/高新技术/, "teal"], [/专精特新/, "blue"], [/科技型中小企业/, "cyan"], [/创新型/, "violet"], [/上市/, "green"],
];
function fundingTone(round: string): TagTone {
  if (round === "未融资") return "gray";
  if (["已上市", "IPO", "新三板"].includes(round)) return "green";
  if (["股权融资", "战略融资", "定向增发", "融资"].includes(round)) return "amber";
  return "blue";
}

/** 企业彩色标签：档案标签 + 融资轮次 + 主营收入增长率 + I类知识产权，最多 5 个。 */
function companyCardTags(row: Row): CardTag[] {
  const profile = filterProfile(row);
  const tags: CardTag[] = companyTagList(row).slice(0, 2).map((label) => ({ label, tone: tagToneRules.find(([pattern]) => pattern.test(label))?.[1] ?? "gray" }));
  if (profile.fundingRound !== "未融资" || tags.length < 2) tags.push({ label: profile.fundingRound, tone: fundingTone(profile.fundingRound) });
  if (profile.growthLabel) tags.push({ label: profile.growthLabel, tone: "rose" });
  if (profile.ipClass1Label) tags.push({ label: profile.ipClass1Label, tone: "pink" });
  return tags.slice(0, 5);
}

function CompanyTags({ row, max = 3 }: { row: Row; max?: number }) {
  const tags = companyCardTags(row);
  return (
    <span className="company-result-tags">
      {tags.slice(0, max).map((tag) => <span key={tag.label} className="company-tag-pill" data-tone={tag.tone}>{tag.label}</span>)}
      {tags.length > max && <span className="company-tag-pill" data-tone="gray">+{tags.length - max}</span>}
    </span>
  );
}

/** 企业卡片：名称 + 彩色标签 + 六行工商信息（营业额 / 注册资本 / 注册地址 / 纳税额 / 主营产品 / 经营地址）。 */
function CompanyCard({ row, onOpen }: { row: Row; onOpen: (row: Row) => void }) {
  const profile = filterProfile(row);
  const facts: Array<[string, string]> = [
    ["营业额", profile.revenueBand], ["注册资本", profile.capitalText], ["注册地址", profile.address],
    ["纳税额", profile.taxBand], ["主营产品", profile.products.join("、")], ["经营地址", profile.businessAddress],
  ];
  return (
    <article className="company-card">
      <button type="button" className="business-link company-card-name" onClick={() => onOpen(row)}>{row.name}</button>
      <div className="company-card-tags">
        {companyCardTags(row).map((tag) => <span key={tag.label} className="company-tag-pill" data-tone={tag.tone}>{tag.label}</span>)}
      </div>
      <dl className="company-card-facts">
        {facts.map(([label, value]) => (
          <div key={label}><dt>{label}</dt><dd title={value}>{value || "—"}</dd></div>
        ))}
      </dl>
    </article>
  );
}

export function CompanySearchPage() {
  const enqueue = useReportExport();
  const location = useLocation();
  const navigate = useNavigate();
  const initialState = location.state as { keyword?: string; preset?: string; park?: string; region?: string } | null;
  const [keyword, setKeyword] = useState(() => String(initialState?.keyword ?? ""));
  // 园区/街镇「更多跳转」带入的筛选条件：园区名匹配 park，街镇只有行政区域故匹配 region。
  const [filters, setFilters] = useState<CompanyFilterValue>(() => {
    const initial: CompanyFilterValue = {};
    if (initialState?.park) initial.park = [initialState.park];
    if (initialState?.region) initial.region = [initialState.region];
    return initial;
  });
  const [ranges, setRanges] = useState<CompanyFilterRanges>({});
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [compare, setCompare] = useState<Row[]>([]);
  const [batchOpen, setBatchOpen] = useState(false);
  const [batchInput, setBatchInput] = useState("");
  const [batchRows, setBatchRows] = useState<Row[] | null>(null);
  const [customParks, setCustomParks] = useState<string[]>([]);
  const [activeRecommendation, setActiveRecommendation] = useState<CultivationKind>(recommendedTabs[0].kind);
  const [recommendationOffset, setRecommendationOffset] = useState(0);
  const [resultType, setResultType] = useState("all");
  const [view, setView] = useState<"list" | "card">("list");
  const [sort, setSort] = useState("relevance");
  const [searched, setSearched] = useState(Boolean(initialState?.keyword || initialState?.preset || initialState?.park || initialState?.region));
  const data = useBusinessCollection<Row>({ key: "youshu-company-search", seed: companies as Row[], apiCollection: "companyArchives" });
  // 不再在后端为空/异常时静默回落内置数据（12-01 裁定 D4，与商机地图一致）：异常走错误条 + 重试，无结果走空态。
  const searchRows = data.rows;
  const activeConditions = useMemo(() => listCompanyConditions(filters, ranges), [filters, ranges]);
  const optionSources = useMemo(() => companyFilterOptionSources(searchRows as CompanyRecord[]), [searchRows]);
  const hasSearch = Boolean(keyword.trim() || activeConditions.length || batchRows || searched);
  const filteredCompanies = useMemo(() => {
    const sourceRows = batchRows ?? searchRows;
    const found = sourceRows.filter((row) => {
      const profile = filterProfile(row);
      const searchable = `${row.name} ${row.code} ${row.industry} ${profile.product} ${profile.products.join(" ")}`.toLowerCase();
      return (!keyword || searchable.includes(keyword.trim().toLowerCase())) && matchesAllFilters(row, filters, ranges);
    });
    return [...found].sort(compareCompanies(sort));
  }, [filters, ranges, batchRows, keyword, searchRows, sort]);
  const highTechCount = searchRows.filter((row) => companyTagList(row).some((tag) => tag.includes("高新技术"))).length;
  const specialtyCount = searchRows.filter((row) => companyTagList(row).some((tag) => tag.includes("专精特新"))).length;
  const recentCount = searchRows.filter((row) => Number(String(row.registerDate ?? "").slice(0, 4)) >= new Date().getFullYear() - 1).length;
  const recommendationRows = searchRows.filter((row) => cultivationSignals(row)[activeRecommendation]);
  const recommendedBatch = recommendationRows.length ? Array.from({ length: Math.min(5, recommendationRows.length) }, (_, i) => recommendationRows[(recommendationOffset + i) % recommendationRows.length]) : [];
  const matchingCompanyIds = new Set(filteredCompanies.map(row => String(row.id)));
  const companyById = new Map(searchRows.map((row) => [String(row.id), row]));
  const activeProducts = searchRows.filter(row => (!batchRows && !activeConditions.length && !Object.keys(ranges).length) || matchingCompanyIds.has(String(row.id))).map(row => ({ id: `product-${row.id}`, companyId: row.id, name: filterProfile(row).product, company: String(row.name), category: String(row.industry ?? ""), service: "产品与技术服务", region: String(row.district ?? "") })).filter((row) => !keyword || `${row.name} ${row.company} ${row.category} ${row.service}`.toLowerCase().includes(keyword.trim().toLowerCase()));
  const visibleCompanies = resultType === "product" ? [] : filteredCompanies;
  const sortedProducts = [...activeProducts].sort((left, right) => compareCompanies(sort)(companyById.get(String(left.companyId)), companyById.get(String(right.companyId))));
  const visibleProducts = resultType === "company" ? [] : sortedProducts;
  const inCompare = (row: Row) => compare.some((item) => String(item.id) === String(row.id));
  const companyColumns: DataColumn<Row>[] = [
    { key: "name", header: "企业名称", sortable: true, accessor: (row) => String(row.name ?? ""), cell: (row) => (
      <span className="data-cell-rich">
        <strong className="data-cell-rich-main"><button type="button" className="business-link" onClick={() => navigate(`/subsidy/company/${row.id}`)}>{row.name}</button></strong>
        <small className="data-cell-rich-sub">{[row.industry, row.scale ? `${row.scale}企业` : ""].filter(Boolean).join(" · ")}</small>
      </span>
    ) },
    { key: "tags", header: "标签", cell: (row) => <CompanyTags row={row} /> },
    { key: "revenue", header: "营业额", sortable: true, accessor: (row) => filterProfile(row).revenue, cell: (row) => filterProfile(row).revenueBand },
    { key: "tax", header: "纳税额", sortable: true, accessor: (row) => filterProfile(row).tax, cell: (row) => filterProfile(row).taxBand },
    { key: "regCapital", header: "注册资本", sortable: true, accessor: (row) => filterProfile(row).capital },
    { key: "products", header: "主营产品", cell: (row) => <span className="company-result-ellipsis" title={filterProfile(row).products.join("、")}>{filterProfile(row).products.join("、")}</span> },
    { key: "address", header: "注册地址", cell: (row) => <span className="company-result-ellipsis" title={filterProfile(row).address}>{filterProfile(row).address || "—"}</span> },
    { key: "businessAddress", header: "经营地址", cell: (row) => <span className="company-result-ellipsis" title={filterProfile(row).businessAddress}>{filterProfile(row).businessAddress || "—"}</span> },
    { key: "compare", header: "对比", cell: (row) => <Button size="sm" variant="outline" onClick={() => toggleCompare(row)}>{inCompare(row) ? "已加入" : "加入对比"}</Button> },
  ];
  const productColumns: DataColumn<(typeof activeProducts)[number]>[] = [
    { key: "name", header: "产品 / 服务", sortable: true },
    { key: "company", header: "所属企业", cell: (row) => <button className="business-link" onClick={() => { navigate(`/subsidy/company/${row.companyId}`); }}>{row.company}</button> },
    { key: "category", header: "产业分类" },
    { key: "service", header: "服务类型" },
    { key: "region", header: "所在区域" },
  ];
  const exportColumns = [
    { header: "企业名称", value: (row: Row) => row.name },
    { header: "标签", value: (row: Row) => companyCardTags(row).map((tag) => tag.label).join("、") },
    { header: "营业额", value: (row: Row) => filterProfile(row).revenueBand },
    { header: "纳税额", value: (row: Row) => filterProfile(row).taxBand },
    { header: "注册资本", value: (row: Row) => filterProfile(row).capitalText },
    { header: "主营产品", value: (row: Row) => filterProfile(row).products.join("、") },
    { header: "注册地址", value: (row: Row) => filterProfile(row).address },
    { header: "经营地址", value: (row: Row) => filterProfile(row).businessAddress },
    { header: "所属行业", value: (row: Row) => row.industry },
    { header: "所在区域", value: (row: Row) => row.district },
  ];
  const exportRows = () => enqueue("企业名录.csv", exportColumns, filteredCompanies);
  const openCompany = (row: Row) => navigate(`/subsidy/company/${row.id}`);

  function toggleCompare(row: Row) {
    if (inCompare(row)) {
      setCompare((current) => current.filter((item) => String(item.id) !== String(row.id)));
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
    setRanges({});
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
    setRanges({});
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
      setFilters({ phone: ["有"] });
      setRanges({});
      setKeyword("");
      setSearched(true);
    }
  }

  /** 常用搜索落到对应的高级筛选维度（多选维度采用追加）。 */
  function patchFilter(patch: CompanyFilterValue) {
    setRanges({});
    setFilters((current) => {
      const next = { ...current };
      for (const [key, options] of Object.entries(patch)) next[key] = [...new Set([...(current[key] ?? []), ...options])];
      return next;
    });
  }

  function applyCommonSearch(value: string) {
    if (value === "高新技术企业" || value === "专精特新") patchFilter({ tags: [value] });
    else if (value === "浦东新区") patchFilter({ region: [value] });
    else if (value === "近一年新增") patchFilter({ establishYears: ["1年内"] });
    else setKeyword(value);
    setSearched(true);
  }

  function removeCondition(condition: CompanyCondition) {
    const next = removeCompanyCondition({ value: filters, ranges, key: condition.key, option: condition.option });
    setFilters(next.value);
    setRanges(next.ranges);
  }

  return (
    <div className="business-page company-search-page">
      <PageHeading title="企业查询" description="检索企业工商信息、产品服务与产业发展画像" source={data.source} actions={<ActionButton action="导出" variant="outline" onClick={exportRows}><Download data-icon="inline-start" />导出企业</ActionButton>} />
      <InlineError message={data.source === "unavailable" ? data.error || "企业档案服务暂不可用，请稍后重试" : undefined} onRetry={() => void data.refresh()} />

      <section className="company-search-hero" aria-label="企业搜索">
        <div className="company-search-hero-box">
          <Search aria-hidden="true" />
          <Input
            value={keyword}
            aria-label="企业关键词"
            placeholder="请输入企业关键词"
            className="company-search-hero-input"
            onChange={(event) => { setKeyword(event.target.value); setBatchRows(null); }}
            onKeyDown={(event) => { if (event.key === "Enter") setSearched(true); }}
          />
          <Button type="button" variant="ghost" className="company-search-hero-batch" onClick={() => setBatchOpen(true)}><List data-icon="inline-start" />批量查询</Button>
          <Button type="button" onClick={() => setSearched(true)}>搜一下</Button>
        </div>
        <div className="company-search-hero-foot">
          <span>常用搜索：</span>
          {commonSearches.map((item) => <button type="button" key={item} onClick={() => applyCommonSearch(item)}>{item}</button>)}
          <button type="button" className="company-search-hero-advanced" onClick={() => setDrawerOpen(true)}>
            <SlidersHorizontal aria-hidden="true" />高级筛选{activeConditions.length > 0 && <span className="company-search-hero-count">{activeConditions.length}</span>}
          </button>
        </div>
      </section>

      <div className="business-metric-grid"><MetricCard title="企业总量" value={searchRows.length.toLocaleString()} description="当前授权范围企业库" icon={<Building2 />} emphasis="primary" hint="企业名录" /><MetricCard title="高新技术企业" value={highTechCount.toLocaleString()} description="重点科技企业" variant="surface" /><MetricCard title="专精特新企业" value={specialtyCount.toLocaleString()} description="创新型企业" variant="surface" /><MetricCard title="近一年新增" value={recentCount.toLocaleString()} description="按登记日期统计" variant="surface" /></div>

      {!hasSearch ? <div className="company-search-landing">
        <section className="company-quick-section">
          <header><div><h2>热门功能推荐</h2><p>快速进入常用企业服务</p></div></header>
          <div className="company-quick-list">
            {quickActions.map((item) => (
              <button type="button" key={item.action} className="company-quick-card" onClick={() => selectQuickAction(item.action)}>
                <span className="company-quick-icon"><Building2 /></span>
                <strong>{item.title}</strong>
                <small>{item.description}</small>
              </button>
            ))}
          </div>
        </section>
        <section className="company-recommendation-section">
          <header><div><h2>优质企业推荐</h2><p>按规模、研发投入与知识产权等培育特征筛选，已持有对应资质的企业不在列</p></div><Button variant="outline" size="sm" disabled={recommendationRows.length < 2} onClick={() => { setRecommendationOffset((current) => current + 5); }}>换一批</Button></header>
          <div className="company-recommendation-tabs" role="tablist">
            {recommendedTabs.map((tab) => <button type="button" role="tab" aria-selected={activeRecommendation === tab.kind} className={activeRecommendation === tab.kind ? "is-active" : ""} key={tab.kind} onClick={() => { setActiveRecommendation(tab.kind); setRecommendationOffset(0); }}>{tab.label}</button>)}
          </div>
          <div className="company-recommendation-list">
            {recommendedBatch.map((row) => <CompanyCard key={row.id} row={row} onOpen={openCompany} />)}
          </div>
          {!recommendedBatch.length && <div className="business-empty-hint"><strong>暂无符合培育特征的企业</strong><span>可切换其他培育方向查看候选企业。</span></div>}
        </section>
      </div> : <section className="company-search-results">
        <header className="company-results-heading">
          <div><h2>检索结果</h2><p>匹配到 {resultType === "product" ? activeProducts.length : resultType === "company" ? filteredCompanies.length : filteredCompanies.length + activeProducts.length} 条信息</p></div>
          <div className="company-result-actions">
            <NativeSelect label="排序方式" value={sort} onChange={setSort} options={sortOptions} />
            <div className="business-view-switch" role="group" aria-label="结果视图">
              <Button type="button" size="sm" variant={view === "list" ? "default" : "outline"} aria-pressed={view === "list"} onClick={() => setView("list")}><List data-icon="inline-start" />列表</Button>
              <Button type="button" size="sm" variant={view === "card" ? "default" : "outline"} aria-pressed={view === "card"} onClick={() => setView("card")}><LayoutGrid data-icon="inline-start" />卡片</Button>
            </div>
            <ActionButton action="导出" variant="outline" onClick={exportRows}><Download data-icon="inline-start" />导出</ActionButton>
            <Button variant="ghost" onClick={clearSearch}><X data-icon="inline-start" />清空条件</Button>
          </div>
        </header>
        {activeConditions.length > 0 && <div className="business-chip-row company-result-chips">
          {activeConditions.map((condition) => <button key={`${condition.key}-${condition.option}`} type="button" className="chip-filter-selected-chip" onClick={() => removeCondition(condition)}>{condition.text}<X aria-hidden="true" /></button>)}
        </div>}
        <div className="company-result-tabs" role="tablist">
          <button type="button" role="tab" aria-selected={resultType === "all"} className={resultType === "all" ? "is-active" : ""} onClick={() => setResultType("all")}>全部 <Badge variant="secondary">{filteredCompanies.length + activeProducts.length}</Badge></button>
          <button type="button" role="tab" aria-selected={resultType === "company"} className={resultType === "company" ? "is-active" : ""} onClick={() => setResultType("company")}>查企业 <Badge variant="secondary">{filteredCompanies.length}</Badge></button>
          <button type="button" role="tab" aria-selected={resultType === "product"} className={resultType === "product" ? "is-active" : ""} onClick={() => setResultType("product")}>查产品 <Badge variant="secondary">{activeProducts.length}</Badge></button>
        </div>
        {visibleCompanies.length > 0 && (view === "list"
          ? <div className="company-result-table"><DataTable columns={companyColumns} data={visibleCompanies} detailTitle="企业档案摘要" renderDetails={(row) => <CompanySummary row={row} />} /></div>
          : <div className="company-result-card-grid">{visibleCompanies.map((row) => <CompanyCard key={row.id} row={row} onOpen={openCompany} />)}</div>)}
        {visibleProducts.length > 0 && <div className="company-result-table"><DataTable columns={productColumns} data={visibleProducts} openRowDetails={false} /></div>}
        {!visibleCompanies.length && !visibleProducts.length && <div className="business-empty-hint"><Search /><strong>没有找到符合条件的企业或产品</strong><span>调整搜索词或筛选条件后再次查询。</span><Button variant="outline" onClick={clearSearch}>清空搜索条件</Button></div>}
      </section>}

      {compare.length > 0 && <section className="company-compare-section" id="company-compare"><header><div><h2>企业对比</h2><p>最多选择 4 家企业进行横向比较</p></div><Button variant="outline" onClick={() => setCompare([])}>清空对比</Button></header><div className="compare-table" style={{ gridTemplateColumns: `110px repeat(${compare.length}, minmax(120px, 1fr))` }}><div className="compare-label">企业名称</div>{compare.map((row) => <div key={row.id} className="compare-title"><strong>{row.shortName || row.name}</strong><button type="button" aria-label={`移出对比 ${row.name}`} onClick={() => toggleCompare(row)}><X aria-hidden="true" /></button></div>)}<div className="compare-label">所属行业</div>{compare.map((row) => <span key={row.id}>{row.industry}</span>)}<div className="compare-label">企业规模</div>{compare.map((row) => <span key={row.id}>{row.scale}</span>)}<div className="compare-label">营业额</div>{compare.map((row) => <span key={row.id}>{filterProfile(row).revenueBand}</span>)}<div className="compare-label">纳税额</div>{compare.map((row) => <span key={row.id}>{filterProfile(row).taxBand}</span>)}<div className="compare-label">参保人数</div>{compare.map((row) => <span key={row.id}>{row.socialSecurity} 人</span>)}<div className="compare-label">注册资本</div>{compare.map((row) => <span key={row.id}>{filterProfile(row).capitalText}</span>)}<div className="compare-label">园区</div>{compare.map((row) => <span key={row.id}>{row.park}</span>)}</div></section>}

      <CompanyFilterDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        value={filters}
        ranges={ranges}
        onChange={setFilters}
        onRangesChange={setRanges}
        onQuery={() => { setSearched(true); setDrawerOpen(false); }}
        optionSources={optionSources}
        extraOptions={{ park: customParks }}
        onAddPark={(name) => setCustomParks((current) => current.includes(name) ? current : [...current, name])}
      />
      <Dialog open={batchOpen} onOpenChange={setBatchOpen}><DialogContent className="company-batch-dialog"><DialogHeader><DialogTitle>批量查询企业</DialogTitle><DialogDescription>每行填写一个企业名称或统一社会信用代码，支持同时检索多家企业。</DialogDescription></DialogHeader><Textarea rows={8} value={batchInput} onChange={(event) => setBatchInput(event.target.value)} placeholder={"上海榕萌科技发展有限公司\n91310100000000001A"} /><DialogFooter><Button variant="outline" onClick={() => setBatchOpen(false)}>取消</Button><Button onClick={applyBatchSearch}>开始查询</Button></DialogFooter></DialogContent></Dialog>
    </div>
  );
}
