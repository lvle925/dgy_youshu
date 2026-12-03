import { useMemo, useState } from "react";
import { Banknote, Building2, Download, Droplets, FileText, FlaskConical, GraduationCap, Landmark, Network, Newspaper, TrendingUp, Users, Warehouse, type LucideIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ActionButton, useAllowedAction } from "@/app/AccessContext";
import { useReportExport } from "@/app/ReportQueue";
import { DataTable } from "@/../src/components/shared/DataTable";
import { ChipFilter, matchesChipFilter, type ChipFilterGroup, type ChipFilterValue } from "@/../src/components/shared/ChipFilter";
import { StatBar } from "@/../src/components/shared/StatBar";
import { FormField, NativeSelect, PageHeading, PageSection } from "@/pages/PagePrimitives";
import { expansionSignals, expansionDemands, expansionSources } from "@/../src/mocks/expansion";
import { expansionExtra, expansionScaleBands, strategicIndustryOptions, supplyChainOptions } from "@/lib/opportunityExtraData";
import { nationalIndustryOptions } from "@/lib/policyExtraData";
import "./EnterpriseExpansionPage.css";

type Row = Record<string, any> & { id: string };

const demandIcons: Record<string, LucideIcon> = {
  购地需求: Landmark, 厂房租赁: Warehouse, 楼宇租赁: Building2, 人力成本: Users,
  人才资源: GraduationCap, 政策补贴: FileText, 产业匹配: Network, 资源补贴: Droplets,
};
const signalIcons: Record<string, LucideIcon> = {
  资本扩张: Banknote, 团队扩张: Users, 战略动态: Newspaper, 业务增长: TrendingUp, 研发投入: FlaskConical,
};
const scoreBands = ["0-20", "21-40", "41-60", "61-80", "81-100"];
const groups: ChipFilterGroup[] = [
  { key: "scoreBand", label: "扩张意愿度", options: scoreBands },
  { key: "demands", label: "扩张需求", options: expansionDemands },
  { key: "signals", label: "扩张线索", options: expansionSources },
];

function selectedValues(row: Row, key: string) {
  if (key === "scoreBand") return scoreBands.filter((band) => {
    const [low, high] = band.split("-").map(Number);
    return row.score >= low && row.score <= high;
  });
  if (key === "demands") return row.demands;
  if (key === "signals") return row.signals;
  return row[key];
}

const contains = (input: string, query: string) => input.toLowerCase().includes(query.trim().toLowerCase());

function ExpansionRing({ score }: { score: number }) {
  const radius = 17;
  const circumference = 2 * Math.PI * radius;
  const color = score >= 80 ? "#f97316" : score >= 60 ? "#eab308" : "#94a3b8";
  return (
    <span className="exp-ring" title={`扩张意愿度 ${score} 分`}>
      <svg viewBox="0 0 44 44" aria-hidden="true">
        <circle cx="22" cy="22" r={radius} className="exp-ring-track" />
        <circle cx="22" cy="22" r={radius} stroke={color} strokeDasharray={`${(score / 100) * circumference} ${circumference}`} strokeLinecap="round" transform="rotate(-90 22 22)" />
      </svg>
      <b>{score}</b>
    </span>
  );
}

function IconRow({ names, icons }: { names: string[]; icons: Record<string, LucideIcon> }) {
  return (
    <span className="exp-icons">
      {names.map((name) => {
        const Icon = icons[name] ?? Network;
        return <span key={name} title={name}><Icon aria-label={name} /></span>;
      })}
    </span>
  );
}

