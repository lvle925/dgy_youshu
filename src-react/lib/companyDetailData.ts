export type DetailSection = {
  key: string;
  label: string;
  count: number;
  children: Array<{ key: string; label: string; count: number }>;
};

/** 稳定哈希：同一组输入始终得到同一结果，用于生成可复现的按企业区分的演示数据。 */
export function stableHash(...parts: string[]) {
  let hash = Array.from(parts.join("|")).reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) >>> 0, 0);
  // 末位雪崩：连续 ID（C10001…）只在最后一个字符不同，直接用多项式值会得到相邻的键，排序后分布失效。
  hash ^= hash >>> 16;
  hash = Math.imul(hash, 0x7feb352d) >>> 0;
  hash ^= hash >>> 15;
  hash = Math.imul(hash, 0x846ca68b) >>> 0;
  hash ^= hash >>> 16;
  return hash >>> 0;
}

/** 工商经营范围的标准兜底文案：按行业生成足够长的多项目文本，使“展开/收起”折叠真实生效。 */
export function defaultBusinessScope(industry: string) {
  const field = industry && industry !== "产业" ? industry : "产业技术";
  return `从事${field}领域内的技术开发、技术咨询、技术服务、技术转让；${field}相关产品的研发、生产、销售及售后服务；信息系统集成服务；数据处理服务；会议及展览服务；企业管理咨询；货物进出口；技术进出口；供应链管理服务。（依法须经批准的项目，经相关部门批准后方可开展经营活动）`;
}

export const companyDetailSections: DetailSection[] = [
  {
    key: "basic",
    label: "基本信息",
    count: 7,
    children: [
      { key: "business", label: "工商信息", count: 1 },
      { key: "changes", label: "工商变更", count: 5 },
      { key: "shareholders", label: "股东信息", count: 2 },
      { key: "investments", label: "对外投资", count: 0 },
      { key: "branches", label: "分支机构", count: 1 },
      { key: "team", label: "团队成员", count: 0 },
    ],
  },
  {
    key: "development",
    label: "发展情况",
    count: 28,
    children: [
      { key: "news", label: "新闻舆情", count: 3 },
      { key: "recruitment", label: "招聘动态", count: 0 },
      { key: "honors", label: "荣誉榜单", count: 0 },
      { key: "bidding", label: "招投标", count: 26 },
      { key: "equity", label: "股权图谱", count: 1 },
      { key: "funding", label: "融资信息", count: 0 },
      { key: "licenses", label: "行政许可", count: 2 },
    ],
  },
  {
    key: "supply",
    label: "供应链",
    count: 4,
    children: [{ key: "supply-chain", label: "供应链", count: 4 }],
  },
  {
    key: "policy",
    label: "政策补贴",
    count: 46,
    children: [
      { key: "received", label: "已获补贴", count: 8 },
      { key: "eligible", label: "可申请补贴", count: 46 },
      { key: "competitor", label: "竞品政策", count: 5 },
    ],
  },
  {
    key: "research",
    label: "研发能力",
    count: 14,
    children: [
      { key: "patents", label: "专利信息", count: 2 },
      { key: "trademarks", label: "商标信息", count: 1 },
      { key: "software-copyright", label: "软件著作权", count: 11 },
      { key: "works-copyright", label: "作品著作权", count: 0 },
      { key: "websites", label: "备案网站", count: 0 },
      { key: "certificates", label: "资质证书", count: 0 },
      { key: "standards", label: "标准信息", count: 0 },
    ],
  },
  {
    key: "risk",
    label: "经营风险",
    count: 0,
    children: [
      { key: "abnormal", label: "经营异常", count: 0 },
      { key: "penalties", label: "行政处罚", count: 0 },
      { key: "tax-arrears", label: "欠税信息", count: 0 },
      { key: "tax-status", label: "纳税非正常户", count: 0 },
      { key: "tax-violations", label: "税收违法", count: 0 },
      { key: "serious-violations", label: "严重违法", count: 0 },
      { key: "deregistration", label: "简易注销", count: 0 },
      { key: "liquidation", label: "清算信息", count: 0 },
      { key: "equity-pledge", label: "股权出质", count: 0 },
      { key: "mortgage", label: "动产抵押", count: 0 },
    ],
  },
  {
    key: "litigation",
    label: "司法诉讼",
    count: 0,
    children: [
      { key: "judgments", label: "裁判文书", count: 0 },
      { key: "court-notices", label: "法院公告", count: 0 },
      { key: "hearings", label: "开庭公告", count: 0 },
      { key: "filings", label: "立案信息", count: 0 },
      { key: "auctions", label: "司法拍卖", count: 0 },
      { key: "enforcement-closed", label: "终本案件", count: 0 },
      { key: "enforced", label: "被执行人", count: 0 },
      { key: "dishonest", label: "失信被执行人", count: 0 },
    ],
  },
  {
    key: "finance",
    label: "财务数据",
    count: 3,
    children: [{ key: "financial-data", label: "财务数据", count: 3 }],
  },
  {
    key: "outreach",
    label: "营销触达",
    count: 1,
    children: [
      { key: "contacts", label: "联系方式", count: 1 },
      { key: "related-links", label: "关联链路", count: 0 },
      { key: "reachable", label: "可触达资源", count: 0 },
    ],
  },
];

