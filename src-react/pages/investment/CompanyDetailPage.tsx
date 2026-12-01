import { useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Eye,
  Maximize2,
  Network,
} from "lucide-react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { DataTable, type DataColumn } from "@/../src/components/shared/DataTable";
import { companies, policies, migrationEnterprises, visitRecords } from "../../../src/data/mock.js";
import { useBusinessCollection } from "@/lib/useBusinessCollection";
import { InlineError, NativeSelect, PageHeading, PageSection, SectionTabs, StatusValue } from "@/pages/PagePrimitives";
import { CompanySummary } from "./companySummary";
import {
  companyBiddingRecords,
  companyChanges,
  companyDetailSections,
  companyLicenseRows,
  companyNewsRows,
  companySoftwareCopyrightRows,
  patentRows,
  shareholders,
  trademarkRows,
  companyProfile,
  companyContactRecords,
  companyFinancialTrend,
  defaultBusinessScope,
  policyApprovals,
  stableHash,
} from "@/lib/companyDetailData";

type Row = Record<string, any> & { id: string | number };
type DetailRow = Record<string, string | number> & { id: string | number };

const targetPolicyCities = ["北京市", "上海市", "南京市", "苏州市", "杭州市", "合肥市"];
const policyTypes = ["研发投入", "场地投入", "人才投入", "知识产权", "数字化转型", "稳岗就业"];
const policyLevels = ["国家级", "省级", "市级", "区级"];
const eligiblePolicyNames = [
  "科技型中小企业创新资金项目",
  "重点产业技术改造专项",
  "高新技术成果转化项目",
  "智能制造示范应用项目",
  "企业研发费用加计扣除服务",
  "知识产权质押融资贴息",
  "数字化转型服务券",
  "专精特新企业发展专项",
  "人才引进与稳岗补贴",
  "工业互联网平台建设项目",
  "绿色制造能力提升专项",
  "科技创新券服务项目",
];

function makeEligiblePolicies(companyName: string, city: string): DetailRow[] {
  return Array.from({ length: 46 }, (_, index) => ({
    id: `elig-${index + 1}`,
    name: `${city}${eligiblePolicyNames[index % eligiblePolicyNames.length]}（${2026 - Math.floor(index / eligiblePolicyNames.length)}年度）`,
    type: policyTypes[index % policyTypes.length],
    level: policyLevels[index % policyLevels.length],
    highestAmount: `${[50, 80, 100, 150, 200, 300][index % 6]} 万元`,
    fit: 96 - (index % 19),
    company: companyName,
    basis: ["行业方向匹配", "经营规模符合", "研发能力符合", "区域申报条件符合"][index % 4],
  }));
}

function makeReceivedPolicies(source: Row[], company: Row | undefined, companies: Row[]): DetailRow[] {
  if (!company) return [];
  return source.flatMap((policy) => policyApprovals(policy, companies).filter((row) => String(row.companyId) === String(company.id)).map((row) => ({ id: row.id, name: String(policy.name), type: String(policy.type ?? ""), level: String(policy.level ?? ""), amount: `${row.amount} 万元`, year: String(row.date).slice(0, 4) })));
}

/** 竞品政策：5 条扶持计划的「关联说明」按本企业行业判断是否「行业相近」。 */
function makeCompetitorPolicies(industry: string): DetailRow[] {
  return ["集成电路", "生物医药", "人工智能", "新能源", "高端装备"].map((field, index) => ({
    id: `competitor-${index + 1}`,
    industry: field,
    name: `${field}企业创新发展扶持计划`,
    amount: `${[120, 300, 80, 500, 200][index]} 万元`,
    beneficiary: ["上海澄远科技有限公司", "浦江新材发展有限公司", "华域智能系统有限公司", "临港能源创新中心", "科创智造（上海）有限公司"][index],
    match: field === industry ? "行业相近" : "同区域参考",
  }));
}

function DetailEmpty({ label }: { label: string }) {
  return <div className="business-empty-hint"><Building2 aria-hidden="true" /><strong>{label}暂无可展示记录</strong><span>该企业当前没有相关记录。</span></div>;
}

