import { useEffect, useMemo, useState, type FormEvent, type KeyboardEvent, type ReactNode, type SyntheticEvent } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowDown, ArrowUp, Check, ChevronLeft, ChevronRight, CircleChevronDown, CircleHelp, Download, Ellipsis, FileText, Plus, RotateCcw, SearchX, X } from "lucide-react";
import { toast } from "sonner";
import { ActionButton } from "@/app/AccessContext";
import { useCurrentCity } from "@/app/CityContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { MetricCard } from "@/../src/components/shared/MetricCard";
import { companies, districts, parks } from "../../../src/data/mock.js";
import { chainCoverImage } from "@/lib/industryChainData";
import { stableHash } from "@/lib/companyDetailData";
import {
  buildingRangeOptions,
  carrierProfile,
  carrierTypes,
  customRangeLabel,
  emptyCustomRange,
  enterpriseRangeOptions,
  formatScale,
  getParkCategory,
  matchesRangeOptions,
  parkLevels,
  parkOperatingEnterprises,
  parkProfile,
  parkRegisteredEnterprises,
  streetTownRecords,
  type CustomRange,
  type ParkCategory,
  type ParkTierStats,
  type RangeOption,
} from "@/lib/parksBuildingsData";
import { useBusinessCollection } from "@/lib/useBusinessCollection";
import { DetailList, FormDialog, FormField, InlineError, NativeSelect, PageHeading, PageSection } from "@/pages/PagePrimitives";
import "./ParksBuildingsPage.css";

type SourceRow = Record<string, any> & { id: string | number };
type Row = SourceRow & { category: ParkCategory };
type RangeKey = "buildings" | "registered" | "operating";
type PageItem = number | "gap";
const parkTabs: ParkCategory[] = ["开发区", "街镇", "产业园区", "产业载体"];
const tabSearchPlaceholder: Record<ParkCategory, string> = { 开发区: "请输入开发区名称", 街镇: "请输入街镇名称", 产业园区: "请输入产业园区名称", 产业载体: "请输入产业载体名称" };
const tabInfoTitle: Record<ParkCategory, string> = { 开发区: "开发区信息", 街镇: "街镇信息", 产业园区: "产业园区信息", 产业载体: "载体名称" };
const pageSizeChoices = [10, 20, 50];
const visibleDistrictCount = 14;
const coverPositions = ["50% 50%", "15% 60%", "80% 40%", "35% 30%"];
// 数值区间筛选在哪些页签生效：街镇 / 产业园区只有企业与经营两组，园区楼宇数组仅开发区使用。
const rangeGroups: Array<{ key: RangeKey; label: string; options: RangeOption[]; tabs: ParkCategory[]; read: (row: Row) => number }> = [
  { key: "buildings", label: "园区楼宇数", options: buildingRangeOptions, tabs: ["开发区"], read: (row) => Number(row.buildings ?? 0) || 0 },
  { key: "registered", label: "注册企业数", options: enterpriseRangeOptions, tabs: ["开发区", "街镇", "产业园区"], read: (row) => parkRegisteredEnterprises(row) },
  { key: "operating", label: "经营企业数", options: enterpriseRangeOptions, tabs: ["开发区", "街镇", "产业园区"], read: (row) => parkOperatingEnterprises(row) },
];
const emptyRanges: Record<RangeKey, string[]> = { buildings: [], registered: [], operating: [] };
const emptyCustomRanges: Record<RangeKey, CustomRange> = { buildings: emptyCustomRange, registered: emptyCustomRange, operating: emptyCustomRange };
const addTypeOptions = ["街镇", "特色产业园", "综合园区", "产业基地", "开发区"];

function hideBrokenCover(event: SyntheticEvent<HTMLImageElement>) {
  event.currentTarget.hidden = true;
}

function isInteractiveTarget(target: EventTarget | null) {
  return target instanceof Element && Boolean(target.closest("button, a, input, [role='button']"));
}

/** 代表企业：优先园区直管企业，其次同区企业 */
function representativeCompanies(row: Row, companyRows: SourceRow[], limit: number) {
  const direct = companyRows.filter((company) => company.park === row.name);
  const sameDistrict = companyRows.filter((company) => company.park !== row.name && company.district === row.district);
  return [...direct, ...sameDistrict].slice(0, limit);
}

