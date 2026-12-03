import { useMemo, useState, type CSSProperties, type FormEvent, type SyntheticEvent } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowDownWideNarrow, ChevronRight, Eye, Plus, Search, Waypoints } from "lucide-react";
import { toast } from "sonner";
import { ActionButton } from "@/app/AccessContext";
import { useCurrentCity } from "@/app/CityContext";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { DataTable, type DataColumn } from "@/../src/components/shared/DataTable";
import { PROVINCES } from "../../../src/mocks/enums";
import { industriesShort } from "../../../src/data/mock.js";
import {
  chainCoverImage,
  chainEnterpriseCount,
  chainNodeCount,
  chainPresentIn,
  chainTiers,
  supplyChainsFor,
  supplyCompaniesFor,
  supplySectorTree,
  supplyTabs,
  type ChainTier,
  type SupplyChain,
  type SupplyTabId,
} from "@/lib/industryChainData";
import { getParkCategory } from "@/lib/parksBuildingsData";
import { useBusinessCollection } from "@/lib/useBusinessCollection";
import { FormDialog, FormField, InlineError, NativeSelect, PageHeading, PageSection, SectionTabs, StatusValue } from "@/pages/PagePrimitives";
import "./IndustrySupplyPage.css";

type Row = Record<string, any> & { id: string | number };
type Viewer = { chainId: string; tier: ChainTier | "全部" };
type SortKey = "enterprises" | "upstream" | "downstream";
type ChainStats = { total: number; up: number; mid: number; down: number };

// 供应链企业从接口读取；接口为空或异常时不回落内置企业，抽屉内按空态 / 错误条展示。产业链卡片本身为稳定生成的本地数据。
const emptySeed: Row[] = [];
const viewTiers: Array<ChainTier | "全部"> = ["全部", ...chainTiers];
const sortLabels: Record<SortKey, string> = { enterprises: "企业数量从高到低", upstream: "上游节点从多到少", downstream: "下游节点从多到少" };
const supplyRoles = ["链主企业", "核心供应商", "配套企业"];

function hideBrokenCover(event: SyntheticEvent<HTMLImageElement>) {
  event.currentTarget.hidden = true;
}

function chainStats(chain: SupplyChain, scope: string): ChainStats {
  return {
    total: chainEnterpriseCount(chain, scope),
    up: chainNodeCount(chain, "上游", scope),
    mid: chainNodeCount(chain, "中游", scope),
    down: chainNodeCount(chain, "下游", scope),
  };
}

