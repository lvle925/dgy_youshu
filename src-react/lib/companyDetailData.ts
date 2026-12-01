export type DetailSection = {
  key: string;
  label: string;
  count: number;
  children: Array<{ key: string; label: string; count: number }>;
};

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

export const newsRows = [
  { id: "news-1", date: "2026-10-18", title: "企业智能制造产线完成阶段性升级", channel: "产业观察", sentiment: "正面" },
  { id: "news-2", date: "2026-09-26", title: "企业与高校联合实验室开展技术交流", channel: "园区动态", sentiment: "正面" },
  { id: "news-3", date: "2026-08-04", title: "新一代工业视觉平台进入试点应用", channel: "企业资讯", sentiment: "正面" },
];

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

export const licenseRows = [
  { id: "lic-1", name: "增值电信业务经营许可", number: "沪B2-2026-0148", authority: "上海市通信管理局", issued: "2026-04-12", validUntil: "2031-04-11" },
  { id: "lic-2", name: "质量管理体系认证", number: "QMS-310115-6821", authority: "上海质量认证中心", issued: "2025-12-03", validUntil: "2028-12-02" },
];

export const patentRows = [
  { id: "pat-1", name: "一种面向复杂工况的视觉识别方法及系统", type: "发明专利", number: "CN202410381926.2", status: "授权", date: "2025-08-19" },
  { id: "pat-2", name: "工业设备边缘协同诊断装置", type: "实用新型", number: "CN202420093615.8", status: "授权", date: "2024-11-06" },
];

export const trademarkRows = [
  { id: "tm-1", name: "榕萌智造", number: "第 78124015 号", category: "第 9 类", status: "注册公告", date: "2025-05-21" },
];

export const softwareCopyrightRows = Array.from({ length: 11 }, (_, index) => ({
  id: `soft-${index + 1}`,
  name: ["设备运行监测平台", "智能质检数据分析系统", "产业协同管理平台", "工业视觉算法管理软件"][index % 4] + ` V${Math.floor(index / 4) + 1}.0`,
  number: `2026SR${String(118204 + index * 173).padStart(6, "0")}`,
  date: `202${5 - Math.floor(index / 4)}-${String((index % 9) + 1).padStart(2, "0")}-18`,
}));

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
  const product = String(company.products ?? `${industry}产品与技术服务`);
  const tax = Number(company.taxAmount ?? Math.round(revenue * 0.045 * 10) / 10);
  return { revenue, researchRatio, researchExpense, researchStaff, researchStaffRatio: staff ? researchStaff / staff * 100 : 0, strategicIndustry, developmentZone, projectDemand, projectClue, legalRepresentative, product, tax, supplyChain: String(company.supplyChain ?? industry), address: String(company.address ?? ""), businessAddress: String(company.businessAddress ?? company.address ?? "") };
}

export function companyFinancialTrend(company: CompanyRecord) {
  const profile = companyProfile(company);
  return [0.6, 0.8, 1].map((factor, index) => ({ year: String(2023 + index), revenue: Math.round(profile.revenue * factor), tax: Math.round(profile.tax * factor * 10) / 10, research: Math.round(profile.researchExpense * factor), staff: Math.max(1, Math.round(profile.researchStaff * factor)) }));
}


export function policyApprovals(policy: CompanyRecord, companies: CompanyRecord[]) {
  const count = Math.max(0, Number(policy.companies) || 0);
  if (!count || !companies.length) return [];
  const policyNumber = Array.from(String(policy.id)).reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return Array.from({ length: Math.min(count, companies.length) }, (_, index) => {
    const company = companies[(policyNumber + index) % companies.length];
    const amount = [12, 18, 25, 32, 45][(policyNumber + index) % 5];
    return { id: `${policy.id}-${company.id}`, companyId: company.id, name: String(company.name), district: String(company.district ?? ""), amount, date: String(policy.date ?? "2026-01-01") };
  });
}