export const companyChanges = [
  { id: "chg-1", date: "2025-11-08", item: "注册资本变更", before: "800 万元", after: "1,200 万元", source: "企业登记信息" },
  { id: "chg-2", date: "2024-06-12", item: "经营范围变更", before: "技术开发、技术咨询", after: "技术服务、技术开发、成果转让", source: "企业登记信息" },
  { id: "chg-3", date: "2023-09-20", item: "法定代表人变更", before: "周明", after: "林知远", source: "企业登记信息" },
  { id: "chg-4", date: "2022-03-15", item: "住所变更", before: "上海市徐汇区宜山路 900 号", after: "上海市浦东新区张江路 665 号", source: "企业登记信息" },
  { id: "chg-5", date: "2021-01-19", item: "企业名称变更", before: "上海榕萌信息技术有限公司", after: "上海榕萌科技发展有限公司", source: "企业登记信息" },
];

export const shareholders = [
  { id: "sh-1", name: "林知远", type: "自然人股东", share: "68%", contribution: "816 万元" },
  { id: "sh-2", name: "上海澄远创业投资合伙企业（有限合伙）", type: "企业法人", share: "32%", contribution: "384 万元" },
];

const newsTopics = [
  "智能制造产线完成阶段性升级",
  "与高校联合实验室开展技术交流",
  "新一代核心产品进入试点应用",
  "入选市级重点产业发展名录",
  "完成年度研发投入加计扣除申报",
  "产业链上下游协作项目签约落地",
  "获评区级企业技术中心",
  "参与制定行业团体标准",
];
const newsChannels = ["产业观察", "园区动态", "企业资讯", "政务公开"];

/** 按企业生成 3 条新闻舆情：标题、来源与日期随企业变化，日期按时间倒序。 */
export function companyNewsRows(company: CompanyRecord) {
  const base = stableHash(String(company.id), "news");
  const shortName = String(company.shortName ?? company.name ?? "企业");
  const startMonth = 7 + (base % 6);
  return Array.from({ length: 3 }, (_, index) => ({
    id: `${company.id}-news-${index + 1}`,
    date: `2026-${String(startMonth - index * 3).padStart(2, "0")}-${String(2 + ((base + index * 7) % 26)).padStart(2, "0")}`,
    title: `${shortName}${newsTopics[(base + index) % newsTopics.length]}`,
    channel: newsChannels[(base + index) % newsChannels.length],
    sentiment: "正面",
  }));
}

export const biddingRows = [
  { id: "bid-1", date: "2026-10-21", name: "智能制造产线视觉检测系统采购项目", buyer: "上海临港产业发展有限公司", amount: "860 万元", status: "中标" },
  { id: "bid-2", date: "2026-09-12", name: "工业互联网平台升级服务项目", buyer: "上海市工业技术学校", amount: "420 万元", status: "中标" },
  { id: "bid-3", date: "2026-07-28", name: "园区数字化设备运行监测项目", buyer: "上海张江高科技园区开发股份有限公司", amount: "215 万元", status: "已完成" },
];

const procurementBuyers = [
  "上海临港产业发展有限公司",
  "上海市工业技术学校",
  "上海张江高科技园区开发股份有限公司",
  "上海市智能制造推进中心",
  "上海科创产业发展集团有限公司",
  "上海临港经济发展集团有限公司",
  "上海市大数据中心",
  "上海技术交易所",
];

const procurementScopes = [
  "技术服务", "设备采购", "研发平台建设", "系统升级改造",
  "运营维护服务", "检测能力建设", "数字化改造", "技术咨询服务",
];

const procurementStatuses = ["中标", "已完成", "公示中", "招标中"];