function pageItems(current: number, count: number): PageItem[] {
  if (count <= 7) return Array.from({ length: count }, (_, index) => index + 1);
  const start = Math.max(2, Math.min(current - 1, count - 4));
  return [1, "gap", start, start + 1, start + 2, "gap", count];
}

function levelBadge(level: string) {
  return level.length === 2 ? `${level.slice(0, 1)} ${level.slice(1)}` : level;
}

function StatLine({ label, value, unit }: { label: string; value: ReactNode; unit?: string }) {
  return <p className="parks-stat-line"><span className="parks-stat-label">{label}</span><span className="parks-stat-value">{value}{unit && <small>{unit}</small>}</span></p>;
}

function TierStatsCell({ stats }: { stats: ParkTierStats }) {
  const up = stats.yoy >= 0;
  return <div className="parks-stat-lines">
    <StatLine label="全部：" value={<b>{stats.total.toLocaleString()}</b>} unit="家" />
    <StatLine label="科技型小微企业：" value={<b>{stats.techSme.toLocaleString()}</b>} unit="家" />
    <StatLine label="科技成果：" value={<b>{stats.achievements.toLocaleString()}</b>} unit="项" />
    <StatLine label="比上年：" value={<em className={up ? "is-up" : "is-down"}>{up ? <ArrowUp aria-hidden="true" /> : <ArrowDown aria-hidden="true" />}{up ? "+" : ""}{stats.yoy.toFixed(1)}%</em>} />
  </div>;
}

function ParkInfoCard({ row, city, onExport }: { row: Row; city: string; onExport: () => void }) {
  const profile = parkProfile(row);
  const buildings = Number(row.buildings ?? 0) || 0;
  return <div className="parks-info-card">
    {row.category === "产业园区"
      ? <span className="parks-info-cover"><img src={chainCoverImage} alt="" loading="lazy" style={{ objectPosition: coverPositions[stableHash(String(row.id), "focus") % coverPositions.length] }} onError={hideBrokenCover} /></span>
      : <span className="parks-info-level">{row.category === "街镇" ? levelBadge("街镇") : levelBadge(profile.level)}</span>}
    <div className="parks-info-main">
      <strong className="parks-info-name" title={String(row.name ?? "")}>{row.name}</strong>
      <div className="parks-info-tags">{profile.tags.slice(0, 5).map((tag) => <i key={tag}>{tag}</i>)}</div>
      <div className="parks-info-meta-tags">
        {row.type ? <span>{row.type}</span> : null}
        <span>{row.district || "—"}</span>
        <span>楼宇 {buildings} 栋</span>
        {row.manager ? <span>联系人 {row.manager}</span> : null}
      </div>
      <Button type="button" size="xs" className="parks-info-export" onClick={onExport}><FileText data-icon="inline-start" />导出报告</Button>
      <p className="parks-info-region">行政区域：{city}-{row.district || "—"}</p>
    </div>
  </div>;
}

function ParksPagination({ total, page, pageCount, pageSize, onPage, onPageSize }: { total: number; page: number; pageCount: number; pageSize: number; onPage: (page: number) => void; onPageSize: (size: number) => void }) {
  const [jump, setJump] = useState("");
  function submitJump() {
    const target = Number(jump);
    if (Number.isFinite(target) && target >= 1) onPage(Math.min(pageCount, Math.round(target)));
    setJump("");
  }
  return <div className="parks-pagination">
    <span className="parks-pagination-total">共{total.toLocaleString()}条</span>
    <div className="parks-pagination-pages">
      <Button type="button" variant="ghost" size="sm" disabled={page <= 1} onClick={() => onPage(page - 1)}><ChevronLeft data-icon="inline-start" />上一页</Button>
      {pageItems(page, pageCount).map((item, index) => item === "gap"
        ? <span key={`gap-${index}`} className="parks-pagination-gap">…</span>
        : <button key={item} type="button" className={`parks-pagination-page${item === page ? " is-active" : ""}`} aria-current={item === page ? "page" : undefined} onClick={() => onPage(item)}>{item}</button>)}
      <Button type="button" variant="ghost" size="sm" disabled={page >= pageCount} onClick={() => onPage(page + 1)}>下一页<ChevronRight data-icon="inline-end" /></Button>
    </div>
    <div className="parks-pagination-tools">
      <Select value={String(pageSize)} onValueChange={(next) => onPageSize(Number(next))}>
        <SelectTrigger size="sm" aria-label="每页条数" className="parks-page-size"><SelectValue>{(selected) => `${selected} 条/页`}</SelectValue></SelectTrigger>
        <SelectContent alignItemWithTrigger={false}>{pageSizeChoices.map((option) => <SelectItem key={option} value={String(option)}>{option} 条/页</SelectItem>)}</SelectContent>
      </Select>
      <span className="parks-pagination-jump">跳至<Input aria-label="跳转页码" inputMode="numeric" value={jump} placeholder="" onChange={(event) => setJump(event.target.value.replace(/\D/g, ""))} onKeyDown={(event: KeyboardEvent<HTMLInputElement>) => { if (event.key === "Enter") submitJump(); }} />页</span>
    </div>
  </div>;
}

