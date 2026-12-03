import { api } from "../../../src/api.js";
import { useMemo, useState } from "react";
import { Award, Briefcase, Building2, Coins, Download, FlaskConical, Globe, LayoutGrid, List, Plus, Target, Users, type LucideIcon } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { toast } from "sonner";
import { ActionButton, useAllowedAction } from "@/app/AccessContext";
import { useCurrentCity } from "@/app/CityContext";
import { useReportExport } from "@/app/ReportQueue";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useBusinessCollection } from "@/lib/useBusinessCollection";
import { DataTable, type DataColumn } from "@/../src/components/shared/DataTable";
import { ChipFilter, type ChipFilterValue } from "@/../src/components/shared/ChipFilter";
import { StatBar } from "@/../src/components/shared/StatBar";
import { FormDialog, FormField, NativeSelect, PageHeading, PageSection, SearchField, SectionTabs, StatusValue } from "@/pages/PagePrimitives";
import { companies as archivedCompanies, policies } from "../../../src/data/mock.js";
import { chainFocus, companyFinanceRows, companyIconStats, shortToStrategic } from "@/lib/opportunityExtraData";
import { stableHash } from "@/lib/companyDetailData";
import { industryNationalAliases } from "@/lib/policyExtraData";
import "./BusinessHallPage.css";

type MatchCompany = { id: string; name: string; industry: string; city: string; capital: string; park?: string; district: string; tags: string[]; signals: string[]; score: number; contact?: string; contacted?: boolean };
type Model = { id: string; city: string; name: string; rules: string[]; minimum: number; updated: string; description?: string };

/** 模型描述优先取模型自带说明；否则按启用的规则组装，避免所有卡片共用同一句文案。 */
function describeModel(model: Pick<Model, "rules" | "minimum">) {
  const signals = model.rules.slice(0, 3);
  if (!signals.length) return "结合产业方向、企业经营和项目线索筛选目标企业。";
  return `依据${signals.join("、")}${model.rules.length > 3 ? `等 ${model.rules.length} 类信号` : "信号"}筛选目标企业${model.minimum ? `，匹配度不低于 ${model.minimum} 分` : ""}。`;
}
const rules = ["项目线索", "业务布局", "对外投资", "成本敏感", "指标敏感", "注册地址变更", "租期敏感", "股东变更", "融资成功", "链主供应商", "项目考察"];

/** 信号与资质标签分离：模型规则命中企业经营信号，而不是高新/专精特新等资质。 */
function companySignals(id: string) {
  const hash = stableHash("hall-signals", id);
  const hit = rules.filter((_, index) => (hash >>> index) & 1);
  return hit.length ? hit : rules.slice(hash % rules.length, (hash % rules.length) + 2);
}

const companySeed: MatchCompany[] = archivedCompanies.map((row, index) => ({
  id: String(row.id),
  name: String(row.name),
  industry: String(row.industry),
  city: "上海市",
  capital: String(row.regCapital ?? "0 万元"),
  park: String(row.park ?? ""),
  district: String(row.district ?? ""),
  tags: Array.isArray(row.tags) ? row.tags.map(String) : [],
  signals: companySignals(String(row.id)),
  score: 92 - (index % 17),
  contact: String(row.contact ?? ""),
  contacted: false,
}));
const modelSeed: Model[] = [];
function capital(row: MatchCompany) {
  return Number.parseFloat(row.capital.replace(/,/g, "")) * (row.capital.includes("亿元") ? 10_000 : 1) || 0;
}

function IconCell({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: number }) {
  return <span className="hall-icon-cell" data-zero={value === 0} title={`${label} ${value} 项`}><Icon aria-label={label} />{value}</span>;
}

function Distribution({ title, stats }: { title: string; stats: { name: string; count: number; percent: number }[] }) {
  return (
    <div className="business-distribution">
      <strong>{title}</strong>
      {stats.map(item => <div key={item.name}><span>{item.name}</span><i style={{ width: `${item.percent}%` }} /><b>{item.count} 家</b></div>)}
      {!stats.length && <p className="business-muted">当前筛选范围内没有匹配企业。</p>}
    </div>
  );
}

function toStats(totals: Map<string, number>) {
  const max = Math.max(1, ...totals.values());
  return [...totals.entries()].map(([name, count]) => ({ name, count, percent: Math.round((count / max) * 100) })).sort((a, b) => b.count - a.count);
}