export function companyBiddingRecords(companyId: string | number, industry: string) {
  return Array.from({ length: 26 }, (_, index) => {
    const year = 2026 - Math.floor(index / 8);
    const month = 1 + (index * 5) % 12;
    const day = 3 + (index * 7) % 25;
    const date = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const amount = 86 + ((index * 137) % 920);
    return {
      id: `${companyId}-bid-${index + 1}`,
      date,
      name: `${industry}${procurementScopes[index % procurementScopes.length]}项目（${year}年第${String(index + 1).padStart(2, "0")}批）`,
      buyer: procurementBuyers[index % procurementBuyers.length],
      amount: `${amount} 万元`,
      status: procurementStatuses[index % procurementStatuses.length],
    };
  });
}

const industryLicenses: Record<string, [string, string]> = {
  生物医药: ["药品生产许可证", "上海市药品监督管理局"],
  生命健康: ["医疗器械经营许可证", "上海市药品监督管理局"],
  集成电路: ["集成电路设计企业认定证书", "上海市经济和信息化委员会"],
  人工智能: ["信息系统安全等级保护备案证明", "上海市公安局网络安全保卫总队"],
  软件信息: ["软件企业评估证书", "上海市经济和信息化委员会"],
  数字经济: ["数据安全管理能力认证证书", "上海市经济和信息化委员会"],
  高端装备: ["特种设备制造许可证", "上海市市场监督管理局"],
  智能制造: ["智能制造能力成熟度评估证书", "上海市经济和信息化委员会"],
  新能源: ["排污许可证", "上海市生态环境局"],
  新材料: ["安全生产许可证", "上海市应急管理局"],
};
const generalLicenses: Array<[string, string]> = [
  ["质量管理体系认证", "上海质量认证中心"],
  ["进出口货物收发货人备案", "上海海关"],
  ["检验检测机构资质认定", "上海市市场监督管理局"],
  ["信息安全管理体系认证", "上海质量认证中心"],
  ["环境管理体系认证", "上海质量认证中心"],
  ["职业健康安全管理体系认证", "上海质量认证中心"],
];

/** 按企业生成 2 条行政许可：首条与行业对应，第二条、证书编号与有效期随企业变化。 */
export function companyLicenseRows(company: CompanyRecord) {
  const base = stableHash(String(company.id), "license");
  const industry = String(company.industry ?? "产业");
  const [firstName, firstAuthority] = industryLicenses[industry] ?? ["经营场所备案证明", "上海市市场监督管理局"];
  const [secondName, secondAuthority] = generalLicenses[base % generalLicenses.length];
  return [firstName, secondName].map((name, index) => {
    const key = stableHash(String(company.id), name);
    const issuedYear = 2023 + (key % 3);
    const month = String(1 + (key % 9)).padStart(2, "0");
    const day = String(10 + (key % 18)).padStart(2, "0");
    const serial = String(100000 + (key % 899999));
    return {
      id: `${company.id}-lic-${index + 1}`,
      name,
      number: index === 0 ? `沪证字第${serial}号` : `3101${serial.slice(0, 4)}-${serial.slice(-4)}`,
      authority: index === 0 ? firstAuthority : secondAuthority,
      issued: `${issuedYear}-${month}-${day}`,
      validUntil: `${issuedYear + 5}-${month}-${day}`,
    };
  });
}

export const patentRows = [
  { id: "pat-1", name: "一种面向复杂工况的视觉识别方法及系统", type: "发明专利", number: "CN202410381926.2", status: "授权", date: "2025-08-19" },
  { id: "pat-2", name: "工业设备边缘协同诊断装置", type: "实用新型", number: "CN202420093615.8", status: "授权", date: "2024-11-06" },
];

export const trademarkRows = [
  { id: "tm-1", name: "榕萌智造", number: "第 78124015 号", category: "第 9 类", status: "注册公告", date: "2025-05-21" },
];

const softwareTopics = [
  "设备运行监测平台", "智能质检数据分析系统", "产业协同管理平台", "算法模型管理软件",
  "生产计划排程系统", "供应链协同管理软件", "服务工单管理系统", "能耗分析与优化平台",
  "数据可视化分析系统", "移动端巡检应用软件", "研发项目管理系统",
];

/** 按企业生成 11 条软件著作权：名称带行业前缀且按企业错位取题，避免所有企业完全一致。 */
export function companySoftwareCopyrightRows(company: CompanyRecord) {
  const base = stableHash(String(company.id), "software");
  const industry = String(company.industry ?? "产业");
  return Array.from({ length: 11 }, (_, index) => ({
    id: `${company.id}-soft-${index + 1}`,
    name: `${industry}${softwareTopics[(base + index) % softwareTopics.length]} V${Math.floor(index / 4) + 1}.0`,
    number: `2026SR${String(118204 + ((base * 173 + index * 137) % 880000)).padStart(6, "0")}`,
    date: `202${5 - Math.floor(index / 4)}-${String((index % 9) + 1).padStart(2, "0")}-18`,
  }));
}

