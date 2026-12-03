import { Fragment, useEffect, useMemo, useRef, useState, type CSSProperties, type SyntheticEvent } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronsRight, Download, RefreshCw, Waypoints } from "lucide-react";
import { ActionButton } from "@/app/AccessContext";
import { useCurrentCity } from "@/app/CityContext";
import { useReportExport } from "@/app/ReportQueue";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { DataTable, type DataColumn } from "@/../src/components/shared/DataTable";
import { PROVINCES } from "../../../src/mocks/enums";
import {
  chainCoverImage,
  chainIndustries,
  chainPresentIn,
  chainTiers,
  industryCategories,
  industryEnterpriseCount,
  industrySegmentCompanies,
  industrySupplyCompanies,
  segmentEnterpriseCount,
  type ChainIndustry,
  type ChainTier,
} from "@/lib/industryChainData";
import { getParkCategory } from "@/lib/parksBuildingsData";
import { useBusinessCollection } from "@/lib/useBusinessCollection";
import { InlineError, NativeSelect, PageHeading, PageSection, SearchField, StatusValue } from "@/pages/PagePrimitives";
import "./IndustryChartPage.css";

type Row = Record<string, any> & { id: string | number };
type Viewer = { industryId: string; tier: ChainTier; segment?: string };
type ExportRow = { industry: string; category: string; tier: string; segment: string; count: number; tags: string };

// 三个集合都从接口读取；接口为空或异常时不回落内置节点，企业列表按空态 / 错误条展示。
const emptySeed: Row[] = [];
const letters = Array.from({ length: 26 }, (_, index) => String.fromCharCode(65 + index));

function hideBrokenCover(event: SyntheticEvent<HTMLImageElement>) {
  event.currentTarget.hidden = true;
}

function segmentMatches(industry: ChainIndustry, keyword: string) {
  return industry.name.includes(keyword) || chainTiers.some((tier) => industry.segments[tier].some((segment) => segment.name.includes(keyword) || segment.tags.some((tag) => tag.includes(keyword))));
}