function ParksTableSkeleton() {
  return <div className="parks-table-skeleton">{Array.from({ length: 5 }, (_, index) => <Skeleton key={index} className="h-20 w-full rounded-lg" />)}</div>;
}

export function ParksBuildingsPage() {
  const data = useBusinessCollection<SourceRow>({ key: "youshu-parks-buildings", seed: parks, apiCollection: "parksBuildings" });
  const companyData = useBusinessCollection<SourceRow>({ key: "youshu-parks-companies", seed: companies, apiCollection: "companyArchives" });
  const navigate = useNavigate();
  const { city } = useCurrentCity();
  const [tab, setTab] = useState<ParkCategory>("开发区");
  const [searchInput, setSearchInput] = useState("");
  const [keyword, setKeyword] = useState("");
  const [district, setDistrict] = useState("");
  const [districtsOpen, setDistrictsOpen] = useState(false);
  const [ranges, setRanges] = useState<Record<RangeKey, string[]>>(emptyRanges);
  const [customRanges, setCustomRanges] = useState<Record<RangeKey, CustomRange>>(emptyCustomRanges);
  const [jurisdiction, setJurisdiction] = useState("");
  const [carrierTypeFilter, setCarrierTypeFilter] = useState<string[]>([]);
  const [filtersOpen, setFiltersOpen] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [detail, setDetail] = useState<Row | null>(null);
  const [report, setReport] = useState<Row | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState({ name: "", district: "浦东新区", type: "特色产业园", address: "", area: "", buildings: "", enterprises: "", occupancy: "" });
  // 不再在后端为空/异常时静默回落内置数据（12-01 裁定 D4，与商机地图一致）。
  // 街镇补充仅在后端正常返回且集合中没有街镇类别时生效；接口异常时不再补入。
  const parkRows = useMemo(() => {
    const categorizedRows = data.rows.map((row): Row => ({ ...row, category: getParkCategory(row) }));
    if (data.source !== "server" || categorizedRows.some((row) => row.category === "街镇")) return categorizedRows;
    return [...categorizedRows, ...streetTownRecords.map((row): Row => ({ ...row, category: getParkCategory(row) }))];
  }, [data.rows, data.source]);
  const companyRows = useMemo(() => companyData.rows, [companyData.rows]);
  const activeGroups = rangeGroups.filter((group) => group.tabs.includes(tab));
  const isCarrierTab = tab === "产业载体";

  const filtered = useMemo(() => {
    const text = keyword.trim();
    return parkRows.filter((row) => {
      if (row.category !== tab) return false;
      if (text && !String(row.name ?? "").includes(text)) return false;
      if (district && row.district !== district) return false;
      if (isCarrierTab) {
        const carrier = carrierProfile(row);
        if (jurisdiction && carrier.level !== jurisdiction) return false;
        return !carrierTypeFilter.length || carrierTypeFilter.includes(carrier.type);
      }
      return activeGroups.every((group) => matchesRangeOptions(group.read(row), ranges[group.key], group.options, customRanges[group.key]));
    });
  }, [activeGroups, carrierTypeFilter, customRanges, district, isCarrierTab, keyword, jurisdiction, parkRows, ranges, tab]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const pageRows = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  useEffect(() => {
    setPage(1);
  }, [tab, keyword, district, ranges, customRanges, jurisdiction, carrierTypeFilter, pageSize]);

  const sources = [data.source, companyData.source];
  const source = sources.includes("unavailable") ? "unavailable" : sources.includes("loading") ? "loading" : "server";
  const parkError = data.source === "unavailable" ? data.error || "园区载体数据暂不可用，请稍后重试" : "";
  const companyError = companyData.source === "unavailable" ? companyData.error || "企业档案数据暂不可用，代表企业暂无法展示" : "";

  // 已选条件 chips：城市为固定范围，其余条件可单独移除
  const selectedChips: Array<{ key: string; label: string; remove: () => void }> = [];
  if (keyword.trim()) selectedChips.push({ key: "keyword", label: `关键词：${keyword.trim()}`, remove: () => { setKeyword(""); setSearchInput(""); } });
  if (district) selectedChips.push({ key: "district", label: `行政区域：${district}`, remove: () => setDistrict("") });
  activeGroups.forEach((group) => ranges[group.key].forEach((label) => {
    const custom = customRanges[group.key];
    const detail = label === customRangeLabel && (custom.min || custom.max) ? ` ${custom.min || "0"}-${custom.max || "不限"}` : "";
    selectedChips.push({ key: `${group.key}-${label}`, label: `${group.label}：${label}${detail}`, remove: () => setRanges((current) => ({ ...current, [group.key]: current[group.key].filter((item) => item !== label) })) });
  }));
  if (isCarrierTab) {
    if (jurisdiction) selectedChips.push({ key: "jurisdiction", label: `管辖：${jurisdiction}`, remove: () => setJurisdiction("") });
    carrierTypeFilter.forEach((type) => selectedChips.push({ key: `type-${type}`, label: `基地类型：${type}`, remove: () => setCarrierTypeFilter((current) => current.filter((item) => item !== type)) }));
  }

  function clearFilters() {
    setKeyword(""); setSearchInput(""); setDistrict(""); setRanges(emptyRanges); setCustomRanges(emptyCustomRanges); setJurisdiction(""); setCarrierTypeFilter([]);
  }
  function toggleRange(key: RangeKey, label: string) {
    setRanges((current) => ({ ...current, [key]: current[key].includes(label) ? current[key].filter((item) => item !== label) : [...current[key], label] }));
  }
  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setKeyword(searchInput.trim());
  }
  function changeTab(next: ParkCategory) {
    setTab(next);
    setSearchInput("");
    setKeyword("");
  }
  function openDetail(row: Row) {
    setDetail(row);
  }
  function openReport(row: Row) {
    setReport(row);
  }
  function openCompany(companyId: string | number) {
    navigate(`/subsidy/company/${companyId}`);
  }
  function jumpToCompanies(row: Row) {
    setDetail(null);
    navigate(`/subsidy/index`, row.category === "街镇" ? { state: { region: row.district } } : { state: { park: row.name } });
  }
  async function addPark(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.name.trim()) return toast.warning("请填写载体名称");
    try {
      await data.createRecord({ ...form, buildings: Number(form.buildings) || 0, enterprises: Number(form.enterprises) || 0, occupancy: Number(form.occupancy) || 0 } as Omit<Row, "id">);
      setAddOpen(false);
      setForm({ ...form, name: "", address: "", area: "", buildings: "", enterprises: "", occupancy: "" });
      toast.success("园区载体已保存");
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "保存失败");
    }
  }

  const detailCompanies = detail ? representativeCompanies(detail, companyRows, 5) : [];
  const detailCarrier = detail?.category === "产业载体" && detail ? carrierProfile(detail) : null;
  const summary = pageRows.length ? {
    buildings: filtered.reduce((sum, row) => sum + (Number(row.buildings ?? 0) || 0), 0),
    registered: filtered.reduce((sum, row) => sum + parkRegisteredEnterprises(row), 0),
    operating: filtered.reduce((sum, row) => sum + parkOperatingEnterprises(row), 0),
  } : null;

  const renderRepresentative = (row: Row) => {
    const list = representativeCompanies(row, companyRows, 5);
    return <div className="parks-representative">
      {list.map((company) => <button type="button" key={company.id} className="parks-representative-name" onClick={() => openCompany(company.id)} title={String(company.name)}>{company.shortName && String(company.shortName).length >= 4 ? company.shortName : company.name}</button>)}
      {!list.length && <span className="business-muted">暂无登记</span>}
      <Button type="button" variant="ghost" size="xs" className="parks-representative-more" onClick={() => jumpToCompanies(row)}><Ellipsis data-icon="inline-start" />更多跳转</Button>
    </div>;
  };

  return <div className="business-page parks-buildings-page">
    <PageHeading title="园区楼宇" description="检索开发区、街镇、产业园区与产业载体，查看园区概况、企业分层统计与代表企业" source={source} actions={<ActionButton action="新增" onClick={() => setAddOpen(true)}><Plus data-icon="inline-start" />新增载体</ActionButton>} />

    <section className="parks-hero" aria-label="园区楼宇检索">
      <i className="parks-hero-cube parks-hero-cube--1" aria-hidden="true" />
      <i className="parks-hero-cube parks-hero-cube--2" aria-hidden="true" />
      <i className="parks-hero-cube parks-hero-cube--3" aria-hidden="true" />
      <i className="parks-hero-cube parks-hero-cube--4" aria-hidden="true" />
      <ul className="parks-hero-tabs" role="tablist" aria-label="园区类型">
        {parkTabs.map((item) => <li key={item}><button type="button" role="tab" aria-selected={tab === item} className={`parks-hero-tab${tab === item ? " is-active" : ""}`} onClick={() => changeTab(item)}>{item}</button></li>)}
      </ul>
      <form className="parks-hero-search" onSubmit={submitSearch} role="search">
        <Input aria-label={tabSearchPlaceholder[tab]} placeholder={tabSearchPlaceholder[tab]} value={searchInput} onChange={(event) => { setSearchInput(event.target.value); if (!event.target.value) setKeyword(""); }} />
        <Button type="submit">搜索一下</Button>
      </form>
    </section>

    <Card className="parks-filter-card">
      <CardContent className="parks-filter-content">
        <div className="parks-filter-row parks-filter-selected">
          <span className="parks-filter-label">已选条件</span>
          <div className="parks-filter-options">
            <span className="parks-selected-chip parks-selected-chip--scope">{city}</span>
            {selectedChips.map((chip) => <button type="button" key={chip.key} className="parks-selected-chip" aria-label={`移除${chip.label}`} onClick={chip.remove}>{chip.label}<X aria-hidden="true" /></button>)}
            {selectedChips.length > 0 && <Button type="button" variant="ghost" size="sm" className="parks-filter-reset" onClick={clearFilters}><RotateCcw data-icon="inline-start" />重置</Button>}
          </div>
          <Button type="button" variant="ghost" size="sm" className="parks-filter-collapse" aria-expanded={filtersOpen} aria-label={`${filtersOpen ? "收起" : "展开"}筛选条件`} onClick={() => setFiltersOpen((current) => !current)}><CircleChevronDown className={filtersOpen ? "is-open" : ""} data-icon="inline-start" />{filtersOpen ? "收起" : "展开"}</Button>
        </div>
        {filtersOpen && <div className="parks-filter-groups">
          <div className="parks-filter-row">
            <span className="parks-filter-label">行政区域</span>
            <div className="parks-filter-options parks-district-options">
              {(districtsOpen ? districts : districts.slice(0, visibleDistrictCount)).map((item) => <button type="button" key={item} className={`parks-text-option${district === item ? " is-active" : ""}`} aria-pressed={district === item} onClick={() => setDistrict(district === item ? "" : item)}>{item}</button>)}
              <Button type="button" variant="link" size="sm" className="parks-filter-more" onClick={() => setDistrictsOpen((current) => !current)}>{districtsOpen ? "收起" : "更多"}</Button>
            </div>
          </div>
          {isCarrierTab ? <>
            <div className="parks-filter-row">
              <span className="parks-filter-label">管辖</span>
              <div className="parks-filter-options" role="radiogroup" aria-label="管辖">
                {parkLevels.map((level) => <button type="button" key={level} role="radio" aria-checked={jurisdiction === level} className={`parks-radio-option${jurisdiction === level ? " is-active" : ""}`} onClick={() => setJurisdiction(jurisdiction === level ? "" : level)}><i className="parks-radio-dot" aria-hidden="true" />{level}</button>)}
              </div>
            </div>
            <div className="parks-filter-row">
              <span className="parks-filter-label">基地类型</span>
              <div className="parks-filter-options" role="group" aria-label="基地类型">
                {carrierTypes.map((type) => {
                  const checked = carrierTypeFilter.includes(type);
                  return <button type="button" key={type} role="checkbox" aria-checked={checked} className={`parks-check-option${checked ? " is-active" : ""}`} onClick={() => setCarrierTypeFilter((current) => current.includes(type) ? current.filter((item) => item !== type) : [...current, type])}><i className="parks-check-box" aria-hidden="true">{checked && <Check />}</i>{type}</button>;
                })}
              </div>
            </div>
          </> : activeGroups.map((group) => <div className="parks-filter-row" key={group.key}>
            <span className="parks-filter-label">{group.label}</span>
            <div className="parks-filter-options" role="group" aria-label={group.label}>
              {[...group.options.map((option) => option.label), customRangeLabel].map((label) => {
                const checked = ranges[group.key].includes(label);
                return <button type="button" key={label} role="checkbox" aria-checked={checked} className={`parks-check-option${checked ? " is-active" : ""}`} onClick={() => toggleRange(group.key, label)}><i className="parks-check-box" aria-hidden="true">{checked && <Check />}</i>{label}</button>;
              })}
              {ranges[group.key].includes(customRangeLabel) && <span className="parks-custom-range">
                <Input aria-label={`${group.label}最小值`} inputMode="numeric" placeholder="最小值" value={customRanges[group.key].min} onChange={(event) => setCustomRanges((current) => ({ ...current, [group.key]: { min: event.target.value.replace(/\D/g, ""), max: current[group.key].max } }))} />
                <span>至</span>
                <Input aria-label={`${group.label}最大值`} inputMode="numeric" placeholder="最大值" value={customRanges[group.key].max} onChange={(event) => setCustomRanges((current) => ({ ...current, [group.key]: { min: current[group.key].min, max: event.target.value.replace(/\D/g, "") } }))} />
              </span>}
            </div>
          </div>)}
        </div>}
      </CardContent>
    </Card>

    <Card className="parks-table-card">
      <CardContent className="parks-table-content">
        <InlineError message={parkError} onRetry={() => void data.refresh()} />
        <InlineError message={companyError} onRetry={() => void companyData.refresh()} />
        {data.source !== "unavailable" && <div className="parks-summary">
          <strong>{tab}清单</strong>
          <span>共 {filtered.length.toLocaleString()} 条</span>
          {summary && !isCarrierTab && <>
            <span>楼宇 {summary.buildings.toLocaleString()} 栋</span>
            <span>注册企业 {summary.registered.toLocaleString()} 家</span>
            <span>经营企业 {summary.operating.toLocaleString()} 家</span>
          </>}
          {pageRows.length > 0 && isCarrierTab && parkLevels.map((level) => <span key={level}>{level} {filtered.filter((row) => carrierProfile(row).level === level).length} 个</span>)}
        </div>}
        {data.source === "loading" && <ParksTableSkeleton />}
        {data.source === "server" && pageRows.length > 0 && (isCarrierTab ? <div className="parks-table-shell">
          <Table className="parks-table parks-table--carrier">
            <colgroup><col style={{ width: "22%" }} /><col style={{ width: "9%" }} /><col style={{ width: "10%" }} /><col style={{ width: "21%" }} /><col style={{ width: "15%" }} /><col style={{ width: "14%" }} /><col style={{ width: "9%" }} /></colgroup>
            <TableHeader><TableRow>
              <TableHead>{tabInfoTitle[tab]}</TableHead>
              <TableHead>级别</TableHead>
              <TableHead>获批年份</TableHead>
              <TableHead>运营主体公司</TableHead>
              <TableHead>所属园区</TableHead>
              <TableHead>获批政策</TableHead>
              <TableHead>组织部门</TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {pageRows.map((row) => {
                const carrier = carrierProfile(row);
                return <TableRow key={String(row.id)} className="parks-table-row" tabIndex={0} onClick={(event) => { if (!isInteractiveTarget(event.target)) openDetail(row); }} onKeyDown={(event) => { if ((event.key === "Enter" || event.key === " ") && !isInteractiveTarget(event.target)) { event.preventDefault(); openDetail(row); } }}>
                  <TableCell><span className="data-cell-rich"><strong className="data-cell-rich-main">{row.name}</strong><small className="data-cell-rich-sub">{carrier.type} · {row.district || "—"}</small></span></TableCell>
                  <TableCell>{carrier.level}</TableCell>
                  <TableCell>{carrier.year}</TableCell>
                  <TableCell><span className="parks-ellipsis" title={carrier.operator}>{carrier.operator}</span></TableCell>
                  <TableCell><span className="parks-ellipsis" title={carrier.parentPark}>{carrier.parentPark}</span></TableCell>
                  <TableCell><span className="parks-ellipsis parks-link-text" title={carrier.policy}>{carrier.policy}</span></TableCell>
                  <TableCell><span className="parks-ellipsis" title={carrier.department}>{carrier.department}</span></TableCell>
                </TableRow>;
              })}
            </TableBody>
          </Table>
        </div> : <div className="parks-table-shell">
          <Table className="parks-table parks-table--park">
            <colgroup><col style={{ width: "24%" }} /><col style={{ width: "15%" }} /><col style={{ width: "18.5%" }} /><col style={{ width: "18.5%" }} /><col style={{ width: "24%" }} /></colgroup>
            <TableHeader><TableRow>
              <TableHead>{tabInfoTitle[tab]}</TableHead>
              <TableHead>概况</TableHead>
              <TableHead><span className="parks-head-help">注册企业<CircleHelp aria-label="注册企业统计口径" /></span></TableHead>
              <TableHead><span className="parks-head-help">经营企业<CircleHelp aria-label="经营企业统计口径" /></span></TableHead>
              <TableHead>代表企业</TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {pageRows.map((row) => {
                const profile = parkProfile(row);
                return <TableRow key={String(row.id)} className="parks-table-row" tabIndex={0} onClick={(event) => { if (!isInteractiveTarget(event.target)) openDetail(row); }} onKeyDown={(event) => { if ((event.key === "Enter" || event.key === " ") && !isInteractiveTarget(event.target)) { event.preventDefault(); openDetail(row); } }}>
                  <TableCell><ParkInfoCard row={row} city={city} onExport={() => openReport(row)} /></TableCell>
                  <TableCell><div className="parks-stat-lines parks-stat-lines--inline">
                    <StatLine label="营收：" value={<b>{formatScale(profile.revenue)}</b>} />
                    <StatLine label="纳税：" value={<b>{formatScale(profile.tax)}</b>} />
                    <StatLine label="园区及楼宇数：" value={<b>{Number(row.buildings ?? 0) || 0}</b>} unit="个" />
                    <StatLine label="面积：" value={<b>{row.area || "—"}</b>} />
                  </div></TableCell>
                  <TableCell><TierStatsCell stats={profile.registered} /></TableCell>
                  <TableCell><TierStatsCell stats={profile.operating} /></TableCell>
                  <TableCell>{renderRepresentative(row)}</TableCell>
                </TableRow>;
              })}
            </TableBody>
          </Table>
        </div>)}
        {data.source === "server" && !pageRows.length && <div className="business-empty-hint parks-table-empty"><SearchX /><strong>没有匹配的{tab}</strong><span>可调整行政区域、数值区间或搜索关键词后重新查找。</span><Button type="button" variant="outline" size="sm" onClick={clearFilters}><RotateCcw data-icon="inline-start" />重置筛选</Button></div>}
        {data.source === "server" && filtered.length > 0 && <ParksPagination total={filtered.length} page={currentPage} pageCount={pageCount} pageSize={pageSize} onPage={setPage} onPageSize={(size) => { setPageSize(size); setPage(1); }} />}
      </CardContent>
    </Card>

    <FormDialog open={addOpen} onOpenChange={setAddOpen} title="新增园区载体" onSubmit={addPark}><FormField label="载体名称" required><Input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required /></FormField><FormField label="所在区域"><NativeSelect bare label="所在区域" allowEmpty={false} value={form.district} onChange={(value) => setForm({ ...form, district: value })} options={districts} /></FormField><FormField label="载体类型"><NativeSelect bare label="载体类型" allowEmpty={false} value={form.type} onChange={(value) => setForm({ ...form, type: value })} options={addTypeOptions} /></FormField><FormField label="地址"><Input value={form.address} onChange={(event) => setForm({ ...form, address: event.target.value })} /></FormField><FormField label="建筑面积"><Input value={form.area} onChange={(event) => setForm({ ...form, area: event.target.value })} placeholder="例如 12.6 万㎡" /></FormField><FormField label="楼宇数量"><Input type="number" min="0" value={form.buildings} onChange={(event) => setForm({ ...form, buildings: event.target.value })} /></FormField><FormField label="注册企业数"><Input type="number" min="0" value={form.enterprises} onChange={(event) => setForm({ ...form, enterprises: event.target.value })} /></FormField><FormField label="入驻率 %"><Input type="number" min="0" max="100" value={form.occupancy} onChange={(event) => setForm({ ...form, occupancy: event.target.value })} /></FormField></FormDialog>

    <Sheet open={Boolean(detail)} onOpenChange={(open) => !open && setDetail(null)}><SheetContent side="right" className="business-detail-sheet"><SheetHeader><SheetTitle>{detail?.name}</SheetTitle><SheetDescription>{detail?.district} · {detail?.type}</SheetDescription></SheetHeader>{detail && <>
      <p className="business-detail-intro">{detail.intro || "园区载体信息"}</p>
      <div className="business-metric-grid compact"><MetricCard title="建筑面积" value={detail.area || "待补充"} /><MetricCard title="楼宇数量" value={detail.buildings ?? "—"} /><MetricCard title="注册企业" value={detail.enterprises ?? "—"} /><MetricCard title="经营企业" value={parkOperatingEnterprises(detail)} /><MetricCard title="入驻率" value={`${detail.occupancy ?? 0}%`} /></div>
      {detailCarrier && <DetailList items={[{ label: "级别", value: detailCarrier.level }, { label: "获批年份", value: detailCarrier.year }, { label: "运营主体公司", value: detailCarrier.operator }, { label: "所属园区", value: detailCarrier.parentPark }, { label: "获批政策", value: detailCarrier.policy }, { label: "组织部门", value: detailCarrier.department }]} />}
      <p className="business-muted">{detail.address} · 运营负责人 {detail.manager || "待分配"}</p>
      <PageSection title="代表企业" description="园区直管企业优先，其次同区登记企业"><div className="park-representative-list">{detailCompanies.map((company) => <button type="button" key={company.id} onClick={() => openCompany(company.id)}><span>{String(company.name).slice(0, 1)}</span><strong>{company.shortName || company.name}</strong><small>{company.industry} · {company.scale}企业</small></button>)}{!detailCompanies.length && <p className="business-muted">暂无登记的代表企业</p>}</div><Button variant="outline" onClick={() => jumpToCompanies(detail)}>更多跳转</Button></PageSection>
      <div className="business-detail-actions parks-sheet-actions">
        <Button variant="outline" onClick={() => openReport(detail)}><FileText data-icon="inline-start" />导出报告</Button>
        <Button variant="outline" onClick={() => { const id = detail.id; setDetail(null); navigate(`/park/detail/${id}`); }}>查看园区详情</Button>
      </div>
    </>}</SheetContent></Sheet>

    <Dialog open={Boolean(report)} onOpenChange={(open) => !open && setReport(null)}><DialogContent className="park-report-dialog"><DialogHeader><DialogTitle>园区运营报告</DialogTitle><DialogDescription>报告内容根据当前园区空间档案生成</DialogDescription></DialogHeader>{report && <div className="park-report-preview"><div className="park-report-brand">有数计划 · 园区空间</div><h2>{report.name}</h2><p>{report.district} · {report.type} · {report.address}</p><div className="park-report-metrics"><span><strong>{report.buildings}</strong>楼宇</span><span><strong>{report.enterprises}</strong>注册企业</span><span><strong>{parkOperatingEnterprises(report)}</strong>经营企业</span><span><strong>{report.occupancy}%</strong>入驻率</span></div><p>{report.intro || "园区载体运营概览与招商空间信息。"}</p></div>}<DialogFooter><Button variant="outline" onClick={() => setReport(null)}>关闭</Button><Button onClick={() => { window.print(); toast.success("报告已发送至打印预览"); }}><Download data-icon="inline-start" />打印 / 下载</Button></DialogFooter></DialogContent></Dialog>
  </div>;
}