export const financialRows = [
  { id: "fin-2023", year: "2023 年", revenue: "286 万元", tax: "8.6 万元", research: "24 万元", staff: "18 人" },
  { id: "fin-2024", year: "2024 年", revenue: "362 万元", tax: "12.4 万元", research: "39 万元", staff: "26 人" },
  { id: "fin-2025", year: "2025 年", revenue: "486 万元", tax: "21.8 万元", research: "62 万元", staff: "34 人" },
];

export const financialTrend = [
  { year: "2023", revenue: 286, tax: 8.6, research: 24 },
  { year: "2024", revenue: 362, tax: 12.4, research: 39 },
  { year: "2025", revenue: 486, tax: 21.8, research: 62 },
];

export const contactRows = [
  { id: "contact-1", name: "林知远", position: "总经理", phone: "138****2086", channel: "企业公开信息", updated: "2026-10-16" },
  { id: "contact-2", name: "周敏", position: "招商主管", phone: "021-****-6912", channel: "园区服务记录", updated: "2026-09-08" },
];

export const supplyNodes = [
  { id: "node-center", name: "榕萌科技", role: "企业主体", region: "浦东新区", product: "工业视觉检测设备", direction: "主体" },
  { id: "node-up-1", name: "上海衡准传感技术有限公司", role: "上游供应商", region: "闵行区", product: "精密传感器", direction: "上游" },
  { id: "node-up-2", name: "苏州朗澈光电有限公司", role: "上游供应商", region: "苏州市", product: "工业镜头模组", direction: "上游" },
  { id: "node-down-1", name: "上海临港智能装备有限公司", role: "下游客户", region: "临港新片区", product: "智能装备集成", direction: "下游" },
  { id: "node-down-2", name: "杭州启元制造科技有限公司", role: "下游客户", region: "杭州市", product: "产线视觉检测", direction: "下游" },
];

export const contactCities = ["上海市", "北京市", "江苏省", "浙江省", "安徽省"];


export type CompanyRecord = Record<string, any> & { id: string | number };

export function companyContactRecords(company: CompanyRecord) {
  const companyId = String(company.id);
  const companyName = String(company.name ?? "");
  return [
    {
      ...contactRows[0],
      id: `${companyId}-contact-1`,
      name: String(company.contact ?? company.legalRepresentative ?? contactRows[0].name),
      position: "企业联系人",
      phone: String(company.phone ?? contactRows[0].phone),
      channel: "企业档案",
    },
    {
      ...contactRows[1],
      id: `${companyId}-contact-2`,
      name: company.shortName ? `${company.shortName}服务专员` : `${companyName.slice(0, 2)}服务专员`,
    },
  ];
}

/** 按企业档案生成稳定的补充画像，并优先采用档案中已有的字段。 */
export function companyProfile(company: CompanyRecord) {
  const index = Array.from(String(company.id)).reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const staff = Math.max(0, Number(company.socialSecurity) || 0);
  const revenue = Number(company.revenue ?? Math.max(60, staff * 16));
  const researchRatio = Number(company.researchRatio ?? [3.5, 5.2, 7.8, 10.5][index % 4]);
  const researchExpense = Number(company.researchExpense ?? Math.round(revenue * researchRatio / 100));
  const researchStaff = Number(company.researchStaff ?? Math.max(1, Math.round(staff * [0.12, 0.2, 0.3][index % 3])));
  const industry = String(company.industry ?? "产业服务");
  const strategicIndustry = String(company.strategicIndustry ?? ({ "软件信息": "新一代信息技术", "数字经济": "新一代信息技术", "人工智能": "新一代信息技术", "集成电路": "新一代信息技术", "高端装备": "高端装备制造", "智能制造": "高端装备制造", "生物医药": "生物产业", "生命健康": "生物产业", "新能源": "新能源汽车", "新材料": "新材料" } as Record<string, string>)[industry] ?? "节能环保");
  const park = String(company.park ?? "");
  const developmentZone = String(company.developmentZone ?? (park.includes("张江") ? "张江高科技园区" : park.includes("临港") ? "临港新片区" : park.includes("漕河泾") ? "漕河泾开发区" : park.includes("虹桥") ? "虹桥商务区" : ""));
  const projectDemand = String(company.projectDemand ?? ["厂房空间", "研发办公", "产业合作", "融资服务", "人才招聘"][index % 5]);
  const projectClue = String(company.projectClue ?? ["计划扩产", "拟迁入", "新增投资", "项目落地"][index % 4]);
  const legalRepresentative = String(company.legalRepresentative ?? company.contact ?? ["林知远", "周敏", "陈静", "李明"][index % 4]);
  const product = String(company.products ?? `${industry}相关产品与技术服务，涵盖${["系统集成", "软件平台", "运维保障", "技术咨询"][index % 4]}、${["方案设计", "设备供应", "数据服务", "培训支持"][index % 4]}及配套解决方案`);
  const tax = Number(company.taxAmount ?? Math.round(revenue * 0.045 * 10) / 10);
  return { revenue, researchRatio, researchExpense, researchStaff, researchStaffRatio: staff ? researchStaff / staff * 100 : 0, strategicIndustry, developmentZone, projectDemand, projectClue, legalRepresentative, product, tax, supplyChain: String(company.supplyChain ?? industry), address: String(company.address ?? ""), businessAddress: String(company.businessAddress ?? company.address ?? "") };
}