export function IndustryChartPage() {
  const navigate = useNavigate();
  const enqueue = useReportExport();
  const { city } = useCurrentCity();
  const nodes = useBusinessCollection<Row>({ key: "youshu-industry-nodes", seed: emptySeed, apiCollection: "industryNodes" });
  const relations = useBusinessCollection<Row>({ key: "youshu-supply-chain", seed: emptySeed, apiCollection: "supplyRelations" });
  const parks = useBusinessCollection<Row>({ key: "youshu-parks-buildings", seed: emptySeed, apiCollection: "parksBuildings" });
  const [region, setRegion] = useState("");
  const [parkFilter, setParkFilter] = useState("");
  const [zoneFilter, setZoneFilter] = useState("");
  const [category, setCategory] = useState("");
  const [keyword, setKeyword] = useState("");
  const [letter, setLetter] = useState("");
  const [industryId, setIndustryId] = useState("");
  const [collapsed, setCollapsed] = useState<Record<ChainTier, boolean>>({ 上游: false, 中游: false, 下游: false });
  const [viewer, setViewer] = useState<Viewer | null>(null);
  const columnRef = useRef<HTMLDivElement>(null);
  const activeCardRef = useRef<HTMLButtonElement>(null);

  const parkRows = useMemo(() => parks.rows.map((row): Row => ({ ...row, category: getParkCategory(row) })), [parks.rows]);
  const parkOptions = useMemo(() => parkRows.filter((row) => row.category === "产业园区").map((row) => String(row.name)), [parkRows]);
  const zoneOptions = useMemo(() => parkRows.filter((row) => row.category === "开发区").map((row) => String(row.name)), [parkRows]);
  const trimmedKeyword = keyword.trim();
  const scopedIndustries = useMemo(() => chainIndustries.filter((industry) => {
    if (category && industry.category !== category) return false;
    if (parkFilter && !chainPresentIn(industry.id, parkFilter)) return false;
    if (zoneFilter && !chainPresentIn(industry.id, zoneFilter)) return false;
    return !trimmedKeyword || segmentMatches(industry, trimmedKeyword);
  }), [category, parkFilter, trimmedKeyword, zoneFilter]);
  const visibleIndustries = useMemo(() => letter ? scopedIndustries.filter((industry) => industry.initial === letter) : scopedIndustries, [letter, scopedIndustries]);
  const letterCounts = useMemo(() => scopedIndustries.reduce<Record<string, number>>((counts, industry) => ({ ...counts, [industry.initial]: (counts[industry.initial] ?? 0) + 1 }), {}), [scopedIndustries]);
  const active: ChainIndustry | undefined = visibleIndustries.find((industry) => industry.id === industryId) ?? visibleIndustries[0];
  const scopeParts = useMemo(() => [region || city, parkFilter, zoneFilter].filter(Boolean), [city, parkFilter, region, zoneFilter]);
  const scope = scopeParts.join("|");
  const scopeLabel = scopeParts.join(" · ");

  const sources = [nodes.source, relations.source, parks.source];
  const source = sources.includes("unavailable") ? "unavailable" : sources.includes("loading") ? "loading" : "server";
  const companyError = nodes.source === "unavailable" || relations.source === "unavailable" ? nodes.error || relations.error || "关联企业数据暂不可用，请稍后重试" : "";
  const retryCompanies = () => { void nodes.refresh(); void relations.refresh(); };

  // 切换字母 / 筛选后，让当前行业卡片在卡片列内保持可见（只滚动卡片列，不带动页面）。
  useEffect(() => {
    const column = columnRef.current;
    const card = activeCardRef.current;
    if (!column || !card) return;
    column.scrollTo({ top: Math.max(0, card.offsetTop - column.clientHeight / 2 + card.clientHeight / 2), behavior: "smooth" });
  }, [active?.id]);

  const viewerIndustry = viewer ? chainIndustries.find((industry) => industry.id === viewer.industryId) : undefined;
  const sheet = viewer && viewerIndustry ? { industry: viewerIndustry, tier: viewer.tier as ChainTier, segmentName: viewer.segment ?? "" } : null;
  const viewerSegment = sheet ? sheet.industry.segments[sheet.tier].find((segment) => segment.name === sheet.segmentName) : undefined;
  const nodeCompanies = viewerSegment && sheet ? industrySegmentCompanies(sheet.industry, viewerSegment, nodes.rows) : [];
  const supplyRows = viewerSegment && sheet ? industrySupplyCompanies(sheet.industry, relations.rows, sheet.tier) : [];
  const supplyColumns: DataColumn<Row>[] = [
    { key: "name", header: "企业名称", cell: (row) => <button type="button" className="business-link" onClick={() => navigate("/subsidy/index", { state: { keyword: row.name } })}>{row.name}</button> },
    { key: "level", header: "供应链角色", cell: (row) => <StatusValue value={row.level} /> },
    { key: "products", header: "主营产品" },
    { key: "park", header: "所属园区" },
  ];
  const exportRows: ExportRow[] = active ? chainTiers.flatMap((tier) => active.segments[tier].map((segment) => ({
    industry: active.name,
    category: active.category,
    tier,
    segment: segment.name,
    count: segmentEnterpriseCount(active, tier, segment, scope),
    tags: segment.tags.join("、"),
  }))) : [];

  return <div className="business-page industry-chart-page">
    <PageHeading title="产业图谱" description="按行业查看上游、中游、下游产业环节及关联企业" source={source} actions={<>
      <Button variant="outline" onClick={() => { void nodes.refresh(); void relations.refresh(); void parks.refresh(); }}><RefreshCw data-icon="inline-start" />刷新数据</Button>
      <ActionButton action="导出" variant="outline" disabled={!active} onClick={() => enqueue("产业图谱.csv", [{ header: "行业", value: (row: ExportRow) => row.industry }, { header: "产业分类", value: (row) => row.category }, { header: "环节层级", value: (row) => row.tier }, { header: "产业环节", value: (row) => row.segment }, { header: "企业数量", value: (row) => row.count }, { header: "细分方向", value: (row) => row.tags }], exportRows)}><Download data-icon="inline-start" />导出台账</ActionButton>
    </>} />
    <PageSection title="产业链看板" description={`共 ${scopedIndustries.length} 个行业 · 当前查看 ${active?.name ?? "—"}`}>
      <div className="industry-chart-filters">
        <NativeSelect label="地区" value={region} onChange={setRegion} options={[...PROVINCES]} placeholder="请输入地区" />
        <NativeSelect label="选择产业园" value={parkFilter} onChange={setParkFilter} options={parkOptions} placeholder="请输入产业园" />
        <NativeSelect label="选择开发区" value={zoneFilter} onChange={setZoneFilter} options={zoneOptions} placeholder="请输入开发区" />
        <NativeSelect label="产业分类" value={category} onChange={setCategory} options={industryCategories} />
        <SearchField value={keyword} onChange={setKeyword} placeholder="搜索行业或产业环节" />
      </div>
      <InlineError message={companyError} onRetry={retryCompanies} />
      <div className="industry-chart-board">
        <span className="industry-chart-deco" aria-hidden="true">产业链图谱</span>
        <nav className="industry-index-rail" aria-label="行业索引">
          <button type="button" className={`industry-index-all${letter ? "" : " is-active"}`} aria-pressed={!letter} onClick={() => setLetter("")}>全</button>
          {letters.map((item) => <button key={item} type="button" className={letter === item ? "is-active" : ""} aria-pressed={letter === item} disabled={!letterCounts[item]} onClick={() => setLetter(letter === item ? "" : item)}>{item}</button>)}
        </nav>
        <div className="industry-card-column" ref={columnRef}>
          {visibleIndustries.map((industry) => {
            const count = industryEnterpriseCount(industry, scope);
            const selected = industry.id === active?.id;
            return <button
              key={industry.id}
              type="button"
              className={`industry-cover-card${selected ? " is-active" : ""}`}
              style={{ "--cover-from": industry.gradient[0], "--cover-to": industry.gradient[1] } as CSSProperties}
              aria-pressed={selected}
              ref={selected ? activeCardRef : undefined}
              onClick={() => setIndustryId(industry.id)}
            >
              <img src={chainCoverImage} alt="" loading="lazy" style={{ objectPosition: industry.position }} onError={hideBrokenCover} />
              <span className="industry-cover-shade" aria-hidden="true" />
              <span className="industry-cover-text"><strong>{industry.name}</strong><em>{count.toLocaleString()}家</em></span>
            </button>;
          })}
          {!visibleIndustries.length && <div className="business-empty-hint"><Waypoints /><strong>没有匹配的行业</strong><span>可调整地区、园区、产业分类或索引字母后重新查看。</span></div>}
        </div>
        <div className="industry-tier-board">
          {active ? chainTiers.map((tier, index) => <Fragment key={tier}>
            {index > 0 && !collapsed[chainTiers[index - 1]] && <span className="industry-tier-flow" aria-hidden="true"><ChevronsRight /></span>}
            <section className="industry-tier-column" data-tier={tier} data-collapsed={collapsed[tier] ? "true" : "false"} aria-label={tier}>
              {collapsed[tier] ? (
                <button type="button" className="industry-tier-rail" aria-expanded="false" aria-label={`展开${tier}`} onClick={() => setCollapsed((current) => ({ ...current, [tier]: false }))}>
                  <span>{tier}</span>
                  <ChevronsRight aria-hidden="true" />
                </button>
              ) : <>
                <header className="industry-tier-head">
                  <strong>{tier}</strong>
                  <div className="industry-tier-actions">
                    <span>{active.segments[tier].length} 个环节</span>
                    <Button type="button" size="xs" variant="ghost" onClick={() => setCollapsed((current) => ({ ...current, [tier]: true }))}>收起</Button>
                    <Button type="button" size="xs" variant="ghost" onClick={() => setViewer({ industryId: active.id, tier })}>全部</Button>
                  </div>
                </header>
                <div className="industry-tier-body">
                  {active.segments[tier].map((segment) => {
                    const count = segmentEnterpriseCount(active, tier, segment, scope);
                    return <button key={segment.name} type="button" className="industry-node-card" onClick={() => setViewer({ industryId: active.id, tier, segment: segment.name })}>
                      <div className="industry-node-head"><strong>{segment.name}</strong><span>{count.toLocaleString()} 家</span></div>
                      <div className="industry-node-tags">{segment.tags.map((tag) => <i key={tag}>{tag}</i>)}</div>
                    </button>;
                  })}
                </div>
              </>}
            </section>
          </Fragment>) : <div className="business-empty-hint"><Waypoints /><strong>当前范围暂无产业链</strong><span>可调整地区、园区或产业分类后重新查看。</span></div>}
        </div>
      </div>
    </PageSection>
    <Sheet open={Boolean(sheet)} onOpenChange={(open) => !open && setViewer(null)}>
      <SheetContent side="right" className="business-detail-sheet industry-node-sheet">
        {sheet && (viewerSegment ? <>
          <SheetHeader>
            <SheetTitle>{viewerSegment.name} · 关联企业</SheetTitle>
            <SheetDescription>{sheet.industry.name} · {sheet.tier}{scopeLabel ? ` · ${scopeLabel}` : ""}</SheetDescription>
          </SheetHeader>
          <div className="industry-node-sheet-body">
            <div className="industry-node-summary">
              <span><small>环节企业数</small><strong>{segmentEnterpriseCount(sheet.industry, sheet.tier, viewerSegment, scope).toLocaleString()}<em>家</em></strong></span>
              <span><small>细分方向</small><strong>{viewerSegment.tags.length}<em>个</em></strong></span>
              <span><small>已登记关联企业</small><strong>{nodeCompanies.length + supplyRows.length}<em>家</em></strong></span>
            </div>
            <InlineError message={companyError} onRetry={retryCompanies} />
            <PageSection title={`节点企业 · ${nodeCompanies.length} 家`} description="按产业环节登记的代表企业">
              <div className="business-company-list">
                {nodeCompanies.map((name, index) => <button key={name} type="button" className="business-company-item" onClick={() => navigate("/subsidy/index", { state: { keyword: name } })}><span>{index + 1}</span><div><strong>{name}</strong><small>{viewerSegment.name} · 产业链登记企业</small></div><ChevronsRight aria-hidden="true" /></button>)}
                {!nodeCompanies.length && <p className="business-muted">当前产业环节尚未登记代表企业。</p>}
              </div>
            </PageSection>
            <PageSection title={`供应链关联企业 · ${supplyRows.length} 家`} description="所属行业与该产业环节方向一致的供应链企业">
              {supplyRows.length
                ? <DataTable columns={supplyColumns} data={supplyRows} openRowDetails={false} emptyText="当前环节尚未登记供应链企业" pageSizeOptions={[10, 20, 50]} />
                : <div className="business-empty-hint"><Waypoints /><span>当前环节尚未登记供应链企业</span></div>}
            </PageSection>
          </div>
        </> : <>
          <SheetHeader>
            <SheetTitle>{sheet.tier} · 全部环节</SheetTitle>
            <SheetDescription>{sheet.industry.name} · 共 {sheet.industry.segments[sheet.tier].length} 个产业环节{scopeLabel ? ` · ${scopeLabel}` : ""}</SheetDescription>
          </SheetHeader>
          <div className="industry-tier-list">
            {sheet.industry.segments[sheet.tier].map((segment) => <button key={segment.name} type="button" className="industry-tier-list-item" onClick={() => setViewer({ industryId: sheet.industry.id, tier: sheet.tier, segment: segment.name })}>
              <span><strong>{segment.name}</strong><small>{segment.tags.join(" · ")}</small></span>
              <b>{segmentEnterpriseCount(sheet.industry, sheet.tier, segment, scope).toLocaleString()} 家</b>
            </button>)}
          </div>
        </>)}
      </SheetContent>
    </Sheet>
  </div>;
}