export function BusinessHallPage() {
  const { city } = useCurrentCity();
  return <CityHall key={city} city={city} />;
}

function CityHall({ city }: { city: string }) {
  const companies = useBusinessCollection({ key: "youshu-match-companies", seed: companySeed, apiCollection: "matchCompanies" });
  const models = useBusinessCollection({ key: "youshu-opportunity-models", seed: modelSeed, apiCollection: "opportunityModels" });
  // 不再在后端为空/异常时静默回落内置数据（与全仓一致）；下方 PageSection 已接错误条 + 重试。
  const companyRows = companies.rows.map(row => ({ ...row, signals: row.signals ?? (row.tags.some(tag => rules.includes(tag)) ? row.tags.filter(tag => rules.includes(tag)) : companySignals(String(row.id))) }));
  const localModels = models.rows.filter(row => row.city === city);
  const [modelId, setModelId] = useState("");
  const model = localModels.find(row => row.id === modelId) ?? localModels[0];
  const [tab, setTab] = useState("matches");
  const [analysisTab, setAnalysisTab] = useState("strategic");
  const [view, setView] = useState<"list" | "card">("list");
  const [keyword, setKeyword] = useState("");
  const [industry, setIndustry] = useState("");
  const [filters, setFilters] = useState<ChipFilterValue>({});
  const [mode, setMode] = useState<"new" | "edit" | null>(null);
  const [name, setName] = useState("");
  const [minimum, setMinimum] = useState(0);
  const [draftRules, setDraftRules] = useState<ChipFilterValue>({});
  const [saving, setSaving] = useState(false);
  const cityCompanies = companyRows.filter(row => row.city === city);
  const [addingId, setAddingId] = useState("");
  const [addedIds, setAddedIds] = useState<string[]>([]);
  const enqueue = useReportExport();
  const canEdit = useAllowedAction("编辑");
  const matching = cityCompanies.filter(row => (!industry || industry === row.industry) && row.name.includes(keyword.trim()) &&
    capital(row) >= (model?.minimum ?? 0) && (!model?.rules.length || model.rules.some(rule => row.signals.includes(rule))) &&
    (!filters.rules?.length || filters.rules.some(rule => row.signals.includes(rule))));
  const groups = [{ key: "rules", label: "商机信号", options: rules }];
  const industryStats = useMemo(() => {
    const totals = new Map<string, number>();
    matching.forEach(row => totals.set(row.industry, (totals.get(row.industry) ?? 0) + 1));
    return toStats(totals);
  }, [matching]);
  const strategicStats = useMemo(() => {
    const totals = new Map<string, number>();
    matching.forEach(row => {
      const key = shortToStrategic[row.industry] ?? "相关服务业";
      totals.set(key, (totals.get(key) ?? 0) + 1);
    });
    return toStats(totals);
  }, [matching]);
  const regionStats = useMemo(() => {
    const totals = new Map<string, number>();
    matching.forEach(row => {
      const key = row.district || "待补充";
      totals.set(key, (totals.get(key) ?? 0) + 1);
    });
    return toStats(totals);
  }, [matching]);
  const policyCompare = useMemo(() => [...new Set(matching.map(row => row.industry))].map(ind => {
    const related = policies.filter(policy => String(policy.industry).split(/[；;,，]/).some(value => value === ind || value === industryNationalAliases[ind] || value.includes(ind)));
    return {
      id: ind,
      industry: ind,
      count: related.length,
      amount: related.reduce((sum, policy) => sum + Number(policy.amount || 0), 0),
      stars: related.reduce((max, policy) => Math.max(max, Number(policy.stars || 0)), 0),
    };
  }).sort((a, b) => b.count - a.count), [matching]);
  const chainRows = useMemo(() => [...new Set(matching.map(row => row.industry))].map(ind => ({
    id: ind,
    industry: ind,
    upstream: chainFocus[ind]?.upstream ?? "待补充",
    downstream: chainFocus[ind]?.downstream ?? "待补充",
    count: matching.filter(row => row.industry === ind).length,
  })), [matching]);
  const financeRows = useMemo(() => matching.flatMap(row => companyFinanceRows(row.id, row.name)).sort((a, b) => b.amount - a.amount).slice(0, 12), [matching]);

  function edit(editing: boolean) {
    setName(editing && model ? model.name : city + "产业精准招商模型");
    setMinimum(editing && model ? model.minimum : 0);
    setDraftRules({ rules: editing ? model?.rules ?? [] : [] });
    setMode(editing ? "edit" : "new");
  }

  async function addLead(row: MatchCompany) {
    setAddingId(row.id);
    try {
      await api.create("clues", { company: row.name, intent: "招商模型匹配企业", region: city, targetCity: city, industry: row.industry,
        source: "商机大厅", status: "待跟进", park: row.park, score: row.score, contact: row.contact,
        date: new Date().toISOString().slice(0, 10), desc: "由商机模型匹配进入线索池" });
      setAddedIds(current => [...current, row.id]);
      toast.success("已加入项目线索");
    } catch (cause) { toast.error(cause instanceof Error ? cause.message : "加入线索失败"); }
    finally { setAddingId(""); }
  }

  async function markContact(row: MatchCompany) {
    try {
      await companies.updateRecord(row.id, { contacted: !row.contacted });
      toast.success(row.contacted ? "已取消联系标记" : "已标记为已联系");
    } catch (cause) { toast.error(cause instanceof Error ? cause.message : "联系标记更新失败"); }
  }

  const iconColumns: DataColumn<MatchCompany>[] = [
    { key: "business", header: "主营业务", cell: row => <IconCell icon={Briefcase} label="主营业务" value={companyIconStats(row.id).business} /> },
    { key: "recruiting", header: "在招工", cell: row => <IconCell icon={Users} label="在招工" value={companyIconStats(row.id).recruiting} /> },
    { key: "patents", header: "新专利", cell: row => <IconCell icon={Award} label="新专利" value={companyIconStats(row.id).patents} /> },
    { key: "websites", header: "备案网站", cell: row => <IconCell icon={Globe} label="备案网站" value={companyIconStats(row.id).websites} /> },
    { key: "entities", header: "主体数量", cell: row => <IconCell icon={Building2} label="主体数量" value={companyIconStats(row.id).entities} /> },
    { key: "innovation", header: "科技创新", cell: row => <IconCell icon={FlaskConical} label="科技创新" value={companyIconStats(row.id).innovation} /> },
    { key: "financing", header: "融资信息", cell: row => <IconCell icon={Coins} label="融资信息" value={companyIconStats(row.id).financing} /> },
  ];

  return <div className="business-page">
    <PageHeading title="商机大厅" description={city + " · 按招商模型筛选企业并维护联系记录"} source={companies.source}
      actions={<ActionButton action="新增" onClick={() => edit(false)}><Plus data-icon="inline-start" />新建模型</ActionButton>} />
    <PageSection title="招商模型" error={companies.error || models.error} onRetry={() => { void companies.refresh(); void models.refresh(); }}>
      <div className="hall-model-grid">{(localModels.length ? localModels : [{ id: "default", name: city + "产业精准招商模型", city, updated: "2026-11-20", rules: [], minimum: 0 }]).map((item) => <button type="button" key={item.id} className="hall-model-card" data-active={(model?.id ?? "default") === item.id} onClick={() => setModelId(item.id)}><strong>{item.name}</strong><span>更新日期 {item.updated} · 覆盖地区 {item.city}</span><b>{cityCompanies.length} 家企业</b><small>{item.description ?? describeModel(item)}</small></button>)}</div>
      <div className="model-summary">
        <div><span className="model-summary-icon"><Target /></span><div>
          <strong>{model?.name ?? city + "产业精准招商模型"}</strong>
          <p>{city} · 已收录 {cityCompanies.length} 家企业{model && " · 更新于 " + model.updated}</p>
        </div></div>
        <div className="business-toolbar">
          {!!localModels.length && <NativeSelect label="选择模型" allowEmpty={false} value={model?.id ?? ""} onChange={value => setModelId(value)} options={localModels.map(item => ({ value: item.id, label: item.name }))} />}
          {model && <ActionButton action="编辑" variant="outline" onClick={() => edit(true)}>编辑模型</ActionButton>}
        </div>
      </div>
      <div className="hall-rule-chips">
        <span>模型概述 · {(model?.rules ?? []).length} 条规则</span>
        {(model?.rules ?? []).map(rule => <span key={rule} className="business-rule-chip">{rule}</span>)}
        {!(model?.rules ?? []).length && <em>未设置信号规则，将匹配全部企业</em>}
      </div>
      <SectionTabs value={tab} onChange={setTab} items={[
        { key: "matches", label: "企业匹配", count: matching.length },
        { key: "analysis", label: "企业分析" }, { key: "rules", label: "模型规则", count: model?.rules.length ?? 0 },
      ]} />
      {tab === "matches" && <>
        <ChipFilter groups={groups} value={filters} onChange={setFilters} />
        <div className="business-toolbar">
          <SearchField value={keyword} onChange={setKeyword} placeholder="搜索匹配企业" />
          <NativeSelect label="所属行业" value={industry} onChange={setIndustry} options={[...new Set(cityCompanies.map(row => row.industry))]} />
          <span className="hall-view-switch">
            <Button size="sm" variant={view === "card" ? "secondary" : "outline"} aria-pressed={view === "card"} onClick={() => setView("card")}><LayoutGrid data-icon="inline-start" />卡片</Button>
            <Button size="sm" variant={view === "list" ? "secondary" : "outline"} aria-pressed={view === "list"} onClick={() => setView("list")}><List data-icon="inline-start" />列表</Button>
          </span>
          <ActionButton action="导出" variant="outline" onClick={() => enqueue("商机大厅匹配企业.csv", [{ header: "企业名称", value: (row: MatchCompany) => row.name }, { header: "所属行业", value: (row: MatchCompany) => row.industry }, { header: "所属区域", value: (row: MatchCompany) => row.district }, { header: "注册资本", value: (row: MatchCompany) => row.capital }, { header: "匹配度", value: (row: MatchCompany) => row.score }, { header: "命中规则", value: (row: MatchCompany) => row.signals.join("、") }, { header: "联系状态", value: (row: MatchCompany) => row.contacted ? "已联系" : "待联系" }], matching)}><Download data-icon="inline-start" />导出</ActionButton>
        </div>
        {view === "card" ? <div className="hall-company-grid">{matching.map(row => <article key={row.id}>
          <strong>{row.name}</strong>
          <span>{row.industry} · {row.district || "待补充"} · 匹配度 {row.score} 分</span>
          <span className="hall-card-tags">{row.tags.slice(0, 4).map(tag => <span key={tag}>{tag}</span>)}</span>
          <div className="business-toolbar">
            <Button size="sm" variant="outline" disabled={!canEdit} onClick={() => void markContact(row)}>{row.contacted ? "取消标记" : "标记已联系"}</Button>
            <Button size="sm" variant="outline" disabled={addingId === row.id || addedIds.includes(row.id)} onClick={() => void addLead(row)}>{addedIds.includes(row.id) ? "已加入线索" : addingId === row.id ? "加入中…" : "加入线索"}</Button>
          </div>
        </article>)}{!matching.length && <p className="business-empty-hint">当前筛选范围内没有匹配企业</p>}</div> : <DataTable data={matching} detailTitle="匹配企业" defaultSort={{ key: "score", direction: "desc" }} columns={[
          { key: "name", header: "企业名称", sortable: true }, { key: "industry", header: "所属行业" },
          ...iconColumns,
          { key: "score", header: "匹配度", sortable: true, cell: row => row.score + " 分" },
          { key: "contacted", header: "联系状态", cell: row => <StatusValue value={row.contacted ? "已联系" : "待联系"} /> },
          { key: "action", header: "操作", cell: row => <ActionButton action="编辑" variant="outline" size="sm" onClick={() => void markContact(row)}>{row.contacted ? "取消标记" : "标记已联系"}</ActionButton> },
        ]} renderDetails={row => <div className="business-detail-prose"><h3>{row.name}</h3><p>{row.city} · {row.industry} · {row.district}</p><p>注册资本 {row.capital} · 命中信号 {row.signals.join("、") || "无"}</p><p>联系人 {row.contact || "待补充"}</p><StatusValue value={row.contacted ? "已联系" : "待联系"} /><div className="business-toolbar"><ActionButton action="新增" disabled={addingId === row.id || addedIds.includes(row.id)} onClick={() => void addLead(row)}>{addedIds.includes(row.id) ? "已加入线索" : addingId === row.id ? "加入中…" : "加入项目线索"}</ActionButton></div></div>} />}
      </>}
      {tab === "analysis" && <>
        <StatBar scope="当前筛选结果" items={[
        { label: "匹配企业", value: matching.length },
        { label: "已联系", value: matching.filter(row => row.contacted).length },
        { label: "行业数", value: new Set(matching.map(row => row.industry)).size },
        { label: "高匹配度", value: matching.filter(row => row.score >= 85).length },
        { label: "平均匹配度", value: matching.length ? (matching.reduce((sum, row) => row.score, 0) / matching.length).toFixed(1) : "—" },
      ]} />
        <SectionTabs value={analysisTab} onChange={setAnalysisTab} items={[
          { key: "strategic", label: "战略产业分布" }, { key: "region", label: "区域分布" }, { key: "policy", label: "政策对比" }, { key: "chain", label: "图谱分析" }, { key: "finance", label: "融资榜单" },
        ]} />
        {analysisTab === "strategic" && (matching.length ? <>
          <div className="business-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={strategicStats}>
            <CartesianGrid vertical={false} strokeDasharray="3 4" /><XAxis dataKey="name" /><YAxis allowDecimals={false} /><Tooltip />
            <Bar dataKey="count" name="企业数" fill="var(--chart-1)" radius={[4, 4, 0, 0]} />
          </BarChart></ResponsiveContainer></div>
          <Distribution title="战略产业分布" stats={strategicStats} />
        </> : <p className="business-empty-hint">当前筛选范围内没有匹配企业</p>)}
        {analysisTab === "region" && <Distribution title="区域分布" stats={regionStats} />}
        {analysisTab === "policy" && <DataTable data={policyCompare} openRowDetails={false} emptyText="当前筛选范围内没有匹配企业" columns={[
          { key: "industry", header: "行业" }, { key: "count", header: "政策条数", sortable: true },
          { key: "amount", header: "资助总额（万元）", sortable: true, cell: row => Number(row.amount).toLocaleString() },
          { key: "stars", header: "MAX 推荐等级", sortable: true, cell: row => `${row.stars} 星` },
        ]} />}
        {analysisTab === "chain" && <DataTable data={chainRows} openRowDetails={false} emptyText="当前筛选范围内没有匹配企业" columns={[
          { key: "industry", header: "行业" }, { key: "upstream", header: "上游环节" }, { key: "downstream", header: "下游环节" }, { key: "count", header: "匹配企业数", sortable: true },
        ]} />}
        {analysisTab === "finance" && <DataTable data={financeRows} openRowDetails={false} emptyText="当前筛选范围内没有融资记录" defaultSort={{ key: "amount", direction: "desc" }} columns={[
          { key: "name", header: "企业" }, { key: "round", header: "轮次" }, { key: "amount", header: "金额（万元）", sortable: true, cell: row => Number(row.amount).toLocaleString() },
          { key: "date", header: "日期", sortable: true }, { key: "investors", header: "投资方" },
        ]} />}
      </>}
      {tab === "rules" && <div className="business-rule-cards">
        <div><strong>最低注册资本</strong><span>{model?.minimum ?? 0} 万元</span></div>
        <div><strong>命中信号</strong><span>{(model?.rules ?? []).length} 条规则</span></div>
        <div className="business-rule-chips">{(model?.rules ?? []).map(rule => <span key={rule} className="business-rule-chip">{rule}</span>)}{!(model?.rules ?? []).length && <p className="business-muted">当前模型未设置信号规则，将匹配全部企业。</p>}</div>
      </div>}
    </PageSection>
    <FormDialog open={!!mode} onOpenChange={open => !open && setMode(null)} title={mode === "edit" ? "编辑模型" : "新建模型"} busy={saving} onSubmit={async event => {
      event.preventDefault();
      if (!name.trim() || saving) return;
      const payload = { city, name: name.trim(), minimum, rules: draftRules.rules ?? [], updated: new Date().toLocaleDateString("sv-SE") };
      setSaving(true);
      try {
        const saved = mode === "edit" && model ? await models.updateRecord(model.id, payload) : await models.createRecord(payload);
        setModelId(saved.id); setMode(null); toast.success("招商模型已保存");
      } catch (cause) { toast.error(cause instanceof Error ? cause.message : "保存失败"); }
      finally { setSaving(false); }
    }}>
      <FormField label="模型名称" required><Input value={name} onChange={event => setName(event.target.value)} required /></FormField>
      <FormField label="最低注册资本（万元）"><Input type="number" min={0} value={minimum} onChange={event => setMinimum(Number(event.target.value))} /></FormField>
      <div className="col-span-full"><ChipFilter groups={groups} value={draftRules} onChange={setDraftRules} /></div>
    </FormDialog>
  </div>;
}