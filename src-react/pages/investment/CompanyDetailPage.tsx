import { useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Building2, Eye, Maximize2 } from "lucide-react";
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
import { InlineError, NativeSelect, PageHeading, PageSection, SearchField, SectionTabs, StatusValue } from "@/pages/PagePrimitives";
import { CompanySummary } from "./companySummary";
import {
  companyDetailSections,
  companyFinancialTrend,
  companyLicenseRows,
  companyNewsRows,
  companyProfile,
  companySoftwareCopyrightRows,
  defaultBusinessScope,
  patentRows,
  policyApprovals,
  stableHash,
} from "@/lib/companyDetailData";
import {
  bidProvinceOptions,
  bidTypeOptions,
  certificateStatusOptions,
  companyBidRows,
  companyBusinessPhone,
  companyCertificateRows,
  companyChangeRows,
  companyContactDetailRows,
  companyRecruitmentRows,
  companyRegistrationFacts,
  companyShareholderRows,
  companyStreetTown,
  companySupplyGraph,
  companyTrademarkDetailRows,
  companyWebsiteRows,
  contactCarrierOptions,
  contactRegionOptions,
  recruitmentStatusOptions,
  shareholderTypeOptions,
  trademarkCategoryOptions, companyShortProduct,
} from "@/lib/companyDetailContent";
import { DateRange, EmptySection, EquityTree, KeyValues, SectionTitle, SupplyChainGraph } from "./companyDetailSections";
import "./CompanyDetailPage.css";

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

const inRange = (date: string, from: string, to: string) => (!from || date >= from) && (!to || date <= to);