export default function EnterpriseExpansionPage() {
  const rows = useMemo(() => expansionSignals.map((row): Row => ({ ...row, ...expansionExtra(row) })), []);
  const enqueue = useReportExport();
  const canEdit = useAllowedAction("编辑");
  const [filter, setFilter] = useState<ChipFilterValue>({});
  const [keyword, setKeyword] = useState("");
  const [appliedKeyword, setAppliedKeyword] = useState("");
  const [national, setNational] = useState("");
  const [strategic, setStrategic] = useState("");
  const [chain, setChain] = useState("");
  const [province, setProvince] = useState("");
  const [city, setCity] = useState("");
  const [investBand, setInvestBand] = useState("");
  const [outputBand, setOutputBand] = useState("");
  const [custom, setCustom] = useState(false);
  const [minScore, setMinScore] = useState("");
  const [maxScore, setMaxScore] = useState("");
  const [watchIds, setWatchIds] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem("youshu-expansion-watch") ?? "[]"); } catch { return []; }
  });
  const provinceOptions = useMemo(() => [...new Set(rows.map((row) => String(row.province)))], [rows]);
  const cityOptions = useMemo(() => [...new Set(rows.map((row) => String(row.city)))], [rows]);
  const [lower, upper] = custom ? [Number(minScore || 0), Number(maxScore || 100)] : [0, 100];
  const invalidScore = custom && Number(minScore || 0) > Number(maxScore || 100);
  const filtered = rows.filter((row) =>
    matchesChipFilter(row, groups, filter, selectedValues) &&
    contains(`${row.company} ${row.intent} ${row.product}`, appliedKeyword) &&
    (!national || row.nationalIndustry === national) &&
    (!strategic || row.strategicIndustry === strategic) &&
    (!chain || row.supplyChain === chain) &&
    (!province || row.province === province) &&
    (!city || row.city === city) &&
    (!investBand || row.investmentBand === investBand) &&
    (!outputBand || row.outputBand === outputBand) &&
    row.score >= lower && row.score <= upper);
  const active = Boolean(appliedKeyword || national || strategic || chain || province || city || investBand || outputBand || custom || Object.values(filter).some((items) => items.length));
  function reset() {
    setFilter({}); setKeyword(""); setAppliedKeyword(""); setNational(""); setStrategic(""); setChain("");
    setProvince(""); setCity(""); setInvestBand(""); setOutputBand(""); setCustom(false); setMinScore(""); setMaxScore("");
  }
  function toggleWatch(row: Row) {
    const watched = watchIds.includes(row.id);
    const next = watched ? watchIds.filter((id) => id !== row.id) : [...watchIds, row.id];
    setWatchIds(next);
    localStorage.setItem("youshu-expansion-watch", JSON.stringify(next));
    toast.success(watched ? "已取消扩张监控" : `已加入「${row.company}」扩张监控`);
  }
  return <div className="business-page">
    <PageHeading title="企业扩张" description="按企业产品、扩张需求和投资计划筛选企业扩张线索" />
    <PageSection title="扩张筛选">
      <div className="business-toolbar">
        <FormField label="扩张关键词"><Input value={keyword} onChange={e => setKeyword(e.target.value)} placeholder='请输入扩张关键词，如："脑机"' /></FormField>
        <Button variant="outline" onClick={() => setAppliedKeyword(keyword)}>搜索</Button>
        <Button variant="ghost" onClick={reset}>重置</Button>
      </div>
      <div className="exp-filter-row">
        <span className="exp-filter-label">产品服务</span>
        <NativeSelect bare label="国民行业" value={national} onChange={setNational} options={nationalIndustryOptions} placeholder="选择国民行业" />
        <NativeSelect bare label="战新行业" value={strategic} onChange={setStrategic} options={strategicIndustryOptions} placeholder="选择战新行业" />
        <NativeSelect bare label="供应链" value={chain} onChange={setChain} options={supplyChainOptions} placeholder="选择供应链" />
      </div>
      <ChipFilter groups={groups} value={filter} onChange={setFilter} />
      <div className="exp-custom">
        <Button size="sm" variant={custom ? "secondary" : "outline"} aria-pressed={custom} onClick={() => setCustom(current => !current)}>自定义意愿度</Button>
        {custom && <>
          <Input type="number" min={0} max={100} value={minScore} onChange={e => setMinScore(e.target.value)} aria-label="意愿度下限" placeholder="下限" />
          <span aria-hidden="true">→</span>
          <Input type="number" min={0} max={100} value={maxScore} onChange={e => setMaxScore(e.target.value)} aria-label="意愿度上限" placeholder="上限" />
          {invalidScore && <p className="business-range-hint">意愿度下限不能大于上限。</p>}
        </>}
      </div>
      <div className="exp-filter-row">
        <span className="exp-filter-label">扩张区域</span>
        <NativeSelect bare label="扩张所在地" value={province} onChange={setProvince} options={provinceOptions} placeholder="扩张所在地" />
        <NativeSelect bare label="扩张目标地区" value={city} onChange={setCity} options={cityOptions} placeholder="扩张目标地区" />
        <span className="exp-filter-label">扩张规模</span>
        <NativeSelect bare label="预计投资" value={investBand} onChange={setInvestBand} options={expansionScaleBands} placeholder="预计投资" />
        <NativeSelect bare label="产值预估" value={outputBand} onChange={setOutputBand} options={expansionScaleBands} placeholder="产值预估" />
      </div>
    </PageSection>
    <StatBar scope={active ? "当前筛选结果" : "全库总量"} items={[
      { label: "企业扩张信号", value: filtered.length },
      { label: "高意愿 · 80 分及以上", value: filtered.filter(row => row.score >= 80).length },
      { label: "中意愿 · 60–79 分", value: filtered.filter(row => row.score >= 60 && row.score < 80).length },
      { label: "低意愿 · 60 分以下", value: filtered.filter(row => row.score < 60).length },
      { label: "预计投资", value: filtered.reduce((sum, row) => sum + row.investment, 0).toLocaleString(), suffix: "万元" },
    ]} />
    <PageSection title="扩张线索">
      <div className="business-toolbar"><span className="business-result-count">共 {filtered.length} 条数据</span><ActionButton action="导出" variant="outline" onClick={() => enqueue("企业扩张线索.csv", [{ header: "企业名称", value: (row: Row) => row.company }, { header: "产品服务", value: (row: Row) => row.product }, { header: "上次扩张", value: (row: Row) => `${row.lastDays}天前` }, { header: "意愿度", value: (row: Row) => row.score }, { header: "扩张需求", value: (row: Row) => row.demands.join("、") }, { header: "目标区域", value: (row: Row) => row.target }, { header: "预计投资（万元）", value: (row: Row) => row.investment }, { header: "产值预估（万元）", value: (row: Row) => row.output }, { header: "扩张频率", value: (row: Row) => row.frequency }], filtered)}><Download data-icon="inline-start" />导出</ActionButton></div>
      <DataTable data={filtered} detailTitle="企业扩张线索" defaultSort={{ key: "score", direction: "desc" }} columns={[
        { key: "company", header: "扩张信息", sortable: true, cell: row => <span className="exp-info"><strong>{row.company}</strong><span>{row.product}</span></span> },
        { key: "lastDays", header: "上次扩张", sortable: true, cell: row => `${row.lastDays}天前` },
        { key: "score", header: "意愿度", sortable: true, cell: row => <ExpansionRing score={Number(row.score)} /> },
        { key: "demands", header: "扩张需求", cell: row => <IconRow names={row.demands} icons={demandIcons} /> },
        { key: "target", header: "目标区域" },
        { key: "investment", header: "预计投资", sortable: true, cell: row => `${Number(row.investment).toLocaleString()}万元` },
        { key: "output", header: "产值预估", sortable: true, cell: row => `${Number(row.output).toLocaleString()}万元` },
        { key: "frequency", header: "扩张频率" },
        { key: "signals", header: "扩张线索", cell: row => <IconRow names={row.signals} icons={signalIcons} /> },
        { key: "watch", header: "操作", cell: row => canEdit && <Button size="sm" variant={watchIds.includes(row.id) ? "secondary" : "outline"} onClick={() => toggleWatch(row)}>{watchIds.includes(row.id) ? "已监控" : "监控"}</Button> },
      ]} />
    </PageSection>
  </div>;
}