export function CompanyDetailPage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const pageRef = useRef<HTMLDivElement>(null);
  const [activeCategory, setActiveCategory] = useState("basic");
  const [activeTag, setActiveTag] = useState("business");
  const [summaryStart, setSummaryStart] = useState(0);
  const [targetCity, setTargetCity] = useState("北京市");
  const [migrationOpen, setMigrationOpen] = useState(false);
  const [allTagsOpen, setAllTagsOpen] = useState(false);
  const [policyType, setPolicyType] = useState("");
  const [policyLevel, setPolicyLevel] = useState("");
  const [supplyRegion, setSupplyRegion] = useState("");
  const [supplyProduct, setSupplyProduct] = useState("");
  const [supplyPark, setSupplyPark] = useState("");
  const [supplyExpanded, setSupplyExpanded] = useState(false);
  const [biddingDetail, setBiddingDetail] = useState<DetailRow | null>(null);
  const [patentDetail, setPatentDetail] = useState<DetailRow | null>(null);
  const [policyDiagnosis, setPolicyDiagnosis] = useState<DetailRow | null>(null);
  const companyData = useBusinessCollection<Row>({ key: "youshu-company-archives-detail", seed: companies as Row[], apiCollection: "companyArchives" });
  const policyData = useBusinessCollection<Row>({ key: "youshu-policies-detail", seed: policies as Row[], apiCollection: "policies" });
  const riskData = useBusinessCollection<Row>({ key: "youshu-migration-detail", seed: migrationEnterprises as Row[], apiCollection: "migrationWarnings" });
  const serviceData = useBusinessCollection<Row>({ key: "youshu-visits-detail", seed: visitRecords as Row[], apiCollection: "visitRecords" });
  const loading = companyData.loading || policyData.loading || riskData.loading || serviceData.loading;
  // 政策/预警/服务记录任一不可用时，在页面顶部透出错误条与重试（企业主体仍可查看）。
  const secondaryFailure = [policyData, riskData, serviceData].find((collection) => collection.source === "unavailable");
  const retrySecondary = () => { void policyData.refresh(); void riskData.refresh(); void serviceData.refresh(); };
  // 不再在后端为空/异常时静默回落内置数据（与全仓一致）：读不到企业时走下方不可用/未找到态并可重试。
  const companyRows = companyData.rows;
  const company = companyRows.find((item) => String(item.id) === id);
  const profile = company ? companyProfile(company) : null;
  const localCity = String(company?.city ?? "上海市");
  const eligiblePolicies = useMemo(() => makeEligiblePolicies(String(company?.name ?? "企业"), localCity), [company?.name, localCity]);
  const migrationCount = targetCity === "北京市" ? 32 : targetCity === "上海市" ? 29 : targetCity === "南京市" ? 25 : 21;
  const migrationPolicies = useMemo(() => makeEligiblePolicies(String(company?.name ?? "企业"), targetCity).slice(0, migrationCount), [company?.name, targetCity, migrationCount]);
  const filteredEligiblePolicies = eligiblePolicies.filter((row) => (!policyType || row.type === policyType) && (!policyLevel || row.level === policyLevel));
  const receivedPolicyRows = makeReceivedPolicies(policyData.rows, company, companyRows);
  const filteredReceivedPolicies = receivedPolicyRows.filter((row) => (!policyType || row.type === policyType) && (!policyLevel || row.level === policyLevel));
  const competitorRows = makeCompetitorPolicies(String(company?.industry ?? "产业"));
  const supplyNodes = companyRows.filter((item) => String(item.id) !== String(company?.id)).slice(0, 4).map((item, index) => ({ id: String(item.id), name: String(item.name), role: index < 2 ? "上游供应商" : "下游客户", region: String(item.district ?? ""), park: String(item.park ?? ""), product: companyProfile(item).product, direction: index < 2 ? "上游" : "下游" }));
  const supplierRegions = [...new Set(supplyNodes.map((item) => item.region).filter(Boolean))];
  const supplierParks = [...new Set(supplyNodes.map((item) => item.park).filter(Boolean))];
  const supplierProducts = [...new Set(supplyNodes.map((item) => item.product))];
  const upstreamCount = supplyNodes.filter((item) => item.direction === "上游").length;
  const downstreamCount = supplyNodes.filter((item) => item.direction === "下游").length;
  const filteredSupply = supplyNodes.filter((item) => (!supplyRegion || item.region === supplyRegion) && (!supplyPark || item.park === supplyPark) && (!supplyProduct || item.product === supplyProduct));
  const enterpriseDetail = company && profile ? { ...company, legalRepresentative: profile.legalRepresentative, products: profile.product, businessScope: company.businessScope ?? defaultBusinessScope(String(company.industry ?? "产业")) } : null;
  const risk = riskData.rows.find((item) => item.name === company?.name);
  const services = serviceData.rows.filter((item) => item.company === company?.name);
  // 工商变更的「变更前」与日期同样按企业生成，避免所有企业显示同一家公司的前身信息。
  const companyHash = stableHash(String(company?.id ?? ""), "changes");
  const shiftMonths = (date: string, months: number) => { const [year, month, day] = date.split("-").map(Number); const total = year * 12 + (month - 1) - months; return `${Math.floor(total / 12)}-${String((total % 12) + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`; };
  const streetPool = ["祖冲之路 1500 号", "金科路 2966 号", "桂平路 333 号", "哈雷路 866 号", "宜山路 900 号", "莘建东路 201 号"];
  const changeRows = companyChanges.map((row, index) => {
    const capital = Number.parseFloat(String(company?.regCapital ?? "0").replace(/,/g, "")) || 800;
    const before = index === 0 ? `${Math.max(50, Math.round(capital * 0.67 / 10) * 10)} 万元`
      : index === 2 ? ["周明", "陈建国", "王志强", "刘建华"][companyHash % 4]
      : index === 3 ? `${company?.city ?? "上海市"}${company?.district ?? "浦东新区"}${streetPool[(companyHash + index) % streetPool.length]}`
      : index === 4 ? `${company?.shortName ?? "企业"}信息技术有限公司`
      : row.before;
    const after = index === 0 ? String(company?.regCapital ?? "待补充") : index === 2 ? String(profile?.legalRepresentative ?? "待补充") : index === 3 ? String(company?.address ?? "待补充") : index === 4 ? String(company?.name ?? "待补充") : row.after;
    return { ...row, id: `${company?.id}-change-${index + 1}`, date: shiftMonths(row.date, companyHash % 24), before, after };
  });
  const branchRow = company ? { id: `${company.id}-branch-1`, name: `${company.shortName ?? company.name}${company.district ?? "浦东新区"}分公司`, leader: ["周敏", "陈静", "王磊", "李明"][companyHash % 4], address: `${company.city ?? "上海市"}${company.district ?? "浦东新区"}${streetPool[companyHash % streetPool.length]}`, status: "在营" } : null;
  const newsList = company ? companyNewsRows(company) : [];
  const licenseList = company ? companyLicenseRows(company) : [];
  const softwareRows = company ? companySoftwareCopyrightRows(company) : [];
  const financeTrend = company ? companyFinancialTrend(company) : [];
  const financeRows = financeTrend.map((row) => ({ id: row.year, year: `${row.year} 年`, revenue: `${row.revenue} 万元`, tax: `${row.tax} 万元`, research: `${row.research} 万元`, staff: `${row.staff} 人` }));
  const contactList = company ? companyContactRecords(company) : [];
  const companyShareholders = shareholders.map((row, index) => ({ ...row, name: index === 0 ? String(profile?.legalRepresentative ?? row.name) : `${company?.shortName ?? "企业"}投资合伙企业（有限合伙）`, contribution: `${Math.round((Number.parseFloat(String(company?.regCapital ?? "0")) || 0) * (index === 0 ? 0.68 : 0.32))} 万元` }));
  const companyBids = company ? companyBiddingRecords(company.id, String(company.industry ?? "产业")) : [];
  const companyPatents = patentRows.map((row, index) => ({ ...row, id: `${company?.id}-pat-${index + 1}`, name: `${company?.industry ?? "产业"}${index ? "设备协同管理系统" : "关键技术应用方法"}`, number: `${row.number}-${String(company?.id ?? "").replace(/[^A-Za-z0-9]/g, "")}` }));
  const companyTrademarkRows = trademarkRows.map((row) => ({ ...row, name: `${company?.shortName ?? company?.name ?? "企业"}品牌` }));
  // 一级角标 = 二级角标之和（12-01 裁定 D2：每家企业的一级与二级数字严格一致，不再沿用需求截图里的常量）。
  const sections = companyDetailSections.map((section) => {
    const children = section.children.map((tag) => ({
      ...tag,
      count: tag.key === "received" ? receivedPolicyRows.length : tag.key === "supply-chain" ? supplyNodes.length : tag.key === "contacts" ? contactList.length : tag.count,
    }));
    return { ...section, children, count: children.reduce((sum, tag) => sum + tag.count, 0) };
  });
  const selectedCategory = sections.find((item) => item.key === activeCategory) ?? sections[0];
  const selectedTag = selectedCategory.children.find((item) => item.key === activeTag) ?? selectedCategory.children[0];
  const subtagCount = sections.reduce((total, section) => total + section.children.length, 0);

  function selectTag(categoryKey: string, tagKey: string) {
    setActiveCategory(categoryKey);
    setActiveTag(tagKey);
    setAllTagsOpen(false);
    window.requestAnimationFrame(() => pageRef.current?.querySelector(".company-detail-content")?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  if (!company || !enterpriseDetail) {
    return (
      <div className="business-page">
        <PageHeading title="企业详情" description="企业全景档案与产业服务记录" source={companyData.source} />
        <PageSection>
          <div className="business-empty-hint">
            <strong>{loading ? "正在加载企业档案" : companyData.source === "unavailable" ? "企业数据服务暂不可用" : "未找到该企业档案"}</strong>
            <span>{loading ? "正在读取企业信息，请稍候。" : companyData.error || "企业编号不存在，或该档案已调整为其他访问方式。"}</span>
            <div className="business-detail-actions">
              {companyData.source === "unavailable" && <Button onClick={() => void companyData.refresh()}>重试</Button>}
              <Button variant="outline" onClick={() => navigate("/subsidy/index")}>返回企业查询</Button>
            </div>
          </div>
        </PageSection>
      </div>
    );
  }

  const suppliers = filteredSupply;
  const showEmpty = selectedTag.count === 0;
  const amountRange = (amount: number, limits: number[]) => {
    const upper = limits.find((limit) => amount < limit);
    if (upper === undefined) return `${limits[limits.length - 1]} 万元以上`;
    const index = limits.indexOf(upper);
    return `${index ? limits[index - 1] : 0}-${upper} 万元`;
  };
  const summaryCards = [
    { key: "eligible", title: "可获批政策", detail: "在当地还可以申请", value: String(eligiblePolicies.length), action: () => selectTag("policy", "eligible") },
    { key: "migration", title: "迁移可获批政策", detail: `迁移至 ${targetCity} 可以申请`, value: String(migrationCount), action: () => setMigrationOpen(true) },
    { key: "finance", title: "财务状况", detail: "营收区间", value: amountRange(profile?.revenue ?? 0, [100, 500, 1000, 5000, 10000]), secondary: `纳税 ${amountRange(profile?.tax ?? 0, [30, 100, 500, 1000])}`, action: () => selectTag("finance", "financial-data") },
    { key: "supply", title: "供应链上下游", detail: `节点：${supplyNodes.length} 个`, value: `上游：${upstreamCount} · 下游：${downstreamCount}`, action: () => selectTag("supply", "supply-chain") },
  ];
  const visibleSummaryCards = Array.from({ length: 4 }, (_, index) => summaryCards[(summaryStart + index) % summaryCards.length]);
  const businessRegistrationRows: DetailRow[] = [
    { id: "business-name", label: "企业名称", value: String(company.name), updated: "2026-10-25" },
    { id: "business-code", label: "统一社会信用代码", value: String(company.code ?? "待补充"), updated: "2026-10-25" },
    { id: "business-representative", label: "法定代表人", value: String(profile?.legalRepresentative ?? "待补充"), updated: "2026-10-25" },
    { id: "business-capital", label: "注册资本", value: String(company.regCapital ?? "待补充"), updated: "2026-10-25" },
    { id: "business-paid-capital", label: "实缴资本", value: String(company.paidCapital ?? `${Math.round((Number.parseFloat(String(company.regCapital ?? "0").replace(/,/g, "")) || 0) * 0.82)} 万元`), updated: "2026-10-25" },
    { id: "business-date", label: "成立日期", value: String(company.registerDate ?? "待补充"), updated: "2026-10-25" },
    { id: "business-type", label: "企业类型", value: String(company.companyType ?? `${company.scale ?? "有限责任"}企业`), updated: "2026-10-25" },
    { id: "business-status", label: "经营状态", value: String(company.businessStatus ?? (company.archiveStatus === "正常经营" ? "在营（开业）" : company.archiveStatus ?? "在营（开业）")), updated: "2026-10-25" },
    { id: "business-term", label: "营业期限", value: String(company.businessTerm ?? `${company.registerDate ?? "2010-01-01"} 至 长期`), updated: "2026-10-25" },
    { id: "business-authority", label: "登记机关", value: String(company.registrationAuthority ?? `${company.district ?? "上海市"}市场监督管理局`), updated: "2026-10-25" },
    { id: "business-approved", label: "核准日期", value: String(company.approvalDate ?? "2026-10-25"), updated: "2026-10-25" },
    { id: "business-address", label: "注册地址", value: String(profile?.address ?? "地址待补充"), updated: "2026-10-25" },
    { id: "business-office", label: "经营地址", value: String(profile?.businessAddress ?? "地址待补充"), updated: "2026-10-25" },
    { id: "business-region", label: "所属地区", value: `${company.city ?? "上海市"} · ${company.district ?? "地区待补充"}`, updated: "2026-10-25" },
    { id: "business-park", label: "所属园区", value: String(company.park ?? "未登记园区"), updated: "2026-10-25" },
    { id: "business-industry", label: "所属行业", value: String(company.industry ?? "产业服务"), updated: "2026-10-25" },
    { id: "business-scale", label: "企业规模", value: String(company.scale ?? "待补充"), updated: "2026-10-25" },
    { id: "business-staff", label: "参保人数", value: `${Number(company.socialSecurity ?? 0)} 人`, updated: "2026-10-25" },
    { id: "business-product", label: "主营产品", value: String(profile?.product ?? "待补充"), updated: "2026-10-25" },
    { id: "business-scope", label: "经营范围", value: String(enterpriseDetail?.businessScope ?? "经营范围待补充"), updated: "2026-10-25" },
  ];

  const policyColumns: DataColumn<DetailRow>[] = selectedTag.key === "received"
    ? [
        { key: "name", header: "项目名称", sortable: true },
        { key: "type", header: "项目类型" },
        { key: "amount", header: "获批金额", sortable: true },
        { key: "year", header: "获批年度" },
        { key: "level", header: "级别" },
      ]
    : [
        { key: "name", header: "项目名称", sortable: true },
        { key: "type", header: "项目类型" },
        { key: "level", header: "级别" },
        { key: "highestAmount", header: "单笔最高资助" },
        { key: "fit", header: "匹配度", sortable: true, cell: (row) => <span className="company-policy-fit"><strong>{row.fit}%</strong><Button variant="ghost" size="icon-sm" aria-label={`查看${row.name}匹配度诊断`} onClick={() => setPolicyDiagnosis(row)}><Eye /></Button></span> },
      ];

  const tableForCurrentTag = () => {
    if (showEmpty) return <DetailEmpty label={selectedTag.label} />;
    switch (selectedTag.key) {
      case "business":
        return <DataTable columns={[{ key: "label", header: "登记事项", sortable: true }, { key: "value", header: "登记信息" }, { key: "updated", header: "更新时间", sortable: true }]} data={businessRegistrationRows} />;
      case "changes":
        return <DataTable columns={[{ key: "date", header: "变更日期", sortable: true }, { key: "item", header: "变更事项" }, { key: "before", header: "变更前" }, { key: "after", header: "变更后" }, { key: "source", header: "信息来源" }]} data={changeRows} />;
      case "shareholders":
        return <DataTable columns={[{ key: "name", header: "股东名称" }, { key: "type", header: "股东类型" }, { key: "share", header: "持股比例", sortable: true }, { key: "contribution", header: "认缴出资" }]} data={companyShareholders as DetailRow[]} />;
      case "branches":
        return <DataTable columns={[{ key: "name", header: "分支机构" }, { key: "leader", header: "负责人" }, { key: "address", header: "登记地址" }, { key: "status", header: "登记状态", cell: (row) => <StatusValue value={row.status} /> }]} data={branchRow ? [branchRow] : []} />;
      case "news":
        return <DataTable columns={[{ key: "date", header: "发布时间", sortable: true }, { key: "title", header: "新闻标题" }, { key: "channel", header: "信息来源" }, { key: "sentiment", header: "舆情倾向", cell: (row) => <StatusValue value={row.sentiment} /> }]} data={newsList as DetailRow[]} />;
      case "bidding":
        return <DataTable columns={[{ key: "date", header: "发布日期", sortable: true }, { key: "name", header: "项目名称", cell: (row) => <button className="business-link" onClick={() => setBiddingDetail(row)}>{row.name}</button> }, { key: "buyer", header: "采购单位" }, { key: "amount", header: "项目金额" }, { key: "status", header: "项目状态", cell: (row) => <StatusValue value={row.status} /> }]} data={companyBids as DetailRow[]} openRowDetails={false} />;
      case "equity":
        return <div className="company-equity-tree"><div className="company-equity-root"><strong>{company.name}</strong><span>企业主体</span></div><div className="company-equity-branch">{(companyShareholders as DetailRow[]).map((row) => <article key={row.id}><span className="company-equity-line" /><Network /><strong>{row.name}</strong><Badge variant="outline">持股 {row.share}</Badge><small>{row.type}</small></article>)}</div><p>股权穿透展示至直接股东层级，关联关系按登记信息汇总。</p></div>;
      case "licenses":
        return <DataTable columns={[{ key: "name", header: "许可 / 资质名称" }, { key: "number", header: "证书编号" }, { key: "authority", header: "发证机关" }, { key: "issued", header: "发证日期" }, { key: "validUntil", header: "有效期至" }]} data={licenseList as DetailRow[]} />;
      case "supply-chain":
        return <div className="company-supply-workspace"><div className="business-toolbar"><NativeSelect label="地区" value={supplyRegion} onChange={setSupplyRegion} options={supplierRegions} /><NativeSelect label="园区" value={supplyPark} onChange={setSupplyPark} options={supplierParks} /><NativeSelect label="产品服务" value={supplyProduct} onChange={setSupplyProduct} options={supplierProducts} /><Button variant="outline" onClick={() => setSupplyExpanded(true)}><Maximize2 data-icon="inline-start" />全屏查看</Button></div><div className="company-supply-tags">{supplierProducts.map((product) => <Button key={product} size="sm" variant={supplyProduct === product ? "secondary" : "outline"} onClick={() => setSupplyProduct(supplyProduct === product ? "" : product)}>{product}</Button>)}</div><div className="company-supply-grid"><div className="company-supply-center"><Building2 /><strong>{company.shortName ?? company.name}</strong><small>{company.industry} · 企业主体</small></div><div className="company-supply-list">{suppliers.map((node) => <article key={node.id} data-direction={node.direction}><span>{node.direction}</span><strong>{node.name}</strong><small>{node.region} · {node.product}</small></article>)}{!suppliers.length && <DetailEmpty label="供应链节点" />}</div></div><DataTable columns={[{ key: "direction", header: "链路方向" }, { key: "name", header: "关联企业" }, { key: "region", header: "地区" }, { key: "product", header: "产品服务" }]} data={suppliers as DetailRow[]} openRowDetails={false} /></div>;
      case "received":
      case "eligible":
        return <><div className="business-toolbar"><span className="business-result-count">共 {selectedTag.count} 项 · 当前显示 {selectedTag.key === "eligible" ? filteredEligiblePolicies.length : filteredReceivedPolicies.length} 项</span><NativeSelect label="项目类型" value={policyType} onChange={setPolicyType} options={policyTypes} /><NativeSelect label="级别" value={policyLevel} onChange={setPolicyLevel} options={policyLevels} /></div><DataTable columns={policyColumns} data={selectedTag.key === "eligible" ? filteredEligiblePolicies : filteredReceivedPolicies} emptyText="没有符合当前筛选条件的政策" /></>;
      case "competitor":
        return <DataTable columns={[{ key: "industry", header: "产业方向" }, { key: "name", header: "政策项目" }, { key: "amount", header: "单笔最高资助" }, { key: "beneficiary", header: "参考企业" }, { key: "match", header: "关联说明" }]} data={competitorRows} />;
      case "patents":
        return <DataTable columns={[{ key: "name", header: "专利名称", cell: (row) => <button className="business-link" onClick={() => setPatentDetail(row)}>{row.name}</button> }, { key: "type", header: "专利类型" }, { key: "number", header: "申请 / 专利号" }, { key: "status", header: "法律状态", cell: (row) => <StatusValue value={row.status} /> }, { key: "date", header: "授权日期", sortable: true }]} data={companyPatents as DetailRow[]} openRowDetails={false} />;
      case "trademarks":
        return <DataTable columns={[{ key: "name", header: "商标名称" }, { key: "number", header: "注册号" }, { key: "category", header: "国际分类" }, { key: "status", header: "商标状态" }, { key: "date", header: "注册公告日期" }]} data={companyTrademarkRows as DetailRow[]} />;
      case "software-copyright":
        return <DataTable columns={[{ key: "name", header: "软件名称" }, { key: "number", header: "登记号" }, { key: "date", header: "登记日期", sortable: true }]} data={softwareRows as DetailRow[]} />;
      case "financial-data":
        return <div className="company-finance-content"><div className="company-finance-chart"><ResponsiveContainer width="100%" height="100%"><LineChart data={financeTrend} margin={{ top: 12, right: 20, left: 0, bottom: 0 }}><CartesianGrid strokeDasharray="3 5" vertical={false} stroke="var(--border)" /><XAxis dataKey="year" tickLine={false} axisLine={false} /><YAxis yAxisId="amount" tickLine={false} axisLine={false} /><YAxis yAxisId="tax" orientation="right" tickLine={false} axisLine={false} /><Tooltip /><Legend /><Line yAxisId="amount" type="monotone" dataKey="revenue" name="营收（万元）" stroke="#18529A" strokeWidth={2.4} dot={{ r: 3 }} /><Line yAxisId="tax" type="monotone" dataKey="tax" name="纳税（万元）" stroke="#C69A47" strokeWidth={2.4} dot={{ r: 3 }} /><Line yAxisId="amount" type="monotone" dataKey="research" name="研发费用（万元）" stroke="#7D9E8A" strokeWidth={2} dot={{ r: 3 }} /></LineChart></ResponsiveContainer></div><DataTable columns={[{ key: "year", header: "年度" }, { key: "revenue", header: "营业收入" }, { key: "tax", header: "纳税金额" }, { key: "research", header: "研发费用" }, { key: "staff", header: "研发人员" }]} data={financeRows} /></div>;
      case "contacts":
        return <DataTable columns={[{ key: "name", header: "联系人" }, { key: "position", header: "岗位" }, { key: "phone", header: "联系方式" }, { key: "channel", header: "来源渠道" }, { key: "updated", header: "更新时间", sortable: true }]} data={contactList} />;
      default:
        return <DetailEmpty label={selectedTag.label} />;
    }
  };

  return (
    <div className="business-page company-detail-page" ref={pageRef}>
      <PageHeading title="企业详情" description="企业工商档案、经营动态与产业服务画像" actions={<><Button variant="outline" onClick={() => navigate("/subsidy/index")}><ArrowLeft data-icon="inline-start" />返回企业查询</Button><Button onClick={() => navigate("/myCampus/visitManage/index", { state: { company: company.name } })}>创建走访工单</Button></>} />
      <InlineError message={secondaryFailure ? secondaryFailure.error || "部分关联数据暂不可用，请稍后重试" : undefined} onRetry={retrySecondary} />
      <CompanySummary row={enterpriseDetail} />
      <section className="company-summary-carousel" aria-label="企业服务摘要">
        <Button variant="ghost" size="icon" aria-label="上一组摘要" onClick={() => setSummaryStart((current) => (current + summaryCards.length - 1) % summaryCards.length)}><ArrowLeft /></Button>
        <div className="company-summary-cards">{visibleSummaryCards.map((item) => <article className="company-summary-card" key={item.key}><span>{item.title}</span><button type="button" className="business-link" onClick={item.action}>{item.value}</button><small>{item.detail}{item.secondary ? ` · ${item.secondary}` : ""}</small>{item.key === "migration" && <div className="company-summary-city"><NativeSelect label="迁入地区" value={targetCity} onChange={setTargetCity} options={targetPolicyCities} /></div>}</article>)}</div>
        <Button variant="ghost" size="icon" aria-label="下一组摘要" onClick={() => setSummaryStart((current) => (current + 1) % summaryCards.length)}><ArrowRight /></Button>
      </section>
      <PageSection title="企业全景档案" description="按工商信息、发展动态、产业关联与服务触达维度查看企业情况" className="company-detail-section">
        <div className="company-category-bar"><SectionTabs items={sections.map((section) => ({ key: section.key, label: section.label, count: section.count }))} value={activeCategory} onChange={(key) => { const section = sections.find((item) => item.key === key); if (section) selectTag(section.key, section.children[0].key); }} /><Button variant="outline" size="sm" onClick={() => setAllTagsOpen(true)}>全量标签总览</Button></div>
        <div className="company-subtabs" aria-label={`${selectedCategory.label}二级标签`}>{selectedCategory.children.map((tag) => <button type="button" key={tag.key} className={activeTag === tag.key ? "is-active" : ""} data-empty={tag.count === 0} onClick={() => selectTag(selectedCategory.key, tag.key)}><span>{tag.label}</span><Badge variant={tag.count === 0 ? "outline" : "secondary"}>{tag.count}</Badge></button>)}</div>
        <div className="company-detail-content"><div className="company-detail-heading"><div><h2>{selectedTag.label}</h2><p>{selectedCategory.label} · {selectedTag.count} 项记录</p></div><Badge variant={selectedTag.count === 0 ? "outline" : "secondary"}>{selectedTag.count}</Badge></div>{tableForCurrentTag()}</div>
      </PageSection>
      <PageSection title="企业综合评价" description="经营与服务情况摘要">
        <div className="company-overview-metrics"><article><span>综合发展潜力</span><strong>{company.score ?? 86} 分</strong></article><article><span>园区留存率</span><strong>{company.retentionRate ?? "98.5"}%</strong></article><article><span>园区入驻日期</span><strong>{company.settleDate}</strong></article><article><span>经营趋势</span><strong>{company.growth ?? "稳步增长"}</strong></article></div>
        <div className="business-chip-row">{(company.tags ?? []).map((tag: string) => <Badge key={tag} variant="outline">{tag}</Badge>)}</div>
        {risk ? <div className="business-risk-summary"><StatusValue value={risk.risk} /><strong>{risk.score} 分</strong><p>{risk.drive} · 推力信号 {risk.push} · 拉力信号 {risk.pull}</p><Button variant="outline" onClick={() => navigate("/myCampus/migrationWarning/index")}>查看迁移预警</Button></div> : <p className="company-overview-note">政策申报、园区服务、招聘及知识产权信息已汇总至企业画像。</p>}
        {services.length > 0 && <div className="company-overview-service"><h3>近期服务记录</h3><DataTable columns={[{ key: "title", header: "服务主题" }, { key: "owner", header: "服务专员" }, { key: "date", header: "服务日期", sortable: true }, { key: "result", header: "服务结果" }, { key: "duration", header: "时长" }]} data={services as DetailRow[]} /></div>}
      </PageSection>
      <Sheet open={migrationOpen} onOpenChange={setMigrationOpen}>
        <SheetContent side="right" className="company-migration-sheet">
          <SheetHeader><SheetTitle>迁移后可新增匹配政策</SheetTitle><SheetDescription>迁移至 {targetCity} 后，可新增匹配 {migrationCount} 项政策</SheetDescription></SheetHeader>
          <div className="business-toolbar"><NativeSelect label="目标城市" value={targetCity} onChange={setTargetCity} options={targetPolicyCities} /></div>
          <DataTable columns={[{ key: "name", header: "政策项目" }, { key: "type", header: "项目类型" }, { key: "highestAmount", header: "单笔最高资助" }, { key: "fit", header: "匹配度", cell: (row) => `${row.fit}%` }]} data={migrationPolicies} />
        </SheetContent>
      </Sheet>
      <Dialog open={allTagsOpen} onOpenChange={setAllTagsOpen}>
        <DialogContent className="company-tag-overview-dialog"><DialogHeader><DialogTitle>全量标签总览</DialogTitle><DialogDescription>{sections.length} 大类 · {subtagCount} 个子标签，选择标签可直接切换至对应档案内容。</DialogDescription></DialogHeader><div className="company-tag-matrix">{sections.map((section) => <section key={section.key}><header><strong>{section.label}</strong><Badge variant={section.count === 0 ? "outline" : "secondary"}>{section.count}</Badge></header><div>{section.children.map((tag) => <button key={tag.key} type="button" data-empty={tag.count === 0} onClick={() => selectTag(section.key, tag.key)}>{tag.label}<span>{tag.count}</span></button>)}</div></section>)}</div></DialogContent>
      </Dialog>
      <Dialog open={Boolean(biddingDetail)} onOpenChange={(open) => !open && setBiddingDetail(null)}><DialogContent><DialogHeader><DialogTitle>招投标项目详情</DialogTitle><DialogDescription>项目采购与中标信息</DialogDescription></DialogHeader>{biddingDetail && <dl className="company-detail-dialog-fields">{Object.entries(biddingDetail).filter(([key]) => key !== "id").map(([key, value]) => <div key={key}><dt>{{ date: "发布日期", name: "项目名称", buyer: "采购单位", amount: "项目金额", status: "项目状态" }[key] ?? key}</dt><dd>{value}</dd></div>)}</dl>}</DialogContent></Dialog>
      <Dialog open={Boolean(patentDetail)} onOpenChange={(open) => !open && setPatentDetail(null)}><DialogContent><DialogHeader><DialogTitle>专利详情</DialogTitle><DialogDescription>知识产权登记信息</DialogDescription></DialogHeader>{patentDetail && <dl className="company-detail-dialog-fields">{Object.entries(patentDetail).filter(([key]) => key !== "id").map(([key, value]) => <div key={key}><dt>{{ name: "专利名称", type: "专利类型", number: "申请 / 专利号", status: "法律状态", date: "授权日期" }[key] ?? key}</dt><dd>{value}</dd></div>)}</dl>}</DialogContent></Dialog>
      <Dialog open={Boolean(policyDiagnosis)} onOpenChange={(open) => !open && setPolicyDiagnosis(null)}><DialogContent><DialogHeader><DialogTitle>政策匹配度诊断详情</DialogTitle><DialogDescription>结合企业行业、经营规模、研发能力与申报地区形成匹配结果</DialogDescription></DialogHeader>{policyDiagnosis && <div className="company-policy-diagnosis"><strong>{policyDiagnosis.name}</strong><div className="company-policy-score">{policyDiagnosis.fit}<small>匹配度</small></div><ul><li><span>行业方向</span><Badge variant="secondary">匹配</Badge></li><li><span>企业规模</span><Badge variant="secondary">符合</Badge></li><li><span>研发能力</span><Badge variant="secondary">符合</Badge></li><li><span>申报区域</span><Badge variant="secondary">{localCity}</Badge></li></ul><p>建议优先核验申报时限、材料清单和年度资金安排。</p></div>}</DialogContent></Dialog>
      <Dialog open={supplyExpanded} onOpenChange={setSupplyExpanded}><DialogContent className="company-supply-fullscreen"><DialogHeader><DialogTitle>供应链关系全景</DialogTitle><DialogDescription>{company.name} · 上下游节点及产品服务</DialogDescription></DialogHeader><div className="company-supply-grid"><div className="company-supply-center"><Building2 /><strong>{company.shortName ?? company.name}</strong><small>{company.industry} · 企业主体</small></div><div className="company-supply-list">{suppliers.map((node) => <article key={node.id} data-direction={node.direction}><span>{node.direction}</span><strong>{node.name}</strong><small>{node.region} · {node.product}</small></article>)}</div></div><DataTable columns={[{ key: "direction", header: "链路方向" }, { key: "name", header: "关联企业" }, { key: "region", header: "地区" }, { key: "product", header: "产品服务" }]} data={suppliers as DetailRow[]} /></DialogContent></Dialog>
    </div>
  );
}