export function IndustrySupplyPage() {
  const navigate = useNavigate();
  const { city } = useCurrentCity();
  const relations = useBusinessCollection<Row>({ key: "youshu-supply-chain", seed: emptySeed, apiCollection: "supplyRelations" });
  const parks = useBusinessCollection<Row>({ key: "youshu-parks-buildings", seed: emptySeed, apiCollection: "parksBuildings" });
  const [tab, setTab] = useState<SupplyTabId>("国民经济");
  const [sector, setSector] = useState("");
  const [subSector, setSubSector] = useState("");
  const [expanded, setExpanded] = useState<string[]>([]);
  const [treeSearchOpen, setTreeSearchOpen] = useState(false);
  const [treeKeyword, setTreeKeyword] = useState("");
  const [region, setRegion] = useState("");
  const [parkFilter, setParkFilter] = useState("");
  const [keywordInput, setKeywordInput] = useState("");
  const [keyword, setKeyword] = useState("");
  const [sort, setSort] = useState<SortKey>("enterprises");
  const [viewer, setViewer] = useState<Viewer | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState({ name: "", industry: "生物医药", level: "配套企业", products: "", park: "" });

  const parkRows = useMemo(() => parks.rows.map((row): Row => ({ ...row, category: getParkCategory(row) })), [parks.rows]);
  const parkOptions = useMemo(() => parkRows.filter((row) => Number(row.enterprises ?? 0) > 0).map((row) => String(row.name)), [parkRows]);
  const scopeParts = useMemo(() => [region || city, parkFilter].filter(Boolean), [city, parkFilter, region]);
  const scope = scopeParts.join("|");
  const scopeLabel = scopeParts.join(" · ");

  const sectors = supplySectorTree(tab);
  const trimmedTreeKeyword = treeKeyword.trim();
  const treeMatches = trimmedTreeKeyword ? sectors.filter((node) => node.name.includes(trimmedTreeKeyword) || node.children.some((child) => child.includes(trimmedTreeKeyword))) : sectors;
  const sectorCounts = useMemo(() => supplyChainsFor(tab).reduce<Record<string, number>>((counts, chain) => ({ ...counts, [chain.sector]: (counts[chain.sector] ?? 0) + 1 }), {}), [tab]);

  const trimmedKeyword = keyword.trim();
  const chains = useMemo(() => supplyChainsFor(tab).filter((chain) => {
    if (sector && chain.sector !== sector) return false;
    if (subSector && chain.subSector !== subSector) return false;
    if (parkFilter && !chainPresentIn(chain.id, parkFilter)) return false;
    return !trimmedKeyword || chain.name.includes(trimmedKeyword) || chain.keywords.some((item) => item.includes(trimmedKeyword));
  }), [parkFilter, sector, subSector, tab, trimmedKeyword]);
  const statsById = useMemo(() => Object.fromEntries(chains.map((chain) => [chain.id, chainStats(chain, scope)])) as Record<string, ChainStats>, [chains, scope]);
  const sortedChains = useMemo(() => [...chains].sort((a, b) => {
    const weight = sort === "upstream" ? "up" : sort === "downstream" ? "down" : "total";
    return (statsById[b.id][weight] - statsById[a.id][weight]) || (statsById[b.id].total - statsById[a.id].total);
  }), [chains, sort, statsById]);

  const sources = [relations.source, parks.source];
  const source = sources.includes("unavailable") ? "unavailable" : sources.includes("loading") ? "loading" : "server";
  const relationError = relations.source === "unavailable" ? relations.error || "供应链企业数据暂不可用，请稍后重试" : "";

  const viewerChain = viewer ? supplyChainsFor(tab).find((chain) => chain.id === viewer.chainId) : undefined;
  const viewerTier: ChainTier | "全部" = viewer?.tier ?? "全部";
  const viewerStats = viewerChain ? chainStats(viewerChain, scope) : undefined;
  const viewerRows = viewerChain ? supplyCompaniesFor(viewerChain, relations.rows, viewerTier === "全部" ? undefined : viewerTier) : [];
  const companyColumns: DataColumn<Row>[] = [
    { key: "name", header: "企业名称", cell: (row) => <button type="button" className="business-link" onClick={() => navigate("/subsidy/index", { state: { keyword: row.name } })}>{row.name}</button> },
    { key: "level", header: "供应链角色", cell: (row) => <StatusValue value={row.level} /> },
    { key: "products", header: "主营产品" },
    { key: "park", header: "所属园区" },
  ];

  function changeTab(next: string) {
    setTab(next as SupplyTabId);
    setSector("");
    setSubSector("");
    setExpanded([]);
    setTreeKeyword("");
    setKeyword("");
    setKeywordInput("");
    setViewer(null);
  }
  function submitKeyword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setKeyword(keywordInput.trim());
  }
  async function addCompany(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.name.trim()) return toast.warning("请填写企业名称");
    try {
      await relations.createRecord({ ...form, park: form.park || parkOptions[0] || "" } as Omit<Row, "id">);
      setAddOpen(false);
      setForm({ ...form, name: "", products: "" });
      toast.success("供应链企业已新增");
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "新增失败");
    }
  }

  return <div className="business-page supply-chain-page">
    <PageHeading title="供应链" description="按行业查看产业链上下游节点，检索链主、核心供应商与配套企业" source={source} actions={<ActionButton action="新增" onClick={() => setAddOpen(true)}><Plus data-icon="inline-start" />新增企业</ActionButton>} />
    <PageSection className="supply-chain-section">
      <div className="supply-tabs-line">
        <SectionTabs items={supplyTabs.map((item) => ({ key: item, label: item }))} value={tab} onChange={changeTab} />
        <div className="supply-tree-tools">
          {treeSearchOpen && <Input className="supply-tree-search" aria-label="搜索行业" placeholder="搜索行业" value={treeKeyword} onChange={(event) => setTreeKeyword(event.target.value)} />}
          <Button type="button" variant="ghost" size="icon-sm" aria-label="搜索行业" aria-pressed={treeSearchOpen} onClick={() => { setTreeSearchOpen(!treeSearchOpen); setTreeKeyword(""); }}><Search /></Button>
        </div>
      </div>
      <div className="supply-layout">
        <aside className="supply-tree" aria-label="行业分类">
          <button type="button" className={`supply-tree-all${!sector ? " is-active" : ""}`} aria-current={!sector ? "true" : undefined} onClick={() => { setSector(""); setSubSector(""); }}>全部</button>
          {treeMatches.map((node) => {
            const open = treeSearchOpen && Boolean(trimmedTreeKeyword) ? true : expanded.includes(node.name);
            const active = sector === node.name && !subSector;
            const children = trimmedTreeKeyword ? node.children.filter((child) => child.includes(trimmedTreeKeyword)) : node.children;
            return <div key={node.name} className="supply-tree-node">
              <div className={`supply-tree-row${active ? " is-active" : ""}`}>
                <button type="button" className="supply-tree-label" title={node.name} onClick={() => { setSector(node.name); setSubSector(""); }}>
                  <span>{node.name}</span>
                  <small>{sectorCounts[node.name] ?? 0}</small>
                </button>
                {node.children.length > 0 && <button type="button" className={`supply-tree-toggle${open ? " is-open" : ""}`} aria-expanded={open} aria-label={`${open ? "收起" : "展开"}${node.name}子行业`} onClick={() => setExpanded((current) => current.includes(node.name) ? current.filter((item) => item !== node.name) : [...current, node.name])}><ChevronRight /></button>}
              </div>
              {open && children.map((child) => <button type="button" key={child} className={`supply-tree-child${sector === node.name && subSector === child ? " is-active" : ""}`} onClick={() => { setSector(node.name); setSubSector(child); }}>{child}</button>)}
            </div>;
          })}
          {!treeMatches.length && <p className="business-muted supply-tree-empty">没有匹配的行业</p>}
        </aside>
        <div className="supply-main">
          <div className="supply-filters">
            <NativeSelect label="地区" value={region} onChange={setRegion} options={[...PROVINCES]} placeholder="请输入地区" />
            <NativeSelect label="选择产业园" value={parkFilter} onChange={setParkFilter} options={parkOptions} placeholder="请输入产业园" />
            <form className="supply-keyword" onSubmit={submitKeyword}>
              <span>关键词：</span>
              <Input aria-label="关键词" placeholder="请输入产品服务关键词" value={keywordInput} onChange={(event) => { setKeywordInput(event.target.value); if (!event.target.value) setKeyword(""); }} />
              <Button type="submit" size="icon-sm" aria-label="搜索"><Search /></Button>
            </form>
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button type="button" className="supply-sort-button"><ArrowDownWideNarrow data-icon="inline-start" />排序</Button>} />
              <DropdownMenuContent align="end">
                <DropdownMenuRadioGroup value={sort} onValueChange={(value) => setSort(String(value) as SortKey)}>
                  {(Object.keys(sortLabels) as SortKey[]).map((key) => <DropdownMenuRadioItem key={key} value={key}>{sortLabels[key]}</DropdownMenuRadioItem>)}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          <InlineError message={relationError} onRetry={() => void relations.refresh()} />
          <div className="supply-card-wall">
            {sortedChains.map((chain) => {
              const stats = statsById[chain.id];
              return <article key={chain.id} className="supply-chain-card">
                <div className="supply-chain-cover" style={{ "--cover-from": chain.gradient[0], "--cover-to": chain.gradient[1] } as CSSProperties}>
                  <img src={chainCoverImage} alt="" loading="lazy" style={{ objectPosition: chain.position }} onError={hideBrokenCover} />
                  <span className="supply-chain-cover-shade" aria-hidden="true" />
                  <strong className="supply-chain-name">{chain.name}</strong>
                  <button type="button" className="supply-chain-preview" onClick={() => setViewer({ chainId: chain.id, tier: "全部" })}><Eye />预览</button>
                </div>
                <dl className="supply-chain-stats">
                  <div><dt>企业数量</dt><dd>{stats.total}<small>家</small></dd></div>
                  <div><dt>上游节点</dt><dd>{stats.up}<small>个</small></dd></div>
                  <div><dt>下游节点</dt><dd>{stats.down}<small>个</small></dd></div>
                </dl>
                <div className="supply-chain-actions">
                  <span>查看：</span>
                  {viewTiers.map((tier) => <button key={tier} type="button" className="supply-chain-view" onClick={() => setViewer({ chainId: chain.id, tier })}>{tier}</button>)}
                </div>
              </article>;
            })}
            {!sortedChains.length && <div className="business-empty-hint supply-chain-empty"><Waypoints /><strong>没有匹配的产业链</strong><span>可切换行业分类，或调整地区、产业园与关键词后重新查看。</span></div>}
          </div>
        </div>
      </div>
    </PageSection>
    <Sheet open={Boolean(viewerChain)} onOpenChange={(open) => !open && setViewer(null)}>
      <SheetContent side="right" className="business-detail-sheet supply-chain-sheet">
        {viewerChain && viewerStats && <>
          <SheetHeader>
            <SheetTitle>{viewerChain.name} · {viewerTier === "全部" ? "全部企业" : `${viewerTier}企业`}</SheetTitle>
            <SheetDescription>{viewerChain.tab} · {viewerChain.sector}{viewerChain.subSector ? ` · ${viewerChain.subSector}` : ""}{scopeLabel ? ` · ${scopeLabel}` : ""}</SheetDescription>
          </SheetHeader>
          <div className="supply-chain-sheet-body">
            <div className="supply-chain-summary">
              <span>全部 <strong>{viewerStats.total.toLocaleString()}</strong> 家</span>
              <span>上游节点 <strong>{viewerStats.up}</strong> 个</span>
              <span>中游节点 <strong>{viewerStats.mid}</strong> 个</span>
              <span>下游节点 <strong>{viewerStats.down}</strong> 个</span>
            </div>
            <div className="supply-chain-view-switch" role="tablist" aria-label="查看方向">
              {viewTiers.map((tier) => <button key={tier} type="button" role="tab" aria-selected={viewerTier === tier} className={viewerTier === tier ? "is-active" : ""} onClick={() => setViewer({ chainId: viewerChain.id, tier })}>{tier}</button>)}
            </div>
            <InlineError message={relationError} onRetry={() => void relations.refresh()} />
            <DataTable columns={companyColumns} data={viewerRows} openRowDetails={false} emptyText={viewerTier === "全部" ? "该产业链尚未登记供应链企业" : `该产业链${viewerTier}尚未登记供应链企业`} pageSizeOptions={[10, 20, 50]} />
            <p className="business-muted">已登记 {viewerRows.length} 家企业；链主企业计入中游，核心供应商计入上游，配套企业计入下游。</p>
          </div>
        </>}
      </SheetContent>
    </Sheet>
    <FormDialog open={addOpen} onOpenChange={setAddOpen} title="新增供应链企业" onSubmit={addCompany}>
      <FormField label="企业名称" required><Input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required /></FormField>
      <FormField label="所属产业链"><NativeSelect bare label="所属产业链" allowEmpty={false} value={form.industry} onChange={(value) => setForm({ ...form, industry: value })} options={industriesShort} /></FormField>
      <FormField label="企业类型"><NativeSelect bare label="企业类型" allowEmpty={false} value={form.level} onChange={(value) => setForm({ ...form, level: value })} options={supplyRoles} /></FormField>
      <FormField label="所属园区"><NativeSelect bare label="所属园区" allowEmpty={false} value={form.park || parkOptions[0] || ""} onChange={(value) => setForm({ ...form, park: value })} options={parkOptions} /></FormField>
      <FormField label="主营产品"><Input value={form.products} onChange={(event) => setForm({ ...form, products: event.target.value })} placeholder="例如 锂电正极材料前驱体" /></FormField>
    </FormDialog>
  </div>;
}