export function companyFinancialTrend(company: CompanyRecord) {
  const profile = companyProfile(company);
  return [0.6, 0.8, 1].map((factor, index) => ({ year: String(2023 + index), revenue: Math.round(profile.revenue * factor), tax: Math.round(profile.tax * factor * 10) / 10, research: Math.round(profile.researchExpense * factor), staff: Math.max(1, Math.round(profile.researchStaff * factor)) }));
}

export type CultivationKind = "high-tech" | "tech-sme" | "innovative-sme" | "specialized" | "above-scale";

/**
 * 企业培育候选判定（12-01 裁定 D3）：已持有对应资质的企业不在列，
 * 按规模、研发投入、知识产权与成长信号等培育特征筛选候选企业。
 */
export function cultivationSignals(row: CompanyRecord): Record<CultivationKind, boolean> {
  const tags = Array.isArray(row.tags) ? row.tags.map(String) : typeof row.tags === "string" ? row.tags.split(/[|、,，]/).map((tag) => tag.trim()).filter(Boolean) : [];
  const holds = (...names: string[]) => tags.some((tag) => names.some((name) => tag.includes(name)));
  const scale = String(row.scale ?? "");
  const smallOrMedium = ["微型", "小型", "中型"].includes(scale);
  const microOrSmall = ["微型", "小型"].includes(scale);
  const profile = companyProfile(row);
  const patents = Number(row.patents ?? 0);
  const hasIpSignal = patents > 0 || profile.researchStaffRatio >= 10;
  const hasRdSignal = profile.researchRatio >= 3;
  const growing = String(row.growth ?? "").includes("新增");
  return {
    "high-tech": !holds("高新技术企业") && hasRdSignal && hasIpSignal && profile.researchExpense >= 20,
    "tech-sme": !holds("科技型中小企业") && microOrSmall && (patents > 0 || hasRdSignal),
    "innovative-sme": !holds("创新型") && smallOrMedium && (hasIpSignal || hasRdSignal || growing),
    "specialized": !holds("专精特新") && smallOrMedium && Number(row.score ?? 0) >= 80 && (hasIpSignal || hasRdSignal),
    "above-scale": !holds("规上") && profile.revenue >= 500 && profile.revenue < 2000 && Number(row.socialSecurity ?? 0) >= 20,
  };
}


/** 按政策与企业联合哈希稳定抽取获批企业：数量与金额都随「政策 × 企业」变化，避免所有企业得到同一组结果。 */
export function policyApprovals(policy: CompanyRecord, companies: CompanyRecord[]) {
  const count = Math.max(0, Number(policy.companies) || 0);
  if (!count || !companies.length) return [];
  const policyId = String(policy.id);
  const cap = Math.min(count, companies.length);
  const size = Math.min(cap, 4 + (stableHash(policyId, "size") % Math.min(12, Math.max(1, cap - 3))));
  return companies
    .map((company) => ({ company, key: stableHash(policyId, String(company.id)) }))
    .sort((left, right) => left.key - right.key)
    .slice(0, size)
    .map(({ company, key }) => ({
      id: `${policy.id}-${company.id}`,
      companyId: company.id,
      name: String(company.name),
      district: String(company.district ?? ""),
      amount: [12, 18, 25, 32, 45, 60][key % 6],
      date: `${2023 + (key % 4)}-${String(1 + (key % 12)).padStart(2, "0")}-${String(1 + (key % 28)).padStart(2, "0")}`,
    }))
    .sort((left, right) => String(left.companyId).localeCompare(String(right.companyId)));
}