export function CompanyDetailPage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const pageRef = useRef<HTMLDivElement>(null);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [activeTag, setActiveTag] = useState("");
  const [summaryStart, setSummaryStart] = useState(0);
  const [targetCity, setTargetCity] = useState("北京市");
  const [migrationOpen, setMigrationOpen] = useState(false);
  const [policyType, setPolicyType] = useState("");
  const [policyLevel, setPolicyLevel] = useState("");
  const [supplyCompany, setSupplyCompany] = useState("");
  const [supplyPark, setSupplyPark] = useState("");
  const [supplyDirection, setSupplyDirection] = useState("");
  const [supplyZone, setSupplyZone] = useState("");
  const [supplyProduct, setSupplyProduct] = useState("");
  const [supplyExpanded, setSupplyExpanded] = useState(false);
  const [changeFrom, setChangeFrom] = useState("");
  const [changeTo, setChangeTo] = useState("");
  const [changeKeyword, setChangeKeyword] = useState("");
  const [shareholderType, setShareholderType] = useState("");
  const [shareholderKeyword, setShareholderKeyword] = useState("");
  const [recruitStatus, setRecruitStatus] = useState("");
  const [bidProvince, setBidProvince] = useState("");
  const [bidType, setBidType] = useState("");
  const [bidFrom, setBidFrom] = useState("");
  const [bidTo, setBidTo] = useState("");
  const [bidKeyword, setBidKeyword] = useState("");
  const [trademarkCategory, setTrademarkCategory] = useState("");
  const [webFrom, setWebFrom] = useState("");
  const [webTo, setWebTo] = useState("");
  const [certStatus, setCertStatus] = useState("");
  const [certFrom, setCertFrom] = useState("");
  const [certTo, setCertTo] = useState("");
  const [contactRegion, setContactRegion] = useState("");
  const [contactCarrier, setContactCarrier] = useState("");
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
  const supplyNodes = companyRows.filter((item) => String(item.id) !== String(company?.id)).slice(0, 4).map((item, index) => ({ id: String(item.id), name: String(item.name), role: index < 2 ? "上游供应商" : "下游客户", region: String(item.district ?? ""), park: String(item.park ?? ""), product: companyShortProduct(item), zone: companyProfile(item).developmentZone, direction: index < 2 ? "上游" : "下游" }));
  const supplyGraph = company ? companySupplyGraph(company) : null;
  const supplierParks = [...new Set(supplyNodes.map((item) => item.park).filter(Boolean))];
  const supplierZones = [...new Set(supplyNodes.map((item) => item.zone).filter(Boolean))];
  const supplierProducts = [...new Set(supplyNodes.map((item) => item.product))];
  const upstreamCount = supplyNodes.filter((item) => item.direction === "上游").length;
  const downstreamCount = supplyNodes.filter((item) => item.direction === "下游").length;
  const filteredSupply = supplyNodes.filter((item) => (!supplyCompany || item.name === supplyCompany) && (!supplyPark || item.park === supplyPark) && (!supplyDirection || item.direction === supplyDirection) && (!supplyZone || item.zone === supplyZone) && (!supplyProduct || item.product === supplyProduct));
  const enterpriseDetail = company && profile ? { ...company, legalRepresentative: profile.legalRepresentative, products: profile.product, streetTown: companyStreetTown(company), businessPhone: companyBusinessPhone(company), businessScope: company.businessScope ?? defaultBusinessScope(String(company.industry ?? "产业")) } : null;
  const risk = riskData.rows.find((item) => item.name === company?.name);
  const services = serviceData.rows.filter((item) => item.company === company?.name);
  const companyHash = stableHash(String(company?.id ?? ""), "branch");
  const streetPool = ["祖冲之路 1500 号", "金科路 2966 号", "桂平路 333 号", "哈雷路 866 号", "宜山路 900 号", "莘建东路 201 号"];
  const branchRow = company ? { id: `${company.id}-branch-1`, name: `${company.shortName ?? company.name}${company.district ?? "浦东新区"}分公司`, leader: ["周敏", "陈静", "王磊", "李明"][companyHash % 4], address: `${company.city ?? "上海市"}${company.district ?? "浦东新区"}${streetPool[companyHash % streetPool.length]}`, status: "在营" } : null;
  const newsList = company ? companyNewsRows(company) : [];
  const licenseList = company ? companyLicenseRows(company) : [];
  const softwareRows = company ? companySoftwareCopyrightRows(company) : [];
  const financeTrend = company ? companyFinancialTrend(company) : [];
  const financeRows = financeTrend.map((row) => ({ id: row.year, year: `${row.year} 年`, revenue: `${row.revenue} 万元`, tax: `${row.tax} 万元`, research: `${row.research} 万元`, staff: `${row.staff} 人` }));
  const changeRows = company && profile ? companyChangeRows(company, profile) : [];
  const shareholderRows = company && profile ? companyShareholderRows(company, profile) : [];
  const recruitRows = company ? companyRecruitmentRows(company) : [];
  const bidRows = company ? companyBidRows(company) : [];
  const contactRows = company ? companyContactDetailRows(company) : [];
  const websiteRows = company ? companyWebsiteRows(company) : [];
  const certificateRows = company ? companyCertificateRows(company) : [];
  const trademarkDetailRows = company ? companyTrademarkDetailRows(company) : [];
  const registrationFacts = company && profile && enterpriseDetail ? companyRegistrationFacts({ ...company, businessScope: enterpriseDetail.businessScope }, profile) : [];
  const companyPatents = patentRows.map((row, index) => ({ ...row, id: `${company?.id}-pat-${index + 1}`, name: `${company?.industry ?? "产业"}${index ? "设备协同管理系统" : "关键技术应用方法"}`, number: `${row.number}-${String(company?.id ?? "").replace(/[^A-Za-z0-9]/g, "")}` }));
  const filteredChanges = changeRows.filter((row) => inRange(row.date, changeFrom, changeTo) && (!changeKeyword || `${row.item}${row.before}${row.after}`.includes(changeKeyword)));
  const filteredShareholders = shareholderRows.filter((row) => (!shareholderType || row.type === shareholderType) && (!shareholderKeyword || row.name.includes(shareholderKeyword)));
  const filteredRecruit = recruitRows.filter((row) => !recruitStatus || row.status === recruitStatus);
  const filteredBids = bidRows.filter((row) => (!bidProvince || row.province === bidProvince) && (!bidType || row.type === bidType) && inRange(row.date, bidFrom, bidTo) && (!bidKeyword || row.name.includes(bidKeyword)));
  const filteredTrademarks = trademarkDetailRows.filter((row) => !trademarkCategory || row.category === trademarkCategory);
  const filteredWebsites = websiteRows.filter((row) => inRange(row.date, webFrom, webTo));
  const filteredCertificates = certificateRows.filter((row) => (!certStatus || row.status === certStatus) && inRange(row.issued, certFrom, certTo));
  const filteredContacts = contactRows.filter((row) => (!contactRegion || row.region === contactRegion) && (!contactCarrier || row.carrier === contactCarrier));
  // 一级角标 = 二级角标之和（12-01 裁定 D2）：二级角标取该子标签实际渲染的记录条数。
  const tagCounts: Record<string, number> = {
    business: registrationFacts.length ? 1 : 0,
    changes: changeRows.length,
    shareholders: shareholderRows.length,
    investments: 0,
    branches: branchRow ? 1 : 0,
    team: 0,
    news: newsList.length,
    recruitment: recruitRows.length,
    honors: 0,
    bidding: bidRows.length,
    equity: shareholderRows.length,
    funding: 0,
    licenses: licenseList.length,
    "supply-chain": supplyNodes.length,
    received: receivedPolicyRows.length,
    eligible: eligiblePolicies.length,
    competitor: competitorRows.length,
    patents: companyPatents.length,
    trademarks: trademarkDetailRows.length,
    "software-copyright": softwareRows.length,
    "works-copyright": 0,
    websites: websiteRows.length,
    certificates: certificateRows.length,
    standards: 0,
    "financial-data": financeRows.length,
    contacts: contactRows.length,
    "related-links": 0,
    reachable: 0,
  };
  const sections = companyDetailSections.map((section) => {
    const children = section.children.map((tag) => ({ ...tag, count: tagCounts[tag.key] ?? tag.count }));
    return { ...section, children, count: children.reduce((sum, tag) => sum + tag.count, 0) };
  });
  const selectedCategory = sections.find((item) => item.key === activeCategory) ?? null;
  const subtagCount = sections.reduce((total, section) => total + section.children.length, 0);

  function scrollToTag(tagKey: string) {
    setActiveTag(tagKey);
    window.requestAnimationFrame(() => document.getElementById(`cd-${tagKey}`)?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  function selectTag(categoryKey: string, tagKey: string) {
    setActiveCategory(categoryKey);
    window.requestAnimationFrame(() => scrollToTag(tagKey));
  }

  if (!company || !enterpriseDetail || !profile) {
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

  const amountRange = (amount: number, limits: number[]) => {
    const upper = limits.find((limit) => amount < limit);
    if (upper === undefined) return `${limits[limits.length - 1]} 万元以上`;
    const index = limits.indexOf(upper);
    return `${index ? limits[index - 1] : 0}-${upper} 万元`;
  };
  const summaryCards = [
    { key: "eligible", title: "可获批政策", detail: "在当地还可以申请", value: String(eligiblePolicies.length), action: () => selectTag("policy", "eligible") },
    { key: "migration", title: "迁移可获批政策", detail: `迁移至 ${targetCity} 可以申请`, value: String(migrationCount), action: () => setMigrationOpen(true) },
    { key: "finance", title: "财务状况", detail: "营收区间", value: amountRange(profile.revenue ?? 0, [100, 500, 1000, 5000, 10000]), secondary: `纳税 ${amountRange(profile.tax ?? 0, [30, 100, 500, 1000])}`, action: () => selectTag("finance", "financial-data") },
    { key: "supply", title: "供应链上下游", detail: `节点：${supplyNodes.length} 个`, value: `上游：${upstreamCount} · 下游：${downstreamCount}`, action: () => selectTag("supply", "supply-chain") },
  ];
  const visibleSummaryCards = Array.from({ length: 4 }, (_, index) => summaryCards[(summaryStart + index) % summaryCards.length]);

  const policyColumns: DataColumn<DetailRow>[] = [
    { key: "name", header: "项目名称", sortable: true },
    { key: "type", header: "项目类型" },
    { key: "level", header: "级别" },
    { key: "highestAmount", header: "单笔最高资助" },
    { key: "fit", header: "匹配度", sortable: true, cell: (row) => <span className="company-policy-fit"><strong>{row.fit}%</strong><Button variant="ghost" size="icon-sm" aria-label={`查看${row.name}匹配度诊断`} onClick={() => setPolicyDiagnosis(row)}><Eye /></Button></span> },
  ];

  const sectionActions = (key: string) => {
    switch (key) {
      case "changes":
        return <><DateRange from={changeFrom} to={changeTo} onFrom={setChangeFrom} onTo={setChangeTo} fromPlaceholder="变更开始时间" toPlaceholder="变更结束时间" /><SearchField value={changeKeyword} onChange={setChangeKeyword} placeholder="变更项目/内容搜索" /></>;
      case "shareholders":
        return <><NativeSelect label="股东类型" value={shareholderType} onChange={setShareholderType} options={shareholderTypeOptions} /><SearchField value={shareholderKeyword} onChange={setShareholderKeyword} placeholder="股东名称搜索" /></>;
      case "recruitment":
        return <NativeSelect label="状态" value={recruitStatus} onChange={setRecruitStatus} options={recruitmentStatusOptions} placeholder="不限" />;
      case "bidding":
        return <><NativeSelect label="省份地区" value={bidProvince} onChange={setBidProvince} options={bidProvinceOptions} /><NativeSelect label="信息类型" value={bidType} onChange={setBidType} options={bidTypeOptions} /><DateRange from={bidFrom} to={bidTo} onFrom={setBidFrom} onTo={setBidTo} fromPlaceholder="发布开始时间" toPlaceholder="发布结束时间" /><SearchField value={bidKeyword} onChange={setBidKeyword} placeholder="项目名称搜索" /></>;
      case "trademarks":
        return <NativeSelect label="国际分类" value={trademarkCategory} onChange={setTrademarkCategory} options={trademarkCategoryOptions} />;
      case "websites":
        return <DateRange from={webFrom} to={webTo} onFrom={setWebFrom} onTo={setWebTo} fromPlaceholder="登记开始时间" toPlaceholder="登记结束时间" />;
      case "certificates":
        return <><NativeSelect label="证书状态" value={certStatus} onChange={setCertStatus} options={certificateStatusOptions} /><DateRange from={certFrom} to={certTo} onFrom={setCertFrom} onTo={setCertTo} fromPlaceholder="发布开始时间" toPlaceholder="发布结束时间" /></>;
      case "contacts":
        return <><NativeSelect label="地区" value={contactRegion} onChange={setContactRegion} options={contactRegionOptions} /><NativeSelect label="运营商" value={contactCarrier} onChange={setContactCarrier} options={contactCarrierOptions} /></>;
      case "received":
      case "eligible":
        return <><span className="business-result-count">共 {tagCounts[key]} 项 · 当前显示 {key === "eligible" ? filteredEligiblePolicies.length : filteredReceivedPolicies.length} 项</span><NativeSelect label="项目类型" value={policyType} onChange={setPolicyType} options={policyTypes} /><NativeSelect label="级别" value={policyLevel} onChange={setPolicyLevel} options={policyLevels} /></>;
      case "supply-chain":
        return <Button variant="outline" size="sm" onClick={() => setSupplyExpanded(true)}><Maximize2 data-icon="inline-start" />全屏查看</Button>;
      default:
        return null;
    }
  };

  const sectionContent = (key: string, label: string, count: number) => {
    if (count === 0) return <EmptySection label={label} />;
    switch (key) {
      case "business":
        return <KeyValues rows={registrationFacts} />;
      case "changes":
        return <DataTable columns={[{ key: "index", header: "序号" }, { key: "date", header: "变更日期", sortable: true }, { key: "item", header: "变更项目" }, { key: "before", header: "变更前" }, { key: "after", header: "变更后" }]} data={filteredChanges} emptyText="没有符合当前筛选条件的变更记录" />;
      case "shareholders":
        return <DataTable columns={[{ key: "name", header: "股东名称" }, { key: "type", header: "股东类型" }, { key: "share", header: "持股比例", sortable: true }, { key: "subscribed", header: "认缴出资额" }, { key: "paid", header: "实缴出资额" }, { key: "subscribeDate", header: "认缴出资日期" }]} data={filteredShareholders} emptyText="没有符合当前筛选条件的股东" />;
      case "branches":
        return <DataTable columns={[{ key: "name", header: "分支机构" }, { key: "leader", header: "负责人" }, { key: "address", header: "登记地址" }, { key: "status", header: "登记状态", cell: (row) => <StatusValue value={row.status} /> }]} data={branchRow ? [branchRow] : []} />;
      case "news":
        return <DataTable columns={[{ key: "date", header: "发布时间", sortable: true }, { key: "title", header: "新闻标题" }, { key: "channel", header: "信息来源" }, { key: "sentiment", header: "舆情倾向", cell: (row) => <StatusValue value={row.sentiment} /> }]} data={newsList as DetailRow[]} />;
      case "recruitment":
        return <DataTable columns={[{ key: "index", header: "序号" }, { key: "date", header: "发布日期", sortable: true }, { key: "position", header: "招聘岗位" }, { key: "salary", header: "月薪" }, { key: "education", header: "学历" }, { key: "experience", header: "经验" }, { key: "location", header: "办公地点" }, { key: "status", header: "详情", cell: (row) => <StatusValue value={row.status} /> }]} data={filteredRecruit} emptyText="没有符合当前筛选条件的招聘动态" />;
      case "bidding":
        return <DataTable columns={[{ key: "index", header: "序号" }, { key: "name", header: "项目名称", cell: (row) => <button className="business-link" onClick={() => setBiddingDetail(row)}>{row.name}</button> }, { key: "province", header: "省份地区" }, { key: "date", header: "发布日期", sortable: true }, { key: "type", header: "招标类型" }, { key: "buyer", header: "招采方" }, { key: "winner", header: "中标方" }, { key: "amount", header: "涉及金额" }]} data={filteredBids} openRowDetails={false} emptyText="没有符合当前筛选条件的招投标记录" />;
      case "equity":
        return <EquityTree companyName={String(company.name)} shareholders={shareholderRows} />;
      case "licenses":
        return <DataTable columns={[{ key: "name", header: "许可 / 资质名称" }, { key: "number", header: "证书编号" }, { key: "authority", header: "发证机关" }, { key: "issued", header: "发证日期" }, { key: "validUntil", header: "有效期至" }]} data={licenseList as DetailRow[]} />;
      case "supply-chain":
        return (
          <div className="company-supply-workspace">
            <div className="business-toolbar">
              <NativeSelect label="节点企业" value={supplyCompany} onChange={setSupplyCompany} options={supplyNodes.map((item) => item.name)} />
              <NativeSelect label="所属园区" value={supplyPark} onChange={setSupplyPark} options={supplierParks} />
              <NativeSelect label="上下游企业" value={supplyDirection} onChange={setSupplyDirection} options={["上游", "下游"]} />
              <NativeSelect label="示范园区" value={supplyZone} onChange={setSupplyZone} options={supplierZones} />
            </div>
            <div className="company-supply-tags">{supplierProducts.map((product) => <Button key={product} size="sm" variant={supplyProduct === product ? "secondary" : "outline"} onClick={() => setSupplyProduct(supplyProduct === product ? "" : product)}>{product}</Button>)}</div>
            {supplyGraph && <SupplyChainGraph product={supplyGraph.product} companyLabel={String(company.shortName ?? company.name)} upstream={supplyGraph.upstream} downstream={supplyGraph.downstream} />}
            <DataTable columns={[{ key: "direction", header: "链路方向" }, { key: "name", header: "关联企业" }, { key: "region", header: "地区" }, { key: "park", header: "所属园区" }, { key: "product", header: "产品服务" }]} data={filteredSupply as DetailRow[]} openRowDetails={false} emptyText="没有符合当前筛选条件的供应链节点" />
          </div>
        );
      case "received":
        return <DataTable columns={[{ key: "name", header: "项目名称", sortable: true }, { key: "type", header: "项目类型" }, { key: "amount", header: "获批金额", sortable: true }, { key: "year", header: "获批年度" }, { key: "level", header: "级别" }]} data={filteredReceivedPolicies} emptyText="没有符合当前筛选条件的政策" />;
      case "eligible":
        return <DataTable columns={policyColumns} data={filteredEligiblePolicies} emptyText="没有符合当前筛选条件的政策" />;
      case "competitor":
        return <DataTable columns={[{ key: "industry", header: "产业方向" }, { key: "name", header: "政策项目" }, { key: "amount", header: "单笔最高资助" }, { key: "beneficiary", header: "参考企业" }, { key: "match", header: "关联说明" }]} data={competitorRows} />;
      case "patents":
        return <DataTable columns={[{ key: "name", header: "专利名称", cell: (row) => <button className="business-link" onClick={() => setPatentDetail(row)}>{row.name}</button> }, { key: "type", header: "专利类型" }, { key: "number", header: "申请 / 专利号" }, { key: "status", header: "法律状态", cell: (row) => <StatusValue value={row.status} /> }, { key: "date", header: "授权日期", sortable: true }]} data={companyPatents as DetailRow[]} openRowDetails={false} />;
      case "trademarks":
        return <DataTable columns={[{ key: "name", header: "商标名称" }, { key: "status", header: "商标状态" }, { key: "number", header: "申请注册号" }, { key: "date", header: "申请日期", sortable: true }, { key: "category", header: "国际分类" }]} data={filteredTrademarks} emptyText="没有符合当前筛选条件的商标" />;
      case "software-copyright":
        return <DataTable columns={[{ key: "name", header: "软件名称" }, { key: "number", header: "登记号" }, { key: "date", header: "登记日期", sortable: true }]} data={softwareRows as DetailRow[]} />;
      case "websites":
        return <DataTable columns={[{ key: "name", header: "网站名称" }, { key: "url", header: "网址" }, { key: "nature", header: "性质" }, { key: "number", header: "备案号" }, { key: "date", header: "登记时间", sortable: true }]} data={filteredWebsites} emptyText="没有符合当前筛选条件的备案网站" />;
      case "certificates":
        return <DataTable columns={[{ key: "name", header: "证书名称" }, { key: "number", header: "证书编号" }, { key: "status", header: "证书状态", cell: (row) => <StatusValue value={row.status} /> }, { key: "issued", header: "发布日期", sortable: true }, { key: "authority", header: "发证机关" }]} data={filteredCertificates} emptyText="没有符合当前筛选条件的资质证书" />;
      case "financial-data":
        return <div className="company-finance-content"><div className="company-finance-chart"><ResponsiveContainer width="100%" height="100%"><LineChart data={financeTrend} margin={{ top: 12, right: 20, left: 0, bottom: 0 }}><CartesianGrid strokeDasharray="3 5" vertical={false} stroke="var(--border)" /><XAxis dataKey="year" tickLine={false} axisLine={false} /><YAxis yAxisId="amount" tickLine={false} axisLine={false} /><YAxis yAxisId="tax" orientation="right" tickLine={false} axisLine={false} /><Tooltip /><Legend /><Line yAxisId="amount" type="monotone" dataKey="revenue" name="营收（万元）" stroke="#18529A" strokeWidth={2.4} dot={{ r: 3 }} /><Line yAxisId="tax" type="monotone" dataKey="tax" name="纳税（万元）" stroke="#C69A47" strokeWidth={2.4} dot={{ r: 3 }} /><Line yAxisId="amount" type="monotone" dataKey="research" name="研发费用（万元）" stroke="#7D9E8A" strokeWidth={2} dot={{ r: 3 }} /></LineChart></ResponsiveContainer></div><DataTable columns={[{ key: "year", header: "年度" }, { key: "revenue", header: "营业收入" }, { key: "tax", header: "纳税金额" }, { key: "research", header: "研发费用" }, { key: "staff", header: "研发人员" }]} data={financeRows} /></div>;
      case "contacts":
        return <DataTable columns={[{ key: "phone", header: "联系方式" }, { key: "name", header: "联系人" }, { key: "keyPerson", header: "关键人", cell: (row) => row.keyPerson ? <span className="cd-contact-key">{row.keyPerson}</span> : null }, { key: "region", header: "地区" }, { key: "carrier", header: "运营商" }, { key: "position", header: "职位" }, { key: "channel", header: "来源" }]} data={filteredContacts} emptyText="没有符合当前筛选条件的联系方式" />;
      default:
        return <EmptySection label={label} />;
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
        <div className="company-category-bar">
          <SectionTabs items={sections.map((section) => ({ key: section.key, label: section.label, count: section.count }))} value={activeCategory ?? ""} onChange={(key) => selectTag(key, sections.find((item) => item.key === key)?.children[0].key ?? "")} />
          {selectedCategory && <Button variant="outline" size="sm" onClick={() => { setActiveCategory(null); setActiveTag(""); }}>全量标签</Button>}
        </div>
        {!selectedCategory ? (
          <>
            <div className="cd-matrix-bar"><span>{sections.length} 大类 · {subtagCount} 个子标签，点击标签查看对应档案内容</span></div>
            <div className="cd-inline-matrix">
              {sections.map((section) => (
                <section key={section.key}>
                  <header><strong>{section.label}</strong><Badge variant={section.count === 0 ? "outline" : "secondary"}>{section.count}</Badge></header>
                  {section.children.map((tag) => (
                    <button key={tag.key} type="button" data-empty={tag.count === 0} onClick={() => selectTag(section.key, tag.key)}>{tag.label}<span>{tag.count}</span></button>
                  ))}
                </section>
              ))}
            </div>
          </>
        ) : (
          <>
            <div className="cd-anchor-row" aria-label={`${selectedCategory.label}二级标签`}>
              {selectedCategory.children.map((tag) => (
                <button type="button" key={tag.key} className={activeTag === tag.key ? "is-active" : ""} data-empty={tag.count === 0} onClick={() => scrollToTag(tag.key)}>{tag.label}<Badge variant={tag.count === 0 ? "outline" : "secondary"}>{tag.count}</Badge></button>
              ))}
            </div>
            <div className="company-detail-content">
              {selectedCategory.children.map((tag) => (
                <section className="cd-section" id={`cd-${tag.key}`} key={tag.key}>
                  <SectionTitle label={tag.label} count={tag.count} actions={sectionActions(tag.key)} />
                  {sectionContent(tag.key, tag.label, tag.count)}
                </section>
              ))}
            </div>
          </>
        )}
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
      <Dialog open={Boolean(biddingDetail)} onOpenChange={(open) => !open && setBiddingDetail(null)}><DialogContent><DialogHeader><DialogTitle>招投标项目详情</DialogTitle><DialogDescription>项目采购与中标信息</DialogDescription></DialogHeader>{biddingDetail && <dl className="company-detail-dialog-fields">{Object.entries(biddingDetail).filter(([key]) => !["id", "index"].includes(key)).map(([key, value]) => <div key={key}><dt>{{ date: "发布日期", name: "项目名称", buyer: "招采方", amount: "涉及金额", status: "项目状态", province: "省份地区", type: "招标类型", winner: "中标方", related: "其他相关企业" }[key] ?? key}</dt><dd>{value}</dd></div>)}</dl>}</DialogContent></Dialog>
      <Dialog open={Boolean(patentDetail)} onOpenChange={(open) => !open && setPatentDetail(null)}><DialogContent><DialogHeader><DialogTitle>专利详情</DialogTitle><DialogDescription>知识产权登记信息</DialogDescription></DialogHeader>{patentDetail && <dl className="company-detail-dialog-fields">{Object.entries(patentDetail).filter(([key]) => key !== "id").map(([key, value]) => <div key={key}><dt>{{ name: "专利名称", type: "专利类型", number: "申请 / 专利号", status: "法律状态", date: "授权日期" }[key] ?? key}</dt><dd>{value}</dd></div>)}</dl>}</DialogContent></Dialog>
      <Dialog open={Boolean(policyDiagnosis)} onOpenChange={(open) => !open && setPolicyDiagnosis(null)}><DialogContent><DialogHeader><DialogTitle>政策匹配度诊断详情</DialogTitle><DialogDescription>结合企业行业、经营规模、研发能力与申报地区形成匹配结果</DialogDescription></DialogHeader>{policyDiagnosis && <div className="company-policy-diagnosis"><strong>{policyDiagnosis.name}</strong><div className="company-policy-score">{policyDiagnosis.fit}<small>匹配度</small></div><ul><li><span>行业方向</span><Badge variant="secondary">匹配</Badge></li><li><span>企业规模</span><Badge variant="secondary">符合</Badge></li><li><span>研发能力</span><Badge variant="secondary">符合</Badge></li><li><span>申报区域</span><Badge variant="secondary">{localCity}</Badge></li></ul><p>建议优先核验申报时限、材料清单和年度资金安排。</p></div>}</DialogContent></Dialog>
      <Dialog open={supplyExpanded} onOpenChange={setSupplyExpanded}><DialogContent className="company-supply-fullscreen"><DialogHeader><DialogTitle>供应链关系全景</DialogTitle><DialogDescription>{company.name} · 上下游节点及产品服务</DialogDescription></DialogHeader>{supplyGraph && <SupplyChainGraph product={supplyGraph.product} companyLabel={String(company.shortName ?? company.name)} upstream={supplyGraph.upstream} downstream={supplyGraph.downstream} />}<DataTable columns={[{ key: "direction", header: "链路方向" }, { key: "name", header: "关联企业" }, { key: "region", header: "地区" }, { key: "park", header: "所属园区" }, { key: "product", header: "产品服务" }]} data={filteredSupply as DetailRow[]} /></DialogContent></Dialog>
    </div>
  );
}